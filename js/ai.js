// Reactive CPU Fighting AI with 3 Difficulty Tiers (easy / normal / hard)
(function () {
  const DIFF_CONFIG = {
    easy:   { reactChance: 0.22, blockChance: 0.2,  aggression: 0.35, skillChance: 0.14, thinkInterval: 16 },
    normal: { reactChance: 0.52, blockChance: 0.45, aggression: 0.62, skillChance: 0.34, thinkInterval: 9  },
    hard:   { reactChance: 0.85, blockChance: 0.72, aggression: 0.86, skillChance: 0.62, thinkInterval: 4  },
  };

  class CPUController {
    constructor(difficulty = "normal") {
      this.difficulty = difficulty;
      this.timer = 0;
      this.plan = "approach";
      this.planDuration = 0;
    }

    setDifficulty(diff) {
      this.difficulty = diff;
    }

    getInput(me, opponent, projectiles) {
      const cfg = DIFF_CONFIG[this.difficulty] || DIFF_CONFIG.normal;
      const inp = {
        left: false,
        right: false,
        jumpPressed: false,
        guard: false,
        attackPressed: false,
        dashPressed: false,
        charge: false,
        chargePressed: false,
        skill1Pressed: false,
        skill2Pressed: false,
        ultPressed: false,
      };

      if (me.state === "ko" || opponent.state === "ko") return inp;

      const dx = opponent.x - me.x;
      const dist = Math.abs(dx);
      const dirToEnemy = dx >= 0 ? 1 : -1;

      // Escape long combo with Combo Breaker!
      if ((me.state === "hitstun" || me.state === "knockdown") && me.energy >= 50 && opponent.hitComboCount >= 3) {
        if (Math.random() < cfg.reactChance * 0.22) {
          inp.chargePressed = true;
          return inp;
        }
      }

      // Incoming projectile defense!
      const incomingProj = projectiles.find(
        (p) => p.owner !== me && Math.abs(p.x - me.x) < 170 && Math.sign(p.vx) === Math.sign(me.x - p.x)
      );
      if (incomingProj && Math.random() < cfg.blockChance) {
        if (Math.random() < 0.45 && me.isGrounded()) {
          inp.jumpPressed = true;
        } else {
          inp.guard = true;
        }
        return inp;
      }

      // Opponent attacking nearby -> Guard or Dash away
      const enemyAttacking =
        opponent.state.startsWith("attack") ||
        opponent.state === "skill1" ||
        opponent.state === "skill2" ||
        opponent.state === "ult";
      if (enemyAttacking && dist < 155 && Math.random() < cfg.blockChance * 0.45) {
        inp.guard = true;
        return inp;
      }

      this.timer--;
      this.planDuration--;

      // Choose a new tactical plan periodically
      if (this.planDuration <= 0) {
        const r = Math.random();
        if (dist > 360 && me.energy < 60 && r < 0.28) {
          this.plan = "charge";
          this.planDuration = 28;
        } else if (dist > 130 && r < cfg.aggression) {
          this.plan = "approach";
          this.planDuration = 24;
        } else if (dist < 140 && r < 0.22) {
          this.plan = "retreat";
          this.planDuration = 16;
        } else {
          this.plan = "pressure";
          this.planDuration = 22;
        }
      }

      // Execute movement plan
      if (this.plan === "charge" && dist > 260) {
        inp.charge = true;
      } else if (this.plan === "approach" || (this.plan === "pressure" && dist > 86)) {
        if (dirToEnemy > 0) inp.right = true;
        else inp.left = true;
        if (dist > 280 && me.dashCooldown <= 0 && Math.random() < 0.08 * cfg.aggression) {
          inp.dashPressed = true;
        }
      } else if (this.plan === "retreat") {
        if (dirToEnemy > 0) inp.left = true;
        else inp.right = true;
      }

      // Combat decision tick
      if (this.timer <= 0) {
        this.timer = cfg.thinkInterval + Math.floor(Math.random() * 5);

        // Ultimate when ready and enemy in reasonable range!
        if (me.energy >= 100 && dist < 560 && Math.random() < cfg.skillChance * 0.9) {
          inp.ultPressed = true;
          return inp;
        }

        // Skill 2 (40% energy)
        if (me.energy >= 40 && dist < 440 && Math.random() < cfg.skillChance * 0.45) {
          inp.skill2Pressed = true;
          return inp;
        }

        // Skill 1 (25% energy)
        if (me.energy >= 25 && dist < 480 && Math.random() < cfg.skillChance * 0.5) {
          inp.skill1Pressed = true;
          return inp;
        }

        // Melee combo pressure!
        if (dist < 108 && Math.random() < cfg.aggression) {
          inp.attackPressed = true;
        } else if (dist < 190 && opponent.y < me.y - 45 && me.isGrounded() && Math.random() < 0.35) {
          inp.jumpPressed = true;
        }
      }

      // Chain normal combo hits if already mid-combo
      if ((me.state === "attack1" || me.state === "attack2") && me.attackHitConnected && Math.random() < cfg.reactChance * 0.3) {
        inp.attackPressed = true;
      }

      return inp;
    }
  }

  window.CPUController = CPUController;
})();
