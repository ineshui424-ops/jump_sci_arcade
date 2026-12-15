// Supabase Cloud Leaderboard + Cross-Device Character Unlock Sync + Teacher Remote Reset
(function () {
  const TABLE = "anime_brawl_profiles";
  const LOCAL_META_PREFIX = "anime_brawl_cloud_meta_v1_";

  class CloudStatsManager {
    constructor() {
      this.sb = null;
      this.profile = null;
      this.tableReady = true;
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
      const classMatch = name.match(/^([1-6][A-Za-z])/);
      const classCode = classMatch ? classMatch[1].toUpperCase() : "";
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

    async recordQuizCorrect(unlockedMap, progressMap) {
      const meta = this.getCurrentUserMeta();
      if (!meta || meta.isTeacher) return;
      const cur = this.profile || {};
      const uCount = Object.keys(unlockedMap || {}).filter((k) => unlockedMap[k]).length;
      await this.pushProfilePatch({
        unlocked_chars: { ...(unlockedMap || {}) },
        progress_chars: { ...(progressMap || {}) },
        unlocked_count: uCount,
        quiz_correct: (cur.quiz_correct || 0) + 1,
      });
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
    }

    async fetchLeaderboard({ subject = "all", tab = "quiz", classCode = "all" } = {}) {
      const sb = this.getClient();
      if (!sb) return { error: "尚未設定 Supabase 連線" };
      let q = sb.from(TABLE).select("*").eq("is_teacher", false);
      if (subject && subject !== "all") q = q.eq("subject_group", subject);
      if (classCode && classCode !== "all") {
        if (classCode === "S4") q = q.ilike("class_code", "4%");
        else q = q.eq("class_code", classCode);
      }

      if (tab === "online") {
        q = q.order("online_wins", { ascending: false }).order("quiz_correct", { ascending: false });
      } else if (tab === "battle") {
        q = q.order("cpu_wins", { ascending: false }).order("max_combo", { ascending: false });
      } else {
        q = q.order("quiz_correct", { ascending: false }).order("unlocked_count", { ascending: false });
      }
      const { data, error } = await q.limit(30);
      if (error) {
        if (String(error.message || "").includes("does not exist") || error.code === "42P01" || error.code === "PGRST205") {
          return { error: "尚未在 Supabase 執行建表 SQL（請先貼上 supabase_setup.sql 按 Run！）" };
        }
        return { error: error.message || "讀取排行榜失敗" };
      }
      return { rows: data || [] };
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
