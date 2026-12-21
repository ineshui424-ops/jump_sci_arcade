// Supabase Cloud Leaderboard + Cross-Device Character Unlock Sync + Teacher Remote Reset
(function () {
  const TABLE = "anime_brawl_profiles";
  const LOG_TABLE = "anime_brawl_logs";
  const LOCAL_META_PREFIX = "anime_brawl_cloud_meta_v1_";

  function formatHKT(date = new Date()) {
    try {
      const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Hong_Kong",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).formatToParts(date);
      const map = {};
      parts.forEach((p) => { map[p.type] = p.value; });
      const hh = map.hour === "24" ? "00" : map.hour;
      return `${map.year}-${map.month}-${map.day} ${hh}:${map.minute}:${map.second}`;
    } catch (_) {
      const d = new Date(date.getTime() + 8 * 3600 * 1000);
      return d.toISOString().replace("T", " ").slice(0, 19);
    }
  }

  // Exact 36-student S4 Bio name -> class lookup (handles Supabase rows where Google Sheet only stored pure names without class_code!)
  const S4_CLASS_LOOKUP = [
    ["4A", ["陳宇峰", "CHEN YU FENG", "符明明", "FU MING MING", "罗梓航", "羅梓航", "LUO ZIHANG"]],
    ["4B", ["陳俊皓", "CHAN CHUN HO", "陳怡穎", "CHAN YEE WING", "陳穎詩", "CHAN WING SZE", "黎紫圓", "LAI TSZ YUEN", "李祖琳", "LEE CHO LAM", "蕭穎彤", "SIU WING TUNG"]],
    ["4C", ["陳宇俊", "CHEN YU JUN", "卓庭萱", "CHEUK TING HUEN", "方峻熙", "FANG TSUN HEI", "何梓銳", "HO TSZ YUI", "黃煒城", "HUANG DANIEL", "黎焯琳", "LAI CHEUK LAM", "林靖軒", "LAM CHING HIN", "梁灝軒", "LEUNG HO HIN", "李浩邦", "LI HO BONG", "羅心柔", "LO SUM YAU MIFFY", "潘熙婷", "POON HEI TING", "韋思雁", "WAI SZE NGAN", "王愷", "WANG HOI", "黃嘉曦", "WONG KA HEI", "黃錦騫", "WONG KAM HIN"]],
    ["4D", ["李仲修", "LI HUGH CHUNG SAU", "庄文珺", "莊文珺", "ZHUANG WINNIE", "陳金雯", "CHAN KAM MAN", "陳諾熙", "CHAN NOK HEI JAYDEN", "陳新政", "CHAN SUN CHING", "陳梓媛", "CHAN TSZ WUN", "方鍵峰", "FONG KIN FUNG", "劉耀政", "LIU YAO ZHENG", "羅嘉明", "LO KA MING", "徐上禮", "TSUI SHEUNG LAI", "黃一嵐", "WONG YAT LAAM", "顏寶鎂", "YAN BAOMEI"]],
  ];

  function inferClassCode(name, existingClassCode) {
    const cc = String(existingClassCode || "").trim().toUpperCase();
    if (cc) return cc;
    const nm = String(name || "").trim();
    const nmUp = nm.toUpperCase();
    const m = nm.match(/\b([1-6][A-Za-z])\b/) || nm.match(/([1-6][A-Za-z])/);
    if (m) return m[1].toUpperCase();
    for (const [cls, names] of S4_CLASS_LOOKUP) {
      if (names.some((k) => nm.includes(k) || nmUp.includes(k))) return cls;
    }
    return "";
  }

  class CloudStatsManager {
    constructor() {
      this.sb = null;
      this.profile = null;
      this.tableReady = true;
      this.logTableReady = true;
      this.loggedSessionKey = "";
      this.activeTab = "quiz"; // "quiz" | "online" | "battle"
      this.filterSubject = "all";
      this.filterClass = "all";
    }

    getClient() {
      if (this.sb) return this.sb;
      if (!window.OnlineNet || !window.OnlineNet.hasCredentials()) return null;
      if (!window.supabase || !window.supabase.createClient) return null;
      const { url, key } = window.OnlineNet.getCredentials();
      this.sb = window.supabase.createClient(url, key);
      return this.sb;
    }

    getCurrentUserMeta() {
      if (!window.SchoolAuth || !window.SchoolAuth.isLoggedIn()) return null;
      const u = window.SchoolAuth.user;
      const email = String(u.email || "").trim().toLowerCase();
      if (!email) return null;
      const name = String(u.name || email.split("@")[0]).trim();
      const classCode = inferClassCode(name, "");
      const allowed = window.SchoolAuth.getAllowedSubjects();
      const subjectGroup = allowed.length === 1 ? allowed[0] : "all";
      const isTeacher = Boolean(u.isDemo || u.noRank || u.role === "teacher");
      return { email, displayName: name, classCode, subjectGroup, isTeacher };
    }

    getLocalMeta(email) {
      try {
        return JSON.parse(localStorage.getItem(LOCAL_META_PREFIX + email) || "{}");
      } catch (_) {
        return {};
      }
    }

    saveLocalMeta(email, obj) {
      try {
        localStorage.setItem(LOCAL_META_PREFIX + email, JSON.stringify(obj));
      } catch (_) {}
    }

    // Pull student's cloud unlock state & detect Teacher Remote Reset!
    async syncFromCloud() {
      const sb = this.getClient();
      const meta = this.getCurrentUserMeta();
      if (!sb || !meta) return null;

      try {
        const { data, error } = await sb
          .from(TABLE)
          .select("*")
          .eq("email", meta.email)
          .maybeSingle();

        if (error) {
          if (String(error.message || "").includes("does not exist") || error.code === "42P01" || error.code === "PGRST205") {
            this.tableReady = false;
          }
          return null;
        }
        this.tableReady = true;

        const localMeta = this.getLocalMeta(meta.email);
        const localResetVer = Number(localMeta.resetVersion || 1);

        if (data) {
          this.profile = data;
          const cloudResetVer = Number(data.reset_version || 1);

          if (window.QuizUnlock) {
            if (cloudResetVer > localResetVer) {
              // Teacher remotely reset this student! Immediately wipe local locks on this device!
              window.QuizUnlock.unlocked = { ...(data.unlocked_chars || {}) };
              window.QuizUnlock.progress = { ...(data.progress_chars || {}) };
              window.QuizUnlock.freePassCharId = null;
              window.QuizUnlock.saveState();
              this.saveLocalMeta(meta.email, { resetVersion: cloudResetVer });
              if (window.QuizUnlock.onStateChange) window.QuizUnlock.onStateChange();
            } else {
              // Cross-device roam merge: combine cloud + local unlocks so student keeps progress everywhere!
              const mergedUnlocked = { ...(data.unlocked_chars || {}), ...(window.QuizUnlock.unlocked || {}) };
              const mergedProgress = { ...(data.progress_chars || {}) };
              Object.keys(window.QuizUnlock.progress || {}).forEach((k) => {
                mergedProgress[k] = Math.max(mergedProgress[k] || 0, window.QuizUnlock.progress[k] || 0);
              });
              window.QuizUnlock.unlocked = mergedUnlocked;
              window.QuizUnlock.progress = mergedProgress;
              window.QuizUnlock.saveState();
              this.saveLocalMeta(meta.email, { resetVersion: cloudResetVer });
              if (window.QuizUnlock.onStateChange) window.QuizUnlock.onStateChange();

              // Push back if local had newer unlocks
              const localCount = Object.keys(mergedUnlocked).filter((k) => mergedUnlocked[k]).length;
              if (localCount > (data.unlocked_count || 0)) {
                await this.pushProfilePatch({
                  unlocked_chars: mergedUnlocked,
                  progress_chars: mergedProgress,
                  unlocked_count: localCount,
                });
              }
            }
          }
          if (this.loggedSessionKey !== meta.email) {
            this.loggedSessionKey = meta.email;
            this.logEvent("login", "登入遊戲");
          }
          return data;
        } else {
          // First time seen in cloud -> create initial row
          const initUnlocked = window.QuizUnlock ? { ...(window.QuizUnlock.unlocked || {}) } : {};
          const initProgress = window.QuizUnlock ? { ...(window.QuizUnlock.progress || {}) } : {};
          const uCount = Object.keys(initUnlocked).filter((k) => initUnlocked[k]).length;
          const row = {
            email: meta.email,
            display_name: meta.displayName,
            class_code: meta.classCode,
            subject_group: meta.subjectGroup,
            is_teacher: meta.isTeacher,
            unlocked_chars: initUnlocked,
            progress_chars: initProgress,
            unlocked_count: uCount,
            quiz_correct: 0,
            online_wins: 0,
            online_matches: 0,
            cpu_wins: 0,
            max_combo: 0,
            reset_version: 1,
            updated_at: new Date().toISOString(),
          };
          const { data: inserted } = await sb.from(TABLE).upsert(row, { onConflict: "email" }).select().maybeSingle();
          this.profile = inserted || row;
          this.saveLocalMeta(meta.email, { resetVersion: 1 });
          if (this.loggedSessionKey !== meta.email) {
            this.loggedSessionKey = meta.email;
            this.logEvent("login", "首次登入遊戲");
          }
          return this.profile;
        }
      } catch (_) {
        return null;
      }
    }

    async pushProfilePatch(patch) {
      const sb = this.getClient();
      const meta = this.getCurrentUserMeta();
      if (!sb || !meta || !this.tableReady) return;
      try {
        if (!this.profile || this.profile.email !== meta.email) {
          await this.syncFromCloud();
        }
        const cur = this.profile || {};
        const merged = {
          email: meta.email,
          display_name: meta.displayName,
          class_code: meta.classCode,
          subject_group: meta.subjectGroup,
          is_teacher: meta.isTeacher,
          unlocked_chars: patch.unlocked_chars !== undefined ? patch.unlocked_chars : (cur.unlocked_chars || {}),
          progress_chars: patch.progress_chars !== undefined ? patch.progress_chars : (cur.progress_chars || {}),
          unlocked_count: patch.unlocked_count !== undefined ? patch.unlocked_count : (cur.unlocked_count || 0),
          quiz_correct: patch.quiz_correct !== undefined ? patch.quiz_correct : (cur.quiz_correct || 0),
          online_wins: patch.online_wins !== undefined ? patch.online_wins : (cur.online_wins || 0),
          online_matches: patch.online_matches !== undefined ? patch.online_matches : (cur.online_matches || 0),
          cpu_wins: patch.cpu_wins !== undefined ? patch.cpu_wins : (cur.cpu_wins || 0),
          max_combo: patch.max_combo !== undefined ? patch.max_combo : (cur.max_combo || 0),
          reset_version: cur.reset_version || 1,
          updated_at: new Date().toISOString(),
        };
        const { data, error } = await sb.from(TABLE).upsert(merged, { onConflict: "email" }).select().maybeSingle();
        if (!error && data) this.profile = data;
      } catch (_) {}
    }

    async logEvent(eventType, detail = "") {
      const sb = this.getClient();
      const meta = this.getCurrentUserMeta();
      if (!sb || !meta || meta.isTeacher || !this.logTableReady) return;
      try {
        const { error } = await sb.from(LOG_TABLE).insert({
          hkt_time: formatHKT(),
          email: meta.email,
          display_name: meta.displayName,
          class_code: meta.classCode,
          subject_group: meta.subjectGroup,
          event_type: String(eventType || "event"),
          detail: String(detail || ""),
        });
        if (error && (String(error.message || "").includes("does not exist") || error.code === "42P01" || error.code === "PGRST205")) {
          this.logTableReady = false;
        }
      } catch (_) {}
    }

    async recordQuizCorrect(unlockedMap, progressMap) {
      const meta = this.getCurrentUserMeta();
      if (!meta || meta.isTeacher) return;
      const cur = this.profile || {};
      const prevUnlocked = cur.unlocked_count || 0;
      const uCount = Object.keys(unlockedMap || {}).filter((k) => unlockedMap[k]).length;
      const nextQuizTotal = (cur.quiz_correct || 0) + 1;
      await this.pushProfilePatch({
        unlocked_chars: { ...(unlockedMap || {}) },
        progress_chars: { ...(progressMap || {}) },
        unlocked_count: uCount,
        quiz_correct: nextQuizTotal,
      });
      if (uCount > prevUnlocked) {
        this.logEvent("unlock", `解鎖至 ${uCount} 角（累計答對 ${nextQuizTotal} 題）`);
      } else {
        this.logEvent("quiz_correct", `答對（累計 ${nextQuizTotal} 題）`);
      }
    }

    async recordMatchOutcome({ isOnline, won, maxCombo }) {
      const meta = this.getCurrentUserMeta();
      if (!meta || meta.isTeacher) return;
      const cur = this.profile || {};
      const nextCombo = Math.max(cur.max_combo || 0, Math.round(maxCombo || 0));
      if (isOnline) {
        await this.pushProfilePatch({
          online_matches: (cur.online_matches || 0) + 1,
          online_wins: (cur.online_wins || 0) + (won ? 1 : 0),
          max_combo: nextCombo,
        });
      } else if (won) {
        await this.pushProfilePatch({
          cpu_wins: (cur.cpu_wins || 0) + 1,
          max_combo: nextCombo,
        });
      } else if (nextCombo > (cur.max_combo || 0)) {
        await this.pushProfilePatch({ max_combo: nextCombo });
      }
      this.logEvent("match_end", `${isOnline ? "連機" : "電腦戰"} · ${won ? "勝" : "負"} · 最高 ${Math.round(maxCombo || 0)} 連擊`);
    }

    async fetchLeaderboard({ subject = "all", tab = "quiz", classCode = "all" } = {}) {
      const sb = this.getClient();
      if (!sb) return { error: "尚未設定 Supabase 連線" };
      let q = sb.from(TABLE).select("*").eq("is_teacher", false);
      if (subject && subject !== "all") q = q.eq("subject_group", subject);

      if (tab === "online") {
        q = q.order("online_wins", { ascending: false }).order("quiz_correct", { ascending: false });
      } else if (tab === "battle") {
        q = q.order("cpu_wins", { ascending: false }).order("max_combo", { ascending: false });
      } else {
        q = q.order("quiz_correct", { ascending: false }).order("unlocked_count", { ascending: false });
      }
      const { data, error } = await q.limit(120);
      if (error) {
        if (String(error.message || "").includes("does not exist") || error.code === "42P01" || error.code === "PGRST205") {
          return { error: "尚未在 Supabase 執行建表 SQL（請先貼上 supabase_setup.sql 按 Run！）" };
        }
        return { error: error.message || "讀取排行榜失敗" };
      }
      let rows = (data || []).map((r) => ({
        ...r,
        class_code: inferClassCode(r.display_name, r.class_code),
      }));
      if (classCode && classCode !== "all") {
        const want = String(classCode).toUpperCase();
        rows = rows.filter((r) => {
          const cc = String(r.class_code || "").trim().toUpperCase();
          if (want === "S4") return cc.startsWith("4");
          return cc === want || cc.startsWith(want);
        });
      }
      return { rows: rows.slice(0, 30) };
    }

    async fetchAllStudentsForAdmin() {
      const sb = this.getClient();
      if (!sb) return { error: "尚未設定 Supabase 連線" };
      const { data, error } = await sb
        .from(TABLE)
        .select("email, display_name, class_code, subject_group, unlocked_count, quiz_correct, online_wins, reset_version")
        .eq("is_teacher", false)
        .order("class_code", { ascending: true })
        .order("display_name", { ascending: true })
        .limit(200);
      if (error) return { error: error.message || "無法讀取學生雲端紀錄" };
      return { rows: data || [] };
    }

    async teacherRemoteReset(adminPass, scope, target = "", resetScores = false) {
      const sb = this.getClient();
      if (!sb) return { ok: false, error: "尚未設定 Supabase 連線" };
      if (scope === "class" && target === "S4") {
        let totalAffected = 0;
        for (const cls of ["4A", "4B", "4C", "4D"]) {
          const { data, error } = await sb.rpc("reset_student_characters", {
            p_admin_code: String(adminPass || "").trim(),
            p_scope: "class",
            p_target: cls,
            p_reset_scores: Boolean(resetScores),
          });
          if (error) return { ok: false, error: error.message || "遠端重設失敗" };
          if (!data || !data.ok) return data || { ok: false, error: "無回應" };
          totalAffected += Number(data.affected || 0);
        }
        return { ok: true, affected: totalAffected };
      }
      const { data, error } = await sb.rpc("reset_student_characters", {
        p_admin_code: String(adminPass || "").trim(),
        p_scope: scope,
        p_target: target,
        p_reset_scores: Boolean(resetScores),
      });
      if (error) return { ok: false, error: error.message || "遠端重設失敗" };
      return data || { ok: false, error: "無回應" };
    }
  }

  window.CloudStats = new CloudStatsManager();
})();
