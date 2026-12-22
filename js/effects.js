// Sakuga-Grade Anime Fighting VFX Engine
// Features: Multi-layer wavy lightning beams, comic smoke explosions, Black Flash inverted impact frames,
// persistent ground craters & flying rocks, 3D Kurohitsugi monolith, crystalline ice glaciers, Kirin jagged lightning,
// Amaterasu black flames, Senbonzakura storms, and full-bleed Sakuga Portrait Ultimate Cut-in!
(function () {
  const glow = (v) => (window.__MOBILE_FAST_MODE ? 0 : v);
  class EffectsManager {
    constructor() {
      this.particles = [];
      this.smokes = [];
      this.craters = [];
      this.hitFlashes = [];
      this.rings = [];
      this.slashes = [];
      this.afterimages = [];
      this.floatingTexts = [];
      this.projectiles = [];
      this.beams = [];
      this.blackFlashes = [];
      this.summons = []; // Giant anime Ultimate avatars: Susanoo, Kirin Dragon, Kurama, Senbonzakura Pillars, Hollow Fusion!
      this.impactFlash = 0;
      this.blackFlashScreen = 0; // High-contrast black-crimson manga impact frames!
      this.cutin = null;
      this.banner = null;
    }

    clear() {
      this.particles = [];
      this.smokes = [];
      this.craters = [];
      this.hitFlashes = [];
      this.rings = [];
      this.slashes = [];
      this.afterimages = [];
      this.floatingTexts = [];
      this.projectiles = [];
      this.beams = [];
      this.blackFlashes = [];
      this.summons = [];
      this.impactFlash = 0;
      this.blackFlashScreen = 0;
      this.cutin = null;
    }

    spawnParticles(x, y, color, count = 16, speed = 9, size = 5, gravity = 0.22) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const spd = (0.3 + Math.random() * 0.9) * speed;
        this.particles.push({
          x, y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 1.5,
          size: size * (0.55 + Math.random() * 0.85),
          color,
          life: 16 + Math.floor(Math.random() * 20),
          maxLife: 36,
          gravity,
          spark: Math.random() > 0.32,
        });
      }
    }

    // Comic Smoke Plumes & Fiery Blast Clouds (Bakugo / Sasuke / Frieza / Sukuna / Todoroki!)
    spawnExplosionBlast(x, y, color = "#ff6d00", radius = 140) {
      // Dark outer smoke clouds
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2 + Math.random() * 0.3;
        const spd = 2.5 + Math.random() * 6.5;
        this.smokes.push({
          x: x + Math.cos(ang) * 18,
          y: y + Math.sin(ang) * 14,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.8,
          r: 22 + Math.random() * (radius * 0.28),
          color: i % 3 === 0 ? "rgba(255, 160, 50, 0.72)" : "rgba(28, 28, 36, 0.78)",
          life: 28 + Math.floor(Math.random() * 18),
          maxLife: 46,
        });
      }
      this.spawnHitSparks(x, y, color, true);
      this.spawnRing(x, y, color, radius * 1.8, 12, 22);
      this.spawnRing(x, y, "#ffffff", radius * 1.15, 7, 15);
    }

    // Dynamic Jagged Ground Fracture + Ember Glow + Flying Rubble (NO ugly black oval!)
    spawnCrater(x, groundY, radius = 95) {
      const cracks = [];
      const count = 7;
      for (let k = 0; k < count; k++) {
        const ang = (k / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
        const len = radius * (0.55 + Math.random() * 0.55);
        const pts = [[0, 0]];
        let px = 0, py = 0;
        for (let s = 1; s <= 3; s++) {
          const step = len / 3;
          const jitter = (Math.random() - 0.5) * 0.48;
          px += Math.cos(ang + jitter) * step;
          py += Math.sin(ang + jitter) * step * 0.22;
          pts.push([px, py]);
        }
        cracks.push(pts);
      }
      this.craters.push({ x, y: groundY, radius, cracks, life: 78, maxLife: 78 });
      if (this.craters.length > 4) this.craters.shift();

      // Ground shock dust & flying rock chips
      for (let i = 0; i < 14; i++) {
        this.particles.push({
          x: x + (Math.random() - 0.5) * radius * 0.7,
          y: groundY - 4,
          vx: (Math.random() - 0.5) * 14,
          vy: -5.5 - Math.random() * 11,
          size: 4.5 + Math.random() * 5.5,
          color: i % 3 === 0 ? "#ffd54f" : i % 2 === 0 ? "#6d6270" : "#9c90a0",
          life: 24 + Math.floor(Math.random() * 16),
          maxLife: 40,
          gravity: 0.55,
          spark: i % 3 === 0,
        });
      }
      for (let s = 0; s < 5; s++) {
        this.smokes.push({
          x: x + (s - 2) * (radius * 0.22),
          y: groundY - 6,
          vx: (s - 2) * 2.4,
          vy: -1.4 - Math.random() * 1.4,
          r: 14 + Math.random() * 10,
          color: "rgba(215, 210, 225, 0.34)",
          life: 22,
          maxLife: 22,
        });
      }
    }

    // Authentic JJK Black Flash ("黑閃") Spatial Distortion Crack + Inverted Impact Frame!
    spawnBlackFlash(x, y) {
      this.blackFlashScreen = 6;
      const branches = [];
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
        const pts = [[x, y]];
        let cx = x, cy = y;
        for (let s = 1; s <= 4; s++) {
          const step = 36 + Math.random() * 34;
          const jAng = ang + (Math.random() - 0.5) * 0.65;
          cx += Math.cos(jAng) * step;
          cy += Math.sin(jAng) * step;
          pts.push([cx, cy]);
        }
        branches.push(pts);
      }
      this.blackFlashes.push({ x, y, branches, life: 22, maxLife: 22 });
      this.spawnRing(x, y, "#ff1744", 240, 14, 20);
      this.spawnParticles(x, y, "#ff1744", 32, 16, 7, 0.08);
      this.spawnParticles(x, y, "#0a0a0f", 24, 14, 9, 0.08);
    }

    spawnHitSparks(x, y, color = "#ffd000", heavy = false) {
      const count = heavy ? 32 : 16;
      this.spawnParticles(x, y, "#ffffff", Math.floor(count * 0.45), heavy ? 17 : 10, heavy ? 7.5 : 4.8, 0.12);
      this.spawnParticles(x, y, color, count, heavy ? 15 : 9, heavy ? 8 : 5, 0.16);
      // Crisp Anime Manga 8-Point Impact Starburst + Cross Flare!
      this.hitFlashes.push({
        x, y, color, heavy,
        rot: Math.random() * Math.PI,
        maxR: heavy ? 128 : 68,
        life: heavy ? 13 : 9,
        maxLife: heavy ? 13 : 9,
      });
      this.rings.push({
        x, y, r: 10, maxR: heavy ? 155 : 72, color,
        width: heavy ? 10 : 5, life: heavy ? 16 : 11, maxLife: heavy ? 16 : 11,
      });
      if (heavy) {
        this.rings.push({ x, y, r: 6, maxR: 98, color: "#ffffff", width: 5.5, life: 11, maxLife: 11 });
        this.impactFlash = 4;
      }
    }

    spawnRing(x, y, color, maxR = 120, width = 7, life = 18) {
      this.rings.push({ x, y, r: 10, maxR, color, width, life, maxLife: life });
    }

    spawnSlash(x, y, facing, color = "#ff1744", radius = 120, life = 18) {
      this.slashes.push({
        x, y, facing, color, radius, life, maxLife: life,
        angleOffset: (Math.random() - 0.5) * 1.15,
      });
    }

    spawnAfterimage(fighter, color) {
      this.afterimages.push({
        x: fighter.x, y: fighter.y, facing: fighter.facing,
        charId: fighter.char.id, pose: fighter.state, poseTag: fighter.poseTag,
        stateProgress: fighter.getStateProgress ? fighter.getStateProgress() : 0.5,
        color: color || fighter.char.themeColor,
        life: 14, maxLife: 14, awakened: !!(fighter.awakenedForm || fighter.awakenedTimer > 0),
      });
    }

    spawnText(x, y, text, color = "#ffd000", scale = 1) {
      this.floatingTexts.push({ x, y, vy: -2.6, text, color, scale, life: 46, maxLife: 46 });
    }

    triggerCutin(fighter) {
      this.cutin = {
        name: fighter.char.name,
        enName: fighter.char.enName,
        ultName: fighter.char.moves.ult.name,
        quote: fighter.char.ultQuote,
        color: fighter.char.themeColor,
        secondary: fighter.char.accentColor,
        charId: fighter.char.id,
        side: fighter.playerIndex,
        timer: 64,
        maxTimer: 64,
      };
    }

    showBanner(text, subtext = "", color = "#ffd000", duration = 70) {
      this.banner = { text, subtext, color, timer: duration, maxTimer: duration };
    }

    spawnSummon(cfg) {
      this.summons.push({ ...cfg, age: 0, maxLife: cfg.life || 60 });
    }

    spawnGiantSummon(type, x, y, facing, life) {
      return this.spawnSummon({ type, x, y, facing, life: life || 45 });
    }

    spawnProjectile(proj) { this.projectiles.push(proj); }
    spawnBeam(beam) { this.beams.push(beam); }

    update(fighters, groundY, onHitCallback) {
      if (this.impactFlash > 0) this.impactFlash--;
      if (this.blackFlashScreen > 0) this.blackFlashScreen--;

      if (this.cutin) {
        this.cutin.timer--;
        if (this.cutin.timer <= 0) this.cutin = null;
      }
      if (this.banner) {
        this.banner.timer--;
        if (this.banner.timer <= 0) this.banner = null;
      }

      for (let i = this.craters.length - 1; i >= 0; i--) {
        this.craters[i].life--;
        if (this.craters[i].life <= 0) this.craters.splice(i, 1);
      }

      for (let i = this.hitFlashes.length - 1; i >= 0; i--) {
        this.hitFlashes[i].life--;
        if (this.hitFlashes[i].life <= 0) this.hitFlashes.splice(i, 1);
      }

      for (let i = this.blackFlashes.length - 1; i >= 0; i--) {
        this.blackFlashes[i].life--;
        if (this.blackFlashes[i].life <= 0) this.blackFlashes.splice(i, 1);
      }

      for (let i = this.summons.length - 1; i >= 0; i--) {
        const s = this.summons[i];
        s.age++;
        s.life--;
        if (s.life <= 0) this.summons.splice(i, 1);
      }

      for (let i = this.smokes.length - 1; i >= 0; i--) {
        const s = this.smokes[i];
        s.x += s.vx; s.y += s.vy;
        s.vx *= 0.93; s.vy *= 0.94;
        s.r += 0.95;
        s.life--;
        if (s.life <= 0) this.smokes.splice(i, 1);
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx; p.y += p.vy;
        p.vy += p.gravity; p.vx *= 0.95;
        p.life--;
        if (p.life <= 0) this.particles.splice(i, 1);
      }

      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.r += (r.maxR - r.r) * 0.28;
        r.life--;
        if (r.life <= 0) this.rings.splice(i, 1);
      }

      for (let i = this.slashes.length - 1; i >= 0; i--) {
        this.slashes[i].life--;
        if (this.slashes[i].life <= 0) this.slashes.splice(i, 1);
      }

      for (let i = this.afterimages.length - 1; i >= 0; i--) {
        this.afterimages[i].life--;
        if (this.afterimages[i].life <= 0) this.afterimages.splice(i, 1);
      }

      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const t = this.floatingTexts[i];
        t.y += t.vy; t.vy *= 0.93; t.life--;
        if (t.life <= 0) this.floatingTexts.splice(i, 1);
      }

      // Projectiles
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        p.x += p.vx; p.y += p.vy; p.life--;
        if (p.spin !== undefined) p.spin += 0.42;

        if (p.life % 2 === 0) {
          this.spawnParticles(p.x, p.y, p.color, 3, 5, p.radius * 0.2, 0);
          // Ground dust wake beneath low heavy projectiles (Hollow Purple / Getsuga / Fireball!)
          if (p.radius >= 55 && Math.abs(p.vx) > 6) {
            this.smokes.push({
              x: p.x, y: groundY - 8, vx: -Math.sign(p.vx) * 3.5, vy: -1.6,
              r: 14, color: "rgba(210, 210, 230, 0.35)", life: 16, maxLife: 16,
            });
          }
        }

        if (p.homing) {
          const target = fighters.find((f) => f !== p.owner && f.state !== "ko");
          if (target) {
            const dx = target.x - p.x;
            const dy = (target.y - 88) - p.y;
            const dist = Math.hypot(dx, dy) || 1;
            p.vx += (dx / dist) * p.homing;
            p.vy += (dy / dist) * p.homing;
            const spd = Math.hypot(p.vx, p.vy) || 1;
            const maxS = p.maxSpeed || 15;
            if (spd > maxS) { p.vx = (p.vx / spd) * maxS; p.vy = (p.vy / spd) * maxS; }
          }
        }

        if (p.pullForce) {
          fighters.forEach((f) => {
            if (f !== p.owner && f.state !== "ko") {
              const dx = p.x - f.x;
              const dy = p.y - (f.y - 90);
              const dist = Math.hypot(dx, dy);
              if (dist < 330 && dist > 18) {
                f.x += (dx / dist) * p.pullForce;
                f.vy += (dy / dist) * (p.pullForce * 0.12);
              }
            }
          });
        }

        let destroyed = false;
        for (const target of fighters) {
          if (target === p.owner || target.state === "ko") continue;
          const tx = target.x;
          const ty = target.y - 90;
          const dist = Math.hypot(p.x - tx, p.y - ty);
          if (dist < p.radius + 54) {
            if (p.hitCooldown <= 0) {
              onHitCallback(p.owner, target, {
                damage: p.damage,
                knockbackX: p.knockbackX * Math.sign(p.vx || p.owner.facing),
                knockbackY: p.knockbackY,
                hitstun: p.hitstun,
                heavy: p.heavy,
                color: p.color,
                hitX: (p.x + tx) * 0.5,
                hitY: (p.y + ty) * 0.5,
                isUlt: p.isUlt,
                hitType: p.isUlt ? "ult" : "skill",
              });
              p.hitsLeft--;
              p.hitCooldown = p.multiHitInterval || 8;
              if (p.explodeOnHit) {
                window.Sound.sfxExplosion();
                this.spawnExplosionBlast(p.x, p.y, p.color, p.radius * 1.9);
                this.spawnCrater(target.x, groundY, p.isUlt ? 150 : 90);
              }
              if (p.hitsLeft <= 0) { destroyed = true; break; }
            }
          }
        }
        if (p.hitCooldown > 0) p.hitCooldown--;

        if (destroyed || p.life <= 0 || p.x < -300 || p.x > 1680 || p.y > groundY + 40) {
          this.projectiles.splice(i, 1);
        }
      }

      // Beams
      for (let i = this.beams.length - 1; i >= 0; i--) {
        const b = this.beams[i];
        b.life--;
        b.length = Math.min(b.maxLength, b.length + 95);
        if (b.hitCooldown > 0) b.hitCooldown--;

        if (b.life % 2 === 0) {
          const sx = b.x + b.facing * Math.random() * b.length;
          this.spawnParticles(sx, b.y + (Math.random() - 0.5) * b.height, b.color, 4, 7, 5, 0);
          // Churning ground dust wave beneath energy beam!
          this.smokes.push({
            x: b.x + b.facing * Math.min(b.length, 120 + Math.random() * 480),
            y: groundY - 6,
            vx: b.facing * 6,
            vy: -2.2 - Math.random() * 2,
            r: 14 + (b.isUlt ? 12 : 4),
            color: "rgba(220, 220, 240, 0.32)",
            life: 18,
            maxLife: 18,
          });
        }

        if (b.hitCooldown <= 0 && b.life > 6) {
          for (const target of fighters) {
            if (target === b.owner || target.state === "ko") continue;
            const minX = b.facing > 0 ? b.x : b.x - b.length;
            const maxX = b.facing > 0 ? b.x + b.length : b.x;
            const ty = target.y - 90;
            if (target.x + 42 > minX && target.x - 42 < maxX && Math.abs(ty - b.y) < b.height * 0.65 + 64) {
              onHitCallback(b.owner, target, {
                damage: b.damagePerTick,
                knockbackX: b.facing * b.knockbackX,
                knockbackY: b.knockbackY,
                hitstun: 16,
                heavy: b.isUlt,
                color: b.color,
                hitX: target.x,
                hitY: b.y,
                isUlt: b.isUlt,
                hitType: b.isUlt ? "ult" : "skill",
              });
              // Impact dust explosion behind target getting blasted by beam!
              this.spawnRing(target.x + b.facing * 26, b.y, b.color, b.height * 1.4, 8, 12);
              b.hitCooldown = 5;
            }
          }
        }
        if (b.life <= 0) this.beams.splice(i, 1);
      }
    }

    drawWorldEffects(ctx) {
      if (window.__MOBILE_FAST_MODE) ctx.shadowBlur = 0;
      // 0. Stylized Jagged Ground Fissures with Soft Glowing Fracture Rim (NO ugly black oval!)
      this.craters.forEach((cr) => {
        const t = cr.life / (cr.maxLife || 78);
        const a = Math.min(0.85, t * 1.45);
        ctx.save();
        ctx.translate(cr.x, cr.y + 3);
        ctx.globalAlpha = a;

        // Soft translucent dust/scorch gradient instead of solid black blob
        const scorch = ctx.createRadialGradient(0, 0, 4, 0, 0, cr.radius * 0.72);
        scorch.addColorStop(0, "rgba(255, 130, 50, 0.24)");
        scorch.addColorStop(0.35, "rgba(18, 12, 22, 0.34)");
        scorch.addColorStop(1, "rgba(18, 12, 22, 0)");
        ctx.save();
        ctx.scale(1, 0.24);
        ctx.fillStyle = scorch;
        ctx.beginPath();
        ctx.arc(0, 0, cr.radius * 0.72, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Multi-segment jagged fissure cracks with subtle bright rim
        if (Array.isArray(cr.cracks)) {
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          cr.cracks.forEach((pts) => {
            ctx.beginPath();
            pts.forEach((pt, idx) => {
              if (idx === 0) ctx.moveTo(pt[0], pt[1]);
              else ctx.lineTo(pt[0], pt[1]);
            });
            ctx.strokeStyle = "rgba(10, 8, 14, 0.82)";
            ctx.lineWidth = 3.2;
            ctx.stroke();
            ctx.strokeStyle = "rgba(255, 200, 120, 0.42)";
            ctx.lineWidth = 1.2;
            ctx.stroke();
          });
        }
        ctx.restore();
      });

      // 0.5 GIANT ANIME ULTIMATE SUMMONS (Susanoo, Kirin Dragon, Kurama Nine-Tails, Senbonzakura Blade Pillars, Hollow Fusion!)
      this.summons.forEach((s) => this.drawGiantSummon(ctx, s));

      // 1. Afterimages
      this.afterimages.forEach((a) => {
        ctx.save();
        ctx.globalAlpha = (a.life / a.maxLife) * 0.45;
        window.drawCharacterSprite(ctx, a.charId, a.x, a.y, a.facing, a.pose, 0, a.awakened, a.color, a.poseTag, a.stateProgress);
        ctx.restore();
      });

      // 2. Comic Smoke Plumes (behind bright energy)
      this.smokes.forEach((s) => {
        const t = s.life / s.maxLife;
        ctx.save();
        ctx.globalAlpha = t * 0.85;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 3. MULTI-LAYER ORGANIC WAVY ENERGY BEAMS + CRACKLING LIGHTNING!
      this.beams.forEach((b) => {
        const alpha = Math.min(1, b.life / 9);
        const pulse = 0.88 + 0.18 * Math.sin(b.life * 1.6);
        const h = b.height * pulse;
        const startX = b.x;
        const endX = b.x + b.facing * b.length;

        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = alpha;
        ctx.shadowBlur = glow(42);
        ctx.shadowColor = b.color;

        // Undulating sinusoidal outer plasma wave polygon (NOT a stiff rectangle!)
        const segs = 18;
        ctx.beginPath();
        for (let i = 0; i <= segs; i++) {
          const r = i / segs;
          const px = startX + (endX - startX) * r;
          const wave = Math.sin(r * 16 - b.life * 0.9) * (h * 0.16);
          const py = b.y - h * 0.6 + wave;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        for (let i = segs; i >= 0; i--) {
          const r = i / segs;
          const px = startX + (endX - startX) * r;
          const wave = Math.cos(r * 16 - b.life * 0.9) * (h * 0.16);
          const py = b.y + h * 0.6 + wave;
          ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = b.color;
        ctx.fill();

        // Blazing white inner plasma core
        const minX = Math.min(startX, endX);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(minX, b.y - h * 0.28, Math.abs(endX - startX), h * 0.56);

        // Jagged anime lightning arcs crackling along the entire beam!
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = b.isUlt ? 4 : 2.5;
        ctx.beginPath();
        for (let i = 0; i <= 14; i++) {
          const r = i / 14;
          const lx = startX + (endX - startX) * r;
          const ly = b.y + Math.sin(i * 3.7 + b.life * 1.9) * (h * 0.68);
          if (i === 0) ctx.moveTo(lx, ly); else ctx.lineTo(lx, ly);
        }
        ctx.stroke();

        // Muzzle blast cone & rushing spiral shock rings
        for (let d = 40; d < b.length; d += 120) {
          const rx = startX + b.facing * ((d + (42 - b.life) * 32) % b.length);
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.ellipse(rx, b.y, 18, h * 0.72, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        const orbGrad = ctx.createRadialGradient(startX, b.y, 8, startX, b.y, h * 1.15);
        orbGrad.addColorStop(0, "#ffffff");
        orbGrad.addColorStop(0.42, b.color);
        orbGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = orbGrad;
        ctx.beginPath();
        ctx.arc(startX, b.y, h * 1.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 4. HIGH-CRAFT SIGNATURE PROJECTILES
      this.projectiles.forEach((p) => {
        ctx.save();
        ctx.translate(p.x, p.y);

        if (p.style === "clone") {
          const cState = p.life < 22 ? (p.clonePose || "attack1") : "move";
          window.drawCharacterSprite(ctx, "naruto", 0, 88, Math.sign(p.vx || 1), cState, (48 - p.life) * 2, false, null, null, 0.45);
          ctx.restore();
          return;
        }
        if (p.style === "volleyball") {
          const r = p.radius || 26;
          ctx.rotate(p.spin || 0);
          // Outer speed aura
          ctx.globalCompositeOperation = "lighter";
          const ag = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.65);
          ag.addColorStop(0, p.color || "#2962ff");
          ag.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = ag;
          ctx.beginPath(); ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2); ctx.fill();
          // Solid spinning anime volleyball panels
          ctx.globalCompositeOperation = "source-over";
          ctx.fillStyle = "#fffde7";
          ctx.strokeStyle = "#111827";
          ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Colored stripe bands (blue/gold or cyan/white)
          ctx.strokeStyle = p.color || "#2962ff";
          ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(0, 0, r * 0.62, -0.5, 1.5); ctx.stroke();
          ctx.strokeStyle = p.color === "#00bcd4" ? "#00838f" : "#ff6f00";
          ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 2.2, 4.3); ctx.stroke();
          ctx.restore();
          return;
        }

        ctx.globalCompositeOperation = "lighter";
        ctx.shadowBlur = glow(30);
        ctx.shadowColor = p.color;

        if (p.style === "coffin") {
          // 3D Perspective Aizen Hado 90: Kurohitsugi Monolith + Glowing Seal Runes!
          ctx.globalCompositeOperation = "source-over";
          const rw = p.radius * 0.8;
          const rh = p.radius * 1.35;
          const grad = ctx.createLinearGradient(0, -rh, 0, rh);
          grad.addColorStop(0, "rgba(42, 6, 78, 0.94)");
          grad.addColorStop(0.5, "rgba(12, 2, 24, 0.96)");
          grad.addColorStop(1, "rgba(70, 10, 120, 0.9)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(-rw * 0.85, -rh);
          ctx.lineTo(rw * 0.85, -rh);
          ctx.lineTo(rw * 1.08, rh);
          ctx.lineTo(-rw * 1.08, rh);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "#e040fb";
          ctx.lineWidth = 5;
          ctx.stroke();

          // Glowing purple seal grid & cross beams
          ctx.globalCompositeOperation = "lighter";
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(-rw * 0.8, -rh * 0.9); ctx.lineTo(rw * 0.95, rh * 0.9);
          ctx.moveTo(rw * 0.8, -rh * 0.9); ctx.lineTo(-rw * 0.95, rh * 0.9);
          ctx.moveTo(-rw, 0); ctx.lineTo(rw, 0);
          ctx.stroke();
        } else if (p.style === "icewall") {
          // Multi-Faceted Translucent Todoroki Crystal Ice Glacier (zero heavy shadowBlur per-spire!)
          ctx.shadowBlur = 0;
          ctx.globalCompositeOperation = "source-over";
          const r = p.radius;
          const spikes = [
            [-r * 1.35, r * 0.9, -r * 0.95, -r * 1.15, -r * 0.45, r * 0.9],
            [-r * 0.95, r * 0.9, -r * 0.48, -r * 1.75, -r * 0.02, r * 0.9],
            [-r * 0.45, r * 0.9, 0, -r * 2.35, r * 0.48, r * 0.9],
            [r * 0.02, r * 0.9, r * 0.56, -r * 1.85, r * 1.02, r * 0.9],
            [r * 0.48, r * 0.9, r * 1.04, -r * 1.2, r * 1.42, r * 0.9],
          ];
          // Ground frost fog halo
          const mist = ctx.createRadialGradient(0, r * 0.75, 10, 0, r * 0.75, r * 1.6);
          mist.addColorStop(0, "rgba(220, 252, 255, 0.75)");
          mist.addColorStop(0.5, "rgba(64, 196, 255, 0.35)");
          mist.addColorStop(1, "rgba(0, 140, 255, 0)");
          ctx.fillStyle = mist;
          ctx.beginPath(); ctx.ellipse(0, r * 0.75, r * 1.65, r * 0.45, 0, 0, Math.PI * 2); ctx.fill();

          spikes.forEach((s, idx) => {
            const g = ctx.createLinearGradient(s[2], s[3], s[2], s[1]);
            g.addColorStop(0, "#ffffff");
            g.addColorStop(0.28, idx === 2 ? "#b8f8ff" : "#80e8ff");
            g.addColorStop(0.68, "#1898e8");
            g.addColorStop(1, "#003d7a");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); ctx.lineTo(s[4], s[5]);
            ctx.closePath();
            ctx.fill();
            // Bright crystal facet ridge (left half lit)
            ctx.fillStyle = "rgba(255, 255, 255, 0.38)";
            ctx.beginPath();
            ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); ctx.lineTo((s[0] + s[4]) * 0.5, s[1]);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = "#e0ffff";
            ctx.lineWidth = 2.8;
            ctx.stroke();
          });
          // Crystalline snow glints
          ctx.fillStyle = "#ffffff";
          for (let k = 0; k < 8; k++) {
            const sx = Math.sin(k * 2.1 + p.life * 0.2) * r * 1.2;
            const sy = -r * 0.2 - ((k * 37 + p.life * 4) % (r * 1.9));
            ctx.fillRect(sx - 2, sy - 6, 4, 12);
            ctx.fillRect(sx - 6, sy - 2, 12, 4);
          }
        } else if (p.style === "pillar") {
          // Kirin Jagged Sky Lightning Dragon OR Amaterasu Roaring Black Flames!
          const isBlackFlame = p.coreColor === "#09090d";
          const pw = p.radius * 1.35;
          if (isBlackFlame) {
            ctx.globalCompositeOperation = "source-over";
            for (let k = 0; k < 6; k++) {
              const fx = (k - 2.5) * (pw * 0.22);
              const fh = 190 + Math.sin(p.life * 0.8 + k) * 45;
              ctx.fillStyle = "#ff1744";
              ctx.beginPath();
              ctx.moveTo(fx - 24, 95); ctx.quadraticCurveTo(fx, 95 - fh * 1.15, fx + 24, 95);
              ctx.fill();
              ctx.fillStyle = "#08080c";
              ctx.beginPath();
              ctx.moveTo(fx - 15, 95); ctx.quadraticCurveTo(fx, 95 - fh * 0.95, fx + 15, 95);
              ctx.fill();
            }
          } else {
            // Blazing Kirin Sky Lightning Pillar + Branching Bolts!
            ctx.fillStyle = p.color;
            ctx.fillRect(-pw * 0.5, -420, pw, 540);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(-pw * 0.25, -420, pw * 0.5, 540);
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 5;
            for (let b = 0; b < 4; b++) {
              ctx.beginPath();
              ctx.moveTo((b - 1.5) * 28, -420);
              for (let y = -340; y <= 110; y += 70) {
                ctx.lineTo((b - 1.5) * 28 + Math.sin(y + p.life * 2 + b) * 46, y);
              }
              ctx.stroke();
            }
          }
        } else if (p.style === "saucer") {
          ctx.rotate(p.spin * 0.1 || 0);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.radius * 1.55, p.radius * 0.34, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 4;
          ctx.stroke();
        } else if (p.style === "sakura") {
          // Dense swirling storm of 22 individual pink Senbonzakura blade petals!
          ctx.rotate(p.spin || 0);
          for (let k = 0; k < 22; k++) {
            const ang = (k / 22) * Math.PI * 2 + (k % 3) * 0.2;
            const dist = p.radius * (0.2 + (k % 5) * 0.22);
            ctx.save();
            ctx.translate(Math.cos(ang) * dist, Math.sin(ang) * dist);
            ctx.rotate(ang + 0.7);
            ctx.fillStyle = k % 3 === 0 ? "#ffffff" : "#ff80ab";
            ctx.beginPath();
            ctx.ellipse(0, 0, 11, 3.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        } else if (p.style === "getsuga") {
          const isBlack = p.coreColor === "#000000";
          ctx.scale(Math.sign(p.vx || 1), 1);
          // Outer blazing reiatsu aura wave
          ctx.shadowBlur = glow(isBlack ? 38 : 28);
          ctx.shadowColor = isBlack ? "#ff1744" : p.color;
          ctx.fillStyle = isBlack ? "#ff1744" : p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.radius * 1.32, -Math.PI * 0.58, Math.PI * 0.58, false);
          ctx.arc(-p.radius * 0.48, 0, p.radius * 1.14, Math.PI * 0.52, -Math.PI * 0.52, true);
          ctx.closePath();
          ctx.fill();

          // Inner razor crescent (Pitch-black void core for Bankai Kuroi Getsuga, white-hot for Shikai!)
          ctx.globalCompositeOperation = isBlack ? "source-over" : "lighter";
          ctx.fillStyle = isBlack ? "#060409" : "#ffffff";
          ctx.beginPath();
          ctx.arc(p.radius * 0.04, 0, p.radius * 1.12, -Math.PI * 0.52, Math.PI * 0.52, false);
          ctx.arc(-p.radius * 0.34, 0, p.radius * 0.98, Math.PI * 0.46, -Math.PI * 0.46, true);
          ctx.closePath();
          ctx.fill();

          // Sharp blazing rim edge
          ctx.strokeStyle = isBlack ? "#ff1744" : "#ffffff";
          ctx.lineWidth = isBlack ? 7 : 5;
          ctx.stroke();

          // Crackling jagged lightning & trailing reiatsu ribbons behind crescent!
          ctx.strokeStyle = isBlack ? "#ff1744" : p.color;
          ctx.lineWidth = isBlack ? 4.5 : 3.5;
          for (let k = -3; k <= 3; k++) {
            const ky = k * p.radius * 0.28;
            ctx.beginPath();
            ctx.moveTo(-p.radius * 0.05, ky);
            ctx.lineTo(-p.radius * 0.62, ky + Math.sin(p.life * 1.4 + k * 2.1) * 18);
            ctx.lineTo(-p.radius * 1.38, ky + Math.cos(p.life * 1.2 + k) * 24);
            ctx.stroke();
          }
          if (isBlack) {
            ctx.strokeStyle = "#08040b";
            ctx.lineWidth = 3;
            for (let k = -2; k <= 2; k++) {
              const ky = k * p.radius * 0.35;
              ctx.beginPath();
              ctx.moveTo(-p.radius * 0.12, ky);
              ctx.lineTo(-p.radius * 1.05, ky + Math.sin(p.life * 1.8 + k * 3) * 14);
              ctx.stroke();
            }
          }
        } else if (p.style === "shuriken") {
          ctx.rotate(p.spin || 0);
          ctx.fillStyle = "rgba(180, 248, 255, 0.92)";
          for (let k = 0; k < 4; k++) {
            ctx.rotate(Math.PI / 2);
            ctx.beginPath();
            ctx.moveTo(0, -14);
            ctx.quadraticCurveTo(p.radius * 0.82, -p.radius * 0.48, p.radius * 1.62, 0);
            ctx.quadraticCurveTo(p.radius * 0.82, p.radius * 0.48, 0, 14);
            ctx.fill();
          }
          const core = ctx.createRadialGradient(0, 0, 4, 0, 0, p.radius * 0.68);
          core.addColorStop(0, "#ffffff");
          core.addColorStop(0.55, "#00e5ff");
          core.addColorStop(1, "rgba(0,229,255,0)");
          ctx.fillStyle = core;
          ctx.beginPath(); ctx.arc(0, 0, p.radius * 0.68, 0, Math.PI * 2); ctx.fill();
        } else if (p.style === "airforce") {
          ctx.scale(Math.sign(p.vx || 1), 1);
          [0, -16, -32].forEach((ox, idx) => {
            ctx.strokeStyle = idx === 0 ? "#ffffff" : p.color;
            ctx.lineWidth = 8 - idx * 2;
            ctx.beginPath();
            ctx.ellipse(ox, 0, p.radius * (0.45 - idx * 0.08), p.radius * (1.2 - idx * 0.2), 0, 0, Math.PI * 2);
            ctx.stroke();
          });
        } else {
          // Layered swirling energy orb (Hollow Purple / Blue / Red / Death Ball / Fireball!)
          const grad = ctx.createRadialGradient(0, 0, p.radius * 0.1, 0, 0, p.radius * 1.45);
          grad.addColorStop(0, "#ffffff");
          grad.addColorStop(0.32, p.coreColor || p.color);
          grad.addColorStop(0.68, p.color);
          grad.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, p.radius * 1.45, 0, Math.PI * 2);
          ctx.fill();

          // Orbiting concentric spatial distortion rings & crackling arcs!
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 3.5;
          ctx.rotate(p.spin || 0);
          ctx.beginPath(); ctx.arc(0, 0, p.radius * 0.88, 0, Math.PI * 1.3); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, 0, p.radius * 0.62, Math.PI, Math.PI * 2.15); ctx.stroke();
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.ellipse(0, 0, p.radius * 1.25, p.radius * 0.45, 0.6, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
      });

      // 5. Black Flash Jagged Black-Crimson Spatial Cracks!
      this.blackFlashes.forEach((bf) => {
        const t = bf.life / bf.maxLife;
        ctx.save();
        ctx.globalAlpha = t;
        bf.branches.forEach((pts) => {
          ctx.beginPath();
          pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
          ctx.strokeStyle = "#ff1744";
          ctx.shadowBlur = glow(22);
          ctx.shadowColor = "#ff1744";
          ctx.lineWidth = 14 * t;
          ctx.stroke();
          ctx.strokeStyle = "#08080c";
          ctx.shadowBlur = 0;
          ctx.lineWidth = 6 * t;
          ctx.stroke();
        });
        ctx.restore();
      });

      // 6. Razor-Sharp Tapered Anime Crescent Slash Scars!
      this.slashes.forEach((s) => {
        const t = s.life / s.maxLife;
        const rOut = s.radius * (1.06 - t * 0.08);
        const rIn = rOut - (16 + s.radius * 0.12) * t;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.translate(s.x, s.y);
        ctx.scale(s.facing, 1);
        ctx.rotate(s.angleOffset);
        ctx.globalAlpha = Math.min(1, t * 1.35);
        ctx.shadowBlur = glow(20);
        ctx.shadowColor = s.color;

        // Tapered crescent blade polygon (sharp needle tips, thick glowing center!)
        ctx.beginPath();
        const span = Math.PI * 0.52;
        const steps = 12;
        for (let i = 0; i <= steps; i++) {
          const a = -span + (span * 2 * i) / steps;
          const px = Math.cos(a) * rOut;
          const py = Math.sin(a) * rOut;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        for (let i = steps; i >= 0; i--) {
          const a = -span + (span * 2 * i) / steps;
          const taper = Math.sin((i / steps) * Math.PI);
          const ri = rOut - (rOut - rIn) * taper;
          ctx.lineTo(Math.cos(a) * ri, Math.sin(a) * ri);
        }
        ctx.closePath();
        ctx.fillStyle = s.color;
        ctx.fill();

        // Razor white inner blade edge
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const a = -span * 0.85 + (span * 1.7 * i) / steps;
          const px = Math.cos(a) * (rOut - 1);
          const py = Math.sin(a) * (rOut - 1);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        for (let i = steps; i >= 0; i--) {
          const a = -span * 0.85 + (span * 1.7 * i) / steps;
          const taper = Math.sin((i / steps) * Math.PI);
          const ri = (rOut - 1) - (rOut - rIn) * 0.48 * taper;
          ctx.lineTo(Math.cos(a) * ri, Math.sin(a) * ri);
        }
        ctx.closePath();
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.restore();
      });

      // 6.5 Manga 8-Point Impact Starbursts & Cross Hit Flares!
      this.hitFlashes.forEach((hf) => {
        const t = hf.life / hf.maxLife;
        const grow = 1 - t;
        const r = hf.maxR * (0.45 + grow * 0.65);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.translate(hf.x, hf.y);
        ctx.rotate(hf.rot);
        ctx.globalAlpha = Math.min(1, t * 1.6);

        // Colored jagged 8-point anime impact star
        const spikes = hf.heavy ? 8 : 6;
        ctx.beginPath();
        for (let i = 0; i < spikes * 2; i++) {
          const ang = (i / (spikes * 2)) * Math.PI * 2;
          const rad = i % 2 === 0 ? r * (i % 4 === 0 ? 1.15 : 0.78) : r * 0.22;
          const px = Math.cos(ang) * rad;
          const py = Math.sin(ang) * rad;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = hf.color;
        ctx.fill();

        // White-hot inner cross-star core
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2;
          const rad = i % 2 === 0 ? r * 0.78 : r * 0.14;
          const px = Math.cos(ang) * rad;
          const py = Math.sin(ang) * rad;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.restore();
      });

      // 7. Shockwave Rings
      this.rings.forEach((r) => {
        const t = r.life / r.maxLife;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = t;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = r.width * t;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // 8. Sparks & Rubble Particles
      this.particles.forEach((p) => {
        const t = p.life / p.maxLife;
        ctx.save();
        ctx.globalCompositeOperation = p.spark ? "lighter" : "source-over";
        ctx.globalAlpha = Math.min(1, t * 1.45);
        ctx.fillStyle = p.color;
        if (p.spark) {
          ctx.translate(p.x, p.y);
          ctx.rotate(Math.atan2(p.vy, p.vx));
          ctx.fillRect(-p.size * 1.9, -p.size * 0.35, p.size * 3.8, p.size * 0.7);
        } else {
          ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
        }
        ctx.restore();
      });

      // 9. Demon Slayer / JJK Sumi-e Ink Brush Skill Callouts & Crisp Arcade Floating Damage Numbers!
      this.floatingTexts.forEach((ft) => {
        const t = ft.life / ft.maxLife;
        const pop = t > 0.82 ? 1 + (t - 0.82) * 3.2 : 1;
        const isDmgNum = /-\d+/.test(ft.text);
        const isCallout = !isDmgNum && ft.text.length >= 2;
        ctx.save();
        ctx.globalAlpha = Math.min(1, t * 1.7);
        ctx.translate(ft.x, ft.y);
        ctx.scale(pop, pop);

        const fontSize = Math.round((isCallout ? 32 : 28) * ft.scale);
        ctx.font = isDmgNum
          ? `900 ${fontSize}px "PingFang HK", "Noto Sans TC", "Microsoft JhengHei", system-ui, sans-serif`
          : `900 ${fontSize}px "Yuji Mai", "Yuji Boku", "Kaiti TC", "STKaiti", "Noto Serif TC", serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        if (isCallout) {
          // Sweeping Sumi-e black ink brush stroke behind move callout!
          const tw = Math.max(120, ft.text.length * fontSize * 0.92);
          const halfW = tw * 0.58;
          const halfH = fontSize * 0.62;
          ctx.fillStyle = "rgba(8, 6, 12, 0.84)";
          ctx.beginPath();
          ctx.moveTo(-halfW - 22, -halfH * 0.45);
          ctx.quadraticCurveTo(-halfW * 0.3, -halfH * 1.15, halfW + 18, -halfH * 0.62);
          ctx.lineTo(halfW + 30, -halfH * 0.1);
          ctx.quadraticCurveTo(halfW * 0.25, halfH * 1.12, -halfW - 14, halfH * 0.65);
          ctx.closePath();
          ctx.fill();

          // Vermilion / theme ink brush accent slash & ink splatter droplets
          ctx.strokeStyle = ft.color;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-halfW - 10, halfH * 0.58);
          ctx.lineTo(halfW + 14, halfH * 0.42);
          ctx.stroke();

          ctx.fillStyle = ft.color;
          ctx.beginPath();
          ctx.arc(-halfW - 14, -halfH * 0.25, 4, 0, Math.PI * 2);
          ctx.arc(halfW + 18, halfH * 0.2, 3.2, 0, Math.PI * 2);
          ctx.arc(halfW + 6, -halfH * 0.72, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.lineWidth = isCallout ? 8 : 6;
        ctx.lineJoin = "round";
        ctx.strokeStyle = "#06040a";
        ctx.strokeText(ft.text, 0, 0);
        ctx.fillStyle = isCallout ? "#fffdf5" : ft.color;
        ctx.fillText(ft.text, 0, 0);
        if (isCallout) {
          ctx.strokeStyle = ft.color;
          ctx.lineWidth = 1.6;
          ctx.strokeText(ft.text, 0, 0);
        }
        ctx.restore();
      });
    }

    drawGiantSummon(ctx, s) {
      const prog = s.age / s.maxLife;
      const fadeIn = Math.min(1, s.age / 10);
      const fadeOut = s.life < 12 ? s.life / 12 : 1;
      const alpha = fadeIn * fadeOut;

      ctx.save();
      ctx.globalAlpha = alpha;

      if (s.type === "susanoo_itachi" || s.type === "susanoo_sasuke") {
        // === TOWERING 420px ETHEREAL SAMURAI TITAN (SUSANOO!) ===
        const isItachi = s.type === "susanoo_itachi";
        const mainCol = isItachi ? "#ff5500" : "#8c1aff";
        const brightCol = isItachi ? "#ffd466" : "#e080ff";
        const eyeCol = isItachi ? "#fff59d" : "#00ffff";

        ctx.translate(s.x, s.y);
        ctx.scale(s.facing || 1, 1);
        ctx.globalCompositeOperation = "lighter";
        ctx.shadowBlur = glow(38);
        ctx.shadowColor = mainCol;

        // Rising spectral flame cloak & ribcage torso
        const torsoGrad = ctx.createLinearGradient(0, -390, 0, 0);
        torsoGrad.addColorStop(0, brightCol);
        torsoGrad.addColorStop(0.55, mainCol);
        torsoGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = torsoGrad;
        ctx.globalAlpha = alpha * 0.45;
        ctx.beginPath();
        ctx.moveTo(-135, 0);
        ctx.quadraticCurveTo(-155, -210, -95, -310);
        ctx.lineTo(95, -310);
        ctx.quadraticCurveTo(155, -210, 135, 0);
        ctx.closePath();
        ctx.fill();

        // Armored Samurai Shoulder Pauldrons & Spectral Ribs
        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = brightCol;
        ctx.lineWidth = 6;
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          ctx.arc(-96, -265 + k * 24, 58 - k * 6, Math.PI * 0.8, Math.PI * 1.65);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(96, -265 + k * 24, 58 - k * 6, -Math.PI * 0.65, Math.PI * 0.2);
          ctx.stroke();
        }
        for (let r = 0; r < 4; r++) {
          const ry = -195 + r * 36;
          ctx.beginPath();
          ctx.moveTo(-88 + r * 6, ry);
          ctx.quadraticCurveTo(0, ry + 18, 88 - r * 6, ry);
          ctx.stroke();
        }

        // Horned Tengu Samurai Kabuto Helmet & Glowing Demon Eyes!
        ctx.fillStyle = mainCol;
        ctx.beginPath();
        ctx.moveTo(-58, -320);
        ctx.lineTo(-42, -395);
        ctx.lineTo(-10, -370);
        ctx.lineTo(0, -430);
        ctx.lineTo(10, -370);
        ctx.lineTo(42, -395);
        ctx.lineTo(58, -320);
        ctx.lineTo(36, -285);
        ctx.lineTo(-36, -285);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = eyeCol;
        ctx.beginPath();
        ctx.moveTo(-30, -342); ctx.lineTo(-8, -334); ctx.lineTo(-24, -324); ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(30, -342); ctx.lineTo(8, -334); ctx.lineTo(24, -324); ctx.closePath(); ctx.fill();

        if (isItachi) {
          // Left hand: Glowing Hexagonal YATA MIRROR Shield!
          ctx.save();
          ctx.translate(-120, -175);
          ctx.fillStyle = "rgba(255, 190, 80, 0.32)";
          ctx.strokeStyle = "#fff59d";
          ctx.lineWidth = 6;
          ctx.beginPath();
          for (let h = 0; h < 6; h++) {
            const ha = (h / 6) * Math.PI * 2;
            const hx = Math.cos(ha) * 62, hy = Math.sin(ha) * 76;
            if (h === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
          }
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();

          // Right hand: COLOSSAL FLAMING TOTSUKA BLADE swinging violently downward!
          const swingP = Math.max(0, Math.min(1, (prog - 0.25) / 0.35));
          const bladeAng = -1.75 + swingP * 2.55;
          ctx.save();
          ctx.translate(108, -225);
          ctx.rotate(bladeAng);
          ctx.fillStyle = "#ff6d00";
          ctx.strokeStyle = "#fff9c4";
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(-16, 0); ctx.lineTo(16, 0); ctx.lineTo(24, -270); ctx.lineTo(0, -335); ctx.lineTo(-24, -270);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.moveTo(-7, -10); ctx.lineTo(7, -10); ctx.lineTo(10, -250); ctx.lineTo(0, -310); ctx.lineTo(-10, -250);
          ctx.closePath(); ctx.fill();
          ctx.restore();
        } else {
          // Sasuke Susanoo: Colossal Spectral Wings flaring behind!
          ctx.strokeStyle = brightCol;
          ctx.lineWidth = 7;
          [-1, 1].forEach((dir) => {
            for (let w = 0; w < 4; w++) {
              ctx.beginPath();
              ctx.moveTo(dir * 85, -245 + w * 22);
              ctx.quadraticCurveTo(dir * (210 + w * 25), -350 + w * 40, dir * (280 - w * 18), -180 + w * 35);
              ctx.stroke();
            }
          });
        }
      } else if (s.type === "kirin_dragon") {
        // === COLOSSAL SKY-DIVING ELECTRIC KIRIN LIGHTNING DRAGON! ===
        const diveY = -420 + Math.min(1, prog * 2.2) * 430;
        ctx.translate(s.x, s.y + diveY);
        ctx.globalCompositeOperation = "lighter";
        ctx.shadowBlur = glow(45);
        ctx.shadowColor = "#00e5ff";

        ctx.strokeStyle = "#00e5ff";
        ctx.lineWidth = 46;
        ctx.beginPath();
        ctx.moveTo(0, -520);
        ctx.quadraticCurveTo(-55, -340, 28, -170);
        ctx.quadraticCurveTo(-24, -80, 0, -20);
        ctx.stroke();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 18;
        ctx.stroke();

        ctx.fillStyle = "#00e5ff";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-64, -120);
        ctx.lineTo(-92, -210);
        ctx.lineTo(-32, -140);
        ctx.lineTo(0, -165);
        ctx.lineTo(32, -140);
        ctx.lineTo(92, -210);
        ctx.lineTo(64, -120);
        ctx.lineTo(48, -28);
        ctx.lineTo(0, 42);
        ctx.lineTo(-48, -28);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(-36, -86); ctx.lineTo(-10, -70); ctx.lineTo(-28, -58); ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(36, -86); ctx.lineTo(10, -70); ctx.lineTo(28, -58); ctx.closePath(); ctx.fill();
        ctx.lineWidth = 4;
        for (let b = 0; b < 8; b++) {
          const ang = (b / 8) * Math.PI * 2 + s.age * 0.15;
          ctx.beginPath();
          ctx.moveTo(0, -50);
          ctx.lineTo(Math.cos(ang) * 95, -50 + Math.sin(ang) * 85);
          ctx.lineTo(Math.cos(ang + 0.2) * 165, -50 + Math.sin(ang - 0.15) * 145);
          ctx.stroke();
        }
      } else if (s.type === "kurama") {
        // === ANIME-GRADE NINE-TAILS CHAKRA BEAST AVATAR (KURAMA + BIJUUDAMA!) ===
        ctx.translate(s.x, s.y);
        ctx.scale(s.facing || 1, 1);
        const rise = Math.min(1, prog * 3.8);
        const roar = Math.sin(s.age * 0.35) * 8;
        ctx.translate(0, (1 - rise) * 120);

        // 1. Ground chakra shockwave & fiery base aura
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const baseGlow = ctx.createRadialGradient(0, -150, 20, 0, -150, 320);
        baseGlow.addColorStop(0, "rgba(255, 220, 60, 0.52)");
        baseGlow.addColorStop(0.5, "rgba(255, 90, 0, 0.28)");
        baseGlow.addColorStop(1, "rgba(255, 40, 0, 0)");
        ctx.fillStyle = baseGlow;
        ctx.beginPath(); ctx.arc(0, -150, 320, 0, Math.PI * 2); ctx.fill();

        // 2. Nine sweeping tapered flaming tails (multi-layered golden-orange + white-hot core!)
        for (let k = 0; k < 9; k++) {
          const frac = (k / 8) - 0.5;
          const baseAng = -Math.PI * 0.62 + frac * Math.PI * 0.92;
          const w1 = Math.sin(s.age * 0.24 + k * 0.85) * 34;
          const w2 = Math.cos(s.age * 0.2 + k * 1.15) * 46;
          const bx = -45, by = -115;
          const mx = bx + Math.cos(baseAng) * 175 + w1 * 0.5;
          const my = by + Math.sin(baseAng) * 150 + w1;
          const tx = bx + Math.cos(baseAng + frac * 0.22) * 355 + w2 * 0.4;
          const ty = by + Math.sin(baseAng - 0.08) * 285 + w2;
          const perpX = -Math.sin(baseAng), perpY = Math.cos(baseAng);

          ctx.shadowBlur = glow(28);
          ctx.shadowColor = "#ff5722";
          ctx.fillStyle = k % 2 === 0 ? "rgba(255, 110, 0, 0.72)" : "rgba(255, 175, 0, 0.78)";
          ctx.beginPath();
          ctx.moveTo(bx + perpX * 22, by + perpY * 22);
          ctx.quadraticCurveTo(mx + perpX * 30, my + perpY * 30, tx, ty);
          ctx.quadraticCurveTo(mx - perpX * 26, my - perpY * 26, bx - perpX * 22, by - perpY * 22);
          ctx.closePath();
          ctx.fill();

          // White-gold flame core ribbon inside each tail
          ctx.strokeStyle = "#fff9c4";
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.quadraticCurveTo(mx, my, tx, ty);
          ctx.stroke();
        }

        // 3. Massive spectral chakra torso & fiery mane shoulders
        const bodyGrad = ctx.createLinearGradient(0, -340, 0, 0);
        bodyGrad.addColorStop(0, "rgba(255, 224, 70, 0.85)");
        bodyGrad.addColorStop(0.5, "rgba(255, 115, 0, 0.65)");
        bodyGrad.addColorStop(1, "rgba(220, 40, 0, 0.12)");
        ctx.fillStyle = bodyGrad;
        ctx.strokeStyle = "#fff176";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-135, 0);
        ctx.quadraticCurveTo(-155, -145, -105, -245);
        ctx.lineTo(-45, -280);
        ctx.lineTo(55, -250);
        ctx.quadraticCurveTo(125, -155, 115, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Black chakra seal markings along Kurama's shoulders (KCM aesthetic!)
        ctx.globalCompositeOperation = "source-over";
        ctx.strokeStyle = "rgba(20, 8, 0, 0.72)";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-88, -195); ctx.quadraticCurveTo(-35, -172, 18, -195);
        ctx.moveTo(-98, -155); ctx.quadraticCurveTo(-30, -135, 32, -160);
        ctx.stroke();

        // 4. Sculpted Ferocious Kurama Fox Beast Head (Swept ears, flame fur, snarling fanged jaws!)
        ctx.save();
        ctx.translate(15, -255 + roar * 0.4);
        ctx.globalCompositeOperation = "lighter";
        ctx.shadowBlur = glow(32);
        ctx.shadowColor = "#ff6d00";

        // Twin long swept-back curved fox ears (left & right with glowing crimson-gold inner fire)
        [[-85, -15, -210, -145, -110, -68], [-25, -35, -125, -175, -12, -82]].forEach((e) => {
          ctx.fillStyle = "rgba(255, 125, 0, 0.85)";
          ctx.strokeStyle = "#fff59d";
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.moveTo(e[0], e[1]);
          ctx.quadraticCurveTo((e[0] + e[2]) * 0.5 - 12, (e[1] + e[3]) * 0.5 - 24, e[2], e[3]);
          ctx.quadraticCurveTo((e[2] + e[4]) * 0.5 + 15, (e[3] + e[5]) * 0.5 + 8, e[4], e[5]);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        });

        // Upper snout, brow & jagged flame-fur cheeks
        const headGrad = ctx.createLinearGradient(-110, -90, 150, 40);
        headGrad.addColorStop(0, "rgba(255, 105, 0, 0.92)");
        headGrad.addColorStop(0.55, "rgba(255, 196, 0, 0.9)");
        headGrad.addColorStop(1, "rgba(255, 245, 157, 0.95)");
        ctx.fillStyle = headGrad;
        ctx.strokeStyle = "#fff9c4";
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(-98, 22);
        ctx.lineTo(-132, -8); ctx.lineTo(-96, -24);
        ctx.lineTo(-124, -56); ctx.lineTo(-76, -68);
        ctx.lineTo(-18, -88); // crown
        ctx.lineTo(54, -62);  // furious brow ridge
        ctx.lineTo(148, -28); // snarling upper muzzle tip
        ctx.lineTo(126, 4);   // upper jaw lip
        ctx.lineTo(42, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Lower roaring jaw hinged open!
        const jawOpen = 18 + Math.abs(roar) * 1.4;
        ctx.beginPath();
        ctx.moveTo(-55, 22);
        ctx.lineTo(42, 16);
        ctx.lineTo(132, 34 + jawOpen);
        ctx.lineTo(112, 62 + jawOpen);
        ctx.lineTo(12, 58 + jawOpen * 0.5);
        ctx.lineTo(-78, 44);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Dark blazing inner mouth + razor-sharp white fangs!
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = "#1a0308";
        ctx.beginPath();
        ctx.moveTo(22, 4);
        ctx.lineTo(128, 2);
        ctx.lineTo(118, 44 + jawOpen);
        ctx.lineTo(20, 36 + jawOpen * 0.5);
        ctx.closePath();
        ctx.fill();

        // Upper & lower rows of vicious white fangs
        ctx.fillStyle = "#ffffff";
        [[112, 3, 122, 24, 102, 5], [88, 4, 96, 20, 79, 5], [64, 5, 70, 17, 56, 5],
         [104, 42 + jawOpen, 114, 22 + jawOpen, 94, 40 + jawOpen],
         [76, 39 + jawOpen * 0.85, 84, 23 + jawOpen * 0.85, 67, 38 + jawOpen * 0.85]].forEach((f) => {
          ctx.beginPath();
          ctx.moveTo(f[0], f[1]); ctx.lineTo(f[2], f[3]); ctx.lineTo(f[4], f[5]);
          ctx.closePath(); ctx.fill();
        });

        // Glowing crimson vertical-slit Kurama demon eye + black outline + trailing flame wisp!
        ctx.fillStyle = "#0a0202";
        ctx.beginPath();
        ctx.moveTo(14, -44); ctx.lineTo(74, -26); ctx.lineTo(54, -8); ctx.lineTo(10, -20);
        ctx.closePath(); ctx.fill();
        ctx.shadowBlur = glow(22); ctx.shadowColor = "#ff1744";
        ctx.fillStyle = "#ff1744";
        ctx.beginPath();
        ctx.moveTo(20, -40); ctx.lineTo(66, -26); ctx.lineTo(50, -12); ctx.lineTo(16, -22);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#0a0000";
        ctx.fillRect(42, -36, 5, 22); // demonic vertical slit pupil!
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(36, -33, 5, 5);

        // 5. Charging Swirling Tailed Beast Bomb (尾獸玉) right inside Kurama's roaring jaws!
        const bombR = 26 + Math.sin(s.age * 0.5) * 6 + prog * 28;
        ctx.globalCompositeOperation = "source-over";
        ctx.shadowBlur = glow(36); ctx.shadowColor = "#d500f9";
        const bGrad = ctx.createRadialGradient(132, 22 + jawOpen * 0.45, 4, 132, 22 + jawOpen * 0.45, bombR);
        bGrad.addColorStop(0, "#ffffff");
        bGrad.addColorStop(0.28, "#ff1744");
        bGrad.addColorStop(0.65, "#4a0072");
        bGrad.addColorStop(1, "#090014");
        ctx.fillStyle = bGrad;
        ctx.beginPath();
        ctx.arc(132, 22 + jawOpen * 0.45, bombR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ff80ab";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(132, 22 + jawOpen * 0.45, bombR * 1.18, s.age * 0.3, s.age * 0.3 + Math.PI * 1.3);
        ctx.stroke();
        ctx.restore();

        // 6. Giant spectral clawed chakra forepaw slamming down in foreground!
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = "rgba(255, 145, 0, 0.78)";
        ctx.strokeStyle = "#fff59d";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(65, -135); ctx.lineTo(148, -95); ctx.lineTo(192, -35);
        ctx.lineTo(156, -24); ctx.lineTo(175, -8); ctx.lineTo(132, -16);
        ctx.lineTo(145, 2); ctx.lineTo(95, -18); ctx.lineTo(52, -75);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (s.type === "todoroki_glacier") {
        // === TODOROKI HEAVEN-PIERCING CASCADING CRYSTAL GLACIER WAVE! ===
        ctx.save();
        const dir = s.facing || 1;
        for (let k = 0; k < 7; k++) {
          const delay = k * 0.08;
          const localP = Math.max(0, Math.min(1, (prog - delay) * 3.8));
          if (localP <= 0) continue;
          const gx = s.x + dir * (45 + k * 66);
          const gh = (115 + k * 34 + (k % 2) * 38) * localP;
          const gw = 34 + k * 7;
          const tilt = dir * (18 + k * 7);

          // Sub-zero mist cloud at spire base
          ctx.globalCompositeOperation = "lighter";
          const fog = ctx.createRadialGradient(gx, s.y - 10, 6, gx, s.y - 10, gw * 1.6);
          fog.addColorStop(0, "rgba(210, 250, 255, 0.55)");
          fog.addColorStop(1, "rgba(0, 180, 255, 0)");
          ctx.fillStyle = fog;
          ctx.beginPath(); ctx.ellipse(gx, s.y - 8, gw * 1.6, 22, 0, 0, Math.PI * 2); ctx.fill();

          // Translucent multi-faceted diamond ice spire
          ctx.globalCompositeOperation = "source-over";
          const ig = ctx.createLinearGradient(gx + tilt, s.y - gh, gx, s.y);
          ig.addColorStop(0, "#ffffff");
          ig.addColorStop(0.25, "#a6f4ff");
          ig.addColorStop(0.65, "#1ea4f0");
          ig.addColorStop(1, "#003c78");
          ctx.shadowBlur = 0;
          ctx.fillStyle = ig;
          ctx.beginPath();
          ctx.moveTo(gx - gw * 0.65, s.y);
          ctx.lineTo(gx - gw * 0.22 + tilt * 0.5, s.y - gh * 0.65);
          ctx.lineTo(gx + tilt, s.y - gh);
          ctx.lineTo(gx + gw * 0.42 + tilt * 0.4, s.y - gh * 0.52);
          ctx.lineTo(gx + gw * 0.72, s.y);
          ctx.closePath();
          ctx.fill();

          // Bright prism highlight facet
          ctx.fillStyle = "rgba(255,255,255,0.45)";
          ctx.beginPath();
          ctx.moveTo(gx - gw * 0.65, s.y);
          ctx.lineTo(gx + tilt, s.y - gh);
          ctx.lineTo(gx + gw * 0.05, s.y);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = "#e4ffff";
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }
        ctx.restore();
      } else if (s.type === "todoroki_inferno") {
        // === TODOROKI HELLFLAME ROARING SEA OF FIRE WAVE! ===
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const dir = s.facing || 1;
        const reach = Math.min(1, prog * 2.6) * 720;

        // Sweeping roaring flame sea pillars
        for (let k = 0; k < 11; k++) {
          const frac = k / 10;
          const fx = s.x + dir * (55 + frac * reach);
          const fh = (145 + Math.sin(s.age * 0.45 + k * 1.3) * 52 + (1 - frac) * 75) * (1 - prog * 0.35);
          const fw = 48 + (k % 3) * 18;
          const sway = Math.sin(s.age * 0.35 + k * 1.7) * 28 + dir * 24;

          ctx.shadowBlur = 0;
          const fg = ctx.createLinearGradient(fx, s.y, fx + sway, s.y - fh);
          fg.addColorStop(0, "rgba(255, 255, 220, 0.95)");
          fg.addColorStop(0.28, "rgba(255, 196, 0, 0.92)");
          fg.addColorStop(0.62, "rgba(255, 61, 0, 0.8)");
          fg.addColorStop(1, "rgba(180, 0, 0, 0)");
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.moveTo(fx - fw, s.y);
          ctx.quadraticCurveTo(fx - fw * 0.4, s.y - fh * 0.65, fx + sway, s.y - fh);
          ctx.quadraticCurveTo(fx + fw * 0.6 + sway * 0.4, s.y - fh * 0.55, fx + fw, s.y);
          ctx.closePath();
          ctx.fill();

          // White-hot turbulent inner flame tongue
          ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
          ctx.beginPath();
          ctx.moveTo(fx - fw * 0.42, s.y);
          ctx.quadraticCurveTo(fx + sway * 0.3, s.y - fh * 0.52, fx + sway * 0.75, s.y - fh * 0.72);
          ctx.quadraticCurveTo(fx + fw * 0.32, s.y - fh * 0.38, fx + fw * 0.42, s.y);
          ctx.closePath();
          ctx.fill();
        }
        // Rising fiery ember sparks
        for (let e = 0; e < 24; e++) {
          const ex = s.x + dir * (40 + ((e * 73 + s.age * 16) % Math.max(80, reach)));
          const ey = s.y - 20 - ((e * 41 + s.age * 9) % 240);
          ctx.fillStyle = e % 2 === 0 ? "#fff59d" : "#ff6d00";
          ctx.fillRect(ex, ey, 6, 6);
        }
        ctx.restore();
      } else if (s.type === "todoroki_flashfreeze") {
        // === TODOROKI ULTIMATE: FLASHFREEZE HEATWAVE (GLACIER TOMB -> BLUE-WHITE FLAME VORTEX -> STEAM DOME!) ===
        ctx.save();
        const cx = s.x;
        const cy = s.y;
        const phase2 = prog > 0.44;
        const p1 = Math.min(1, prog / 0.44);
        const p2 = phase2 ? Math.min(1, (prog - 0.44) / 0.56) : 0;

        // Phase 1: Massive Crystalline Glacier Cathedral entombing target!
        if (!phase2 || p2 < 0.35) {
          const iceAlpha = phase2 ? (1 - p2 / 0.35) : 1;
          ctx.globalAlpha = alpha * iceAlpha;
          for (let k = -3; k <= 3; k++) {
            const gx = cx + k * 42;
            const gh = (290 - Math.abs(k) * 44) * Math.min(1, p1 * 2.2);
            const gw = 46 - Math.abs(k) * 4;
            const tilt = k * 24;
            const ig = ctx.createLinearGradient(gx + tilt, cy - gh, gx, cy);
            ig.addColorStop(0, "#ffffff");
            ig.addColorStop(0.3, "#9ef7ff");
            ig.addColorStop(0.7, "#0091ea");
            ig.addColorStop(1, "#002f6c");
            ctx.shadowBlur = 0;
            ctx.fillStyle = ig;
            ctx.beginPath();
            ctx.moveTo(gx - gw, cy);
            ctx.lineTo(gx + tilt, cy - gh);
            ctx.lineTo(gx + gw, cy);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = "#e0ffff";
            ctx.lineWidth = 3;
            ctx.stroke();
          }
        }

        // Phase 2: Incandescent Blue-White & Crimson Flame Vortex + Blinding Superheated Steam Shockwave Dome!
        if (phase2) {
          ctx.globalCompositeOperation = "lighter";
          const domeR = 90 + p2 * 440;
          const domeGrad = ctx.createRadialGradient(cx, cy - 90, domeR * 0.08, cx, cy - 90, domeR);
          domeGrad.addColorStop(0, "rgba(255, 255, 255, 0.96)");
          domeGrad.addColorStop(0.28, "rgba(180, 248, 255, 0.85)");
          domeGrad.addColorStop(0.55, "rgba(255, 130, 30, 0.72)");
          domeGrad.addColorStop(0.82, "rgba(255, 40, 0, 0.38)");
          domeGrad.addColorStop(1, "rgba(255, 40, 0, 0)");
          ctx.fillStyle = domeGrad;
          ctx.beginPath();
          ctx.arc(cx, cy - 90, domeR, Math.PI, 0, false);
          ctx.lineTo(cx + domeR, cy + 12);
          ctx.lineTo(cx - domeR, cy + 12);
          ctx.closePath();
          ctx.fill();

          // Swirling Phosphor blue-white + crimson fire rings inside steam dome
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 10 * (1 - p2 * 0.7);
          ctx.beginPath(); ctx.ellipse(cx, cy - 60, domeR * 0.92, domeR * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = "#ff5722";
          ctx.lineWidth = 14 * (1 - p2 * 0.6);
          ctx.beginPath(); ctx.ellipse(cx, cy - 110, domeR * 0.72, domeR * 0.48, 0.2, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = "#40e0ff";
          ctx.lineWidth = 8 * (1 - p2 * 0.6);
          ctx.beginPath(); ctx.ellipse(cx, cy - 110, domeR * 0.72, domeR * 0.48, -0.2, 0, Math.PI * 2); ctx.stroke();

          // Shattered faceted crystal ice shrapnel flying outward!
          ctx.globalCompositeOperation = "source-over";
          for (let sh = 0; sh < 28; sh++) {
            const ang = -Math.PI + (sh / 27) * Math.PI;
            const dist = 50 + p2 * (260 + (sh % 5) * 85);
            const sx = cx + Math.cos(ang) * dist;
            const sy = cy - 75 + Math.sin(ang) * dist * 0.78;
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(ang + s.age * 0.25);
            ctx.fillStyle = sh % 3 === 0 ? "#ffffff" : "#80f3ff";
            ctx.beginPath();
            ctx.moveTo(0, -14); ctx.lineTo(9, 0); ctx.lineTo(0, 14); ctx.lineTo(-9, 0);
            ctx.closePath(); ctx.fill();
            ctx.restore();
          }
        }
        ctx.restore();
      } else if (s.type === "bakugo_howitzer") {
        // === BAKUGO ULTIMATE: HOWITZER IMPACT (AERIAL FIRE CYCLONE -> NUCLEAR MUSHROOM FIREBALL!) ===
        ctx.save();
        ctx.shadowBlur = 0;
        const cx = s.x;
        const cy = s.y;
        const detonate = prog >= 0.36;
        const p1 = Math.min(1, prog / 0.36);
        const p2 = detonate ? Math.min(1, (prog - 0.36) / 0.64) : 0;

        if (!detonate) {
          // Phase 1: Blazing supersonic cyclone funnel spinning violently downward!
          ctx.globalCompositeOperation = "lighter";
          const funnelTopY = cy - 410 + p1 * 90;
          for (let k = 0; k < 10; k++) {
            const frac = k / 9;
            const ry = funnelTopY + frac * (cy - funnelTopY - 25);
            const rx = (185 - frac * 125) * (0.7 + p1 * 0.45);
            const wobble = Math.sin(s.age * 0.75 + k * 1.1) * 26;
            ctx.strokeStyle = k % 3 === 0 ? "rgba(255, 255, 220, 0.9)" : k % 2 === 0 ? "rgba(255, 196, 0, 0.85)" : "rgba(255, 61, 0, 0.82)";
            ctx.lineWidth = 10 + (1 - frac) * 10;
            ctx.beginPath();
            ctx.ellipse(cx + wobble, ry, Math.max(12, rx), Math.max(8, rx * 0.26), 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          // Glowing central nitroglycerin vortex beam
          const vGrad = ctx.createLinearGradient(cx, funnelTopY, cx, cy);
          vGrad.addColorStop(0, "rgba(255, 120, 0, 0.08)");
          vGrad.addColorStop(0.55, "rgba(255, 210, 40, 0.55)");
          vGrad.addColorStop(1, "rgba(255, 255, 230, 0.92)");
          ctx.fillStyle = vGrad;
          ctx.beginPath();
          ctx.moveTo(cx - 135, funnelTopY);
          ctx.lineTo(cx + 135, funnelTopY);
          ctx.lineTo(cx + 28, cy - 18);
          ctx.lineTo(cx - 28, cy - 18);
          ctx.closePath();
          ctx.fill();

          // Spiraling cluster explosion sparks
          for (let sp = 0; sp < 18; sp++) {
            const a = s.age * 0.45 + sp * 0.9;
            const rad = 40 + (sp % 5) * 34;
            const sx = cx + Math.cos(a) * rad;
            const sy = cy - 45 - ((sp * 22 + s.age * 8) % 330);
            ctx.fillStyle = sp % 2 === 0 ? "#ffffff" : "#ffd600";
            ctx.fillRect(sx - 4, sy - 4, 8, 8);
          }
        } else {
          // Phase 2: Colossal Nuclear Howitzer Mushroom Fireball + Supersonic Shockwaves + Flying Magma Debris!
          const stemW = 70 + p2 * 75;
          const stemH = 140 + p2 * 240;
          const capR = 120 + p2 * 265;
          const capY = cy - stemH;

          // Dark billowing smoke rim behind fireball for anime contrast!
          ctx.globalCompositeOperation = "source-over";
          ctx.fillStyle = `rgba(28, 12, 8, ${0.72 * (1 - p2 * 0.55)})`;
          ctx.beginPath();
          ctx.ellipse(cx, capY + 25, capR * 1.14, capR * 0.62, 0, 0, Math.PI * 2);
          ctx.fill();

          // Blazing nuclear fire stem & incandescent mushroom dome
          ctx.globalCompositeOperation = "lighter";
          const stemGrad = ctx.createLinearGradient(cx, cy, cx, capY);
          stemGrad.addColorStop(0, "rgba(255, 255, 230, 0.96)");
          stemGrad.addColorStop(0.45, "rgba(255, 145, 0, 0.88)");
          stemGrad.addColorStop(1, "rgba(255, 40, 0, 0.65)");
          ctx.fillStyle = stemGrad;
          ctx.beginPath();
          ctx.moveTo(cx - stemW * 1.25, cy + 8);
          ctx.quadraticCurveTo(cx - stemW * 0.55, cy - stemH * 0.5, cx - stemW * 0.85, capY);
          ctx.lineTo(cx + stemW * 0.85, capY);
          ctx.quadraticCurveTo(cx + stemW * 0.55, cy - stemH * 0.5, cx + stemW * 1.25, cy + 8);
          ctx.closePath();
          ctx.fill();

          const capGrad = ctx.createRadialGradient(cx, capY, capR * 0.08, cx, capY, capR);
          capGrad.addColorStop(0, "rgba(255, 255, 245, 0.98)");
          capGrad.addColorStop(0.32, "rgba(255, 224, 60, 0.92)");
          capGrad.addColorStop(0.65, "rgba(255, 87, 0, 0.78)");
          capGrad.addColorStop(1, "rgba(200, 15, 0, 0)");
          ctx.fillStyle = capGrad;
          ctx.beginPath();
          ctx.ellipse(cx, capY, capR, capR * 0.68, 0, 0, Math.PI * 2);
          ctx.fill();

          // Triple supersonic pressure shockwave rings flattening outward!
          const ringR = 110 + p2 * 480;
          ctx.strokeStyle = `rgba(255, 255, 255, ${0.9 * (1 - p2 * 0.85)})`;
          ctx.lineWidth = Math.max(2, 16 * (1 - p2 * 0.75));
          ctx.beginPath(); ctx.ellipse(cx, cy - 32, ringR, ringR * 0.22, 0, 0, Math.PI * 2); ctx.stroke();

          ctx.strokeStyle = `rgba(255, 170, 0, ${0.85 * (1 - p2 * 0.8)})`;
          ctx.lineWidth = Math.max(2, 12 * (1 - p2 * 0.7));
          ctx.beginPath(); ctx.ellipse(cx, capY + 18, capR * 1.22, capR * 0.34, 0, 0, Math.PI * 2); ctx.stroke();

          // 22 blazing fiery debris & volcanic rocks rocketing outward!
          ctx.globalCompositeOperation = "source-over";
          for (let d = 0; d < 22; d++) {
            const ang = -Math.PI + (d / 21) * Math.PI;
            const dist = 60 + p2 * (300 + (d % 4) * 95);
            const dx = cx + Math.cos(ang) * dist;
            const dy = cy - 40 + Math.sin(ang) * dist * 0.9 + p2 * p2 * 130;
            ctx.fillStyle = d % 3 === 0 ? "#fff59d" : d % 2 === 0 ? "#ff6d00" : "#261612";
            ctx.fillRect(dx - 6, dy - 6, 12, 12);
          }
        }
        ctx.restore();
      } else if (s.type === "luffy_bajrang") {
        // === LUFFY GEAR 5: COLOSSAL BAJRANG GUN (HAKI-LIGHTNING GIANT SKY FIST!) ===
        ctx.save();
        const cx = s.x;
        const cy = s.y;
        const descent = Math.min(1, prog / 0.48);
        const impact = prog > 0.48 ? (prog - 0.48) / 0.52 : 0;
        const fistY = cy - 460 + descent * 340;
        const fistR = 132 + impact * 22;

        // Gear 5 swirling pure-white divine storm clouds above
        ctx.globalAlpha = alpha * 0.85;
        ctx.fillStyle = "#f2f6ff";
        for (let c = -3; c <= 3; c++) {
          ctx.beginPath();
          ctx.arc(cx + c * 62 + Math.sin(s.age * 0.2 + c) * 14, fistY - 115 + Math.abs(c) * 14, 58 - Math.abs(c) * 6, 0, Math.PI * 2);
          ctx.fill();
        }

        // Giant Armament-Haki Obsidian Fist with Fiery Crimson Aura Rim!
        ctx.fillStyle = "#12070c";
        ctx.strokeStyle = "#ff1744";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(cx, fistY, fistR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Sculpted giant knuckles + glowing crimson Haki highlights
        for (let k = -1.5; k <= 1.5; k += 1) {
          ctx.fillStyle = "#260a14";
          ctx.beginPath();
          ctx.ellipse(cx + k * 56, fistY + 56, 30, 44, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#ff5252";
          ctx.lineWidth = 3;
          ctx.stroke();
        }

        // Crackling Red-Black Conqueror's Haki Lightning Arcs radiating outward!
        ctx.globalCompositeOperation = "lighter";
        for (let b = 0; b < 8; b++) {
          const ang = (b / 8) * Math.PI * 2 + s.age * 0.12;
          const r1 = fistR * 0.85;
          const r2 = fistR + 95 + (b % 3) * 35;
          ctx.strokeStyle = b % 2 === 0 ? "#ff1744" : "#ffd600";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * r1, fistY + Math.sin(ang) * r1);
          ctx.lineTo(cx + Math.cos(ang + 0.18) * ((r1 + r2) * 0.52), fistY + Math.sin(ang + 0.18) * ((r1 + r2) * 0.52));
          ctx.lineTo(cx + Math.cos(ang - 0.12) * r2, fistY + Math.sin(ang - 0.12) * r2);
          ctx.stroke();
        }

        if (impact > 0) {
          const shockR = 120 + impact * 460;
          ctx.strokeStyle = `rgba(255, 255, 255, ${0.9 * (1 - impact)})`;
          ctx.lineWidth = Math.max(2, 16 * (1 - impact));
          ctx.beginPath(); ctx.ellipse(cx, cy - 20, shockR, shockR * 0.24, 0, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
      } else if (s.type === "zoro_enma") {
        // === ZORO: KING OF HELL ENMA DRAGON DAMNATION (EMERALD FLAMES + CONQUEROR'S DRAGON!) ===
        ctx.save();
        const cx = s.x;
        const cy = s.y - 110;
        const dir = s.facing || 1;

        // Coiling emerald-green & dark-violet demonic Haki dragon aura behind target
        ctx.globalCompositeOperation = "lighter";
        for (let k = 0; k < 12; k++) {
          const frac = k / 11;
          const dx = cx - dir * 180 + dir * frac * 380;
          const dy = cy - 90 + Math.sin(frac * 5.2 - s.age * 0.35) * 85;
          const rad = 28 + Math.sin(frac * Math.PI) * 52;
          const g = ctx.createRadialGradient(dx, dy, 4, dx, dy, rad);
          g.addColorStop(0, "rgba(230, 255, 240, 0.92)");
          g.addColorStop(0.42, "rgba(0, 230, 118, 0.8)");
          g.addColorStop(0.75, "rgba(130, 0, 220, 0.45)");
          g.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(dx, dy, rad, 0, Math.PI * 2); ctx.fill();
        }

        // Triple intersecting emerald-black Conqueror's Haki slash arcs!
        const slashAngles = [-0.62, 0.58, -0.08];
        slashAngles.forEach((a, idx) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(a);
          const len = (240 + idx * 40) * Math.min(1, prog * 3.2);
          ctx.strokeStyle = idx === 2 ? "#aa00ff" : "#00ff88";
          ctx.lineWidth = 14 - idx * 2;
          ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(len, 0); ctx.stroke();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(-len * 0.85, 0); ctx.lineTo(len * 0.85, 0); ctx.stroke();
          ctx.restore();
        });
        ctx.restore();
      } else if (s.type === "shanks_kamusari") {
        // === SHANKS: DIVINE DEPARTURE (神避 KAMUSARI — CRIMSON-BLACK CONQUEROR'S HAKI SHOCKWAVE!) ===
        ctx.save();
        const dir = s.facing || 1;
        const sweep = Math.min(1, prog * 2.2);
        const waveX = s.x + dir * (60 + sweep * 920);
        const waveY = s.y - 105;

        // Massive sweeping crimson-black crescent blade wave tearing across the entire arena!
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = "rgba(16, 2, 6, 0.88)";
        ctx.beginPath();
        ctx.arc(waveX, waveY, 210, dir > 0 ? -Math.PI * 0.48 : Math.PI * 0.52, dir > 0 ? Math.PI * 0.48 : Math.PI * 1.48);
        ctx.arc(waveX - dir * 82, waveY, 178, dir > 0 ? Math.PI * 0.44 : Math.PI * 1.44, dir > 0 ? -Math.PI * 0.44 : Math.PI * 0.56, true);
        ctx.closePath();
        ctx.fill();

        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = "#ff1744";
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.arc(waveX, waveY, 204, dir > 0 ? -Math.PI * 0.46 : Math.PI * 0.54, dir > 0 ? Math.PI * 0.46 : Math.PI * 1.46);
        ctx.stroke();

        ctx.strokeStyle = "#ff8a80";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(waveX + dir * 6, waveY, 210, dir > 0 ? -Math.PI * 0.42 : Math.PI * 0.58, dir > 0 ? Math.PI * 0.42 : Math.PI * 1.42);
        ctx.stroke();

        // Trailing crimson-black Conqueror's Haki lightning bolts tearing through the air!
        for (let b = 0; b < 9; b++) {
          const lx = s.x + dir * (40 + ((b * 115 + s.age * 28) % Math.max(120, Math.abs(waveX - s.x))));
          const ly = waveY + Math.sin(b * 2.1 + s.age * 0.4) * 145;
          ctx.strokeStyle = b % 3 === 0 ? "#ffffff" : "#ff1744";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx - dir * 34, ly + (b % 2 ? 26 : -26));
          ctx.lineTo(lx - dir * 72, ly + (b % 2 ? -14 : 14));
          ctx.stroke();
        }
        ctx.restore();
      } else if (s.type === "senbonzakura_pillars") {
        // === 12 TOWERING BANKAI GIANT KATANA MONOLITHS RISING & SHATTERING INTO PETALS! ===
        ctx.globalCompositeOperation = "lighter";
        const rise = Math.min(1, prog * 3.2);
        const shatter = prog > 0.55 ? (prog - 0.55) / 0.45 : 0;

        for (let k = 0; k < 12; k++) {
          const px = s.x + (k - 5.5) * 92;
          const bh = (260 + (k % 3) * 55) * rise;
          if (shatter < 0.7) {
            ctx.globalAlpha = alpha * (1 - shatter);
            ctx.fillStyle = "#dce8f5";
            ctx.shadowBlur = glow(22);
            ctx.shadowColor = "#ff80ab";
            ctx.beginPath();
            ctx.moveTo(px - 14, s.y);
            ctx.lineTo(px - 12, s.y - bh + 28);
            ctx.lineTo(px, s.y - bh);
            ctx.lineTo(px + 12, s.y - bh + 28);
            ctx.lineTo(px + 14, s.y);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = "#ff80ab";
            ctx.lineWidth = 3;
            ctx.stroke();
          }
          if (shatter > 0) {
            ctx.globalAlpha = alpha;
            for (let p = 0; p < 7; p++) {
              const tx = px + (s.facing || 1) * shatter * (320 + p * 75);
              const ty = s.y - 40 - ((p * 48 + k * 23) % 290) + Math.sin(s.age * 0.3 + p + k) * 24;
              ctx.fillStyle = p % 2 === 0 ? "#ff80ab" : "#ffffff";
              ctx.fillRect(tx, ty, 14, 5);
            }
          }
        }
      } else if (s.type === "hollow_fusion") {
        // === GOJO BLUE + RED ORBITING SPIRAL COLLISION -> HOLLOW PURPLE SINGULARITY! ===
        const cx = s.x + (s.facing || 1) * 95;
        const cy = s.y - 95;
        const spiralR = Math.max(0, (1 - Math.min(1, prog * 1.45)) * 96);
        const spin = s.age * 0.34;
        ctx.globalCompositeOperation = "lighter";

        if (prog < 0.72) {
          const bx = cx + Math.cos(spin) * spiralR;
          const by = cy + Math.sin(spin) * spiralR * 0.7;
          const rx = cx - Math.cos(spin) * spiralR;
          const ry = cy - Math.sin(spin) * spiralR * 0.7;

          const bg = ctx.createRadialGradient(bx, by, 5, bx, by, 48);
          bg.addColorStop(0, "#ffffff"); bg.addColorStop(0.45, "#00b0ff"); bg.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(bx, by, 48, 0, Math.PI * 2); ctx.fill();

          const rg = ctx.createRadialGradient(rx, ry, 5, rx, ry, 48);
          rg.addColorStop(0, "#ffffff"); rg.addColorStop(0.45, "#ff1744"); rg.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(rx, ry, 48, 0, Math.PI * 2); ctx.fill();

          ctx.strokeStyle = "#ea80fc"; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(cx, cy + Math.sin(s.age * 2) * 14); ctx.lineTo(rx, ry); ctx.stroke();
        } else {
          const burstR = (prog - 0.72) * 780;
          const pg = ctx.createRadialGradient(cx, cy, 10, cx, cy, burstR);
          pg.addColorStop(0, "#ffffff"); pg.addColorStop(0.35, "#d500f9"); pg.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(cx, cy, burstR, 0, Math.PI * 2); ctx.fill();
        }
      } else if (s.type === "tanjiro_sun_dragon") {
        // === HINOKAMI KAGURA: BLAZING SUN DRAGON COILING ACROSS ARENA! ===
        const f = s.facing || 1;
        ctx.globalCompositeOperation = "lighter";
        for (let seg = 0; seg < 16; seg++) {
          const t = seg / 15;
          const sx = s.x + f * (t * 680 - 120) + Math.sin(prog * 9 + seg * 0.7) * 45;
          const sy = s.y - 125 - Math.sin(t * Math.PI) * 195 + Math.cos(prog * 11 + seg * 0.6) * 32;
          const r = (1 - t * 0.45) * 68 * (0.75 + Math.sin(s.age * 0.3 + seg) * 0.2);
          const fg = ctx.createRadialGradient(sx, sy, 4, sx, sy, r);
          fg.addColorStop(0, "#fff9c4");
          fg.addColorStop(0.38, "#ff6d00");
          fg.addColorStop(0.75, "#d50000");
          fg.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = fg;
          ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
        }
      } else if (s.type === "zenitsu_flaming_thunder") {
        // === SEVENTH FORM: FLAMING THUNDER GOD GOLDEN LIGHTNING DRAGON! ===
        const f = s.facing || 1;
        ctx.globalCompositeOperation = "lighter";
        const headX = s.x + f * (prog * 980);
        const headY = s.y - 115 + Math.sin(s.age * 0.6) * 28;
        ctx.strokeStyle = "#ffd600";
        ctx.lineWidth = 22;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(s.x - f * 80, s.y - 95);
        for (let k = 1; k <= 10; k++) {
          const lx = (s.x - f * 80) + (headX - (s.x - f * 80)) * (k / 10);
          const ly = s.y - 105 + Math.sin(k * 1.9 + s.age * 0.9) * 58;
          ctx.lineTo(lx, ly);
        }
        ctx.stroke();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 8;
        ctx.stroke();
        const dg = ctx.createRadialGradient(headX, headY, 8, headX, headY, 115);
        dg.addColorStop(0, "#ffffff"); dg.addColorStop(0.35, "#ffd600"); dg.addColorStop(0.72, "#00e5ff"); dg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = dg;
        ctx.beginPath(); ctx.arc(headX, headY, 115, 0, Math.PI * 2); ctx.fill();
      } else if (s.type === "akaza_compass") {
        // === DESTRUCTIVE DEATH: 12-POINTED CERULEAN SNOWFLAKE COMPASS NEEDLE! ===
        const r = Math.min(1, prog * 3.5) * 265;
        ctx.save();
        ctx.translate(s.x, s.y - 12);
        ctx.scale(1, 0.34);
        ctx.rotate(s.age * 0.045);
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = "#80f3ff";
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.stroke();
        for (let k = 0; k < 12; k++) {
          const ang = (k / 12) * Math.PI * 2;
          const len = k % 2 === 0 ? r * 1.15 : r * 0.82;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
          ctx.stroke();
        }
        ctx.restore();
      } else if (s.type === "deku_blackwhip") {
        // === FINAL SEASON DEKU: BLACKWHIP (黑鞭・黑鎖) WRITHING DARK-EMERALD TENDRILS ===
        const sx = s.x + (s.facing || 1) * 24;
        const sy = s.y - 88;
        const tx = typeof s.tx === "number" ? s.tx : s.x + (s.facing || 1) * 340;
        const ty = (typeof s.ty === "number" ? s.ty : s.y) - 88;
        const extend = prog < 0.35 ? prog / 0.35 : (prog > 0.72 ? Math.max(0.25, 1 - (prog - 0.72) / 0.28) : 1);
        const curTx = sx + (tx - sx) * extend;
        const curTy = sy + (ty - sy) * extend;

        ctx.save();
        ctx.lineCap = "round";
        for (let w = 0; w < 5; w++) {
          const offset = (w - 2) * 18;
          const wave = Math.sin(s.age * 0.55 + w * 1.3) * 24;
          const midX = (sx + curTx) * 0.5;
          const midY = (sy + curTy) * 0.5 + offset + wave;

          // Bright emerald-cyan energy aura rim
          ctx.globalCompositeOperation = "lighter";
          ctx.strokeStyle = w % 2 === 0 ? "#00ff9d" : "#18ffff";
          ctx.lineWidth = 10 - Math.abs(w - 2) * 1.4;
          ctx.beginPath();
          ctx.moveTo(sx, sy + (w - 2) * 5);
          ctx.quadraticCurveTo(midX, midY, curTx, curTy + (w - 2) * 10);
          ctx.stroke();

          // Pitch-black shadow core (unmistakable Blackwhip!)
          ctx.globalCompositeOperation = "source-over";
          ctx.strokeStyle = "#06110c";
          ctx.lineWidth = 5.4 - Math.abs(w - 2) * 0.8;
          ctx.stroke();
        }
        // Coiling restraint rings at whip tip
        if (extend > 0.75) {
          ctx.globalCompositeOperation = "lighter";
          ctx.strokeStyle = "#00ff9d";
          ctx.lineWidth = 4;
          for (let r = 0; r < 2; r++) {
            ctx.beginPath();
            ctx.ellipse(curTx, curTy + (r === 0 ? -16 : 16), 34, 12, (r === 0 ? 0.22 : -0.22), 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.globalCompositeOperation = "source-over";
          ctx.strokeStyle = "#050d09";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.ellipse(curTx, curTy, 30, 11, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      } else if (s.type === "deku_gearshift_overdrive") {
        // === FINAL SEASON DEKU: GEARSHIFT OVERDRIVE 120% SUPERSONIC MACH RINGS + BLACKWHIP CAGE ===
        const cx = s.x;
        const cy = s.y - 95;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let r = 0; r < 4; r++) {
          const phase = ((s.age * 0.08 + r * 0.25) % 1);
          const rad = 36 + phase * 230;
          ctx.globalAlpha = (1 - phase) * 0.82 * alpha;
          ctx.strokeStyle = r % 2 === 0 ? "#00e5ff" : "#ff2a85";
          ctx.lineWidth = 6 - phase * 4;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rad * 1.15, rad * 0.62, Math.sin(s.age * 0.14 + r) * 0.45, 0, Math.PI * 2);
          ctx.stroke();
        }
        // Supersonic starburst velocity streaks
        for (let k = 0; k < 10; k++) {
          const ang = (k / 10) * Math.PI * 2 + s.age * 0.12;
          const inner = 26 + Math.sin(s.age * 0.4 + k) * 14;
          const outer = 165 + (k % 3) * 45;
          ctx.globalAlpha = 0.65 * alpha;
          ctx.strokeStyle = k % 3 === 0 ? "#00ff9d" : (k % 2 === 0 ? "#00e5ff" : "#ff2a85");
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * inner, cy + Math.sin(ang) * inner);
          ctx.lineTo(cx + Math.cos(ang) * outer, cy + Math.sin(ang) * outer);
          ctx.stroke();
        }
        ctx.restore();
      } else if (s.type === "giyu_nagi_dragon") {
        // === GIYU TOMIOKA: CONSTANT FLUX WATER DRAGON + DEAD CALM MIRROR RIPPLES ===
        const f = s.facing || 1;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        // Calm concentric mirror ripples on water surface
        for (let r = 0; r < 4; r++) {
          const rp = ((s.age * 0.055 + r * 0.25) % 1);
          const rx = 50 + rp * 340;
          const ry = 10 + rp * 48;
          ctx.globalAlpha = (1 - rp) * 0.68 * alpha;
          ctx.strokeStyle = r % 2 === 0 ? "#80e5ff" : "#0288d1";
          ctx.lineWidth = 3.4 - rp * 2;
          ctx.beginPath();
          ctx.ellipse(s.x, s.y - 6, rx, ry, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        // Surging azure-and-foam ukiyo-e Water Dragon coils
        for (let seg = 0; seg < 16; seg++) {
          const t = seg / 15;
          const wx = s.x + f * (t * 720 - 110) + Math.sin(prog * 8 + seg * 0.65) * 42;
          const wy = s.y - 120 - Math.sin(t * Math.PI) * 185 + Math.cos(prog * 10 + seg * 0.55) * 28;
          const r = (1 - t * 0.42) * 62 * (0.78 + Math.sin(s.age * 0.3 + seg) * 0.18);
          const wg = ctx.createRadialGradient(wx, wy, 4, wx, wy, r);
          wg.addColorStop(0, "#e0f7fa");
          wg.addColorStop(0.38, "#00b0ff");
          wg.addColorStop(0.76, "#01579b");
          wg.addColorStop(1, "rgba(0,0,0,0)");
          ctx.globalAlpha = 0.88 * alpha;
          ctx.fillStyle = wg;
          ctx.beginPath();
          ctx.arc(wx, wy, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (s.type === "shinobu_butterflies") {
        // === SHINOBU KOCHO: WISTERIA POISON BUTTERFLY SWARM ===
        const cx = s.x;
        const cy = s.y - 95;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let b = 0; b < 14; b++) {
          const seed = b * 1.37;
          const ang = seed + s.age * (0.09 + (b % 3) * 0.03);
          const rad = 36 + (b * 19) % 165 + Math.sin(s.age * 0.25 + b) * 18;
          const bx = cx + Math.cos(ang) * rad * 1.25;
          const by = cy + Math.sin(ang) * rad * 0.72 - prog * 36;
          const flap = 0.45 + Math.abs(Math.sin(s.age * 0.55 + b * 0.9)) * 0.55;
          const size = (10 + (b % 4) * 3.5) * (0.7 + alpha * 0.3);

          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(ang + Math.PI * 0.5);
          ctx.globalAlpha = 0.82 * alpha;
          ctx.fillStyle = b % 3 === 0 ? "#00e5ff" : (b % 2 === 0 ? "#d500f9" : "#e1bee7");
          // Left & right flapping butterfly wings
          ctx.beginPath();
          ctx.ellipse(-size * 0.48 * flap, -size * 0.15, size * 0.55 * flap, size * 0.42, -0.35, 0, Math.PI * 2);
          ctx.ellipse(size * 0.48 * flap, -size * 0.15, size * 0.55 * flap, size * 0.42, 0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      } else if (s.type === "hq_black_toss") {
        // === HINATA ULTIMATE: DRAMATIC KAGEYAMA SETTING APPEARANCE + GOLDEN-ORANGE TOSS ARC ===
        ctx.save();
        ctx.globalAlpha = Math.min(1, alpha * 1.25);
        const f = s.facing || 1;
        const bx = Math.max(150, Math.min(1130, s.x - f * 210));
        const by = s.y - 6;
        // Blazing orange & royal-blue spotlight halo behind Kageyama so he pops clearly on black backdrop!
        ctx.globalCompositeOperation = "lighter";
        const halo = ctx.createRadialGradient(bx, by - 110, 12, bx, by - 110, 175);
        halo.addColorStop(0, "rgba(255, 171, 64, 0.85)");
        halo.addColorStop(0.45, "rgba(41, 98, 255, 0.48)");
        halo.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(bx, by - 110, 175, 0, Math.PI * 2); ctx.fill();
        ctx.globalCompositeOperation = "source-over";
        // Draw REAL HD Kageyama pixel sprite in jumping/setting pose!
        if (window.drawCharacterSprite) {
          ctx.save();
          ctx.translate(bx, by);
          ctx.scale(1.18, 1.18);
          window.drawCharacterSprite(ctx, "kageyama", 0, 0, f, "jump", s.age * 2, false, null, null, 0.96);
          ctx.restore();
        }
        // Blazing toss arc curve connecting Kageyama straight to Hinata's peak!
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = "#ffd600";
        ctx.lineWidth = 7 * alpha;
        ctx.beginPath();
        ctx.moveTo(bx + f * 18, by - 175);
        ctx.quadraticCurveTo(bx + f * 135, by - 320, s.x, s.y - 210);
        ctx.stroke();
        // Rising glowing volleyball along the toss arc
        const tp = Math.min(1, prog * 1.45);
        const vx = bx + f * (18 + tp * ((s.x - bx) * f - 18));
        const vy = by - 175 - Math.sin(tp * Math.PI * 0.78) * 120;
        const vg = ctx.createRadialGradient(vx, vy, 2, vx, vy, 34);
        vg.addColorStop(0, "#ffffff");
        vg.addColorStop(0.4, "#ffd600");
        vg.addColorStop(0.8, "#ff6f00");
        vg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = vg;
        ctx.beginPath(); ctx.arc(vx, vy, 34, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (s.type === "hq_serve_cannon") {
        // === HAIKYUU: HIGH-SPEED VOLLEYBALL SERVE SHOCKWAVE TUNNEL ===
        const f = s.facing || 1;
        const col = s.color || "#00e5ff";
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let r = 0; r < 5; r++) {
          const rx = s.x + f * (r * 135 + prog * 360);
          const rad = 32 + r * 16 + prog * 38;
          ctx.strokeStyle = r % 2 === 0 ? col : "#ffffff";
          ctx.globalAlpha = 0.78 * alpha * (1 - r * 0.14);
          ctx.lineWidth = 6 - r * 0.8;
          ctx.beginPath();
          ctx.ellipse(rx, s.y - 95, rad * 0.34, rad * 1.12, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      } else if (s.type === "hq_crow_wings") {
        // === HINATA AWAKENED: KARASUNO CROW BLACK-AND-ORANGE FEATHER BURST ===
        ctx.save();
        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * Math.PI * 2 + prog * 2.1;
          const dist = 30 + prog * (150 + (i % 3) * 45);
          const fx = s.x + Math.cos(ang) * dist;
          const fy = s.y - 95 + Math.sin(ang) * dist * 0.78;
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(ang);
          ctx.globalAlpha = 0.85 * alpha;
          ctx.fillStyle = i % 3 === 0 ? "#ff6f00" : "#111218";
          ctx.beginPath();
          ctx.ellipse(0, 0, 14, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      } else if (s.type === "doom_magic_circle") {
        // === DR DOOM: ROTATING EMERALD & GOLD ARCANE LATVERIAN SIGIL ===
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.translate(s.x, s.y);
        ctx.rotate(s.age * 0.08);
        const rad = 110 + prog * 95;
        ctx.globalAlpha = 0.85 * alpha;
        ctx.strokeStyle = "#00e676";
        ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = "#ffd600";
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, rad * 0.72, 0, Math.PI * 2); ctx.stroke();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          const a2 = ((k + 2) / 6) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * rad * 0.92, Math.sin(a) * rad * 0.92);
          ctx.lineTo(Math.cos(a2) * rad * 0.92, Math.sin(a2) * rad * 0.92);
          ctx.stroke();
        }
        ctx.restore();
      } else if (s.type === "spiderman_web") {
        // === SPIDER-MAN: RADIATING CRIMSON-WHITE SPIDERWEB TRAP ===
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.globalAlpha = 0.82 * alpha;
        const rad = 95 + prog * 85;
        ctx.strokeStyle = "#f5f7ff";
        ctx.lineWidth = 2.6;
        for (let r = 0.35; r <= 1.01; r += 0.3) {
          ctx.beginPath(); ctx.arc(0, 0, rad * r, 0, Math.PI * 2); ctx.stroke();
        }
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
          ctx.stroke();
        }
        ctx.restore();
      } else if (s.type === "doma_ice_lotus") {
        // === DOMA: BLOOMING CRYSTAL ICE LOTUS & FROST PETALS ===
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.translate(s.x, s.y);
        ctx.globalAlpha = 0.88 * alpha;
        const rad = 68 + prog * 95;
        for (let p = 0; p < 8; p++) {
          ctx.save();
          ctx.rotate((p / 8) * Math.PI * 2 + prog * 0.9);
          ctx.fillStyle = p % 2 === 0 ? "rgba(224, 247, 250, 0.72)" : "rgba(244, 143, 177, 0.56)";
          ctx.beginPath();
          ctx.ellipse(0, -rad * 0.55, rad * 0.22, rad * 0.52, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.strokeStyle = "#e0f7fa";
        ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.arc(0, 0, rad * 0.35, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    }

    drawScreenOverlays(ctx, width, height) {
      // Black Flash High-Contrast Crimson/Black Manga Impact Frames!
      if (this.blackFlashScreen > 0) {
        ctx.save();
        ctx.fillStyle = this.blackFlashScreen % 2 === 0 ? "rgba(255, 20, 50, 0.38)" : "rgba(5, 5, 10, 0.62)";
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      } else if (this.impactFlash > 0) {
        ctx.save();
        ctx.fillStyle = this.impactFlash % 2 === 1 ? "rgba(255,255,255,0.48)" : "rgba(0,0,0,0.42)";
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }

      // Sakuga Portrait Ultimate Cut-In Banner
      if (this.cutin) {
        const c = this.cutin;
        const progress = 1 - c.timer / c.maxTimer;
        const slideIn = Math.min(1, progress * 6.0);
        const fadeOut = c.timer < 10 ? c.timer / 10 : 1;
        const portrait = window.CHARACTER_PORTRAITS && window.CHARACTER_PORTRAITS[c.charId];

        ctx.save();
        ctx.globalAlpha = 0.84 * fadeOut;
        ctx.fillStyle = "#030308";
        ctx.fillRect(0, 0, width, height);

        const bandY = height * 0.23;
        const bandH = 340;
        const skew = 34;

        ctx.globalAlpha = fadeOut;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, bandY + skew);
        ctx.lineTo(width, bandY - skew);
        ctx.lineTo(width, bandY + bandH - skew);
        ctx.lineTo(0, bandY + bandH + skew);
        ctx.closePath();
        ctx.clip();

        // Rich dark themed backdrop across entire cut-in band
        const bgGrad = ctx.createLinearGradient(0, bandY, width, bandY + bandH);
        bgGrad.addColorStop(0, "#0b0612");
        bgGrad.addColorStop(0.5, c.color || "#c62828");
        bgGrad.addColorStop(1, "#07040d");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, bandY - 60, width, bandH + 120);

        const alignRight = c.side === 0;
        if (portrait && portrait.complete && portrait.naturalWidth > 0) {
          // Height-fit portrait on the Face Side (P1 left / P2 right) with upper-face framing so faces are NEVER cropped or covered!
          const aspect = portrait.naturalWidth / Math.max(1, portrait.naturalHeight);
          const zoom = 1.0 + progress * 0.06;
          const drawH = (bandH + 125) * zoom;
          const drawW = Math.max(width * 0.54, drawH * aspect);
          const finalH = drawW / aspect;
          const panX = (alignRight ? -1 : 1) * (1 - slideIn) * 200;
          const faceX = alignRight
            ? Math.min(0, (width * 0.56 - drawW) * 0.5) + panX
            : width - drawW + Math.max(0, (drawW - width * 0.56) * 0.5) + panX;
          // Anchor near upper 18% of image where anime faces/eyes sit!
          const faceY = bandY - 12 + (bandH - finalH) * 0.18;
          ctx.drawImage(portrait, faceX, faceY, drawW, finalH);

          // Softly fade ONLY the calligraphy half into dark obsidian, keeping the character's face 100% clear!
          const textGrad = ctx.createLinearGradient(
            alignRight ? width : 0, 0,
            alignRight ? width * 0.36 : width * 0.64, 0
          );
          textGrad.addColorStop(0, "rgba(6, 4, 12, 0.96)");
          textGrad.addColorStop(0.58, "rgba(6, 4, 12, 0.80)");
          textGrad.addColorStop(0.84, "rgba(6, 4, 12, 0.25)");
          textGrad.addColorStop(1, "rgba(6, 4, 12, 0)");
          ctx.fillStyle = textGrad;
          ctx.fillRect(0, bandY - 50, width, bandH + 100);
        }

        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = "rgba(255,255,255,0.45)";
        for (let i = 0; i < 28; i++) {
          const ly = bandY - 20 + ((i * 31) % (bandH + 40));
          const lx = ((i * 193 + progress * 2200) % (width + 500)) - 250;
          ctx.lineWidth = 1.5 + (i % 4);
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx + 220 + (i % 3) * 110, ly - 10);
          ctx.stroke();
        }
        ctx.globalCompositeOperation = "source-over";

        const tx = alignRight ? width - 58 : 58;
        ctx.textAlign = alignRight ? "right" : "left";

        // Compact Sumi-e Ink Brush Backdrop strictly on the opposite half (NEVER overlaps the face!)
        const textPanelW = Math.min(620, width * 0.49);
        ctx.fillStyle = "rgba(6, 4, 10, 0.76)";
        ctx.beginPath();
        if (alignRight) {
          ctx.moveTo(width, bandY + 54); ctx.lineTo(width - textPanelW, bandY + 76);
          ctx.lineTo(width - textPanelW + 46, bandY + 252); ctx.lineTo(width, bandY + 236);
        } else {
          ctx.moveTo(0, bandY + 54); ctx.lineTo(textPanelW, bandY + 76);
          ctx.lineTo(textPanelW - 46, bandY + 252); ctx.lineTo(0, bandY + 236);
        }
        ctx.closePath();
        ctx.fill();

        // Traditional Red Japanese Hanko Stamp Seal ("奧義")
        const sealX = alignRight ? width - 58 : 16;
        const sealY = bandY + 56;
        ctx.fillStyle = "#c62828";
        ctx.fillRect(sealX, sealY, 42, 42);
        ctx.strokeStyle = "#ffd54f";
        ctx.lineWidth = 2;
        ctx.strokeRect(sealX + 2, sealY + 2, 38, 38);
        ctx.save();
        ctx.textAlign = "center";
        ctx.font = '900 18px "Yuji Mai", "Yuji Boku", "STKaiti", serif';
        ctx.fillStyle = "#fff8e1";
        ctx.fillText("奧", sealX + 21, sealY + 19);
        ctx.fillText("義", sealX + 21, sealY + 37);
        ctx.restore();

        const textAnchorX = alignRight ? width - 114 : 74;
        ctx.font = '900 20px "Noto Serif TC", "Yuji Mai", serif';
        ctx.fillStyle = "#ffd54f";
        ctx.fillText(`究極覺醒 // ${c.enName}`, textAnchorX, bandY + 86);

        ctx.font = '900 66px "Yuji Mai", "Yuji Boku", "Kaiti TC", "STKaiti", serif';
        ctx.lineWidth = 12;
        ctx.lineJoin = "round";
        ctx.strokeStyle = "#050308";
        ctx.strokeText(c.ultName, tx, bandY + 172);
        const titleGrad = ctx.createLinearGradient(0, bandY + 112, 0, bandY + 188);
        titleGrad.addColorStop(0, "#ffffff");
        titleGrad.addColorStop(0.5, "#ffe082");
        titleGrad.addColorStop(1, c.color);
        ctx.fillStyle = titleGrad;
        ctx.fillText(c.ultName, tx, bandY + 172);

        ctx.font = '700 23px "Yuji Mai", "Noto Serif TC", "STKaiti", serif';
        ctx.lineWidth = 6;
        ctx.strokeText(c.quote, tx, bandY + 232);
        ctx.fillStyle = "#fff8e7";
        ctx.fillText(c.quote, tx, bandY + 232);
        ctx.restore();

        ctx.strokeStyle = "#e53935";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(0, bandY + skew); ctx.lineTo(width, bandY - skew);
        ctx.moveTo(0, bandY + bandH + skew); ctx.lineTo(width, bandY + bandH - skew);
        ctx.stroke();
        ctx.strokeStyle = "#ffd54f";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, bandY + skew + 5); ctx.lineTo(width, bandY - skew + 5);
        ctx.moveTo(0, bandY + bandH + skew - 5); ctx.lineTo(width, bandY + bandH - skew - 5);
        ctx.stroke();
        ctx.restore();
      }

      if (this.banner) {
        const b = this.banner;
        const p = 1 - b.timer / b.maxTimer;
        const scale = p < 0.14 ? 2.1 - (p / 0.14) * 1.1 : 1;
        const alpha = b.timer < 12 ? b.timer / 12 : 1;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(width * 0.5, height * 0.42);
        ctx.scale(scale, scale);

        // Sweeping Jagged Sumi-e Black Ink Brush Slash across screen!
        ctx.fillStyle = "rgba(8, 5, 12, 0.88)";
        ctx.beginPath();
        ctx.moveTo(-580, -44); ctx.lineTo(-420, -82); ctx.lineTo(540, -96);
        ctx.lineTo(610, -35); ctx.lineTo(520, 74); ctx.lineTo(-490, 92); ctx.lineTo(-600, 32);
        ctx.closePath();
        ctx.fill();

        // Vermilion & Gold ink accent edges + splatter droplets
        ctx.strokeStyle = "#e53935";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-530, -76); ctx.lineTo(535, -90);
        ctx.moveTo(-485, 86); ctx.lineTo(525, 68);
        ctx.stroke();
        ctx.fillStyle = "#e53935";
        [[-560, -20, 7], [-530, 58, 5], [565, -52, 8], [545, 42, 6]].forEach((d) => {
          ctx.beginPath(); ctx.arc(d[0], d[1], d[2], 0, Math.PI * 2); ctx.fill();
        });

        ctx.font = '900 96px "Yuji Mai", "Yuji Boku", "Kaiti TC", "STKaiti", serif';
        ctx.textAlign = "center";
        ctx.lineWidth = 15;
        ctx.lineJoin = "round";
        ctx.strokeStyle = "#050308";
        ctx.strokeText(b.text, 0, 14);
        ctx.fillStyle = b.color;
        ctx.fillText(b.text, 0, 14);

        if (b.subtext) {
          ctx.font = '700 28px "Yuji Mai", "Noto Serif TC", "STKaiti", serif';
          ctx.lineWidth = 6;
          ctx.strokeText(b.subtext, 0, 62);
          ctx.fillStyle = "#fff8e1";
          ctx.fillText(b.subtext, 0, 62);
        }
        ctx.restore();
      }
    }
  }

  window.Effects = new EffectsManager();
})();
