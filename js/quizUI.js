// Sumi-e Brush Dual Quiz System:
// 1) Character Unlock Trial: Locked characters (0/5) require 5 cumulative correct answers to permanently unlock!
//    (Unlocking a new character grants 1 instant "First Fight Pass" so students can play it right away!)
// 2) Pre-Battle Entry Trial: Starting a match with an unlocked character requires 5 cumulative correct answers!
// 3) C2 Chinese Tile-Building (no IME) + English Spelling (keyboard + touch tiles) across HK Bio & Science
// 4) Teacher Mode (hidden password): temporary full access + bypass without erasing student progress; 1-click Logout!
(function () {
  const STORAGE_KEY = "anime_brawl_locks_v4";
  const REQUIRED_CORRECT = 5;
  const ADMIN_PASS = "2048";

  class QuizTrialManager {
    constructor() {
      this.subject = "bio"; // "bio" | "sci"
      this.lang = "zh";     // "zh" (C2 tile build) | "en" (spelling)
      this.unit = "all";
      this.progress = {};   // charId -> number (0..5)
      this.unlocked = {};   // charId -> true
      this.bypassTrial = false; // Teacher mode (temporary full access + no quiz)
      this.freePassCharId = null; // 1 instant battle pass right after unlocking a new character!

      this.trialMode = "unlock"; // "unlock" | "battle"
      this.activeChar = null;
      this.battleCorrect = 0;
      this.activeQuestion = null;
      this.tiles = [];
      this.selectedTileIndices = [];
      this.enTyped = "";
      this.lockedInput = false;
      this.recentIds = [];
      this.onCompleteCallback = null;
      this.onStateChange = null;

      this.loadState();
    }

    getStorageKey() {
      const userKey = window.SchoolAuth && window.SchoolAuth.getUserKey ? window.SchoolAuth.getUserKey() : "guest";
      return `${STORAGE_KEY}_${userKey}`;
    }

    loadState() {
      this.progress = {};
      this.unlocked = {};
      this.bypassTrial = false;
      this.freePassCharId = null;
      try {
        const raw = localStorage.getItem(this.getStorageKey());
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.subject) this.subject = parsed.subject;
          if (parsed.lang) this.lang = parsed.lang;
          if (parsed.unit) this.unit = parsed.unit;
          if (parsed.progress) this.progress = parsed.progress;
          if (parsed.unlocked) this.unlocked = parsed.unlocked;
          if (typeof parsed.bypassTrial === "boolean") this.bypassTrial = parsed.bypassTrial;
        }
      } catch (_) {}
      this.enforceSubjectPermissions();
    }

    isS4BioEnglishOnly() {
      if (!window.SchoolAuth || !window.SchoolAuth.isLoggedIn || !window.SchoolAuth.isLoggedIn()) return false;
      const u = window.SchoolAuth.user || {};
      const isTeacherOrDemo = Boolean(u.isDemo || u.noRank || u.role === "teacher");
      if (isTeacherOrDemo || this.bypassTrial) return false;
      const nm = String(u.name || "").trim();
      const nmUp = nm.toUpperCase();
      // Exact 10 S4D Bio EMI students (leaves 4D 14 李仲修 & 4D 26 庄文珺 free for Chinese!)
      const enNums = new Set([1, 3, 4, 5, 9, 17, 18, 21, 23, 25]);
      const mClassNum = nmUp.match(/\b4D\s*[-_()]?\s*0?(\d{1,2})\b/);
      if (mClassNum && enNums.has(Number(mClassNum[1]))) return true;
      const zhNames = [
        "陳金雯", "陳諾熙", "陳新政", "陳梓媛", "方鍵峰",
        "劉耀政", "羅嘉明", "徐上禮", "黃一嵐", "顏寶鎂",
      ];
      if (zhNames.some((z) => nm.includes(z))) return true;
      const enNames = [
        "CHAN KAM MAN", "CHAN NOK HEI", "CHAN SUN CHING", "CHAN TSZ WUN", "FONG KIN FUNG",
        "LIU YAO ZHENG", "LO KA MING", "TSUI SHEUNG LAI", "WONG YAT LAAM", "YAN BAOMEI",
      ];
      return enNames.some((e) => nmUp.includes(e));
    }

    isS2EnglishOnly() {
      if (!window.SchoolAuth || !window.SchoolAuth.isLoggedIn || !window.SchoolAuth.isLoggedIn()) return false;
      const u = window.SchoolAuth.user || {};
      const isTeacherOrDemo = Boolean(u.isDemo || u.noRank || u.role === "teacher");
      if (isTeacherOrDemo || this.bypassTrial) return false;
      if (this.isS4BioEnglishOnly()) return true;
      const allowed = window.SchoolAuth.getAllowedSubjects();
      const nm = String(u.name || "").trim();
      return (allowed.length === 1 && allowed[0] === "sci2") || /^2[A-Za-z0-9]/.test(nm);
    }

    enforceSubjectPermissions() {
      if (this.subject === "sci") this.subject = "sci1";
      if (window.SchoolAuth && window.SchoolAuth.isLoggedIn && window.SchoolAuth.isLoggedIn()) {
        const allowed = window.SchoolAuth.getAllowedSubjects();
        if (allowed.length && !allowed.includes(this.subject)) {
          this.subject = allowed[0];
          this.unit = "all";
        }
      }
      if (this.isS2EnglishOnly()) {
        this.lang = "en";
      }
    }

    reloadForCurrentUser() {
      this.loadState();
      if (typeof this._syncFilterControls === "function") this._syncFilterControls();
      if (this.onStateChange) this.onStateChange();
    }

    resetAllLocks() {
      this.progress = {};
      this.unlocked = {};
      this.freePassCharId = null;
      this.saveState();
      if (this.onStateChange) this.onStateChange();
    }

    saveState() {
      try {
        localStorage.setItem(this.getStorageKey(), JSON.stringify({
          subject: this.subject,
          lang: this.lang,
          unit: this.unit,
          progress: this.progress,
          unlocked: this.unlocked,
          bypassTrial: this.bypassTrial,
        }));
      } catch (_) {}
    }

    isUnlocked(charId) {
      return this.bypassTrial || !!this.unlocked[charId];
    }

    getProgress(charId) {
      return this.isUnlocked(charId) ? REQUIRED_CORRECT : (this.progress[charId] || 0);
    }

    getUnlockedCount() {
      if (this.bypassTrial && window.CHARACTERS) return window.CHARACTERS.length;
      return Object.keys(this.unlocked).filter((k) => this.unlocked[k]).length;
    }

    hasFreeBattlePass(charId) {
      return !!(this.freePassCharId && this.freePassCharId === charId);
    }

    consumeFreeBattlePass() {
      this.freePassCharId = null;
    }

    initControls() {
      const subjBtns = document.querySelectorAll(".quiz-subj-btn");
      const langBtns = document.querySelectorAll(".quiz-lang-btn");
      const unitSelect = document.getElementById("quiz-unit-select");
      const adminBtn = document.getElementById("btn-quiz-admin");

      const refreshUnitDropdown = () => {
        if (!unitSelect || !window.QUIZ_UNITS) return;
        const list = window.QUIZ_UNITS[this.subject] || [];
        unitSelect.innerHTML = "";
        list.forEach((u) => {
          const opt = document.createElement("option");
          opt.value = u.id;
          opt.textContent = u.label;
          unitSelect.appendChild(opt);
        });
        if (!list.some((u) => u.id === this.unit)) this.unit = "all";
        unitSelect.value = this.unit;
      };

      const syncAdminBtn = () => {
        if (adminBtn) {
          adminBtn.textContent = this.bypassTrial ? "🔓 登出" : "🔑 老師";
          adminBtn.title = this.bypassTrial ? "點擊登出老師模式，恢復角色封印與答題試煉" : "老師管理模式";
        }
        const resetBtn = document.getElementById("btn-quiz-reset");
        if (resetBtn) resetBtn.classList.toggle("hidden", !this.bypassTrial);
      };
      syncAdminBtn();

      const resetBtn = document.getElementById("btn-quiz-reset");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          if (typeof window.openTeacherResetModal === "function") {
            window.openTeacherResetModal();
          } else if (window.confirm("確定要將本機全部角色重設為未解鎖封印狀態（0/5）嗎？")) {
            this.bypassTrial = false;
            this.resetAllLocks();
            syncAdminBtn();
          }
        });
      }

      const syncFilterControls = () => {
        this.enforceSubjectPermissions();
        const allowed = window.SchoolAuth && window.SchoolAuth.isLoggedIn()
          ? window.SchoolAuth.getAllowedSubjects()
          : ["bio", "sci1", "sci2"];
        subjBtns.forEach((b) => {
          const ok = allowed.includes(b.dataset.subj);
          b.disabled = !ok;
          b.style.opacity = ok ? "1" : "0.35";
          b.style.cursor = ok ? "pointer" : "not-allowed";
          b.title = ok ? "" : (
            b.dataset.subj === "bio" ? "🔒 僅限修讀生物科同學"
            : b.dataset.subj === "sci1" ? "🔒 僅限中一科學同學"
            : "🔒 僅限中二科學同學"
          );
          b.classList.toggle("active", b.dataset.subj === this.subject);
        });
        const enOnly = this.isS2EnglishOnly();
        langBtns.forEach((b) => {
          const lockedZh = enOnly && b.dataset.lang === "zh";
          b.disabled = lockedZh;
          b.style.opacity = lockedZh ? "0.35" : "1";
          b.style.cursor = lockedZh ? "not-allowed" : "pointer";
          b.title = lockedZh ? "🔒 此帳戶只限英文串字" : "";
          b.classList.toggle("active", b.dataset.lang === this.lang);
        });
        refreshUnitDropdown();
        syncAdminBtn();
      };
      this._syncFilterControls = syncFilterControls;

      subjBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          if (window.SchoolAuth && window.SchoolAuth.isLoggedIn() && !window.SchoolAuth.isSubjectAllowed(btn.dataset.subj)) {
            window.Sound && window.Sound.sfxGuard && window.Sound.sfxGuard(false);
            return;
          }
          window.Sound && window.Sound.sfxSelect();
          this.subject = btn.dataset.subj;
          this.unit = "all";
          subjBtns.forEach((b) => b.classList.toggle("active", b.dataset.subj === this.subject));
          refreshUnitDropdown();
          this.saveState();
        });
      });

      langBtns.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.lang === this.lang);
        btn.addEventListener("click", () => {
          if (this.isS2EnglishOnly() && btn.dataset.lang !== "en") {
            window.Sound && window.Sound.sfxGuard && window.Sound.sfxGuard(false);
            return;
          }
          window.Sound && window.Sound.sfxSelect();
          this.lang = btn.dataset.lang;
          langBtns.forEach((b) => b.classList.toggle("active", b.dataset.lang === this.lang));
          this.saveState();
        });
      });

      if (unitSelect) {
        syncFilterControls();
        unitSelect.addEventListener("change", () => {
          this.unit = unitSelect.value;
          this.saveState();
        });
      }

      const openMaskedTeacherLogin = () => {
        let overlay = document.getElementById("modal-teacher-pwd");
        if (!overlay) {
          overlay = document.createElement("div");
          overlay.id = "modal-teacher-pwd";
          overlay.className = "modal";
          overlay.style.zIndex = "80";
          overlay.innerHTML = `
            <div class="modal-card" style="width:min(420px,90%);padding:24px 26px;gap:14px;">
              <h3 style="font-size:26px !important;margin:0;">🔑 老師管理登入</h3>
              <div style="font-size:14px;color:#e0d8c8;">請輸入管理密碼（輸入時會自動隱藏）：</div>
              <input id="teacher-pwd-input" type="password" inputmode="numeric" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="••••"
                style="width:100%;padding:12px 14px;font-size:24px;letter-spacing:10px;text-align:center;background:#0a0812;color:#fff8e1;border:2px solid #ffd54f;border-radius:6px;outline:none;user-select:text;-webkit-user-select:text;" />
              <div id="teacher-pwd-err" style="min-height:20px;font-size:14px;font-weight:800;color:#ff8a80;"></div>
              <div style="display:flex;gap:12px;width:100%;justify-content:center;">
                <button id="btn-teacher-cancel" type="button" class="btn-glass" style="padding:9px 22px;">取消</button>
                <button id="btn-teacher-confirm" type="button" class="btn-anime primary" style="padding:8px 28px;"><span class="btn-label" style="font-size:18px !important;">登入</span></button>
              </div>
            </div>
          `;
          (document.getElementById("app") || document.body).appendChild(overlay);

          const inp = overlay.querySelector("#teacher-pwd-input");
          const err = overlay.querySelector("#teacher-pwd-err");
          const closeModal = () => {
            inp.value = "";
            err.textContent = "";
            overlay.classList.add("hidden");
          };
          const submitPwd = () => {
            const val = (inp.value || "").trim();
            inp.value = "";
            if (val !== ADMIN_PASS) {
              window.Sound && window.Sound.sfxGuard && window.Sound.sfxGuard(false);
              err.textContent = "密碼錯誤，請重試！";
              inp.focus();
              return;
            }
            closeModal();
            this._verifiedAdminPass = val;
            this.bypassTrial = true;
            this.saveState();
            syncAdminBtn();
            if (this.onStateChange) this.onStateChange();
            window.Sound && window.Sound.sfxSelect && window.Sound.sfxSelect();
          };
          overlay.querySelector("#btn-teacher-cancel").addEventListener("click", closeModal);
          overlay.querySelector("#btn-teacher-confirm").addEventListener("click", submitPwd);
          inp.addEventListener("keydown", (ev) => {
            ev.stopPropagation();
            if (ev.key === "Enter") { ev.preventDefault(); submitPwd(); }
            else if (ev.key === "Escape") { ev.preventDefault(); closeModal(); }
          });
        }
        const inp = overlay.querySelector("#teacher-pwd-input");
        const err = overlay.querySelector("#teacher-pwd-err");
        inp.value = "";
        err.textContent = "";
        overlay.classList.remove("hidden");
        setTimeout(() => inp.focus(), 40);
      };

      if (adminBtn) {
        adminBtn.addEventListener("click", () => {
          if (this.bypassTrial) {
            this.bypassTrial = false;
            this.saveState();
            syncAdminBtn();
            if (this.onStateChange) this.onStateChange();
            window.Sound && window.Sound.sfxSelect && window.Sound.sfxSelect();
            return;
          }
          openMaskedTeacherLogin();
        });
      }

      const closeBtn = document.getElementById("btn-quiz-close");
      const clearBtn = document.getElementById("btn-quiz-clear");
      const nextBtn = document.getElementById("btn-quiz-next");

      if (closeBtn) closeBtn.addEventListener("click", () => this.closeTrial());
      if (clearBtn) clearBtn.addEventListener("click", () => this.clearInput());
      if (nextBtn) nextBtn.addEventListener("click", () => this.nextQuestion());

      window.addEventListener("keydown", (e) => {
        const modal = document.getElementById("modal-quiz");
        if (!modal || modal.classList.contains("hidden")) return;
        if (e.code === "Escape") {
          e.preventDefault();
          this.closeTrial();
          return;
        }
        if (this.lockedInput) {
          if (e.code === "Enter" || e.code === "Space") {
            e.preventDefault();
            this.nextQuestion();
          }
          return;
        }
        if (this.lang !== "en") return;
        if (e.code === "Backspace") {
          e.preventDefault();
          this.backspaceEn();
        } else if (/^[a-zA-Z]$/.test(e.key)) {
          e.preventDefault();
          this.typeEnLetter(e.key.toLowerCase());
        }
      });
    }

    getPool() {
      const bank = window.QUIZ_BANK || [];
      let pool = bank.filter((q) => q.subject === this.subject && (this.unit === "all" || q.unit === this.unit));
      if (pool.length < 5) {
        pool = bank.filter((q) => q.subject === this.subject);
      }
      return pool;
    }

    openUnlockTrial(char, onUnlocked) {
      this.trialMode = "unlock";
      this.activeChar = char;
      this.recentIds = [];
      this.onCompleteCallback = onUnlocked;
      this._showModal(`${char.name} · 封印解鎖試煉`);
    }

    openBattleTrial(char, onPassed) {
      if (this.bypassTrial) {
        if (typeof onPassed === "function") onPassed();
        return;
      }
      if (this.hasFreeBattlePass(char.id)) {
        this.consumeFreeBattlePass();
        if (this.onStateChange) this.onStateChange();
        if (typeof onPassed === "function") onPassed();
        return;
      }
      this.trialMode = "battle";
      this.activeChar = char;
      this.battleCorrect = 0;
      this.recentIds = [];
      this.onCompleteCallback = onPassed;
      this._showModal(`${char.name} · 出戰答題試煉`);
    }

    _showModal(titleText) {
      this.enforceSubjectPermissions();
      const modal = document.getElementById("modal-quiz");
      if (!modal || !this.activeChar) return;
      document.getElementById("quiz-char-portrait").src = this.activeChar.portraitSrc;
      const titleEl = modal.querySelector(".quiz-title");
      if (titleEl) titleEl.textContent = titleText;
      const subjLabel = this.subject === "bio" ? "🧬 生物科" : this.subject === "sci1" ? "🧪 中一科學" : "⚡ 中二科學";
      document.getElementById("quiz-mode-pill").textContent =
        `${subjLabel} · ${this.lang === "zh" ? "中文點字砌詞" : "英文串字試煉"}`;
      modal.classList.remove("hidden");
      this.renderStamps();
      this.nextQuestion();
    }

    closeTrial() {
      const modal = document.getElementById("modal-quiz");
      if (modal) modal.classList.add("hidden");
      this.activeChar = null;
      this.onCompleteCallback = null;
    }

    getCurrentDone() {
      if (!this.activeChar) return 0;
      return this.trialMode === "unlock"
        ? (this.progress[this.activeChar.id] || 0)
        : this.battleCorrect;
    }

    renderStamps() {
      const done = this.getCurrentDone();
      const wrap = document.getElementById("quiz-stamps");
      const label = document.getElementById("quiz-progress-text");
      if (label) {
        label.textContent = this.trialMode === "unlock"
          ? `解封進度 ${done} / ${REQUIRED_CORRECT}`
          : `出戰進度 ${done} / ${REQUIRED_CORRECT}`;
      }
      if (!wrap) return;
      wrap.innerHTML = "";
      for (let i = 0; i < REQUIRED_CORRECT; i++) {
        const s = document.createElement("span");
        s.className = "quiz-stamp" + (i < done ? " lit" : "");
        s.textContent = this.trialMode === "unlock" ? (i < done ? "破" : "封") : (i < done ? "勝" : "戰");
        wrap.appendChild(s);
      }
    }

    shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }

    nextQuestion() {
      if (!this.activeChar) return;
      if (this.getCurrentDone() >= REQUIRED_CORRECT) {
        const charDone = this.activeChar;
        const cb = this.onCompleteCallback;
        this.closeTrial();
        if (typeof cb === "function") cb(charDone);
        return;
      }

      const pool = this.getPool();
      let candidates = pool.filter((q) => !this.recentIds.includes(q.zh));
      if (candidates.length === 0) {
        this.recentIds = [];
        candidates = pool;
      }
      const q = candidates[Math.floor(Math.random() * candidates.length)];
      this.recentIds.push(q.zh);
      if (this.recentIds.length > 10) this.recentIds.shift();

      this.activeQuestion = q;
      this.lockedInput = false;
      this.selectedTileIndices = [];

      const feedbackEl = document.getElementById("quiz-feedback");
      const nextBtn = document.getElementById("btn-quiz-next");
      if (feedbackEl) { feedbackEl.textContent = ""; feedbackEl.className = "quiz-feedback"; }
      if (nextBtn) nextBtn.classList.add("hidden");

      const clueEl = document.getElementById("quiz-clue");
      const subClueEl = document.getElementById("quiz-subclue");

      if (this.lang === "zh") {
        clueEl.textContent = q.zhClue;
        subClueEl.textContent = `請按順序點擊下方字磚，砌出正確科學詞語（共 ${q.zh.length} 字）`;

        const targetChars = Array.from(q.zh);
        const distPool = Array.from((window.QUIZ_DISTRACTORS && window.QUIZ_DISTRACTORS[this.subject]) || "細胞光合呼吸電阻電壓");
        const extras = [];
        const needExtras = Math.max(4, 9 - targetChars.length);
        let guard = 0;
        while (extras.length < needExtras && guard < 120) {
          guard++;
          const ch = distPool[Math.floor(Math.random() * distPool.length)];
          if (!targetChars.includes(ch) && !extras.includes(ch)) extras.push(ch);
        }
        this.tiles = this.shuffle(targetChars.concat(extras));
      } else {
        const word = q.en.toLowerCase().replace(/[^a-z]/g, "");
        clueEl.textContent = `${q.zh}`;
        subClueEl.textContent = `${q.enClue}（可直接打字或點字母，共 ${word.length} 字母）`;
        this.enTyped = word[0];

        const restLetters = Array.from(word.slice(1));
        const alpha = "aeiourstlncpmbdghfvyw";
        const extras = [];
        const extraCnt = Math.min(4, Math.max(2, 12 - restLetters.length));
        for (let i = 0; i < extraCnt; i++) {
          extras.push(alpha[Math.floor(Math.random() * alpha.length)]);
        }
        this.tiles = this.shuffle(restLetters.concat(extras));
      }

      this.renderBoard();
    }

    renderBoard() {
      const slotsEl = document.getElementById("quiz-slots");
      const tilesEl = document.getElementById("quiz-tiles");
      if (!slotsEl || !tilesEl || !this.activeQuestion) return;

      slotsEl.innerHTML = "";
      tilesEl.innerHTML = "";

      if (this.lang === "zh") {
        const target = Array.from(this.activeQuestion.zh);
        for (let i = 0; i < target.length; i++) {
          const slot = document.createElement("button");
          slot.type = "button";
          slot.className = "quiz-slot" + (i < this.selectedTileIndices.length ? " filled" : "");
          const tileIdx = this.selectedTileIndices[i];
          slot.textContent = tileIdx !== undefined ? this.tiles[tileIdx] : "";
          slot.addEventListener("click", () => {
            if (this.lockedInput || tileIdx === undefined) return;
            this.selectedTileIndices.splice(i, 1);
            this.renderBoard();
          });
          slotsEl.appendChild(slot);
        }

        this.tiles.forEach((ch, idx) => {
          const used = this.selectedTileIndices.includes(idx);
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "quiz-tile" + (used ? " used" : "");
          btn.textContent = ch;
          btn.disabled = used || this.lockedInput;
          btn.addEventListener("click", () => {
            if (this.lockedInput || used) return;
            window.Sound && window.Sound.sfxSelect();
            this.selectedTileIndices.push(idx);
            this.renderBoard();
            if (this.selectedTileIndices.length === target.length) this.checkAnswer();
          });
          tilesEl.appendChild(btn);
        });
      } else {
        const word = this.activeQuestion.en.toLowerCase().replace(/[^a-z]/g, "");
        for (let i = 0; i < word.length; i++) {
          const slot = document.createElement("button");
          slot.type = "button";
          const ch = this.enTyped[i] || "";
          slot.className = "quiz-slot en-slot" + (ch ? " filled" : "") + (i === 0 ? " fixed-first" : "");
          slot.textContent = ch;
          slot.addEventListener("click", () => {
            if (this.lockedInput || i === 0 || !ch) return;
            this.backspaceEn();
          });
          slotsEl.appendChild(slot);
        }

        this.tiles.forEach((ch, idx) => {
          const used = this.selectedTileIndices.includes(idx);
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "quiz-tile en-tile" + (used ? " used" : "");
          btn.textContent = ch;
          btn.disabled = used || this.lockedInput;
          btn.addEventListener("click", () => {
            if (this.lockedInput || used) return;
            window.Sound && window.Sound.sfxSelect();
            this.selectedTileIndices.push(idx);
            this.enTyped += ch;
            this.renderBoard();
            if (this.enTyped.length >= word.length) this.checkAnswer();
          });
          tilesEl.appendChild(btn);
        });
      }
    }

    typeEnLetter(letter) {
      if (!this.activeQuestion || this.lockedInput) return;
      const word = this.activeQuestion.en.toLowerCase().replace(/[^a-z]/g, "");
      if (this.enTyped.length >= word.length) return;
      const matchIdx = this.tiles.findIndex((t, i) => t === letter && !this.selectedTileIndices.includes(i));
      if (matchIdx >= 0) this.selectedTileIndices.push(matchIdx);
      else this.selectedTileIndices.push(-1);
      this.enTyped += letter;
      this.renderBoard();
      if (this.enTyped.length >= word.length) this.checkAnswer();
    }

    backspaceEn() {
      if (this.lockedInput || this.enTyped.length <= 1) return;
      this.enTyped = this.enTyped.slice(0, -1);
      this.selectedTileIndices.pop();
      this.renderBoard();
    }

    clearInput() {
      if (this.lockedInput || !this.activeQuestion) return;
      this.selectedTileIndices = [];
      if (this.lang === "en") {
        const word = this.activeQuestion.en.toLowerCase().replace(/[^a-z]/g, "");
        this.enTyped = word[0];
      }
      this.renderBoard();
    }

    giveHint() {
      // Disabled by teacher rule: no hints during quiz trials (English keeps 1st letter only)
    }

    checkAnswer() {
      if (!this.activeQuestion || !this.activeChar) return;
      this.lockedInput = true;
      const q = this.activeQuestion;
      const target = this.lang === "zh" ? q.zh : q.en.toLowerCase().replace(/[^a-z]/g, "");
      const attempt = this.lang === "zh"
        ? this.selectedTileIndices.map((i) => this.tiles[i]).join("")
        : this.enTyped.toLowerCase();

      const feedbackEl = document.getElementById("quiz-feedback");
      const nextBtn = document.getElementById("btn-quiz-next");

      if (attempt === target) {
        let done;
        if (this.trialMode === "unlock") {
          const id = this.activeChar.id;
          done = Math.min(REQUIRED_CORRECT, (this.progress[id] || 0) + 1);
          this.progress[id] = done;
          if (done >= REQUIRED_CORRECT) {
            this.unlocked[id] = true;
            this.freePassCharId = id; // Grant 1 immediate maiden match pass!
          }
          this.saveState();
          if (this.onStateChange) this.onStateChange();
        } else {
          done = Math.min(REQUIRED_CORRECT, this.battleCorrect + 1);
          this.battleCorrect = done;
        }
        if (window.CloudStats && window.CloudStats.recordQuizCorrect) {
          window.CloudStats.recordQuizCorrect(this.unlocked, this.progress);
        }
        this.renderStamps();

        if (done >= REQUIRED_CORRECT) {
          window.Sound && window.Sound.sfxKO();
          feedbackEl.className = "quiz-feedback unlocked";
          if (this.trialMode === "unlock") {
            feedbackEl.textContent = `🔥 封印解除！！已永久解鎖【${this.activeChar.name}】（贈送首場免試煉直接開戰！）`;
            nextBtn.innerHTML = `<span class="btn-label">選用 ${this.activeChar.name} →</span>`;
          } else {
            feedbackEl.textContent = `🔥 試煉通過！！【${this.activeChar.name}】全燃出戰！（${q.zh} / ${q.en}）`;
            nextBtn.innerHTML = `<span class="btn-label">開戰！FIGHT!!</span>`;
          }
          nextBtn.classList.remove("hidden");
        } else {
          window.Sound && window.Sound.sfxBurst();
          feedbackEl.className = "quiz-feedback ok";
          feedbackEl.textContent = `✅ 答對！${q.zh}（${q.en}）— 進度 ${done}/${REQUIRED_CORRECT}`;
          setTimeout(() => {
            if (this.activeChar && this.lockedInput) this.nextQuestion();
          }, 800);
        }
      } else {
        window.Sound && window.Sound.sfxGuard();
        feedbackEl.className = "quiz-feedback wrong";
        feedbackEl.textContent = `❌ 差少少！正確答案係：【${q.zh}】(${q.en}) — 進度保留唔扣分`;
        nextBtn.innerHTML = `<span class="btn-label">繼續下一題 →</span>`;
        nextBtn.classList.remove("hidden");
      }
    }
  }

  window.QuizUnlock = new QuizTrialManager();
})();
