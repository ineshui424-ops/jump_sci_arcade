// Sumi-e Brush Character Unlock Trial Engine
// - All 15 characters start locked (0/5) -> answer 5 cumulative questions to break the seal!
// - Chinese Mode (C2): Tap shuffled Chinese character tiles to build the scientific term (no IME needed!)
// - English Mode: Spelling challenge supporting BOTH keyboard typing AND on-screen letter tiles!
// - Teacher Admin Lock (password "2048") for instant Unlock All / Reset All Seals during class/testing
(function () {
  const STORAGE_KEY = "anime_brawl_unlock_v1";
  const REQUIRED_CORRECT = 5;
  const ADMIN_PASS = "2048";

  class QuizUnlockManager {
    constructor() {
      this.subject = "bio"; // "bio" | "sci"
      this.lang = "zh";     // "zh" (C2 tile build) | "en" (spelling)
      this.unit = "all";
      this.progress = {};   // charId -> number (0..5)
      this.unlocked = {};   // charId -> true

      this.activeChar = null;
      this.activeQuestion = null;
      this.tiles = [];
      this.selectedTileIndices = []; // indices into this.tiles (for C2 & EN tap)
      this.enTyped = "";             // current typed string for EN spelling
      this.lockedInput = false;
      this.recentIds = [];
      this.onUnlockChange = null;
      this.onCharacterUnlocked = null;

      this.loadState();
    }

    loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          this.progress = parsed.progress || {};
          this.unlocked = parsed.unlocked || {};
          if (parsed.subject) this.subject = parsed.subject;
          if (parsed.lang) this.lang = parsed.lang;
          if (parsed.unit) this.unit = parsed.unit;
        }
      } catch (_) {}
    }

    saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          progress: this.progress,
          unlocked: this.unlocked,
          subject: this.subject,
          lang: this.lang,
          unit: this.unit,
        }));
      } catch (_) {}
    }

    isUnlocked(charId) {
      return !!this.unlocked[charId];
    }

    getProgress(charId) {
      return this.unlocked[charId] ? REQUIRED_CORRECT : (this.progress[charId] || 0);
    }

    getUnlockedCount() {
      return Object.keys(this.unlocked).filter((k) => this.unlocked[k]).length;
    }

    unlockAll() {
      if (!window.CHARACTERS) return;
      window.CHARACTERS.forEach((c) => {
        this.unlocked[c.id] = true;
        this.progress[c.id] = REQUIRED_CORRECT;
      });
      this.saveState();
      if (this.onUnlockChange) this.onUnlockChange();
    }

    resetAllLocks() {
      this.progress = {};
      this.unlocked = {};
      this.saveState();
      if (this.onUnlockChange) this.onUnlockChange();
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

      subjBtns.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.subj === this.subject);
        btn.addEventListener("click", () => {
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
          window.Sound && window.Sound.sfxSelect();
          this.lang = btn.dataset.lang;
          langBtns.forEach((b) => b.classList.toggle("active", b.dataset.lang === this.lang));
          this.saveState();
        });
      });

      if (unitSelect) {
        refreshUnitDropdown();
        unitSelect.addEventListener("change", () => {
          this.unit = unitSelect.value;
          this.saveState();
        });
      }

      if (adminBtn) {
        adminBtn.addEventListener("click", () => {
          const pwd = window.prompt("🔑 老師／測試管理模式\n請輸入密碼（預設 2048）：");
          if (pwd === null) return;
          if (pwd.trim() !== ADMIN_PASS) {
            window.alert("密碼錯誤！");
            return;
          }
          const allOpen = window.CHARACTERS && this.getUnlockedCount() >= window.CHARACTERS.length;
          if (allOpen) {
            if (window.confirm("目前全部 15 位角色已解鎖。\n要「重設全部角色封印（恢復為 0/5）」嗎？")) {
              this.resetAllLocks();
            }
          } else {
            if (window.confirm("確定要「一鍵全部解鎖 15 位角色」嗎？\n（按取消可選擇重設全部封印）")) {
              this.unlockAll();
            } else if (window.confirm("改為「重設全部角色封印（0/5）」？")) {
              this.resetAllLocks();
            }
          }
        });
      }

      // Modal action buttons
      const closeBtn = document.getElementById("btn-quiz-close");
      const clearBtn = document.getElementById("btn-quiz-clear");
      const hintBtn = document.getElementById("btn-quiz-hint");
      const nextBtn = document.getElementById("btn-quiz-next");

      if (closeBtn) closeBtn.addEventListener("click", () => this.closeTrial());
      if (clearBtn) clearBtn.addEventListener("click", () => this.clearInput());
      if (hintBtn) hintBtn.addEventListener("click", () => this.giveHint());
      if (nextBtn) nextBtn.addEventListener("click", () => this.nextQuestion());

      // Keyboard typing support for English Spelling mode!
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

    openTrial(char) {
      this.activeChar = char;
      this.recentIds = [];
      const modal = document.getElementById("modal-quiz");
      if (!modal) return;
      document.getElementById("quiz-char-portrait").src = char.portraitSrc;
      document.getElementById("quiz-char-name").textContent = char.name;
      document.getElementById("quiz-mode-pill").textContent =
        `${this.subject === "bio" ? "🧬 生物科" : "⚡ 科學科"} · ${this.lang === "zh" ? "中文點字砌詞" : "英文串字試煉"}`;
      modal.classList.remove("hidden");
      this.renderStamps();
      this.nextQuestion();
    }

    closeTrial() {
      const modal = document.getElementById("modal-quiz");
      if (modal) modal.classList.add("hidden");
      this.activeChar = null;
    }

    renderStamps() {
      if (!this.activeChar) return;
      const done = this.getProgress(this.activeChar.id);
      const wrap = document.getElementById("quiz-stamps");
      const label = document.getElementById("quiz-progress-text");
      if (label) label.textContent = `解封進度 ${done} / ${REQUIRED_CORRECT}`;
      if (!wrap) return;
      wrap.innerHTML = "";
      for (let i = 0; i < REQUIRED_CORRECT; i++) {
        const s = document.createElement("span");
        s.className = "quiz-stamp" + (i < done ? " lit" : "");
        s.textContent = i < done ? "破" : "封";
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
      if (this.isUnlocked(this.activeChar.id)) {
        const unlockedChar = this.activeChar;
        this.closeTrial();
        if (this.onCharacterUnlocked) this.onCharacterUnlocked(unlockedChar);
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
        // C2 Chinese Tile-Building Mode!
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
        // English Spelling Mode (First letter pre-filled for student-friendly speed!)
        const word = q.en.toLowerCase().replace(/[^a-z]/g, "");
        clueEl.textContent = `${q.zh}`;
        subClueEl.textContent = `${q.enClue}（可直接打字或點字母，共 ${word.length} 字母）`;
        this.enTyped = word[0]; // Reveal first letter!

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
            if (this.selectedTileIndices.length === target.length) {
              this.checkAnswer();
            }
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
            if (this.enTyped.length >= word.length) {
              this.checkAnswer();
            }
          });
          tilesEl.appendChild(btn);
        });
      }
    }

    typeEnLetter(letter) {
      if (!this.activeQuestion || this.lockedInput) return;
      const word = this.activeQuestion.en.toLowerCase().replace(/[^a-z]/g, "");
      if (this.enTyped.length >= word.length) return;
      // Match an unused tile if available for visual consistency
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
      if (this.lockedInput || !this.activeQuestion) return;
      window.Sound && window.Sound.sfxSelect();
      if (this.lang === "zh") {
        const target = Array.from(this.activeQuestion.zh);
        // Find first incorrect or empty position
        let pos = 0;
        while (pos < this.selectedTileIndices.length && this.tiles[this.selectedTileIndices[pos]] === target[pos]) {
          pos++;
        }
        this.selectedTileIndices = this.selectedTileIndices.slice(0, pos);
        if (pos < target.length) {
          const want = target[pos];
          const tileIdx = this.tiles.findIndex((ch, i) => ch === want && !this.selectedTileIndices.includes(i));
          if (tileIdx >= 0) this.selectedTileIndices.push(tileIdx);
        }
        this.renderBoard();
        if (this.selectedTileIndices.length === target.length) this.checkAnswer();
      } else {
        const word = this.activeQuestion.en.toLowerCase().replace(/[^a-z]/g, "");
        let pos = 1;
        while (pos < this.enTyped.length && this.enTyped[pos] === word[pos]) pos++;
        this.enTyped = this.enTyped.slice(0, pos);
        this.selectedTileIndices = this.selectedTileIndices.slice(0, pos - 1);
        if (pos < word.length) {
          this.typeEnLetter(word[pos]);
        }
      }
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
        const id = this.activeChar.id;
        const nextCount = Math.min(REQUIRED_CORRECT, (this.progress[id] || 0) + 1);
        this.progress[id] = nextCount;
        const justUnlocked = nextCount >= REQUIRED_CORRECT;
        if (justUnlocked) this.unlocked[id] = true;
        this.saveState();
        this.renderStamps();
        if (this.onUnlockChange) this.onUnlockChange();

        if (justUnlocked) {
          window.Sound && window.Sound.sfxKO();
          feedbackEl.className = "quiz-feedback unlocked";
          feedbackEl.textContent = `🔥 封印解除！！已正式解鎖【${this.activeChar.name}】！（${q.zh} / ${q.en}）`;
          nextBtn.textContent = `立即使用 ${this.activeChar.name} →`;
          nextBtn.classList.remove("hidden");
        } else {
          window.Sound && window.Sound.sfxBurst();
          feedbackEl.className = "quiz-feedback ok";
          feedbackEl.textContent = `✅ 答對！${q.zh}（${q.en}）— 進度 ${nextCount}/${REQUIRED_CORRECT}`;
          setTimeout(() => {
            if (this.activeChar && this.lockedInput) this.nextQuestion();
          }, 850);
        }
      } else {
        window.Sound && window.Sound.sfxGuard();
        feedbackEl.className = "quiz-feedback wrong";
        feedbackEl.textContent = `❌ 差少少！正確答案係：【${q.zh}】(${q.en}) — 進度保留唔扣分`;
        nextBtn.textContent = "繼續下一題 →";
        nextBtn.classList.remove("hidden");
      }
    }
  }

  window.QuizUnlock = new QuizUnlockManager();
})();
