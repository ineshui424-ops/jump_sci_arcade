// Main Game Loop, Dynamic Camera, Input Handler, AAA Character Select & Round Manager
(function () {
  const CANVAS_W = 1280;
  const CANVAS_H = 720;
  const GROUND_Y = 632;

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const appEl = document.getElementById("app");

  let viewW = CANVAS_W;
  let viewH = CANVAS_H;
  let canvasResScale = 1;

  function fitViewport() {
    // Use reliable window.innerWidth/innerHeight (avoids iPadOS Home Screen PWA stale visualViewport/100vw freeze on rotation!)
    const vv = window.visualViewport;
    const rawW = window.innerWidth || document.documentElement.clientWidth || 1280;
    const rawH = window.innerHeight || document.documentElement.clientHeight || 720;
    const vw = vv && vv.scale === 1 && Math.abs(vv.width - rawW) < 40 ? vv.width : rawW;
    const vh = vv && vv.scale === 1 && Math.abs(vv.height - rawH) < 120 ? vv.height : rawH;
    const isTouch = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0);
    const hasFinePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
    // Desktop AND iPad landscape (vw >= 900, vh >= 520) BOTH use Native Retina HiDPI (ZERO CSS scale blur, full 2x crispness!)
    const isNativeHiDpi = vw >= 900 && vh >= 520;
    window.__MOBILE_FAST_MODE = !isNativeHiDpi;
    const ratio = vw / Math.max(1, vh);
    if (isNativeHiDpi && ratio < CANVAS_W / CANVAS_H) {
      // iPad / 4:3 tall full-screen: match exact screen aspect ratio by expanding virtual height -> 0% vertical stretch!
      viewW = CANVAS_W;
      viewH = Math.min(1040, Math.round(CANVAS_W / Math.max(1.0, ratio)));
    } else {
      // Desktop 16:9 & Ultrawide phones: expand virtual width -> 0% horizontal stretch!
      viewW = Math.max(CANVAS_W, Math.min(1680, Math.round(CANVAS_H * ratio)));
      viewH = CANVAS_H;
    }

    // Desktop & iPad: unlock native Retina / HiDPI resolution (up to 2x!) so HD character sprites & UI render 100% razor-sharp!
    // Phones: 0.65x buffer keeps smooth 60fps with minimal GPU load!
    const dpr = window.devicePixelRatio || 1;
    canvasResScale = isNativeHiDpi ? Math.min(2, Math.max(1.5, dpr)) : 0.65;
    const targetCW = Math.round(viewW * canvasResScale);
    const targetCH = Math.round(viewH * canvasResScale);
    if (canvas.width !== targetCW) canvas.width = targetCW;
    if (canvas.height !== targetCH) canvas.height = targetCH;

    if (isNativeHiDpi) {
      // Desktop & iPad Native HiDPI Mode: NO CSS transform:scale() upscaling -> 100% razor-sharp Retina text & 1:1 aspect ratio!
      document.body.classList.add("desktop-native");
      appEl.style.width = `${vw}px`;
      appEl.style.height = `${vh}px`;
      appEl.style.left = "0px";
      appEl.style.top = "0px";
      appEl.style.transform = "none";
    } else {
      // Phone / Compact Window Mode: center cleanly inside full screen with exact aspect fit!
      document.body.classList.remove("desktop-native");
      const scale = Math.min(vw / viewW, vh / viewH);
      appEl.style.width = `${viewW}px`;
      appEl.style.height = `${viewH}px`;
      appEl.style.left = `${Math.round(vw * 0.5)}px`;
      appEl.style.top = `${Math.round(vh * 0.5)}px`;
      appEl.style.transform = `translate(-50%, -50%) scale(${scale})`;
    }
    window.scrollTo(0, 0);
    const rotEl = document.getElementById("rotate-hint");
    if (rotEl && !rotEl.dataset.dismissed) {
      const isPortraitPhone = isTouch && !hasFinePointer && vh > vw && vw < 760;
      rotEl.classList.toggle("hidden", !isPortraitPhone);
    }
  }
  const scheduleFit = () => {
    fitViewport();
    setTimeout(fitViewport, 120);
    setTimeout(fitViewport, 380);
  };
  window.addEventListener("resize", scheduleFit);
  window.addEventListener("orientationchange", scheduleFit);
  window.addEventListener("pageshow", scheduleFit);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) scheduleFit(); });
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", fitViewport);
  }
  scheduleFit();

  // Prevent accidental iOS/mobile double-tap zoom while STILL allowing 2-finger pinch zoom-out!
  (function initDoubleTapGuard() {
    let lastTouchEnd = 0;
    document.addEventListener("touchend", (e) => {
      if (e.touches && e.touches.length > 0) return; // never interfere with multi-touch or pinch zoom-out
      const t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "SELECT" || t.tagName === "TEXTAREA")) return;
      if (t && t.closest && t.closest("#touch-controls")) return; // touch-controls already handle preventDefault
      const now = Date.now();
      if (now - lastTouchEnd <= 320) {
        e.preventDefault();
        if (t && typeof t.click === "function") t.click();
      }
      lastTouchEnd = now;
    }, { passive: false });
  })();

  function openFullscreenGuide() {
    const m = document.getElementById("modal-fullscreen-guide");
    if (m) m.classList.remove("hidden");
  }

  function toggleFullscreenMode() {
    const docEl = document.documentElement;
    const isFs = document.fullscreenElement || document.webkitFullscreenElement;
    if (isFs) {
      if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    } else if (docEl.requestFullscreen) {
      docEl.requestFullscreen().then(() => {
        if (screen.orientation && screen.orientation.lock) {
          screen.orientation.lock("landscape").catch(() => {});
        }
      }).catch(() => openFullscreenGuide());
    } else if (docEl.webkitRequestFullscreen) {
      try {
        docEl.webkitRequestFullscreen();
      } catch (_) {
        openFullscreenGuide();
      }
    } else {
      openFullscreenGuide();
    }
    setTimeout(fitViewport, 200);
  }

  const screenTitle = document.getElementById("screen-title");
  const screenSelect = document.getElementById("screen-select");
  const hudBattle = document.getElementById("hud-battle");
  const modalPause = document.getElementById("modal-pause");
  const modalVictory = document.getElementById("modal-victory");
  const modalControls = document.getElementById("modal-controls");

  const keysDown = new Set();
  const keysJustPressed = new Set();

  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }
    if (!keysDown.has(e.code)) {
      keysJustPressed.add(e.code);
    }
    keysDown.add(e.code);

    if (e.code === "Escape") {
      if (!modalControls.classList.contains("hidden") && game.closeControls) {
        game.closeControls();
      } else if (game.scene === "battle") {
        game.togglePause();
      }
    }
  });

  window.addEventListener("keyup", (e) => {
    keysDown.delete(e.code);
  });

  // ==================== MOBILE & TABLET MULTI-TOUCH GAMEPAD ====================
  const activeActionTouches = new Map(); // touchId/mouse -> keyCode (right-hand buttons)
  const activeDpadKeys = new Set();      // currently held keys from Cross D-Pad

  function syncVirtualKeyRelease(code) {
    if (!code) return;
    if (activeDpadKeys.has(code)) return;
    let stillHeld = false;
    activeActionTouches.forEach((v) => { if (v === code) stillHeld = true; });
    if (!stillHeld) keysDown.delete(code);
  }

  function pressVirtualKey(code) {
    if (!code) return;
    if (!keysDown.has(code)) keysJustPressed.add(code);
    keysDown.add(code);
  }

  function initTouchGamepad() {
    const isTouchCapable = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0);
    if (isTouchCapable) document.body.classList.add("touch-mode");

    const toggleBtn = document.getElementById("btn-hud-touch");
    if (toggleBtn) {
      const syncLabel = () => {
        toggleBtn.textContent = document.body.classList.contains("touch-mode") ? "📱 手掣：開" : "📱 手掣：關";
      };
      syncLabel();
      toggleBtn.addEventListener("click", () => {
        document.body.classList.toggle("touch-mode");
        syncLabel();
      });
    }

    const dismissRot = document.getElementById("btn-dismiss-rotate");
    const rotHint = document.getElementById("rotate-hint");
    if (dismissRot && rotHint) {
      dismissRot.addEventListener("click", () => {
        rotHint.dataset.dismissed = "1";
        rotHint.classList.add("hidden");
      });
    }

    const pad = document.getElementById("touch-controls");
    if (!pad) return;

    // 1) FIXED-CENTER ARCADE VIRTUAL THUMBSTICK JOYSTICK (Draggable Center Knob + GPU translate3d)
    const joyEl = document.getElementById("touch-joystick");
    const knobEl = document.getElementById("touch-joystick-knob");
    const dirMap = {
      KeyW: pad.querySelector(".joy-up"),
      KeyS: pad.querySelector(".joy-down"),
      KeyA: pad.querySelector(".joy-left"),
      KeyD: pad.querySelector(".joy-right"),
    };

    const applyDpadState = (nextKeys) => {
      const nextSet = new Set(nextKeys);
      // Release keys no longer held
      Array.from(activeDpadKeys).forEach((code) => {
        if (!nextSet.has(code)) {
          activeDpadKeys.delete(code);
          syncVirtualKeyRelease(code);
          if (dirMap[code]) dirMap[code].classList.remove("pressed");
        }
      });
      // Press newly activated keys
      nextSet.forEach((code) => {
        if (!activeDpadKeys.has(code)) {
          activeDpadKeys.add(code);
          pressVirtualKey(code);
          if (dirMap[code]) dirMap[code].classList.add("pressed");
        }
      });
    };

    const updateJoystickFromPoint = (clientX, clientY) => {
      if (!joyEl) return;
      const rect = joyEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const maxRadius = rect.width * 0.34;
      const dx = clientX - cx;
      const dy = clientY - cy;
      const dist = Math.hypot(dx, dy);

      const scale = dist > maxRadius ? maxRadius / dist : 1;
      const kx = dx * scale;
      const ky = dy * scale;
      if (knobEl) {
        knobEl.style.transform = `translate3d(${kx.toFixed(1)}px, ${ky.toFixed(1)}px, 0)`;
      }

      if (dist / maxRadius < 0.20) {
        applyDpadState([]);
        return;
      }

      const result = [];
      const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
      if (deg >= -118 && deg <= -62) {
        result.push("KeyW"); // Pure Up (Jump)
      } else if (deg > -62 && deg < -30) {
        result.push("KeyD", "KeyW"); // Up-Right (Jump forward)
      } else if (deg > -150 && deg < -118) {
        result.push("KeyA", "KeyW"); // Up-Left (Jump backward)
      } else if (deg >= -30 && deg <= 38) {
        result.push("KeyD"); // Right
      } else if (deg >= 142 || deg <= -150) {
        result.push("KeyA"); // Left
      } else if (deg > 38 && deg < 142) {
        result.push("KeyS"); // Down (Guard / Perfect Parry)
      }
      applyDpadState(result);
    };

    const resetJoystick = () => {
      applyDpadState([]);
      if (joyEl) joyEl.classList.remove("active");
      if (knobEl) knobEl.style.transform = "translate3d(0px, 0px, 0)";
    };

    if (joyEl) {
      let joyTouchId = null;
      let joyMouseDown = false;

      joyEl.addEventListener("touchstart", (e) => {
        e.preventDefault();
        window.Sound && window.Sound.init();
        if (joyTouchId === null && e.changedTouches.length > 0) {
          const t = e.changedTouches[0];
          joyTouchId = t.identifier;
          joyEl.classList.add("active");
          updateJoystickFromPoint(t.clientX, t.clientY);
        }
      }, { passive: false });

      joyEl.addEventListener("touchmove", (e) => {
        e.preventDefault();
        if (joyTouchId === null) return;
        for (let i = 0; i < e.touches.length; i++) {
          if (e.touches[i].identifier === joyTouchId) {
            updateJoystickFromPoint(e.touches[i].clientX, e.touches[i].clientY);
            break;
          }
        }
      }, { passive: false });

      const endJoyTouch = (e) => {
        if (joyTouchId === null) return;
        for (let i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === joyTouchId) {
            e.preventDefault();
            joyTouchId = null;
            resetJoystick();
            break;
          }
        }
      };
      joyEl.addEventListener("touchend", endJoyTouch, { passive: false });
      joyEl.addEventListener("touchcancel", endJoyTouch, { passive: false });

      // Desktop mouse fallback (when user clicks "📱 手掣：開" on PC/Mac)
      joyEl.addEventListener("mousedown", (e) => {
        e.preventDefault();
        window.Sound && window.Sound.init();
        joyMouseDown = true;
        joyEl.classList.add("active");
        updateJoystickFromPoint(e.clientX, e.clientY);
      });
      window.addEventListener("mousemove", (e) => {
        if (!joyMouseDown) return;
        updateJoystickFromPoint(e.clientX, e.clientY);
      });
      window.addEventListener("mouseup", () => {
        if (!joyMouseDown) return;
        joyMouseDown = false;
        resetJoystick();
      });
      window.addEventListener("blur", () => {
        joyTouchId = null;
        joyMouseDown = false;
        resetJoystick();
      });
    }

    // 2) RIGHT-HAND MULTI-TOUCH ACTION BUTTONS (Independent per-touch identifier tracking)
    const actionButtons = pad.querySelectorAll(".touch-right .t-btn[data-key]");
    const releaseActionId = (id, btn) => {
      const code = activeActionTouches.get(id);
      if (code) {
        activeActionTouches.delete(id);
        syncVirtualKeyRelease(code);
        if (btn && !keysDown.has(code)) btn.classList.remove("pressed");
      }
    };

    actionButtons.forEach((btn) => {
      const code = btn.dataset.key;

      btn.addEventListener("touchstart", (e) => {
        e.preventDefault();
        window.Sound && window.Sound.init();
        for (let i = 0; i < e.changedTouches.length; i++) {
          const id = "t_" + e.changedTouches[i].identifier;
          activeActionTouches.set(id, code);
        }
        pressVirtualKey(code);
        btn.classList.add("pressed");
      }, { passive: false });

      const onTouchDone = (e) => {
        e.preventDefault();
        for (let i = 0; i < e.changedTouches.length; i++) {
          releaseActionId("t_" + e.changedTouches[i].identifier, btn);
        }
      };
      btn.addEventListener("touchend", onTouchDone, { passive: false });
      btn.addEventListener("touchcancel", onTouchDone, { passive: false });

      // Desktop mouse fallback
      btn.addEventListener("mousedown", (e) => {
        e.preventDefault();
        window.Sound && window.Sound.init();
        activeActionTouches.set("mouse_" + code, code);
        pressVirtualKey(code);
        btn.classList.add("pressed");
      });
      const onMouseDone = () => releaseActionId("mouse_" + code, btn);
      btn.addEventListener("mouseup", onMouseDone);
      btn.addEventListener("mouseleave", onMouseDone);
    });

    window.addEventListener("blur", () => {
      activeActionTouches.clear();
      activeDpadKeys.clear();
      keysDown.clear();
      pad.querySelectorAll(".t-btn").forEach((b) => b.classList.remove("pressed"));
    });
  }
  initTouchGamepad();

  function readPlayerInput(playerIndex) {
    if (playerIndex === 0) {
      return {
        left: keysDown.has("KeyA"),
        right: keysDown.has("KeyD"),
        jumpPressed: keysJustPressed.has("KeyW"),
        guard: keysDown.has("KeyS"),
        attackPressed: keysJustPressed.has("KeyJ"),
        charge: keysDown.has("KeyK"),
        chargePressed: keysJustPressed.has("KeyK"),
        dashPressed: keysJustPressed.has("KeyL"),
        skill1Pressed: keysJustPressed.has("KeyU"),
        skill2Pressed: keysJustPressed.has("KeyI"),
        ultPressed: keysJustPressed.has("KeyO"),
      };
    } else {
      return {
        left: keysDown.has("ArrowLeft"),
        right: keysDown.has("ArrowRight"),
        jumpPressed: keysJustPressed.has("ArrowUp"),
        guard: keysDown.has("ArrowDown"),
        attackPressed: keysJustPressed.has("Numpad1") || keysJustPressed.has("Comma"),
        charge: keysDown.has("Numpad2") || keysDown.has("Period"),
        chargePressed: keysJustPressed.has("Numpad2") || keysJustPressed.has("Period"),
        dashPressed: keysJustPressed.has("Numpad3") || keysJustPressed.has("Slash"),
        skill1Pressed: keysJustPressed.has("Numpad4") || keysJustPressed.has("Semicolon"),
        skill2Pressed: keysJustPressed.has("Numpad5") || keysJustPressed.has("Quote"),
        ultPressed: keysJustPressed.has("Numpad6") || keysJustPressed.has("Enter"),
      };
    }
  }

  class AnimeBrawlGame {
    constructor() {
      this.scene = "title";
      this.mode = "cpu";
      this.difficulty = "normal";
      this.stageId = window.STAGES[1].id; // Default to Shibuya Night (gorgeous!)

      this.p1CharIdx = 0; // Goku
      this.p2CharIdx = 6; // Ichigo
      this.selectingSlot = 0;

      this.fighters = [];
      this.cpu = new window.CPUController("normal");
      this.paused = false;

      this.roundNum = 1;
      this.scores = [0, 0];
      this.roundTimer = 99;
      this.frameCounter = 0;
      this.roundPhase = "intro";
      this.phaseTimer = 0;

      this.hitStop = 0;
      this.ultFreezeTimer = 0;
      this.slowMoTimer = 0;
      this.shake = 0;
      this.camX = CANVAS_W * 0.5;
      this.camY = CANVAS_H * 0.5;
      this.camZoom = 1;
      this.camZoomBoost = 0;
      this.domainOverlay = { timer: 0 };

      this.initUI();
      this.startLoop();
    }

    initUI() {
      document.querySelectorAll(".mode-buttons .btn-anime").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (window.SchoolAuth && !window.SchoolAuth.isLoggedIn()) {
            window.SchoolAuth.openGate();
            return;
          }
          window.Sound.init();
          window.Sound.sfxSelect();
          window.Sound.playMenuBgm();
          this.mode = btn.dataset.mode;
          if (this.mode === "online") {
            this.openOnlineModal();
          } else {
            this.openSelectScreen();
          }
        });
      });

      document.getElementById("btn-back-title").addEventListener("click", () => {
        window.Sound.sfxSelect();
        this.showScreen("title");
      });

      const openControls = () => {
        window.Sound.sfxSelect();
        if (this.scene === "battle" && !this.paused) {
          this.paused = true;
          this.pausedByControls = true;
        }
        modalControls.classList.remove("hidden");
      };
      const closeControls = () => {
        window.Sound.sfxSelect();
        modalControls.classList.add("hidden");
        if (this.pausedByControls) {
          this.paused = false;
          this.pausedByControls = false;
        }
      };
      this.closeControls = closeControls;
      document.getElementById("btn-open-controls").addEventListener("click", openControls);
      document.getElementById("btn-hud-help").addEventListener("click", openControls);
      document.getElementById("btn-close-controls").addEventListener("click", closeControls);

      const fsTitle = document.getElementById("btn-fullscreen-title");
      const fsHud = document.getElementById("btn-hud-fullscreen");
      if (fsTitle) fsTitle.addEventListener("click", toggleFullscreenMode);
      if (fsHud) fsHud.addEventListener("click", toggleFullscreenMode);

      const fsGuideModal = document.getElementById("modal-fullscreen-guide");
      ["btn-fs-guide-close", "btn-fs-guide-ok"].forEach((id) => {
        const el = document.getElementById(id);
        if (el && fsGuideModal) el.addEventListener("click", () => fsGuideModal.classList.add("hidden"));
      });

      this.initShareQRUI();

      if (window.QuizUnlock) {
        window.QuizUnlock.initControls();
        window.QuizUnlock.onStateChange = () => this.refreshSelectUI();
      }
      if (window.SchoolAuth) {
        window.SchoolAuth.onAuthChange = (user) => {
          if (window.QuizUnlock && window.QuizUnlock.reloadForCurrentUser) {
            window.QuizUnlock.reloadForCurrentUser();
          }
          if (!user || !user.loggedIn) {
            this.showScreen("title");
          } else {
            if (window.CloudStats && window.CloudStats.syncFromCloud) {
              window.CloudStats.syncFromCloud().then(() => this.refreshSelectUI());
            }
            this.refreshSelectUI();
            if (this.tryAutoJoinFromQuery) this.tryAutoJoinFromQuery();
          }
        };
        window.SchoolAuth.initUI();
        if (window.SchoolAuth.isLoggedIn() && window.CloudStats && window.CloudStats.syncFromCloud) {
          window.CloudStats.syncFromCloud().then(() => this.refreshSelectUI());
        }
      }
      this.initOnlineUI();
      this.initCloudLeaderboardUI();

      const toggleBgmHandler = () => {
        const on = window.Sound.toggleBgm();
        document.getElementById("btn-toggle-bgm").textContent = on ? "🔊 音樂：開" : "🔇 音樂：關";
        document.getElementById("btn-hud-bgm").textContent = on ? "🔊" : "🔇";
      };
      document.getElementById("btn-toggle-bgm").addEventListener("click", toggleBgmHandler);
      document.getElementById("btn-hud-bgm").addEventListener("click", toggleBgmHandler);

      // Theme indicator sync & manual cycle button + YouTube mini-dock collapse toggle
      const themeBtn = document.getElementById("btn-hud-theme");
      const ytDockLabel = document.getElementById("yt-dock-label");
      const ytCollapseBtn = document.getElementById("btn-yt-collapse");
      const ytDock = document.getElementById("yt-mini-dock");
      if (ytCollapseBtn && ytDock) {
        ytCollapseBtn.addEventListener("click", () => {
          const c = ytDock.classList.toggle("collapsed");
          ytCollapseBtn.textContent = c ? "＋" : "－";
        });
      }
      window.Sound.onThemeChange = (info) => {
        if (ytDockLabel) ytDockLabel.textContent = info.fallback ? `🎵 ${info.label} (合成備援)` : `🎵 ${info.label}`;
        if (!themeBtn) return;
        if (!info.enabled) {
          themeBtn.textContent = "🔇 已靜音";
        } else {
          themeBtn.textContent = info.fallback ? `🎵 ${info.label}(合成)` : `🎵 ${info.label}`;
        }
      };
      if (themeBtn) {
        themeBtn.addEventListener("click", () => {
          window.Sound.sfxSelect();
          window.Sound.cycleTheme();
        });
      }

      document.querySelectorAll(".diff-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          window.Sound.sfxSelect();
          document.querySelectorAll(".diff-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          this.difficulty = btn.dataset.diff;
          this.cpu.setDifficulty(this.difficulty);
        });
      });

      // Build Anime Grouped Fighter Roster Grid (auto-widen ANY group with >3 fighters, e.g. Demon Slayer!)
      const rosterGrid = document.getElementById("roster-grid");
      const colTemplate = window.ANIME_GROUPS.map((group) => {
        const count = window.CHARACTERS.filter((c) => c.animeKey === group.key).length;
        return count > 3 ? "minmax(0, 1.85fr)" : "minmax(0, 1fr)";
      }).join(" ");
      rosterGrid.style.setProperty("grid-template-columns", colTemplate, "important");
      rosterGrid.style.gap = "4px";
      window.ANIME_GROUPS.forEach((group) => {
        const groupChars = window.CHARACTERS
          .map((char, idx) => ({ char, idx }))
          .filter((item) => item.char.animeKey === group.key);
        const col = document.createElement("div");
        col.className = "anime-col" + (groupChars.length > 3 ? " anime-col-wide" : "");
        col.dataset.anime = group.key;
        col.innerHTML = `<div class="anime-col-header" style="background:${group.color};">${group.name}</div><div class="anime-col-cards"></div>`;
        const colCards = col.querySelector(".anime-col-cards");

        groupChars.forEach(({ char, idx }) => {
          const card = document.createElement("div");
          card.className = "roster-card";
          card.dataset.idx = idx;
          card.dataset.charId = char.id;
          card.innerHTML = `
            <div class="card-badges"></div>
            <div class="card-lock-seal"><span class="card-lock-stamp">🔒 0/5</span></div>
            <img class="card-portrait" src="${char.portraitSrc}" alt="${char.name}" />
            <div class="card-gradient"></div>
            <div class="card-meta">
              <div class="card-name">${char.name}</div>
            </div>
          `;
          card.addEventListener("click", () => {
            window.Sound.sfxSelect();
            const needUnlock = window.QuizUnlock && !window.QuizUnlock.isUnlocked(char.id) &&
              (this.selectingSlot === 0 || this.mode === "pvp");
            if (needUnlock) {
              window.QuizUnlock.openUnlockTrial(char, (unlockedChar) => {
                const uIdx = window.CHARACTERS.findIndex((c) => c.id === unlockedChar.id);
                if (uIdx >= 0) {
                  if (this.selectingSlot === 0 || this.mode !== "pvp") {
                    this.p1CharIdx = uIdx;
                    this.selectingSlot = 1;
                  } else {
                    this.p2CharIdx = uIdx;
                    this.selectingSlot = 0;
                  }
                }
                this.refreshSelectUI();
              });
              return;
            }
            if (this.selectingSlot === 0) {
              this.p1CharIdx = idx;
              this.selectingSlot = 1;
            } else {
              this.p2CharIdx = idx;
              this.selectingSlot = 0;
            }
            this.refreshSelectUI();
          });
          colCards.appendChild(card);
        });
        rosterGrid.appendChild(col);
      });

      if (window.SpriteEngine) {
        const updateJusBadge = (charId) => {
          const el = rosterGrid.querySelector(`.roster-card[data-char-id="${charId}"] .card-anime`);
          if (el) el.textContent = "✨ 高清像素";
        };
        window.SpriteEngine.onSheetLoaded = updateJusBadge;
        window.CHARACTERS.forEach((c) => {
          if (window.SpriteEngine.hasCustomSheet(c.id)) updateJusBadge(c.id);
        });
      }

      // Build Visual Stage Thumbnail Cards (4 Columns x 2 Rows for 7 Stages)
      const stageWrap = document.getElementById("stage-buttons");
      stageWrap.style.gridTemplateColumns = "repeat(4, 1fr)";
      stageWrap.style.gap = "4px";
      window.STAGES.forEach((st) => {
        const btn = document.createElement("button");
        btn.className = "stage-btn" + (st.id === this.stageId ? " active" : "");
        btn.style.backgroundImage = st.fallbackThumb
          ? `url('${st.imageSrc}'), ${st.fallbackThumb}`
          : `url('${st.imageSrc}')`;
        btn.innerHTML = `
          <div class="stage-btn-name">${st.name}</div>
          <div class="stage-btn-tag">${st.tag}</div>
        `;
        btn.addEventListener("click", () => {
          window.Sound.sfxSelect();
          this.stageId = st.id;
          document.querySelectorAll(".stage-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
        });
        stageWrap.appendChild(btn);
      });

      document.getElementById("btn-start-battle").addEventListener("click", () => {
        window.Sound.init();
        const p1Char = window.CHARACTERS[this.p1CharIdx];
        if (window.QuizUnlock && !window.QuizUnlock.bypassTrial) {
          if (!window.QuizUnlock.isUnlocked(p1Char.id)) {
            window.Sound.sfxGuard();
            window.QuizUnlock.openUnlockTrial(p1Char, () => this.refreshSelectUI());
            return;
          }
          const p2Char = window.CHARACTERS[this.p2CharIdx];
          if (this.mode === "pvp" && !window.QuizUnlock.isUnlocked(p2Char.id)) {
            window.Sound.sfxGuard();
            window.QuizUnlock.openUnlockTrial(p2Char, () => this.refreshSelectUI());
            return;
          }
          window.Sound.sfxSelect();
          window.QuizUnlock.openBattleTrial(p1Char, () => {
            window.Sound.sfxRoundStart();
            this.startMatch();
          });
          return;
        }
        window.Sound.sfxRoundStart();
        this.startMatch();
      });

      document.getElementById("btn-hud-pause").addEventListener("click", () => this.togglePause());
      document.getElementById("btn-resume").addEventListener("click", () => this.togglePause());
      document.getElementById("btn-restart-match").addEventListener("click", () => {
        this.paused = false;
        modalPause.classList.add("hidden");
        if (this.mode === "online" && window.OnlineNet) {
          if (window.OnlineNet.role === "host") {
            window.OnlineNet.hostRematch();
            this.startMatch();
          } else {
            window.OnlineNet.send("guest_rematch_req", { name: window.OnlineNet.guestName });
            window.Effects.showBanner("等待房主", "已通知房主重新開局", "#00e5ff", 70);
          }
          return;
        }
        this.startMatch();
      });
      document.getElementById("btn-to-select").addEventListener("click", () => {
        this.paused = false;
        modalPause.classList.add("hidden");
        if (this.mode === "online" && window.OnlineNet) {
          window.OnlineNet.leaveRoom();
          this.openOnlineModal();
        } else {
          this.openSelectScreen();
        }
      });
      document.getElementById("btn-to-title").addEventListener("click", () => {
        this.paused = false;
        modalPause.classList.add("hidden");
        if (this.mode === "online" && window.OnlineNet) window.OnlineNet.leaveRoom();
        this.showScreen("title");
      });

      document.getElementById("btn-rematch").addEventListener("click", () => {
        if (this.mode === "online" && window.OnlineNet) {
          const net = window.OnlineNet;
          const myChar = window.CHARACTERS[net.role === "host" ? net.p1CharIdx : net.p2CharIdx] || window.CHARACTERS[0];
          const btn = document.getElementById("btn-rematch");
          const lbl = btn && btn.querySelector(".btn-label");
          const bypass = window.QuizUnlock && window.QuizUnlock.bypassTrial;

          const proceedOnlineRematch = () => {
            if (net.role === "host") {
              net.hostRematchReady = true;
              if (net.guestRematchReady || bypass) {
                modalVictory.classList.add("hidden");
                net.hostRematch();
                this.startMatch();
              } else {
                if (lbl) lbl.textContent = "✅ 已答完！等對手答完 5 題…";
                if (btn) btn.disabled = true;
                net.send("host_rematch_ready", { name: net.hostName });
              }
            } else {
              net.guestRematchReady = true;
              if (lbl) lbl.textContent = "✅ 已答完！等待房主開局…";
              if (btn) btn.disabled = true;
              net.send("guest_rematch_req", { name: net.guestName });
            }
          };

          if (window.QuizUnlock && !bypass) {
            window.Sound && window.Sound.sfxSelect();
            window.QuizUnlock.openBattleTrial(myChar, proceedOnlineRematch);
          } else {
            proceedOnlineRematch();
          }
          return;
        }
        modalVictory.classList.add("hidden");
        this.startMatch();
      });
      document.getElementById("btn-victory-select").addEventListener("click", () => {
        modalVictory.classList.add("hidden");
        if (this.mode === "online" && window.OnlineNet) {
          window.OnlineNet.requestReturnLobby();
          this.showScreen("title");
          this.openOnlineModal();
        } else {
          this.openSelectScreen();
        }
      });
      document.getElementById("btn-victory-title").addEventListener("click", () => {
        modalVictory.classList.add("hidden");
        if (this.mode === "online" && window.OnlineNet) window.OnlineNet.leaveRoom();
        this.showScreen("title");
      });
    }

    initOnlineUI() {
      const net = window.OnlineNet;
      const modal = document.getElementById("modal-online");
      if (!net || !modal) return;

      const entryPane = document.getElementById("online-entry-pane");
      const roomPane = document.getElementById("online-room-pane");
      const statusMsg = document.getElementById("online-status-msg");
      const cfgStatus = document.getElementById("online-cfg-status");
      const cfgForm = document.getElementById("online-cfg-form");
      const urlInp = document.getElementById("online-sb-url");
      const keyInp = document.getElementById("online-sb-key");
      const codeInp = document.getElementById("online-code-input");
      const stageSel = document.getElementById("online-stage-select");
      const rosterMini = document.getElementById("online-roster-mini");

      if (stageSel && window.STAGES) {
        stageSel.innerHTML = "";
        window.STAGES.forEach((st) => {
          const opt = document.createElement("option");
          opt.value = st.id;
          opt.textContent = `${st.name}（${st.tag}）`;
          stageSel.appendChild(opt);
        });
        stageSel.addEventListener("change", () => net.setStage(stageSel.value));
      }

      const showOnlineStatus = (txt, type = "info") => {
        if (!statusMsg) return;
        if (!txt) { statusMsg.classList.add("hidden"); return; }
        statusMsg.textContent = txt;
        statusMsg.className = `school-auth-msg ${type === "err" ? "err" : "ok"}`;
      };

      const syncCfgBanner = () => {
        const has = net.hasCredentials();
        if (cfgStatus) {
          cfgStatus.textContent = has
            ? "🟢 已就緒：已設定 Supabase 雲端即時對戰伺服器（443 加密通道）"
            : "⚠️ 尚未設定 Supabase 連線資料（請按右邊「⚙️ Supabase 連線設定」貼上 URL 同 Anon Key）";
        }
        const c = net.getCredentials();
        if (urlInp && !urlInp.value) urlInp.value = c.url || "";
        if (keyInp && !keyInp.value) keyInp.value = c.key || "";
      };

      const renderMiniRoster = () => {
        if (!rosterMini) return;
        rosterMini.style.display = "grid";
        rosterMini.style.gridTemplateColumns = `repeat(${window.ANIME_GROUPS.length}, minmax(0, 1fr))`;
        rosterMini.style.gap = "4px";
        rosterMini.style.width = "100%";
        rosterMini.style.minWidth = "0";
        rosterMini.innerHTML = "";
        const myIdx = net.role === "guest" ? net.p2CharIdx : net.p1CharIdx;
        window.CHARACTERS.forEach((ch, idx) => {
          const unlocked = !window.QuizUnlock || window.QuizUnlock.isUnlocked(ch.id);
          const card = document.createElement("div");
          card.className = `online-mini-card${unlocked ? "" : " locked"}${idx === myIdx ? " mine" : ""}`;
          card.style.cssText = "position:relative;min-width:0;width:100%;height:50px;max-height:50px;overflow:hidden;border-radius:4px;cursor:pointer;";
          card.innerHTML = `
            <img src="${ch.portraitSrc}" alt="${ch.name}" style="position:absolute;inset:0;width:100%;height:100%;max-height:50px;object-fit:cover;object-position:center 20%;display:block;" />
            ${unlocked ? "" : `<div class="online-mini-lock" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:13px;z-index:2;">🔒</div>`}
            <div class="online-mini-name" style="position:absolute;left:0;right:0;bottom:0;background:rgba(0,0,0,0.82);font-size:10px;text-align:center;color:#fff;z-index:3;">${ch.name}</div>
          `;
          card.addEventListener("click", () => {
            window.Sound.sfxSelect();
            if (!unlocked && window.QuizUnlock) {
              window.QuizUnlock.openUnlockTrial(ch, () => {
                net.setMyCharacter(idx);
                renderMiniRoster();
              });
              return;
            }
            net.setMyCharacter(idx);
          });
          rosterMini.appendChild(card);
        });
      };

      const refreshLobby = () => {
        syncCfgBanner();
        const inRoom = Boolean(net.role && net.roomCode);
        entryPane.classList.toggle("hidden", inRoom);
        roomPane.classList.toggle("hidden", !inRoom);
        if (!inRoom) return;

        document.getElementById("online-room-code-display").textContent = net.roomCode;
        const c1 = window.CHARACTERS[net.p1CharIdx] || window.CHARACTERS[0];
        const c2 = window.CHARACTERS[net.p2CharIdx] || window.CHARACTERS[6];
        document.getElementById("online-p1-img").src = c1.portraitSrc;
        document.getElementById("online-p2-img").src = c2.portraitSrc;
        document.getElementById("online-p1-user").textContent = net.hostName;
        document.getElementById("online-p2-user").textContent = net.guestName;
        document.getElementById("online-p1-char").textContent = c1.name;
        document.getElementById("online-p2-char").textContent = c2.name;

        const r1 = document.getElementById("online-p1-ready");
        const r2 = document.getElementById("online-p2-ready");
        r1.textContent = net.hostReady ? "✅ 已準備 READY!" : "揀角中…";
        r1.classList.toggle("ready", net.hostReady);
        r2.textContent = !net.peerJoined ? "等待輸入房號加入…" : net.guestReady ? "✅ 已準備 READY!" : "揀角中…";
        r2.classList.toggle("ready", net.peerJoined && net.guestReady);

        const stageRow = document.getElementById("online-stage-row");
        if (stageRow) stageRow.style.display = net.role === "host" ? "flex" : "none";
        if (stageSel) stageSel.value = net.stageId;

        const readyBtn = document.getElementById("btn-online-ready");
        const startBtn = document.getElementById("btn-online-start");
        const myReady = net.role === "host" ? net.hostReady : net.guestReady;
        const myIdx = net.role === "guest" ? net.p2CharIdx : net.p1CharIdx;
        const myChar = window.CHARACTERS[myIdx];
        const bypass = window.QuizUnlock && window.QuizUnlock.bypassTrial;
        const hasPass = window.QuizUnlock && myChar && window.QuizUnlock.hasFreeBattlePass(myChar.id);
        if (readyBtn) {
          const needQuiz = !myReady && !bypass && !net.localQuizPassed && !hasPass;
          readyBtn.querySelector(".btn-label").textContent = myReady
            ? "↺ 取消準備"
            : needQuiz
              ? "⚔️ 答對 5 題準備 READY"
              : "✅ 準備完成 READY";
        }
        const canStart = net.role === "host" && net.peerJoined && net.hostReady && net.guestReady;
        if (startBtn) startBtn.classList.toggle("hidden", !canStart);

        renderMiniRoster();
      };

      net.onStatus = showOnlineStatus;
      net.onLobbyUpdate = refreshLobby;
      net.onStartMatch = (payload) => {
        this.mode = "online";
        this.p1CharIdx = payload.p1CharIdx;
        this.p2CharIdx = payload.p2CharIdx;
        this.stageId = payload.stageId;
        net.localQuizPassed = false;
        net.hostRematchReady = false;
        net.guestRematchReady = false;
        modal.classList.add("hidden");
        if (net.role === "host") net.installHostMirrorHooks();
        this.startMatch();
      };
      net.onRematch = (payload) => {
        if (payload) {
          if (typeof payload.p1CharIdx === "number") this.p1CharIdx = payload.p1CharIdx;
          if (typeof payload.p2CharIdx === "number") this.p2CharIdx = payload.p2CharIdx;
          if (payload.stageId) this.stageId = payload.stageId;
        }
        net.localQuizPassed = false;
        net.hostRematchReady = false;
        net.guestRematchReady = false;
        modal.classList.add("hidden");
        modalVictory.classList.add("hidden");
        this.startMatch();
      };
      net.onGuestRematchReq = () => {
        if (net.hostRematchReady) {
          modalVictory.classList.add("hidden");
          net.hostRematch();
          this.startMatch();
          return;
        }
        const btn = document.getElementById("btn-rematch");
        const lbl = btn && btn.querySelector(".btn-label");
        if (lbl && !modalVictory.classList.contains("hidden")) {
          const bypass = window.QuizUnlock && window.QuizUnlock.bypassTrial;
          lbl.textContent = bypass ? "🔥 對手已就緒・再戰一局！" : "🔥 對手已答完・答 5 題再開戰！";
        }
      };
      net.onHostRematchReady = () => {
        const btn = document.getElementById("btn-rematch");
        const lbl = btn && btn.querySelector(".btn-label");
        if (lbl && !modalVictory.classList.contains("hidden") && !net.guestRematchReady) {
          lbl.textContent = "🔥 房主已答完・快答 5 題再開戰！";
        }
      };
      net.onReturnLobby = () => {
        modalVictory.classList.add("hidden");
        modalPause.classList.add("hidden");
        this.paused = false;
        this.showScreen("title");
        this.openOnlineModal();
      };
      net.onMatchVictory = (winnerIdx) => {
        if (this.scene !== "battle") return;
        this.roundPhase = "done";
        const winChar = this.fighters[winnerIdx] ? this.fighters[winnerIdx].char : window.CHARACTERS[0];
        const winUser = winnerIdx === 0 ? net.hostName : net.guestName;
        document.getElementById("victory-art-banner").style.backgroundImage = `url('${winChar.portraitSrc}')`;
        document.getElementById("victory-winner-name").textContent = `${winChar.name}（${winUser}）獲勝！`;
        document.getElementById("victory-quote").textContent = winChar.winQuote;
        this.resetVictoryModalButtons();
        modalVictory.classList.remove("hidden");
        if (window.CloudStats && window.CloudStats.recordMatchOutcome) {
          window.CloudStats.recordMatchOutcome({
            isOnline: true,
            won: winnerIdx === 1,
            maxCombo: this.matchMaxComboP2 || 0,
          });
        }
      };
      net.onPeerLeft = () => {
        if (this.scene === "battle") {
          window.Effects.showBanner("對手離線", "對手已離開對戰房間", "#ff1744", 120);
        }
      };

      document.getElementById("btn-online-close").addEventListener("click", () => {
        net.leaveRoom();
        modal.classList.add("hidden");
      });
      document.getElementById("btn-online-leave").addEventListener("click", () => {
        net.leaveRoom();
        showOnlineStatus("");
      });
      const toggleCfgBtn = document.getElementById("btn-online-toggle-cfg");
      if (toggleCfgBtn && cfgForm) {
        toggleCfgBtn.addEventListener("click", () => {
          cfgForm.classList.toggle("hidden");
        });
      }
      const saveCfgBtn = document.getElementById("btn-online-save-cfg");
      if (saveCfgBtn && cfgForm) {
        saveCfgBtn.addEventListener("click", () => {
          net.saveLocalCredentials(urlInp ? urlInp.value : "", keyInp ? keyInp.value : "");
          syncCfgBanner();
          cfgForm.classList.add("hidden");
          showOnlineStatus("✅ 已儲存連線設定！而家可以開設或加入房間！", "ok");
        });
      }

      document.getElementById("btn-online-create").addEventListener("click", async () => {
        try {
          showOnlineStatus("⏳ 正在建立 4 位數即時對戰房…", "info");
          await net.createRoom(this.stageId);
        } catch (err) {
          showOnlineStatus(`❌ ${err.message}`, "err");
        }
      });

      document.getElementById("btn-online-join").addEventListener("click", async () => {
        try {
          showOnlineStatus("⏳ 正在加入房間…", "info");
          await net.joinRoom(codeInp.value);
        } catch (err) {
          showOnlineStatus(`❌ ${err.message}`, "err");
        }
      });

      document.getElementById("btn-online-copy-code").addEventListener("click", () => {
        if (navigator.clipboard && net.roomCode) {
          navigator.clipboard.writeText(net.roomCode).catch(() => {});
          showOnlineStatus(`📋 已複製房號 ${net.roomCode}！傳俾朋友即可入場！`, "ok");
        }
      });

      const roomQrBtn = document.getElementById("btn-online-room-qr");
      if (roomQrBtn) {
        roomQrBtn.addEventListener("click", () => {
          window.Sound && window.Sound.sfxSelect();
          if (this.openShareQR && net.roomCode) {
            this.openShareQR(net.roomCode);
          }
        });
      }

      document.getElementById("btn-online-ready").addEventListener("click", () => {
        const myReady = net.role === "host" ? net.hostReady : net.guestReady;
        if (myReady) {
          window.Sound.sfxSelect();
          net.toggleMyReady();
          return;
        }
        const myIdx = net.role === "guest" ? net.p2CharIdx : net.p1CharIdx;
        const myChar = window.CHARACTERS[myIdx];
        if (window.QuizUnlock && myChar && !window.QuizUnlock.isUnlocked(myChar.id)) {
          window.Sound.sfxGuard(false);
          showOnlineStatus(`🔒 你仲未解鎖「${myChar.name}」！請先點上面 🔒 頭像答對 5 題解鎖角色！`, "err");
          return;
        }
        const bypass = window.QuizUnlock && window.QuizUnlock.bypassTrial;
        if (window.QuizUnlock && !bypass && !net.localQuizPassed) {
          window.Sound.sfxSelect();
          window.QuizUnlock.openBattleTrial(myChar, () => {
            net.localQuizPassed = true;
            window.Sound && window.Sound.sfxSelect();
            if (!(net.role === "host" ? net.hostReady : net.guestReady)) {
              net.toggleMyReady();
            }
          });
          return;
        }
        window.Sound.sfxSelect();
        net.toggleMyReady();
      });

      document.getElementById("btn-online-start").addEventListener("click", () => {
        window.Sound.sfxRoundStart();
        net.hostStartMatch();
      });

      this.openOnlineModal = () => {
        syncCfgBanner();
        refreshLobby();
        modal.classList.remove("hidden");
      };

      // Auto-join online room when opened via Room QR Code (?room=XXXX)!
      const tryAutoJoinFromQuery = () => {
        if (this._autoJoinConsumed) return;
        try {
          const params = new URLSearchParams(window.location.search || "");
          const roomCode = (params.get("room") || "").replace(/\D/g, "").slice(0, 4);
          if (roomCode.length !== 4) return;
          if (window.SchoolAuth && !window.SchoolAuth.isLoggedIn()) return; // wait until student finishes login
          this._autoJoinConsumed = true;
          this.openOnlineModal();
          if (codeInp) codeInp.value = roomCode;
          showOnlineStatus(`📱 已掃碼偵測房號 ${roomCode}，正在自動加入房間…`, "info");
          net.joinRoom(roomCode).catch((err) => showOnlineStatus(`❌ ${err.message}`, "err"));
        } catch (_) {}
      };
      this.tryAutoJoinFromQuery = tryAutoJoinFromQuery;
      setTimeout(tryAutoJoinFromQuery, 450);
    }

    initShareQRUI() {
      const qrModal = document.getElementById("modal-qr");
      const qrCanvas = document.getElementById("qr-canvas");
      const qrTitle = document.getElementById("qr-modal-title");
      const qrBadge = document.getElementById("qr-modal-badge");
      const qrSub = document.getElementById("qr-modal-sub");
      const qrRoomHi = document.getElementById("qr-room-highlight");
      const qrUrlBox = document.getElementById("qr-url-text");
      const qrCopyBtn = document.getElementById("btn-qr-copy");
      if (!qrModal || !qrCanvas) return;

      let currentShareUrl = "https://jumpsciarcade.vercel.app/";
      const getBaseShareUrl = () => {
        const host = window.location && window.location.hostname;
        if (host && host !== "127.0.0.1" && host !== "localhost" && window.location.protocol.startsWith("http")) {
          return `${window.location.origin}${window.location.pathname}`;
        }
        return "https://jumpsciarcade.vercel.app/";
      };

      this.openShareQR = (roomCode = "") => {
        const base = getBaseShareUrl();
        const isRoom = /^\d{4}$/.test(String(roomCode || ""));
        currentShareUrl = isRoom ? `${base}?room=${roomCode}` : base;

        if (qrBadge) qrBadge.textContent = isRoom ? "ROOM INVITE QR · 一掃直入房間" : "SHARE QR CODE · 課堂一掃即玩";
        if (qrTitle) qrTitle.textContent = isRoom ? `📱 掃碼直入對戰房` : "📱 掃碼進入動漫熱血大亂鬥";
        if (qrSub) {
          qrSub.textContent = isRoom
            ? "朋友用手機／iPad 掃描此 QR Code，會自動打開遊戲並直入呢間房開戰！"
            : "老師可投影此 QR Code，同學用手機或 iPad 相機一掃即可打開遊戲！";
        }
        if (qrRoomHi) {
          qrRoomHi.textContent = isRoom ? `房號 ${roomCode}` : "";
          qrRoomHi.classList.toggle("hidden", !isRoom);
        }
        if (qrUrlBox) qrUrlBox.textContent = currentShareUrl;
        if (qrCopyBtn) {
          const lbl = qrCopyBtn.querySelector(".btn-label");
          if (lbl) lbl.textContent = "📋 複製連結";
        }
        if (window.QRMini && window.QRMini.renderToCanvas) {
          window.QRMini.renderToCanvas(qrCanvas, currentShareUrl, 240);
        }
        qrModal.classList.remove("hidden");
      };

      const titleQrBtn = document.getElementById("btn-share-qr-title");
      if (titleQrBtn) {
        titleQrBtn.addEventListener("click", () => {
          window.Sound && window.Sound.sfxSelect();
          this.openShareQR("");
        });
      }
      ["btn-qr-close", "btn-qr-done"].forEach((id) => {
        const b = document.getElementById(id);
        if (b) b.addEventListener("click", () => qrModal.classList.add("hidden"));
      });
      if (qrCopyBtn) {
        qrCopyBtn.addEventListener("click", () => {
          if (navigator.clipboard) navigator.clipboard.writeText(currentShareUrl).catch(() => {});
          const lbl = qrCopyBtn.querySelector(".btn-label");
          if (lbl) lbl.textContent = "✅ 已複製連結！";
        });
      }
    }

    initCloudLeaderboardUI() {
      const lbModal = document.getElementById("modal-leaderboard");
      const lbBody = document.getElementById("lb-list-body");
      const lbSubj = document.getElementById("lb-subj-filter");
      const lbClass = document.getElementById("lb-class-filter");
      const lbTabs = document.querySelectorAll(".lb-tab-btn");

      let activeTab = "quiz";

      const renderLeaderboard = async () => {
        if (!lbBody || !window.CloudStats) return;
        lbBody.innerHTML = `<div class="lb-empty">⏳ 正在讀取 Supabase 雲端排行榜…</div>`;
        const res = await window.CloudStats.fetchLeaderboard({
          subject: lbSubj ? lbSubj.value : "all",
          tab: activeTab,
          classCode: lbClass ? lbClass.value : "all",
        });
        if (res.error) {
          lbBody.innerHTML = `<div class="lb-empty">⚠️ ${res.error}</div>`;
          return;
        }
        const rows = res.rows || [];
        if (!rows.length) {
          lbBody.innerHTML = `<div class="lb-empty">🏆 暫時未有同學上榜！快啲答題解鎖角色或開房對戰搶佔第 1 名！</div>`;
          return;
        }
        const myEmail = window.SchoolAuth && window.SchoolAuth.isLoggedIn()
          ? String(window.SchoolAuth.user.email || "").toLowerCase()
          : "";
        const medals = ["🥇", "🥈", "🥉"];
        const subjNames = { bio: "生物", sci1: "中一科學", sci2: "中二科學", all: "全科" };

        lbBody.innerHTML = rows.map((r, i) => {
          const isMe = myEmail && String(r.email || "").toLowerCase() === myEmail;
          const rankHtml = medals[i] || `#${i + 1}`;
          let mainMetric = "";
          let subBadge = "";
          if (activeTab === "online") {
            mainMetric = `${r.online_wins || 0} 勝`;
            subBadge = `共 ${r.online_matches || 0} 場連機`;
          } else if (activeTab === "battle") {
            mainMetric = `${(r.cpu_wins || 0) + (r.online_wins || 0)} 勝`;
            subBadge = `最高 ${r.max_combo || 0} 連擊`;
          } else {
            mainMetric = `答對 ${r.quiz_correct || 0} 題`;
            subBadge = `解鎖 ${r.unlocked_count || 0}/${window.CHARACTERS.length} 角`;
          }
          const clsBadge = r.class_code
            ? `<span style="display:inline-block;padding:1px 6px;margin-right:6px;border-radius:4px;background:rgba(255,213,79,0.2);border:1px solid rgba(255,213,79,0.55);color:#ffd54f;font-size:11px;font-weight:900;vertical-align:middle;">${r.class_code}</span>`
            : "";
          return `
            <div class="lb-row ${isMe ? "me" : ""}">
              <div class="lb-rank">${rankHtml}</div>
              <div>
                <div class="lb-name">${clsBadge}${r.display_name || r.email}${isMe ? "（你）" : ""}</div>
                <div class="lb-sub">${r.class_code ? `${r.class_code} · ` : ""}${subjNames[r.subject_group] || "全科"}</div>
              </div>
              <span class="lb-badge-sm">${subBadge}</span>
              <div class="lb-metric">${mainMetric}</div>
            </div>
          `;
        }).join("");
      };

      const openLb = () => {
        window.Sound && window.Sound.sfxSelect();
        if (lbModal) {
          lbModal.classList.remove("hidden");
          renderLeaderboard();
        }
      };
      ["btn-open-leaderboard-title", "btn-open-leaderboard-select"].forEach((id) => {
        const b = document.getElementById(id);
        if (b) b.addEventListener("click", openLb);
      });
      const lbClose = document.getElementById("btn-lb-close");
      if (lbClose && lbModal) lbClose.addEventListener("click", () => lbModal.classList.add("hidden"));
      const lbRefresh = document.getElementById("btn-lb-refresh");
      if (lbRefresh) lbRefresh.addEventListener("click", () => { window.Sound && window.Sound.sfxSelect(); renderLeaderboard(); });
      lbTabs.forEach((t) => {
        t.addEventListener("click", () => {
          window.Sound && window.Sound.sfxSelect();
          activeTab = t.dataset.lbTab;
          lbTabs.forEach((x) => x.classList.toggle("active", x === t));
          renderLeaderboard();
        });
      });
      if (lbSubj) lbSubj.addEventListener("change", renderLeaderboard);
      if (lbClass) lbClass.addEventListener("change", renderLeaderboard);

      // ===== TEACHER REMOTE CLOUD RESET MODAL =====
      const trModal = document.getElementById("modal-teacher-reset");
      const trList = document.getElementById("treset-student-list");
      const trStatus = document.getElementById("treset-status");
      const trClassSel = document.getElementById("treset-class-select");
      const trAlsoScores = document.getElementById("treset-also-scores");

      const showTrStatus = (txt, isOk = true) => {
        if (!trStatus) return;
        if (!txt) { trStatus.classList.add("hidden"); return; }
        trStatus.textContent = txt;
        trStatus.className = `school-auth-msg ${isOk ? "ok" : "err"}`;
      };

      const getAdminPass = () => (window.QuizUnlock && window.QuizUnlock._verifiedAdminPass) || "";

      const loadStudents = async () => {
        if (!trList || !window.CloudStats) return;
        trList.innerHTML = `<div class="lb-empty">⏳ 正在載入雲端學生名單…</div>`;
        const res = await window.CloudStats.fetchAllStudentsForAdmin();
        if (res.error) {
          trList.innerHTML = `<div class="lb-empty">⚠️ ${res.error}</div>`;
          return;
        }
        const rows = res.rows || [];
        if (!rows.length) {
          trList.innerHTML = `<div class="lb-empty">暫時未有學生登入紀錄（學生登入並答題後會自動顯示喺呢度）。</div>`;
          return;
        }
        trList.innerHTML = "";
        rows.forEach((r) => {
          const rowEl = document.createElement("div");
          rowEl.className = "lb-row";
          rowEl.innerHTML = `
            <div class="lb-rank" style="font-size:13px;">${r.class_code || "—"}</div>
            <div>
              <div class="lb-name">${r.display_name || r.email}</div>
              <div class="lb-sub">${r.email}</div>
            </div>
            <span class="lb-badge-sm">解鎖 ${r.unlocked_count || 0}/${window.CHARACTERS.length} · 答對 ${r.quiz_correct || 0}</span>
            <button type="button" class="btn-mini">🔒 重設</button>
          `;
          rowEl.querySelector("button").addEventListener("click", async () => {
            if (!window.confirm(`確定要重設「${r.display_name || r.email}」嘅角色解鎖狀態嗎？`)) return;
            const out = await window.CloudStats.teacherRemoteReset(
              getAdminPass(), "student", r.email, Boolean(trAlsoScores && trAlsoScores.checked)
            );
            if (out && out.ok) {
              showTrStatus(`✅ 已遠端重設「${r.display_name}」！佢下次登入或重整即刻變返 0/5 封印！`, true);
              loadStudents();
            } else {
              showTrStatus(`❌ ${(out && out.error) || "重設失敗（請先登出並重新登入老師模式）"}`, false);
            }
          });
          trList.appendChild(rowEl);
        });
      };

      window.openTeacherResetModal = () => {
        if (!trModal) return;
        showTrStatus("");
        trModal.classList.remove("hidden");
        loadStudents();
      };

      const trClose = document.getElementById("btn-treset-close");
      if (trClose && trModal) trClose.addEventListener("click", () => trModal.classList.add("hidden"));

      const btnClass = document.getElementById("btn-treset-class");
      if (btnClass) {
        btnClass.addEventListener("click", async () => {
          const cls = trClassSel ? trClassSel.value : "1C";
          const clsLabel = cls === "S4" ? "中四（4A–4D）" : `${cls} 班`;
          if (!window.confirm(`確定要重設「${clsLabel}」全部學生嘅角色鎖頭嗎？`)) return;
          const out = await window.CloudStats.teacherRemoteReset(
            getAdminPass(), "class", cls, Boolean(trAlsoScores && trAlsoScores.checked)
          );
          if (out && out.ok) {
            showTrStatus(`✅ 已遠端重設 ${clsLabel}（影響 ${out.affected || 0} 位學生）！`, true);
            loadStudents();
          } else {
            showTrStatus(`❌ ${(out && out.error) || "重設失敗"}`, false);
          }
        });
      }

      const btnAll = document.getElementById("btn-treset-all");
      if (btnAll) {
        btnAll.addEventListener("click", async () => {
          if (!window.confirm("⚠️ 確定要重設「全體所有學生」嘅角色鎖頭（全部變返 0/5）嗎？")) return;
          const out = await window.CloudStats.teacherRemoteReset(
            getAdminPass(), "all", "", Boolean(trAlsoScores && trAlsoScores.checked)
          );
          if (out && out.ok) {
            showTrStatus(`✅ 已遠端重設全體學生（影響 ${out.affected || 0} 位學生）！`, true);
            loadStudents();
          } else {
            showTrStatus(`❌ ${(out && out.error) || "重設失敗"}`, false);
          }
        });
      }

      const btnLocal = document.getElementById("btn-treset-local");
      if (btnLocal) {
        btnLocal.addEventListener("click", () => {
          if (!window.confirm("確定要重設本機目前登入帳號嘅全部角色鎖頭嗎？")) return;
          if (window.QuizUnlock) {
            window.QuizUnlock.bypassTrial = false;
            window.QuizUnlock.resetAllLocks();
          }
          trModal.classList.add("hidden");
        });
      }
    }

    showScreen(name) {
      this.scene = name;
      screenTitle.classList.toggle("active", name === "title");
      screenSelect.classList.toggle("active", name === "select");
      hudBattle.classList.toggle("hidden", name !== "battle");
      modalPause.classList.add("hidden");
      modalVictory.classList.add("hidden");
      if (name !== "battle" && window.Sound && window.Sound.bgmMode === "battle") {
        window.Sound.playMenuBgm();
      }
    }

    openSelectScreen() {
      this.selectingSlot = 0;
      const diffWrap = document.getElementById("difficulty-wrap");
      diffWrap.style.display = "flex";
      diffWrap.style.visibility = this.mode === "cpu" ? "visible" : "hidden";
      diffWrap.style.pointerEvents = this.mode === "cpu" ? "auto" : "none";
      document.getElementById("p2-tag-label").textContent =
        this.mode === "pvp" ? "PLAYER 2" : this.mode === "training" ? "木樁對手" : "CPU";
      this.showScreen("select");
      this.refreshSelectUI();
    }

    refreshSelectUI() {
      const p1 = window.CHARACTERS[this.p1CharIdx];
      const p2 = window.CHARACTERS[this.p2CharIdx];

      this.fillPreview("p1", p1, ["U", "I", "O"]);
      this.fillPreview("p2", p2, ["4/;", "5/'", "6/Enter"]);

      document.querySelectorAll(".roster-card").forEach((card) => {
        const i = Number(card.dataset.idx);
        const char = window.CHARACTERS[i];
        const unlocked = !window.QuizUnlock || window.QuizUnlock.isUnlocked(char.id);
        const prog = window.QuizUnlock ? window.QuizUnlock.getProgress(char.id) : 5;
        card.classList.toggle("locked", !unlocked);
        const sealEl = card.querySelector(".card-lock-seal");
        if (sealEl) {
          sealEl.style.display = unlocked ? "none" : "flex";
          const st = sealEl.querySelector(".card-lock-stamp");
          if (st) st.textContent = `🔒 ${prog}/5`;
        }
        card.classList.remove("selected-p1", "selected-p2", "selected-both");
        const badges = card.querySelector(".card-badges");
        badges.innerHTML = "";
        if (i === this.p1CharIdx && i === this.p2CharIdx) {
          card.classList.add("selected-both");
          badges.innerHTML = `<span class="card-badge b1">1P</span><span class="card-badge b2">2P</span>`;
        } else if (i === this.p1CharIdx) {
          card.classList.add("selected-p1");
          badges.innerHTML = `<span class="card-badge b1">1P</span>`;
        } else if (i === this.p2CharIdx) {
          card.classList.add("selected-p2");
          badges.innerHTML = `<span class="card-badge b2">${this.mode === "pvp" ? "2P" : "CPU"}</span>`;
        }
      });

      const startBtnLabel = document.querySelector("#btn-start-battle .btn-label");
      const bypass = window.QuizUnlock && window.QuizUnlock.bypassTrial;
      const p1Unlocked = !window.QuizUnlock || window.QuizUnlock.isUnlocked(p1.id);
      const hasPass = window.QuizUnlock && window.QuizUnlock.hasFreeBattlePass(p1.id);
      if (startBtnLabel) {
        if (bypass || hasPass) startBtnLabel.textContent = "開戰！FIGHT!!";
        else if (!p1Unlocked) startBtnLabel.textContent = `🔒 答對 5 題解鎖 ${p1.name}`;
        else startBtnLabel.textContent = "⚔️ 答對 5 題即開戰！";
      }

      const hint = document.getElementById("select-step-hint");
      hint.textContent = !p1Unlocked
        ? `點 🔒 角色累積答對 5 題即永久解封（已解鎖 ${window.QuizUnlock.getUnlockedCount()}/${window.CHARACTERS.length}）`
        : hasPass
          ? `🔥 新解鎖 ${p1.name} 獲首場直接開戰資格！按開戰即打！`
          : this.selectingSlot === 0
            ? "點擊角色切換 1P（未解鎖角色點一下即可答題解封）"
            : `點擊頭像切換 ${this.mode === "pvp" ? "2P" : "對手"} 戰士（按開戰答對 5 題即打！）`;
    }

    fillPreview(prefix, char, keys) {
      const standeeEl = document.getElementById(`${prefix}-standee`);
      standeeEl.src = char.spriteSrc;
      standeeEl.classList.toggle("portrait-card-mode", !!char.isPortraitStandee);
      document.getElementById(`${prefix}-bg-art`).style.backgroundImage = `url('${char.portraitSrc}')`;
      document.getElementById(`${prefix}-name`).textContent = char.name;
      document.getElementById(`${prefix}-anime`).textContent = char.anime;
      const n1 = Math.round(44 * (char.attackPower || 1));
      const n2 = Math.round(56 * (char.attackPower || 1));
      const n3 = Math.round(85 * (char.attackPower || 1));
      document.getElementById(`${prefix}-style`).textContent = `${char.style} · HP ${char.maxHp} · 普攻 ${n1}/${n2}/${n3}`;
      document.getElementById(`${prefix}-moves`).innerHTML = `
        <div class="move-row"><span class="move-key">[${keys[0]}] 25氣</span><span class="move-name">${char.moves.s1.name}</span></div>
        <div class="move-row"><span class="move-key">[${keys[1]}] 40氣</span><span class="move-name">${char.moves.s2.name}</span></div>
        <div class="move-row ult"><span class="move-key">[${keys[2]}] 奧義</span><span class="move-name">${char.moves.ult.name}</span></div>
      `;
    }

    startMatch() {
      const c1 = window.CHARACTERS[this.p1CharIdx];
      const c2 = window.CHARACTERS[this.p2CharIdx];

      this.fighters = [
        new window.Fighter(c1, 0, 340, GROUND_Y),
        new window.Fighter(c2, 1, 940, GROUND_Y),
      ];
      this.scores = [0, 0];
      this.roundNum = 1;
      this.paused = false;
      this.matchMaxComboP1 = 0;
      this.matchMaxComboP2 = 0;

      if (this.mode === "online" && window.OnlineNet) {
        document.getElementById("hud-p1-name").textContent = `${c1.name} · ${window.OnlineNet.hostName}`;
        document.getElementById("hud-p2-name").textContent = `${c2.name} · ${window.OnlineNet.guestName}`;
        window.OnlineNet.updatePingBadge(window.OnlineNet.pingMs ? `🌐 ${window.OnlineNet.pingMs}ms` : "🌐 ONLINE");
      } else {
        document.getElementById("hud-p1-name").textContent = c1.name;
        document.getElementById("hud-p2-name").textContent =
          this.mode === "cpu" ? `${c2.name} (CPU)` : this.mode === "training" ? `${c2.name} (訓練)` : c2.name;
        if (window.OnlineNet) window.OnlineNet.updatePingBadge("");
      }
      document.getElementById("hud-p1-portrait").src = c1.portraitSrc;
      document.getElementById("hud-p2-portrait").src = c2.portraitSrc;

      // Start P1's anime (or character-specific) theme YouTube BGM ONLY when entering battle!
      window.Sound.playBattleTheme(c1.bgmKey || c1.animeKey);

      this.showScreen("battle");
      this.startRound();
    }

    startRound() {
      window.Effects.clear();
      this.domainOverlay.timer = 0;
      this.fighters[0].reset(340, 1);
      this.fighters[1].reset(940, -1);

      if (this.mode === "training") {
        this.fighters[0].energy = 100;
        this.fighters[1].energy = 100;
      }

      this.roundTimer = 99;
      this.roundPhase = "intro";
      this.phaseTimer = 70;
      this.hitStop = 0;
      this.ultFreezeTimer = 0;
      this.slowMoTimer = 0;

      document.getElementById("hud-round-label").textContent =
        this.mode === "training" ? "TRAINING" : `ROUND ${this.roundNum}`;
      window.Effects.showBanner(
        this.mode === "training" ? "熱血訓練場" : `ROUND ${this.roundNum}`,
        "READY...",
        "#ffd43b",
        52
      );
      window.Sound.sfxRoundStart();
      this.syncHUD();
    }

    togglePause() {
      this.paused = !this.paused;
      modalPause.classList.toggle("hidden", !this.paused);
    }

    resetVictoryModalButtons() {
      const btnRematch = document.getElementById("btn-rematch");
      const lblRematch = btnRematch && btnRematch.querySelector(".btn-label");
      const btnSelect = document.getElementById("btn-victory-select");
      const lblSelect = btnSelect && btnSelect.querySelector(".btn-label");
      if (btnRematch) btnRematch.disabled = false;
      if (this.mode === "online" && window.OnlineNet) {
        window.OnlineNet.hostRematchReady = false;
        window.OnlineNet.guestRematchReady = false;
        window.OnlineNet.localQuizPassed = false;
        const bypass = window.QuizUnlock && window.QuizUnlock.bypassTrial;
        if (lblRematch) {
          lblRematch.textContent = bypass
            ? (window.OnlineNet.role === "host" ? "⚔️ 再戰一局" : "🙋 請求再戰一局")
            : "⚔️ 答對 5 題再戰一局";
        }
        if (lblSelect) lblSelect.textContent = "返回房間換角";
      } else {
        if (lblRematch) lblRematch.textContent = "再戰一局";
        if (lblSelect) lblSelect.textContent = "更換角色";
      }
    }

    applyHit(attacker, defender, hitInfo) {
      const landed = defender.receiveHit(attacker, hitInfo, this);
      if (landed && defender.hp <= 0 && this.roundPhase === "fight") {
        if (this.mode === "training") {
          defender.hp = defender.maxHp;
          defender.state = "knockdown";
          defender.stateTimer = 26;
          return;
        }
        this.triggerKO(attacker.playerIndex);
      }
    }

    triggerKO(winnerIndex) {
      this.roundPhase = "ko";
      this.phaseTimer = 115;
      this.slowMoTimer = 46;
      this.scores[winnerIndex]++;
      window.Sound.sfxKO();
      window.Effects.impactFlash = 6;
      window.Effects.showBanner("K.O.!!", `${this.fighters[winnerIndex].char.name} 制霸本局！`, "#ff1744", 105);
      this.syncHUD();
    }

    updateBattle() {
      if (this.paused) return;
      this.frameCounter++;

      // ONLINE GUEST MODE: send local P1/touch controls to Host & smoothly render Host's authoritative snapshot!
      if (this.mode === "online" && window.OnlineNet && window.OnlineNet.role === "guest") {
        if (this.roundPhase !== "done" && window.OnlineNet.inBattle) {
          window.OnlineNet.sendGuestInput(readPlayerInput(0));
          window.OnlineNet.guestApplySnapshot(this);
        }
        if (window.Effects.cutin) {
          window.Effects.cutin.timer = Math.max(0, window.Effects.cutin.timer - 1);
          if (window.Effects.cutin.timer <= 0) window.Effects.cutin = null;
        }
        window.Effects.update(this.fighters, GROUND_Y, () => {});
        this.syncHUD();
        return;
      }

      const isOnlineHost = this.mode === "online" && window.OnlineNet && window.OnlineNet.role === "host";

      if (this.domainOverlay.timer > 0) this.domainOverlay.timer--;

      if (this.slowMoTimer > 0) {
        this.slowMoTimer--;
        if (this.slowMoTimer % 3 !== 0) {
          this.updateCamera();
          if (isOnlineHost) window.OnlineNet.hostBroadcastState(this);
          return;
        }
      }

      if (this.ultFreezeTimer > 0) {
        this.ultFreezeTimer--;
        if (window.Effects.cutin) window.Effects.cutin.timer = Math.max(0, window.Effects.cutin.timer - 1);
        if (this.ultFreezeTimer === 0) {
          window.Effects.cutin = null;
          this.fighters.forEach((f, idx) => {
            if (f.pendingUltAction) {
              f.executeUltimatePayload(this.fighters[1 - idx], this);
            }
          });
        }
        this.updateCamera();
        if (isOnlineHost) window.OnlineNet.hostBroadcastState(this);
        return;
      }

      if (this.hitStop > 0) {
        this.hitStop--;
        this.updateCamera();
        if (isOnlineHost) window.OnlineNet.hostBroadcastState(this);
        return;
      }

      if (this.roundPhase === "intro") {
        this.phaseTimer--;
        if (this.phaseTimer === 16) {
          window.Effects.showBanner("FIGHT!!", "全燃開戰！", "#ff5722", 34);
          window.Sound.sfxBurst();
        }
        if (this.phaseTimer <= 0) {
          this.roundPhase = "fight";
        }
      } else if (this.roundPhase === "fight") {
        if (this.mode !== "training" && this.frameCounter % 60 === 0 && this.roundTimer > 0) {
          this.roundTimer--;
          if (this.roundTimer <= 0) {
            const p1Ratio = this.fighters[0].hp / this.fighters[0].maxHp;
            const p2Ratio = this.fighters[1].hp / this.fighters[1].maxHp;
            this.triggerKO(p1Ratio >= p2Ratio ? 0 : 1);
          }
        }

        if (this.mode === "training") {
          this.fighters.forEach((f) => {
            if (f.state === "idle" || f.state === "move") {
              f.hp = Math.min(f.maxHp, f.hp + 4);
              f.energy = Math.min(100, f.energy + 0.6);
            }
          });
        }

        const p1Input = readPlayerInput(0);
        let p2Input;
        if (this.mode === "online" && window.OnlineNet && window.OnlineNet.role === "host") {
          p2Input = window.OnlineNet.consumeGuestInput();
        } else if (this.mode === "pvp") {
          p2Input = readPlayerInput(1);
        } else if (this.mode === "cpu") {
          p2Input = this.cpu.getInput(this.fighters[1], this.fighters[0], window.Effects.projectiles);
        } else {
          p2Input = {
            left: false, right: false, jumpPressed: false, guard: false,
            attackPressed: false, dashPressed: false, charge: false, chargePressed: false,
            skill1Pressed: false, skill2Pressed: false, ultPressed: false,
          };
        }

        this.fighters[0].update(p1Input, this.fighters[1], this);
        this.fighters[1].update(p2Input, this.fighters[0], this);

        // Soft body separation
        const dx = this.fighters[1].x - this.fighters[0].x;
        const dy = Math.abs(this.fighters[1].y - this.fighters[0].y);
        if (Math.abs(dx) < 68 && dy < 140) {
          const push = (68 - Math.abs(dx)) * 0.5;
          const sign = dx >= 0 ? 1 : -1;
          this.fighters[0].x -= sign * push;
          this.fighters[1].x += sign * push;
        }
      } else if (this.roundPhase === "ko") {
        this.fighters.forEach((f) => f.applyPhysics());
        this.phaseTimer--;
        if (this.phaseTimer <= 0) {
          if (this.scores[0] >= 2 || this.scores[1] >= 2) {
            this.roundPhase = "done";
            const winnerIdx = this.scores[0] >= 2 ? 0 : 1;
            const winChar = this.fighters[winnerIdx].char;
            const winSuffix = isOnlineHost
              ? `（${winnerIdx === 0 ? window.OnlineNet.hostName : window.OnlineNet.guestName}）`
              : "";
            document.getElementById("victory-art-banner").style.backgroundImage = `url('${winChar.portraitSrc}')`;
            document.getElementById("victory-winner-name").textContent = `${winChar.name}${winSuffix} 獲勝！`;
            document.getElementById("victory-quote").textContent = winChar.winQuote;
            this.resetVictoryModalButtons();
            modalVictory.classList.remove("hidden");
            if (isOnlineHost) {
              window.OnlineNet.inBattle = false;
              window.OnlineNet.send("victory", { winnerIdx });
            }
            if (window.CloudStats && window.CloudStats.recordMatchOutcome && (this.mode === "cpu" || isOnlineHost)) {
              window.CloudStats.recordMatchOutcome({
                isOnline: isOnlineHost,
                won: winnerIdx === 0,
                maxCombo: this.matchMaxComboP1 || 0,
              });
            }
          } else {
            this.roundNum++;
            this.startRound();
          }
        }
      }

      window.Effects.update(this.fighters, GROUND_Y, (att, def, hitInfo) => {
        this.applyHit(att, def, hitInfo);
      });

      this.updateCamera();
      if (this.fighters[0] && this.fighters[0].hitComboCount > (this.matchMaxComboP1 || 0)) {
        this.matchMaxComboP1 = this.fighters[0].hitComboCount;
      }
      if (this.fighters[1] && this.fighters[1].hitComboCount > (this.matchMaxComboP2 || 0)) {
        this.matchMaxComboP2 = this.fighters[1].hitComboCount;
      }
      this.syncHUD();
      if (isOnlineHost) window.OnlineNet.hostBroadcastState(this);
    }

    updateCamera() {
      if (this.fighters.length < 2) return;
      const f1 = this.fighters[0];
      const f2 = this.fighters[1];
      const midX = (f1.x + f2.x) * 0.5;
      const midY = Math.min(GROUND_Y - 210, (f1.y + f2.y) * 0.5 - 210);
      const dist = Math.abs(f1.x - f2.x);

      const targetZoom = Math.max(0.94, Math.min(1.16, 1.18 - dist / 1850)) + this.camZoomBoost;
      this.camZoom += (targetZoom - this.camZoom) * 0.1;
      if (this.camZoomBoost > 0) {
        this.camZoomBoost *= 0.92;
        if (this.camZoomBoost < 0.005) this.camZoomBoost = 0;
      }

      const clampedMidX = Math.max(460, Math.min(CANVAS_W - 460, midX));
      this.camX += (clampedMidX - this.camX) * 0.1;
      this.camY += (midY - this.camY) * 0.1;

      if (this.shake > 0) {
        this.shake *= 0.84;
        if (this.shake < 0.4) this.shake = 0;
      }
    }

    syncHUD() {
      if (this.fighters.length < 2) return;
      this.updateFighterBars("p1", this.fighters[0], this.scores[0]);
      this.updateFighterBars("p2", this.fighters[1], this.scores[1]);
      const timerTxt = this.mode === "training" ? "∞" : String(this.roundTimer).padStart(2, "0");
      if (this._lastTimerTxt !== timerTxt) {
        this._lastTimerTxt = timerTxt;
        if (!this._hudTimerEl) this._hudTimerEl = document.getElementById("hud-timer");
        if (this._hudTimerEl) this._hudTimerEl.textContent = timerTxt;
      }
    }

    updateFighterBars(prefix, fighter, roundsWon) {
      if (!this._hudCache) this._hudCache = {};
      let c = this._hudCache[prefix];
      if (!c) {
        c = this._hudCache[prefix] = {
          hpEl: document.getElementById(`hud-${prefix}-hp`),
          lagEl: document.getElementById(`hud-${prefix}-hp-lag`),
          enEl: document.getElementById(`hud-${prefix}-energy`),
          enTxt: document.getElementById(`hud-${prefix}-energy-text`),
          pFrame: document.getElementById(`hud-${prefix}-portrait-frame`),
          tUlt: prefix === "p1" ? document.getElementById("t-btn-ult") : null,
          dots: Array.from(document.querySelectorAll(`#hud-${prefix}-rounds .dot`)),
          lastHp: -1, lastState: "", lastEn: -1, lastRounds: -1,
        };
      }

      const hpPct = Math.round(Math.max(0, (fighter.hp / fighter.maxHp) * 1000)) / 10;
      if (hpPct !== c.lastHp) {
        c.lastHp = hpPct;
        const w = `${hpPct}%`;
        c.hpEl.style.width = w;
        c.lagEl.style.width = w;
        const st = hpPct < 28 ? "low" : hpPct < 55 ? "mid" : "";
        if (st !== c.lastState) {
          c.lastState = st;
          c.hpEl.classList.remove("mid", "low");
          if (st) c.hpEl.classList.add(st);
        }
      }

      const enPct = Math.round(fighter.energy);
      if (enPct !== c.lastEn) {
        c.lastEn = enPct;
        const isMax = enPct >= 100;
        c.enEl.style.width = `${enPct}%`;
        c.enEl.classList.toggle("max", isMax);
        c.pFrame.classList.toggle("ult-ready", isMax);
        c.enTxt.textContent = isMax ? "MAX 奧義!" : `${enPct}%`;
        if (c.tUlt) c.tUlt.classList.toggle("ult-ready", isMax);
      }

      if (roundsWon !== c.lastRounds) {
        c.lastRounds = roundsWon;
        c.dots.forEach((d, idx) => d.classList.toggle("won", idx < roundsWon));
      }
    }

    drawComboCounters() {
      const cw = viewW;
      this.fighters.forEach((f, idx) => {
        if (f.hitComboCount >= 2 && f.hitComboTimer > 0) {
          const x = idx === 0 ? 185 : cw - 185;
          const y = 230;
          const rank =
            f.hitComboCount >= 10 ? "鬼神無雙!!" :
            f.hitComboCount >= 6 ? "領域制霸!" :
            f.hitComboCount >= 4 ? "連斬炸裂!" : "疾風連擊";

          ctx.save();
          // Sumi-e dark ink brush splash behind combo numeral
          ctx.fillStyle = "rgba(8, 5, 14, 0.82)";
          ctx.beginPath();
          ctx.moveTo(x - 115, y - 48); ctx.lineTo(x + 125, y - 58);
          ctx.lineTo(x + 108, y + 48); ctx.lineTo(x - 122, y + 54);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = idx === 0 ? "#00e5ff" : "#e53935";
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(x - 112, y + 46); ctx.lineTo(x + 108, y + 40); ctx.stroke();

          ctx.textAlign = "center";
          ctx.font = '900 62px "Yuji Mai", "Yuji Boku", "Kaiti TC", "STKaiti", serif';
          ctx.lineWidth = 10;
          ctx.lineJoin = "round";
          ctx.strokeStyle = "#06040a";
          ctx.strokeText(`${f.hitComboCount} 連擊`, x, y + 4);
          ctx.fillStyle = idx === 0 ? "#b8faff" : "#ff8a80";
          ctx.fillText(`${f.hitComboCount} 連擊`, x, y + 4);

          ctx.font = '900 24px "Yuji Mai", "Noto Serif TC", "STKaiti", serif';
          ctx.lineWidth = 5;
          ctx.strokeText(rank, x, y + 38);
          ctx.fillStyle = "#ffd54f";
          ctx.fillText(rank, x, y + 38);
          ctx.restore();
        }
      });
    }

    render() {
      const cw = viewW;
      const ch = viewH;
      ctx.setTransform(canvasResScale, 0, 0, canvasResScale, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      if (this.scene !== "battle") {
        ctx.save();
        ctx.translate((cw - CANVAS_W) * 0.5, 0);
        window.drawStage(ctx, this.stageId, CANVAS_W, CANVAS_H, GROUND_Y, this.frameCounter, null);
        ctx.restore();
        return;
      }

      ctx.save();
      const sx = (Math.random() - 0.5) * this.shake * 2;
      const sy = (Math.random() - 0.5) * this.shake * 2;
      ctx.translate(cw * 0.5 + sx, ch * 0.5 + sy);
      ctx.scale(this.camZoom, this.camZoom);
      ctx.translate(-this.camX, -this.camY);

      window.drawStage(ctx, this.stageId, CANVAS_W, CANVAS_H, GROUND_Y, this.frameCounter, this.domainOverlay);
      this.fighters.forEach((f) => f.draw(ctx));
      window.Effects.drawWorldEffects(ctx);

      ctx.restore();

      this.drawComboCounters();
      window.Effects.drawScreenOverlays(ctx, cw, ch);
    }

    startLoop() {
      // Fixed 60fps physics pacer:
      // - On 120Hz ProMotion: skips extra ticks to lock clean 60fps
      // - On 30Hz Low-Power iPhone: runs 2 physics steps per 30Hz render so battle speed stays 100% real-time (ZERO slow-mo!)
      // - On Title/Select menus: pauses hidden Canvas rendering completely so menu music & UI stay silky fast!
      const STEP_MS = 1000 / 60;
      let lastTime = performance.now();
      let acc = 0;

      const tick = (now) => {
        requestAnimationFrame(tick);
        const cur = now || performance.now();
        const dt = Math.min(80, Math.max(0, cur - lastTime));
        lastTime = cur;

        if (this.scene !== "battle") {
          acc = 0;
          return;
        }

        acc += dt;
        if (acc < STEP_MS - 1.5) return;

        let steps = 0;
        let stepped = false;
        try {
          while (acc >= STEP_MS - 1.5 && steps < 3) {
            acc = Math.max(0, acc - STEP_MS);
            this.updateBattle();
            keysJustPressed.clear();
            steps++;
            stepped = true;
          }
          if (acc > STEP_MS * 3) acc = 0;
          if (stepped) {
            if (window.__MOBILE_FAST_MODE) ctx.shadowBlur = 0;
            this.render();
          }
        } catch (err) {
          console.error("[AnimeBrawl Loop Error]", err);
          keysJustPressed.clear();
        }
      };
      requestAnimationFrame(tick);
    }
  }

  const game = new AnimeBrawlGame();
  window.game = game;
})();
