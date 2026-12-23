// High-Detail JUS-Style Pixel-Art Sprite Sheet Engine (All 15 All-Star Characters!)
// Features:
//  - Priority 1: Custom JUS Sprite Sheets from slicer.html (localStorage)
//  - Priority 2: Static JUS Sprite Sheets in assets/sheets/<id>.png + .json
//  - Priority 3: High-Craft 84x74 3-Tone Cel-Shaded Pixel-Art Sprites (expressive faces, detailed outfits, weapons & pixel smears!)
(function () {
  const ANIM_FALLBACKS = {
    idle: ["idle"],
    move: ["move", "idle"],
    dash: ["dash", "move", "idle"],
    jump: ["jump", "move", "idle"],
    guard: ["guard", "idle"],
    charge: ["charge", "idle"],
    attack1: ["attack1", "attack2", "idle"],
    attack2: ["attack2", "attack1", "idle"],
    attack3: ["attack3", "attack2", "attack1", "idle"],
    airAttack: ["airAttack", "attack2", "attack1", "jump", "idle"],
    skill1: ["skill1", "attack3", "attack1", "idle"],
    skill2: ["skill2", "skill1", "attack3", "idle"],
    ult: ["ult", "skill2", "skill1", "attack3", "idle"],
    hitstun: ["hitstun", "ko", "idle"],
    knockdown: ["knockdown", "hitstun", "ko", "idle"],
    ko: ["ko", "knockdown", "hitstun", "idle"],
  };

  function stripBackgroundToCanvas(img, bgKey, tolerance = 22) {
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0);
    if (!bgKey || bgKey === "none") return c;
    try {
      const imgData = ctx.getImageData(0, 0, w, h);
      const d = imgData.data;
      let tr, tg, tb;
      if (bgKey === "auto") {
        if (d[3] < 20) return c;
        tr = d[0]; tg = d[1]; tb = d[2];
      } else if (Array.isArray(bgKey)) {
        [tr, tg, tb] = bgKey;
      } else return c;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] === 0) continue;
        if (Math.abs(d[i] - tr) <= tolerance && Math.abs(d[i + 1] - tg) <= tolerance && Math.abs(d[i + 2] - tb) <= tolerance) {
          d[i + 3] = 0;
        }
      }
      ctx.putImageData(imgData, 0, 0);
    } catch (_) {}
    return c;
  }

  const PIXEL_PALETTES = {
    goku: {
      hair: "#171923", hairSh: "#090a0f", hairHi: "#424861", hairAwk: "#ffe600", hairAwkSh: "#d49b00", hairAwkHi: "#fffad1",
      skin: "#f8bf92", skinSh: "#ce875a", skinHi: "#ffe0c2",
      top: "#f56a12", topSh: "#b53a05", topHi: "#ff9b42", under: "#153670", belt: "#18428a",
      pants: "#f56a12", pantsSh: "#b53a05", boot: "#184694", bootTrim: "#f2db9e",
      eye: "#111", eyeAwk: "#e8f4ff", aura: "#00e5ff", auraAwk: "#e8f4ff",
      hairStyle: "goku", outfitStyle: "gi",
    },
    vegeta: {
      hair: "#151621", hairSh: "#08090e", hairHi: "#3d415c", hairAwk: "#00e5ff", hairAwkSh: "#0088cc", hairAwkHi: "#ccfbff",
      skin: "#f7be93", skinSh: "#cc865a", skinHi: "#ffe0c4",
      top: "#f0f3f8", topSh: "#b8c2d6", topHi: "#ffffff", under: "#163d94", belt: "#ffd000",
      pants: "#163d94", pantsSh: "#0b2054", boot: "#f0f3f8", bootTrim: "#ffd000",
      glove: "#f5f7fc", eye: "#111", eyeAwk: "#00ffff", aura: "#aa00ff", auraAwk: "#ffe600",
      hairStyle: "vegeta", outfitStyle: "saiyanArmor",
    },
    frieza: {
      hair: "#8e24aa", hairSh: "#580c70", hairHi: "#e1bee7", hairAwk: "#ffd600", hairAwkSh: "#b28700", hairAwkHi: "#fff9c4",
      skin: "#f2f4fa", skinSh: "#c0c8db", skinHi: "#ffffff", skinAwk: "#ffd600", skinAwkSh: "#c48d00",
      top: "#f2f4fa", topSh: "#c0c8db", topHi: "#ffffff", under: "#8e24aa", belt: "#6a1b9a",
      pants: "#f2f4fa", pantsSh: "#c0c8db", boot: "#e6ebf5", bootTrim: "#8e24aa",
      eye: "#d50000", eyeAwk: "#ff1744", aura: "#d500f9", auraAwk: "#ffd600",
      hairStyle: "frieza", outfitStyle: "frieza", hasTail: true,
    },
    naruto: {
      hair: "#ffd41c", hairSh: "#d49800", hairHi: "#fff7b0",
      skin: "#fac69d", skinSh: "#cf8b5e", skinHi: "#ffe5cc",
      top: "#ff7812", topSh: "#be4704", topHi: "#ffa84a", under: "#222636", belt: "#171a26",
      pants: "#ff7812", pantsSh: "#be4704", boot: "#1d315c", bootTrim: "#e1e7f0",
      eye: "#1a84ff", eyeAwk: "#ff2a2a", aura: "#ff8800", auraAwk: "#ff4400",
      headband: "#1b2e59", plate: "#dde3ed", hairStyle: "naruto", outfitStyle: "naruto", ninjaRun: true,
    },
    sasuke: {
      hair: "#16192b", hairSh: "#090b14", hairHi: "#3f466e",
      skin: "#fce2ce", skinSh: "#d2aa90", skinHi: "#fff2e6",
      top: "#eef2f8", topSh: "#bcc6db", topHi: "#ffffff", under: "#1c2036", belt: "#7c4dff",
      pants: "#1d2238", pantsSh: "#0c0f1c", boot: "#1b2030", bootTrim: "#9fb2bd",
      eye: "#ff1744", eyeAwk: "#d500f9", aura: "#00e5ff", auraAwk: "#aa00ff",
      sword: "katana", hairStyle: "sasuke", outfitStyle: "sasuke", ninjaRun: true,
    },
    itachi: {
      hair: "#12131d", hairSh: "#07070c", hairHi: "#34384f",
      skin: "#fbe1cd", skinSh: "#d1a68c", skinHi: "#fff0e3",
      top: "#161722", topSh: "#090a10", topHi: "#2c2f42", under: "#d50000", belt: "#d50000",
      pants: "#161722", pantsSh: "#090a10", boot: "#1a233b", bootTrim: "#cfd8dc",
      eye: "#ff1744", eyeAwk: "#ff0000", aura: "#ff1744", auraAwk: "#ff3d00",
      headband: "#181a24", plate: "#d5dde6", hairStyle: "itachi", outfitStyle: "akatsuki", ninjaRun: true,
    },
    ichigo: {
      hair: "#ff7314", hairSh: "#c44500", hairHi: "#ffc16e",
      skin: "#f9caa6", skinSh: "#ca8f67", skinHi: "#ffe6d1",
      top: "#1b1e2b", topSh: "#0b0d14", topHi: "#363b52", under: "#f2f5fa", belt: "#f2f5fa",
      pants: "#171a26", pantsSh: "#090b12", boot: "#edf1f7", bootTrim: "#9ca7b8",
      eye: "#4a2c14", eyeAwk: "#ff1744", aura: "#00b0ff", auraAwk: "#ff1744",
      sword: "zangetsu", hairStyle: "ichigo", outfitStyle: "ichigo",
    },
    byakuya: {
      hair: "#141624", hairSh: "#080910", hairHi: "#39405e",
      skin: "#fce2cf", skinSh: "#d1ab95", skinHi: "#fff2e8",
      top: "#f4f7fc", topSh: "#c2cce0", topHi: "#ffffff", under: "#171a26", belt: "#f4f7fc",
      pants: "#171a26", pantsSh: "#090b12", boot: "#eef1f7", bootTrim: "#9ca7b8",
      eye: "#37474f", eyeAwk: "#ff80ab", aura: "#ff80ab", auraAwk: "#ff4081",
      sword: "katana", hairStyle: "byakuya", outfitStyle: "captain",
    },
    aizen: {
      hair: "#4e342e", hairSh: "#2b1b17", hairHi: "#8d6e63",
      skin: "#fbe1cc", skinSh: "#d1a88e", skinHi: "#fff0e3",
      top: "#f5f8fc", topSh: "#c5d0e3", topHi: "#ffffff", under: "#181b26", belt: "#aa00ff",
      pants: "#181b26", pantsSh: "#090b12", boot: "#edf1f7", bootTrim: "#b388ff",
      eye: "#5d4037", eyeAwk: "#d500f9", aura: "#aa00ff", auraAwk: "#e040fb",
      sword: "katana", hairStyle: "aizen", outfitStyle: "captain",
    },
    gojo: {
      hair: "#eef4ff", hairSh: "#bac8e6", hairHi: "#ffffff",
      skin: "#fce2ca", skinSh: "#d1a482", skinHi: "#fff3e6",
      top: "#1a2138", topSh: "#0c1020", topHi: "#344169", under: "#121728", belt: "#101424",
      pants: "#151c30", pantsSh: "#0a0d1a", boot: "#0e101a", bootTrim: "#3f4b6e",
      eye: "#00e5ff", eyeAwk: "#00ffff", aura: "#00b0ff", auraAwk: "#aa00ff",
      blindfold: true, hairStyle: "gojo", outfitStyle: "gojo",
    },
    sukuna: {
      hair: "#ff859b", hairSh: "#c94c66", hairHi: "#ffccd6",
      skin: "#fad0b5", skinSh: "#cf997a", skinHi: "#ffe7d6",
      top: "#f2ece6", topSh: "#c4b9ae", topHi: "#ffffff", under: "#18141e", belt: "#18141e",
      pants: "#1b1826", pantsSh: "#0d0b14", boot: "#262230", bootTrim: "#d50000",
      eye: "#ff1744", eyeAwk: "#ff0000", aura: "#ff1744", auraAwk: "#d50000",
      hairStyle: "sukuna", outfitStyle: "sukuna",
    },
    yuji: {
      hair: "#ff7d97", hairSh: "#c74864", hairHi: "#ffc4d1",
      skin: "#f9caa6", skinSh: "#ce9268", skinHi: "#ffe6d1",
      top: "#19233d", topSh: "#0d1324", topHi: "#32436e", under: "#e53935", belt: "#121726",
      pants: "#19233d", pantsSh: "#0d1324", boot: "#c62828", bootTrim: "#ffffff",
      eye: "#795548", eyeAwk: "#ff1744", aura: "#00e5ff", auraAwk: "#ff1744",
      hairStyle: "yuji", outfitStyle: "yuji",
    },
    deku: {
      hair: "#0e5e46", hairSh: "#063628", hairHi: "#28b88a",
      skin: "#fbd2ae", skinSh: "#ce9468", skinHi: "#ffe9d4",
      top: "#0e7a6f", topSh: "#074a43", topHi: "#26b3a4", under: "#1c222e", belt: "#d32f2f",
      pants: "#0b6158", pantsSh: "#063b36", boot: "#bd1e1e", bootTrim: "#282e38",
      glove: "#f5f2e6", eye: "#00c853", eyeAwk: "#18ffff", aura: "#00e676", auraAwk: "#18ffff",
      hairStyle: "deku", outfitStyle: "deku", ninjaRun: true,
    },
    bakugo: {
      hair: "#f5da84", hairSh: "#c9a042", hairHi: "#fff7cc",
      skin: "#fad0ae", skinSh: "#cf956a", skinHi: "#ffe8d4",
      top: "#1e2029", topSh: "#0d0e14", topHi: "#393d4f", under: "#ff6d00", belt: "#2e7d32",
      pants: "#1b1d26", pantsSh: "#0d0e14", boot: "#1e2029", bootTrim: "#ff6d00",
      glove: "#2e7d32", eye: "#ff1744", eyeAwk: "#ff9100", aura: "#ff6d00", auraAwk: "#ffd600",
      hairStyle: "bakugo", outfitStyle: "bakugo",
    },
    todoroki: {
      hair: "#e53935", hairSh: "#a11c19", hairHi: "#f5f8ff",
      skin: "#fce2cc", skinSh: "#d1a88e", skinHi: "#fff3e8",
      top: "#1b3f82", topSh: "#0e224d", topHi: "#3665bd", under: "#cfd8dc", belt: "#b0bec5",
      pants: "#1b3f82", pantsSh: "#0e224d", boot: "#f2f5fa", bootTrim: "#90a4ae",
      eye: "#29b6f6", eyeAwk: "#ff6d00", aura: "#00e5ff", auraAwk: "#ff5722",
      hairStyle: "todoroki", outfitStyle: "todoroki",
    },
    luffy: {
      hair: "#12131d", hairSh: "#06070c", hairHi: "#35394f",
      hairAwk: "#ffffff", hairAwkSh: "#d8e2f0", hairAwkHi: "#ffffff",
      skin: "#f8bf92", skinSh: "#cc865a", skinHi: "#ffe0c4",
      top: "#e53935", topSh: "#9e1414", topHi: "#ff6f60", under: "#f8bf92", belt: "#ffd600",
      pants: "#1e56a0", pantsSh: "#103266", boot: "#c69258", bootTrim: "#ffd600",
      eye: "#111", eyeAwk: "#ff1744", aura: "#ff1744", auraAwk: "#ffffff",
      hairStyle: "luffy", outfitStyle: "luffy",
    },
    zoro: {
      hair: "#2e9c4f", hairSh: "#185c2d", hairHi: "#70e690",
      skin: "#f5c299", skinSh: "#c98b60", skinHi: "#ffe2c7",
      top: "#164028", topSh: "#0a2114", topHi: "#286e46", under: "#164028", belt: "#c62828",
      pants: "#171c24", pantsSh: "#0a0c10", boot: "#141820", bootTrim: "#00e676",
      eye: "#1a1a1a", eyeAwk: "#00ff88", aura: "#00e676", auraAwk: "#aa00ff",
      sword: "katana", hairStyle: "zoro", outfitStyle: "zoro",
    },
    shanks: {
      hair: "#c62828", hairSh: "#7f0000", hairHi: "#ff5f52",
      skin: "#f6c49d", skinSh: "#ca8c62", skinHi: "#ffe2ca",
      top: "#15161f", topSh: "#08090e", topHi: "#2e3142", under: "#f2f4fa", belt: "#b71c1c",
      pants: "#2b2d3c", pantsSh: "#151621", boot: "#5d4037", bootTrim: "#ffd54f",
      eye: "#222", eyeAwk: "#ff1744", aura: "#d50000", auraAwk: "#ff1744",
      sword: "katana", hairStyle: "shanks", outfitStyle: "shanks",
    },
    tanjiro: {
      hair: "#4a1118", hairSh: "#1f0509", hairHi: "#8c2330",
      skin: "#fbd4b4", skinSh: "#cf9974", skinHi: "#ffeadd",
      top: "#00a878", topSh: "#0e1415", topHi: "#4ce0b3", under: "#161820", belt: "#f5f5f5",
      pants: "#161820", pantsSh: "#090a10", boot: "#f5f5f5", bootTrim: "#00a878",
      eye: "#7b1fa2", eyeAwk: "#ff1744", aura: "#00e5ff", auraAwk: "#ff3d00",
      sword: "katana", hairStyle: "tanjiro", outfitStyle: "tanjiro",
    },
    zenitsu: {
      hair: "#ffd600", hairSh: "#ff8f00", hairHi: "#fff9c4",
      skin: "#fce0c4", skinSh: "#d1a37e", skinHi: "#fff2e5",
      top: "#ff9800", topSh: "#e65100", topHi: "#ffd600", under: "#161820", belt: "#f5f5f5",
      pants: "#161820", pantsSh: "#090a10", boot: "#f5f5f5", bootTrim: "#ffd600",
      eye: "#ff8f00", eyeAwk: "#00e5ff", aura: "#ffd600", auraAwk: "#00e5ff",
      sword: "katana", hairStyle: "zenitsu", outfitStyle: "zenitsu",
    },
    akaza: {
      hair: "#ff4081", hairSh: "#ad1457", hairHi: "#ff80ab",
      skin: "#e3ecf5", skinSh: "#a8bed4", skinHi: "#ffffff",
      top: "#c2185b", topSh: "#7b0d3a", topHi: "#f06292", under: "#3b5998", belt: "#00e5ff",
      pants: "#f5f7fa", pantsSh: "#b0bec5", boot: "#283593", bootTrim: "#ff4081",
      eye: "#ffd600", eyeAwk: "#00e5ff", aura: "#40c4ff", auraAwk: "#ff4081",
      hairStyle: "akaza", outfitStyle: "akaza",
    },
    giyu: {
      hair: "#121626", hairSh: "#070912", hairHi: "#283558",
      skin: "#fce0c4", skinSh: "#d1a37e", skinHi: "#fff2e5",
      top: "#6d222c", topSh: "#0288d1", topHi: "#80e5ff", under: "#161820", belt: "#f5f5f5",
      pants: "#161820", pantsSh: "#090a10", boot: "#f5f5f5", bootTrim: "#0288d1",
      eye: "#0277bd", eyeAwk: "#00e5ff", aura: "#0091ea", auraAwk: "#00e5ff",
      sword: "katana", hairStyle: "giyu", outfitStyle: "giyu",
    },
    shinobu: {
      hair: "#1c132b", hairSh: "#0c0714", hairHi: "#9c27b0",
      skin: "#fce6d4", skinSh: "#d6b094", skinHi: "#fff7f0",
      top: "#f3e5f5", topSh: "#ce93d8", topHi: "#80deea", under: "#1d1a26", belt: "#f5f5f5",
      pants: "#1d1a26", pantsSh: "#0d0b14", boot: "#f3e5f5", bootTrim: "#b388ff",
      eye: "#9c27b0", eyeAwk: "#d500f9", aura: "#b388ff", auraAwk: "#d500f9",
      sword: "katana", hairStyle: "shinobu", outfitStyle: "shinobu",
    },
    doma: {
      hair: "#f5e6c8", hairSh: "#c9b28a", hairHi: "#fff9eb",
      skin: "#f2e9e4", skinSh: "#cbbab0", skinHi: "#ffffff",
      top: "#8e2430", topSh: "#58131b", topHi: "#e0f7fa", under: "#1c1b22", belt: "#f5f5f5",
      pants: "#bdb7ab", pantsSh: "#8d867a", boot: "#212121", bootTrim: "#ffd54f",
      eye: "#f48fb1", eyeAwk: "#00e5ff", aura: "#80deea", auraAwk: "#e0f7fa",
      hairStyle: "gojo", outfitStyle: "default",
    },
    hinata: {
      hair: "#ff6d00", hairSh: "#c43e00", hairHi: "#ffab40",
      skin: "#fce0c4", skinSh: "#d1a37e", skinHi: "#fff2e5",
      top: "#181a24", topSh: "#0c0e14", topHi: "#ff6f00", under: "#ff6f00", belt: "#ff6f00",
      pants: "#181a24", pantsSh: "#0b0c12", boot: "#f5f5f5", bootTrim: "#ff6f00",
      eye: "#e65100", eyeAwk: "#ffd600", aura: "#ff6f00", auraAwk: "#ff3d00",
      hairStyle: "naruto", outfitStyle: "default",
    },
    kageyama: {
      hair: "#12182b", hairSh: "#070a14", hairHi: "#2c3e6b",
      skin: "#f8d8be", skinSh: "#c99b78", skinHi: "#fff0e0",
      top: "#181a24", topSh: "#0b0c14", topHi: "#ff6f00", under: "#1e40af", belt: "#ff6f00",
      pants: "#181a24", pantsSh: "#0b0c12", boot: "#111827", bootTrim: "#2962ff",
      eye: "#1e40af", eyeAwk: "#00b0ff", aura: "#2962ff", auraAwk: "#00e5ff",
      hairStyle: "sasuke", outfitStyle: "default",
    },
    oikawa: {
      hair: "#6d4c41", hairSh: "#3e2723", hairHi: "#a1887f",
      skin: "#fce4cc", skinSh: "#d4a882", skinHi: "#fff4e8",
      top: "#f5f7fa", topSh: "#cfd8dc", topHi: "#00bcd4", under: "#00bcd4", belt: "#00bcd4",
      pants: "#00838f", pantsSh: "#005662", boot: "#f5f7fa", bootTrim: "#00bcd4",
      eye: "#4e342e", eyeAwk: "#00e5ff", aura: "#00bcd4", auraAwk: "#00e5ff",
      hairStyle: "gojo", outfitStyle: "default",
    },
    drdoom: {
      hair: "#1b5e20", hairSh: "#0b2e10", hairHi: "#2e7d32",
      skin: "#cfd8dc", skinSh: "#78909c", skinHi: "#eceff1",
      top: "#1b5e20", topSh: "#0d3b14", topHi: "#00c853", under: "#90a4ae", belt: "#795548",
      pants: "#78909c", pantsSh: "#455a64", boot: "#546e7a", bootTrim: "#00c853",
      eye: "#00e676", eyeAwk: "#ffd600", aura: "#00c853", auraAwk: "#f8fafc",
      hairStyle: "sasuke", outfitStyle: "default",
    },
    ironman: {
      hair: "#b71c1c", hairSh: "#7f0000", hairHi: "#e53935",
      skin: "#ffd600", skinSh: "#c79a00", skinHi: "#fff59d",
      top: "#c62828", topSh: "#8e0000", topHi: "#ffd600", under: "#00e5ff", belt: "#ffd600",
      pants: "#b71c1c", pantsSh: "#7f0000", boot: "#ffd600", bootTrim: "#00e5ff",
      eye: "#00e5ff", eyeAwk: "#ffffff", aura: "#00e5ff", auraAwk: "#ffd600",
      hairStyle: "gojo", outfitStyle: "default",
    },
    spiderman: {
      hair: "#d32f2f", hairSh: "#8e0000", hairHi: "#ff5252",
      skin: "#d32f2f", skinSh: "#8e0000", skinHi: "#ff5252",
      top: "#d32f2f", topSh: "#1565c0", topHi: "#ff5252", under: "#1565c0", belt: "#1565c0",
      pants: "#1565c0", pantsSh: "#0d47a1", boot: "#d32f2f", bootTrim: "#ffd600",
      eye: "#ffffff", eyeAwk: "#ffd600", aura: "#1e88e5", auraAwk: "#ffd600",
      hairStyle: "deku", outfitStyle: "default",
    },
  };

  function px(ctx, x, y, w, h, col) {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // Draw a crisp pixelated angled limb segment with 2-tone cel shading!
  function pxLimb(ctx, x1, y1, x2, y2, thick, col, shCol) {
    const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
    const half = Math.floor(thick / 2);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(x1 + (x2 - x1) * t);
      const cy = Math.round(y1 + (y2 - y1) * t);
      px(ctx, cx - half, cy - half, thick, thick, col);
      px(ctx, cx - half, cy, Math.max(1, half), Math.max(1, thick - half), shCol);
    }
  }

  function addPixelOutline(ctx, w, h) {
    const src = ctx.getImageData(0, 0, w, h);
    const dst = ctx.createImageData(w, h);
    const s = src.data;
    const d = dst.data;
    d.set(s);
    const hasPx = (x, y) => x >= 0 && x < w && y >= 0 && y < h && s[(y * w + x) * 4 + 3] > 180;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        if (s[idx + 3] > 180) continue;
        if (hasPx(x - 1, y) || hasPx(x + 1, y) || hasPx(x, y - 1) || hasPx(x, y + 1)) {
          d[idx] = 10; d[idx + 1] = 10; d[idx + 2] = 18; d[idx + 3] = 255;
        }
      }
    }
    ctx.putImageData(dst, 0, 0);
  }

  function renderDetailedPixelFrame(charId, anim, fIdx, awakened) {
    const W = 84, H = 74;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.imageSmoothingEnabled = false;

    const p = PIXEL_PALETTES[charId] || PIXEL_PALETTES.goku;
    const hair = awakened && p.hairAwk ? p.hairAwk : p.hair;
    const hairSh = awakened && p.hairAwkSh ? p.hairAwkSh : p.hairSh;
    const hairHi = awakened && p.hairAwkHi ? p.hairAwkHi : p.hairHi;
    const skin = awakened && p.skinAwk ? p.skinAwk : p.skin;
    const skinSh = awakened && p.skinAwkSh ? p.skinAwkSh : p.skinSh;
    const topCol = charId === "frieza" && awakened ? "#ffd600" : p.top;
    const topSh = charId === "frieza" && awakened ? "#c48d00" : p.topSh;
    const pantsCol = charId === "frieza" && awakened ? "#ffd600" : p.pants;
    const pantsSh = charId === "frieza" && awakened ? "#c48d00" : p.pantsSh;

    // Ground is at y = 70, center cx = 36
    let cx = 36, bodyY = 34, leanX = 0;
    let lFootX = 28, lFootY = 68, rFootX = 44, rFootY = 68;
    let lHandX = 26, lHandY = 42, rHandX = 47, rHandY = 40;
    let fistScale = 1;
    let kickHigh = false;
    let faceExpr = "fierce"; // fierce | shout | hurt
    let swordMode = "idle";
    let smearType = null;
    let orb = null;

    if (anim === "idle") {
      const b = fIdx % 2 === 1 ? 1 : 0;
      bodyY = 34 + b;
      rHandX = 48; rHandY = 39 + b;
      lHandX = 27; lHandY = 42 - b;
    } else if (anim === "move" || anim === "dash") {
      const cyc = fIdx % 4;
      leanX = anim === "dash" ? 6 : 3;
      bodyY = 34 - (cyc % 2) * 2;
      const step = [9, 2, -9, -2][cyc];
      lFootX = 35 - step; rFootX = 37 + step;
      lFootY = cyc === 0 ? 63 : 68; rFootY = cyc === 2 ? 63 : 68;
      if (p.ninjaRun) {
        lHandX = 18; lHandY = 40; rHandX = 21; rHandY = 43;
      } else {
        lHandX = 35 - step; rHandX = 37 + step;
        lHandY = 41; rHandY = 41;
      }
      swordMode = "run";
    } else if (anim === "jump") {
      bodyY = 28;
      lFootX = 30; lFootY = 60; rFootX = 44; rFootY = 56;
      lHandX = 24; lHandY = 30; rHandX = 49; rHandY = 29;
    } else if (anim === "guard") {
      bodyY = 37;
      lFootX = 26; rFootX = 46;
      lHandX = 44; lHandY = 31; rHandX = 47; rHandY = 33;
      swordMode = "guard";
    } else if (anim === "charge") {
      faceExpr = "shout";
      bodyY = 37 + (fIdx % 2);
      lFootX = 25; rFootX = 47;
      lHandX = 23; lHandY = 45; rHandX = 49; rHandY = 45;
    } else if (anim === "attack1") {
      faceExpr = "shout";
      if (fIdx === 0) {
        leanX = -2; rHandX = 32; rHandY = 40; swordMode = "overhead";
      } else {
        leanX = 4; rHandX = 62; rHandY = 36; lHandX = 23; lHandY = 42;
        lFootX = 25; rFootX = 48; fistScale = 1.45;
        swordMode = "slash1"; smearType = "jab";
      }
    } else if (anim === "attack2" || anim === "airAttack") {
      faceExpr = "shout";
      if (fIdx === 0) {
        leanX = -2; swordMode = "slash1";
      } else {
        leanX = -2; kickHigh = !p.sword;
        rFootX = 60; rFootY = 46;
        rHandX = p.sword ? 58 : 24; rHandY = p.sword ? 26 : 34;
        swordMode = "slash2"; smearType = "kick";
      }
    } else if (anim === "attack3") {
      faceExpr = "shout";
      if (fIdx === 0) {
        bodyY = 40; rHandX = 26; rHandY = 46; swordMode = "overhead";
      } else {
        bodyY = 26; leanX = 5;
        rHandX = 56; rHandY = p.sword ? 44 : 18; fistScale = 1.65;
        lFootX = 26; rFootX = 48; rFootY = 63;
        swordMode = "slash1"; smearType = "upper";
      }
    } else if (anim === "skill1") {
      faceExpr = "shout";
      leanX = 3; rHandX = 58; rHandY = 36; lHandX = 24; lHandY = 42;
      orb = { x: 63, y: 36, r: 5, col: p.aura };
      if (p.sword) { swordMode = "thrust"; smearType = "jab"; }
    } else if (anim === "skill2" || anim === "ult") {
      faceExpr = "shout";
      if (fIdx === 0) {
        bodyY = 37; leanX = -2;
        const isBeamCharge = charId === "goku" || charId === "vegeta";
        rHandX = isBeamCharge ? 28 : 48;
        lHandX = isBeamCharge ? 25 : 26;
        rHandY = (charId === "frieza" || (charId === "naruto" && anim === "ult")) ? 16 : 42;
        swordMode = "overhead";
        orb = {
          x: rHandX + 2, y: rHandY,
          r: anim === "ult" ? 8 : 5,
          col: anim === "ult" ? p.auraAwk : p.aura,
        };
      } else {
        bodyY = 36; leanX = 5; lFootX = 23; rFootX = 50;
        rHandX = 62; rHandY = 36;
        lHandX = (charId === "goku" || charId === "vegeta") ? 57 : 23;
        lHandY = (charId === "goku" || charId === "vegeta") ? 38 : 42;
        swordMode = "slash1"; smearType = "heavy";
      }
    } else if (anim === "hitstun" || anim === "knockdown") {
      faceExpr = "hurt";
      leanX = -6; bodyY = 33;
      lHandX = 21; lHandY = 25; rHandX = 48; rHandY = 24;
      lFootX = 31; rFootX = 49; rFootY = 60;
    } else if (anim === "ko") {
      px(ctx, 18, 58, 30, 10, topCol);
      px(ctx, 46, 60, 14, 8, pantsCol);
      px(ctx, 58, 59, 7, 9, p.boot);
      px(ctx, 8, 54, 14, 13, skin);
      px(ctx, 4, 51, 13, 8, hair);
      addPixelOutline(ctx, W, H);
      return c;
    }

    const tx = cx + leanX;
    const hipY = bodyY + 15;

    // Frieza Whipping Tail
    if (p.hasTail) {
      pxLimb(ctx, tx - 6, hipY + 3, tx - 22, hipY - 2 + (fIdx % 2) * 3, 4, topCol, topSh);
    }

    // 1. Back Leg & Sculpted Boot (Wide flared Hakama for Ichigo/Byakuya/Aizen/Sukuna/Demon Slayer!)
    const isHakama = ["ichigo", "byakuya", "aizen", "sukuna", "tanjiro", "zenitsu", "akaza", "giyu", "shinobu"].includes(charId);
    const legW = isHakama ? 9 : charId === "gojo" ? 5 : 6;
    pxLimb(ctx, tx - 4, hipY, (tx - 4 + lFootX) * 0.5 - 2, (hipY + lFootY) * 0.5, legW, pantsSh, "#090a12");
    pxLimb(ctx, (tx - 4 + lFootX) * 0.5 - 2, (hipY + lFootY) * 0.5, lFootX, lFootY - 3, isHakama ? 10 : legW - 1, pantsSh, "#090a12");
    px(ctx, lFootX - 3, lFootY - 4, 10, 5, p.boot);
    px(ctx, lFootX - 3, lFootY - 4, 7, 2, p.bootTrim);

    // 2. Back Arm & Hand (Bakugo gets huge grenade gauntlet on BOTH arms!)
    const handCol = p.glove || skin;
    const bArmCol = charId === "goku" ? skinSh : topSh;
    pxLimb(ctx, tx - 5, bodyY + 4, lHandX, lHandY, 5, bArmCol, "#0b0c14");
    if (charId === "bakugo") {
      px(ctx, lHandX - 5, lHandY - 5, 10, 10, "#2e7d32");
      px(ctx, lHandX - 5, lHandY - 1, 10, 3, "#ff6d00");
    } else {
      px(ctx, lHandX - 3, lHandY - 3, 6, 6, handCol);
    }

    // 3. Front Leg & Boot (High Kick or Stride!)
    if (kickHigh) {
      pxLimb(ctx, tx + 3, hipY - 2, rFootX - 4, rFootY, legW + 1, pantsCol, pantsSh);
      px(ctx, rFootX - 4, rFootY - 4, 11, 8, p.boot);
      px(ctx, rFootX - 4, rFootY - 4, 8, 2, p.bootTrim);
    } else {
      const kneeX = (tx + 4 + rFootX) * 0.5 + 3;
      const kneeY = (hipY + rFootY) * 0.5 - 1;
      pxLimb(ctx, tx + 4, hipY, kneeX, kneeY, legW + 1, pantsCol, pantsSh);
      pxLimb(ctx, kneeX, kneeY, rFootX, rFootY - 3, isHakama ? 10 : legW, pantsCol, pantsSh);
      px(ctx, rFootX - 3, rFootY - 4, 11, 5, p.boot);
      px(ctx, rFootX - 3, rFootY - 4, 8, 2, p.bootTrim);
      if (charId === "naruto") px(ctx, kneeX - 3, kneeY - 4, 6, 4, "#f4f6fa");
      if (charId === "frieza") px(ctx, kneeX - 3, kneeY + 2, 6, 5, p.under); // Frieza purple shin bio-plate!
    }

    // 4. Sculpted 3-Tone Cel-Shaded Torso & Detailed Outfits!
    px(ctx, tx - 8, bodyY, 16, 16, topCol);
    px(ctx, tx - 8, bodyY, 5, 16, topSh);
    px(ctx, tx + 5, bodyY + 1, 3, 13, p.topHi);

    if (p.outfitStyle === "gi") {
      px(ctx, tx - 3, bodyY, 8, 6, p.under);
      px(ctx, tx + 1, bodyY + 7, 4, 4, "#ffffff"); // Goku Kanji chest patch!
      px(ctx, tx + 2, bodyY + 8, 2, 2, "#111");
      px(ctx, tx - 8, bodyY + 12, 16, 4, p.belt);
      pxLimb(ctx, tx - 7, bodyY + 14, tx - 16, bodyY + 19 + (fIdx % 2) * 2, 3, p.belt, "#0b2054");
    } else if (p.outfitStyle === "saiyanArmor") {
      // Iconic flared Saiyan Armor Shoulder Pauldrons!
      px(ctx, tx - 12, bodyY - 2, 7, 6, "#ffd000");
      px(ctx, tx + 5, bodyY - 2, 7, 6, "#ffd000");
      px(ctx, tx - 9, bodyY - 1, 18, 4, "#ffd000");
      px(ctx, tx - 6, bodyY + 5, 12, 2, "#b8c2d6");
      px(ctx, tx - 6, bodyY + 9, 12, 2, "#b8c2d6");
      px(ctx, tx - 8, bodyY + 12, 16, 4, p.under);
    } else if (p.outfitStyle === "frieza") {
      px(ctx, tx - 4, bodyY + 3, 9, 7, p.under); // Glossy purple chest gem
      px(ctx, tx - 2, bodyY + 4, 3, 2, "#e1bee7");
    } else if (p.outfitStyle === "naruto") {
      px(ctx, tx - 8, bodyY, 16, 7, p.under);
      px(ctx, tx + 1, bodyY, 2, 16, "#ffffff"); // Center jacket zipper
      px(ctx, tx - 8, bodyY + 13, 16, 3, p.belt);
    } else if (p.outfitStyle === "sasuke") {
      px(ctx, tx - 9, bodyY - 2, 18, 4, topCol); // High Uchiha collar
      px(ctx, tx - 8, bodyY + 11, 16, 5, p.belt); // Purple rope belt!
      pxLimb(ctx, tx - 7, bodyY + 13, tx - 15, bodyY + 19, 4, p.belt, "#4a148c");
    } else if (p.outfitStyle === "akatsuki") {
      px(ctx, tx - 11, bodyY, 22, 27, topCol); // Full calf-length Akatsuki cloak!
      px(ctx, tx - 9, bodyY - 4, 18, 5, "#d50000");
      px(ctx, tx - 7, bodyY + 5, 7, 4, "#d50000"); px(ctx, tx - 6, bodyY + 6, 5, 2, "#ff8a80");
      px(ctx, tx + 2, bodyY + 15, 7, 4, "#d50000"); px(ctx, tx + 3, bodyY + 16, 5, 2, "#ff8a80");
    } else if (p.outfitStyle === "ichigo") {
      for (let k = 0; k < 14; k++) px(ctx, tx - 7 + k, bodyY + k, 3, 2, "#f4f7fc"); // Diagonal white sash
      px(ctx, tx - 8, bodyY + 13, 16, 3, "#f4f7fc");
      pxLimb(ctx, tx - 7, bodyY + 15, tx - 15, bodyY + 21, 3, "#f4f7fc", "#9ca7b8");
    } else if (p.outfitStyle === "captain") {
      px(ctx, tx - 3, bodyY, 6, 17, p.under); // Black kimono center
      px(ctx, tx - 10, bodyY, 7, 21, topCol); // White Captain Haori left/right
      px(ctx, tx + 3, bodyY, 7, 21, topCol);
      px(ctx, tx - 10, bodyY, 3, 21, topSh);
      if (charId === "byakuya") px(ctx, tx - 7, bodyY - 2, 15, 5, "#eaf2ff"); // Silver-white scarf!
      if (charId === "aizen") px(ctx, tx - 8, bodyY + 12, 16, 4, p.belt);
    } else if (p.outfitStyle === "gojo") {
      px(ctx, tx - 6, bodyY - 3, 13, 5, topCol); // Tall Jujutsu collar
      px(ctx, tx + 3, bodyY + 1, 3, 3, "#ffd000"); // Gold swirl button
    } else if (p.outfitStyle === "sukuna") {
      px(ctx, tx - 8, bodyY + 12, 16, 4, p.belt);
      px(ctx, tx - 3, bodyY + 2, 6, 2, "#18141e"); // Cursed chest markings
      px(ctx, tx + 2, bodyY + 6, 5, 2, "#18141e");
    } else if (p.outfitStyle === "yuji") {
      px(ctx, tx - 7, bodyY - 3, 14, 6, p.under); // Iconic red hoodie!
      px(ctx, tx - 9, bodyY - 1, 4, 5, "#b71c1c");
    } else if (p.outfitStyle === "deku") {
      px(ctx, tx - 7, bodyY - 3, 15, 5, "#cfd8dc"); // Silver metal hero collar!
      px(ctx, tx - 5, bodyY - 2, 2, 3, "#37474f");
      px(ctx, tx + 2, bodyY - 2, 2, 3, "#37474f");
      px(ctx, tx - 8, bodyY + 12, 16, 4, p.belt); // Red utility pouches
      px(ctx, tx - 5, bodyY + 2, 3, 10, "#1c222e");
      px(ctx, tx + 3, bodyY + 2, 3, 10, "#1c222e");
    } else if (p.outfitStyle === "bakugo") {
      for (let k = 0; k < 12; k++) {
        px(ctx, tx - 6 + k, bodyY + k, 3, 2, "#ff6d00"); // Giant Orange X!
        px(ctx, tx + 4 - k, bodyY + k, 3, 2, "#ff6d00");
      }
      px(ctx, tx - 8, bodyY + 12, 16, 4, p.belt);
    } else if (p.outfitStyle === "todoroki") {
      px(ctx, tx - 8, bodyY + 12, 16, 4, p.belt);
      px(ctx, tx - 8, bodyY, 4, 12, "#80f3ff"); // Frost shoulder glint
      px(ctx, tx + 5, bodyY, 3, 9, "#ff6d00");  // Flame shoulder glint
    } else if (p.outfitStyle === "luffy") {
      // Open red pirate vest showing chest X-scar + yellow sash (turns pure white in Gear 5!)
      const vestCol = awakened ? "#f5f8ff" : topCol;
      px(ctx, tx - 9, bodyY, 6, 14, vestCol);
      px(ctx, tx + 3, bodyY, 6, 14, vestCol);
      px(ctx, tx - 3, bodyY + 1, 6, 11, skin);
      px(ctx, tx - 2, bodyY + 4, 4, 2, "#b5523b"); // X-scar hint
      px(ctx, tx - 8, bodyY + 12, 16, 4, p.belt);
      if (awakened) {
        // Gear 5 white divine cloud scarf swirling behind shoulders!
        px(ctx, tx - 14, bodyY - 5, 8, 5, "#ffffff");
        px(ctx, tx + 7, bodyY - 5, 8, 5, "#ffffff");
      }
    } else if (p.outfitStyle === "zoro") {
      // Dark green samurai coat + crimson sash + green haramaki waist wrap!
      px(ctx, tx - 9, bodyY, 18, 17, topCol);
      px(ctx, tx - 8, bodyY + 10, 16, 4, "#4caf50"); // Haramaki
      px(ctx, tx - 8, bodyY + 13, 16, 3, p.belt);   // Red sash
    } else if (p.outfitStyle === "shanks") {
      // Billowing black Emperor cloak over crisp open white shirt + crimson sash!
      px(ctx, tx - 12, bodyY - 1, 24, 26, topCol);
      px(ctx, tx - 4, bodyY + 1, 8, 13, p.under);
      px(ctx, tx - 8, bodyY + 12, 16, 4, p.belt);
    }

    // 5. High-Detail Expressive Anime Pixel Head!
    const hx = tx - 7, hy = bodyY - 17;
    px(ctx, hx + 4, bodyY - 3, 6, 4, skinSh); // Neck
    px(ctx, hx, hy, 15, 15, skin);
    px(ctx, hx, hy, 4, 15, skinSh);
    px(ctx, hx + 11, hy + 2, 3, 7, p.skinHi);

    // Expressive Anime Eyes / Blindfold / Scar / Markings
    if (p.blindfold && !awakened) {
      px(ctx, hx + 1, hy + 4, 14, 5, "#0d0f18");
      px(ctx, hx + 3, hy + 5, 9, 1, "#2a314a"); // Cloth fold sheen
    } else {
      if (faceExpr === "hurt") {
        px(ctx, hx + 6, hy + 6, 4, 2, "#111");
        px(ctx, hx + 11, hy + 6, 3, 2, "#111");
      } else {
        // Crisp white sclera + colored anime iris + fierce brow!
        px(ctx, hx + 6, hy + 5, 4, 4, "#ffffff");
        px(ctx, hx + 11, hy + 5, 4, 4, "#ffffff");
        const eyeCol = awakened ? p.eyeAwk : p.eye;
        px(ctx, hx + 8, hy + 5, 2, 4, eyeCol);
        px(ctx, hx + 12, hy + 5, 2, 4, eyeCol);
        px(ctx, hx + 8, hy + 5, 1, 1, "#ffffff"); // Eye catchlight
        // Angled fierce eyebrows
        px(ctx, hx + 6, hy + 4, 4, 1, hairSh);
        px(ctx, hx + 11, hy + 4, 4, 1, hairSh);
      }
    }

    // Mouth (shouting open mouth on attacks/ults!)
    if (faceExpr === "shout") {
      px(ctx, hx + 8, hy + 11, 5, 3, "#7a1420");
      px(ctx, hx + 9, hy + 11, 3, 1, "#ffffff"); // Teeth glint
    } else if (faceExpr === "hurt") {
      px(ctx, hx + 8, hy + 11, 4, 2, "#591018");
    } else {
      px(ctx, hx + 9, hy + 11, 4, 1, skinSh);
    }

    // Character facial details (whiskers, Sukuna marks, Todoroki scar, Bakugo eye mask)
    if (charId === "naruto") {
      px(ctx, hx + 4, hy + 9, 3, 1, skinSh);
      px(ctx, hx + 4, hy + 11, 3, 1, skinSh);
    } else if (charId === "sukuna") {
      px(ctx, hx + 6, hy + 10, 3, 1, "#18141e");
      px(ctx, hx + 10, hy + 2, 3, 1, "#18141e");
    } else if (charId === "todoroki") {
      px(ctx, hx + 5, hy + 4, 5, 5, "rgba(213, 0, 0, 0.45)"); // Iconic burn scar!
    } else if (charId === "bakugo") {
      px(ctx, hx + 2, hy + 4, 13, 3, "#14161e"); // Hero mask band
      px(ctx, hx - 5, hy + 3, 7, 3, "#ff6d00");  // Explosive mask fin!
    }

    // Detailed Multi-Tone Iconic Anime Hair Silhouettes!
    if (p.hairStyle === "goku") {
      px(ctx, hx - 3, hy - 4, 19, 7, hair);
      px(ctx, hx - 9, hy - 1, 7, 5, hair);
      px(ctx, hx - 7, hy - 8, 8, 6, hair);
      px(ctx, hx + 1, hy - 13, 8, 10, hair);
      px(ctx, hx + 8, hy - 9, 10, 7, hair);
      px(ctx, hx + 3, hy - 10, 4, 5, hairHi);
      px(ctx, hx - 5, hy - 6, 4, 3, hairHi);
    } else if (p.hairStyle === "vegeta") {
      px(ctx, hx - 2, hy - 13, 16, 14, hair);
      px(ctx, hx + 1, hy - 17, 10, 6, hair);
      px(ctx, hx + 7, hy + 1, 3, 2, hair); // Widow's peak
      px(ctx, hx + 3, hy - 13, 5, 6, hairHi);
    } else if (p.hairStyle === "frieza") {
      px(ctx, hx + 1, hy - 3, 12, 5, hair);
      px(ctx, hx + 4, hy - 2, 6, 2, hairHi);
    } else if (p.hairStyle === "naruto") {
      px(ctx, hx - 1, hy + 1, 17, 4, p.headband);
      px(ctx, hx + 7, hy + 1, 7, 4, p.plate);
      px(ctx, hx + 8, hy + 2, 5, 1, "#ffffff");
      pxLimb(ctx, hx - 1, hy + 3, hx - 9, hy + 5 + (fIdx % 2) * 2, 3, p.headband, "#0c1733");
      px(ctx, hx - 3, hy - 6, 20, 7, hair);
      px(ctx, hx, hy - 10, 6, 6, hair);
      px(ctx, hx + 7, hy - 11, 7, 7, hair);
      px(ctx, hx + 3, hy - 7, 7, 3, hairHi);
    } else if (p.hairStyle === "sasuke") {
      px(ctx, hx - 4, hy - 6, 21, 8, hair);
      px(ctx, hx - 10, hy - 3, 8, 7, hair);
      px(ctx, hx - 8, hy - 9, 7, 6, hair);
      px(ctx, hx + 11, hy, 4, 8, hair);
      px(ctx, hx + 2, hy - 5, 6, 3, hairHi);
    } else if (p.hairStyle === "itachi") {
      px(ctx, hx - 1, hy + 1, 17, 4, p.headband);
      px(ctx, hx + 7, hy + 1, 7, 4, p.plate);
      px(ctx, hx - 3, hy - 5, 19, 7, hair);
      px(ctx, hx - 6, hy + 3, 6, 12, hair);
      px(ctx, hx + 2, hy - 4, 6, 2, hairHi);
    } else if (p.hairStyle === "ichigo" || p.hairStyle === "yuji" || p.hairStyle === "sukuna") {
      px(ctx, hx - 3, hy - 6, 20, 8, hair);
      px(ctx, hx - 6, hy - 2, 6, 6, hair);
      px(ctx, hx + 2, hy - 10, 7, 6, hair);
      px(ctx, hx + 9, hy - 8, 9, 6, hair);
      px(ctx, hx + 4, hy - 7, 6, 3, hairHi);
    } else if (p.hairStyle === "byakuya") {
      px(ctx, hx - 4, hy - 5, 20, 7, hair);
      px(ctx, hx - 6, hy + 2, 7, 14, hair);
      px(ctx, hx + 4, hy - 8, 6, 4, "#ffffff"); // Kenseikan ornament!
    } else if (p.hairStyle === "aizen") {
      px(ctx, hx - 3, hy - 6, 19, 8, hair);
      px(ctx, hx - 5, hy + 1, 6, 9, hair);
      px(ctx, hx + 10, hy + 1, 3, 7, hair); // Iconic front hair strand
      px(ctx, hx + 2, hy - 5, 6, 3, hairHi);
    } else if (p.hairStyle === "gojo") {
      px(ctx, hx - 3, hy - 5, 20, 8, hair);
      px(ctx, hx - 5, hy - 11, 7, 7, hair);
      px(ctx, hx + 3, hy - 14, 8, 10, hair);
      px(ctx, hx + 10, hy - 11, 8, 7, hair);
      px(ctx, hx + 4, hy - 11, 6, 4, hairHi);
    } else if (p.hairStyle === "deku") {
      px(ctx, hx - 4, hy - 6, 22, 9, hair);
      px(ctx, hx - 3, hy - 10, 17, 6, hair);
      px(ctx, hx + 2, hy - 8, 8, 4, hairHi);
    } else if (p.hairStyle === "bakugo") {
      px(ctx, hx - 6, hy - 6, 25, 8, hair);
      px(ctx, hx - 9, hy - 11, 9, 7, hair);
      px(ctx, hx + 2, hy - 14, 9, 9, hair);
      px(ctx, hx + 11, hy - 11, 10, 7, hair);
      px(ctx, hx + 4, hy - 11, 5, 4, hairHi);
    } else if (p.hairStyle === "todoroki") {
      px(ctx, hx - 3, hy - 7, 10, 10, "#e53935");
      px(ctx, hx + 7, hy - 7, 11, 10, "#f5f8ff");
      px(ctx, hx + 9, hy - 6, 5, 3, "#ffffff");
    } else if (p.hairStyle === "luffy") {
      if (awakened) {
        // Gear 5 Sun God Nika flaming pure-white curly hair!
        px(ctx, hx - 5, hy - 8, 25, 10, "#ffffff");
        px(ctx, hx - 4, hy - 13, 22, 7, "#eef4ff");
        px(ctx, hx + 1, hy - 16, 12, 5, "#ffffff");
      } else {
        // Iconic Straw Hat with Crimson Ribbon over messy black hair!
        px(ctx, hx - 3, hy - 4, 20, 6, hair);
        px(ctx, hx - 8, hy - 4, 31, 4, "#f4c430"); // Straw hat brim
        px(ctx, hx - 3, hy - 10, 21, 7, "#f4c430"); // Straw hat crown
        px(ctx, hx - 3, hy - 6, 21, 3, "#e53935"); // Red ribbon band!
        px(ctx, hx + 1, hy - 9, 10, 2, "#fff59d"); // Highlight
      }
    } else if (p.hairStyle === "zoro") {
      px(ctx, hx - 3, hy - 6, 20, 8, hair);
      px(ctx, hx - 4, hy - 9, 6, 5, hair);
      px(ctx, hx + 2, hy - 11, 8, 6, hair);
      px(ctx, hx + 10, hy - 9, 7, 5, hair);
      px(ctx, hx + 3, hy - 9, 6, 3, hairHi);
    } else if (p.hairStyle === "shanks") {
      px(ctx, hx - 4, hy - 6, 22, 8, hair);
      px(ctx, hx - 6, hy, 6, 8, hair);
      px(ctx, hx + 8, hy - 2, 7, 6, hair);
      px(ctx, hx + 2, hy - 5, 7, 3, hairHi);
    }

    // 6. Detailed Pixel Swords (Zangetsu / Katana)
    if (p.sword) {
      const isZ = p.sword === "zangetsu";
      const bladeCol = awakened && isZ ? "#0e0e18" : isZ ? "#202638" : "#cfd8dc";
      const edgeCol = awakened && isZ ? "#ff1744" : charId === "sasuke" ? "#00e5ff" : charId === "byakuya" ? "#ff80ab" : charId === "zoro" ? "#00ff88" : charId === "shanks" ? "#ff1744" : "#ffffff";
      const bw = isZ ? 7 : 4;
      if (swordMode === "overhead") {
        px(ctx, tx - 4, bodyY - 28, bw, 26, bladeCol);
        px(ctx, tx + bw - 4, bodyY - 28, 2, 26, edgeCol);
      } else if (swordMode === "slash1" || swordMode === "thrust") {
        px(ctx, rHandX + 2, rHandY - 4, 28, bw, bladeCol);
        px(ctx, rHandX + 2, rHandY + bw - 5, 28, 2, edgeCol);
      } else if (swordMode === "slash2") {
        pxLimb(ctx, rHandX, rHandY, rHandX + 22, rHandY - 22, bw, bladeCol, edgeCol);
      } else if (swordMode === "guard") {
        px(ctx, rHandX + 2, bodyY - 16, bw, 30, bladeCol);
        px(ctx, rHandX + bw, bodyY - 16, 2, 30, edgeCol);
      } else {
        pxLimb(ctx, rHandX - 2, rHandY + 2, rHandX + 22, rHandY - 20, bw, bladeCol, edgeCol);
        if (isZ) pxLimb(ctx, rHandX - 6, rHandY + 6, rHandX - 14, rHandY + 13, 2, "#f4f7fc", "#9ca7b8");
      }
    }

    // 7. Front Arm & Sculpted Fist / Bakugo Giant Grenade Gauntlet!
    const fArmCol = charId === "goku" ? skin : charId === "naruto" ? p.under : topCol;
    pxLimb(ctx, tx + 4, bodyY + 4, rHandX, rHandY, 6, fArmCol, topSh);
    const fSz = Math.round((charId === "bakugo" ? 10 : 7) * fistScale);
    px(ctx, rHandX - fSz * 0.45, rHandY - fSz * 0.45, fSz, fSz, handCol);
    if (charId === "bakugo") {
      px(ctx, rHandX - fSz * 0.45, rHandY - 2, fSz, 3, "#ff6d00"); // Grenade gauntlet ring!
    }

    // Crisp 1px retro pixel ink outline around the ENTIRE character!
    addPixelOutline(ctx, W, H);

    // 8. Baked-in Pixel Strike Smear Arcs & Glowing Hand Orbs (drawn cleanly outside dark outline!)
    if (smearType) {
      ctx.fillStyle = p.aura;
      if (smearType === "jab" || smearType === "heavy") {
        px(ctx, rHandX + 4, rHandY - 7, 14, 14, p.aura);
        px(ctx, rHandX + 7, rHandY - 4, 8, 8, "#ffffff");
      } else if (smearType === "kick") {
        px(ctx, rFootX + 2, rFootY - 9, 14, 14, p.aura);
        px(ctx, rFootX + 5, rFootY - 6, 8, 8, "#ffffff");
      } else if (smearType === "upper") {
        px(ctx, rHandX - 4, rHandY - 12, 16, 14, p.aura);
        px(ctx, rHandX - 1, rHandY - 9, 10, 8, "#ffffff");
      }
    }
    if (orb) {
      px(ctx, orb.x - orb.r, orb.y - orb.r, orb.r * 2, orb.r * 2, orb.col);
      px(ctx, orb.x - orb.r * 0.5, orb.y - orb.r * 0.5, orb.r, orb.r, "#ffffff");
    }

    return c;
  }

  function buildFallbackPixelSheet(charId, awakened = false) {
    const animCounts = {
      idle: 4, move: 4, dash: 2, jump: 2, guard: 1, charge: 2,
      attack1: 3, attack2: 3, attack3: 3, airAttack: 2,
      skill1: 3, skill2: 3, ult: 3, hitstun: 2, knockdown: 2, ko: 1,
    };
    const frames = {};
    for (const [anim, count] of Object.entries(animCounts)) {
      frames[anim] = [];
      for (let i = 0; i < count; i++) frames[anim].push(renderDetailedPixelFrame(charId, anim, i, awakened));
    }
    return { isCustom: false, scale: charId === "gojo" || charId === "ichigo" || charId === "aizen" ? 2.68 : 2.55, fps: 10, fallbackFrames: frames };
  }

  class SpriteSheetManager {
    constructor() {
      this.sheets = {};
      this.awakenedSheets = {};
      this.fallback = {};
    }

    initAll(characterIds) {
      characterIds.forEach((id) => {
        this.fallback[id] = {
          normal: buildFallbackPixelSheet(id, false),
          awakened: buildFallbackPixelSheet(id, true),
        };
        this.loadCharacterSheet(id, false);
        this.loadCharacterSheet(id, true);
      });
      this.loadCharacterSheet("ichigo_bankai_nomask", false);
    }

    loadCharacterSheet(charId, isAwakened = false) {
      const sheetKey = isAwakened ? `${charId}_awakened` : charId;
      const targetMap = isAwakened ? this.awakenedSheets : this.sheets;
      const applyConfig = (cfg, source) => {
        if (!cfg || !cfg.animations) return;
        const baseSrc = cfg.imageDataUrl || cfg.image || `assets/sheets/${sheetKey}.png`;
        const cacheSrc = baseSrc.startsWith("data:") ? baseSrc : `${baseSrc}?v=hd102`;
        let retries = 0;
        const loadImg = () => {
          const img = new Image();
          img.onload = () => {
            const needKey = cfg.bgKey && cfg.bgKey !== "none";
            const visual = needKey ? stripBackgroundToCanvas(img, cfg.bgKey, cfg.tolerance ?? 22) : img;
            targetMap[charId] = {
              isCustom: true, source, canvas: visual,
              scale: cfg.scale || 3.4, fps: cfg.fps || 10,
              isHdSheet: !!cfg.isHdSheet,
              animations: cfg.animations,
            };
            if (!isAwakened && typeof this.onSheetLoaded === "function") this.onSheetLoaded(charId);
          };
          img.onerror = () => {
            if (retries < 2) {
              retries++;
              setTimeout(loadImg, 250 * retries);
            }
          };
          img.src = retries > 0 ? `${baseSrc}?v=hd102&r=${retries}` : cacheSrc;
        };
        loadImg();
      };

      if (!isAwakened) {
        try {
          const raw = localStorage.getItem(`jus_sheet_${charId}`);
          if (raw) {
            const cfg = JSON.parse(raw);
            if (cfg && cfg.imageDataUrl && cfg.animations) {
              applyConfig(cfg, "slicer");
              return;
            }
          }
        } catch (_) {}
      }

      if (window.HD_SHEET_MANIFEST && window.HD_SHEET_MANIFEST[sheetKey]) {
        applyConfig(window.HD_SHEET_MANIFEST[sheetKey], "manifest");
        return;
      }

      if (!isAwakened) {
        fetch(`assets/sheets/${sheetKey}.json?v=hd16`, { cache: "no-store" })
          .then((res) => (res.ok ? res.json() : null))
          .then((cfg) => applyConfig(cfg, "file"))
          .catch(() => {});
      }
    }

    hasCustomSheet(charId) {
      return !!(this.sheets[charId] && this.sheets[charId].isCustom);
    }

    getPortraitDataUrl(charId, themeColor, accentColor) {
      const c = document.createElement("canvas");
      c.width = 480; c.height = 270;
      const ctx = c.getContext("2d");
      ctx.imageSmoothingEnabled = false;

      const grad = ctx.createRadialGradient(240, 140, 18, 240, 140, 290);
      grad.addColorStop(0, themeColor);
      grad.addColorStop(0.55, "#111322");
      grad.addColorStop(1, "#05060c");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 480, 270);

      ctx.strokeStyle = "rgba(255,255,255,0.2)";
      for (let i = 0; i < 42; i++) {
        const ang = (i / 42) * Math.PI * 2;
        ctx.lineWidth = i % 3 === 0 ? 3.5 : 1.5;
        ctx.beginPath();
        ctx.moveTo(240 + Math.cos(ang) * 52, 135 + Math.sin(ang) * 52);
        ctx.lineTo(240 + Math.cos(ang) * 320, 135 + Math.sin(ang) * 320);
        ctx.stroke();
      }

      const fb = this.fallback[charId] && this.fallback[charId].awakened.fallbackFrames.idle[0];
      if (fb) {
        ctx.save();
        ctx.shadowBlur = 24;
        ctx.shadowColor = accentColor || themeColor;
        const sc = 4.6;
        ctx.drawImage(fb, 240 - (fb.width * sc) * 0.44, 10, fb.width * sc, fb.height * sc);
        ctx.restore();
      }
      return c.toDataURL("image/png");
    }

    resolveAnimKey(animations, desired) {
      const list = ANIM_FALLBACKS[desired] || [desired, "idle"];
      for (const k of list) {
        if (animations[k] && animations[k].length > 0) return k;
      }
      return Object.keys(animations).find((k) => animations[k] && animations[k].length > 0) || null;
    }

    draw(ctx, charId, x, y, facing, state, animTick, awakened, tintOverride, stateProgress) {
      const custom = (awakened && this.awakenedSheets[charId]) ? this.awakenedSheets[charId] : this.sheets[charId];
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(Math.round(x), Math.round(y));

      ctx.scale(facing, 1);

      const isHit = state === "hitstun" || state === "knockdown";
      const isTimedAction =
        state.startsWith("attack") || state === "airAttack" ||
        state === "skill1" || state === "skill2" || state === "ult";

      const mobileFast = !!window.__MOBILE_FAST_MODE;
      if (tintOverride) {
        if (mobileFast) ctx.globalAlpha *= 0.58;
        else ctx.filter = `brightness(1.5) saturate(2.8) drop-shadow(0 0 8px ${tintOverride})`;
      } else if (isHit && animTick % 4 < 2) {
        if (mobileFast) ctx.globalAlpha *= 0.65;
        else ctx.filter = "brightness(2.5) contrast(1.2)";
      } else if (awakened && !mobileFast) {
        const cData = window.CHARACTERS && window.CHARACTERS.find((c) => c.id === charId);
        const glow = (cData && cData.awakenedColor) || "#ffe600";
        ctx.filter = `drop-shadow(0 0 10px ${glow})`;
      }

      if (custom && custom.isCustom && custom.canvas) {
        const key = this.resolveAnimKey(custom.animations, state);
        const frames = key ? custom.animations[key] : null;
        if (frames && frames.length > 0) {
          let idx;
          if (state === "charge") {
            idx = 0;
          } else if (isTimedAction && typeof stateProgress === "number") {
            idx = Math.min(frames.length - 1, Math.floor(stateProgress * frames.length));
          } else {
            const ticksPerFrame = Math.max(2, Math.round(60 / (custom.fps || 10)));
            idx = Math.floor(animTick / ticksPerFrame) % frames.length;
          }
          const fr = frames[idx];
          const sc = custom.scale || 3.4;
          const dw = Math.round(fr.w * sc);
          const dh = Math.round(fr.h * sc);
          const ox = fr.footX !== undefined ? Math.round(-fr.footX * sc) : Math.round(-dw * 0.5);
          const oy = fr.footY !== undefined ? Math.round(-fr.footY * sc) : -dh;

          if (custom.isHdSheet || sc < 1.2) {
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = mobileFast ? "low" : "high";
            let sx = 1, sy = 1, rot = 0, tx = 0, ty = 0;
            if (state === "idle") {
              const b = Math.sin(animTick * 0.13);
              sy = 1 + b * 0.024;
              sx = 1 - b * 0.014;
            } else if (state === "move") {
              ty = -Math.abs(Math.sin(animTick * 0.34)) * 7;
              rot = 0.055;
            } else if (state === "dash") {
              rot = 0.16;
              sx = 1.07; sy = 0.94;
              ty = -4;
            } else if (state === "charge") {
              // Keep fighter completely steady while charging; only the anime aura & shockwaves animate!
            } else if (isTimedAction && typeof stateProgress === "number") {
              const pop = stateProgress > 0.2 && stateProgress < 0.72 ? 1.06 : 1.0;
              sx = pop; sy = 2 - pop * 0.96;
              if (stateProgress > 0.22 && stateProgress < 0.68) tx = 6;
            } else if (state === "hitstun") {
              tx = -4; rot = -0.08;
            } else if (state === "knockdown") {
              rot = -0.55; ty = -10;
            } else if (state === "ko") {
              rot = -1.32; ty = -14; tx = -18;
            }
            ctx.translate(tx, ty);
            if (rot !== 0) ctx.rotate(rot);
            if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
          }

          ctx.drawImage(custom.canvas, fr.x, fr.y, fr.w, fr.h, ox, oy, dw, dh);
          ctx.filter = "none";
          ctx.restore();
          return;
        }
      }

      const fbGroup = this.fallback[charId];
      if (fbGroup) {
        const sheet = awakened ? fbGroup.awakened : fbGroup.normal;
        const key = this.resolveAnimKey(sheet.fallbackFrames, state) || "idle";
        const frames = sheet.fallbackFrames[key];
        let idx;
        if (state === "charge") {
          idx = 0;
        } else if (isTimedAction && typeof stateProgress === "number") {
          idx = Math.min(frames.length - 1, Math.floor(stateProgress * frames.length));
        } else {
          idx = Math.floor(animTick / 7) % frames.length;
        }
        const fCanvas = frames[idx];
        const sc = sheet.scale;
        const dw = Math.round(fCanvas.width * sc);
        const dh = Math.round(fCanvas.height * sc);
        ctx.drawImage(fCanvas, Math.round(-dw * 0.43), -dh + 10, dw, dh);
      }

      ctx.filter = "none";
      ctx.restore();
    }
  }

  window.SpriteEngine = new SpriteSheetManager();
  window.stripBackgroundToCanvas = stripBackgroundToCanvas;
})();
