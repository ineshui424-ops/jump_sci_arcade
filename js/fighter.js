// Fighter Physics, Combat State Machine & Full 15-Character Unique Skills & Cinematic Ultimates
(function () {
  const GRAVITY = 1.06;
  const STAGE_LEFT = 70;
  const STAGE_RIGHT = 1210;

  class Fighter {
    constructor(charData, playerIndex, spawnX, groundY) {
      this.char = charData;
      this.playerIndex = playerIndex;
      this.groundY = groundY;
      this.reset(spawnX, playerIndex === 0 ? 1 : -1);
    }

    reset(x, facing) {
      this.x = x;
      this.y = this.groundY;
      this.vx = 0;
      this.vy = 0;
      this.facing = facing;
      this.hp = this.char.maxHp;
      this.maxHp = this.char.maxHp;
      this.energy = 35;
      this.state = "idle";
      this.stateTimer = 0;
      this.ichigoBankaiMode = false;
      this.stateDuration = 1;
      this.poseTag = null;
      this.animTick = 0;

      this.jumpsLeft = 2;
      this.comboStep = 0;
      this.comboWindow = 0;
      this.attackHitConnected = false;
      this.guardTimer = 0;
      this.invulnTimer = 0;
      this.dashCooldown = 0;
      this.awakenedTimer = 0;
      this.awakenedForm = false;
      this.frozenTimer = 0;

      this.hitComboCount = 0;
      this.hitComboTimer = 0;
      this.currentMoveData = null;
      this.pendingUltAction = false;
      this.scriptedSteps = [];
    }

    setState(name, duration = 0, poseTag = null) {
      this.state = name;
      this.stateTimer = duration;
      this.stateDuration = Math.max(1, duration);
      this.poseTag = poseTag;
    }

    getStateProgress() {
      if (typeof this._netProgress === "number") return this._netProgress;
      if (this.stateDuration <= 1) return 0;
      return 1 - this.stateTimer / this.stateDuration;
    }

    isGrounded() {
      return this.y >= this.groundY - 0.5;
    }

    canAct() {
      return (
        this.state === "idle" ||
        this.state === "move" ||
        this.state === "jump" ||
        this.state === "guard" ||
        this.state === "charge"
      );
    }

    canCancelIntoSpecial() {
      return (
        (this.state === "attack1" || this.state === "attack2" || this.state === "attack3") &&
        this.attackHitConnected
      );
    }

    addEnergy(amount) {
      this.energy = Math.max(0, Math.min(100, this.energy + amount));
    }

    scheduleStep(delayFrames, fn) {
      this.scriptedSteps.push({ delay: delayFrames, fn });
    }

    update(input, opponent, game) {
      this.animTick++;
      if (this.invulnTimer > 0) this.invulnTimer--;
      if (this.dashCooldown > 0) this.dashCooldown--;
      if (this.awakenedTimer > 0) {
        this.awakenedTimer--;
        if (this.awakenedTimer === 0 && this.state !== "ko") {
          if (this.char.id === "ichigo") {
            // Subtle Hollow mask shatter burst without text
            window.Sound && window.Sound.sfxSlash && window.Sound.sfxSlash();
            window.Effects.spawnRing(this.x, this.y - 115, "#f5f7ff", 125, 6, 14);
            window.Effects.spawnParticles(this.x, this.y - 125, "#fffef7", 20, 11, 5.5, 0.22);
            window.Effects.spawnParticles(this.x, this.y - 125, "#ff1744", 10, 9, 4.0, 0.16);
          } else {
            window.Effects.spawnText(this.x, this.y - 205, "⚡ 爆發加成結束", "#cfd8dc", 0.85);
          }
        }
      }
      if (this.comboWindow > 0) this.comboWindow--;
      else this.comboStep = 0;

      if (this.hitComboTimer > 0) {
        this.hitComboTimer--;
        if (this.hitComboTimer <= 0) this.hitComboCount = 0;
      }

      if (this.frozenTimer > 0) {
        this.frozenTimer--;
        this.vx *= 0.8;
        this.vy *= 0.8;
        return;
      }

      if (this.state === "ko") {
        this.scriptedSteps = [];
        this.applyPhysics();
        return;
      }

      for (let i = this.scriptedSteps.length - 1; i >= 0; i--) {
        const s = this.scriptedSteps[i];
        s.delay--;
        if (s.delay <= 0) {
          this.scriptedSteps.splice(i, 1);
          s.fn();
        }
      }

      // Combo Breaker (Burst Escape at >= 50% energy)
      if ((this.state === "hitstun" || this.state === "knockdown") && input.chargePressed && this.energy >= 50) {
        this.energy -= 50;
        this.scriptedSteps = [];
        this.setState("idle", 0, null);
        this.invulnTimer = 24;
        this.vx = 0;
        this.vy = -7;
        window.Sound.sfxBurst();
        window.Effects.spawnRing(this.x, this.y - 85, "#ffd000", 190, 12, 20);
        window.Effects.spawnParticles(this.x, this.y - 85, "#ffd000", 30, 14, 7, 0.1);
        window.Effects.spawnText(this.x, this.y - 200, "爆氣脫身!!", "#ffd000", 1.2);
        game.shake = 12;
        const dx = opponent.x - this.x;
        if (Math.abs(dx) < 180 && Math.abs(opponent.y - this.y) < 140) {
          opponent.vx = Math.sign(dx || 1) * 15;
          opponent.vy = -7;
        }
        return;
      }

      if (this.stateTimer > 0) {
        this.stateTimer--;
        this.updateActiveState(opponent, game);

        if (this.canCancelIntoSpecial()) {
          if (input.ultPressed && this.energy >= 100) {
            this.startUltimate(opponent, game);
            return;
          } else if (input.skill2Pressed && this.energy >= 40) {
            this.startSkill2(opponent, game);
            return;
          } else if (input.skill1Pressed && this.energy >= 25) {
            this.startSkill1(opponent, game);
            return;
          }
        }

        if (this.stateTimer <= 0) {
          if (this.state === "knockdown") this.invulnTimer = 22;
          this.setState(this.isGrounded() ? "idle" : "jump", 0, null);
          this.currentMoveData = null;
        }
        this.applyPhysics();
        return;
      }

      if (this.isGrounded() && (this.state === "idle" || this.state === "guard" || this.state === "charge")) {
        if (Math.abs(opponent.x - this.x) > 12) {
          this.facing = opponent.x >= this.x ? 1 : -1;
        }
      }

      if (input.ultPressed && this.energy >= 100 && this.canAct()) {
        this.startUltimate(opponent, game);
        this.applyPhysics();
        return;
      }
      if (input.skill2Pressed && this.energy >= 40 && this.canAct()) {
        this.startSkill2(opponent, game);
        this.applyPhysics();
        return;
      }
      if (input.skill1Pressed && this.energy >= 25 && this.canAct()) {
        this.startSkill1(opponent, game);
        this.applyPhysics();
        return;
      }
      if (input.dashPressed && this.dashCooldown <= 0 && this.canAct()) {
        this.startDash(input);
        this.applyPhysics();
        return;
      }
      if (input.attackPressed && this.canAct()) {
        this.startNormalAttack();
        this.applyPhysics();
        return;
      }

      if (input.guard && this.isGrounded()) {
        if (this.state !== "guard") this.guardTimer = 10;
        else if (this.guardTimer > 0) this.guardTimer--;
        this.setState("guard", 0, null);
        this.vx *= 0.7;
        this.applyPhysics();
        return;
      } else {
        this.guardTimer = 0;
      }

      if (input.charge && this.isGrounded()) {
        this.setState("charge", 0, null);
        this.vx *= 0.72;
        this.addEnergy(0.95);
        if (this.animTick % 5 === 0) {
          window.Sound.sfxChargeTick();
          const isAwk = !!(this.awakenedForm || this.awakenedTimer > 0);
          const chargeCol = isAwk
            ? (this.char.awakenedColor || this.char.themeColor)
            : (this.char.auraColor || this.char.themeColor);
          window.Effects.spawnParticles(this.x + (Math.random() - 0.5) * 60, this.y - 12, chargeCol, 3, 5, 4.5, -0.38);
          if (isAwk && this.char.awakenedCore) {
            window.Effects.spawnParticles(this.x + (Math.random() - 0.5) * 52, this.y - 14, this.char.awakenedCore, 2, 4.5, 4.2, -0.34);
          }
        }
        this.applyPhysics();
        return;
      }

      if (input.jumpPressed && this.jumpsLeft > 0) {
        this.vy = -this.char.jumpPower * 1.12;
        this.jumpsLeft--;
        this.setState("jump", 0, null);
        window.Sound.sfxDash();
        window.Effects.spawnParticles(this.x, this.y, "#ffffff", 10, 6, 4.5, 0.1);
      }

      const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      if (moveDir !== 0) {
        const accel = this.isGrounded() ? this.char.speed * 1.28 : this.char.speed * 1.14;
        this.vx = moveDir * accel;
        this.facing = moveDir;
        if (this.isGrounded()) this.setState("move", 0, null);
      } else {
        this.vx *= this.isGrounded() ? 0.68 : 0.90;
        if (Math.abs(this.vx) < 0.3) this.vx = 0;
        if (this.isGrounded()) this.setState("idle", 0, null);
      }

      this.applyPhysics();
    }

    applyPhysics() {
      this.x += this.vx;
      this.y += this.vy;

      if (this.y < this.groundY) this.vy += GRAVITY;
      if (this.y >= this.groundY) {
        this.y = this.groundY;
        this.vy = 0;
        this.jumpsLeft = 2;
        if (this.state === "jump") this.setState("idle", 0, null);
      }

      if (this.x < STAGE_LEFT) {
        this.x = STAGE_LEFT;
        if (this.state === "hitstun") this.vx = Math.abs(this.vx) * 0.45;
      }
      if (this.x > STAGE_RIGHT) {
        this.x = STAGE_RIGHT;
        if (this.state === "hitstun") this.vx = -Math.abs(this.vx) * 0.45;
      }
    }

    startDash(input) {
      const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0) || this.facing;
      this.facing = dir;
      this.setState("dash", 10, null);
      this.dashCooldown = 16;
      this.invulnTimer = 8;
      this.vx = dir * 24.5;
      this.vy = this.isGrounded() ? 0 : -2.2;
      window.Sound.sfxDash();
      window.Effects.spawnParticles(this.x, this.y - 75, this.char.accentColor, 12, 7, 4.5, 0);
    }

    isSwordUser() {
      return ["ichigo", "byakuya", "aizen", "sasuke", "zoro", "shanks", "tanjiro", "zenitsu", "giyu", "shinobu"].includes(this.char.id);
    }

    startNormalAttack() {
      this.attackHitConnected = false;
      const isSword = this.isSwordUser();
      if (!this.isGrounded()) {
        this.setState("airAttack", 15, null);
        this.vx = this.facing * 8.5;
        this.currentMoveData = {
          activeStart: 12, activeEnd: 4, range: 98,
          damage: Math.round(52 * this.char.attackPower),
          knockbackX: 8.5, knockbackY: 4, hitstun: 17, heavy: false,
        };
        if (isSword) window.Sound.sfxSlash(); else window.Sound.sfxSwing();
        return;
      }

      this.comboStep = (this.comboStep % 3) + 1;
      this.comboWindow = 36;

      if (this.comboStep === 1) {
        this.setState("attack1", 11, null);
        this.vx = this.facing * 8.2;
        this.currentMoveData = {
          activeStart: 9, activeEnd: 3, range: isSword ? 132 : 94,
          damage: Math.round(44 * this.char.attackPower),
          knockbackX: 6, knockbackY: -2, hitstun: 17, heavy: false,
        };
      } else if (this.comboStep === 2) {
        this.setState("attack2", 14, null);
        this.vx = this.facing * 10.5;
        this.currentMoveData = {
          activeStart: 11, activeEnd: 4, range: isSword ? 142 : 102,
          damage: Math.round(56 * this.char.attackPower),
          knockbackX: 8, knockbackY: -3.5, hitstun: 20, heavy: false,
        };
      } else {
        this.setState("attack3", 19, null);
        this.vx = this.facing * 13.5;
        this.currentMoveData = {
          activeStart: 14, activeEnd: 5, range: isSword ? 152 : 112,
          damage: Math.round(85 * this.char.attackPower),
          knockbackX: 17, knockbackY: -10.5, hitstun: 26, heavy: true,
        };
      }
      if (isSword) window.Sound.sfxSlash(); else window.Sound.sfxSwing();
    }

    // ==================== SKILL 1 (25% Energy) — ALL 15 CHARACTERS ====================
    startSkill1(opponent, game) {
      this.energy -= 25;
      this.attackHitConnected = false;
      this.scriptedSteps = [];
      this.facing = opponent.x >= this.x ? 1 : -1;
      const id = this.char.id;
      window.Effects.spawnText(this.x, this.y - 195, this.char.moves.s1.name, this.char.accentColor, 1.0);

      // Helper for teleport-behind strike (Goku / Itachi / Byakuya / Aizen)
      const doTeleportBehindStrike = (ringCol, burstCol, damage, slash = false) => {
        this.setState("skill1", 26, id === "goku" ? "goku_it" : null);
        this.vx = 0;
        window.Sound.sfxTeleport();
        window.Effects.spawnRing(this.x, this.y - 88, ringCol, 90, 5, 12);
        this.scheduleStep(8, () => {
          window.Effects.spawnAfterimage(this, ringCol);
          if (id === "itachi") {
            window.Effects.spawnParticles(this.x, this.y - 88, "#111111", 22, 10, 8, -0.08);
          } else if (id === "byakuya") {
            window.Effects.spawnParticles(this.x, this.y - 88, "#ff80ab", 24, 9, 6, -0.05);
          }
          const targetX = Math.max(STAGE_LEFT + 20, Math.min(STAGE_RIGHT - 20, opponent.x - opponent.facing * 86));
          this.x = targetX;
          this.y = Math.min(this.groundY, opponent.y - 12);
          this.facing = opponent.x >= this.x ? 1 : -1;
          this.vx = this.facing * 12;
          if (slash) window.Sound.sfxSlash(); else window.Sound.sfxBurst();
          window.Effects.spawnRing(this.x, this.y - 88, burstCol, 110, 6, 15);
          this.currentMoveData = {
            activeStart: 18, activeEnd: 5, range: 132,
            damage, knockbackX: 15, knockbackY: -8.5, hitstun: 28, heavy: true,
          };
        });
      };

      if (id === "goku") {
        doTeleportBehindStrike("#00e5ff", "#ffd000", 118, false);
      } else if (id === "vegeta") {
        // 3-shot rapid Ki Volley!
        this.setState("skill1", 26, null);
        this.vx = -this.facing * 2;
        [0, 6, 12].forEach((d, idx) => {
          this.scheduleStep(d, () => {
            window.Sound.sfxBurst();
            window.Effects.spawnProjectile({
              owner: this, x: this.x + this.facing * 56, y: this.y - 82 + (idx - 1) * 14,
              vx: this.facing * 21, vy: 0, radius: 22, damage: 42,
              knockbackX: 8, knockbackY: -3, hitstun: 18, heavy: idx === 2,
              explodeOnHit: true, color: "#ffd600", coreColor: "#ffffff",
              style: "orb", hitsLeft: 1, hitCooldown: 0, spin: 0, life: 42,
            });
          });
        });
      } else if (id === "frieza") {
        // Ultra-fast thin Death Beam!
        this.setState("skill1", 22, null);
        this.vx = 0;
        window.Sound.sfxBeam();
        window.Effects.spawnBeam({
          owner: this, x: this.x + this.facing * 52, y: this.y - 84,
          facing: this.facing, length: 120, maxLength: 1050, height: 22,
          color: "#ff1744", damagePerTick: 48, knockbackX: 12, knockbackY: -4,
          hitCooldown: 0, life: 16, isUlt: false,
        });
      } else if (id === "naruto") {
        this.setState("skill1", 24, "naruto_seal");
        this.vx = -this.facing * 2;
        window.Sound.sfxDash();
        this.scheduleStep(7, () => {
          window.Effects.spawnParticles(this.x + this.facing * 48, this.y - 85, "#ffffff", 24, 8, 11, -0.05);
          for (let k = 0; k < 2; k++) {
            window.Effects.spawnProjectile({
              owner: this, x: this.x + this.facing * (45 + k * 65), y: this.y - 85,
              vx: this.facing * (15.5 + k * 2), vy: 0, radius: 46, damage: 60,
              knockbackX: 8, knockbackY: k === 1 ? -9 : -3, hitstun: 22, heavy: k === 1,
              color: "#ff9100", style: "clone", clonePose: k === 0 ? "attack1" : "attack3",
              hitsLeft: 1, hitCooldown: 0, life: 48,
            });
          }
        });
      } else if (id === "sasuke") {
        // Chidori Lightning Rush!
        this.setState("skill1", 24, null);
        this.invulnTimer = 10;
        window.Sound.sfxBurst();
        this.scheduleStep(5, () => {
          window.Sound.sfxSlash();
          this.vx = this.facing * 26;
          window.Effects.spawnParticles(this.x, this.y - 85, "#00e5ff", 24, 10, 5, 0);
          this.currentMoveData = {
            activeStart: 19, activeEnd: 5, range: 145,
            damage: 122, knockbackX: 15, knockbackY: -7, hitstun: 28, heavy: true,
          };
        });
      } else if (id === "itachi") {
        doTeleportBehindStrike("#ff1744", "#d50000", 116, true);
      } else if (id === "ichigo") {
        const isBankai = this.awakenedTimer > 0;
        this.setState("skill1", 26, "ichigo_iaido");
        this.vx = 0;
        this.invulnTimer = 14;
        window.Sound.sfxDash();
        this.scheduleStep(7, () => {
          window.Sound.sfxSlash();
          this.vx = this.facing * 28;
          if (isBankai) {
            window.Effects.spawnSlash(this.x + this.facing * 50, this.y - 84, this.facing, "#ff1744", 150, 18);
            window.Effects.spawnProjectile({
              owner: this, x: this.x + this.facing * 68, y: this.y - 84,
              vx: this.facing * 23, vy: 0, radius: 52, damage: 45,
              knockbackX: 11, knockbackY: -5, hitstun: 22, heavy: true,
              color: "#ff1744", coreColor: "#000000", style: "getsuga",
              hitsLeft: 1, hitCooldown: 0, life: 24,
            });
          }
          this.currentMoveData = {
            activeStart: 19, activeEnd: 6, range: 155,
            damage: 122, knockbackX: 13, knockbackY: -6.5, hitstun: 28, heavy: true,
          };
        });
      } else if (id === "byakuya") {
        doTeleportBehindStrike("#ff80ab", "#ff4081", 116, true);
      } else if (id === "aizen") {
        doTeleportBehindStrike("#aa00ff", "#e040fb", 124, true);
      } else if (id === "gojo") {
        this.setState("skill1", 26, "gojo_blue");
        this.vx = -this.facing * 2;
        window.Sound.sfxBeam();
        this.scheduleStep(6, () => {
          window.Effects.spawnProjectile({
            owner: this, x: this.x + this.facing * 82, y: this.y - 84,
            vx: this.facing * 8.2, vy: 0, radius: 48, damage: 32,
            knockbackX: 2, knockbackY: -2, hitstun: 16, heavy: false,
            color: "#00b0ff", coreColor: "#00e5ff", style: "orb", pullForce: 8.5,
            hitsLeft: 4, multiHitInterval: 9, hitCooldown: 0, spin: 0, life: 62,
          });
        });
      } else if (id === "sukuna") {
        // Triple high-speed Dismantle ("解") invisible-red air slashes!
        this.setState("skill1", 24, null);
        this.vx = -this.facing * 2;
        [0, 5, 10].forEach((d, idx) => {
          this.scheduleStep(d, () => {
            window.Sound.sfxSlash();
            window.Effects.spawnProjectile({
              owner: this, x: this.x + this.facing * 64, y: this.y - 84 + (idx - 1) * 18,
              vx: this.facing * 24, vy: 0, radius: 42, damage: 46,
              knockbackX: 9, knockbackY: -3, hitstun: 20, heavy: idx === 2,
              color: "#ff1744", coreColor: "#ffffff", style: "getsuga",
              hitsLeft: 1, hitCooldown: 0, life: 38,
            });
          });
        });
      } else if (id === "yuji") {
        // Divergent Fist ("逕庭拳"): punch + delayed cursed energy second impact!
        this.setState("skill1", 24, null);
        this.vx = this.facing * 17;
        window.Sound.sfxBurst();
        this.currentMoveData = {
          activeStart: 22, activeEnd: 6, range: 132,
          damage: 78, knockbackX: 8, knockbackY: -3, hitstun: 24, heavy: false,
        };
        this.scheduleStep(14, () => {
          if (Math.abs(opponent.x - this.x) < 210 && opponent.state !== "ko") {
            window.Sound.sfxHitHeavy();
            window.Effects.spawnRing(opponent.x, opponent.y - 86, "#00e5ff", 125, 8, 16);
            window.Effects.spawnText(opponent.x, opponent.y - 195, "二段衝擊！", "#00e5ff", 1.0);
            game.applyHit(this, opponent, {
              damage: 58, knockbackX: this.facing * 15, knockbackY: -8,
              hitstun: 26, heavy: true, color: "#00e5ff",
              hitX: opponent.x, hitY: opponent.y - 86, isUlt: false,
            });
          }
        });
      } else if (id === "deku") {
        // FINAL SEASON: BLACKWHIP (黑鞭・黑鎖) — Balanced Anti-Air & Aerial Slanted Bind & Pull!
        this.setState("skill1", 26, "deku_blackwhip");
        this.vx = 0;
        if (!this.isGrounded()) this.vy *= 0.25;
        window.Sound.sfxDash();
        const rawDx = Math.abs(opponent.x - this.x);
        const rawDy = opponent.y - this.y;
        const clampedDy = Math.max(-260, Math.min(260, rawDy));
        const reachDist = Math.min(390, Math.max(150, rawDx));
        const whipTargetX = Math.max(STAGE_LEFT + 20, Math.min(STAGE_RIGHT - 20, this.x + this.facing * reachDist));
        const whipTargetY = Math.min(this.groundY, this.y + clampedDy);
        window.Effects.spawnSummon({
          type: "deku_blackwhip", x: this.x, y: this.y,
          tx: whipTargetX, ty: whipTargetY, facing: this.facing, life: 24,
        });
        window.Effects.spawnParticles(this.x + this.facing * 26, this.y - 86, "#00ff9d", 14, 9, 4.5, 0);
        let whipHit = false;
        [6, 8, 10].forEach((step) => {
          this.scheduleStep(step, () => {
            if (whipHit || opponent.state === "ko") return;
            const dx = (opponent.x - this.x) * this.facing;
            const dy = Math.abs(opponent.y - this.y);
            if (dx >= -20 && dy <= 260 && Math.hypot(Math.max(0, dx), dy) <= 390) {
              whipHit = true;
              window.Sound.sfxSlash();
              window.Effects.spawnRing(opponent.x, opponent.y - 86, "#00ff9d", 130, 8, 16);
              window.Effects.spawnParticles(opponent.x, opponent.y - 86, "#08140f", 18, 10, 5.5, 0.08);
              const landed = game.applyHit(this, opponent, {
                damage: 90, knockbackX: -this.facing * 7, knockbackY: -5.0,
                hitstun: 28, heavy: true, color: "#00ff9d",
                hitX: opponent.x, hitY: opponent.y - 86, isUlt: false, hitType: "skill",
              });
              // Yank unguarded opponent into close combo range!
              if (landed && opponent.state !== "ko") {
                const pullX = Math.max(STAGE_LEFT + 30, Math.min(STAGE_RIGHT - 30, this.x + this.facing * 98));
                opponent.x = opponent.x + (pullX - opponent.x) * 0.68;
                opponent.y = Math.min(this.groundY, opponent.y + (this.y - opponent.y) * 0.45);
                window.Effects.spawnText(opponent.x, opponent.y - 210, "黑鞭拉近！", "#00ff9d", 0.95);
              }
            }
          });
        });
      } else if (id === "bakugo") {
        // Explosive Jet-Boost Dash & Point-Blank Blast!
        this.setState("skill1", 24, null);
        this.invulnTimer = 10;
        window.Sound.sfxExplosion();
        window.Effects.spawnRing(this.x - this.facing * 20, this.y - 72, "#ff6d00", 95, 7, 14);
        this.vx = this.facing * 25;
        this.vy = -4;
        this.currentMoveData = {
          activeStart: 22, activeEnd: 5, range: 145,
          damage: 120, knockbackX: 17, knockbackY: -9, hitstun: 28, heavy: true,
        };
      } else if (id === "todoroki") {
        // Giant Heaven-Piercing Cascading Glacier Wave erupting across stage!
        this.setState("skill1", 26, null);
        this.vx = 0;
        window.Sound.sfxBurst();
        const iceX = Math.max(STAGE_LEFT + 30, Math.min(STAGE_RIGHT - 30, opponent.x));
        window.Effects.spawnSummon({ type: "todoroki_glacier", x: this.x, y: this.groundY, facing: this.facing, life: 34 });
        window.Effects.spawnParticles(this.x + this.facing * 60, this.y - 45, "#a6f4ff", 18, 9, 5, 0);
        this.scheduleStep(6, () => {
          window.Sound.sfxExplosion();
          game.shake = 13;
          window.Effects.spawnRing(iceX, this.groundY - 40, "#80f3ff", 130, 7, 16);
          window.Effects.spawnParticles(iceX, this.groundY - 95, "#e0ffff", 22, 11, 5.5, 0.15);
          window.Effects.spawnProjectile({
            owner: this, x: iceX, y: this.groundY - 68,
            vx: 0, vy: 0, radius: 68, damage: 114,
            knockbackX: this.facing * 6, knockbackY: -13, hitstun: 34, heavy: true,
            color: "#80f3ff", style: "icewall", hitsLeft: 1, hitCooldown: 0, life: 28,
          });
        });
      } else if (id === "luffy") {
        // Gum-Gum Red Hawk (橡膠・火拳槍): blazing Busoshoku dash-punch with trailing fire ring!
        this.setState("skill1", 24, null);
        this.invulnTimer = 8;
        this.vx = this.facing * 24;
        window.Sound.sfxExplosion();
        window.Effects.spawnRing(this.x + this.facing * 24, this.y - 84, "#ff3d00", 115, 7, 14);
        window.Effects.spawnParticles(this.x + this.facing * 35, this.y - 84, "#ff6d00", 22, 12, 5.5, -0.1);
        this.currentMoveData = {
          activeStart: 22, activeEnd: 5, range: 158,
          damage: 122, knockbackX: 18, knockbackY: -8.5, hitstun: 28, heavy: true,
        };
      } else if (id === "zoro") {
        // 108 Pound Phoenix (一百零八煩惱鳳): emerald spiraling slash wave!
        this.setState("skill1", 22, null);
        this.vx = this.facing * 5;
        window.Sound.sfxSlash();
        this.scheduleStep(5, () => {
          window.Sound.sfxBurst();
          window.Effects.spawnSlash(this.x + this.facing * 55, this.y - 86, this.facing, "#00ff88", 125, 12);
          window.Effects.spawnProjectile({
            owner: this, x: this.x + this.facing * 72, y: this.y - 86,
            vx: this.facing * 21, vy: 0, radius: 52, damage: 116,
            knockbackX: 15, knockbackY: -5, hitstun: 24, heavy: true,
            color: "#00e676", coreColor: "#e8fff0", style: "getsuga",
            hitsLeft: 1, hitCooldown: 0, life: 48,
          });
        });
      } else if (id === "shanks") {
        // Conqueror's Haki Pressure Wave (霸王色・威壓波動): crimson-black lightning shockwave!
        this.setState("skill1", 24, null);
        this.vx = 0;
        window.Sound.sfxBurst();
        game.shake = 12;
        window.Effects.spawnRing(this.x + this.facing * 20, this.y - 88, "#d50000", 180, 9, 18);
        window.Effects.spawnRing(this.x + this.facing * 20, this.y - 88, "#14040a", 145, 7, 15);
        this.scheduleStep(5, () => {
          window.Sound.sfxExplosion();
          window.Effects.spawnBlackFlash(this.x + this.facing * 90, this.y - 88);
          window.Effects.spawnProjectile({
            owner: this, x: this.x + this.facing * 80, y: this.y - 86,
            vx: this.facing * 24, vy: 0, radius: 56, damage: 120,
            knockbackX: 17, knockbackY: -6, hitstun: 28, heavy: true,
            color: "#d50000", coreColor: "#14040a", style: "getsuga",
            hitsLeft: 1, hitCooldown: 0, life: 42,
          });
        });
      } else if (id === "tanjiro") {
        // Water Breathing Tenth Form: Constant Flux (水之呼吸・生生流轉) — Ukiyo-e surging water dragon slash!
        this.setState("skill1", 26, null);
        this.vx = this.facing * 22;
        window.Sound.sfxSlash();
        window.Effects.spawnRing(this.x + this.facing * 35, this.y - 86, "#00e5ff", 130, 8, 16);
        window.Effects.spawnParticles(this.x + this.facing * 45, this.y - 86, "#40e0ff", 18, 11, 5.5, 0.08);
        this.scheduleStep(5, () => {
          window.Sound.sfxSlash();
          window.Effects.spawnSlash(this.x + this.facing * 75, this.y - 88, this.facing, "#00e5ff", 170, 16);
          window.Effects.spawnProjectile({
            owner: this, x: this.x + this.facing * 70, y: this.y - 86,
            vx: this.facing * 20, vy: 0, radius: 52, damage: 112,
            knockbackX: 15, knockbackY: -6, hitstun: 26, heavy: true,
            color: "#00b0ff", coreColor: "#e0f7fa", style: "getsuga",
            hitsLeft: 2, multiHitInterval: 6, hitCooldown: 0, life: 42,
          });
        });
      } else if (id === "zenitsu") {
        // Thunder Breathing First Form: Thunderclap and Flash (雷之呼吸・霹靂一閃)!
        this.setState("skill1", 22, null);
        this.invulnTimer = 12;
        window.Sound.sfxDash();
        this.scheduleStep(5, () => {
          const startX = this.x;
          const destX = Math.max(STAGE_LEFT + 35, Math.min(STAGE_RIGHT - 35, opponent.x + this.facing * 135));
          const midX = (startX + destX) * 0.5;
          window.Effects.spawnAfterimage(this, "#ffd600");
          this.x = destX;
          this.facing = opponent.x >= this.x ? 1 : -1;
          window.Sound.sfxSlash();
          window.Sound.sfxBeam();
          game.shake = 14;
          window.Effects.spawnSlash(midX, this.y - 86, 1, "#ffd600", 240, 14);
          window.Effects.spawnRing(opponent.x, opponent.y - 86, "#00e5ff", 150, 7, 14);
          window.Effects.spawnParticles(opponent.x, opponent.y - 86, "#ffd600", 22, 14, 5, 0.06);
          if (Math.abs(opponent.x - midX) < 360 && opponent.state !== "ko") {
            game.applyHit(this, opponent, {
              damage: 118, knockbackX: -this.facing * 14, knockbackY: -6.5,
              hitstun: 28, heavy: true, color: "#ffd600",
              hitX: opponent.x, hitY: opponent.y - 86, isUlt: false, hitType: "skill",
            });
          }
        });
      } else if (id === "akaza") {
        // Destructive Death: Air Type (破壞殺・空式) — 3 rapid piercing shockwave punches!
        this.setState("skill1", 26, null);
        this.vx = 0;
        [3, 9, 15].forEach((d, i) => {
          this.scheduleStep(d, () => {
            window.Sound.sfxHitHeavy();
            window.Effects.spawnRing(this.x + this.facing * 52, this.y - 88, "#40c4ff", 78, 5, 11);
            window.Effects.spawnProjectile({
              owner: this, x: this.x + this.facing * 64, y: this.y - 90 + (i - 1) * 20,
              vx: this.facing * 23, vy: 0, radius: 34, damage: 44,
              knockbackX: 9, knockbackY: -3.5, hitstun: 18, heavy: i === 2,
              color: "#00e5ff", coreColor: "#ffffff", style: "orb",
              hitsLeft: 1, hitCooldown: 0, life: 48,
            });
          });
        });
      } else if (id === "giyu") {
        // Water Breathing Third Form: Flowing Dance (參之型・流流舞) — high-speed azure water S-step twin slashes!
        this.setState("skill1", 26, null);
        this.invulnTimer = 10;
        this.vx = this.facing * 26;
        window.Sound.sfxDash();
        [4, 11].forEach((step, idx) => {
          this.scheduleStep(step, () => {
            if (opponent.state === "ko") return;
            window.Effects.spawnAfterimage(this, "#00b0ff");
            this.vx = this.facing * (idx === 0 ? 18 : 14);
            window.Sound.sfxSlash();
            window.Effects.spawnSlash(this.x + this.facing * 58, this.y - 88, idx === 0 ? this.facing : -this.facing, "#00b0ff", 165, 15);
            window.Effects.spawnRing(this.x + this.facing * 58, this.y - 88, "#80e5ff", 115, 6, 13);
            if (Math.abs(opponent.x - this.x) < 195 && Math.abs(opponent.y - this.y) < 130) {
              game.applyHit(this, opponent, {
                damage: idx === 1 ? 62 : 58,
                knockbackX: this.facing * (idx === 1 ? 15 : 5),
                knockbackY: idx === 1 ? -7 : -3,
                hitstun: 24, heavy: idx === 1, color: "#00b0ff",
                hitX: opponent.x, hitY: opponent.y - 88, isUlt: false, hitType: "skill",
              });
            }
          });
        });
      } else if (id === "shinobu") {
        // Insect Breathing Butterfly Dance: Caprice (蝶之舞・戲弄) — agile 3-hit rapid stinger blitz + violet butterflies!
        this.setState("skill1", 26, null);
        this.invulnTimer = 12;
        this.vx = this.facing * 28;
        this.vy = -4.2;
        window.Sound.sfxDash();
        window.Effects.spawnSummon({ type: "shinobu_butterflies", x: this.x + this.facing * 90, y: this.y, facing: this.facing, life: 24 });
        [4, 8, 12].forEach((step, idx) => {
          this.scheduleStep(step, () => {
            if (opponent.state === "ko") return;
            window.Effects.spawnAfterimage(this, "#d500f9");
            this.facing = opponent.x >= this.x ? 1 : -1;
            window.Sound.sfxSlash();
            window.Effects.spawnSlash(opponent.x, opponent.y - 88, this.facing, idx === 2 ? "#00e5ff" : "#d500f9", 155, 12);
            if (Math.abs(opponent.x - this.x) < 205 && Math.abs(opponent.y - this.y) < 140) {
              game.applyHit(this, opponent, {
                damage: idx === 2 ? 44 : 36,
                knockbackX: this.facing * (idx === 2 ? 14 : 4),
                knockbackY: idx === 2 ? -6.5 : -2.5,
                hitstun: 22, heavy: idx === 2, color: "#d500f9",
                hitX: opponent.x, hitY: opponent.y - 88, isUlt: false, hitType: "skill",
              });
            }
          });
        });
      } else if (id === "hinata") {
        // 快攻跳躍 — High spring leap & aerial spike dive!
        this.setState("skill1", 28, null);
        this.vx = this.facing * 24;
        this.vy = -12.5;
        window.Sound.sfxDash();
        window.Effects.spawnSummon({ type: "hq_crow_wings", x: this.x, y: this.y, facing: this.facing, life: 22 });
        this.scheduleStep(10, () => {
          if (opponent.state === "ko") return;
          window.Sound.sfxExplosion();
          this.vx = this.facing * 28;
          this.vy = 9.5;
          game.shake = 12;
          window.Effects.spawnRing(this.x + this.facing * 42, this.y - 72, "#ff6f00", 140, 8, 14);
          window.Effects.spawnSlash(this.x + this.facing * 52, this.y - 72, this.facing, "#ffd600", 185, 16);
          if (Math.abs(opponent.x - this.x) < 195 && Math.abs(opponent.y - this.y) < 165) {
            game.applyHit(this, opponent, {
              damage: 112, knockbackX: this.facing * 18, knockbackY: -9,
              hitstun: 26, heavy: true, color: "#ff6f00",
              hitX: opponent.x, hitY: opponent.y - 88, isUlt: false, hitType: "skill",
            });
          }
        });
      } else if (id === "kageyama") {
        // 精準托球 — Pinpoint high-arc volleyball bullet toss!
        this.setState("skill1", 24, null);
        this.vx = 0;
        window.Sound.sfxChargeTick();
        this.scheduleStep(7, () => {
          window.Sound.sfxBeam();
          window.Effects.spawnProjectile({
            owner: this, x: this.x + this.facing * 46, y: this.y - 96,
            vx: this.facing * 23, vy: -1.4, radius: 26, color: "#2962ff",
            damage: 98, knockbackX: 16, knockbackY: -6.5, hitstun: 26,
            hitsLeft: 1, hitCooldown: 0, heavy: true, explodeOnHit: true,
            style: "volleyball", spin: 0, life: 44, isUlt: false,
          });
          window.Effects.spawnRing(this.x + this.facing * 46, this.y - 96, "#ff6f00", 90, 6, 12);
        });
      } else if (id === "oikawa") {
        // 精密托球・誘導 — Spinning cyan volleyball that disrupts & pulls focus!
        this.setState("skill1", 24, null);
        this.vx = 0;
        window.Sound.sfxChargeTick();
        this.scheduleStep(7, () => {
          window.Sound.sfxBeam();
          window.Effects.spawnProjectile({
            owner: this, x: this.x + this.facing * 46, y: this.y - 94,
            vx: this.facing * 21, vy: -0.6, radius: 28, color: "#00bcd4",
            damage: 94, knockbackX: -14, knockbackY: -4.5, hitstun: 28,
            hitsLeft: 1, hitCooldown: 0, heavy: true, explodeOnHit: true,
            style: "volleyball", spin: 0, life: 48, isUlt: false,
          });
          window.Effects.spawnRing(this.x + this.facing * 46, this.y - 94, "#e0f7fa", 96, 6, 12);
        });
      } else if (id === "drdoom") {
        // 等離子衝擊波 (Plasma Beam) — Straight emerald plasma blast!
        this.setState("skill1", 28, null);
        this.vx = 0;
        window.Sound.sfxBurst();
        this.scheduleStep(8, () => {
          window.Sound.sfxBeam();
          game.shake = 11;
          window.Effects.spawnBeam({
            owner: this, x: this.x + this.facing * 50, y: this.y - 92,
            facing: this.facing, length: 90, maxLength: 880, height: 52,
            color: "#00e676", damagePerTick: 32, knockbackX: 16, knockbackY: -5,
            hitCooldown: 0, life: 20, isUlt: false,
          });
        });
      } else if (id === "ironman") {
        // 掌心脈衝炮 (Repulsor) — Double rapid blue-white palm repulsor blasts!
        this.setState("skill1", 24, null);
        this.vx = -this.facing * 2;
        [5, 11].forEach((st) => {
          this.scheduleStep(st, () => {
            window.Sound.sfxBeam();
            window.Effects.spawnProjectile({
              owner: this, x: this.x + this.facing * 50, y: this.y - 94,
              vx: this.facing * 26, vy: 0, radius: 22, color: "#00e5ff",
              damage: 56, knockbackX: 10, knockbackY: -3, hitstun: 20,
              hitsLeft: 1, hitCooldown: 0, heavy: false, explodeOnHit: true,
              kind: "ki", life: 36, isUlt: false,
            });
          });
        });
      } else if (id === "spiderman") {
        // 蛛絲拉近・飛踢 (Web Pull + Kick) — Fires web yank to pull foe close, then kicks!
        this.setState("skill1", 28, null);
        window.Sound.sfxDash();
        window.Effects.spawnSummon({ type: "spiderman_web", x: this.x + this.facing * 120, y: this.y - 90, facing: this.facing, life: 18 });
        this.scheduleStep(6, () => {
          if (opponent.state === "ko") return;
          window.Effects.spawnProjectile({
            owner: this, x: this.x + this.facing * 42, y: this.y - 92,
            vx: this.facing * 30, vy: 0, radius: 26, color: "#e53935",
            damage: 62, knockbackX: -18, knockbackY: -4, hitstun: 26,
            hitsLeft: 1, hitCooldown: 0, heavy: false,
            kind: "ki", life: 28, isUlt: false,
          });
        });
        this.scheduleStep(13, () => {
          if (opponent.state === "ko") return;
          this.vx = this.facing * 24;
          window.Sound.sfxSlash();
          window.Effects.spawnSlash(this.x + this.facing * 55, this.y - 86, this.facing, "#1e88e5", 165, 14);
          if (Math.abs(opponent.x - this.x) < 195 && Math.abs(opponent.y - this.y) < 145) {
            game.applyHit(this, opponent, {
              damage: 58, knockbackX: this.facing * 14, knockbackY: -7,
              hitstun: 22, heavy: true, color: "#e53935",
              hitX: opponent.x, hitY: opponent.y - 86, isUlt: false, hitType: "skill",
            });
          }
        });
      } else if (id === "doma") {
        // 血鬼術・寒烈之白姬 — Fan sweep launching twin sharp frost needles!
        this.setState("skill1", 26, null);
        this.vx = 0;
        window.Sound.sfxSlash();
        window.Effects.spawnSummon({ type: "doma_ice_lotus", x: this.x + this.facing * 68, y: this.y - 92, facing: this.facing, life: 22 });
        [6, 12].forEach((st) => {
          this.scheduleStep(st, () => {
            window.Sound.sfxBeam();
            window.Effects.spawnProjectile({
              owner: this, x: this.x + this.facing * 52, y: this.y - 92,
              vx: this.facing * 24, vy: 0, radius: 26, color: "#80deea",
              damage: 58, knockbackX: 14, knockbackY: -5, hitstun: 22,
              hitsLeft: 1, hitCooldown: 0, heavy: false, explodeOnHit: true,
              kind: "ki", life: 40, isUlt: false,
            });
          });
        });
      }
    }

    // ==================== SKILL 2 (40% Energy) — ALL 15 CHARACTERS ====================
    startSkill2(opponent, game) {
      this.energy -= 40;
      this.attackHitConnected = false;
      this.scriptedSteps = [];
      this.facing = opponent.x >= this.x ? 1 : -1;
      const id = this.char.id;
      window.Effects.spawnText(this.x, this.y - 200, this.char.moves.s2.name + "！", this.char.themeColor, 1.15);

      if (id === "goku") {
        this.setState("skill2", 46, "kame_charge");
        this.vx = 0;
        window.Sound.sfxBurst();
        this.scheduleStep(16, () => {
          this.poseTag = "kame_fire";
          window.Sound.sfxBeam();
          game.shake = 14;
          window.Effects.spawnBeam({
            owner: this, x: this.x + this.facing * 56, y: this.y - 80,
            facing: this.facing, length: 75, maxLength: 960, height: 78,
            color: "#00e5ff", damagePerTick: 34, knockbackX: 11, knockbackY: -4,
            hitCooldown: 0, life: 28, isUlt: false,
          });
        });
      } else if (id === "vegeta") {
        // Purple Galick Gun Beam!
        this.setState("skill2", 44, "kame_charge");
        this.vx = 0;
        window.Sound.sfxBurst();
        this.scheduleStep(14, () => {
          this.poseTag = "kame_fire";
          window.Sound.sfxBeam();
          game.shake = 15;
          window.Effects.spawnBeam({
            owner: this, x: this.x + this.facing * 56, y: this.y - 80,
            facing: this.facing, length: 75, maxLength: 980, height: 82,
            color: "#d500f9", damagePerTick: 36, knockbackX: 12, knockbackY: -4.5,
            hitCooldown: 0, life: 28, isUlt: false,
          });
        });
      } else if (id === "frieza") {
        // Homing Death Saucer Disk!
        this.setState("skill2", 26, null);
        this.vx = -this.facing * 3;
        window.Sound.sfxSlash();
        window.Effects.spawnProjectile({
          owner: this, x: this.x + this.facing * 64, y: this.y - 96,
          vx: this.facing * 12, vy: -3, radius: 38, damage: 148,
          knockbackX: 15, knockbackY: -7, hitstun: 28, heavy: true,
          explodeOnHit: true, homing: 1.15, maxSpeed: 16,
          color: "#d500f9", style: "saucer", hitsLeft: 1, hitCooldown: 0, life: 78,
        });
      } else if (id === "naruto") {
        this.setState("skill2", 34, "naruto_rasengan");
        this.vx = 0;
        window.Sound.sfxChargeTick();
        this.scheduleStep(8, () => {
          window.Sound.sfxBurst();
          this.vx = this.facing * 20;
          this.currentMoveData = {
            activeStart: 25, activeEnd: 5, range: 132,
            damage: 158, knockbackX: 19, knockbackY: -10, hitstun: 32, heavy: true,
          };
        });
      } else if (id === "sasuke") {
        // Fire Style: Great Fireball Jutsu!
        this.setState("skill2", 28, null);
        this.vx = -this.facing * 4;
        window.Sound.sfxExplosion();
        window.Effects.spawnProjectile({
          owner: this, x: this.x + this.facing * 72, y: this.y - 86,
          vx: this.facing * 15, vy: 0, radius: 64, damage: 56,
          knockbackX: 14, knockbackY: -6, hitstun: 28, heavy: true,
          explodeOnHit: true, color: "#ff5722", coreColor: "#ffe066",
          style: "orb", hitsLeft: 3, multiHitInterval: 7, hitCooldown: 0, spin: 0, life: 60,
        });
      } else if (id === "itachi") {
        // Amaterasu: lingering black-crimson flame pillar directly on enemy!
        this.setState("skill2", 28, null);
        this.vx = 0;
        window.Sound.sfxExplosion();
        const tx = opponent.x;
        window.Effects.spawnProjectile({
          owner: this, x: tx, y: this.groundY - 90,
          vx: 0, vy: 0, radius: 52, damage: 44,
          knockbackX: 2, knockbackY: -2, hitstun: 22, heavy: true,
          color: "#d50000", coreColor: "#09090d", style: "pillar",
          hitsLeft: 4, multiHitInterval: 8, hitCooldown: 0, life: 42,
        });
      } else if (id === "ichigo") {
        const isBankai = this.awakenedTimer > 0 || this.ichigoBankaiMode;
        this.setState("skill2", 32, "ichigo_getsuga");
        this.vx = 0;
        window.Sound.sfxChargeTick();
        if (isBankai) {
          window.Effects.spawnText(this.x, this.y - 235, "黑月牙天衝！", "#ff1744", 1.28);
        }
        this.scheduleStep(11, () => {
          window.Sound.sfxSlash();
          window.Sound.sfxBeam();
          this.vx = -this.facing * 3.5;
          game.shake = isBankai ? 16 : 11;
          window.Effects.spawnSlash(this.x + this.facing * 55, this.y - 84, this.facing, isBankai ? "#ff1744" : "#00e5ff", isBankai ? 165 : 135, 16);
          window.Effects.spawnProjectile({
            owner: this, x: this.x + this.facing * 76, y: this.y - 84,
            vx: this.facing * (isBankai ? 23 : 20), vy: 0, radius: isBankai ? 92 : 76, damage: isBankai ? 172 : 154,
            knockbackX: isBankai ? 20 : 16, knockbackY: -8, hitstun: 30, heavy: true,
            color: isBankai ? "#ff1744" : "#00b0ff",
            coreColor: isBankai ? "#000000" : "#ffffff",
            style: "getsuga",
            hitsLeft: 1, hitCooldown: 0, life: 58,
          });
        });
      } else if (id === "byakuya") {
        // Senbonzakura 3-wave Pink Sakura Blade Barrage!
        this.setState("skill2", 30, null);
        this.vx = -this.facing * 2;
        [0, 7, 14].forEach((d) => {
          this.scheduleStep(d, () => {
            window.Sound.sfxSlash();
            window.Effects.spawnProjectile({
              owner: this, x: this.x + this.facing * 68, y: this.y - 86,
              vx: this.facing * 17, vy: 0, radius: 52, damage: 55,
              knockbackX: 10, knockbackY: -4, hitstun: 22, heavy: true,
              color: "#ff80ab", style: "sakura", hitsLeft: 1, hitCooldown: 0, spin: 0, life: 52,
            });
          });
        });
      } else if (id === "aizen") {
        // Hado #90: Kurohitsugi (Dark Purple Gravity Coffin crushing opponent!)
        this.setState("skill2", 32, null);
        this.vx = 0;
        window.Sound.sfxBeam();
        const tx = opponent.x;
        this.scheduleStep(8, () => {
          window.Sound.sfxExplosion();
          game.shake = 14;
          window.Effects.spawnProjectile({
            owner: this, x: tx, y: this.groundY - 96,
            vx: 0, vy: 0, radius: 74, damage: 56,
            knockbackX: 4, knockbackY: -4, hitstun: 26, heavy: true,
            explodeOnHit: true, color: "#aa00ff", style: "coffin",
            hitsLeft: 3, multiHitInterval: 8, hitCooldown: 0, life: 34,
          });
        });
      } else if (id === "gojo") {
        this.setState("skill2", 30, "gojo_red");
        this.vx = 0;
        window.Sound.sfxChargeTick();
        this.scheduleStep(10, () => {
          window.Sound.sfxBeam();
          this.vx = -this.facing * 5.5;
          game.shake = 10;
          window.Effects.spawnProjectile({
            owner: this, x: this.x + this.facing * 72, y: this.y - 86,
            vx: this.facing * 22, vy: 0, radius: 46, damage: 155,
            knockbackX: 21, knockbackY: -8.5, hitstun: 30, heavy: true,
            explodeOnHit: true, color: "#ff1744", coreColor: "#ff8a80",
            style: "orb", hitsLeft: 1, hitCooldown: 0, spin: 0, life: 52,
          });
        });
      } else if (id === "sukuna") {
        // Furnace ("竈・開") Blazing Fire Arrow!
        this.setState("skill2", 34, null);
        this.vx = 0;
        window.Sound.sfxChargeTick();
        this.scheduleStep(11, () => {
          window.Sound.sfxExplosion();
          window.Sound.sfxBeam();
          game.shake = 15;
          window.Effects.spawnProjectile({
            owner: this, x: this.x + this.facing * 74, y: this.y - 86,
            vx: this.facing * 23, vy: 0, radius: 52, damage: 165,
            knockbackX: 22, knockbackY: -10, hitstun: 34, heavy: true,
            explodeOnHit: true, color: "#ff3d00", coreColor: "#fff176",
            style: "orb", hitsLeft: 1, hitCooldown: 0, spin: 0, life: 52,
          });
        });
      } else if (id === "yuji") {
        // Black Flash ("黑閃") Rush Punch with spatial tear & inverted flash!
        this.setState("skill2", 30, null);
        this.vx = 0;
        window.Sound.sfxBurst();
        this.scheduleStep(7, () => {
          this.vx = this.facing * 24;
          window.Sound.sfxExplosion();
          window.Effects.spawnBlackFlash(this.x + this.facing * 50, this.y - 86);
          game.camZoomBoost = 0.16;
          this.currentMoveData = {
            activeStart: 22, activeEnd: 5, range: 140,
            damage: 168, knockbackX: 22, knockbackY: -11, hitstun: 34, heavy: true,
          };
        });
      } else if (id === "deku") {
        // FINAL SEASON: FA JIN PSEUDO 100% (發勁・擬似 100%) — Magenta Kinetic Burst & Supersonic Rocket Pierce!
        this.setState("skill2", 32, "deku_fajin");
        this.vx = 0;
        this.invulnTimer = 16;
        window.Sound.sfxChargeTick();
        window.Effects.spawnRing(this.x, this.y - 86, "#ff2a85", 135, 9, 15);
        window.Effects.spawnRing(this.x, this.y - 86, "#00ff9d", 95, 6, 13);
        window.Effects.spawnParticles(this.x, this.y - 84, "#ff2a85", 18, 10, 5, -0.05);
        this.scheduleStep(8, () => {
          window.Sound.sfxBurst();
          window.Sound.sfxExplosion();
          window.Effects.spawnAfterimage(this, "#ff2a85");
          this.vx = this.facing * 32;
          this.vy = -3.5;
          game.shake = 16;
          window.Effects.spawnRing(this.x, this.y - 84, "#ff2a85", 175, 10, 18);
          window.Effects.spawnSlash(this.x + this.facing * 60, this.y - 86, this.facing, "#ff2a85", 175, 14);
          this.currentMoveData = {
            activeStart: 24, activeEnd: 5, range: 160,
            damage: 164, knockbackX: 23, knockbackY: -10.5, hitstun: 34, heavy: true,
          };
        });
        this.scheduleStep(13, () => {
          window.Effects.spawnAfterimage(this, "#00ff9d");
        });
      } else if (id === "bakugo") {
        // AP Shot Concentrated Piercing Blast!
        this.setState("skill2", 26, null);
        this.vx = -this.facing * 7;
        window.Sound.sfxExplosion();
        window.Sound.sfxBeam();
        game.shake = 13;
        window.Effects.spawnBeam({
          owner: this, x: this.x + this.facing * 56, y: this.y - 84,
          facing: this.facing, length: 90, maxLength: 780, height: 52,
          color: "#ff6d00", damagePerTick: 42, knockbackX: 15, knockbackY: -5,
          hitCooldown: 0, life: 20, isUlt: false,
        });
      } else if (id === "todoroki") {
        // Hellflame Roaring Sea of Fire Wave!
        this.setState("skill2", 32, null);
        this.vx = -this.facing * 3;
        window.Sound.sfxExplosion();
        game.shake = 14;
        window.Effects.spawnSummon({ type: "todoroki_inferno", x: this.x, y: this.groundY, facing: this.facing, life: 34 });
        window.Effects.spawnParticles(this.x + this.facing * 65, this.y - 82, "#ff9100", 26, 14, 6, -0.1);
        window.Effects.spawnBeam({
          owner: this, x: this.x + this.facing * 52, y: this.y - 82,
          facing: this.facing, length: 95, maxLength: 820, height: 108,
          color: "#ff5722", damagePerTick: 36, knockbackX: 14, knockbackY: -6,
          hitCooldown: 0, life: 28, isUlt: false,
        });
      } else if (id === "luffy") {
        // Gear 4 Kong Gun (四檔・猿王槍): compressed Haki shock-cannon blast!
        this.setState("skill2", 30, null);
        this.vx = -this.facing * 6;
        window.Sound.sfxBurst();
        this.scheduleStep(7, () => {
          this.vx = this.facing * 20;
          window.Sound.sfxExplosion();
          game.shake = 18;
          game.camZoomBoost = 0.15;
          window.Effects.spawnRing(this.x + this.facing * 60, this.y - 86, "#ff1744", 190, 10, 18);
          window.Effects.spawnRing(this.x + this.facing * 60, this.y - 86, "#ffd600", 140, 7, 14);
          window.Effects.spawnBeam({
            owner: this, x: this.x + this.facing * 50, y: this.y - 86,
            facing: this.facing, length: 120, maxLength: 560, height: 112,
            color: "#ff1744", damagePerTick: 48, knockbackX: 24, knockbackY: -10,
            hitCooldown: 0, life: 20, isUlt: false,
          });
        });
      } else if (id === "zoro") {
        // Purgatory Onigiri (三刀流・煉獄鬼斬): lightning flash-step through enemy with X emerald-black slash!
        this.setState("skill2", 30, null);
        this.invulnTimer = 14;
        window.Sound.sfxDash();
        this.scheduleStep(6, () => {
          const destX = Math.max(STAGE_LEFT + 40, Math.min(STAGE_RIGHT - 40, opponent.x + this.facing * 120));
          const midX = (this.x + destX) * 0.5;
          this.x = destX;
          this.facing = opponent.x >= this.x ? 1 : -1;
          window.Sound.sfxSlash();
          window.Sound.sfxHitHeavy();
          game.shake = 16;
          game.camZoomBoost = 0.16;
          window.Effects.spawnSlash(midX, this.y - 86, 1, "#00ff88", 230, 18);
          window.Effects.spawnSlash(midX, this.y - 86, -1, "#aa00ff", 210, 16);
          window.Effects.spawnRing(opponent.x, opponent.y - 86, "#00ff88", 165, 8, 16);
          if (Math.abs(opponent.x - midX) < 320 && opponent.state !== "ko") {
            game.applyHit(this, opponent, {
              damage: 164, knockbackX: this.facing * -18, knockbackY: -9.5,
              hitstun: 34, heavy: true, color: "#00ff88",
              hitX: opponent.x, hitY: opponent.y - 86, isUlt: false,
            });
          }
        });
      } else if (id === "shanks") {
        // Gryphon Crimson Flash Slash (格里芬・赤炎瞬斬): instant Haki dash + crimson flame crescent!
        this.setState("skill2", 28, null);
        this.invulnTimer = 12;
        window.Sound.sfxDash();
        this.scheduleStep(5, () => {
          this.vx = this.facing * 26;
          window.Sound.sfxSlash();
          window.Sound.sfxExplosion();
          game.shake = 16;
          window.Effects.spawnSlash(this.x + this.facing * 90, this.y - 88, this.facing, "#ff1744", 210, 16);
          window.Effects.spawnBlackFlash(this.x + this.facing * 110, this.y - 88);
          window.Effects.spawnBeam({
            owner: this, x: this.x + this.facing * 52, y: this.y - 86,
            facing: this.facing, length: 130, maxLength: 740, height: 84,
            color: "#d50000", damagePerTick: 45, knockbackX: 20, knockbackY: -8,
            hitCooldown: 0, life: 20, isUlt: false,
          });
        });
      } else if (id === "tanjiro") {
        // Hinokami Kagura: Waltz Flash (火之神神樂・圓舞一閃) — crimson blazing arc slash!
        this.setState("skill2", 30, null);
        this.invulnTimer = 12;
        window.Sound.sfxDash();
        this.scheduleStep(6, () => {
          this.x = Math.max(STAGE_LEFT + 35, Math.min(STAGE_RIGHT - 35, opponent.x - this.facing * 95));
          this.facing = opponent.x >= this.x ? 1 : -1;
          window.Sound.sfxSlash();
          window.Sound.sfxExplosion();
          game.shake = 18;
          game.camZoomBoost = 0.16;
          window.Effects.spawnRing(opponent.x, opponent.y - 88, "#ff5722", 190, 10, 18);
          window.Effects.spawnSlash(opponent.x, opponent.y - 88, this.facing, "#ff3d00", 230, 18);
          window.Effects.spawnSlash(opponent.x, opponent.y - 88, -this.facing, "#ffd600", 190, 15);
          window.Effects.spawnParticles(opponent.x, opponent.y - 88, "#ff6d00", 28, 15, 6, -0.08);
          if (Math.abs(opponent.x - this.x) < 260 && opponent.state !== "ko") {
            game.applyHit(this, opponent, {
              damage: 162, knockbackX: this.facing * 18, knockbackY: -10,
              hitstun: 34, heavy: true, color: "#ff5722",
              hitX: opponent.x, hitY: opponent.y - 88, isUlt: false, hitType: "skill",
            });
          }
        });
      } else if (id === "zenitsu") {
        // Thunderclap and Flash: Sixfold (霹靂一閃・六連) — 6 zigzag lightning strikes!
        this.setState("skill2", 38, null);
        this.invulnTimer = 34;
        [-1, 1, -1, 1, -1, 1].forEach((side, idx) => {
          this.scheduleStep(idx * 5, () => {
            if (opponent.state === "ko") return;
            window.Effects.spawnAfterimage(this, "#ffd600");
            this.x = Math.max(STAGE_LEFT + 30, Math.min(STAGE_RIGHT - 30, opponent.x + side * 110));
            this.facing = -side;
            window.Sound.sfxSlash();
            game.shake = idx === 5 ? 18 : 8;
            window.Effects.spawnSlash(opponent.x, opponent.y - 90, this.facing, idx % 2 === 0 ? "#ffd600" : "#00e5ff", 195, 13);
            if (idx === 5) window.Effects.spawnRing(opponent.x, opponent.y - 90, "#ffd600", 190, 9, 16);
            game.applyHit(this, opponent, {
              damage: idx === 5 ? 52 : 24,
              knockbackX: idx === 5 ? this.facing * 18 : this.facing * 3,
              knockbackY: idx === 5 ? -10 : -3,
              hitstun: 26, heavy: idx === 5, color: "#ffd600",
              hitX: opponent.x, hitY: opponent.y - 90, isUlt: false, hitType: "skill",
            });
          });
        });
      } else if (id === "akaza") {
        // Destructive Death: Disorder (破壞殺・亂式) — teleport close + barrage of cyan shockwave fists!
        this.setState("skill2", 34, null);
        this.invulnTimer = 14;
        window.Sound.sfxDash();
        this.x = Math.max(STAGE_LEFT + 35, Math.min(STAGE_RIGHT - 35, opponent.x - this.facing * 105));
        this.facing = opponent.x >= this.x ? 1 : -1;
        [4, 10, 16, 22].forEach((d, idx) => {
          this.scheduleStep(d, () => {
            if (opponent.state === "ko") return;
            window.Sound.sfxHitHeavy();
            if (idx === 3) window.Sound.sfxExplosion();
            game.shake = idx === 3 ? 18 : 9;
            window.Effects.spawnRing(opponent.x, opponent.y - 88, idx === 3 ? "#ff4081" : "#00e5ff", idx === 3 ? 185 : 115, 8, 14);
            window.Effects.spawnParticles(opponent.x, opponent.y - 88, "#80f3ff", 16, 13, 5, 0.05);
            if (Math.abs(opponent.x - this.x) < 250) {
              game.applyHit(this, opponent, {
                damage: idx === 3 ? 68 : 34,
                knockbackX: idx === 3 ? this.facing * 22 : this.facing * 4,
                knockbackY: idx === 3 ? -11 : -2,
                hitstun: 26, heavy: idx === 3, color: "#40c4ff",
                hitX: opponent.x, hitY: opponent.y - 88, isUlt: false, hitType: "skill",
              });
            }
          });
        });
      } else if (id === "giyu") {
        // Water Breathing Eleventh Form: Dead Calm (拾壹之型・凪) — calm water mirror invuln + wide omni-directional water counter slashes!
        this.setState("skill2", 32, null);
        this.vx = 0;
        this.invulnTimer = 26;
        window.Sound.sfxGuard(true);
        window.Effects.spawnRing(this.x, this.y - 12, "#00e5ff", 240, 8, 18);
        window.Effects.spawnText(this.x, this.y - 210, "拾壹之型・凪", "#80e5ff", 1.15);
        [8, 15].forEach((step, idx) => {
          this.scheduleStep(step, () => {
            if (opponent.state === "ko") return;
            window.Sound.sfxSlash();
            if (idx === 1) window.Sound.sfxExplosion();
            game.shake = idx === 1 ? 16 : 9;
            window.Effects.spawnSlash(this.x, this.y - 88, idx === 0 ? 1 : -1, "#80e5ff", 250, 16);
            window.Effects.spawnRing(this.x, this.y - 86, "#0288d1", 250, 9, 16);
            if (Math.abs(opponent.x - this.x) <= 265 && Math.abs(opponent.y - this.y) < 160) {
              const outDir = opponent.x >= this.x ? 1 : -1;
              game.applyHit(this, opponent, {
                damage: idx === 1 ? 86 : 78,
                knockbackX: outDir * (idx === 1 ? 21 : 6),
                knockbackY: idx === 1 ? -10 : -3,
                hitstun: 30, heavy: true, color: "#00e5ff",
                hitX: opponent.x, hitY: opponent.y - 88, isUlt: false, hitType: "skill",
              });
            }
          });
        });
      } else if (id === "shinobu") {
        // Insect Breathing Dance of the Bee Sting: True Flutter (蜂牙之舞・真靡) — lightning linear pierce + wisteria venom burst!
        this.setState("skill2", 30, null);
        this.vx = 0;
        this.invulnTimer = 14;
        window.Sound.sfxChargeTick();
        window.Effects.spawnRing(this.x, this.y - 86, "#d500f9", 110, 7, 13);
        this.scheduleStep(6, () => {
          window.Sound.sfxDash();
          window.Sound.sfxSlash();
          window.Effects.spawnAfterimage(this, "#00e5ff");
          this.vx = this.facing * 34;
          game.shake = 15;
          window.Effects.spawnSlash(this.x + this.facing * 80, this.y - 88, this.facing, "#00e5ff", 215, 16);
          window.Effects.spawnSummon({ type: "shinobu_butterflies", x: opponent.x, y: opponent.y, facing: this.facing, life: 28 });
          this.currentMoveData = {
            activeStart: 22, activeEnd: 5, range: 175,
            damage: 162, knockbackX: 22, knockbackY: -9.5, hitstun: 32, heavy: true,
          };
        });
      } else if (id === "hinata") {
        // 怪人快攻 — Instant flash step right in front of opponent + lightning-fast spike!
        this.setState("skill2", 30, null);
        this.invulnTimer = 14;
        window.Sound.sfxDash();
        window.Effects.spawnAfterimage(this, "#ff6f00");
        this.scheduleStep(6, () => {
          if (opponent.state === "ko") return;
          this.x = Math.max(STAGE_LEFT + 35, Math.min(STAGE_RIGHT - 35, opponent.x - this.facing * 72));
          this.facing = opponent.x >= this.x ? 1 : -1;
          window.Sound.sfxExplosion();
          game.shake = 16;
          window.Effects.spawnSummon({ type: "hq_crow_wings", x: this.x, y: this.y, facing: this.facing, life: 24 });
          window.Effects.spawnSlash(opponent.x, opponent.y - 88, this.facing, "#ff6f00", 230, 18);
          window.Effects.spawnRing(opponent.x, opponent.y - 88, "#ffd600", 160, 8, 15);
          if (Math.abs(opponent.x - this.x) < 185 && Math.abs(opponent.y - this.y) < 155) {
            game.applyHit(this, opponent, {
              damage: 162, knockbackX: this.facing * 24, knockbackY: -10,
              hitstun: 32, heavy: true, color: "#ff6f00",
              hitX: opponent.x, hitY: opponent.y - 88, isUlt: false, hitType: "skill",
            });
          }
        });
      } else if (id === "kageyama") {
        // 發球炮彈 — High-powered jump serve cannon blasting across the court!
        this.setState("skill2", 38, null);
        this.vy = -8.5;
        this.vx = 0;
        window.Sound.sfxBurst();
        this.scheduleStep(12, () => {
          window.Sound.sfxBeam();
          window.Sound.sfxExplosion();
          game.shake = 16;
          window.Effects.spawnSummon({ type: "hq_serve_cannon", x: this.x, y: this.y, facing: this.facing, color: "#2962ff", life: 26 });
          window.Effects.spawnBeam({
            owner: this, x: this.x + this.facing * 52, y: this.y - 92,
            facing: this.facing, length: 90, maxLength: 980, height: 68,
            color: "#2962ff", damagePerTick: 32, knockbackX: 20, knockbackY: -7,
            hitCooldown: 0, life: 24, isUlt: false,
          });
        });
      } else if (id === "oikawa") {
        // 殺人跳發球 — Long-range killer jump serve with huge knockback!
        this.setState("skill2", 40, null);
        this.vy = -9.5;
        this.vx = 0;
        window.Sound.sfxBurst();
        this.scheduleStep(13, () => {
          window.Sound.sfxBeam();
          window.Sound.sfxExplosion();
          game.shake = 18;
          window.Effects.spawnSummon({ type: "hq_serve_cannon", x: this.x, y: this.y, facing: this.facing, color: "#00bcd4", life: 28 });
          window.Effects.spawnBeam({
            owner: this, x: this.x + this.facing * 54, y: this.y - 94,
            facing: this.facing, length: 100, maxLength: 1020, height: 74,
            color: "#00e5ff", damagePerTick: 35, knockbackX: 24, knockbackY: -8,
            hitCooldown: 0, life: 24, isUlt: false,
          });
        });
      } else if (id === "drdoom") {
        // 奧術力場・雷罰 — Brief invuln mystic forcefield burst + arcane emerald shockwave!
        this.setState("skill2", 36, null);
        this.vx = 0;
        this.invulnTimer = 24;
        window.Sound.sfxBurst();
        window.Effects.spawnSummon({ type: "doom_magic_circle", x: this.x, y: this.y - 88, facing: this.facing, life: 32 });
        [6, 14].forEach((st, idx) => {
          this.scheduleStep(st, () => {
            if (opponent.state === "ko") return;
            window.Sound.sfxExplosion();
            game.shake = idx === 1 ? 18 : 11;
            window.Effects.spawnRing(this.x, this.y - 88, idx === 1 ? "#ffd600" : "#00e676", 250 + idx * 45, 10, 16);
            if (Math.abs(opponent.x - this.x) < 280 && Math.abs(opponent.y - this.y) < 175) {
              const outDir = opponent.x >= this.x ? 1 : -1;
              game.applyHit(this, opponent, {
                damage: idx === 1 ? 86 : 74, knockbackX: outDir * (idx === 1 ? 24 : 8), knockbackY: idx === 1 ? -11 : -4,
                hitstun: 30, heavy: true, color: "#00e676",
                hitX: opponent.x, hitY: opponent.y - 88, isUlt: false, hitType: "skill",
              });
            }
          });
        });
      } else if (id === "ironman") {
        // 追蹤導彈齊射 — Boost up & fire 3 homing explosive micro-missiles!
        this.setState("skill2", 38, null);
        this.vy = -8.5;
        this.vx = -this.facing * 4;
        window.Sound.sfxBurst();
        [6, 12, 18].forEach((st, idx) => {
          this.scheduleStep(st, () => {
            window.Sound.sfxExplosion();
            window.Effects.spawnProjectile({
              owner: this, x: this.x + this.facing * 35, y: this.y - 125 + idx * 14,
              vx: this.facing * 18, vy: -3.5 + idx * 2.0, radius: 22, color: "#ffd600",
              damage: 58, knockbackX: 12, knockbackY: -6, hitstun: 22,
              homing: 0.9, maxSpeed: 22, hitsLeft: 1, hitCooldown: 0, heavy: true, explodeOnHit: true,
              kind: "ki", life: 60, isUlt: false,
            });
          });
        });
      } else if (id === "spiderman") {
        // 擺盪瞬閃連擊 — High-speed web-swing ambush multi-kick!
        this.setState("skill2", 32, null);
        this.invulnTimer = 14;
        window.Sound.sfxDash();
        [5, 11, 17].forEach((st, idx) => {
          this.scheduleStep(st, () => {
            if (opponent.state === "ko") return;
            window.Effects.spawnAfterimage(this, idx % 2 === 0 ? "#e53935" : "#1e88e5");
            this.x = Math.max(STAGE_LEFT + 35, Math.min(STAGE_RIGHT - 35, opponent.x + (idx % 2 === 0 ? -82 : 82)));
            this.facing = opponent.x >= this.x ? 1 : -1;
            window.Sound.sfxSlash();
            window.Effects.spawnSlash(opponent.x, opponent.y - 88, this.facing, idx === 2 ? "#ffd600" : "#e53935", 180, 14);
            if (Math.abs(opponent.x - this.x) < 175 && Math.abs(opponent.y - this.y) < 155) {
              game.applyHit(this, opponent, {
                damage: idx === 2 ? 72 : 48, knockbackX: this.facing * (idx === 2 ? 18 : 4), knockbackY: idx === 2 ? -9 : -3,
                hitstun: 24, heavy: idx === 2, color: "#1e88e5",
                hitX: opponent.x, hitY: opponent.y - 88, isUlt: false, hitType: "skill",
              });
            }
          });
        });
      } else if (id === "doma") {
        // 血鬼術・散蓮華 — Flash step forward erupting blooming ice lotus blossoms!
        this.setState("skill2", 34, null);
        this.invulnTimer = 14;
        window.Sound.sfxDash();
        window.Effects.spawnAfterimage(this, "#80deea");
        this.scheduleStep(8, () => {
          if (opponent.state === "ko") return;
          this.x = Math.max(STAGE_LEFT + 40, Math.min(STAGE_RIGHT - 40, opponent.x - this.facing * 88));
          this.facing = opponent.x >= this.x ? 1 : -1;
          window.Sound.sfxExplosion();
          game.shake = 16;
          window.Effects.spawnSummon({ type: "doma_ice_lotus", x: opponent.x, y: opponent.y - 90, facing: this.facing, life: 34 });
          window.Effects.spawnRing(opponent.x, opponent.y - 90, "#f48fb1", 210, 9, 16);
          if (Math.abs(opponent.x - this.x) < 220 && Math.abs(opponent.y - this.y) < 165) {
            game.applyHit(this, opponent, {
              damage: 162, knockbackX: this.facing * 20, knockbackY: -10,
              hitstun: 32, heavy: true, color: "#80deea",
              hitX: opponent.x, hitY: opponent.y - 90, isUlt: false, hitType: "skill",
            });
          }
        });
      }
    }

    // ==================== ULTIMATE (100% Energy) — ALL 15 CHARACTERS ====================
    startUltimate(opponent, game) {
      this.energy = 0;
      this.attackHitConnected = false;
      this.scriptedSteps = [];
      this.setState("ult", 64, null);
      this.invulnTimer = 58;
      this.awakenedForm = true;
      this.awakenedTimer = 660;
      this.facing = opponent.x >= this.x ? 1 : -1;
      this.vx = 0;
      this.vy = 0;
      this.pendingUltAction = true;

      window.Sound.sfxUltCutin();
      window.Effects.triggerCutin(this);
      window.Effects.spawnText(this.x, this.y - 215, "⚡ 覺醒變身！10秒攻+20%", this.char.awakenedColor || "#ffd600", 1.15);
      game.ultFreezeTimer = 60;
      game.shake = 16;
    }

    executeUltimatePayload(opponent, game) {
      this.pendingUltAction = false;
      const id = this.char.id;
      this.facing = opponent.x >= this.x ? 1 : -1;
      this.scriptedSteps = [];
      game.shake = 22;
      game.camZoomBoost = 0.22;

      if (id === "goku") {
        this.setState("ult", 58, "kame_charge");
        window.Sound.sfxBurst();
        window.Effects.spawnRing(this.x, this.y - 85, "#00e5ff", 220, 10, 20);
        this.scheduleStep(18, () => {
          this.poseTag = "kame_fire";
          window.Sound.sfxBeam(); window.Sound.sfxExplosion();
          game.shake = 28; window.Effects.impactFlash = 5;
          window.Effects.spawnBeam({
            owner: this, x: this.x + this.facing * 58, y: this.y - 80,
            facing: this.facing, length: 100, maxLength: 1220, height: 158,
            color: "#00e5ff", damagePerTick: 64, knockbackX: 22, knockbackY: -9.5,
            hitCooldown: 0, life: 38, isUlt: true,
          });
        });
      } else if (id === "vegeta") {
        // FINAL FLASH Colossal Golden Beam!
        this.setState("ult", 58, "kame_charge");
        window.Sound.sfxBurst();
        window.Effects.spawnRing(this.x, this.y - 85, "#00e5ff", 220, 10, 20);
        this.scheduleStep(16, () => {
          this.poseTag = "kame_fire";
          window.Sound.sfxBeam(); window.Sound.sfxExplosion();
          game.shake = 30; window.Effects.impactFlash = 6;
          window.Effects.spawnBeam({
            owner: this, x: this.x + this.facing * 58, y: this.y - 82,
            facing: this.facing, length: 110, maxLength: 1240, height: 165,
            color: "#ffd600", damagePerTick: 66, knockbackX: 24, knockbackY: -10,
            hitCooldown: 0, life: 38, isUlt: true,
          });
        });
      } else if (id === "frieza") {
        // Golden Frieza Planet-Buster Death Ball!
        this.setState("ult", 52, null);
        this.vy = -12;
        window.Sound.sfxBurst();
        this.scheduleStep(18, () => {
          window.Sound.sfxExplosion(); window.Sound.sfxBeam();
          game.shake = 28; window.Effects.impactFlash = 5;
          const dx = opponent.x - this.x;
          const dy = (opponent.y - 85) - (this.y - 135);
          const dist = Math.hypot(dx, dy) || 1;
          window.Effects.spawnProjectile({
            owner: this, x: this.x + this.facing * 65, y: this.y - 135,
            vx: (dx / dist) * 14, vy: (dy / dist) * 14, radius: 112, damage: 72,
            knockbackX: 22, knockbackY: -11, hitstun: 40, heavy: true, explodeOnHit: true,
            color: "#ff3d00", coreColor: "#ffd600", style: "orb",
            hitsLeft: 5, multiHitInterval: 6, hitCooldown: 0, spin: 0, life: 88, isUlt: true,
          });
        });
      } else if (id === "naruto") {
        // KURAMA GIANT GOLDEN NINE-TAILS AVATAR + RASENSHURIKEN!
        this.setState("ult", 48, "naruto_shuriken");
        this.vy = -13.5; this.vx = -this.facing * 3;
        window.Sound.sfxBurst();
        window.Effects.spawnSummon({ type: "kurama", x: this.x, y: this.groundY, facing: this.facing, life: 68 });
        window.Effects.spawnRing(this.x, this.y - 90, "#ff6d00", 190, 9, 18);
        this.scheduleStep(20, () => {
          window.Sound.sfxBeam(); window.Sound.sfxExplosion(); game.shake = 20;
          const dx = opponent.x - this.x;
          const dy = (opponent.y - 85) - (this.y - 135);
          const dist = Math.hypot(dx, dy) || 1;
          window.Effects.spawnProjectile({
            owner: this, x: this.x + this.facing * 75, y: this.y - 135,
            vx: (dx / dist) * 20, vy: (dy / dist) * 20, radius: 92, damage: 72,
            knockbackX: 16, knockbackY: -9.5, hitstun: 36, heavy: true, explodeOnHit: true,
            color: "#00e5ff", style: "shuriken", hitsLeft: 5, multiHitInterval: 6,
            hitCooldown: 0, spin: 0, life: 75, isUlt: true,
          });
        });
      } else if (id === "sasuke") {
        // PURPLE SUSANOO TITAN + SKY-DIVING ELECTRIC KIRIN LIGHTNING DRAGON!
        this.setState("ult", 56, null);
        window.Sound.sfxBeam();
        const tx = opponent.x;
        window.Effects.spawnSummon({ type: "susanoo_sasuke", x: this.x, y: this.groundY, facing: this.facing, life: 66 });
        window.Effects.spawnSummon({ type: "kirin_dragon", x: tx, y: this.groundY - 40, facing: this.facing, life: 54 });
        window.Effects.spawnText(tx, this.groundY - 290, "⚡ 須佐能乎・麒麟降臨 ⚡", "#00e5ff", 1.35);
        this.scheduleStep(16, () => {
          window.Sound.sfxExplosion(); window.Sound.sfxBeam();
          game.shake = 34; game.camZoomBoost = 0.25; window.Effects.impactFlash = 6;
          window.Effects.spawnCrater(tx, this.groundY, 195);
          window.Effects.spawnRing(tx, this.groundY - 30, "#00e5ff", 300, 14, 24);
          window.Effects.spawnProjectile({
            owner: this, x: tx, y: this.groundY - 120,
            vx: 0, vy: 0, radius: 118, damage: 88,
            knockbackX: this.facing * 18, knockbackY: -14, hitstun: 44, heavy: true,
            explodeOnHit: true, color: "#00e5ff", coreColor: "#ffffff", style: "pillar",
            hitsLeft: 4, multiHitInterval: 6, hitCooldown: 0, life: 36, isUlt: true,
          });
        });
      } else if (id === "itachi") {
        // TSUKUYOMI CRIMSON MOON + TOWERING ORANGE SUSANOO SWINGING FLAMING TOTSUKA BLADE!
        this.setState("ult", 64, null);
        game.domainOverlay = { timer: 110, type: "tsukuyomi" };
        opponent.frozenTimer = 54;
        window.Sound.sfxBeam();
        window.Effects.spawnSummon({ type: "susanoo_itachi", x: this.x, y: this.groundY, facing: this.facing, life: 74 });
        window.Effects.spawnText(opponent.x, opponent.y - 220, "月讀 → 須佐能乎・十拳劍！", "#ff6d00", 1.3);
        this.scheduleStep(28, () => {
          window.Sound.sfxExplosion(); window.Sound.sfxSlash();
          game.shake = 34; game.camZoomBoost = 0.26; window.Effects.impactFlash = 6;
          window.Effects.spawnCrater(opponent.x, this.groundY, 200);
          window.Effects.spawnExplosionBlast(opponent.x, opponent.y - 95, "#ff5500", 210);
          window.Effects.spawnSlash(opponent.x, opponent.y - 95, this.facing, "#ff6d00", 230, 26);
          game.applyHit(this, opponent, {
            damage: 340, knockbackX: this.facing * 26, knockbackY: -13,
            hitstun: 46, heavy: true, color: "#ff3d00",
            hitX: opponent.x, hitY: opponent.y - 95, isUlt: true,
          });
        });
      } else if (id === "ichigo") {
        this.ichigoBankaiMode = true;
        this.setState("ult", 56, "ichigo_omnislash");
        this.invulnTimer = 54;
        [-1, 1, -1, 1, -1].forEach((side, idx) => {
          this.scheduleStep(idx * 7, () => {
            if (opponent.state === "ko") return;
            window.Effects.spawnAfterimage(this, "#ff1744");
            this.x = Math.max(STAGE_LEFT + 30, Math.min(STAGE_RIGHT - 30, opponent.x + side * 95));
            this.y = Math.min(this.groundY, opponent.y - (idx % 2) * 35);
            this.facing = -side;
            window.Sound.sfxSlash();
            window.Effects.spawnSlash(opponent.x, opponent.y - 95, this.facing, "#ff1744", 165, 18);
            game.applyHit(this, opponent, {
              damage: 48, knockbackX: this.facing * 4, knockbackY: -4,
              hitstun: 26, heavy: false, color: "#ff1744",
              hitX: opponent.x, hitY: opponent.y - 95, isUlt: true,
            });
          });
        });
        this.scheduleStep(38, () => {
          this.poseTag = "ichigo_getsuga";
          window.Sound.sfxExplosion(); window.Sound.sfxSlash();
          game.shake = 28; window.Effects.impactFlash = 5;
          window.Effects.spawnProjectile({
            owner: this, x: this.x + this.facing * 75, y: this.y - 86,
            vx: this.facing * 22, vy: 0, radius: 118, damage: 95,
            knockbackX: 25, knockbackY: -12, hitstun: 40, heavy: true, explodeOnHit: true,
            color: "#ff1744", coreColor: "#000000", style: "getsuga",
            hitsLeft: 2, multiHitInterval: 5, hitCooldown: 0, life: 60, isUlt: true,
          });
        });
      } else if (id === "byakuya") {
        // BANKAI: 12 GIANT KATANA PILLARS RISING & SHATTERING INTO SENBONZAKURA KAGEYOSHI STORM!
        this.setState("ult", 58, null);
        window.Sound.sfxSlash();
        window.Effects.spawnSummon({ type: "senbonzakura_pillars", x: this.x, y: this.groundY, facing: this.facing, life: 64 });
        [14, 22, 30, 38, 46].forEach((d, i) => {
          this.scheduleStep(d, () => {
            window.Sound.sfxSlash();
            game.shake = 12;
            window.Effects.spawnProjectile({
              owner: this, x: this.x + this.facing * 70, y: this.y - 88 + (i % 3 - 1) * 36,
              vx: this.facing * 20, vy: 0, radius: 86, damage: 64,
              knockbackX: 14, knockbackY: -6, hitstun: 30, heavy: i === 4,
              explodeOnHit: i === 4, color: "#ff80ab", style: "sakura",
              hitsLeft: 2, multiHitInterval: 6, hitCooldown: 0, spin: 0, life: 64, isUlt: true,
            });
          });
        });
      } else if (id === "aizen") {
        // Full-Chant Hado 90: Colossal Kurohitsugi Coffin Detonation!
        this.setState("ult", 60, null);
        const tx = opponent.x;
        opponent.frozenTimer = 38;
        window.Sound.sfxBeam();
        window.Effects.spawnText(tx, this.groundY - 255, "完全詠唱・黑棺！", "#d500f9", 1.3);
        this.scheduleStep(16, () => {
          window.Sound.sfxExplosion(); game.shake = 30; window.Effects.impactFlash = 6;
          window.Effects.spawnProjectile({
            owner: this, x: tx, y: this.groundY - 115,
            vx: 0, vy: 0, radius: 122, damage: 88,
            knockbackX: this.facing * 18, knockbackY: -12, hitstun: 42, heavy: true,
            explodeOnHit: true, color: "#aa00ff", style: "coffin",
            hitsLeft: 4, multiHitInterval: 7, hitCooldown: 0, life: 46, isUlt: true,
          });
        });
      } else if (id === "gojo") {
        this.setState("ult", 64, "gojo_domain");
        this.invulnTimer = 50;
        game.domainOverlay = { timer: 115, type: "void" };
        opponent.frozenTimer = 58;
        window.Sound.sfxBeam();
        window.Effects.spawnSummon({ type: "hollow_fusion", x: this.x, y: this.y, facing: this.facing, life: 36 });
        window.Effects.spawnText(opponent.x, opponent.y - 210, "無量空處・行動不能！", "#00e5ff", 1.25);
        this.scheduleStep(34, () => {
          window.Sound.sfxExplosion(); window.Sound.sfxBeam();
          game.shake = 26; window.Effects.impactFlash = 5;
          window.Effects.spawnRing(this.x + this.facing * 85, this.y - 86, "#d500f9", 240, 12, 22);
          window.Effects.spawnProjectile({
            owner: this, x: this.x + this.facing * 78, y: this.y - 86,
            vx: this.facing * 16.5, vy: 0, radius: 100, damage: 86,
            knockbackX: 25, knockbackY: -11, hitstun: 42, heavy: true, explodeOnHit: true,
            color: "#aa00ff", coreColor: "#ea80fc", style: "orb",
            hitsLeft: 4, multiHitInterval: 6, hitCooldown: 0, spin: 0, life: 85, isUlt: true,
          });
        });
      } else if (id === "sukuna") {
        // Domain Expansion: Malevolent Shrine ("伏魔御廚子") — 8 Omni-Slashes!
        this.setState("ult", 62, null);
        this.invulnTimer = 56;
        game.domainOverlay = { timer: 110, type: "shrine" };
        window.Sound.sfxBeam();
        window.Effects.spawnText(opponent.x, opponent.y - 220, "領域展開・伏魔御廚子！！", "#ff1744", 1.3);
        for (let k = 0; k < 8; k++) {
          this.scheduleStep(8 + k * 6, () => {
            if (opponent.state === "ko") return;
            window.Sound.sfxSlash();
            if (k === 7) { window.Sound.sfxExplosion(); window.Effects.impactFlash = 5; }
            game.shake = k === 7 ? 28 : 12;
            window.Effects.spawnSlash(opponent.x, opponent.y - 90, k % 2 === 0 ? 1 : -1, "#ff1744", 190, 16);
            game.applyHit(this, opponent, {
              damage: k === 7 ? 100 : 38,
              knockbackX: k === 7 ? this.facing * 24 : 0,
              knockbackY: k === 7 ? -13 : -2,
              hitstun: 30, heavy: k === 7, color: "#ff1744",
              hitX: opponent.x, hitY: opponent.y - 90, isUlt: true,
            });
          });
        }
      } else if (id === "yuji") {
        // 3-Stage Consecutive BLACK FLASH ("極限連環黑閃")!
        this.setState("ult", 52, null);
        this.invulnTimer = 48;
        [0, 14, 28].forEach((d, idx) => {
          this.scheduleStep(d, () => {
            if (opponent.state === "ko") return;
            window.Effects.spawnAfterimage(this, "#ff1744");
            this.x = Math.max(STAGE_LEFT + 30, Math.min(STAGE_RIGHT - 30, opponent.x - this.facing * 88));
            this.y = opponent.y;
            this.facing = opponent.x >= this.x ? 1 : -1;
            window.Sound.sfxExplosion();
            game.shake = 22 + idx * 5;
            game.camZoomBoost = 0.22;
            window.Effects.spawnBlackFlash(opponent.x, opponent.y - 88);
            window.Effects.spawnCrater(opponent.x, this.groundY, 130);
            window.Effects.spawnText(opponent.x, opponent.y - 205, `黑閃 ×${idx + 1}!!`, "#ff1744", 1.25);
            game.applyHit(this, opponent, {
              damage: idx === 2 ? 155 : 96,
              knockbackX: idx === 2 ? this.facing * 28 : this.facing * 6,
              knockbackY: idx === 2 ? -14 : -4,
              hitstun: 36, heavy: true, color: "#ff1744",
              hitX: opponent.x, hitY: opponent.y - 88, isUlt: true,
            });
          });
        });
      } else if (id === "deku") {
        // FINAL SEASON: GEARSHIFT OVERDRIVE 120% (變速・超頻 120% — 五連底特律爆裂拳 DETROIT SMASH QUINTUPLE!)
        this.setState("ult", 64, "deku_smash_windup");
        this.invulnTimer = 58;
        game.domainOverlay = { type: "gearshift", timer: 64 };
        window.Sound.sfxBurst();
        window.Effects.spawnSummon({
          type: "deku_blackwhip", x: this.x, y: this.y,
          tx: opponent.x, ty: opponent.y, facing: this.facing, life: 22,
        });
        window.Effects.spawnSummon({
          type: "deku_gearshift_overdrive", x: opponent.x, y: opponent.y, facing: this.facing, life: 56,
        });

        const gears = [
          { step: 8,  side: -92, dmg: 58,  col: "#00e5ff", label: "變速・一檔 LOW!",      kbX: 4,  kbY: -3,  heavy: false },
          { step: 15, side: 92,  dmg: 60,  col: "#00ff9d", label: "變速・二檔 SECOND!",   kbX: 4,  kbY: -4,  heavy: false },
          { step: 22, side: -86, dmg: 64,  col: "#ff2a85", label: "變速・三檔＋發勁!",    kbX: 5,  kbY: -5,  heavy: true  },
          { step: 29, side: 86,  dmg: 68,  col: "#18ffff", label: "超頻 TOP GEAR!!",      kbX: 6,  kbY: -8,  heavy: true  },
          { step: 38, side: -95, dmg: 178, col: "#ff2a85", label: "120% 底特律爆裂拳！！", kbX: 32, kbY: -16, heavy: true  },
        ];

        gears.forEach((g, idx) => {
          this.scheduleStep(g.step, () => {
            if (opponent.state === "ko") return;
            window.Effects.spawnAfterimage(this, g.col);
            this.x = Math.max(STAGE_LEFT + 30, Math.min(STAGE_RIGHT - 30, opponent.x + g.side));
            this.y = opponent.y;
            this.facing = opponent.x >= this.x ? 1 : -1;
            this.poseTag = idx === 4 ? "deku_smash_punch" : "deku_smash_windup";
            this.vx = idx === 4 ? this.facing * 24 : 0;

            if (idx === 4) {
              window.Sound.sfxExplosion();
              window.Sound.sfxKO();
              game.shake = 38;
              game.camZoomBoost = 0.28;
              window.Effects.impactFlash = 8;
              window.Effects.spawnExplosionBlast(opponent.x, opponent.y - 90, "#00e5ff", 240);
              window.Effects.spawnRing(opponent.x, opponent.y - 90, "#ff2a85", 340, 14, 24);
              window.Effects.spawnRing(opponent.x, opponent.y - 90, "#00ff9d", 260, 10, 20);
              window.Effects.spawnCrater(opponent.x, this.groundY, 205);
            } else {
              window.Sound.sfxTeleport();
              window.Sound.sfxHitHeavy();
              game.shake = 14 + idx * 3;
              game.camZoomBoost = 0.16 + idx * 0.02;
              window.Effects.spawnRing(opponent.x, opponent.y - 88, g.col, 140 + idx * 24, 8, 15);
            }

            window.Effects.spawnText(opponent.x, opponent.y - 215, g.label, g.col, idx === 4 ? 1.32 : 1.05);
            game.applyHit(this, opponent, {
              damage: g.dmg,
              knockbackX: this.facing * g.kbX,
              knockbackY: g.kbY,
              hitstun: idx === 4 ? 48 : 30,
              heavy: g.heavy,
              color: g.col,
              hitX: opponent.x,
              hitY: opponent.y - 88,
              isUlt: true,
              hitType: "ult",
            });
          });
        });
      } else if (id === "bakugo") {
        // HOWITZER IMPACT: Aerial Fiery Cyclone Tornado -> Divebomb Nuclear Fireball & Shockwave Dome!
        this.setState("ult", 54, null);
        this.invulnTimer = 48;
        const targetX = Math.max(STAGE_LEFT + 40, Math.min(STAGE_RIGHT - 40, opponent.x));
        this.vy = -17;
        this.vx = this.facing * 15;
        window.Sound.sfxBurst();
        window.Effects.spawnSummon({ type: "bakugo_howitzer", x: targetX, y: this.groundY, facing: this.facing, life: 56 });
        window.Effects.spawnRing(this.x, this.y - 80, "#ff9100", 190, 10, 18);
        window.Effects.spawnParticles(this.x, this.y - 85, "#ffd600", 24, 13, 6, 0);
        this.scheduleStep(20, () => {
          this.x = Math.max(STAGE_LEFT + 30, Math.min(STAGE_RIGHT - 30, targetX - this.facing * 52));
          this.y = this.groundY;
          this.vx = 0; this.vy = 0;
          window.Sound.sfxExplosion(); window.Sound.sfxKO();
          game.shake = 38; game.camZoomBoost = 0.28; window.Effects.impactFlash = 7;
          window.Effects.spawnExplosionBlast(targetX, this.groundY - 95, "#ff6d00", 260);
          window.Effects.spawnRing(targetX, this.groundY - 85, "#ffffff", 360, 14, 24);
          window.Effects.spawnRing(targetX, this.groundY - 85, "#ffd600", 290, 11, 20);
          window.Effects.spawnParticles(targetX, this.groundY - 95, "#ff9100", 34, 18, 7, 0.22);
          window.Effects.spawnCrater(targetX, this.groundY, 215);
          game.applyHit(this, opponent, {
            damage: 345, knockbackX: this.facing * 32, knockbackY: -16,
            hitstun: 48, heavy: true, color: "#ff6d00",
            hitX: opponent.x, hitY: opponent.y - 85, isUlt: true,
          });
        });
      } else if (id === "todoroki") {
        // Flashfreeze Heatwave: Massive Glacier Cathedral -> Blue-White & Crimson Flame Vortex -> Superheated Steam Dome!
        this.setState("ult", 58, null);
        const tx = opponent.x;
        opponent.frozenTimer = 34;
        window.Sound.sfxBurst();
        game.shake = 16;
        window.Effects.spawnSummon({ type: "todoroki_flashfreeze", x: tx, y: this.groundY, facing: this.facing, life: 58 });
        window.Effects.spawnRing(tx, this.groundY - 70, "#80f3ff", 190, 9, 20);
        window.Effects.spawnParticles(tx, this.groundY - 100, "#e0ffff", 30, 12, 6, 0.1);
        window.Effects.spawnProjectile({
          owner: this, x: tx, y: this.groundY - 78,
          vx: 0, vy: 0, radius: 98, damage: 105,
          knockbackX: 0, knockbackY: -2, hitstun: 36, heavy: true,
          color: "#80f3ff", style: "icewall", hitsLeft: 1, hitCooldown: 0, life: 26, isUlt: true,
        });
        this.scheduleStep(25, () => {
          window.Sound.sfxExplosion(); window.Sound.sfxBeam();
          game.shake = 36; game.camZoomBoost = 0.26; window.Effects.impactFlash = 7;
          window.Effects.spawnExplosionBlast(tx, this.groundY - 95, "#ff5722", 240);
          window.Effects.spawnRing(tx, this.groundY - 90, "#ffffff", 340, 14, 24);
          window.Effects.spawnRing(tx, this.groundY - 90, "#40e0ff", 280, 10, 22);
          window.Effects.spawnParticles(tx, this.groundY - 95, "#ffffff", 32, 16, 7, -0.05);
          window.Effects.spawnCrater(tx, this.groundY, 190);
          game.applyHit(this, opponent, {
            damage: 240, knockbackX: this.facing * 26, knockbackY: -14,
            hitstun: 46, heavy: true, color: "#ff5722",
            hitX: tx, hitY: this.groundY - 90, isUlt: true,
          });
        });
      } else if (id === "luffy") {
        // GEAR 5 BAJRANG GUN (五檔・橡膠猿神槍): Colossal Haki-Lightning Sky Fist Crushing the Arena!
        this.setState("ult", 76, null);
        const tx = Math.max(STAGE_LEFT + 70, Math.min(STAGE_RIGHT - 70, opponent.x));
        window.Sound.sfxBurst();
        game.camZoomBoost = 0.18;
        window.Effects.spawnSummon({ type: "luffy_bajrang", x: tx, y: this.groundY, facing: this.facing, life: 74 });
        this.scheduleStep(34, () => {
          window.Sound.sfxExplosion();
          window.Sound.sfxBeam();
          game.shake = 42;
          game.camZoomBoost = 0.28;
          window.Effects.impactFlash = 9;
          window.Effects.spawnExplosionBlast(tx, this.groundY - 85, "#ff1744", 270);
          window.Effects.spawnBlackFlash(tx, this.groundY - 120);
          window.Effects.spawnRing(tx, this.groundY - 60, "#ffffff", 380, 15, 26);
          window.Effects.spawnRing(tx, this.groundY - 60, "#ff1744", 310, 12, 22);
          window.Effects.spawnCrater(tx, this.groundY, 220);
          game.applyHit(this, opponent, {
            damage: 355, knockbackX: this.facing * 28, knockbackY: -17,
            hitstun: 52, heavy: true, color: "#ff1744",
            hitX: tx, hitY: this.groundY - 90, isUlt: true,
          });
        });
      } else if (id === "zoro") {
        // KING OF HELL: 103 MERCIES DRAGON DAMNATION (閻王三刀龍・一百三情飛龍侍極)!
        this.setState("ult", 74, null);
        const tx = opponent.x;
        window.Sound.sfxSlash();
        window.Effects.spawnSummon({ type: "zoro_enma", x: tx, y: this.groundY, facing: this.facing, life: 70 });
        [10, 22, 34].forEach((step, idx) => {
          this.scheduleStep(step, () => {
            window.Sound.sfxSlash();
            game.shake = 16 + idx * 5;
            window.Effects.spawnSlash(opponent.x, opponent.y - 90, idx % 2 === 0 ? 1 : -1, idx === 2 ? "#aa00ff" : "#00ff88", 290, 20);
            game.applyHit(this, opponent, {
              damage: 58, knockbackX: this.facing * 4, knockbackY: -4,
              hitstun: 30, heavy: true, color: "#00ff88",
              hitX: opponent.x, hitY: opponent.y - 90, isUlt: true,
            });
          });
        });
        this.scheduleStep(48, () => {
          this.x = Math.max(STAGE_LEFT + 40, Math.min(STAGE_RIGHT - 40, opponent.x + this.facing * 150));
          window.Sound.sfxExplosion();
          game.shake = 38;
          game.camZoomBoost = 0.26;
          window.Effects.impactFlash = 8;
          window.Effects.spawnBlackFlash(opponent.x, opponent.y - 95);
          window.Effects.spawnRing(opponent.x, opponent.y - 95, "#00ff88", 340, 14, 24);
          game.applyHit(this, opponent, {
            damage: 180, knockbackX: this.facing * 26, knockbackY: -15,
            hitstun: 48, heavy: true, color: "#00ff88",
            hitX: opponent.x, hitY: opponent.y - 95, isUlt: true,
          });
        });
      } else if (id === "shanks") {
        // DIVINE DEPARTURE (霸王色極意・神避 KAMUSARI): Full-Screen Crimson-Black Conqueror's Haki Sky-Split Annihilation!
        this.setState("ult", 72, null);
        this.invulnTimer = 58;
        game.domainOverlay = { type: "haki_sky", timer: 62 };
        window.Sound.sfxBurst();
        window.Effects.spawnText(this.x, this.y - 225, "霸王色極意・神避！！", "#ff1744", 1.32);
        window.Effects.spawnSummon({ type: "shanks_kamusari", x: this.x, y: this.groundY, facing: this.facing, life: 68 });
        this.scheduleStep(16, () => {
          window.Sound.sfxSlash();
          window.Sound.sfxExplosion();
          window.Sound.sfxBeam();
          game.shake = 44;
          game.camZoomBoost = 0.28;
          window.Effects.impactFlash = 10;
          window.Effects.spawnBlackFlash(opponent.x, opponent.y - 95);
          window.Effects.spawnSlash(opponent.x, opponent.y - 95, this.facing, "#ff1744", 360, 26);
          window.Effects.spawnRing(opponent.x, opponent.y - 95, "#ff1744", 390, 16, 26);
          window.Effects.spawnBeam({
            owner: this, x: this.x + this.facing * 40, y: this.y - 92,
            facing: this.facing, length: 240, maxLength: 1180, height: 170,
            color: "#d50000", damagePerTick: 78, knockbackX: 28, knockbackY: -15,
            hitCooldown: 0, life: 30, isUlt: true,
          });
        });
      } else if (id === "tanjiro") {
        // HINOKAMI KAGURA: DRAGON SUN HALO HEAD DANCE (火之神神樂・日暈之龍頭舞)!
        this.setState("ult", 70, null);
        this.invulnTimer = 58;
        window.Sound.sfxBurst();
        window.Effects.spawnSummon({ type: "tanjiro_sun_dragon", x: this.x, y: this.groundY, facing: this.facing, life: 68 });
        [12, 24, 36].forEach((step, idx) => {
          this.scheduleStep(step, () => {
            if (opponent.state === "ko") return;
            window.Effects.spawnAfterimage(this, "#ff3d00");
            this.x = Math.max(STAGE_LEFT + 35, Math.min(STAGE_RIGHT - 35, opponent.x + (idx % 2 === 0 ? -100 : 100)));
            this.facing = opponent.x >= this.x ? 1 : -1;
            window.Sound.sfxSlash();
            if (idx === 2) { window.Sound.sfxExplosion(); window.Effects.impactFlash = 8; }
            game.shake = 18 + idx * 9;
            game.camZoomBoost = 0.24;
            window.Effects.spawnSlash(opponent.x, opponent.y - 92, this.facing, idx === 2 ? "#ffd600" : "#ff3d00", 290, 20);
            window.Effects.spawnRing(opponent.x, opponent.y - 90, "#ff5722", 240 + idx * 55, 11, 20);
            game.applyHit(this, opponent, {
              damage: idx === 2 ? 175 : 88,
              knockbackX: idx === 2 ? this.facing * 26 : this.facing * 5,
              knockbackY: idx === 2 ? -15 : -4,
              hitstun: 44, heavy: true, color: "#ff3d00",
              hitX: opponent.x, hitY: opponent.y - 92, isUlt: true, hitType: "ult",
            });
          });
        });
      } else if (id === "zenitsu") {
        // THUNDER BREATHING SEVENTH FORM: FLAMING THUNDER GOD (柒之型・火雷神)!
        this.setState("ult", 66, null);
        this.invulnTimer = 58;
        window.Sound.sfxBurst();
        window.Effects.spawnSummon({ type: "zenitsu_flaming_thunder", x: this.x, y: this.groundY, facing: this.facing, life: 64 });
        this.scheduleStep(18, () => {
          const destX = Math.max(STAGE_LEFT + 40, Math.min(STAGE_RIGHT - 40, opponent.x + this.facing * 180));
          window.Effects.spawnAfterimage(this, "#ffd600");
          this.x = destX;
          this.facing = opponent.x >= this.x ? 1 : -1;
          window.Sound.sfxSlash();
          window.Sound.sfxBeam();
          window.Sound.sfxExplosion();
          game.shake = 42;
          game.camZoomBoost = 0.28;
          window.Effects.impactFlash = 9;
          window.Effects.spawnSlash(opponent.x, opponent.y - 92, 1, "#ffd600", 360, 24);
          window.Effects.spawnSlash(opponent.x, opponent.y - 92, -1, "#00e5ff", 320, 22);
          window.Effects.spawnRing(opponent.x, opponent.y - 92, "#ffd600", 380, 14, 24);
          window.Effects.spawnCrater(opponent.x, this.groundY, 200);
          game.applyHit(this, opponent, {
            damage: 345, knockbackX: -this.facing * 28, knockbackY: -16,
            hitstun: 50, heavy: true, color: "#ffd600",
            hitX: opponent.x, hitY: opponent.y - 92, isUlt: true, hitType: "ult",
          });
        });
      } else if (id === "akaza") {
        // DESTRUCTIVE DEATH FINAL FORM: BLUE SILVER CHAOTIC AFTERGLOW (終式・青銀亂殘光)!
        this.setState("ult", 70, null);
        this.invulnTimer = 58;
        game.domainOverlay = { type: "void", timer: 68 };
        window.Sound.sfxBeam();
        window.Effects.spawnSummon({ type: "akaza_compass", x: opponent.x, y: this.groundY, facing: this.facing, life: 70 });
        window.Effects.spawnText(opponent.x, opponent.y - 230, "術式展開・破壞殺羅針！！", "#80f3ff", 1.3);
        for (let k = 0; k < 6; k++) {
          this.scheduleStep(12 + k * 7, () => {
            if (opponent.state === "ko") return;
            window.Sound.sfxExplosion();
            if (k === 5) window.Effects.impactFlash = 8;
            game.shake = k === 5 ? 36 : 14;
            const ox = opponent.x + (k % 2 === 0 ? -42 : 42);
            const oy = opponent.y - 88 + ((k % 3) - 1) * 28;
            window.Effects.spawnRing(ox, oy, k === 5 ? "#ff4081" : "#40c4ff", k === 5 ? 340 : 165, 10, 18);
            window.Effects.spawnParticles(ox, oy, "#80f3ff", 20, 16, 5.5, 0.04);
            game.applyHit(this, opponent, {
              damage: k === 5 ? 115 : 48,
              knockbackX: k === 5 ? this.facing * 26 : 0,
              knockbackY: k === 5 ? -14 : -2,
              hitstun: 34, heavy: true, color: "#40c4ff",
              hitX: ox, hitY: oy, isUlt: true, hitType: "ult",
            });
          });
        }
      } else if (id === "giyu") {
        // WATER BREATHING FINALE: CONSTANT FLUX × DEAD CALM (生生流轉 × 凪・絕海連斬)!
        this.setState("ult", 72, null);
        this.invulnTimer = 58;
        game.domainOverlay = { type: "nagi", timer: 68 };
        window.Sound.sfxBeam();
        window.Effects.spawnSummon({ type: "giyu_nagi_dragon", x: this.x, y: this.groundY, facing: this.facing, life: 66 });
        window.Effects.spawnText(opponent.x, opponent.y - 225, "拾壹之型・凪！！", "#80e5ff", 1.3);
        [12, 22, 32, 42].forEach((step, idx) => {
          this.scheduleStep(step, () => {
            if (opponent.state === "ko") return;
            window.Effects.spawnAfterimage(this, "#00e5ff");
            this.x = Math.max(STAGE_LEFT + 35, Math.min(STAGE_RIGHT - 35, opponent.x + (idx % 2 === 0 ? -96 : 96)));
            this.facing = opponent.x >= this.x ? 1 : -1;
            window.Sound.sfxSlash();
            if (idx === 3) { window.Sound.sfxExplosion(); window.Effects.impactFlash = 8; }
            game.shake = idx === 3 ? 34 : 15;
            game.camZoomBoost = 0.24;
            window.Effects.spawnSlash(opponent.x, opponent.y - 90, this.facing, idx === 3 ? "#e0f7fa" : "#00b0ff", idx === 3 ? 320 : 250, 18);
            window.Effects.spawnRing(opponent.x, opponent.y - 90, "#80e5ff", 220 + idx * 40, 10, 18);
            if (idx === 3) window.Effects.spawnCrater(opponent.x, this.groundY, 170);
            game.applyHit(this, opponent, {
              damage: idx === 3 ? 182 : (idx === 2 ? 82 : 74),
              knockbackX: idx === 3 ? this.facing * 26 : this.facing * 5,
              knockbackY: idx === 3 ? -15 : -3,
              hitstun: 42, heavy: true, color: "#00b0ff",
              hitX: opponent.x, hitY: opponent.y - 90, isUlt: true, hitType: "ult",
            });
          });
        });
      } else if (id === "shinobu") {
        // INSECT BREATHING FINAL FORM: DANCE OF THE CENTIPEDE HUNDRED-LEGGED BELLY (蜈蚣之舞・百足蛇腹)!
        this.setState("ult", 70, null);
        this.invulnTimer = 58;
        game.domainOverlay = { type: "wisteria", timer: 68 };
        window.Sound.sfxBurst();
        window.Effects.spawnSummon({ type: "shinobu_butterflies", x: opponent.x, y: opponent.y, facing: this.facing, life: 66 });
        window.Effects.spawnText(opponent.x, opponent.y - 225, "蜈蚣之舞・百足蛇腹！！", "#d500f9", 1.28);
        [8, 15, 22, 29, 38].forEach((step, idx) => {
          this.scheduleStep(step, () => {
            if (opponent.state === "ko") return;
            window.Effects.spawnAfterimage(this, idx % 2 === 0 ? "#d500f9" : "#00e5ff");
            this.x = Math.max(STAGE_LEFT + 35, Math.min(STAGE_RIGHT - 35, opponent.x + (idx % 2 === 0 ? -92 : 92)));
            this.facing = opponent.x >= this.x ? 1 : -1;
            window.Sound.sfxSlash();
            if (idx === 4) { window.Sound.sfxExplosion(); window.Effects.impactFlash = 8; }
            game.shake = idx === 4 ? 32 : 14;
            game.camZoomBoost = 0.24;
            window.Effects.spawnSlash(opponent.x, opponent.y - 90, this.facing, idx === 4 ? "#00e5ff" : "#d500f9", idx === 4 ? 310 : 230, 17);
            window.Effects.spawnRing(opponent.x, opponent.y - 90, idx === 4 ? "#d500f9" : "#e1bee7", 175 + idx * 38, 9, 17);
            if (idx === 4) {
              window.Effects.spawnSummon({ type: "shinobu_butterflies", x: opponent.x, y: opponent.y, facing: this.facing, life: 36 });
              window.Effects.spawnCrater(opponent.x, this.groundY, 160);
            }
            game.applyHit(this, opponent, {
              damage: idx === 4 ? 178 : (56 + idx * 3),
              knockbackX: idx === 4 ? this.facing * 26 : this.facing * 4,
              knockbackY: idx === 4 ? -15 : -3,
              hitstun: 42, heavy: true, color: "#d500f9",
              hitX: opponent.x, hitY: opponent.y - 90, isUlt: true, hitType: "ult",
            });
          });
        });
      } else if (id === "hinata") {
        // 「我看見頂端的風景！」・新怪人快攻 — Black-screen Kageyama toss silhouette, 0.5s mid-air hang, then guard-breaking full-screen spike!
        this.setState("ult", 76, null);
        this.invulnTimer = 64;
        game.domainOverlay = { type: "hq_quick", timer: 74 };
        window.Sound.sfxBurst();
        window.Effects.spawnText(this.x, this.y - 235, "「我看見頂端的風景！」", "#ffd600", 1.32);
        window.Effects.spawnSummon({ type: "hq_black_toss", x: Math.max(STAGE_LEFT + 140, Math.min(STAGE_RIGHT - 140, opponent.x - this.facing * 60)), y: this.groundY, facing: this.facing, life: 46 });
        // Leap straight up to peak height and freeze/hang for ~0.5s (30 frames)
        this.vy = -17.5;
        this.vx = 0;
        this.scheduleStep(12, () => {
          this.x = Math.max(STAGE_LEFT + 60, Math.min(STAGE_RIGHT - 60, opponent.x - this.facing * 95));
          this.y = this.groundY - 210;
          this.vy = 0;
          this.vx = 0;
          this.facing = opponent.x >= this.x ? 1 : -1;
          window.Effects.spawnSummon({ type: "hq_crow_wings", x: this.x, y: this.y + 80, facing: this.facing, life: 30 });
        });
        // Keep suspended during the dramatic half-second pause
        [18, 24, 30, 36].forEach((st) => {
          this.scheduleStep(st, () => {
            this.vy = 0;
            this.y = this.groundY - 210;
          });
        });
        // Peak straight-line guard-breaking spike blasting opponent full-screen!
        this.scheduleStep(42, () => {
          if (opponent.state === "ko") return;
          window.Sound.sfxBeam();
          window.Sound.sfxExplosion();
          game.shake = 42;
          game.camZoomBoost = 0.28;
          window.Effects.impactFlash = 10;
          window.Effects.spawnSlash(opponent.x, opponent.y - 95, this.facing, "#ff6f00", 380, 26);
          window.Effects.spawnRing(opponent.x, opponent.y - 95, "#ffd600", 360, 14, 24);
          window.Effects.spawnCrater(opponent.x, this.groundY, 210);
          window.Effects.spawnSummon({ type: "hq_serve_cannon", x: this.x, y: this.y + 85, facing: this.facing, color: "#ff6f00", life: 30 });
          this.vy = 6.5;
          game.applyHit(this, opponent, {
            damage: 365, knockbackX: this.facing * 42, knockbackY: -18,
            hitstun: 54, heavy: true, color: "#ff6f00",
            hitX: opponent.x, hitY: opponent.y - 95, isUlt: true, hitType: "ult", guardBreak: true,
          });
        });
      } else if (id === "kageyama") {
        // 球場上的王者・極限發球 — Dark-blue crown aura + supersonic thunder spike across the court!
        this.setState("ult", 68, null);
        this.invulnTimer = 58;
        game.domainOverlay = { type: "hq_king", timer: 64 };
        this.vy = -12;
        window.Sound.sfxBurst();
        window.Effects.spawnText(this.x, this.y - 230, "球場上的王者・極限發球！", "#2962ff", 1.28);
        this.scheduleStep(16, () => {
          window.Sound.sfxBeam();
          window.Sound.sfxExplosion();
          game.shake = 34;
          game.camZoomBoost = 0.24;
          window.Effects.impactFlash = 8;
          window.Effects.spawnSummon({ type: "hq_serve_cannon", x: this.x, y: this.y, facing: this.facing, color: "#2962ff", life: 36 });
          window.Effects.spawnBeam({
            owner: this, x: this.x + this.facing * 52, y: this.y - 90,
            facing: this.facing, length: 120, maxLength: 1280, height: 112,
            color: "#2962ff", damagePerTick: 48, knockbackX: 28, knockbackY: -12,
            hitCooldown: 0, life: 36, isUlt: true,
          });
        });
      } else if (id === "oikawa") {
        // 才華是開花，球感是磨練・限界跳發 — Full-screen cyan vortex charge into devastating limit jump serve!
        this.setState("ult", 70, null);
        this.invulnTimer = 60;
        game.domainOverlay = { type: "hq_serve", timer: 66 };
        this.vy = -13.5;
        window.Sound.sfxBurst();
        window.Effects.spawnText(this.x, this.y - 232, "才華是開花，球感是磨練！", "#00e5ff", 1.28);
        this.scheduleStep(18, () => {
          window.Sound.sfxBeam();
          window.Sound.sfxExplosion();
          game.shake = 38;
          game.camZoomBoost = 0.26;
          window.Effects.impactFlash = 9;
          window.Effects.spawnSummon({ type: "hq_serve_cannon", x: this.x, y: this.y, facing: this.facing, color: "#00e5ff", life: 38 });
          window.Effects.spawnBeam({
            owner: this, x: this.x + this.facing * 54, y: this.y - 92,
            facing: this.facing, length: 130, maxLength: 1320, height: 126,
            color: "#00e5ff", damagePerTick: 52, knockbackX: 34, knockbackY: -13,
            hitCooldown: 0, life: 38, isUlt: true,
          });
        });
      } else if (id === "drdoom") {
        // FOOT DIVE × 終焉審判 — Rise up, iconic diagonal Foot Dive stomp, then arcane emerald thunder judgment!
        this.setState("ult", 74, null);
        this.invulnTimer = 64;
        game.domainOverlay = { type: "marvel_doom", timer: 72 };
        window.Sound.sfxBurst();
        window.Effects.spawnText(this.x, this.y - 235, "FOOT DIVE！！終焉審判！", "#00e676", 1.32);
        this.vy = -15.5;
        this.vx = 0;
        this.scheduleStep(14, () => {
          if (opponent.state === "ko") return;
          this.x = Math.max(STAGE_LEFT + 50, Math.min(STAGE_RIGHT - 50, opponent.x - this.facing * 65));
          this.y = Math.max(120, opponent.y - 180);
          this.vy = 20;
          this.vx = this.facing * 10;
          window.Sound.sfxDash();
          window.Effects.spawnSlash(opponent.x, opponent.y - 110, this.facing, "#00e676", 260, 20);
        });
        this.scheduleStep(24, () => {
          if (opponent.state === "ko") return;
          window.Sound.sfxExplosion();
          game.shake = 34;
          game.camZoomBoost = 0.25;
          window.Effects.impactFlash = 8;
          window.Effects.spawnCrater(opponent.x, this.groundY, 190);
          window.Effects.spawnSummon({ type: "doom_magic_circle", x: opponent.x, y: opponent.y - 90, facing: this.facing, life: 42 });
          game.applyHit(this, opponent, {
            damage: 180, knockbackX: this.facing * 10, knockbackY: -6,
            hitstun: 44, heavy: true, color: "#00e676",
            hitX: opponent.x, hitY: opponent.y - 88, isUlt: true, hitType: "ult",
          });
        });
        this.scheduleStep(40, () => {
          if (opponent.state === "ko") return;
          window.Sound.sfxBeam();
          window.Sound.sfxExplosion();
          game.shake = 42;
          window.Effects.impactFlash = 10;
          window.Effects.spawnRing(opponent.x, opponent.y - 95, "#ffd600", 390, 14, 24);
          window.Effects.spawnRing(opponent.x, opponent.y - 95, "#00e676", 310, 12, 22);
          game.applyHit(this, opponent, {
            damage: 205, knockbackX: this.facing * 32, knockbackY: -18,
            hitstun: 52, heavy: true, color: "#ffd600",
            hitX: opponent.x, hitY: opponent.y - 95, isUlt: true, hitType: "ult",
          });
        });
      } else if (id === "ironman") {
        // 胸口聚能・質子重炮 (PROTON CANNON / UNIBEAM) — Massive full-screen blue-gold beam!
        this.setState("ult", 68, null);
        this.invulnTimer = 58;
        window.Sound.sfxBurst();
        window.Effects.spawnText(this.x, this.y - 230, "質子重炮・UNIBEAM！！", "#00e5ff", 1.3);
        window.Effects.spawnRing(this.x, this.y - 92, "#ffd600", 210, 10, 18);
        this.scheduleStep(16, () => {
          window.Sound.sfxBeam();
          window.Sound.sfxExplosion();
          game.shake = 40;
          game.camZoomBoost = 0.28;
          window.Effects.impactFlash = 9;
          window.Effects.spawnBeam({
            owner: this, x: this.x + this.facing * 52, y: this.y - 92,
            facing: this.facing, length: 140, maxLength: 1340, height: 155,
            color: "#00e5ff", damagePerTick: 62, knockbackX: 30, knockbackY: -11,
            hitCooldown: 0, life: 40, isUlt: true,
          });
        });
      } else if (id === "spiderman") {
        // 最大蛛網・全場空連 (MAXIMUM SPIDER) — 5-angle web-zip combo finish!
        this.setState("ult", 74, null);
        this.invulnTimer = 64;
        game.domainOverlay = { type: "marvel_web", timer: 68 };
        window.Sound.sfxBurst();
        window.Effects.spawnSummon({ type: "spiderman_web", x: opponent.x, y: opponent.y - 90, facing: this.facing, life: 60 });
        window.Effects.spawnText(opponent.x, opponent.y - 230, "MAXIMUM SPIDER！！", "#e53935", 1.32);
        [10, 18, 26, 34, 44].forEach((st, idx) => {
          this.scheduleStep(st, () => {
            if (opponent.state === "ko") return;
            window.Effects.spawnAfterimage(this, idx % 2 === 0 ? "#e53935" : "#1e88e5");
            this.x = Math.max(STAGE_LEFT + 35, Math.min(STAGE_RIGHT - 35, opponent.x + (idx % 2 === 0 ? -92 : 92)));
            this.facing = opponent.x >= this.x ? 1 : -1;
            window.Sound.sfxSlash();
            if (idx === 4) { window.Sound.sfxExplosion(); window.Effects.impactFlash = 9; }
            game.shake = idx === 4 ? 36 : 15;
            game.camZoomBoost = 0.25;
            window.Effects.spawnSlash(opponent.x, opponent.y - 90, this.facing, idx === 4 ? "#ffd600" : "#e53935", idx === 4 ? 330 : 230, 18);
            window.Effects.spawnRing(opponent.x, opponent.y - 90, "#1e88e5", 180 + idx * 35, 9, 17);
            if (idx === 4) window.Effects.spawnCrater(opponent.x, this.groundY, 175);
            game.applyHit(this, opponent, {
              damage: idx === 4 ? 185 : 58, knockbackX: idx === 4 ? this.facing * 28 : this.facing * 4, knockbackY: idx === 4 ? -16 : -3,
              hitstun: 44, heavy: true, color: "#e53935",
              hitX: opponent.x, hitY: opponent.y - 90, isUlt: true, hitType: "ult",
            });
          });
        });
      } else if (id === "doma") {
        // 血鬼術・霧冰睡蓮菩薩 — Frost domain blizzard + multi-wave crystal lotus eruption!
        this.setState("ult", 74, null);
        this.invulnTimer = 64;
        game.domainOverlay = { type: "doma_frost", timer: 72 };
        window.Sound.sfxBeam();
        window.Effects.spawnText(opponent.x, opponent.y - 232, "血鬼術・霧冰睡蓮菩薩！", "#e0f7fa", 1.3);
        [10, 20, 30, 42].forEach((st, idx) => {
          this.scheduleStep(st, () => {
            if (opponent.state === "ko") return;
            window.Sound.sfxExplosion();
            if (idx === 3) window.Effects.impactFlash = 9;
            game.shake = idx === 3 ? 38 : 15;
            game.camZoomBoost = 0.24;
            window.Effects.spawnSummon({ type: "doma_ice_lotus", x: opponent.x + (idx % 2 === 0 ? -24 : 24), y: opponent.y - 90, facing: this.facing, life: 36 });
            window.Effects.spawnRing(opponent.x, opponent.y - 90, idx === 3 ? "#f48fb1" : "#80deea", 210 + idx * 45, 10, 18);
            if (idx === 3) window.Effects.spawnCrater(opponent.x, this.groundY, 185);
            game.applyHit(this, opponent, {
              damage: idx === 3 ? 175 : 70, knockbackX: idx === 3 ? this.facing * 26 : 0, knockbackY: idx === 3 ? -15 : -3,
              hitstun: 44, heavy: true, color: "#80deea",
              hitX: opponent.x, hitY: opponent.y - 90, isUlt: true, hitType: "ult",
            });
          });
        });
      }
    }

    updateActiveState(opponent, game) {
      if (this.state === "dash" || this.poseTag === "ichigo_iaido" || this.poseTag === "deku_smash_punch") {
        if (this.animTick % 2 === 0) window.Effects.spawnAfterimage(this, this.char.themeColor);
      }

      if (this.poseTag === "naruto_rasengan" && this.getStateProgress() > 0.25) {
        window.Effects.spawnParticles(this.x + this.facing * 52, this.y - 85, "#00e5ff", 3, 6, 5, 0);
      }

      if (this.poseTag === "deku_manchester" && this.getStateProgress() > 0.5) {
        this.vy += 1.65;
        if (this.isGrounded() && this.stateTimer > 6) {
          window.Effects.spawnRing(this.x, this.y - 10, "#00e676", 150, 9, 16);
          game.shake = Math.max(game.shake, 14);
        }
      }

      if (this.state.startsWith("attack")) this.vx *= 0.85;

      const m = this.currentMoveData;
      if (m && !this.attackHitConnected && this.stateTimer <= m.activeStart && this.stateTimer >= m.activeEnd) {
        const reach = m.range + 30;
        const hitCenterX = this.x + this.facing * (reach * 0.52);
        const hitCenterY = this.y - 90;
        const dx = Math.abs(opponent.x - hitCenterX);
        const dy = Math.abs((opponent.y - 90) - hitCenterY);

        if (dx < reach * 0.65 + 42 && dy < 115 && opponent.state !== "ko") {
          this.attackHitConnected = true;
          if (this.isSwordUser() || m.heavy) {
            window.Effects.spawnSlash(opponent.x, opponent.y - 90, this.facing, this.char.themeColor, m.heavy ? 125 : 88, 12);
          }
          game.applyHit(this, opponent, {
            damage: m.damage, knockbackX: this.facing * m.knockbackX, knockbackY: m.knockbackY,
            hitstun: m.hitstun, heavy: m.heavy, color: this.char.themeColor,
            hitX: (this.x + opponent.x) * 0.5, hitY: opponent.y - 90, isUlt: !!m.isUlt,
            hitType: m.isUlt ? "ult" : (this.state === "skill1" || this.state === "skill2") ? "skill" : (m.heavy ? "heavy" : "normal"),
          });
        }
      }
    }

    receiveHit(attacker, hitInfo, game) {
      if (this.invulnTimer > 0 || this.state === "ko") return false;

      const attackerDir = attacker.x >= this.x ? 1 : -1;
      const dmgJitterX = Math.round((Math.random() - 0.5) * 64);
      const dmgJitterY = Math.round((Math.random() - 0.5) * 28);
      if (this.state === "guard" && hitInfo.guardBreak) {
        this.facing = attackerDir;
        window.Sound.sfxExplosion();
        window.Effects.spawnRing(this.x, this.y - 90, "#ff6f00", 170, 10, 16);
        window.Effects.spawnText(this.x + dmgJitterX, this.y - 210 + dmgJitterY, "破防！！", "#ff3d00", 1.35);
      } else if (this.state === "guard") {
        // Omnidirectional Guard (Option A): auto-turn toward behind-the-back / teleport strikes so guard & perfect parry work cleanly from both sides!
        this.facing = attackerDir;
        if (hitInfo.isUlt) {
          // Ultimates are guardable: Normal Guard reduces damage by 45% (takes 55%); Perfect Parry reduces by 70% (takes 30%)!
          const scale = Math.max(0.85, 1 - attacker.hitComboCount * 0.03);
          const awakenMult = attacker.awakenedTimer > 0 ? 1.2 : 1.0;
          const isPerfect = this.guardTimer > 0;
          const ultGuardedDmg = Math.max(12, Math.round(hitInfo.damage * scale * awakenMult * (isPerfect ? 0.30 : 0.55)));
          window.Sound.sfxGuard(isPerfect);
          this.hp = Math.max(0, this.hp - ultGuardedDmg);
          this.addEnergy(isPerfect ? 14 : 8);
          this.vx = -attackerDir * (Math.abs(hitInfo.knockbackX) * (isPerfect ? 0.35 : 0.55));
          game.hitStop = isPerfect ? 6 : 4;
          game.shake = Math.max(game.shake, isPerfect ? 10 : 12);
          window.Effects.spawnRing(this.x + this.facing * 28, this.y - 90, isPerfect ? "#00e5ff" : "#ffd54f", isPerfect ? 145 : 105, 8, 14);
          window.Effects.spawnParticles(this.x + this.facing * 26, this.y - 90, isPerfect ? "#00e5ff" : "#ffd54f", 14, 9, 5, 0.12);
          window.Effects.spawnText(
            this.x + dmgJitterX,
            this.y - 205 + dmgJitterY,
            isPerfect ? `完美禦奧義 -${ultGuardedDmg}` : `防禦奧義 -${ultGuardedDmg}`,
            isPerfect ? "#00e5ff" : "#ffd54f",
            isPerfect ? 1.15 : 1.05
          );
          if (this.hp <= 0) {
            this.setState("ko", 0, null);
            this.vx = hitInfo.knockbackX * 1.15;
            this.vy = -12;
            return true;
          }
          return false;
        }
        if (this.guardTimer > 0) {
          window.Sound.sfxGuard(true);
          this.addEnergy(18);
          this.invulnTimer = 14;
          attacker.vx = -attackerDir * 10;
          window.Effects.spawnRing(this.x + this.facing * 32, this.y - 90, "#00e5ff", 125, 8, 15);
          window.Effects.spawnText(this.x + dmgJitterX, this.y - 205, "完美彈反 -0", "#00e5ff", 1.15);
          game.hitStop = 6;
          return false;
        } else {
          window.Sound.sfxGuard(false);
          const awakenMult = attacker.awakenedTimer > 0 ? 1.2 : 1.0;
          const chip = Math.max(4, Math.round(hitInfo.damage * awakenMult * 0.2));
          this.hp = Math.max(1, this.hp - chip);
          this.addEnergy(6);
          this.vx = -attackerDir * (Math.abs(hitInfo.knockbackX) * 0.45);
          window.Effects.spawnParticles(this.x + this.facing * 26, this.y - 90, "#00e5ff", 10, 7, 4.5, 0.1);
          window.Effects.spawnText(this.x + dmgJitterX, this.y - 195 + dmgJitterY, `防禦 -${chip}`, "#7ceeff", 0.9);
          return false;
        }
      }

      this.scriptedSteps = [];
      attacker.hitComboCount++;
      attacker.hitComboTimer = 95;
      const scale = hitInfo.isUlt
        ? Math.max(0.85, 1 - (attacker.hitComboCount - 1) * 0.03)
        : Math.max(0.55, 1 - (attacker.hitComboCount - 1) * 0.08);
      const isAwakened = attacker.awakenedTimer > 0;
      const awakenMult = isAwakened ? 1.2 : 1.0;
      const finalDamage = Math.max(12, Math.round(hitInfo.damage * scale * awakenMult));

      this.hp = Math.max(0, this.hp - finalDamage);
      attacker.addEnergy(hitInfo.isUlt ? 0 : hitInfo.heavy ? 12 : 8);
      this.addEnergy(hitInfo.heavy ? 10 : 6);

      if (hitInfo.heavy || hitInfo.isUlt) {
        window.Sound.sfxHitHeavy();
        game.hitStop = hitInfo.isUlt ? 8 : 5;
        game.shake = Math.max(game.shake, hitInfo.isUlt ? 18 : 11);
      } else {
        window.Sound.sfxHitLight();
        game.hitStop = 3;
        game.shake = Math.max(game.shake, 5);
      }

      const resolvedType = hitInfo.isUlt
        ? "ult"
        : hitInfo.hitType || ((attacker.state === "skill1" || attacker.state === "skill2") ? "skill" : (hitInfo.heavy ? "heavy" : "normal"));
      const awkTag = isAwakened ? "⚡" : "";
      let dmgLabel = `${awkTag}-${finalDamage}`;
      let dmgColor = "#ffe066";
      let dmgScale = 0.98;
      if (resolvedType === "ult") {
        dmgLabel = `${awkTag}奧義 -${finalDamage}!`;
        dmgColor = "#ff2a55";
        dmgScale = 1.38;
      } else if (resolvedType === "skill") {
        dmgLabel = `${awkTag}必殺 -${finalDamage}`;
        dmgColor = "#ff9100";
        dmgScale = 1.18;
      } else if (resolvedType === "heavy") {
        dmgLabel = `${awkTag}重擊 -${finalDamage}`;
        dmgColor = "#ff5252";
        dmgScale = 1.12;
      }

      window.Effects.spawnHitSparks(hitInfo.hitX, hitInfo.hitY, hitInfo.color || "#ffd000", hitInfo.heavy || hitInfo.isUlt);
      window.Effects.spawnText(this.x + dmgJitterX, this.y - 190 + dmgJitterY, dmgLabel, dmgColor, dmgScale);

      if (this.hp <= 0) {
        this.setState("ko", 0, null);
        this.vx = hitInfo.knockbackX * 1.15;
        this.vy = -12;
        return true;
      } else {
        const nextState = hitInfo.heavy && Math.abs(hitInfo.knockbackY) >= 9 ? "knockdown" : "hitstun";
        this.setState(nextState, hitInfo.hitstun || 20, null);
        this.currentMoveData = null;
        this.vx = hitInfo.knockbackX;
        this.vy = hitInfo.knockbackY;
        return true;
      }
    }

    draw(ctx) {
      const prog = this.getStateProgress();
      const isPostMaskBankai = this.char.id === "ichigo" && this.ichigoBankaiMode && this.awakenedTimer <= 0 &&
        window.SpriteEngine && window.SpriteEngine.sheets && window.SpriteEngine.sheets["ichigo_bankai_nomask"] &&
        window.SpriteEngine.sheets["ichigo_bankai_nomask"].isCustom;
      const renderCharId = isPostMaskBankai ? "ichigo_bankai_nomask" : this.char.id;
      const isAwakenedVisual = isPostMaskBankai ? false : !!(this.awakenedForm || this.awakenedTimer > 0);
      const isAwakenedBuff = this.awakenedTimer > 0 || (this.char.id === "ichigo" && this.ichigoBankaiMode);
      if (this.invulnTimer > 0 && this.invulnTimer % 4 < 2 && this.state !== "ult") {
        ctx.save();
        ctx.globalAlpha = 0.55;
        window.drawCharacterSprite(ctx, renderCharId, this.x, this.y, this.facing, this.state, this.animTick, isAwakenedVisual, null, this.poseTag, prog, this.guardTimer, isAwakenedBuff);
        ctx.restore();
      } else {
        window.drawCharacterSprite(ctx, renderCharId, this.x, this.y, this.facing, this.state, this.animTick, isAwakenedVisual, null, this.poseTag, prog, this.guardTimer, isAwakenedBuff);
      }

      const topY = this.y - (this.char.targetHeight || 175) - 18;
      ctx.save();
      ctx.fillStyle = this.playerIndex === 0 ? "#00e5ff" : "#ff3d5a";
      ctx.strokeStyle = "#06040a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(this.x, topY);
      ctx.lineTo(this.x - 9, topY - 13);
      ctx.lineTo(this.x + 9, topY - 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  window.Fighter = Fighter;
})();
