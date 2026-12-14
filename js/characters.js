// 15 Iconic Anime All-Star Characters (5 Anime x 3 Fighters Each)
(function () {
  const ANIME_GROUPS = [
    { key: "db",     name: "龍珠",     color: "#ff7b00" },
    { key: "naruto", name: "火影忍者", color: "#ffd000" },
    { key: "bleach", name: "死神",     color: "#ff1744" },
    { key: "jjk",    name: "咒術迴戰", color: "#2979ff" },
    { key: "mha",    name: "我英",     color: "#00e676" },
  ];

  const CHARACTERS = [
    // ==================== 1. DRAGON BALL ====================
    {
      id: "goku", animeKey: "db", name: "孫悟空", enName: "SON GOKU", anime: "龍珠 DRAGON BALL",
      style: "全能武道・氣功波強攻",
      spriteSrc: "assets/portraits/goku.jpg", portraitSrc: "assets/portraits/goku.jpg", isPortraitStandee: true,
      targetHeight: 175, themeColor: "#ff7b00", accentColor: "#00e5ff", awakenedColor: "#ffe600",
      maxHp: 1000, speed: 7.8, jumpPower: 17.0, attackPower: 1.0,
      ultQuote: "「限界突破！！龜——派——氣——功——！！」",
      winQuote: "「你真係好強！打完好肚餓，下次再切磋過！」",
      moves: {
        s1: { name: "瞬間移動踢", cost: 25, desc: "瞬移敵後飛踢重擊" },
        s2: { name: "龜派氣功", cost: 40, desc: "蓄力發射貫穿氣功光柱" },
        ult: { name: "超賽・限界龜派氣功", cost: 100, desc: "覺醒超賽轟出巨型光炮" },
      },
    },
    {
      id: "vegeta", animeKey: "db", name: "貝吉達", enName: "VEGETA", anime: "龍珠 DRAGON BALL",
      style: "狂暴壓制・極限氣彈",
      spriteSrc: "assets/portraits/vegeta.jpg", portraitSrc: "assets/portraits/vegeta.jpg", isPortraitStandee: true,
      targetHeight: 172, themeColor: "#2979ff", accentColor: "#ffd600", awakenedColor: "#00e5ff",
      maxHp: 990, speed: 8.1, jumpPower: 17.2, attackPower: 1.04,
      ultQuote: "「見識下賽亞人王子嘅驕傲！FINAL FLASH！！」",
      winQuote: "「哼，下級戰士想贏我？早一百年啦！」",
      moves: {
        s1: { name: "王子連射氣彈", cost: 25, desc: "高速連發三道爆裂能量彈" },
        s2: { name: "伽力克炮", cost: 40, desc: "轟出貫穿全場的紫紅衝擊波" },
        ult: { name: "超藍・終極閃光", cost: 100, desc: "解放超藍轟出毀滅級黃金巨炮" },
      },
    },
    {
      id: "frieza", animeKey: "db", name: "菲利", enName: "FRIEZA", anime: "龍珠 DRAGON BALL",
      style: "宇宙帝王・極速狙殺",
      spriteSrc: "assets/portraits/frieza.jpg", portraitSrc: "assets/portraits/frieza.jpg", isPortraitStandee: true,
      targetHeight: 170, themeColor: "#aa00ff", accentColor: "#ff1744", awakenedColor: "#ffd600",
      maxHp: 960, speed: 8.2, jumpPower: 17.4, attackPower: 1.03,
      ultQuote: "「就讓呢個星球化作宇宙塵埃啦！死亡彈！！」",
      winQuote: "「噢呵呵呵，你嘅戰鬥力真係令人失望呢。」",
      moves: {
        s1: { name: "死亡光束", cost: 25, desc: "指尖射出極速貫穿紫紅死光" },
        s2: { name: "追蹤氣圓斬", cost: 40, desc: "投出高速追蹤紫光切割光輪" },
        ult: { name: "黃金菲利・死亡彈", cost: 100, desc: "黃金覺醒投出毀星巨型能量球" },
      },
    },

    // ==================== 2. NARUTO ====================
    {
      id: "naruto", animeKey: "naruto", name: "漩渦鳴人", enName: "UZUMAKI NARUTO", anime: "火影忍者 NARUTO",
      style: "高速連擊・分身突進",
      spriteSrc: "assets/portraits/naruto.jpg", portraitSrc: "assets/portraits/naruto.jpg", isPortraitStandee: true,
      targetHeight: 170, themeColor: "#ff9100", accentColor: "#40c4ff", awakenedColor: "#ff5500",
      maxHp: 980, speed: 8.5, jumpPower: 17.6, attackPower: 0.96,
      ultQuote: "「這就是我的忍道！風遁・螺旋手裏劍！！」",
      winQuote: "「講過唔會反口！我一定會成為火影！」",
      moves: {
        s1: { name: "影分身連擊", cost: 25, desc: "召喚雙影分身夾擊連打" },
        s2: { name: "螺旋丸", cost: 40, desc: "查克拉球高速突進轟飛" },
        ult: { name: "九尾・風遁螺旋手裏劍", cost: 100, desc: "九尾覺醒投出毀滅風暴手裏劍" },
      },
    },
    {
      id: "sasuke", animeKey: "naruto", name: "宇智波佐助", enName: "UCHIHA SASUKE", anime: "火影忍者 NARUTO",
      style: "雷遁極速・寫輪劍術",
      spriteSrc: "assets/portraits/sasuke.jpg", portraitSrc: "assets/portraits/sasuke.jpg", isPortraitStandee: true,
      targetHeight: 172, themeColor: "#536dfe", accentColor: "#00e5ff", awakenedColor: "#aa00ff",
      maxHp: 970, speed: 8.6, jumpPower: 17.6, attackPower: 1.04,
      ultQuote: "「隨雷鳴一同消散吧……雷遁・麒麟！！」",
      winQuote: "「呢啲程度，連令我開萬花筒嘅資格都冇。」",
      moves: {
        s1: { name: "千鳥突刺", cost: 25, desc: "雷電纏手超高速突進貫穿" },
        s2: { name: "火遁・豪火球之術", cost: 40, desc: "噴出巨型爆裂業火球" },
        ult: { name: "須佐能乎・麒麟落雷", cost: 100, desc: "天降巨型雷獸麒麟劈碎目標" },
      },
    },
    {
      id: "itachi", animeKey: "naruto", name: "宇智波鼬", enName: "UCHIHA ITACHI", anime: "火影忍者 NARUTO",
      style: "幻術瞬移・黑炎支配",
      spriteSrc: "assets/portraits/itachi.jpg", portraitSrc: "assets/portraits/itachi.jpg", isPortraitStandee: true,
      targetHeight: 174, themeColor: "#d50000", accentColor: "#ff6d00", awakenedColor: "#ff1744",
      maxHp: 960, speed: 8.3, jumpPower: 17.3, attackPower: 1.05,
      ultQuote: "「萬花筒寫輪眼・月讀……須佐能乎十拳劍！」",
      winQuote: "「無論幾強嘅術，都一定有佢嘅弱點。」",
      moves: {
        s1: { name: "烏鴉分身瞬斬", cost: 25, desc: "化作烏鴉瞬移敵後突襲斬擊" },
        s2: { name: "天照黑炎", cost: 40, desc: "在敵方位置召喚不滅黑炎柱" },
        ult: { name: "月讀 → 須佐能乎十拳劍", cost: 100, desc: "緋紅幻術定身後須佐重斬封印" },
      },
    },

    // ==================== 3. BLEACH ====================
    {
      id: "ichigo", animeKey: "bleach", name: "黑崎一護", enName: "KUROSAKI ICHIGO", anime: "死神 BLEACH",
      style: "大劍斬擊・超長距離爆發",
      spriteSrc: "assets/portraits/ichigo.jpg", portraitSrc: "assets/portraits/ichigo.jpg", isPortraitStandee: true,
      targetHeight: 178, themeColor: "#ff1744", accentColor: "#00b0ff", awakenedColor: "#ff1744",
      maxHp: 1020, speed: 7.9, jumpPower: 16.8, attackPower: 1.08,
      ultQuote: "「卍解——天鎖斬月！黑月牙亂舞！！」",
      winQuote: "「想保護嘅嘢，我會用呢把斬月守到底。」",
      moves: {
        s1: { name: "瞬步十字斬", cost: 25, desc: "高速穿刺爆發延遲紅斬" },
        s2: { name: "月牙天衝", cost: 40, desc: "巨型新月靈壓劍氣" },
        ult: { name: "卍解・天鎖斬月亂舞", cost: 100, desc: "五連瞬移全屏斬擊＋黑紅月牙" },
      },
    },
    {
      id: "byakuya", animeKey: "bleach", name: "朽木白哉", enName: "KUCHIKI BYAKUYA", anime: "死神 BLEACH",
      style: "華麗控場・櫻刃亂舞",
      spriteSrc: "assets/portraits/byakuya.jpg", portraitSrc: "assets/portraits/byakuya.jpg", isPortraitStandee: true,
      targetHeight: 176, themeColor: "#ff4081", accentColor: "#ffc1e3", awakenedColor: "#ff80ab",
      maxHp: 980, speed: 8.4, jumpPower: 17.2, attackPower: 1.02,
      ultQuote: "「散落吧……卍解・千本櫻景嚴！！」",
      winQuote: "「傲慢與無禮，終究只會化作落花。」",
      moves: {
        s1: { name: "閃花瞬步斬", cost: 25, desc: "瞬步閃現身後櫻花連斬" },
        s2: { name: "千本櫻・花刃波", cost: 40, desc: "釋放三連片櫻花刀刃橫掃" },
        ult: { name: "卍解・千本櫻景嚴", cost: 100, desc: "全屏捲起億萬櫻花刀刃風暴" },
      },
    },
    {
      id: "aizen", animeKey: "bleach", name: "藍染惣右介", enName: "AIZEN SOSUKE", anime: "死神 BLEACH",
      style: "魔王霸體・鬼道支配",
      spriteSrc: "assets/portraits/aizen.jpg", portraitSrc: "assets/portraits/aizen.jpg", isPortraitStandee: true,
      targetHeight: 178, themeColor: "#aa00ff", accentColor: "#e040fb", awakenedColor: "#d500f9",
      maxHp: 1040, speed: 7.8, jumpPower: 16.9, attackPower: 1.09,
      ultQuote: "「滲出渾濁的紋章……破道之九十『完全詠唱・黑棺』！」",
      winQuote: "「你幾時產生咗自己佔上風嘅錯覺？」",
      moves: {
        s1: { name: "鏡花水月・幻襲", cost: 25, desc: "粉碎幻影瞬移敵後致命斬擊" },
        s2: { name: "破道之九十「黑棺」", cost: 40, desc: "在目標身周生成暗紫重力棺壓碎" },
        ult: { name: "崩玉覺醒・完全黑棺", cost: 100, desc: "巨型完全詠唱黑棺吞噬爆破" },
      },
    },

    // ==================== 4. JUJUTSU KAISEN ====================
    {
      id: "gojo", animeKey: "jjk", name: "五條悟", enName: "GOJO SATORU", anime: "咒術迴戰 JUJUTSU KAISEN",
      style: "控場拉扯・術式轟炸",
      spriteSrc: "assets/portraits/gojo.jpg?v=hd16", portraitSrc: "assets/portraits/gojo.jpg?v=hd16", isPortraitStandee: true,
      targetHeight: 178, themeColor: "#2979ff", accentColor: "#aa00ff", awakenedColor: "#00e5ff",
      maxHp: 960, speed: 7.9, jumpPower: 17.4, attackPower: 1.02,
      ultQuote: "「領域展開・無量空處！……虛式『茈』。」",
      winQuote: "「放心，因為我係最強㗎嘛。」",
      moves: {
        s1: { name: "術式順轉「蒼」", cost: 25, desc: "引力奇點強行吸扯重創" },
        s2: { name: "術式反轉「赫」", cost: 40, desc: "高爆赤紅衝擊球轟飛" },
        ult: { name: "無量空處 → 虛式「茈」", cost: 100, desc: "領域定身＋蒼赫融合虛式茈" },
      },
    },
    {
      id: "sukuna", animeKey: "jjk", name: "兩面宿儺", enName: "RYOMEN SUKUNA", anime: "咒術迴戰 JUJUTSU KAISEN",
      style: "詛咒之王・全屏萬斬",
      spriteSrc: "assets/portraits/sukuna.jpg", portraitSrc: "assets/portraits/sukuna.jpg", isPortraitStandee: true,
      targetHeight: 178, themeColor: "#d50000", accentColor: "#ff6d00", awakenedColor: "#ff1744",
      maxHp: 1030, speed: 8.2, jumpPower: 17.2, attackPower: 1.1,
      ultQuote: "「領域展開——伏魔御廚子！！跪低啦，凡夫！」",
      winQuote: "「值得稱讚，你令我稍微提起少少興致。」",
      moves: {
        s1: { name: "「解」三連飛斬", cost: 25, desc: "極速連射三道高威斬擊波" },
        s2: { name: "竈「開」爆炎箭", cost: 40, desc: "拉弓射出毀滅赤炎火箭爆燃" },
        ult: { name: "領域展開・伏魔御廚子", cost: 100, desc: "血紅領域降臨全屏八連萬斬" },
      },
    },
    {
      id: "yuji", animeKey: "jjk", name: "虎杖悠仁", enName: "ITADORI YUJI", anime: "咒術迴戰 JUJUTSU KAISEN",
      style: "超人近戰・黑閃暴擊",
      spriteSrc: "assets/portraits/yuji.jpg", portraitSrc: "assets/portraits/yuji.jpg", isPortraitStandee: true,
      targetHeight: 172, themeColor: "#ff2e55", accentColor: "#00e5ff", awakenedColor: "#ff1744",
      maxHp: 1020, speed: 8.6, jumpPower: 17.8, attackPower: 1.05,
      ultQuote: "「集中到極限……連續『黑閃』！！」",
      winQuote: "「唔理幾多次，我都會揮出呢一拳！」",
      moves: {
        s1: { name: "逕庭拳", cost: 25, desc: "直拳命中後引發二段咒力延遲爆擊" },
        s2: { name: "黑閃突進", cost: 40, desc: "黑紅閃電爆發超高速重拳轟飛" },
        ult: { name: "極限三連「黑閃」", cost: 100, desc: "三次空間扭曲黑紅雷電連環暴擊" },
      },
    },

    // ==================== 5. MY HERO ACADEMIA ====================
    {
      id: "deku", animeKey: "mha", name: "綠谷出久", enName: "IZUKU MIDORIYA", anime: "我的英雄學院 MHA",
      style: "雷電機動・近身爆裂重擊",
      spriteSrc: "assets/portraits/deku.png", portraitSrc: "assets/portraits/deku.png", isPortraitStandee: true,
      targetHeight: 170, themeColor: "#00e676", accentColor: "#00e5ff", awakenedColor: "#18ffff",
      maxHp: 1010, speed: 8.6, jumpPower: 18.0, attackPower: 1.04,
      ultQuote: "「更向彼方——PLUS ULTRA!! ONE FOR ALL 100%！！」",
      winQuote: "「因為我係要成為令大家露出笑容嘅英雄！」",
      moves: {
        s1: { name: "空氣砲 Air Force", cost: 25, desc: "彈指發射高壓風壓衝擊波" },
        s2: { name: "射門式・曼徹斯特爆踢", cost: 40, desc: "躍空雷電斧踢震碎地面" },
        ult: { name: "OFA 100%・爆裂重拳", cost: 100, desc: "閃電貼臉轟出碎屏神拳" },
      },
    },
    {
      id: "bakugo", animeKey: "mha", name: "爆豪勝己", enName: "KATSUKI BAKUGO", anime: "我的英雄學院 MHA",
      style: "空中機動・極限爆破",
      spriteSrc: "assets/portraits/bakugo.jpg", portraitSrc: "assets/portraits/bakugo.jpg", isPortraitStandee: true,
      targetHeight: 172, themeColor: "#ff6d00", accentColor: "#ffd600", awakenedColor: "#ff3d00",
      maxHp: 990, speed: 8.7, jumpPower: 18.2, attackPower: 1.07,
      ultQuote: "「去死啦廢柴！！HOWITZER IMPACT（榴彈砲衝擊）！！」",
      winQuote: "「我從來只會贏到最徹底！無人超越到我！」",
      moves: {
        s1: { name: "爆破推進閃擊", cost: 25, desc: "爆炸噴射高速突襲貼臉爆轟" },
        s2: { name: "穿甲彈 AP Shot", cost: 40, desc: "集中爆破射出超高貫穿烈焰彈" },
        ult: { name: "榴彈砲衝擊 Howitzer", cost: 100, desc: "高空旋轉龍捲衝刺引發核級巨爆" },
      },
    },
    {
      id: "todoroki", animeKey: "mha", name: "轟焦凍", enName: "SHOTO TODOROKI", anime: "我的英雄學院 MHA",
      style: "半冷半燃・冰火控場",
      spriteSrc: "assets/portraits/todoroki.jpg", portraitSrc: "assets/portraits/todoroki.jpg", isPortraitStandee: true,
      targetHeight: 173, themeColor: "#00b0ff", accentColor: "#ff5722", awakenedColor: "#ff6d00",
      maxHp: 1000, speed: 7.9, jumpPower: 17.1, attackPower: 1.04,
      ultQuote: "「呢股係屬於我自己嘅力量！冰封 → 赫灼蒸氣大爆發！！」",
      winQuote: "「無論冰定火，我都已經完全掌握。」",
      moves: {
        s1: { name: "穿天冰壁", cost: 25, desc: "地上瞬間爆出巨型冰山凍結擊飛" },
        s2: { name: "赫灼熱拳・炎浪", cost: 40, desc: "橫掃全場的烈焰火浪" },
        ult: { name: "極寒冰封・爆炎蒸氣爆", cost: 100, desc: "冰山凍住對手再以烈焰引爆全場" },
      },
    },
  ];

  // Initialize Pixel Sprite Engine for all 15 characters FIRST so procedural portraits can be generated!
  if (window.SpriteEngine) {
    window.SpriteEngine.initAll(CHARACTERS.map((c) => c.id));
  }

  const SPRITES = {};
  const PORTRAITS = {};
  CHARACTERS.forEach((c) => {
    // Generate crisp styled portrait DataURL for any new character without a static JPG
    if (!c.portraitSrc && window.SpriteEngine) {
      c.portraitSrc = window.SpriteEngine.getPortraitDataUrl(c.id, c.themeColor, c.accentColor);
    }
    if (!c.spriteSrc) {
      c.spriteSrc = c.portraitSrc;
    }
    const s = new Image(); s.src = c.spriteSrc; SPRITES[c.id] = s;
    const p = new Image(); p.src = c.portraitSrc; PORTRAITS[c.id] = p;
  });

  function drawPixelAura(ctx, t, color, coreColor, height, intensity = 1) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const px = 4;
    for (let i = 0; i < 16; i++) {
      const seed = Math.floor(t / 2) * 7 + i * 29;
      const rx = Math.round((Math.sin(seed * 1.3) * 56) / px) * px;
      const ry = -Math.round(((t * 5 + i * 23) % (height * 0.95)) / px) * px;
      const sz = (i % 3 === 0 ? 3 : 2) * px;
      ctx.globalAlpha = 0.55 * intensity;
      ctx.fillStyle = i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? coreColor : color;
      ctx.fillRect(rx - sz * 0.5, ry - sz, sz, sz * 1.8);
    }
    ctx.restore();
  }

  function drawPixelLightning(ctx, t, color, height) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    const seed = Math.floor(t / 3) * 17;
    for (let b = 0; b < 3; b++) {
      const bx = Math.round(Math.sin(seed + b * 2.1) * 44);
      const by = -20 - ((seed * 3 + b * 41) % Math.round(height * 0.7));
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + (b % 2 ? 14 : -14), by - 14);
      ctx.lineTo(bx + (b % 2 ? -6 : 6), by - 30);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCharacterSprite(ctx, charId, x, y, facing, state, animTick, awakened, tintOverride, poseTag, stateProgress) {
    const charData = CHARACTERS.find((c) => c.id === charId) || CHARACTERS[0];
    const t = animTick || 0;
    const isCharging = state === "charge";
    const isGuarding = state === "guard";

    if (!tintOverride && (isCharging || awakened || state === "ult")) {
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      const auraCol = awakened ? charData.awakenedColor : charData.themeColor;
      drawPixelAura(ctx, t, auraCol, charData.accentColor, charData.targetHeight, state === "ult" ? 1.35 : 1.0);
      ctx.restore();
    }

    if (window.SpriteEngine) {
      window.SpriteEngine.draw(ctx, charId, x, y, facing, state, animTick, awakened, tintOverride, stateProgress);
    }

    if (!tintOverride) {
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.scale(facing, 1);

      if (poseTag === "gojo_domain" && stateProgress > 0.32 && stateProgress < 0.7) {
        const m = (stateProgress - 0.32) / 0.38;
        const cx = 64, cy = -86;
        const sep = (1 - m) * 52;
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = "#00b0ff";
        ctx.fillRect(Math.round(cx - sep - 12), Math.round(cy - sep * 0.4 - 12), 24, 24);
        ctx.fillStyle = "#ff1744";
        ctx.fillRect(Math.round(cx + sep - 12), Math.round(cy + sep * 0.4 - 12), 24, 24);
        if (m > 0.65) {
          const sz = Math.round((m - 0.65) * 160);
          ctx.fillStyle = "#d500f9";
          ctx.fillRect(Math.round(cx - sz * 0.5), Math.round(cy - sz * 0.5), sz, sz);
        }
      }

      // Signature Constant Ambient Character Effects (Todoroki Ice+Fire, Bakugo Palm Sparks, Gojo Limitless Shimmer!)
      if (charId === "todoroki") {
        ctx.globalCompositeOperation = "lighter";
        const fl = Math.sin(t * 0.35) * 6;
        ctx.fillStyle = "rgba(100, 240, 255, 0.7)";
        ctx.fillRect(-34, -108 + fl, 10, 10);
        ctx.fillRect(-42, -88 - fl, 7, 7);
        ctx.fillStyle = "rgba(255, 100, 20, 0.78)";
        ctx.fillRect(26, -112 - fl, 11, 14);
        ctx.fillRect(36, -92 + fl, 8, 8);
      } else if (charId === "bakugo" && t % 3 === 0) {
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = "#ffd600";
        ctx.fillRect(30 + Math.sin(t) * 8, -88 + Math.cos(t) * 8, 8, 8);
      } else if (charId === "gojo") {
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = "rgba(0, 229, 255, 0.28)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -92, 62 + Math.sin(t * 0.15) * 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (charId === "deku" || charId === "sasuke" || charId === "yuji" || awakened || isCharging) {
        const lCol =
          charId === "deku" ? "#00ff9d" :
          charId === "sasuke" ? "#00e5ff" :
          charId === "yuji" ? "#ff1744" :
          awakened ? charData.awakenedColor : charData.accentColor;
        if (t % 2 === 0 || awakened) drawPixelLightning(ctx, t, lCol, charData.targetHeight);
      }

      if (isGuarding) {
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = "#00e5ff";
        ctx.lineWidth = 4;
        ctx.strokeRect(24, -140, 12, 118);
        ctx.fillStyle = "rgba(0, 229, 255, 0.25)";
        ctx.fillRect(24, -140, 12, 118);
      }
      ctx.restore();
    }
  }

  window.ANIME_GROUPS = ANIME_GROUPS;
  window.CHARACTERS = CHARACTERS;
  window.CHARACTER_SPRITES = SPRITES;
  window.CHARACTER_PORTRAITS = PORTRAITS;
  window.drawCharacterSprite = drawCharacterSprite;
})();
