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
      imageSrc: "assets/stages/final_valley.jpg?v=hd35",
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
      imageSrc: "assets/stages/ua_arena.jpg?v=hd73",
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
      imageSrc: "assets/stages/tournament_void.jpg?v=hd73",
      fallbackThumb: "linear-gradient(135deg, #0a041f, #3b0764, #00e5ff)",
      ambientType: "stardust",
      ambientColor: "#b388ff",
      floorTint: "rgba(14, 6, 36, 0.36)",
      rimColor: "rgba(180, 130, 255, 0.3)",
    },
    {
      id: "onigashima",
      name: "鬼之島屋頂",
      tag: "海賊王・滿月雷雲",
      imageSrc: "assets/stages/onigashima.jpg?v=hd35",
      fallbackThumb: "linear-gradient(135deg, #0b0618, #5c0a18, #ffb300)",
      ambientType: "embers",
      ambientColor: "#ff7043",
      floorTint: "rgba(24, 6, 14, 0.38)",
      rimColor: "rgba(255, 90, 50, 0.28)",
    },
    {
      id: "infinity_castle",
      name: "無限城",
      tag: "鬼滅・萬象迴廊",
      imageSrc: "assets/stages/infinity_castle.jpg?v=hd73",
      fallbackThumb: "linear-gradient(135deg, #1b0a05, #6d280b, #ffb300)",
      ambientType: "embers",
      ambientColor: "#ffb300",
      floorTint: "rgba(30, 12, 5, 0.36)",
      rimColor: "rgba(255, 179, 0, 0.32)",
    },
    {
      id: "haruko_arena",
      name: "春高東京體育館",
      tag: "排球・橘色主場",
      imageSrc: "assets/stages/haruko_arena.jpg?v=hd82",
      fallbackThumb: "linear-gradient(135deg, #1c1106, #d97706, #00bcd4)",
      ambientType: "confetti",
      ambientColor: "#ffb74d",
      floorTint: "rgba(38, 22, 8, 0.30)",
      rimColor: "rgba(255, 167, 38, 0.28)",
    },
    {
      id: "castle_doom",
      name: "拉托維利亞城堡",
      tag: "MARVEL・杜姆雕像雷堡",
      imageSrc: "assets/stages/castle_doom.jpg?v=hd90",
      fallbackThumb: "linear-gradient(135deg, #07150d, #1b5e20, #37474f)",
      ambientType: "embers",
      ambientColor: "#00e676",
      floorTint: "rgba(8, 20, 14, 0.38)",
      rimColor: "rgba(0, 230, 118, 0.30)",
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

    // Overscan bounds (extra vertical overscan covers 4:3 iPad native full-screen with ZERO black bars!)
    const fast = !!window.__MOBILE_FAST_MODE;
    const padX = fast ? 180 : 380;
    const padY = fast ? 90 : 240;

    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -padX, -padY, width + padX * 2, height + padY * 2);
    } else {
      // Rich layered anime-style scenic Canvas backdrops (until morning 16:9 painted JPGs arrive!)
      const sky = ctx.createLinearGradient(0, -padY, 0, height + padY);
      if (stage.id === "final_valley") {
        // Dramatic stormy sunset-indigo sky + glowing full moon behind clouds
        sky.addColorStop(0, "#070c1c");
        sky.addColorStop(0.32, "#142442");
        sky.addColorStop(0.65, "#234a6b");
        sky.addColorStop(1, "#081724");
        ctx.fillStyle = sky;
        ctx.fillRect(-padX, -padY, width + padX * 2, height + padY * 2);

        // Glowing hazy moon + dramatic valley mist behind waterfall
        const moon = ctx.createRadialGradient(width * 0.5, 95, 18, width * 0.5, 95, 220);
        moon.addColorStop(0, "rgba(235, 248, 255, 0.92)");
        moon.addColorStop(0.28, "rgba(140, 210, 255, 0.35)");
        moon.addColorStop(1, "rgba(20, 40, 80, 0)");
        ctx.fillStyle = moon;
        ctx.beginPath(); ctx.arc(width * 0.5, 95, 220, 0, Math.PI * 2); ctx.fill();

        // Multi-stream cascading waterfall with animated foam streaks!
        const wfX = 430, wfW = 420;
        const wf = ctx.createLinearGradient(0, 120, 0, groundY);
        wf.addColorStop(0, "#5ec8f0");
        wf.addColorStop(0.5, "#1e6fa3");
        wf.addColorStop(1, "#b8f2ff");
        ctx.fillStyle = wf;
        ctx.fillRect(wfX, 120, wfW, groundY - 120);
        ctx.fillStyle = "rgba(230, 252, 255, 0.36)";
        for (let s = 0; s < 16; s++) {
          const sx = wfX + 14 + s * 25;
          const sy = 120 + ((s * 67 + time * 9) % (groundY - 160));
          ctx.fillRect(sx, sy, 6 + (s % 3) * 4, 58 + (s % 4) * 22);
        }

        // Sculpted jagged rocky gorge cliffs (left & right)
        ctx.fillStyle = "#101b29";
        ctx.beginPath();
        ctx.moveTo(-padX, groundY); ctx.lineTo(-padX, 30); ctx.lineTo(140, 52); ctx.lineTo(310, 120);
        ctx.lineTo(435, 130); ctx.lineTo(410, 340); ctx.lineTo(462, groundY); ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(width + padX, groundY); ctx.lineTo(width + padX, 30); ctx.lineTo(1140, 52); ctx.lineTo(970, 120);
        ctx.lineTo(845, 130); ctx.lineTo(870, 340); ctx.lineTo(818, groundY); ctx.closePath(); ctx.fill();

        // Towering carved Hashirama (left) & Madara (right) warrior statue silhouettes!
        const drawStatue = (sx, flip) => {
          ctx.save();
          ctx.translate(sx, 210);
          ctx.scale(flip, 1);
          ctx.fillStyle = "#1b2b3e";
          ctx.strokeStyle = "rgba(150, 215, 255, 0.28)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-62, 190); ctx.lineTo(-54, 40); ctx.lineTo(-78, 15);
          ctx.lineTo(-42, -38); ctx.lineTo(-22, -78); ctx.lineTo(18, -76);
          ctx.lineTo(36, -34); ctx.lineTo(74, 18); ctx.lineTo(52, 48); ctx.lineTo(58, 190);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          // Extended stone seal hand silhouette
          ctx.fillRect(42, -8, 44, 24);
          ctx.restore();
        };
        drawStatue(235, 1);
        drawStatue(1045, -1);

        // Swirling misty lake spray at waterfall base + dark reflective water surface
        const spray = ctx.createRadialGradient(width * 0.5, groundY - 8, 25, width * 0.5, groundY - 8, 340);
        spray.addColorStop(0, "rgba(225, 250, 255, 0.72)");
        spray.addColorStop(0.55, "rgba(120, 215, 255, 0.24)");
        spray.addColorStop(1, "rgba(10, 30, 50, 0)");
        ctx.fillStyle = spray;
        ctx.fillRect(wfX - 180, groundY - 120, wfW + 360, 130);

        const lake = ctx.createLinearGradient(0, groundY - 14, 0, height + padY);
        lake.addColorStop(0, "#1c4b6e");
        lake.addColorStop(0.35, "#0d263b");
        lake.addColorStop(1, "#040d16");
        ctx.fillStyle = lake;
        ctx.fillRect(-padX, groundY - 14, width + padX * 2, height - groundY + padY + 24);
      } else if (stage.id === "ua_arena") {
        // Grand Sunlit U.A. Sports Festival Colosseum Stadium!
        sky.addColorStop(0, "#092550");
        sky.addColorStop(0.35, "#1976d2");
        sky.addColorStop(0.68, "#81d4fa");
        sky.addColorStop(1, "#263238");
        ctx.fillStyle = sky;
        ctx.fillRect(-padX, -padY, width + padX * 2, height + padY * 2);

        // Stadium upper canopy & giant floodlight towers
        ctx.fillStyle = "#162133";
        ctx.beginPath(); ctx.ellipse(width * 0.5, groundY - 20, 940, 310, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = "#22324a";
        ctx.beginPath(); ctx.ellipse(width * 0.5, groundY - 20, 820, 235, 0, Math.PI, 0); ctx.fill();
        // Cheering audience color rows
        for (let r = 0; r < 5; r++) {
          ctx.strokeStyle = r % 2 === 0 ? "rgba(255, 213, 79, 0.25)" : "rgba(100, 220, 255, 0.22)";
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.ellipse(width * 0.5, groundY - 18, 790 - r * 55, 215 - r * 24, 0, Math.PI, 0); ctx.stroke();
        }
        // Bright arena spotlight cones
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        [180, 440, 840, 1100].forEach((lx) => {
          const beam = ctx.createLinearGradient(lx, -padY, width * 0.5, groundY);
          beam.addColorStop(0, "rgba(255, 250, 210, 0.36)");
          beam.addColorStop(1, "rgba(255, 250, 210, 0)");
          ctx.fillStyle = beam;
          ctx.beginPath();
          ctx.moveTo(lx - 18, -padY); ctx.lineTo(lx + 18, -padY);
          ctx.lineTo(lx + (width * 0.5 - lx) * 0.55 + 120, groundY);
          ctx.lineTo(lx + (width * 0.5 - lx) * 0.55 - 120, groundY);
          ctx.closePath(); ctx.fill();
        });
        ctx.restore();

        // Iconic concrete tournament platform with crisp white boundary ring
        const floor = ctx.createLinearGradient(0, groundY - 18, 0, height + padY);
        floor.addColorStop(0, "#b0bec5");
        floor.addColorStop(0.45, "#78909c");
        floor.addColorStop(1, "#37474f");
        ctx.fillStyle = floor;
        ctx.fillRect(-padX, groundY - 18, width + padX * 2, height - groundY + padY + 24);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 6;
        ctx.strokeRect(84, groundY - 8, width - 168, 120);
      } else if (stage.id === "tournament_void") {
        // Dragon Ball World of Void: Cosmic Nebula + Floating Shattered Kachi Katchin Arena!
        sky.addColorStop(0, "#040110");
        sky.addColorStop(0.38, "#1e0440");
        sky.addColorStop(0.72, "#0c1f4a");
        sky.addColorStop(1, "#03010a");
        ctx.fillStyle = sky;
        ctx.fillRect(-padX, -padY, width + padX * 2, height + padY * 2);

        // Swirling galactic void nebula & emerald/magenta aurora ribbons
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const neb1 = ctx.createRadialGradient(width * 0.5, 240, 30, width * 0.5, 240, 660);
        neb1.addColorStop(0, "rgba(213, 0, 249, 0.42)");
        neb1.addColorStop(0.45, "rgba(0, 229, 255, 0.2)");
        neb1.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = neb1;
        ctx.fillRect(-padX, -padY, width + padX * 2, height + padY * 2);
        for (let r = 0; r < 3; r++) {
          ctx.strokeStyle = r === 1 ? "rgba(0, 229, 255, 0.25)" : "rgba(224, 64, 251, 0.22)";
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.ellipse(width * 0.5, 250, 320 + r * 150, 75 + r * 32, Math.sin(time * 0.01 + r) * 0.12, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();

        // Floating distant shattered cosmic rocks + towering central countdown pillar
        ctx.fillStyle = "#1a1333";
        [[160, 260, 48], [320, 175, 32], [960, 190, 38], [1120, 280, 54]].forEach((rk) => {
          const fy = rk[1] + Math.sin(time * 0.03 + rk[0]) * 10;
          ctx.beginPath();
          ctx.moveTo(rk[0] - rk[2], fy); ctx.lineTo(rk[0], fy - rk[2] * 0.7);
          ctx.lineTo(rk[0] + rk[2], fy + 6); ctx.lineTo(rk[0] + rk[2] * 0.4, fy + rk[2] * 0.8);
          ctx.closePath(); ctx.fill();
        });
        ctx.fillStyle = "#181130";
        ctx.fillRect(width * 0.5 - 38, 105, 76, groundY - 105);
        ctx.strokeStyle = "#00e5ff";
        ctx.lineWidth = 3;
        ctx.strokeRect(width * 0.5 - 38, 105, 76, groundY - 105);

        // Glowing Kachi Katchin arena tile floor
        const vFloor = ctx.createLinearGradient(0, groundY - 14, 0, height + padY);
        vFloor.addColorStop(0, "#352659");
        vFloor.addColorStop(0.4, "#1a1230");
        vFloor.addColorStop(1, "#070410");
        ctx.fillStyle = vFloor;
        ctx.fillRect(-padX, groundY - 14, width + padX * 2, height - groundY + padY + 24);
      } else if (stage.id === "onigashima") {
        // Onigashima Skull Dome Rooftop: Crimson-Indigo Storm Sky, Massive Full Moon, Twin Oni Horns & Flame Clouds!
        sky.addColorStop(0, "#090414");
        sky.addColorStop(0.38, "#290a1e");
        sky.addColorStop(0.74, "#5c1118");
        sky.addColorStop(1, "#18050b");
        ctx.fillStyle = sky;
        ctx.fillRect(-padX, -padY, width + padX * 2, height + padY * 2);

        // Colossal Full Moon blazing behind storm clouds
        const moon = ctx.createRadialGradient(width * 0.5, 195, 20, width * 0.5, 195, 240);
        moon.addColorStop(0, "rgba(255, 250, 224, 0.96)");
        moon.addColorStop(0.36, "rgba(255, 210, 110, 0.42)");
        moon.addColorStop(1, "rgba(120, 20, 30, 0)");
        ctx.fillStyle = moon;
        ctx.beginPath(); ctx.arc(width * 0.5, 195, 240, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = "#fff9dc";
        ctx.beginPath(); ctx.arc(width * 0.5, 195, 92, 0, Math.PI * 2); ctx.fill();

        // Towering Curved Twin Skull Horns rising on left & right!
        ctx.fillStyle = "#160a14";
        ctx.strokeStyle = "rgba(255, 110, 64, 0.35)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(40, groundY); ctx.quadraticCurveTo(15, 260, 215, 45);
        ctx.quadraticCurveTo(130, 260, 175, groundY); ctx.closePath(); ctx.fill(); ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(width - 40, groundY); ctx.quadraticCurveTo(width - 15, 260, width - 215, 45);
        ctx.quadraticCurveTo(width - 130, 260, width - 175, groundY); ctx.closePath(); ctx.fill(); ctx.stroke();

        // Swirls of burning crimson Kaido flame clouds across horizon
        ctx.fillStyle = "rgba(229, 57, 53, 0.22)";
        for (let c = 0; c < 7; c++) {
          const cx = ((c * 240 + time * 0.6) % (width + 420)) - 210;
          const cy = 265 + (c % 3) * 42;
          ctx.beginPath(); ctx.ellipse(cx, cy, 155, 34, 0, 0, Math.PI * 2); ctx.fill();
        }

        // Cracked volcanic rock Skull Dome rooftop floor
        const oFloor = ctx.createLinearGradient(0, groundY - 16, 0, height + padY);
        oFloor.addColorStop(0, "#3a1e24");
        oFloor.addColorStop(0.35, "#1f0e14");
        oFloor.addColorStop(1, "#090306");
        ctx.fillStyle = oFloor;
        ctx.fillRect(-padX, groundY - 16, width + padX * 2, height - groundY + padY + 26);
      } else if (stage.id === "infinity_castle") {
        // Demon Slayer Infinity Castle: Escher-like floating wooden Japanese pavilions, warm shoji screens & lanterns!
        sky.addColorStop(0, "#120603");
        sky.addColorStop(0.42, "#2c1107");
        sky.addColorStop(0.78, "#4b1f0c");
        sky.addColorStop(1, "#160804");
        ctx.fillStyle = sky;
        ctx.fillRect(-padX, -padY, width + padX * 2, height + padY * 2);

        // Distant floating inverted shoji towers & wooden corridors
        const towers = [
          { x: -120, y: 40, w: 220, h: 460 },
          { x: 180, y: 120, w: 190, h: 380 },
          { x: 520, y: 30, w: 240, h: 480 },
          { x: 860, y: 95, w: 210, h: 410 },
          { x: 1140, y: 20, w: 240, h: 490 },
        ];
        towers.forEach((tw, idx) => {
          const drift = Math.sin(time * 0.012 + idx * 1.4) * 8;
          ctx.fillStyle = idx % 2 === 0 ? "#240e06" : "#1b0a04";
          ctx.fillRect(tw.x, tw.y + drift, tw.w, tw.h);
          ctx.strokeStyle = "#8d4e1f";
          ctx.lineWidth = 3;
          ctx.strokeRect(tw.x, tw.y + drift, tw.w, tw.h);
          // Warm glowing shoji lattice panels
          for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 3; c++) {
              const px = tw.x + 18 + c * ((tw.w - 36) / 3);
              const py = tw.y + drift + 28 + r * 92;
              const pw = (tw.w - 56) / 3;
              ctx.fillStyle = (r + c + idx) % 3 === 0 ? "rgba(255, 196, 86, 0.45)" : "rgba(255, 145, 45, 0.22)";
              ctx.fillRect(px, py, pw, 62);
              ctx.strokeStyle = "#3e1a09";
              ctx.lineWidth = 2;
              ctx.strokeRect(px, py, pw, 62);
            }
          }
        });

        // Glowing warm paper lanterns swaying across the void
        for (let l = 0; l < 7; l++) {
          const lx = 110 + l * 180;
          const ly = 140 + (l % 2) * 85 + Math.sin(time * 0.03 + l) * 6;
          const lg = ctx.createRadialGradient(lx, ly, 4, lx, ly, 48);
          lg.addColorStop(0, "rgba(255, 240, 180, 0.95)");
          lg.addColorStop(0.4, "rgba(255, 145, 0, 0.45)");
          lg.addColorStop(1, "rgba(255, 90, 0, 0)");
          ctx.fillStyle = lg;
          ctx.beginPath(); ctx.arc(lx, ly, 48, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#ffe082";
          ctx.fillRect(lx - 8, ly - 12, 16, 24);
        }

        // Crimson-framed tatami wooden combat bridge floor
        const cFloor = ctx.createLinearGradient(0, groundY - 14, 0, height + padY);
        cFloor.addColorStop(0, "#7a441e");
        cFloor.addColorStop(0.22, "#46220d");
        cFloor.addColorStop(1, "#140803");
        ctx.fillStyle = cFloor;
        ctx.fillRect(-padX, groundY - 14, width + padX * 2, height - groundY + padY + 24);
        ctx.fillStyle = "#b71c1c";
        ctx.fillRect(-padX, groundY - 14, width + padX * 2, 7);
      } else {
        ctx.fillStyle = "#10121e";
        ctx.fillRect(-padX, -padY, width + padX * 2, height + padY * 2);
      }
    }

    // Subtle cinematic vignette & ground contrast gradient (lightweight flat tint on mobile!)
    if (fast) {
      ctx.fillStyle = stage.floorTint;
      ctx.fillRect(-padX, groundY - 40, width + padX * 2, height - groundY + padY + 40);
      ctx.fillStyle = stage.rimColor;
      ctx.fillRect(-padX, groundY - 2, width + padX * 2, 5);
    } else {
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
    }

    // Domain / Genjutsu Backdrop Override! ("void" = Gojo, "shrine" = Sukuna, "tsukuyomi" = Itachi, "haki_sky" = Shanks, "gearshift" = Deku 120%, "nagi" = Giyu, "wisteria" = Shinobu)
    if (domainOverlay && domainOverlay.timer > 0) {
      const alpha = Math.min(0.92, domainOverlay.timer / 18);
      const dtype = domainOverlay.type || "void";
      ctx.save();
      ctx.globalAlpha = alpha;
      const domGrad = ctx.createRadialGradient(width * 0.5, height * 0.45, 20, width * 0.5, height * 0.45, 760);
      if (dtype === "nagi") {
        domGrad.addColorStop(0, "#00b0ff");
        domGrad.addColorStop(0.26, "#023e6b");
        domGrad.addColorStop(0.65, "#01162e");
        domGrad.addColorStop(1, "#000712");
      } else if (dtype === "wisteria") {
        domGrad.addColorStop(0, "#d500f9");
        domGrad.addColorStop(0.28, "#4a086b");
        domGrad.addColorStop(0.68, "#160326");
        domGrad.addColorStop(1, "#05010a");
      } else if (dtype === "gearshift") {
        domGrad.addColorStop(0, "#00e5ff");
        domGrad.addColorStop(0.24, "#063b52");
        domGrad.addColorStop(0.62, "#071020");
        domGrad.addColorStop(1, "#02050c");
      } else if (dtype === "haki_sky") {
        domGrad.addColorStop(0, "#7a081e");
        domGrad.addColorStop(0.28, "#290616");
        domGrad.addColorStop(0.68, "#0c0412");
        domGrad.addColorStop(1, "#030106");
      } else if (dtype === "shrine" || dtype === "tsukuyomi") {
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
      } else if (dtype === "haki_sky") {
        // SHANKS: CONQUEROR'S HAKI SKY SPLIT (霸王色裂天 — Parting Storm Clouds + Red-Black Haki Lightning!)
        const splitY = height * 0.27;
        const spread = 24 + Math.sin(time * 0.25) * 6;

        // Upper & lower parted dark New World storm cloud banks
        ctx.fillStyle = "rgba(10, 4, 16, 0.88)";
        for (let c = 0; c < 11; c++) {
          const cx = -60 + c * 145 + Math.sin(time * 0.04 + c) * 18;
          const r = 95 + (c % 3) * 28;
          ctx.beginPath();
          ctx.arc(cx, splitY - spread - 52, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(cx + 42, splitY + spread + 68, r * 0.85, 0, Math.PI * 2);
          ctx.fill();
        }

        // Blazing horizontal sky-splitting rift tearing the heavens in two
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const riftGrad = ctx.createLinearGradient(0, splitY - 55, 0, splitY + 55);
        riftGrad.addColorStop(0, "rgba(255, 23, 68, 0)");
        riftGrad.addColorStop(0.35, "rgba(255, 23, 68, 0.55)");
        riftGrad.addColorStop(0.5, "rgba(255, 235, 240, 0.92)");
        riftGrad.addColorStop(0.65, "rgba(255, 23, 68, 0.55)");
        riftGrad.addColorStop(1, "rgba(255, 23, 68, 0)");
        ctx.fillStyle = riftGrad;
        ctx.beginPath();
        ctx.moveTo(-padX, splitY - 8);
        ctx.quadraticCurveTo(width * 0.5, splitY - 46, width + padX, splitY - 6);
        ctx.lineTo(width + padX, splitY + 6);
        ctx.quadraticCurveTo(width * 0.5, splitY + 46, -padX, splitY + 8);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Bold jagged crimson-and-black Conqueror's Haki lightning bolts crackling across the entire sky!
        const seed = Math.floor(time / 3);
        for (let b = 0; b < 9; b++) {
          const bx = ((b * 157 + seed * 43) % (width + 80)) - 40;
          const by0 = splitY + ((b % 2 === 0) ? -14 : 14);
          const pts = [[bx, by0]];
          let lx = bx, ly = by0;
          for (let seg = 1; seg <= 6; seg++) {
            lx += Math.sin(seed * 1.7 + b * 3.1 + seg * 2.4) * 58;
            ly += (groundY - by0) / 6.2;
            pts.push([lx, ly]);
          }
          // Thick pitch-black Conqueror's Haki outline
          ctx.globalCompositeOperation = "source-over";
          ctx.strokeStyle = "rgba(8, 2, 10, 0.94)";
          ctx.lineWidth = 10;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
          ctx.stroke();

          // Blazing crimson core
          ctx.globalCompositeOperation = "lighter";
          ctx.strokeStyle = "#ff1744";
          ctx.lineWidth = 4.6;
          ctx.stroke();

          // White-hot center spine
          ctx.strokeStyle = "#ffe5ec";
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      } else if (dtype === "gearshift") {
        // DEKU 120% GEARSHIFT OVERDRIVE: Supersonic Cyan-Blue & Top-Gear Crimson Mach Speed Lines!
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < 24; i++) {
          const ly = ((i * 39 + time * 5) % (groundY + 40)) - 20;
          const lx = ((i * 211 + time * 42) % (width + 420)) - 210;
          const len = 180 + (i % 4) * 85;
          ctx.strokeStyle = i % 3 === 0 ? "rgba(255, 42, 133, 0.62)" : (i % 2 === 0 ? "rgba(0, 229, 255, 0.68)" : "rgba(0, 255, 157, 0.52)");
          ctx.lineWidth = i % 3 === 0 ? 4 : 2.6;
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx + len, ly);
          ctx.stroke();
        }
        ctx.restore();
      } else if (dtype === "nagi") {
        // GIYU TOMIOKA: ELEVENTH FORM DEAD CALM (凪) — Serene Mirror-Water Reflections
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let w = 0; w < 10; w++) {
          const ry = groundY - 22 + w * 14;
          ctx.strokeStyle = w % 2 === 0 ? "rgba(128, 229, 255, 0.55)" : "rgba(2, 136, 209, 0.45)";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(-padX, ry);
          ctx.quadraticCurveTo(width * 0.5, ry + Math.sin(time * 0.08 + w) * 6, width + padX, ry);
          ctx.stroke();
        }
        ctx.restore();
      } else if (dtype === "wisteria") {
        // SHINOBU KOCHO: WISTERIA NIGHT CANOPY — Hanging Glowing Purple Wisteria Clusters & Petals
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let b = 0; b < 18; b++) {
          const bx = ((b * 139 + time * 1.4) % (width + 80)) - 40;
          const by = ((b * 87 + time * 3.2) % (groundY - 20));
          ctx.fillStyle = b % 3 === 0 ? "rgba(0, 229, 255, 0.55)" : "rgba(213, 0, 249, 0.6)";
          ctx.beginPath();
          ctx.ellipse(bx, by, 6, 3.2, time * 0.05 + b, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (dtype === "doma_frost") {
        // DOMA: FREEZING LOTUS BLIZZARD REALM
        ctx.save();
        ctx.fillStyle = "rgba(8, 22, 34, 0.62)";
        ctx.fillRect(-padX, 0, width + padX * 2, height);
        ctx.globalCompositeOperation = "lighter";
        for (let b = 0; b < 22; b++) {
          const bx = ((b * 127 + time * 4.5) % (width + 80)) - 40;
          const by = ((b * 79 + time * 5.2) % (groundY - 10));
          ctx.fillStyle = b % 3 === 0 ? "rgba(244, 143, 177, 0.52)" : "rgba(224, 247, 250, 0.62)";
          ctx.beginPath();
          ctx.arc(bx, by, 2.8 + (b % 3), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (dtype === "hq_quick") {
        // HINATA ULTIMATE: Pitch-black dramatic spotlight with subtle orange court-speed streaks!
        ctx.save();
        ctx.fillStyle = "rgba(4, 4, 8, 0.78)";
        ctx.fillRect(-padX, 0, width + padX * 2, height);
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < 16; i++) {
          const ly = 60 + ((i * 47) % (groundY - 60));
          const lx = ((i * 211 + time * 26) % (width + 320)) - 160;
          ctx.strokeStyle = i % 2 === 0 ? "rgba(255, 111, 0, 0.55)" : "rgba(255, 214, 0, 0.42)";
          ctx.lineWidth = 2.6 + (i % 3);
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx + 150, ly);
          ctx.stroke();
        }
        ctx.restore();
      } else if (dtype === "hq_serve") {
        // OIKAWA ULTIMATE: Cyan-white court wind vortex streams!
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < 18; i++) {
          const ly = 45 + ((i * 43) % (groundY - 40));
          const lx = ((i * 197 + time * 28) % (width + 320)) - 160;
          ctx.strokeStyle = i % 2 === 0 ? "rgba(0, 229, 255, 0.58)" : "rgba(224, 247, 250, 0.45)";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx + 170, ly);
          ctx.stroke();
        }
        ctx.restore();
      } else if (dtype === "hq_king") {
        // KAGEYAMA ULTIMATE: Royal dark-blue & orange speed aura!
        ctx.save();
        ctx.fillStyle = "rgba(6, 12, 34, 0.65)";
        ctx.fillRect(-padX, 0, width + padX * 2, height);
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < 14; i++) {
          const ly = 55 + ((i * 51) % (groundY - 50));
          const lx = ((i * 223 + time * 24) % (width + 320)) - 160;
          ctx.strokeStyle = i % 3 === 0 ? "rgba(255, 111, 0, 0.48)" : "rgba(41, 98, 255, 0.58)";
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx + 145, ly);
          ctx.stroke();
        }
        ctx.restore();
      } else if (dtype === "marvel_doom") {
        // DR DOOM: Dark emerald arcane storm sky!
        ctx.save();
        ctx.fillStyle = "rgba(4, 16, 10, 0.72)";
        ctx.fillRect(-padX, 0, width + padX * 2, height);
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < 14; i++) {
          const lx = ((i * 199 + time * 19) % (width + 200)) - 100;
          ctx.strokeStyle = i % 2 === 0 ? "rgba(0, 230, 118, 0.55)" : "rgba(255, 214, 0, 0.35)";
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(lx, 0);
          ctx.lineTo(lx + Math.sin(time * 0.25 + i) * 55, groundY);
          ctx.stroke();
        }
        ctx.restore();
      } else if (dtype === "marvel_web") {
        // SPIDER-MAN: Dynamic crimson-blue web grid speed flash!
        ctx.save();
        ctx.fillStyle = "rgba(8, 14, 28, 0.62)";
        ctx.fillRect(-padX, 0, width + padX * 2, height);
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = "rgba(229, 57, 53, 0.42)";
        ctx.lineWidth = 2.2;
        for (let a = 0; a < 10; a++) {
          const ang = (a / 10) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(width * 0.5, height * 0.45);
          ctx.lineTo(width * 0.5 + Math.cos(ang) * width * 0.75, height * 0.45 + Math.sin(ang) * height * 0.75);
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.globalCompositeOperation = "lighter";
      for (let r = 1; r <= 7; r++) {
        const rad = ((r * 105 + time * 6) % 700) + 30;
        ctx.strokeStyle =
          dtype === "nagi"
            ? (r % 2 === 0 ? "rgba(128, 229, 255, 0.48)" : "rgba(0, 176, 255, 0.40)")
            : dtype === "wisteria"
            ? (r % 2 === 0 ? "rgba(213, 0, 249, 0.48)" : "rgba(0, 229, 255, 0.38)")
            : dtype === "gearshift"
            ? (r % 2 === 0 ? "rgba(0, 229, 255, 0.55)" : "rgba(255, 42, 133, 0.48)")
            : dtype === "haki_sky"
            ? (r % 2 === 0 ? "rgba(255, 23, 68, 0.42)" : "rgba(180, 10, 45, 0.35)")
            : dtype === "shrine" || dtype === "tsukuyomi"
              ? "rgba(255, 40, 70, 0.55)"
              : r % 2 === 0 ? "rgba(0, 229, 255, 0.55)" : "rgba(180, 90, 255, 0.45)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(width * 0.5, height * 0.45, rad * 1.2, rad * 0.72, Math.sin(time * 0.02 + r) * 0.25, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Atmospheric weather / drifting particles (lighter count on mobile for locked 60fps)
    const activeMotes = fast ? motes.slice(0, 12) : motes;
    ctx.save();
    if (stage.ambientType === "rain") {
      ctx.strokeStyle = "rgba(140, 235, 255, 0.28)";
      ctx.lineWidth = 1.4;
      activeMotes.forEach((m) => {
        const rx = ((m.x + time * -6) % (width + 200) + width + 200) % (width + 200) - 100;
        const ry = ((m.y + time * 18) % (height + 100) + height + 100) % (height + 100) - 50;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 6, ry + 24);
        ctx.stroke();
      });
    } else if (stage.ambientType === "sakura") {
      activeMotes.forEach((m) => {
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
      activeMotes.forEach((m, i) => {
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
      activeMotes.forEach((m, i) => {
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
      activeMotes.forEach((m, i) => {
        const sx = ((m.x + time * m.speedX * 0.6) % (width + 120) + width + 120) % (width + 120) - 60;
        const sy = ((m.y - time * m.speedY * 0.7 + Math.sin(time * 0.05 + m.phase) * 14) % height + height) % height;
        ctx.globalAlpha = 0.35 + 0.45 * Math.sin(time * 0.07 + m.phase);
        ctx.fillStyle = i % 3 === 0 ? "#00e5ff" : i % 2 === 0 ? "#d500f9" : "#ffffff";
        ctx.beginPath(); ctx.arc(sx, sy, m.size * 0.85, 0, Math.PI * 2); ctx.fill();
      });
    } else {
      // Glowing embers rising in Wasteland
      ctx.globalCompositeOperation = "lighter";
      activeMotes.forEach((m) => {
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

  window.STAGES = STAGES.filter((s) => s.id !== "ua_arena" || (() => { try { const u = JSON.parse(localStorage.getItem("anime_brawl_school_user_v1") || "null"); return !!(u && u.loggedIn && String(u.email || "").toLowerCase().split("@")[0] === "yshui") && localStorage.getItem("anime_brawl_mha_unlock_v1") === "2048"; } catch (e) { return false; } })()); // 雄英競技場：yshui + 2048 先見到
  window.drawStage = drawStage;
})();
