// School Whitelist Login Gate (Shared with HK Bio/Sci NBA Jam Google Apps Script Whitelist!)
// - Only enabled students in the school Google Sheet (action=verifystudent) or valid Demo password (action=verifydemo) can play
// - Enforces per-student allowedSubjects (bio / sci) & stores character unlock progress per student account
(function () {
  const DEFAULT_GAS_URL = "https://script.google.com/macros/s/AKfycbwq2ReGduCXfuWAIlfV3uKU-Xpc4k0nqtOqVT_OjLU_ZmM70VwrT9MkQ36DMc4E63E/exec";
  const SCHOOL_DOMAIN = "@lstyoungkhl.edu.hk";
  const SESSION_KEY = "anime_brawl_school_user_v1";

  function canTryVercelProxy() {
    if (typeof window === "undefined" || !window.location) return false;
    const proto = window.location.protocol;
    const host = window.location.hostname || "";
    if (proto !== "https:" && proto !== "http:") return false;
    if (host === "127.0.0.1" || host === "localhost") return false;
    return true;
  }

  function loadJSONP(url) {
    return new Promise((resolve, reject) => {
      const cbName = "__ab_gas_cb_" + Date.now() + "_" + Math.floor(Math.random() * 100000);
      const sep = url.includes("?") ? "&" : "?";
      const script = document.createElement("script");
      let settled = false;
      const cleanup = () => {
        try { delete window[cbName]; } catch (_) { window[cbName] = undefined; }
        if (script.parentNode) script.parentNode.removeChild(script);
      };
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error("連線逾時，請稍後再試"));
      }, 15000);

      window[cbName] = (payload) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        cleanup();
        resolve(payload);
      };
      script.onerror = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        cleanup();
        reject(new Error("無法連接學校驗證伺服器"));
      };
      script.src = `${url}${sep}callback=${cbName}`;
      document.head.appendChild(script);
    });
  }

  async function gasGet(params) {
    const qs = Object.entries({ ...params, t: Date.now() })
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
      .join("&");

    let data = null;

    // 1) Try same-origin Vercel proxy (/api/gas) first (fastest & zero CORS)
    if (canTryVercelProxy()) {
      try {
        const res = await fetch(`/api/gas?${qs}`, { cache: "no-store" });
        if (res.ok) {
          const json = await res.json();
          if (json && json.status) data = json;
        }
      } catch (_) {}
    }

    // 2) Direct CORS fetch to GAS Web App
    const directUrl = `${DEFAULT_GAS_URL}?${qs}`;
    if (!data) {
      try {
        const res = await fetch(directUrl, { mode: "cors", redirect: "follow" });
        if (res.ok) data = await res.json();
      } catch (_) {}
    }

    // 3) JSONP fallback
    if (!data) {
      data = await loadJSONP(directUrl);
    }
    if (!data || data.status === "error") {
      throw new Error((data && data.message) || "驗證伺服器回傳錯誤");
    }
    return data;
  }

  class SchoolAuthManager {
    constructor() {
      this.user = {
        loggedIn: false,
        isDemo: false,
        email: "",
        name: "",
        role: "student",
        noRank: false,
        allowedSubjects: ["bio", "sci"],
      };
      this.onAuthChange = null;
      this.loadSession();
    }

    loadSession() {
      try {
        const raw = localStorage.getItem(SESSION_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.loggedIn && parsed.email) {
            this.user = {
              loggedIn: true,
              isDemo: Boolean(parsed.isDemo),
              email: String(parsed.email),
              name: String(parsed.name || parsed.email.split("@")[0]),
              role: String(parsed.role || "student"),
              noRank: Boolean(parsed.noRank),
              allowedSubjects:
                Array.isArray(parsed.allowedSubjects) && parsed.allowedSubjects.length
                  ? parsed.allowedSubjects
                  : ["bio", "sci"],
            };
          }
        }
      } catch (_) {}
    }

    saveSession() {
      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify(this.user));
      } catch (_) {}
    }

    isLoggedIn() {
      return Boolean(this.user && this.user.loggedIn);
    }

    getUserKey() {
      if (!this.isLoggedIn()) return "guest";
      return String(this.user.email || "guest").toLowerCase().replace(/[^a-z0-9@._-]/g, "");
    }

    getAllowedSubjects() {
      if (!this.isLoggedIn()) return ["bio", "sci1", "sci2"];
      const raw = (this.user.allowedSubjects && this.user.allowedSubjects.length)
        ? this.user.allowedSubjects
        : ["bio", "sci"];
      const isTeacherOrDemo = this.user.isDemo || this.user.noRank || this.user.role === "teacher";
      const nm = String(this.user.name || "").trim();
      if (!isTeacherOrDemo && /^4[A-Za-z0-9]/.test(nm)) {
        return ["bio"];
      }
      const out = [];
      if (raw.includes("bio")) out.push("bio");
      if (raw.includes("sci1")) out.push("sci1");
      if (raw.includes("sci2")) out.push("sci2");
      if (raw.includes("sci")) {
        if (!isTeacherOrDemo && /^1[A-Za-z0-9]/.test(nm)) {
          if (!out.includes("sci1")) out.push("sci1");
        } else if (!isTeacherOrDemo && /^2[A-Za-z0-9]/.test(nm)) {
          if (!out.includes("sci2")) out.push("sci2");
        } else {
          if (!out.includes("sci1")) out.push("sci1");
          if (!out.includes("sci2")) out.push("sci2");
        }
      }
      return out.length ? out : ["bio", "sci1", "sci2"];
    }

    isSubjectAllowed(subj) {
      return this.getAllowedSubjects().includes(subj);
    }

    syncBadges() {
      const pills = [
        document.getElementById("auth-user-pill-title"),
        document.getElementById("auth-user-pill-select"),
      ];
      const logoutBtns = [
        document.getElementById("btn-auth-logout-title"),
        document.getElementById("btn-auth-logout-select"),
      ];

      if (this.isLoggedIn()) {
        const allowed = this.getAllowedSubjects();
        const subjTag =
          allowed.length === 1
            ? allowed[0] === "sci1"
              ? " · 中一科學限定"
              : allowed[0] === "sci2"
                ? " · 中二科學限定"
                : " · 生物限定"
            : "";
        const icon = this.user.isDemo ? "🎮" : this.user.noRank || this.user.role === "teacher" ? "👨‍🏫" : "🎓";
        const label = `${icon} ${this.user.name}${subjTag}`;
        pills.forEach((el) => {
          if (el) {
            el.textContent = label;
            el.classList.remove("hidden");
          }
        });
        logoutBtns.forEach((el) => {
          if (el) el.classList.remove("hidden");
        });
      } else {
        pills.forEach((el) => { if (el) el.classList.add("hidden"); });
        logoutBtns.forEach((el) => { if (el) el.classList.add("hidden"); });
      }
    }

    openGate() {
      const modal = document.getElementById("modal-school-login");
      if (!modal) return;
      modal.classList.remove("hidden");
      const msg = document.getElementById("school-auth-msg");
      if (msg) {
        msg.textContent = "";
        msg.className = "school-auth-msg hidden";
      }
      const inp = document.getElementById("school-email-input");
      if (inp) setTimeout(() => inp.focus(), 60);
    }

    closeGate() {
      const modal = document.getElementById("modal-school-login");
      if (modal) modal.classList.add("hidden");
    }

    showMsg(text, isOk = false) {
      const msg = document.getElementById("school-auth-msg");
      if (!msg) return;
      msg.textContent = text;
      msg.className = `school-auth-msg ${isOk ? "ok" : "err"}`;
    }

    async submitSchoolEmail() {
      const inp = document.getElementById("school-email-input");
      const btn = document.getElementById("btn-school-login");
      if (!inp || !btn) return;
      const raw = inp.value.trim();
      if (!raw) {
        this.showMsg("請輸入校內電郵");
        inp.focus();
        return;
      }
      const emailToCheck = raw.includes("@") ? raw : `${raw}${SCHOOL_DOMAIN}`;

      btn.disabled = true;
      this.showMsg("⏳ 正在向學校名單驗證學生身份...", true);
      try {
        const res = await gasGet({ action: "verifystudent", email: emailToCheck });
        if (!res || !res.allowed) {
          this.showMsg(`❌ ${(res && res.message) || "驗證失敗，請確認電郵是否在指定學生名單內"}`);
          return;
        }
        this.user = {
          loggedIn: true,
          isDemo: false,
          email: res.email || emailToCheck,
          name: res.name || raw.split("@")[0],
          role: res.role || "student",
          noRank: Boolean(res.noRank),
          allowedSubjects:
            Array.isArray(res.allowedSubjects) && res.allowedSubjects.length
              ? res.allowedSubjects
              : ["bio", "sci"],
        };
        this.saveSession();
        inp.value = "";
        this.closeGate();
        this.syncBadges();
        window.Sound && window.Sound.init && window.Sound.init();
        window.Sound && window.Sound.sfxSelect && window.Sound.sfxSelect();
        if (typeof this.onAuthChange === "function") this.onAuthChange(this.user);
      } catch (err) {
        this.showMsg(`❌ 連線學校名單失敗：${err.message || "請檢查網絡後重試"}`);
      } finally {
        btn.disabled = false;
      }
    }

    async submitDemoLogin() {
      const inp = document.getElementById("school-demo-input");
      const btn = document.getElementById("btn-demo-login");
      if (!inp || !btn) return;
      const pwd = inp.value.trim();
      if (!pwd) {
        this.showMsg("請輸入試玩密碼");
        inp.focus();
        return;
      }
      btn.disabled = true;
      this.showMsg("⏳ 正在驗證試玩密碼...", true);
      try {
        const res = await gasGet({ action: "verifydemo", password: pwd });
        inp.value = "";
        if (!res || !res.valid) {
          this.showMsg("❌ 試玩密碼不正確，請再試一次");
          return;
        }
        this.user = {
          loggedIn: true,
          isDemo: true,
          email: "demo@guest",
          name: "Demo 試玩",
          role: "demo",
          noRank: true,
          allowedSubjects: ["bio", "sci"],
        };
        this.saveSession();
        this.closeGate();
        this.syncBadges();
        window.Sound && window.Sound.init && window.Sound.init();
        window.Sound && window.Sound.sfxSelect && window.Sound.sfxSelect();
        if (typeof this.onAuthChange === "function") this.onAuthChange(this.user);
      } catch (err) {
        inp.value = "";
        this.showMsg(`❌ 驗證失敗：${err.message || "請稍後重試"}`);
      } finally {
        btn.disabled = false;
      }
    }

    logout() {
      this.user = {
        loggedIn: false,
        isDemo: false,
        email: "",
        name: "",
        role: "student",
        noRank: false,
        allowedSubjects: ["bio", "sci"],
      };
      try { localStorage.removeItem(SESSION_KEY); } catch (_) {}
      this.syncBadges();
      if (typeof this.onAuthChange === "function") this.onAuthChange(this.user);
      this.openGate();
    }

    initUI() {
      const tabs = document.querySelectorAll(".school-auth-tab");
      const schoolPane = document.getElementById("school-pane-email");
      const demoPane = document.getElementById("school-pane-demo");

      tabs.forEach((tab) => {
        tab.addEventListener("click", () => {
          const mode = tab.dataset.tab;
          tabs.forEach((t) => t.classList.toggle("active", t === tab));
          if (schoolPane) schoolPane.classList.toggle("hidden", mode !== "school");
          if (demoPane) demoPane.classList.toggle("hidden", mode !== "demo");
          const msg = document.getElementById("school-auth-msg");
          if (msg) msg.classList.add("hidden");
          const targetInp = document.getElementById(mode === "school" ? "school-email-input" : "school-demo-input");
          if (targetInp) setTimeout(() => targetInp.focus(), 40);
        });
      });

      const schoolBtn = document.getElementById("btn-school-login");
      const schoolInp = document.getElementById("school-email-input");
      if (schoolBtn) schoolBtn.addEventListener("click", () => this.submitSchoolEmail());
      if (schoolInp) {
        schoolInp.addEventListener("keydown", (e) => {
          e.stopPropagation();
          if (e.key === "Enter") { e.preventDefault(); this.submitSchoolEmail(); }
        });
      }

      const demoBtn = document.getElementById("btn-demo-login");
      const demoInp = document.getElementById("school-demo-input");
      if (demoBtn) demoBtn.addEventListener("click", () => this.submitDemoLogin());
      if (demoInp) {
        demoInp.addEventListener("keydown", (e) => {
          e.stopPropagation();
          if (e.key === "Enter") { e.preventDefault(); this.submitDemoLogin(); }
        });
      }

      ["btn-auth-logout-title", "btn-auth-logout-select"].forEach((id) => {
        const b = document.getElementById(id);
        if (b) {
          b.addEventListener("click", () => {
            window.Sound && window.Sound.sfxSelect && window.Sound.sfxSelect();
            this.logout();
          });
        }
      });

      this.syncBadges();
      if (!this.isLoggedIn()) {
        this.openGate();
      }
    }
  }

  window.SchoolAuth = new SchoolAuthManager();
})();
