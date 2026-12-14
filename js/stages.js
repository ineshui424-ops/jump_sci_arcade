// 6 High-Detail 16:9 Anime Stages + Atmospheric Particles + Domain Expansion Shader
(function () {
  const STAGES = [
    {
      id: "wasteland",
      name: "決戰荒野",
      tag: "龍珠・落日峽谷",
      imageSrc: "assets/stages/wasteland.jpg",
      fallbackThumb: "linear-gradient(135deg, #4e1d08, #d84315, #ffb74d)",
      ambientType: "embers",
      ambientColor: "#ffae42",
      floorTint: "rgba(35, 12, 5, 0.35)",
      rimColor: "rgba(255, 160, 60, 0.25)",
    },
    {
      id: "shibuya",
      name: "澀谷夜戰",
      tag: "咒術・霓虹雨夜",
      imageSrc: "assets/stages/shibuya.jpg",
      fallbackThumb: "linear-gradient(135deg, #07112b, #1d2d6b, #00e5ff)",
      ambientType: "rain",
      ambientColor: "#6be8ff",
      floorTint: "rgba(8, 12, 30, 0.35)",
      rimColor: "rgba(0, 229, 255, 0.22)",
    },
    {
      id: "soulsociety",
      name: "雙殛之丘",
      tag: "死神・緋紅鳥居",
      imageSrc: "assets/stages/soulsociety.jpg",
      fallbackThumb: "linear-gradient(135deg, #2b0816, #880e4f, #ff80ab)",
      ambientType: "sakura",
      ambientColor: "#ffc2d1",
      floorTint: "rgba(32, 8, 16, 0.3)",
      rimColor: "rgba(255, 110, 140, 0.25)",
    },
    {
      id: "final_valley",
      name: "終末之谷",
      tag: "火影・巨像瀑布",
      imageSrc: "assets/stages/final_valley.jpg",
      fallbackThumb: "linear-gradient(135deg, #0b1929, #1f4b6e, #7dd3fc)",
      ambientType: "mist",
      ambientColor: "#93e5ff",
      floorTint: "rgba(8, 22, 36, 0.36)",
      rimColor: "rgba(120, 220, 255, 0.26)",
    },
    {
      id: "ua_arena",
      name: "雄英競技場",
      tag: "我英・體育祭決賽",
      imageSrc: "assets/stages/ua_arena.jpg",
      fallbackThumb: "linear-gradient(135deg, #0f2c4c, #1e88e5, #ffd54f)",
      ambientType: "confetti",
      ambientColor: "#ffd43b",
      floorTint: "rgba(18, 24, 38, 0.3)",
      rimColor: "rgba(255, 224, 102, 0.28)",
    },
    {
      id: "tournament_void",
      name: "無之界擂台",
      tag: "龍珠・力之大會",
      imageSrc: "assets/stages/tournament_void.jpg",
      fallbackThumb: "linear-gradient(135deg, #0a041f, #3b0764, #00e5ff)",
      ambientType: "stardust",
      ambientColor: "#b388ff",
      floorTint: "rgba(14, 6, 36, 0.36)",
      rimColor: "rgba(180, 130, 255, 0.3)",
    },
  ];

  // Preload all 3 stage images
  const stageImages = {};
  STAGES.forEach((s) => {
    const img = new Image();
    img.src = s.imageSrc;
    stageImages[s.id] = img;
  });

  // Deterministic atmospheric particles (embers / sakura petals / rain streaks)
  const motes = Array.from({ length: 55 }, (_, i) => ({
    x: (i * 197) % 1600,
    y: (i * 89) % 720,
    size: 2.2 + (i % 4) * 1.1,
    speedX: -0.9 - (i % 5) * 0.45,
    speedY: 0.7 + (i % 4) * 0.55,
    phase: i * 0.65,
    rot: (i * 1.3) % (Math.PI * 2),
  }));

  function drawStage(ctx, stageId, width, height, groundY, time, domainOverlay) {
    const stage = STAGES.find((s) => s.id === stageId) || STAGES[0];
    const img = stageImages[stage.id];

    // Overscan bounds so camera shake/zoom never shows black margins
    const padX = 240;
    const padY = 140;

    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -padX, -padY, width + padX * 2, height + padY * 2);
    } else {
      // High-craft scenic Canvas fallback for new stages while painted JPGs load!
      const sky = ctx.createLinearGradient(0, -padY, 0, height + padY);
      if (stage.id === "final_valley") {
        sky.addColorStop(0, "#0b192c");
        sky.addColorStop(0.45, "#1b3b5c");
        sky.addColorStop(0.78, "#295f7a");
        sky.addColorStop(1, "#091a26");
        ctx.fillStyle = sky;
        ctx.fillRect(-padX, -padY, width + padX * 2, height + padY * 2);
        // Twin rocky cliffs & cascading central waterfall!
        ctx.fillStyle = "#162638";
        ctx.beginPath(); ctx.moveTo(-padX, groundY); ctx.lineTo(-padX, 60); ctx.lineTo(390, 95); ctx.lineTo(445, groundY); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(width + padX, groundY); ctx.lineTo(width + padX, 60); ctx.lineTo(890, 95); ctx.lineTo(835, groundY); ctx.closePath(); ctx.fill();
        const wf = ctx.createLinearGradient(0, 110, 0, groundY);
        wf.addColorStop(0, "rgba(180, 240, 255, 0.78)");
        wf.addColorStop(0.5, "rgba(96, 195, 240, 0.55)");
        wf.addColorStop(1, "rgba(220, 250, 255, 0.85)");
        ctx.fillStyle = wf;
        ctx.fillRect(455, 110, 370, groundY - 110);
        // Silhouette stone warrior statues atop left & right cliffs
        ctx.fillStyle = "#0e1a28";
        ctx.fillRect(190, 20, 130, 160);
        ctx.fillRect(960, 20, 130, 160);
        // Reflective lake floor
        ctx.fillStyle = "#11334d";
        ctx.fillRect(-padX, groundY - 12, width + padX * 2, height - groundY + padY + 20);
      } else if (stage.id === "ua_arena") {
        sky.addColorStop(0, "#0c2d57");
        sky.addColorStop(0.48, "#2979ff");
        sky.addColorStop(0.78, "#90caf9");
        sky.addColorStop(1, "#37474f");
        ctx.fillStyle = sky;
        ctx.fillRect(-padX, -padY, width + padX * 2, height + padY * 2);
        // Colosseum stadium tiers & glowing spotlights
        ctx.fillStyle = "#1c2a3a";
        ctx.beginPath(); ctx.ellipse(width * 0.5, groundY - 40, 860, 240, 0, Math.PI, 0); ctx.fill();
        ctx.strokeStyle = "rgba(255, 235, 120, 0.32)";
        ctx.lineWidth = 6;
        [220, 480, 800, 1060].forEach((lx) => {
          ctx.beginPath(); ctx.moveTo(lx, -padY); ctx.lineTo(width * 0.5 + (lx - width * 0.5) * 0.35, groundY); ctx.stroke();
        });
        // Iconic U.A. concrete tournament ring floor
        ctx.fillStyle = "#cfd8dc";
        ctx.fillRect(-padX, groundY - 14, width + padX * 2, height - groundY + padY + 20);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 5;
        ctx.strokeRect(90, groundY - 8, width - 180, 120);
      } else if (stage.id === "tournament_void") {
        sky.addColorStop(0, "#050214");
        sky.addColorStop(0.42, "#24064a");
        sky.addColorStop(0.75, "#0d254f");
        sky.addColorStop(1, "#04020e");
        ctx.fillStyle = sky;
        ctx.fillRect(-padX, -padY, width + padX * 2, height + padY * 2);
        // Cosmic World of Void aurora bands + central countdown pillar
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const neb = ctx.createRadialGradient(width * 0.5, 260, 40, width * 0.5, 260, 620);
        neb.addColorStop(0, "rgba(180, 110, 255, 0.48)");
        neb.addColorStop(0.5, "rgba(0, 210, 255, 0.22)");
        neb.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = neb;
        ctx.fillRect(-padX, -padY, width + padX * 2, height + padY * 2);
        ctx.restore();
        ctx.fillStyle = "#1b1433";
        ctx.fillRect(width * 0.5 - 38, 120, 76, groundY - 120);
        ctx.strokeStyle = "#00e5ff";
        ctx.lineWidth = 3;
        ctx.strokeRect(width * 0.5 - 38, 120, 76, groundY - 120);
        // Floating Kachi Katchin arena platform
        ctx.fillStyle = "#261c42";
        ctx.fillRect(-padX, groundY - 12, width + padX * 2, height - groundY + padY + 20);
      } else {
        ctx.fillStyle = "#10121e";
        ctx.fillRect(-padX, -padY, width + padX * 2, height + padY * 2);
      }
    }

    // Subtle cinematic vignette & ground contrast gradient so fighters pop crisply!
    const grad = ctx.createLinearGradient(0, groundY - 220, 0, height + padY);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(0.6, stage.floorTint);
    grad.addColorStop(1, "rgba(0,0,0,0.68)");
    ctx.fillStyle = grad;
    ctx.fillRect(-padX, groundY - 220, width + padX * 2, height - groundY + padY + 220);

    // Subtle arena horizon energy glint along ground plane
    const lineGrad = ctx.createLinearGradient(0, groundY - 4, 0, groundY + 12);
    lineGrad.addColorStop(0, "rgba(255,255,255,0)");
    lineGrad.addColorStop(0.5, stage.rimColor);
    lineGrad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = lineGrad;
    ctx.fillRect(-padX, groundY - 4, width + padX * 2, 16);

    // Domain / Genjutsu Backdrop Override! ("void" = Gojo, "shrine" = Sukuna, "tsukuyomi" = Itachi)
    if (domainOverlay && domainOverlay.timer > 0) {
      const alpha = Math.min(0.92, domainOverlay.timer / 18);
      const dtype = domainOverlay.type || "void";
      ctx.save();
      ctx.globalAlpha = alpha;
      const domGrad = ctx.createRadialGradient(width * 0.5, height * 0.45, 20, width * 0.5, height * 0.45, 760);
      if (dtype === "shrine" || dtype === "tsukuyomi") {
        domGrad.addColorStop(0, dtype === "tsukuyomi" ? "#ff5252" : "#ff1744");
        domGrad.addColorStop(0.28, "#6a0014");
        domGrad.addColorStop(0.7, "#1a0006");
        domGrad.addColorStop(1, "#000000");
      } else {
        domGrad.addColorStop(0, "#ffffff");
        domGrad.addColorStop(0.14, "#00e5ff");
        domGrad.addColorStop(0.45, "#26005e");
        domGrad.addColorStop(0.85, "#050014");
        domGrad.addColorStop(1, "#000000");
      }
      ctx.fillStyle = domGrad;
      ctx.fillRect(-padX, -padY, width + padX * 2, height + padY * 2);

      if (dtype === "shrine") {
        // High-Detail Malevolent Shrine Demon Pagoda + Glowing Fanged Mouth Arch + 3D Spatial Cleave Grid!
        const cx = width * 0.5;
        ctx.fillStyle = "rgba(18, 2, 6, 0.92)";
        ctx.strokeStyle = "#ff1744";
        ctx.lineWidth = 3;

        // Multi-tiered horned dark crimson Demon Shrine roof
        [0, 1].forEach((tier) => {
          const ty = groundY - 230 - tier * 105;
          const tw = 270 - tier * 55;
          ctx.beginPath();
          ctx.moveTo(cx - tw, ty);
          ctx.quadraticCurveTo(cx, ty + 32, cx + tw, ty);
          ctx.lineTo(cx + tw - 42, ty - 52);
          ctx.quadraticCurveTo(cx, ty - 20, cx - tw + 42, ty - 52);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        });

        // Pillars & Glowing Demonic Jaw Archway
        ctx.fillRect(cx - 155, groundY - 230, 30, 230);
        ctx.fillRect(cx + 125, groundY - 230, 30, 230);
        const mouthGrad = ctx.createRadialGradient(cx, groundY - 110, 15, cx, groundY - 110, 125);
        mouthGrad.addColorStop(0, "rgba(255, 23, 68, 0.85)");
        mouthGrad.addColorStop(1, "rgba(10, 0, 4, 0.95)");
        ctx.fillStyle = mouthGrad;
        ctx.beginPath();
        ctx.arc(cx, groundY - 95, 110, Math.PI, 0);
        ctx.lineTo(cx + 110, groundY);
        ctx.lineTo(cx - 110, groundY);
        ctx.closePath();
        ctx.fill();
        // Jagged upper shrine fangs
        ctx.fillStyle = "#ffe8e8";
        for (let f = -3; f <= 3; f++) {
          ctx.beginPath();
          ctx.moveTo(cx + f * 26 - 10, groundY - 175);
          ctx.lineTo(cx + f * 26 + 10, groundY - 175);
          ctx.lineTo(cx + f * 26, groundY - 142);
          ctx.closePath();
          ctx.fill();
        }

        // Dense intersecting spatial cleave net flashing across entire arena!
        ctx.strokeStyle = "rgba(255, 80, 100, 0.72)";
        ctx.lineWidth = 2.5;
        for (let s = 0; s < 22; s++) {
          const sx = (s * 167 + time * 23) % width;
          const sy = (s * 83 + time * 13) % groundY;
          const ang = (s % 4) * 0.78 - 0.6;
          ctx.beginPath();
          ctx.moveTo(sx - Math.cos(ang) * 140, sy - Math.sin(ang) * 140);
          ctx.lineTo(sx + Math.cos(ang) * 140, sy + Math.sin(ang) * 140);
          ctx.stroke();
        }
      }

      ctx.globalCompositeOperation = "lighter";
      for (let r = 1; r <= 7; r++) {
        const rad = ((r * 105 + time * 6) % 700) + 30;
        ctx.strokeStyle =
          dtype === "shrine" || dtype === "tsukuyomi"
            ? "rgba(255, 40, 70, 0.55)"
            : r % 2 === 0 ? "rgba(0, 229, 255, 0.55)" : "rgba(180, 90, 255, 0.45)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(width * 0.5, height * 0.45, rad * 1.2, rad * 0.72, Math.sin(time * 0.02 + r) * 0.25, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Atmospheric weather / drifting particles
    ctx.save();
    if (stage.ambientType === "rain") {
      ctx.strokeStyle = "rgba(140, 235, 255, 0.28)";
      ctx.lineWidth = 1.4;
      motes.forEach((m) => {
        const rx = ((m.x + time * -6) % (width + 200) + width + 200) % (width + 200) - 100;
        const ry = ((m.y + time * 18) % (height + 100) + height + 100) % (height + 100) - 50;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 6, ry + 24);
        ctx.stroke();
      });
    } else if (stage.ambientType === "sakura") {
      motes.forEach((m) => {
        const px = ((m.x + time * m.speedX * 1.8) % (width + 200) + width + 200) % (width + 200) - 100;
        const py = ((m.y + time * m.speedY * 1.4 + Math.sin(time * 0.05 + m.phase) * 18) % height + height) % height;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(m.rot + time * 0.04);
        ctx.fillStyle = "rgba(255, 192, 212, 0.75)";
        ctx.beginPath();
        ctx.ellipse(0, 0, m.size * 1.8, m.size * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    } else if (stage.ambientType === "mist") {
      // Waterfall spray mist & occasional distant storm rain
      ctx.strokeStyle = "rgba(170, 235, 255, 0.24)";
      ctx.lineWidth = 1.5;
      motes.forEach((m, i) => {
        if (i % 2 === 0) {
          const rx = ((m.x + time * -2.2) % (width + 200) + width + 200) % (width + 200) - 100;
          const ry = ((m.y + time * 12) % (height + 100) + height + 100) % (height + 100) - 50;
          ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 18); ctx.stroke();
        } else {
          const mx = ((m.x + time * 1.4) % (width + 200) + width + 200) % (width + 200) - 100;
          const my = groundY - 15 - (m.y % 110);
          ctx.fillStyle = "rgba(210, 245, 255, 0.14)";
          ctx.beginPath(); ctx.arc(mx, my, m.size * 5.5, 0, Math.PI * 2); ctx.fill();
        }
      });
    } else if (stage.ambientType === "confetti") {
      // U.A. Sports Festival sunlit golden & hero confetti drifting
      const cols = ["#ffd43b", "#00e5ff", "#ff5252", "#69f0ae", "#ffffff"];
      motes.forEach((m, i) => {
        const cx = ((m.x + Math.sin(time * 0.04 + m.phase) * 32) % width + width) % width;
        const cy = ((m.y + time * m.speedY * 1.1) % height + height) % height;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(m.rot + time * 0.08);
        ctx.fillStyle = cols[i % cols.length];
        ctx.globalAlpha = 0.72;
        ctx.fillRect(-m.size * 1.4, -m.size * 0.6, m.size * 2.8, m.size * 1.2);
        ctx.restore();
      });
    } else if (stage.ambientType === "stardust") {
      // World of Void floating cosmic stardust & neon void motes
      ctx.globalCompositeOperation = "lighter";
      motes.forEach((m, i) => {
        const sx = ((m.x + time * m.speedX * 0.6) % (width + 120) + width + 120) % (width + 120) - 60;
        const sy = ((m.y - time * m.speedY * 0.7 + Math.sin(time * 0.05 + m.phase) * 14) % height + height) % height;
        ctx.globalAlpha = 0.35 + 0.45 * Math.sin(time * 0.07 + m.phase);
        ctx.fillStyle = i % 3 === 0 ? "#00e5ff" : i % 2 === 0 ? "#d500f9" : "#ffffff";
        ctx.beginPath(); ctx.arc(sx, sy, m.size * 0.85, 0, Math.PI * 2); ctx.fill();
      });
    } else {
      // Glowing embers rising in Wasteland
      ctx.globalCompositeOperation = "lighter";
      motes.forEach((m) => {
        const ex = ((m.x + time * m.speedX * 1.4 + Math.sin(time * 0.04 + m.phase) * 20) % (width + 200) + width + 200) % (width + 200) - 100;
        const ey = ((m.y - time * m.speedY * 1.3) % height + height) % height;
        ctx.globalAlpha = 0.4 + 0.4 * Math.sin(time * 0.08 + m.phase);
        ctx.fillStyle = m.size > 4 ? "#ffe066" : "#ff6d00";
        ctx.beginPath();
        ctx.arc(ex, ey, m.size * 0.7, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();
  }

  window.STAGES = STAGES;
  window.drawStage = drawStage;
})();
