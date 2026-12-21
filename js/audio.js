// Procedural Web Audio SFX + Invisible Auto-Failover Multi-Track YouTube BGM Engine
// - Menu/Select: plays default built-in menu BGM
// - Battle (1P / 2P / Training): invisible YouTube player with multi-ID auto-failover per anime + 5 distinct built-in anime synth themes + optional local MP3!
(function () {
  const ANIME_THEMES = {
    db: {
      key: "db", label: "龍珠主題曲",
      videoIds: ["lHVqoiG0CUU", "1_B3cD53acg"],
    },
    jjk: {
      key: "jjk", label: "咒術主題曲",
      videoIds: ["T6LuKVdgIOI"],
    },
    mha: {
      key: "mha", label: "我英主題曲",
      // User-selected MHA track first + auto-failover if blocked
      videoIds: ["3SDBTVcBUVs", "N8z2w3H36og", "8Xq7fW_S96Y", "iYZIUtDAFIw"],
    },
    bleach: {
      key: "bleach", label: "死神主題曲",
      // Auto-failover: tries classic embeddable "Number One" uploads if TYBW official blocks embedding!
      videoIds: ["1lsn2tT5yTc", "eoMrkPLBuCs", "7JEjQG4-tpU"],
    },
    naruto: {
      key: "naruto", label: "火影主題曲",
      // Auto-failover: tries classic embeddable "Raising Fighting Spirit / Naruto Main Theme" uploads!
      videoIds: ["mjjkHg5FOHk", "daPo6q4FXDw", "IrxMWAGYUkI"],
    },
    op: {
      key: "op", label: "海賊王主題曲",
      // User-selected One Piece track first + auto-failover if blocked
      videoIds: ["y3rc-S8allE", "daFi4MScfl8", "4J7K3yacig4", "IHhNTt3oxtY"],
    },
    ds: {
      key: "ds", label: "鬼滅主題曲",
      videoIds: ["2NihzptRjto", "fUdoFOMxQX4", "pmanD_s7G3U", "CwkzK-F0Y00"],
      startTimes: { "2NihzptRjto": 134 },
    },
    zenitsu: {
      key: "zenitsu", label: "善逸專屬主題曲",
      videoIds: ["E2zzrga_n_0", "fUdoFOMxQX4", "pmanD_s7G3U"],
    },
    hq: {
      key: "hq", label: "排球少年主題曲",
      videoIds: ["attNJ5pluDE", "2NihzptRjto"],
    },
    marvel: {
      key: "marvel", label: "MARVEL 主題曲",
      videoIds: ["eBlZbFQHtZc", "0LMSF4tbHQQ"],
    },
  };
  const getThemeOrder = () => ["db", "naruto", "bleach", "jjk", ...((window.HIDDEN_ANIME && !window.HIDDEN_ANIME.has("mha")) ? ["mha"] : []), "op", "ds", "zenitsu", "hq", "marvel"];

  const SYNTH_TRACKS = {
    menu: {
      tempoMs: 125,
      bass: [110, 0, 110, 130.8, 146.8, 0, 130.8, 110, 98, 0, 98, 110, 130.8, 0, 146.8, 130.8],
      lead: [440, 0, 523.2, 587.3, 659.2, 0, 587.3, 523.2, 493.9, 0, 440, 392, 440, 0, 523.2, 0],
    },
    db: {
      tempoMs: 105,
      bass: [130.8, 130.8, 0, 130.8, 146.8, 0, 164.8, 146.8, 110, 110, 0, 110, 146.8, 164.8, 196, 164.8],
      lead: [523.2, 659.2, 784, 0, 880, 784, 659.2, 587.3, 659.2, 0, 523.2, 587.3, 659.2, 784, 1046.5, 0],
    },
    naruto: {
      tempoMs: 108,
      bass: [146.8, 0, 146.8, 146.8, 174.6, 0, 196, 174.6, 130.8, 0, 130.8, 146.8, 174.6, 146.8, 130.8, 110],
      lead: [587.3, 659.2, 784, 880, 784, 0, 659.2, 587.3, 523.2, 587.3, 659.2, 0, 880, 784, 659.2, 587.3],
    },
    bleach: {
      tempoMs: 100,
      bass: [164.8, 164.8, 174.6, 164.8, 146.8, 146.8, 130.8, 146.8, 164.8, 0, 196, 174.6, 164.8, 146.8, 130.8, 123.5],
      lead: [659.2, 698.5, 659.2, 587.3, 659.2, 0, 784, 698.5, 659.2, 587.3, 523.2, 493.9, 523.2, 587.3, 659.2, 0],
    },
    jjk: {
      tempoMs: 112,
      bass: [98, 98, 0, 116.5, 130.8, 0, 116.5, 98, 87.3, 87.3, 0, 98, 116.5, 0, 146.8, 130.8],
      lead: [392, 466.2, 523.2, 0, 587.3, 523.2, 466.2, 392, 466.2, 0, 587.3, 698.5, 622.2, 587.3, 523.2, 0],
    },
    mha: {
      tempoMs: 110,
      bass: [110, 110, 146.8, 146.8, 164.8, 164.8, 196, 164.8, 130.8, 130.8, 146.8, 146.8, 164.8, 196, 220, 196],
      lead: [440, 0, 554.4, 659.2, 880, 0, 784, 659.2, 587.3, 659.2, 784, 880, 987.8, 880, 784, 659.2],
    },
    op: {
      tempoMs: 106,
      // Heroic Grand Line brass-march rhythm (Overtaken / We Are! spirit!)
      bass: [146.8, 0, 146.8, 174.6, 196, 0, 174.6, 146.8, 130.8, 0, 130.8, 146.8, 174.6, 196, 220, 196],
      lead: [587.3, 0, 587.3, 659.2, 784, 880, 784, 659.2, 523.2, 587.3, 659.2, 0, 784, 880, 1046.5, 880],
    },
    ds: {
      tempoMs: 98,
      // High-tempo Japanese Hirajoshi pentatonic Taiko battle theme (Demon Slayer spirit!)
      bass: [164.8, 0, 164.8, 174.6, 196, 0, 174.6, 164.8, 130.8, 0, 130.8, 146.8, 164.8, 174.6, 196, 164.8],
      lead: [659.2, 784, 880, 0, 987.8, 880, 784, 659.2, 587.3, 659.2, 784, 880, 1046.5, 987.8, 880, 784],
    },
    zenitsu: {
      tempoMs: 92,
      // Lightning-fast Hirajoshi arpeggio for Zenitsu's solo theme fallback
      bass: [196, 0, 196, 220, 246.9, 0, 220, 196, 164.8, 0, 164.8, 196, 220, 246.9, 293.7, 246.9],
      lead: [784, 987.8, 1174.7, 0, 1318.5, 1174.7, 987.8, 784, 659.2, 784, 987.8, 1174.7, 1318.5, 1174.7, 987.8, 880],
    },
    hq: {
      tempoMs: 96,
      // Energetic rising court-battle rhythm for Haikyuu!! fallback
      bass: [146.8, 146.8, 0, 185.0, 196.0, 0, 220.0, 196.0, 123.5, 123.5, 0, 146.8, 164.8, 185.0, 220.0, 196.0],
      lead: [587.3, 659.2, 740.0, 880.0, 0, 987.8, 880.0, 740.0, 659.2, 740.0, 880.0, 1174.7, 0, 987.8, 880.0, 740.0],
    },
    marvel: {
      tempoMs: 112,
      // Heroic brass-like heavy march rhythm for MARVEL fallback
      bass: [98.0, 98.0, 0, 98.0, 116.5, 0, 130.8, 116.5, 98.0, 0, 146.8, 130.8, 116.5, 98.0, 87.3, 98.0],
      lead: [392.0, 0, 587.3, 523.2, 466.2, 440.0, 392.0, 0, 392.0, 0, 587.3, 622.2, 587.3, 523.2, 466.2, 587.3],
    },
  };

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.bgmEnabled = true;
      this.bgmTimer = null;
      this.bgmStep = 0;
      this.activeSynthKey = "menu";
      this.masterGain = null;

      this.bgmMode = "menu";
      this.ytPlayer = null;
      this.ytReady = false;
      this.ytApiLoaded = false;
      this.ytBlockedIds = new Set();
      this.ytWatchdog = null;
      this.currentThemeKey = "db";
      this.activeVideoId = null;
      this.activeStartSeconds = 0;
      this.onThemeChange = null;
      this.localAudio = null;
    }

    init() {
      try {
        if (navigator.audioSession && navigator.audioSession.type !== "playback") {
          navigator.audioSession.type = "playback";
        }
      } catch (_) {}

      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          const isTouch = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0);
          // Compressor + punchy SFX gain so Web Audio SFX cuts cleanly through YouTube BGM on iPad/iPhone!
          const comp = this.ctx.createDynamicsCompressor();
          comp.threshold.value = -14;
          comp.ratio.value = 6;
          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.value = isTouch ? 0.88 : 0.50;
          this.masterGain.connect(comp);
          comp.connect(this.ctx.destination);
          this._bindMobileAudioWake();
        }
      }
      this._ensureSfxRunning();
      this.initYouTubePlayer();
    }

    _ensureSfxRunning() {
      if (!this.ctx) return;
      if (this.ctx.state !== "running") {
        try {
          const p = this.ctx.resume();
          if (p && typeof p.catch === "function") p.catch(() => {});
        } catch (_) {}
      }
    }

    _bindMobileAudioWake() {
      if (this._wakeBound) return;
      this._wakeBound = true;
      const wake = () => {
        if (!this.ctx) return;
        if (this.ctx.state !== "running") {
          try {
            const p = this.ctx.resume();
            if (p && typeof p.catch === "function") p.catch(() => {});
          } catch (_) {}
          // Play 1-sample silent buffer on iOS/iPadOS gesture to reclaim Web Audio output after YouTube playback!
          try {
            const buf = this.ctx.createBuffer(1, 1, 22050);
            const src = this.ctx.createBufferSource();
            src.buffer = buf;
            src.connect(this.ctx.destination);
            src.start(0);
          } catch (_) {}
        }
      };
      window.addEventListener("touchstart", wake, { passive: true });
      window.addEventListener("pointerdown", wake, { passive: true });
      window.addEventListener("keydown", wake, { passive: true });
    }

    initYouTubePlayer() {
      if (this.ytPlayer || !this.ytApiLoaded || !window.YT || !window.YT.Player) return;
      const host = document.getElementById("yt-bgm-host");
      if (!host) return;
      try {
        this.ytPlayer = new window.YT.Player("yt-bgm-host", {
          height: "200",
          width: "200",
          videoId: ANIME_THEMES.db.videoIds[0],
          playerVars: {
            autoplay: 0, controls: 0, disablekb: 1, fs: 0,
            modestbranding: 1, playsinline: 1, rel: 0, enablejsapi: 1,
          },
          events: {
            onReady: () => {
              this.ytReady = true;
              try { this.ytPlayer.setVolume(65); } catch (_) {}
              if (this.bgmEnabled && this.bgmMode === "battle") {
                this._tryNextAvailableVideo(this.currentThemeKey);
              }
            },
            onStateChange: (ev) => {
              if (ev.data === window.YT.PlayerState.PLAYING) {
                this._clearWatchdog();
                this.stopSynthBgm();
                this._notifyThemeUI(false);
                // Re-wake Web Audio SFX in case iOS/iPadOS interrupted AudioContext when YouTube started!
                setTimeout(() => this._ensureSfxRunning(), 120);
                setTimeout(() => this._ensureSfxRunning(), 450);
              } else if (ev.data === window.YT.PlayerState.ENDED && this.bgmEnabled && this.bgmMode === "battle") {
                try {
                  this.ytPlayer.seekTo(this.activeStartSeconds || 0);
                  this.ytPlayer.playVideo();
                } catch (_) {}
              }
            },
            onError: () => {
              this._clearWatchdog();
              if (this.activeVideoId) this.ytBlockedIds.add(this.activeVideoId);
              if (this.bgmMode === "battle" && this.bgmEnabled) {
                // Immediately fail over to the next backup videoId for this anime!
                this._tryNextAvailableVideo(this.currentThemeKey);
              }
            },
          },
        });
      } catch (_) {}
    }

    _clearWatchdog() {
      if (this.ytWatchdog) { clearTimeout(this.ytWatchdog); this.ytWatchdog = null; }
    }

    _notifyThemeUI(isFallback = false) {
      if (typeof this.onThemeChange === "function") {
        const t = ANIME_THEMES[this.currentThemeKey] || ANIME_THEMES.db;
        this.onThemeChange({
          enabled: this.bgmEnabled,
          mode: this.bgmMode,
          key: t.key,
          label: t.label,
          fallback: isFallback,
        });
      }
    }

    _stopYouTube() {
      this._clearWatchdog();
      if (this.ytReady && this.ytPlayer) {
        try { this.ytPlayer.pauseVideo(); } catch (_) {}
      }
    }

    _stopLocalMp3() {
      if (this.localAudio) {
        try { this.localAudio.pause(); this.localAudio.currentTime = 0; } catch (_) {}
        this.localAudio = null;
      }
    }

    _tryNextAvailableVideo(animeKey) {
      const theme = ANIME_THEMES[animeKey] || ANIME_THEMES.db;
      const nextId = theme.videoIds.find((vid) => !this.ytBlockedIds.has(vid));

      if (!nextId || !this.ytReady || !this.ytPlayer) {
        // All YouTube candidates blocked/unavailable -> seamless anime synth fallback!
        this._notifyThemeUI(true);
        this.startSynthBgm(theme.key);
        return false;
      }

      const startSec = (theme.startTimes && theme.startTimes[nextId]) || 0;
      this.activeVideoId = nextId;
      this.activeStartSeconds = startSec;
      try {
        this.stopSynthBgm();
        this.ytPlayer.unMute && this.ytPlayer.unMute();
        this.ytPlayer.setVolume(48);
        this.ytPlayer.loadVideoById({ videoId: nextId, startSeconds: startSec });
        this.ytPlayer.playVideo();

        // 2.6s watchdog: if still not PLAYING, mark blocked and try next candidate!
        this._clearWatchdog();
        this.ytWatchdog = setTimeout(() => {
          if (this.bgmMode !== "battle" || !this.bgmEnabled) return;
          let st = -1;
          try { st = this.ytPlayer.getPlayerState(); } catch (_) {}
          if (st !== 1) {
            this.ytBlockedIds.add(nextId);
            this._tryNextAvailableVideo(animeKey);
          }
        }, 2600);
        this._notifyThemeUI(false);
        return true;
      } catch (_) {
        this.ytBlockedIds.add(nextId);
        return this._tryNextAvailableVideo(animeKey);
      }
    }

    playMenuBgm() {
      this.bgmMode = "menu";
      this.activeVideoId = null;
      this.init();
      this._stopYouTube();
      this._stopLocalMp3();
      if (this.bgmEnabled) this.startSynthBgm("menu");
      else this.stopSynthBgm();
      this._notifyThemeUI(false);
    }

    playBattleTheme(animeKey) {
      const theme = ANIME_THEMES[animeKey] || ANIME_THEMES.db;
      this.bgmMode = "battle";
      this.currentThemeKey = theme.key;
      this.init();
      this._stopLocalMp3();

      if (!this.bgmEnabled) {
        this._stopYouTube();
        this.stopSynthBgm();
        this._notifyThemeUI(false);
        return;
      }

      const startOnline = () => {
        if (window.location.protocol === "file:") {
          this._notifyThemeUI(true);
          this.startSynthBgm(theme.key);
          return;
        }
        if (this.ytReady) {
          this._tryNextAvailableVideo(theme.key);
        } else {
          // Play synth briefly while YouTube API finishes loading
          this.startSynthBgm(theme.key);
          this._notifyThemeUI(false);
        }
      };

      // Check local assets/bgm/<key>.mp3 first for zero-block offline audio!
      if (window.location.protocol.startsWith("http")) {
        fetch(`assets/bgm/${theme.key}.mp3`, { method: "HEAD" })
          .then((res) => {
            if (res.ok && this.bgmMode === "battle" && this.bgmEnabled) {
              this._stopYouTube();
              this.stopSynthBgm();
              this.localAudio = new Audio(`assets/bgm/${theme.key}.mp3`);
              this.localAudio.loop = true;
              this.localAudio.volume = 0.55;
              this.localAudio.play().catch(() => startOnline());
              this._notifyThemeUI(false);
            } else {
              startOnline();
            }
          })
          .catch(() => startOnline());
      } else {
        startOnline();
      }
    }

    playAnimeTheme(animeKey) { this.playBattleTheme(animeKey); }

    cycleTheme() {
      const THEME_ORDER = getThemeOrder();
      const idx = THEME_ORDER.indexOf(this.currentThemeKey);
      const nextKey = THEME_ORDER[(idx + 1) % THEME_ORDER.length];
      this.bgmEnabled = true;
      this.playBattleTheme(nextKey);
      return ANIME_THEMES[nextKey];
    }

    toggleBgm() {
      this.bgmEnabled = !this.bgmEnabled;
      if (!this.bgmEnabled) {
        this.stopSynthBgm();
        this._stopYouTube();
        this._stopLocalMp3();
        this._notifyThemeUI(false);
      } else if (this.bgmMode === "battle") {
        this.playBattleTheme(this.currentThemeKey);
      } else {
        this.playMenuBgm();
      }
      return this.bgmEnabled;
    }

    startBgm() {
      if (this.bgmMode === "battle") this.playBattleTheme(this.currentThemeKey);
      else this.playMenuBgm();
    }

    stopBgm() {
      this.stopSynthBgm();
      this._stopYouTube();
      this._stopLocalMp3();
    }

    // === SFX ===
    playNoise(duration, volume = 0.3, filterFreq = 1200, filterType = "bandpass") {
      if (!this.ctx) return;
      this._ensureSfxRunning();
      const now = this.ctx.currentTime;
      const bufferSize = Math.floor(this.ctx.sampleRate * duration);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(filterFreq, now);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      src.connect(filter); filter.connect(gain); gain.connect(this.masterGain);
      src.start(now); src.stop(now + duration);
    }

    playTone(type, startFreq, endFreq, duration, volume = 0.3, delay = 0) {
      if (!this.ctx) return;
      this._ensureSfxRunning();
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain); gain.connect(this.masterGain);
      osc.start(now); osc.stop(now + duration);
    }

    sfxSwing() { this.init(); this.playNoise(0.09, 0.22, 1800, "highpass"); this.playTone("triangle", 320, 120, 0.08, 0.14); }
    sfxSlash() { this.init(); this.playNoise(0.14, 0.36, 3200, "bandpass"); this.playTone("sawtooth", 880, 210, 0.12, 0.2); }
    sfxHitLight() { this.init(); this.playTone("square", 240, 65, 0.11, 0.36); this.playNoise(0.08, 0.42, 900, "lowpass"); }
    sfxHitHeavy() {
      this.init();
      this.playTone("sawtooth", 180, 36, 0.24, 0.54);
      this.playTone("triangle", 440, 88, 0.15, 0.38);
      this.playNoise(0.18, 0.58, 620, "lowpass");
    }
    sfxGuard(perfect = false) {
      this.init();
      if (perfect) {
        this.playTone("sine", 1100, 1760, 0.18, 0.42);
        this.playTone("triangle", 660, 1320, 0.22, 0.32, 0.03);
      } else {
        this.playTone("triangle", 480, 260, 0.1, 0.28);
        this.playNoise(0.06, 0.25, 2200, "bandpass");
      }
    }
    sfxDash() { this.init(); this.playNoise(0.12, 0.3, 2400, "highpass"); this.playTone("sine", 620, 240, 0.11, 0.2); }
    sfxTeleport() { this.init(); this.playTone("sine", 900, 1800, 0.06, 0.3); this.playTone("sine", 1600, 300, 0.09, 0.28, 0.05); }
    sfxChargeTick() { this.init(); this.playTone("sawtooth", 140 + Math.random() * 60, 340, 0.08, 0.12); }
    sfxBurst() { this.init(); this.playTone("sawtooth", 120, 520, 0.26, 0.48); this.playNoise(0.28, 0.52, 1100, "lowpass"); }
    sfxBeam() {
      this.init();
      this.playTone("sawtooth", 220, 680, 0.16, 0.38);
      this.playTone("sawtooth", 180, 92, 0.58, 0.44, 0.12);
      this.playNoise(0.58, 0.44, 1600, "bandpass");
    }
    sfxUltCutin() {
      this.init();
      this.playTone("sawtooth", 110, 45, 0.52, 0.62);
      this.playTone("triangle", 440, 880, 0.26, 0.38, 0.05);
      this.playTone("sine", 880, 1320, 0.36, 0.38, 0.14);
      this.playNoise(0.36, 0.48, 2600, "highpass");
    }
    sfxExplosion() { this.init(); this.playTone("sawtooth", 140, 26, 0.48, 0.62); this.playNoise(0.48, 0.68, 420, "lowpass"); }
    sfxKO() {
      this.init();
      this.playTone("sawtooth", 260, 40, 0.78, 0.68);
      this.playTone("square", 520, 110, 0.55, 0.42, 0.05);
      this.playNoise(0.62, 0.58, 500, "lowpass");
    }
    sfxRoundStart() {
      this.init();
      this.playTone("square", 440, 440, 0.1, 0.22, 0);
      this.playTone("square", 554, 554, 0.1, 0.22, 0.12);
      this.playTone("square", 659, 880, 0.22, 0.28, 0.24);
    }
    sfxSelect() { this.init(); this.playTone("triangle", 580, 880, 0.08, 0.2); }

    startSynthBgm(trackKey = "menu") {
      if (!this.bgmEnabled) return;
      this.init();
      if (!this.ctx) return;
      if (this.bgmTimer && this.activeSynthKey === trackKey) return;
      this.stopSynthBgm();
      this.activeSynthKey = trackKey;
      const track = SYNTH_TRACKS[trackKey] || SYNTH_TRACKS.menu;
      this.bgmStep = 0;

      this.bgmTimer = setInterval(() => {
        if (!this.ctx || !this.bgmEnabled || this.ctx.state !== "running") return;
        const i = this.bgmStep % track.bass.length;
        if (i % 4 === 0) this.playTone("sine", 135, 42, 0.08, 0.18);
        if (i % 4 === 2) this.playNoise(0.05, 0.1, 2000, "highpass");
        const b = track.bass[i];
        const l = track.lead[i];
        if (b > 0) this.playTone("sawtooth", b, b * 0.99, 0.095, 0.072);
        if (l > 0) this.playTone("square", l, l, 0.1, 0.045);
        this.bgmStep++;
      }, track.tempoMs);
    }

    stopSynthBgm() {
      if (this.bgmTimer) { clearInterval(this.bgmTimer); this.bgmTimer = null; }
    }
  }

  window.ANIME_THEMES = ANIME_THEMES;
  window.Sound = new SoundEngine();

  window.onYouTubeIframeAPIReady = function () {
    window.Sound.ytApiLoaded = true;
    window.Sound.initYouTubePlayer();
  };
})();
