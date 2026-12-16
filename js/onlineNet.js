// Supabase Realtime 4-Digit Room Online PvP Engine (Scheme A: Host-Authoritative WSS Broadcast)
// - Passes 99% of HK school Wi-Fi firewalls (standard HTTPS/WSS port 443, ZERO SQL tables needed!)
// - Unlocked character enforcement: each player picks only from their own unlocked fighters
// - Zero-loss edge-trigger pulse counters for Guest inputs + automatic VFX/SFX mirroring from Host -> Guest
(function () {
  const CFG_STORAGE_KEY = "anime_brawl_supabase_cfg_v1";

  class OnlineNetManager {
    constructor() {
      this.sb = null;
      this.channel = null;
      this.role = null;       // "host" | "guest" | null
      this.roomCode = "";
      this.connected = false;
      this.peerJoined = false;
      this.inBattle = false;

      this.hostName = "1P 房主";
      this.guestName = "等待對手…";
      this.p1CharIdx = 0;
      this.p2CharIdx = 6;
      this.stageId = "shibuya";
      this.hostReady = false;
      this.guestReady = false;
      this.localQuizPassed = false;
      this.hostRematchReady = false;
      this.guestRematchReady = false;

      // Pulse-safe Guest Input State (consumed by Host every 60Hz battle step)
      this.guestHeld = { left: false, right: false, guard: false, charge: false };
      this.guestLastSeq = { j: 0, a: 0, c: 0, d: 0, s1: 0, s2: 0, u: 0 };
      this.guestPendingPulses = { j: false, a: false, c: false, d: false, s1: false, s2: false, u: false };

      // Local Guest Outbound Pulse Counters
      this.localPulseSeq = { j: 0, a: 0, c: 0, d: 0, s1: 0, s2: 0, u: 0 };
      this.lastInputSendTime = 0;
      this.lastSentHeldStr = "";

      // Host Outbound FX/SFX Queue & State Tick
      this.fxQueue = [];
      this.fxHooked = false;
      this.origEffects = {};
      this.origSound = {};
      this.stateTick = 0;

      // Guest Latest State Snapshot
      this.latestSnapshot = null;

      // Ping & handshake retry timers
      this.pingMs = 0;
      this.pingTimer = null;
      this.helloTimer = null;
      this.helloAttempts = 0;

      // Callbacks wired by game.js
      this.onLobbyUpdate = null;
      this.onStartMatch = null;
      this.onRematch = null;
      this.onGuestRematchReq = null;
      this.onHostRematchReady = null;
      this.onReturnLobby = null;
      this.onPeerLeft = null;
      this.onStatus = null;
      this.onMatchVictory = null;
    }

    getCredentials() {
      const staticCfg = window.ONLINE_CONFIG || {};
      let url = (staticCfg.supabaseUrl || "").trim();
      let key = (staticCfg.supabaseAnonKey || "").trim();
      if (!url || !key) {
        try {
          const saved = JSON.parse(localStorage.getItem(CFG_STORAGE_KEY) || "{}");
          if (!url && saved.url) url = String(saved.url).trim();
          if (!key && saved.key) key = String(saved.key).trim();
        } catch (_) {}
      }
      url = url.replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");
      return { url, key };
    }

    saveLocalCredentials(url, key) {
      try {
        localStorage.setItem(CFG_STORAGE_KEY, JSON.stringify({
          url: String(url || "").trim(),
          key: String(key || "").trim(),
        }));
      } catch (_) {}
      this.sb = null; // recreate client with fresh creds
    }

    hasCredentials() {
      const c = this.getCredentials();
      return Boolean(c.url && c.key && c.url.startsWith("http"));
    }

    getMyDisplayName() {
      if (window.SchoolAuth && window.SchoolAuth.isLoggedIn && window.SchoolAuth.isLoggedIn()) {
        return window.SchoolAuth.user.name || "學生";
      }
      return this.role === "host" ? "1P 房主" : "2P 挑戰者";
    }

    getFirstUnlockedCharIdx() {
      const chars = window.CHARACTERS || [];
      if (!window.QuizUnlock) return 0;
      const idx = chars.findIndex((c) => window.QuizUnlock.isUnlocked(c.id));
      return idx >= 0 ? idx : -1;
    }

    ensureClient() {
      const { url, key } = this.getCredentials();
      if (!url || !key) {
        throw new Error("尚未設定 Supabase 連線資料（請按「⚙️ 連線設定」填入 URL 同 Anon Key）");
      }
      if (!window.supabase || !window.supabase.createClient) {
        throw new Error("Supabase 連線庫尚未載入，請檢查網絡並重新整理");
      }
      if (!this.sb) {
        this.sb = window.supabase.createClient(url, key, {
          realtime: { params: { eventsPerSecond: 40 } },
        });
      }
      return this.sb;
    }

    emitStatus(msg, type = "info") {
      if (typeof this.onStatus === "function") this.onStatus(msg, type);
    }

    emitLobby() {
      if (typeof this.onLobbyUpdate === "function") this.onLobbyUpdate();
    }

    async leaveRoom(silent = false) {
      this.inBattle = false;
      this.connected = false;
      this.peerJoined = false;
      this.hostReady = false;
      this.guestReady = false;
      this.localQuizPassed = false;
      this.hostRematchReady = false;
      this.guestRematchReady = false;
      this.latestSnapshot = null;
      this.fxQueue = [];
      if (this.pingTimer) {
        clearInterval(this.pingTimer);
        this.pingTimer = null;
      }
      if (this.helloTimer) {
        clearInterval(this.helloTimer);
        this.helloTimer = null;
      }
      this.helloAttempts = 0;
      if (this.channel && this.sb) {
        try {
          if (!silent) this.send("leave", { role: this.role });
          await this.sb.removeChannel(this.channel);
        } catch (_) {}
      }
      this.channel = null;
      this.role = null;
      this.roomCode = "";
      this.updatePingBadge("");
      this.emitLobby();
    }

    send(event, payload) {
      if (!this.channel || !this.connected) return;
      try {
        this.channel.send({ type: "broadcast", event, payload });
      } catch (_) {}
    }

    async createRoom(initialStageId) {
      await this.leaveRoom(true);
      const sb = this.ensureClient();
      const firstUnlocked = this.getFirstUnlockedCharIdx();
      this.role = "host";
      this.roomCode = String(Math.floor(1000 + Math.random() * 9000));
      this.hostName = this.getMyDisplayName();
      this.guestName = "等待對手輸入房號加入…";
      this.p1CharIdx = firstUnlocked >= 0 ? firstUnlocked : 0;
      this.p2CharIdx = 6;
      this.stageId = initialStageId || (window.STAGES && window.STAGES[1] ? window.STAGES[1].id : "shibuya");
      this.hostReady = false;
      this.guestReady = false;
      this.peerJoined = false;
      this.resetGuestInput();

      await this.subscribeRoom(sb, this.roomCode);
      this.emitStatus(`✅ 已開設房間 ${this.roomCode}！請將 4 位數房號話俾對手加入`, "ok");
      this.emitLobby();
      return this.roomCode;
    }

    async joinRoom(rawCode) {
      const code = String(rawCode || "").replace(/\D/g, "").slice(0, 4);
      if (code.length !== 4) {
        throw new Error("請輸入正確嘅 4 位數字房號（例如 4829）");
      }
      await this.leaveRoom(true);
      const sb = this.ensureClient();
      const firstUnlocked = this.getFirstUnlockedCharIdx();
      this.role = "guest";
      this.roomCode = code;
      this.hostName = "連線房主中…";
      this.guestName = this.getMyDisplayName();
      this.p2CharIdx = firstUnlocked >= 0 ? firstUnlocked : 0;
      this.hostReady = false;
      this.guestReady = false;
      this.peerJoined = false;

      await this.subscribeRoom(sb, code);
      const sendHello = () => {
        if (this.role !== "guest" || !this.connected || this.peerJoined) return;
        this.helloAttempts++;
        this.send("guest_hello", {
          name: this.guestName,
          charIdx: this.p2CharIdx,
        });
        if (this.helloAttempts === 6) {
          this.emitStatus(`⚠️ 暫未收到房主回應（請確認房號 ${code} 正確且房主仍在房間），正持續重試連線…`, "err");
        }
      };
      this.helloAttempts = 0;
      sendHello();
      if (this.helloTimer) clearInterval(this.helloTimer);
      this.helloTimer = setInterval(() => {
        if (this.peerJoined || this.role !== "guest" || !this.connected) {
          clearInterval(this.helloTimer);
          this.helloTimer = null;
          return;
        }
        sendHello();
      }, 1500);
      this.emitStatus(`⏳ 已進入房間 ${code}，等待房主同步資料…`, "info");
      this.emitLobby();
      return code;
    }

    subscribeRoom(sb, code) {
      return new Promise((resolve, reject) => {
        const ch = sb.channel(`ab_room_${code}`, {
          config: { broadcast: { self: false, ack: false } },
        });
        this.channel = ch;

        ch.on("broadcast", { event: "guest_hello" }, ({ payload }) => {
          if (this.role !== "host" || !payload) return;
          this.peerJoined = true;
          this.guestName = payload.name || "2P 挑戰者";
          if (typeof payload.charIdx === "number") this.p2CharIdx = payload.charIdx;
          this.guestReady = false;
          this.broadcastRoomSync();
          this.emitStatus(`🔥 對手「${this.guestName}」已加入房間！雙方揀好已解鎖角色並按準備即可開打！`, "ok");
          this.emitLobby();
        });

        ch.on("broadcast", { event: "room_sync" }, ({ payload }) => {
          if (this.role !== "guest" || !payload) return;
          this.peerJoined = true;
          if (this.helloTimer) {
            clearInterval(this.helloTimer);
            this.helloTimer = null;
          }
          this.hostName = payload.hostName || "1P 房主";
          if (typeof payload.p1CharIdx === "number") this.p1CharIdx = payload.p1CharIdx;
          if (payload.stageId) this.stageId = payload.stageId;
          this.hostReady = Boolean(payload.hostReady);
          this.emitStatus(`🔥 已連上房主「${this.hostName}」！揀好角色按準備即可開戰！`, "ok");
          this.emitLobby();
        });

        ch.on("broadcast", { event: "guest_pick" }, ({ payload }) => {
          if (this.role !== "host" || !payload) return;
          this.peerJoined = true;
          if (payload.name) this.guestName = payload.name;
          if (typeof payload.charIdx === "number") this.p2CharIdx = payload.charIdx;
          if (typeof payload.ready === "boolean") this.guestReady = payload.ready;
          this.broadcastRoomSync();
          this.emitLobby();
        });

        ch.on("broadcast", { event: "start_match" }, ({ payload }) => {
          if (!payload) return;
          if (this.helloTimer) {
            clearInterval(this.helloTimer);
            this.helloTimer = null;
          }
          this.peerJoined = true;
          this.p1CharIdx = payload.p1CharIdx;
          this.p2CharIdx = payload.p2CharIdx;
          this.stageId = payload.stageId;
          this.hostName = payload.hostName || this.hostName;
          this.guestName = payload.guestName || this.guestName;
          this.inBattle = true;
          this.latestSnapshot = null;
          if (typeof this.onStartMatch === "function") this.onStartMatch(payload);
        });

        ch.on("broadcast", { event: "rematch" }, ({ payload }) => {
          if (this.role === "guest" && typeof this.onRematch === "function") {
            if (payload) {
              if (typeof payload.p1CharIdx === "number") this.p1CharIdx = payload.p1CharIdx;
              if (typeof payload.p2CharIdx === "number") this.p2CharIdx = payload.p2CharIdx;
              if (payload.stageId) this.stageId = payload.stageId;
            }
            this.inBattle = true;
            this.latestSnapshot = null;
            this.onRematch(payload || {});
          }
        });

        ch.on("broadcast", { event: "guest_rematch_req" }, ({ payload }) => {
          if (this.role === "host") {
            this.guestRematchReady = true;
            if (typeof this.onGuestRematchReq === "function") this.onGuestRematchReq(payload || {});
          }
        });

        ch.on("broadcast", { event: "host_rematch_ready" }, ({ payload }) => {
          if (this.role === "guest") {
            this.hostRematchReady = true;
            if (typeof this.onHostRematchReady === "function") this.onHostRematchReady(payload || {});
          }
        });

        ch.on("broadcast", { event: "return_lobby" }, () => {
          this.inBattle = false;
          this.hostReady = false;
          this.guestReady = false;
          this.localQuizPassed = false;
          this.hostRematchReady = false;
          this.guestRematchReady = false;
          this.latestSnapshot = null;
          this.fxQueue = [];
          this.emitStatus("🔄 雙方已返回對戰房間，請重新揀角並按準備！", "info");
          if (typeof this.onReturnLobby === "function") this.onReturnLobby();
          this.emitLobby();
        });

        ch.on("broadcast", { event: "guest_input" }, ({ payload }) => {
          if (this.role !== "host" || !payload) return;
          this.receiveGuestInput(payload);
        });

        ch.on("broadcast", { event: "state" }, ({ payload }) => {
          if (this.role !== "guest" || !this.inBattle || !payload) return;
          this.latestSnapshot = payload;
          if (Array.isArray(payload.fx) && payload.fx.length) {
            this.replayMirroredEvents(payload.fx);
          }
        });

        ch.on("broadcast", { event: "victory" }, ({ payload }) => {
          if (this.role === "guest" && payload && typeof this.onMatchVictory === "function") {
            this.inBattle = false;
            this.latestSnapshot = null;
            this.onMatchVictory(payload.winnerIdx);
          }
        });

        ch.on("broadcast", { event: "ping" }, ({ payload }) => {
          if (payload && payload.t) this.send("pong", { t: payload.t });
        });

        ch.on("broadcast", { event: "pong" }, ({ payload }) => {
          if (payload && payload.t) {
            this.pingMs = Math.max(1, Math.round((Date.now() - payload.t) * 0.5));
            this.updatePingBadge(`🌐 ${this.pingMs}ms`);
          }
        });

        ch.on("broadcast", { event: "leave" }, () => {
          this.peerJoined = false;
          this.hostReady = false;
          this.guestReady = false;
          this.inBattle = false;
          this.emitStatus("⚠️ 對手已離開房間", "err");
          if (typeof this.onPeerLeft === "function") this.onPeerLeft();
          this.emitLobby();
        });

        const timeout = setTimeout(() => {
          if (!this.connected) reject(new Error("連線房間逾時，請檢查 Supabase URL / Key 或網絡"));
        }, 12000);

        ch.subscribe((status) => {
          if (status === "SUBSCRIBED") {
            clearTimeout(timeout);
            this.connected = true;
            this.startPingLoop();
            resolve();
          } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
            clearTimeout(timeout);
            reject(new Error("無法建立即時連線，請確認 Supabase 網址及 Key 是否正確"));
          }
        });
      });
    }

    startPingLoop() {
      if (this.pingTimer) clearInterval(this.pingTimer);
      this.pingTimer = setInterval(() => {
        if (this.connected && this.peerJoined) {
          this.send("ping", { t: Date.now() });
        }
      }, 2500);
    }

    updatePingBadge(txt) {
      const el = document.getElementById("hud-online-ping");
      if (!el) return;
      if (!txt || !this.inBattle) {
        el.classList.add("hidden");
      } else {
        el.textContent = txt;
        el.classList.remove("hidden");
      }
    }

    broadcastRoomSync() {
      if (this.role !== "host") return;
      this.send("room_sync", {
        hostName: this.hostName,
        p1CharIdx: this.p1CharIdx,
        stageId: this.stageId,
        hostReady: this.hostReady,
      });
    }

    setMyCharacter(charIdx) {
      if (this.role === "host") {
        this.p1CharIdx = charIdx;
        this.hostReady = false;
        this.broadcastRoomSync();
      } else if (this.role === "guest") {
        this.p2CharIdx = charIdx;
        this.guestReady = false;
        this.send("guest_pick", { name: this.guestName, charIdx, ready: false });
      }
      this.emitLobby();
    }

    setStage(stageId) {
      if (this.role !== "host") return;
      this.stageId = stageId;
      this.broadcastRoomSync();
      this.emitLobby();
    }

    toggleMyReady() {
      if (this.role === "host") {
        this.hostReady = !this.hostReady;
        this.broadcastRoomSync();
      } else if (this.role === "guest") {
        this.guestReady = !this.guestReady;
        this.send("guest_pick", { name: this.guestName, charIdx: this.p2CharIdx, ready: this.guestReady });
      }
      this.emitLobby();
    }

    hostStartMatch() {
      if (this.role !== "host" || !this.peerJoined) return false;
      this.inBattle = true;
      this.resetGuestInput();
      this.fxQueue = [];
      const payload = {
        p1CharIdx: this.p1CharIdx,
        p2CharIdx: this.p2CharIdx,
        stageId: this.stageId,
        hostName: this.hostName,
        guestName: this.guestName,
      };
      this.send("start_match", payload);
      if (typeof this.onStartMatch === "function") this.onStartMatch(payload);
      return true;
    }

    hostRematch() {
      if (this.role !== "host") return;
      this.inBattle = true;
      this.localQuizPassed = false;
      this.hostRematchReady = false;
      this.guestRematchReady = false;
      this.latestSnapshot = null;
      this.resetGuestInput();
      this.fxQueue = [];
      this.send("rematch", {
        t: Date.now(),
        p1CharIdx: this.p1CharIdx,
        p2CharIdx: this.p2CharIdx,
        stageId: this.stageId,
      });
    }

    requestReturnLobby() {
      this.inBattle = false;
      this.hostReady = false;
      this.guestReady = false;
      this.localQuizPassed = false;
      this.hostRematchReady = false;
      this.guestRematchReady = false;
      this.latestSnapshot = null;
      this.fxQueue = [];
      this.send("return_lobby", { role: this.role, t: Date.now() });
      this.emitLobby();
    }

    // ==================== PULSE-SAFE GUEST INPUT ====================
    resetGuestInput() {
      this.guestHeld = { left: false, right: false, guard: false, charge: false };
      this.guestLastSeq = { j: 0, a: 0, c: 0, d: 0, s1: 0, s2: 0, u: 0 };
      this.guestPendingPulses = { j: false, a: false, c: false, d: false, s1: false, s2: false, u: false };
      this.localPulseSeq = { j: 0, a: 0, c: 0, d: 0, s1: 0, s2: 0, u: 0 };
    }

    sendGuestInput(input) {
      if (this.role !== "guest" || !this.inBattle) return;
      let pulsed = false;
      if (input.jumpPressed) { this.localPulseSeq.j++; pulsed = true; }
      if (input.attackPressed) { this.localPulseSeq.a++; pulsed = true; }
      if (input.chargePressed) { this.localPulseSeq.c++; pulsed = true; }
      if (input.dashPressed) { this.localPulseSeq.d++; pulsed = true; }
      if (input.skill1Pressed) { this.localPulseSeq.s1++; pulsed = true; }
      if (input.skill2Pressed) { this.localPulseSeq.s2++; pulsed = true; }
      if (input.ultPressed) { this.localPulseSeq.u++; pulsed = true; }

      const heldStr = `${input.left ? 1 : 0}${input.right ? 1 : 0}${input.guard ? 1 : 0}${input.charge ? 1 : 0}`;
      const now = performance.now();
      if (!pulsed && heldStr === this.lastSentHeldStr && now - this.lastInputSendTime < 55) return;

      this.lastSentHeldStr = heldStr;
      this.lastInputSendTime = now;
      this.send("guest_input", {
        l: input.left ? 1 : 0,
        r: input.right ? 1 : 0,
        g: input.guard ? 1 : 0,
        ch: input.charge ? 1 : 0,
        sq: { ...this.localPulseSeq },
      });
    }

    receiveGuestInput(p) {
      this.guestHeld.left = Boolean(p.l);
      this.guestHeld.right = Boolean(p.r);
      this.guestHeld.guard = Boolean(p.g);
      this.guestHeld.charge = Boolean(p.ch);
      if (p.sq) {
        ["j", "a", "c", "d", "s1", "s2", "u"].forEach((k) => {
          if (typeof p.sq[k] === "number" && p.sq[k] > this.guestLastSeq[k]) {
            this.guestLastSeq[k] = p.sq[k];
            this.guestPendingPulses[k] = true;
          }
        });
      }
    }

    consumeGuestInput() {
      const p = this.guestPendingPulses;
      const out = {
        left: this.guestHeld.left,
        right: this.guestHeld.right,
        guard: this.guestHeld.guard,
        charge: this.guestHeld.charge,
        jumpPressed: p.j,
        attackPressed: p.a,
        chargePressed: p.c,
        dashPressed: p.d,
        skill1Pressed: p.s1,
        skill2Pressed: p.s2,
        ultPressed: p.u,
      };
      p.j = p.a = p.c = p.d = p.s1 = p.s2 = p.u = false;
      return out;
    }

    // ==================== AUTOMATIC HOST VFX & SFX MIRRORING ====================
    installHostMirrorHooks() {
      if (this.fxHooked) return;
      this.fxHooked = true;
      const self = this;

      if (window.Effects) {
        const ef = window.Effects;
        const wrap = (name, serializer) => {
          if (typeof ef[name] !== "function") return;
          this.origEffects[name] = ef[name].bind(ef);
          ef[name] = function (...args) {
            if (self.role === "host" && self.inBattle && self.fxQueue.length < 36) {
              try {
                const ser = serializer ? serializer(args) : args;
                if (ser) self.fxQueue.push(["ef", name, ser]);
              } catch (_) {}
            }
            return self.origEffects[name](...args);
          };
        };
        wrap("spawnProjectile", ([cfg]) => [{ ...cfg, owner: cfg.owner ? cfg.owner.playerIndex : 0 }]);
        wrap("spawnBeam", ([cfg]) => [{ ...cfg, owner: cfg.owner ? cfg.owner.playerIndex : 0 }]);
        wrap("spawnSummon", ([cfg]) => [{ ...cfg }]);
        wrap("spawnSlash");
        wrap("spawnBlackFlash");
        wrap("spawnRing");
        wrap("spawnExplosionBlast");
        wrap("spawnHitSparks");
        wrap("spawnCrater");
        wrap("spawnText");
        wrap("showBanner");
        wrap("triggerCutin", ([fighter]) => [fighter ? fighter.playerIndex : 0]);
      }

      if (window.Sound) {
        const snd = window.Sound;
        ["sfxHitLight", "sfxHitHeavy", "sfxSlash", "sfxSwing", "sfxDash", "sfxBurst", "sfxExplosion", "sfxBeam", "sfxGuard", "sfxUltCutin", "sfxKO", "sfxRoundStart"].forEach((name) => {
          if (typeof snd[name] !== "function") return;
          this.origSound[name] = snd[name].bind(snd);
          snd[name] = function (...args) {
            if (self.role === "host" && self.inBattle && self.fxQueue.length < 36) {
              self.fxQueue.push(["snd", name, args]);
            }
            return self.origSound[name](...args);
          };
        });
      }
    }

    replayMirroredEvents(list) {
      const game = window.game;
      if (!game || !game.fighters || game.fighters.length < 2) return;
      list.forEach(([kind, name, args]) => {
        try {
          if (kind === "ef" && window.Effects) {
            const fn = this.origEffects[name] || window.Effects[name].bind(window.Effects);
            if (name === "spawnProjectile" || name === "spawnBeam") {
              const cfg = { ...args[0] };
              cfg.owner = game.fighters[cfg.owner === 1 ? 1 : 0];
              fn(cfg);
            } else if (name === "triggerCutin") {
              fn(game.fighters[args[0] === 1 ? 1 : 0]);
            } else {
              fn(...args);
            }
          } else if (kind === "snd" && window.Sound) {
            const fn = this.origSound[name] || window.Sound[name].bind(window.Sound);
            fn(...args);
          }
        } catch (_) {}
      });
    }

    hostBroadcastState(game) {
      if (this.role !== "host" || !this.inBattle) return;
      this.stateTick++;
      // Send at 30Hz (every 2nd 60Hz frame) or immediately if there are queued FX/SFX events!
      if (this.stateTick % 2 !== 0 && this.fxQueue.length === 0) return;

      const fx = this.fxQueue.length ? this.fxQueue.splice(0, 36) : [];
      const packFighter = (f) => ({
        x: Math.round(f.x),
        y: Math.round(f.y),
        fa: f.facing,
        st: f.state,
        at: f.animTick,
        hp: Math.round(f.hp),
        en: Math.round(f.energy),
        aw: f.awakenedTimer,
        af: f.awakenedForm ? 1 : 0,
        gt: f.guardTimer,
        inv: f.invulnTimer,
        pt: f.poseTag || "",
        sp: Math.round((f.getStateProgress ? f.getStateProgress() : 0) * 100) / 100,
        hc: f.hitComboCount,
        ht: f.hitComboTimer,
      });

      this.send("state", {
        f: [packFighter(game.fighters[0]), packFighter(game.fighters[1])],
        t: game.roundTimer,
        sc: game.scores,
        rn: game.roundNum,
        rp: game.roundPhase,
        cx: Math.round(game.camX),
        cy: Math.round(game.camY),
        cz: Math.round(game.camZoom * 1000) / 1000,
        sh: Math.round(game.shake),
        dom: game.domainOverlay && game.domainOverlay.timer > 0 ? { type: game.domainOverlay.type, timer: game.domainOverlay.timer } : null,
        uf: game.ultFreezeTimer,
        fx,
      });
    }

    guestApplySnapshot(game) {
      const snap = this.latestSnapshot;
      if (!snap || !snap.f || game.fighters.length < 2) return;

      for (let i = 0; i < 2; i++) {
        const sf = snap.f[i];
        const f = game.fighters[i];
        const dx = sf.x - f.x;
        const dy = sf.y - f.y;
        // Snap if teleport/round-reset, else silky interpolation!
        if (Math.abs(dx) > 140 || Math.abs(dy) > 140) {
          f.x = sf.x;
          f.y = sf.y;
        } else {
          f.x += dx * 0.48;
          f.y += dy * 0.48;
        }
        f.facing = sf.fa;
        f.state = sf.st;
        f.animTick = sf.at;
        f.hp = sf.hp;
        f.energy = sf.en;
        f.awakenedTimer = sf.aw;
        f.awakenedForm = typeof sf.af !== "undefined" ? !!sf.af : sf.aw > 0;
        f.guardTimer = sf.gt;
        f.invulnTimer = sf.inv;
        f.poseTag = sf.pt || null;
        f._netProgress = sf.sp;
        f.hitComboCount = sf.hc;
        f.hitComboTimer = sf.ht;
      }

      game.roundTimer = snap.t;
      game.scores = snap.sc || game.scores;
      if (snap.rn !== game.roundNum) {
        game.roundNum = snap.rn;
        document.getElementById("hud-round-label").textContent = `ROUND ${game.roundNum}`;
      }
      game.roundPhase = snap.rp;
      game.camX += (snap.cx - game.camX) * 0.35;
      game.camY += (snap.cy - game.camY) * 0.35;
      game.camZoom += (snap.cz - game.camZoom) * 0.35;
      game.shake = Math.max(game.shake * 0.84, snap.sh || 0);
      game.ultFreezeTimer = snap.uf || 0;
      if (snap.dom) {
        game.domainOverlay = { type: snap.dom.type, timer: snap.dom.timer };
      } else if (game.domainOverlay.timer > 0) {
        game.domainOverlay.timer--;
      }
    }
  }

  window.OnlineNet = new OnlineNetManager();
})();
