// 18 Iconic Anime All-Star Characters (6 Anime x 3 Fighters Each)
(function () {
  const ANIME_GROUPS = [
    { key: "db",     name: "龍珠",     color: "#ff7b00" },
    { key: "naruto", name: "火影忍者", color: "#ffd000" },
    { key: "bleach", name: "死神",     color: "#ff1744" },
    { key: "jjk",    name: "咒術迴戰", color: "#2979ff" },
    { key: "mha",    name: "我英",     color: "#00e676" },
    { key: "op",     name: "海賊王",   color: "linear-gradient(90deg, #e53935, #ffb300)" },
    { key: "ds",     name: "鬼滅之刃", color: "#00897b" },
    { key: "hq",     name: "排球少年", color: "#e65100" },
    { key: "marvel", name: "MARVEL",   color: "#b71c1c" },
  ];

  const CHARACTERS = [
    // ==================== 1. DRAGON BALL ====================
    {
      id: "goku", animeKey: "db", name: "孫悟空", enName: "SON GOKU", anime: "龍珠 DRAGON BALL",
      style: "全能武道・氣功波強攻",
      spriteSrc: "assets/portraits/goku.jpg", portraitSrc: "assets/portraits/goku.jpg", isPortraitStandee: true,
      targetHeight: 175, themeColor: "#ff7b00", accentColor: "#00e5ff", awakenedColor: "#dceeff", awakenedCore: "#ffffff",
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
      id: "vegeta", animeKey: "db", name: "比達", enName: "VEGETA", anime: "龍珠 DRAGON BALL",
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
      targetHeight: 178, themeColor: "#ff1744", accentColor: "#00b0ff", auraColor: "#00b0ff", auraCore: "#7ceeff", awakenedColor: "#ff1744", awakenedCore: "#09030b", awakenedDark: true,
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
      style: "終章多個性・黑鞭發勁變速",
      spriteSrc: "assets/portraits/deku.jpg?v=hd33", portraitSrc: "assets/portraits/deku.jpg?v=hd33", isPortraitStandee: true,
      targetHeight: 170, themeColor: "#00e676", accentColor: "#00e5ff", awakenedColor: "#18ffff",
      maxHp: 1010, speed: 8.6, jumpPower: 18.0, attackPower: 1.04,
      ultQuote: "「變速・超頻！！ONE FOR ALL 120%——五連底特律爆裂拳！！」",
      winQuote: "「大家託付俾我嘅力量，我一定會守護到底！」",
      moves: {
        s1: { name: "黑鞭・黑鎖", cost: 25, desc: "射出多條黑綠觸手纏繞拉近重創" },
        s2: { name: "發勁・擬似 100%", cost: 40, desc: "爆發洋紅動能超音速貫穿突襲" },
        ult: { name: "變速・超頻 120%", cost: 100, desc: "黑鞭束縛＋五連音速變速爆裂重拳" },
      },
    },
    {
      id: "bakugo", animeKey: "mha", name: "爆豪勝己", enName: "KATSUKI BAKUGO", anime: "我的英雄學院 MHA",
      style: "空中機動・極限爆破",
      spriteSrc: "assets/portraits/bakugo.jpg", portraitSrc: "assets/portraits/bakugo.jpg", isPortraitStandee: true,
      targetHeight: 172, themeColor: "#ff6d00", accentColor: "#ffd600", awakenedColor: "#ff3d00",
      maxHp: 990, speed: 8.7, jumpPower: 18.2, attackPower: 1.07,
      ultQuote: "「全都炸飛吧！！HOWITZER IMPACT（榴彈砲衝擊）！！」",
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

    // ==================== 6. ONE PIECE ====================
    {
      id: "luffy", animeKey: "op", name: "蒙奇・D・路飛", enName: "MONKEY D. LUFFY", anime: "海賊王 ONE PIECE",
      style: "橡膠霸氣・五檔太陽神解放",
      spriteSrc: "assets/portraits/luffy.jpg?v=hd34", portraitSrc: "assets/portraits/luffy.jpg?v=hd34", isPortraitStandee: true,
      targetHeight: 170, themeColor: "#ff1744", accentColor: "#ffd600", awakenedColor: "#ffffff",
      maxHp: 1030, speed: 8.5, jumpPower: 18.2, attackPower: 1.06,
      ultQuote: "「我嘅最高點到達啦——五檔・橡膠猿神槍（BAJRANG GUN）！！」",
      winQuote: "「嘻嘻嘻！我係要成為海賊王嘅男人！」",
      moves: {
        s1: { name: "橡膠・火拳槍", cost: 25, desc: "武裝色燃燒烈焰高速突進貫穿爆擊" },
        s2: { name: "四檔・猿王槍", cost: 40, desc: "壓縮霸氣巨拳轟出超遠震飛衝擊" },
        ult: { name: "五檔・橡膠猿神槍", cost: 100, desc: "太陽神尼卡覺醒！霸王色雷電巨拳天降毀滅" },
      },
    },
    {
      id: "zoro", animeKey: "op", name: "羅羅亞・卓洛", enName: "RORONOA ZORO", anime: "海賊王 ONE PIECE",
      style: "三刀流劍豪・閻魔霸王色纏繞",
      spriteSrc: "assets/portraits/zoro.jpg?v=hd34", portraitSrc: "assets/portraits/zoro.jpg?v=hd34", isPortraitStandee: true,
      targetHeight: 174, themeColor: "#00e676", accentColor: "#aa00ff", awakenedColor: "#18ff6d",
      maxHp: 1020, speed: 8.2, jumpPower: 17.4, attackPower: 1.09,
      ultQuote: "「九山八海，無我不斷者！閻王三刀龍・一百三情飛龍侍極！！」",
      winQuote: "「背後嘅傷係劍士嘅恥辱……我一定會成為世界第一大劍豪。」",
      moves: {
        s1: { name: "一百零八煩惱鳳", cost: 25, desc: "三刀斬出翠綠螺旋劍氣風暴" },
        s2: { name: "三刀流・煉獄鬼斬", cost: 40, desc: "雙刃交叉極速閃斬爆出十字綠黑刀芒" },
        ult: { name: "閻王三刀龍・飛龍侍極", cost: 100, desc: "閻魔綠炎纏繞霸王色！魔龍連斬斷裂天地" },
      },
    },
    {
      id: "shanks", animeKey: "op", name: "香克斯", enName: "SHANKS", anime: "海賊王 ONE PIECE",
      style: "四皇霸王色・極限神避一擊",
      spriteSrc: "assets/portraits/shanks.jpg?v=hd34", portraitSrc: "assets/portraits/shanks.jpg?v=hd34", isPortraitStandee: true,
      targetHeight: 176, themeColor: "#d50000", accentColor: "#ff5252", awakenedColor: "#ff1744",
      maxHp: 1040, speed: 8.8, jumpPower: 17.8, attackPower: 1.12,
      ultQuote: "「既然拔咗槍就要有覺悟……霸王色極意『神避（KAMUSARI）』！！」",
      winQuote: "「俾個面我，今日呢場架就到此為止啦。」",
      moves: {
        s1: { name: "霸王色・威壓波動", cost: 25, desc: "紅黑霸王色閃電震波轟碎前方空間" },
        s2: { name: "格里芬・赤炎瞬斬", cost: 40, desc: "瞬步拔劍斬出貫穿全場嘅赤紅霸氣弧刃" },
        ult: { name: "霸王色極意・神避", cost: 100, desc: "紅黑閃電撕裂蒼穹！毀滅級神避斬波秒殺全場" },
      },
    },

    // ==================== 7. DEMON SLAYER (鬼滅之刃) ====================
    {
      id: "tanjiro", animeKey: "ds", name: "竈門炭治郎", enName: "KAMADO TANJIRO", anime: "鬼滅之刃 DEMON SLAYER",
      style: "水火雙呼吸・連斬反攻",
      spriteSrc: "assets/portraits/tanjiro.jpg?v=hd72", portraitSrc: "assets/portraits/tanjiro.jpg?v=hd72", isPortraitStandee: true,
      targetHeight: 170, themeColor: "#00b894", accentColor: "#ff5722", auraColor: "#00b0ff", auraCore: "#80e5ff", awakenedColor: "#ff2a00", awakenedCore: "#ffd600",
      maxHp: 1000, speed: 8.2, jumpPower: 17.3, attackPower: 1.04,
      ultQuote: "「火之神神樂！！日暈之龍・頭舞——！！」",
      winQuote: "「只要心入面嘅火未熄，我就永遠唔會放棄！」",
      moves: {
        s1: { name: "水之呼吸・生生流轉", cost: 25, desc: "浮世繪水龍盤旋突進斬擊" },
        s2: { name: "火之神神樂・圓舞一閃", cost: 40, desc: "瞬步逼近揮出熾熱紅蓮火輪" },
        ult: { name: "火之神神樂・日暈之龍頭舞", cost: 100, desc: "赫刀斑紋覺醒召喚巨型火龍焚盡戰場" },
      },
    },
    {
      id: "zenitsu", animeKey: "ds", bgmKey: "zenitsu", name: "我妻善逸", enName: "AGATSUMA ZENITSU", anime: "鬼滅之刃 DEMON SLAYER",
      style: "極速居合・雷電瞬殺",
      spriteSrc: "assets/portraits/zenitsu.jpg?v=hd72", portraitSrc: "assets/portraits/zenitsu.jpg?v=hd72", isPortraitStandee: true,
      targetHeight: 168, themeColor: "#ffd600", accentColor: "#00e5ff", awakenedColor: "#ffea00",
      maxHp: 940, speed: 8.9, jumpPower: 17.5, attackPower: 1.07,
      ultQuote: "「雷之呼吸・柒之型！！火雷神——！！」",
      winQuote: "「嗚哇贏咗啦！我真係靠一招打天下㗎！」",
      moves: {
        s1: { name: "雷之呼吸・霹靂一閃", cost: 25, desc: "超音速金藍電光貫穿瞬斬" },
        s2: { name: "霹靂一閃・六連", cost: 40, desc: "六段高速折返雷電亂舞斬擊" },
        ult: { name: "柒之型・火雷神", cost: 100, desc: "金色巨型雷龍咆哮貫穿全場" },
      },
    },
    {
      id: "akaza", animeKey: "ds", name: "猗窩座", enName: "AKAZA", anime: "鬼滅之刃 DEMON SLAYER",
      style: "上弦之參・空壓體術",
      spriteSrc: "assets/portraits/akaza.jpg?v=hd72", portraitSrc: "assets/portraits/akaza.jpg?v=hd72", isPortraitStandee: true,
      targetHeight: 174, themeColor: "#ff4081", accentColor: "#00e5ff", awakenedColor: "#40c4ff",
      maxHp: 1040, speed: 8.4, jumpPower: 17.4, attackPower: 1.06,
      ultQuote: "「術式展開・破壞殺！！終式・青銀亂殘光！！」",
      winQuote: "「你嘅武藝已經接近至高領域，下次再戰過！」",
      moves: {
        s1: { name: "破壞殺・空式", cost: 25, desc: "遠程三連發青白衝擊拳壓" },
        s2: { name: "破壞殺・亂式", cost: 40, desc: "瞬身貼近轟出狂暴連環空壓拳" },
        ult: { name: "終式・青銀亂殘光", cost: 100, desc: "展開破壞殺羅針全場降下青白衝擊雨" },
      },
    },
    {
      id: "giyu", animeKey: "ds", name: "富岡義勇", enName: "TOMIOKA GIYU", anime: "鬼滅之刃 DEMON SLAYER",
      style: "水柱攻守兼備・拾壹之型凪",
      spriteSrc: "assets/portraits/giyu.jpg?v=hd76", portraitSrc: "assets/portraits/giyu.jpg?v=hd76", isPortraitStandee: true,
      targetHeight: 175, themeColor: "#0288d1", accentColor: "#80e5ff", auraColor: "#0091ea", auraCore: "#80e5ff", awakenedColor: "#00e5ff", awakenedCore: "#e0f7fa",
      maxHp: 1015, speed: 8.4, jumpPower: 17.4, attackPower: 1.05,
      ultQuote: "「水之呼吸・拾壹之型……『凪』。」",
      winQuote: "「生殺予奪嘅權利，千祈唔好交俾其他人。」",
      moves: {
        s1: { name: "參之型・流流舞", cost: 25, desc: "高速流水殘影 S 型突進連斬" },
        s2: { name: "拾壹之型・凪", cost: 40, desc: "展開靜水結界無敵化解並全周高速反斬" },
        ult: { name: "生生流轉 × 凪・絕海連斬", cost: 100, desc: "蒼藍怒濤水龍席捲後以靜水領域萬連斬終結" },
      },
    },
    {
      id: "shinobu", animeKey: "ds", name: "蝴蝶忍", enName: "KOCHO SHINOBU", anime: "鬼滅之刃 DEMON SLAYER",
      style: "極速刺擊・紫藤毒蝶連舞",
      spriteSrc: "assets/portraits/shinobu.jpg?v=hd76", portraitSrc: "assets/portraits/shinobu.jpg?v=hd76", isPortraitStandee: true,
      targetHeight: 164, themeColor: "#b388ff", accentColor: "#e040fb", auraColor: "#b388ff", auraCore: "#f3e5f5", awakenedColor: "#d500f9", awakenedCore: "#00e5ff",
      maxHp: 930, speed: 9.1, jumpPower: 18.2, attackPower: 1.04,
      ultQuote: "「蟲之呼吸・蜈蚣之舞……百足蛇腹！！」",
      winQuote: "「哎呀，咁快就撐唔住啦？不如我哋好好相處吖～」",
      moves: {
        s1: { name: "蝶之舞・戲弄", cost: 25, desc: "幻影輕身突進三連細劍突刺＋紫蝶毒霧" },
        s2: { name: "蜂牙之舞・真靡", cost: 40, desc: "極速閃電直線貫穿刺擊爆開紫藤毒環" },
        ult: { name: "蜈蚣之舞・百足蛇腹", cost: 100, desc: "紫藤蝶幕領域高速四向折返連刺毒爆" },
      },
    },
    {
      id: "doma", animeKey: "ds", name: "童磨", enName: "DOMA", anime: "鬼滅之刃 DEMON SLAYER",
      style: "上弦之貳・冰蓮華血鬼術",
      spriteSrc: "assets/portraits/doma.jpg?v=hd98", portraitSrc: "assets/portraits/doma.jpg?v=hd98", isPortraitStandee: true,
      targetHeight: 176, themeColor: "#80deea", accentColor: "#f48fb1", auraColor: "#80deea", auraCore: "#e0f7fa", awakenedColor: "#e0f7fa", awakenedCore: "#f48fb1",
      maxHp: 1030, speed: 8.5, jumpPower: 17.5, attackPower: 1.07,
      ultQuote: "「血鬼術・霧冰睡蓮菩薩！！幫你好好解脫吧～」",
      winQuote: "「哎呀呀，真係好可惜呢～放心，我會幫你永遠記住嘅。」",
      moves: {
        s1: { name: "寒烈之白姬", cost: 25, desc: "金扇揮出極寒冰霧與銳利霜針突襲" },
        s2: { name: "散蓮華", cost: 40, desc: "瞬身展扇爆開盛開冰蓮華與凍晶連刺" },
        ult: { name: "霧冰睡蓮菩薩", cost: 100, desc: "冰霧領域展開，萬朵冰蓮華暴風雪凍結轟碎全場" },
      },
    },

    // ==================== 8. HAIKYUU!! (排球少年) ====================
    {
      id: "hinata", animeKey: "hq", name: "日向翔陽", enName: "SHOYO HINATA", anime: "排球少年 HAIKYU!!",
      style: "小巨人彈跳・極速快攻誘餌",
      spriteSrc: "assets/portraits/hinata.jpg?v=hd82", portraitSrc: "assets/portraits/hinata.jpg?v=hd82", isPortraitStandee: true,
      targetHeight: 162, themeColor: "#ff6f00", accentColor: "#ffd600", auraColor: "#ff6f00", auraCore: "#ffe082", awakenedColor: "#ff3d00", awakenedCore: "#111111",
      maxHp: 960, speed: 9.2, jumpPower: 19.2, attackPower: 1.05,
      ultQuote: "「我看見頂端的風景！！新怪人快攻——！！」",
      winQuote: "「再來一球！只要仲有網喺度，我都可以飛得更高！」",
      moves: {
        s1: { name: "快攻跳躍", cost: 25, desc: "超彈力飛衝空接扣殺（突進＋對空）" },
        s2: { name: "怪人快攻", cost: 40, desc: "瞬步閃身至對手面前疾風扣殺" },
        ult: { name: "新怪人快攻", cost: 100, desc: "黑屏特寫影山托球剪影，滯空半秒後最高點直線重扣破防轟飛全場" },
      },
    },
    {
      id: "kageyama", animeKey: "hq", name: "影山飛雄", enName: "TOBIO KAGEYAMA", anime: "排球少年 HAIKYU!!",
      style: "精準托球・天才二傳手重炮",
      spriteSrc: "assets/portraits/kageyama.jpg?v=hd82", portraitSrc: "assets/portraits/kageyama.jpg?v=hd82", isPortraitStandee: true,
      targetHeight: 176, themeColor: "#1e40af", accentColor: "#ff6f00", auraColor: "#2962ff", auraCore: "#90caf9", awakenedColor: "#00b0ff", awakenedCore: "#111827",
      maxHp: 1010, speed: 8.5, jumpPower: 17.8, attackPower: 1.07,
      ultQuote: "「只要我在這裏，你就是最強的！王者・極限發球——！！」",
      winQuote: "「再快一點、再高一點……只要你跟得上我的球。」",
      moves: {
        s1: { name: "精準托球", cost: 25, desc: "高速弧線托球彈精準壓制並震飛對手" },
        s2: { name: "發球炮彈", cost: 40, desc: "超強力跳發球直線貫穿全場" },
        ult: { name: "球場上的王者・極限發球", cost: 100, desc: "黑藍王冠氣場展開，超音速雷光殺球轟裂全場" },
      },
    },
    {
      id: "oikawa", animeKey: "hq", name: "及川徹", enName: "TOORU OIKAWA", anime: "排球少年 HAIKYU!!",
      style: "大王控場・毀滅性跳發球",
      spriteSrc: "assets/portraits/oikawa.jpg?v=hd82", portraitSrc: "assets/portraits/oikawa.jpg?v=hd82", isPortraitStandee: true,
      targetHeight: 177, themeColor: "#00bcd4", accentColor: "#e0f7fa", auraColor: "#00bcd4", auraCore: "#e0f7fa", awakenedColor: "#00e5ff", awakenedCore: "#ffffff",
      maxHp: 1000, speed: 8.6, jumpPower: 17.6, attackPower: 1.08,
      ultQuote: "「才華是可以讓它開花的，球感是可以去磨練的！限界跳發——！！」",
      winQuote: "「呀呼～唔好輸得咁難看吖，小飛雄！」",
      moves: {
        s1: { name: "精密托球・誘導", cost: 25, desc: "高速旋球牽制並拉近對手距離" },
        s2: { name: "殺人跳發球", cost: 40, desc: "超遠距離高速青白重炮跳發強擊退" },
        ult: { name: "才華是開花，球感是磨練・限界跳發", cost: 100, desc: "青白旋風蓄力特寫後轟出貫穿全場嘅毀滅性限界跳發" },
      },
    },

    // ==================== 9. MARVEL ====================
    {
      id: "drdoom", animeKey: "marvel", name: "末日博士", enName: "DOCTOR DOOM", anime: "MARVEL 漫威",
      style: "拉托維利亞君主・科技×黑魔法雙修",
      spriteSrc: "assets/portraits/drdoom.jpg?v=hd90", portraitSrc: "assets/portraits/drdoom.jpg?v=hd90", isPortraitStandee: true,
      targetHeight: 180, themeColor: "#00c853", accentColor: "#cfd8dc", auraColor: "#00c853", auraCore: "#b9f6ca", awakenedColor: "#f8fafc", awakenedCore: "#ffd600",
      maxHp: 1080, speed: 7.7, jumpPower: 16.8, attackPower: 1.12,
      ultQuote: "「在毀滅（DOOM）面前跪下吧！！FOOT DIVE × 終焉審判——！！」",
      winQuote: "「一切都喺杜姆嘅計算之中，冇人可以違抗拉托維利亞。」",
      moves: {
        s1: { name: "等離子衝擊波", cost: 25, desc: "掌心轟出高速翠綠電漿射線" },
        s2: { name: "奧術力場・雷罰", cost: 40, desc: "展開魔法護盾短暫無敵並爆出綠紫奧術震波" },
        ult: { name: "FOOT DIVE × 終焉審判", cost: 100, desc: "升空重踢壓地爆裂＋巨型奧術魔法陣綠雷轟滅全場" },
      },
    },
    {
      id: "ironman", animeKey: "marvel", name: "鐵甲奇俠", enName: "IRON MAN", anime: "MARVEL 漫威",
      style: "奈米重裝火力・空戰光束炮",
      spriteSrc: "assets/portraits/ironman.jpg?v=hd90", portraitSrc: "assets/portraits/ironman.jpg?v=hd90", isPortraitStandee: true,
      targetHeight: 176, themeColor: "#e53935", accentColor: "#ffd600", auraColor: "#00e5ff", auraCore: "#e0f7fa", awakenedColor: "#00e5ff", awakenedCore: "#ffd600",
      maxHp: 1020, speed: 8.6, jumpPower: 18.0, attackPower: 1.07,
      ultQuote: "「Jarvis，反應爐推到極限！胸口聚能・質子重炮（UNIBEAM）！！」",
      winQuote: "「I am Iron Man. 唔好再試圖挑戰科技極限啦。」",
      moves: {
        s1: { name: "掌心脈衝炮", cost: 25, desc: "雙掌連射高速藍白脈衝光彈" },
        s2: { name: "追蹤導彈齊射", cost: 40, desc: "騰空推進並齊射多發爆裂導彈轟炸" },
        ult: { name: "胸口聚能・質子重炮", cost: 100, desc: "全能量集中於胸口反應爐，超粗藍金光束貫穿全場" },
      },
    },
    {
      id: "spiderman", animeKey: "marvel", name: "蜘蛛俠", enName: "SPIDER-MAN", anime: "MARVEL 漫威",
      style: "極速蛛絲連擊・雜技空中戰",
      spriteSrc: "assets/portraits/spiderman.jpg?v=hd90", portraitSrc: "assets/portraits/spiderman.jpg?v=hd90", isPortraitStandee: true,
      targetHeight: 168, themeColor: "#1e88e5", accentColor: "#e53935", auraColor: "#1e88e5", auraCore: "#ff5252", awakenedColor: "#ffd600", awakenedCore: "#e53935",
      maxHp: 970, speed: 9.4, jumpPower: 19.0, attackPower: 1.05,
      ultQuote: "「抱歉啦！我真係要認真起來——最大蛛網（MAXIMUM SPIDER）！！」",
      winQuote: "「記住我係你哋嘅好鄰居蜘蛛俠！下次早啲投降啦～」",
      moves: {
        s1: { name: "蛛絲拉近・飛踢", cost: 25, desc: "遠距射出蛛絲將對手拉近並追擊飛踢" },
        s2: { name: "擺盪瞬閃連擊", cost: 40, desc: "高速空中擺盪突襲進行多段旋風踢" },
        ult: { name: "最大蛛網・全場空連", cost: 100, desc: "蛛網封鎖對手後四向高速折返連踢重壓終結" },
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

  function drawAnimeAura(ctx, t, color, coreColor, height, intensity = 1, darkCore = false) {
    ctx.save();
    const h = height || 175;
    const pulse = 1 + Math.sin(t * 0.34) * 0.065;
    const baseW = 54 * pulse * (0.92 + intensity * 0.14);
    const peakH = (h + 28) * (0.94 + intensity * 0.1);

    const drawFlamePath = (lw, lh, freq, phase) => {
      const segs = 8;
      ctx.beginPath();
      ctx.moveTo(-lw * 0.72, 2);
      for (let i = 1; i <= segs; i++) {
        const p = i / segs;
        const taper = Math.sin(p * Math.PI * 0.88 + 0.22);
        const lick = Math.sin(t * freq - p * 9.5 + phase) * (8 + p * 6);
        ctx.lineTo(-lw * taper + lick * (0.4 + p * 0.6), -p * lh);
      }
      ctx.lineTo(Math.sin(t * (freq * 1.4) + phase) * 8, -lh - 12);
      for (let i = segs; i >= 1; i--) {
        const p = i / segs;
        const taper = Math.sin(p * Math.PI * 0.88 + 0.22);
        const lick = Math.sin(t * freq - p * 9.5 + phase + 1.7) * (8 + p * 6);
        ctx.lineTo(lw * taper + lick * (0.4 + p * 0.6), -p * lh);
      }
      ctx.lineTo(lw * 0.72, 2);
      ctx.closePath();
    };

    if (darkCore) {
      // Red-Black Bankai / Hollow Reiatsu: bold dark-black inner flame silhouette (source-over) wrapped by blazing crimson outer edge!
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 0.38 * intensity;
      ctx.fillStyle = "#16030a";
      ctx.beginPath();
      ctx.ellipse(0, -h * 0.48, baseW * 1.22, peakH * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();

      // Blazing crimson outer silhouette
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.42 * intensity;
      ctx.fillStyle = color;
      drawFlamePath(baseW * 1.18, peakH * 1.05, 0.26, 0);
      ctx.fill();

      // Pitch-black surging inner flames (clearly visible on both bright and dark stages!)
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 0.76 * Math.min(1.15, intensity);
      ctx.fillStyle = coreColor || "#09030b";
      drawFlamePath(baseW * 0.90, peakH * 0.96, 0.36, 2.0);
      ctx.fill();

      // Glowing crimson rim line around the dark core
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.78 * intensity;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3.2;
      drawFlamePath(baseW * 0.92, peakH * 0.96, 0.36, 2.0);
      ctx.stroke();

      // Inner dark-crimson hot flare
      ctx.globalAlpha = 0.28 * intensity;
      ctx.fillStyle = color;
      drawFlamePath(baseW * 0.54, peakH * 0.78, 0.48, 4.1);
      ctx.fill();

      // Ground shockwave rings (alternating black shadow & crimson glow)
      for (let r = 0; r < 2; r++) {
        const phase = ((t * 0.045 + r * 0.5) % 1);
        const rx = 28 + phase * (58 * intensity);
        const ry = 8 + phase * (16 * intensity);
        ctx.globalCompositeOperation = r === 0 ? "lighter" : "source-over";
        ctx.globalAlpha = (1 - phase) * (r === 0 ? 0.65 : 0.78) * intensity;
        ctx.strokeStyle = r === 0 ? color : (coreColor || "#09030b");
        ctx.lineWidth = (r === 0 ? 3.4 : 4.2) - phase * 2.0;
        ctx.beginPath();
        ctx.ellipse(0, -3, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Alternating crimson & jet-black rising energy wisps
      for (let i = 0; i < 6; i++) {
        const p = ((t * 0.045 + i * 0.19) % 1);
        const side = (i % 2 === 0 ? 1 : -1);
        const sx = side * (18 + ((i * 23) % 42)) + Math.sin(t * 0.22 + i) * 6;
        const sy = -p * (h + 32);
        const len = 18 + (1 - p) * 24;
        const w = 1.9 + (1 - p) * 2.8;
        const isBlackWisp = i % 2 === 1;
        ctx.globalCompositeOperation = isBlackWisp ? "source-over" : "lighter";
        ctx.globalAlpha = Math.sin(p * Math.PI) * (isBlackWisp ? 0.85 : 0.75) * intensity;
        ctx.fillStyle = isBlackWisp ? (coreColor || "#09030b") : color;
        ctx.beginPath();
        ctx.moveTo(sx, sy - len);
        ctx.lineTo(sx + w, sy - len * 0.35);
        ctx.lineTo(sx, sy);
        ctx.lineTo(sx - w, sy - len * 0.35);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    ctx.globalCompositeOperation = "lighter";

    // 1) Ground Ki Shockwave Rings (expanding pulsing ellipses beneath feet)
    for (let r = 0; r < 2; r++) {
      const phase = ((t * 0.045 + r * 0.5) % 1);
      const rx = 28 + phase * (58 * intensity);
      const ry = 8 + phase * (16 * intensity);
      ctx.globalAlpha = (1 - phase) * 0.52 * intensity;
      ctx.strokeStyle = r === 0 ? color : coreColor;
      ctx.lineWidth = 3.2 - phase * 2.0;
      ctx.beginPath();
      ctx.ellipse(0, -3, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 2) Fast Layered Blazing Anime Flame Silhouette (ZERO per-frame gradient allocations -> 60fps mobile!)
    ctx.globalAlpha = 0.16 * intensity;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.48, baseW * 1.28, peakH * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();

    const layers = [
      { wScale: 1.15, hScale: 1.03, col: color, alpha: 0.28 * intensity, freq: 0.26, phase: 0 },
      { wScale: 0.85, hScale: 0.94, col: coreColor, alpha: 0.36 * intensity, freq: 0.38, phase: 2.1 },
      { wScale: 0.56, hScale: 0.82, col: "#ffffff", alpha: 0.22 * intensity, freq: 0.48, phase: 4.3 },
    ];
    for (let l = 0; l < layers.length; l++) {
      const L = layers[l];
      ctx.globalAlpha = L.alpha;
      ctx.fillStyle = L.col;
      drawFlamePath(baseW * L.wScale, peakH * L.hScale, L.freq, L.phase);
      ctx.fill();
    }

    // 3) Tapered Rising Energy Wisps (6 crisp streaks, zero GC overhead)
    for (let i = 0; i < 6; i++) {
      const p = ((t * 0.045 + i * 0.19) % 1);
      const side = (i % 2 === 0 ? 1 : -1);
      const sx = side * (18 + ((i * 23) % 42)) + Math.sin(t * 0.22 + i) * 6;
      const sy = -p * (h + 32);
      const len = 18 + (1 - p) * 24;
      const w = 1.6 + (1 - p) * 2.5;
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.65 * intensity;
      ctx.fillStyle = i % 3 === 0 ? "#ffffff" : (i % 2 === 0 ? coreColor : color);
      ctx.beginPath();
      ctx.moveTo(sx, sy - len);
      ctx.lineTo(sx + w, sy - len * 0.35);
      ctx.lineTo(sx, sy);
      ctx.lineTo(sx - w, sy - len * 0.35);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  function drawFrontAuraStreams(ctx, t, color, coreColor, height, intensity = 1, darkCore = false) {
    ctx.save();
    const h = height || 175;
    for (let i = 0; i < 4; i++) {
      const p = ((t * 0.052 + i * 0.27) % 1);
      const sx = Math.sin(i * 2.3 + t * 0.08) * 34;
      const sy = -10 - p * (h * 0.85);
      const len = 20 + (1 - p) * 22;
      if (darkCore) {
        const isBlack = i % 2 === 0;
        ctx.globalCompositeOperation = isBlack ? "source-over" : "lighter";
        ctx.globalAlpha = Math.sin(p * Math.PI) * (isBlack ? 0.78 : 0.62) * intensity;
        ctx.fillStyle = isBlack ? (coreColor || "#09030b") : color;
      } else {
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = Math.sin(p * Math.PI) * 0.42 * intensity;
        ctx.fillStyle = i % 2 === 0 ? "#ffffff" : coreColor;
      }
      ctx.beginPath();
      ctx.moveTo(sx, sy - len);
      ctx.quadraticCurveTo(sx + 3.4, sy - len * 0.4, sx, sy);
      ctx.quadraticCurveTo(sx - 3.4, sy - len * 0.4, sx, sy - len);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawGuardBarrier(ctx, t, themeColor, guardTimer) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const isParryWindow = (guardTimer || 0) > 0;
    const primary = isParryWindow ? "#ffe066" : (themeColor || "#00e5ff");
    const core = isParryWindow ? "#ffffff" : "#b8faff";
    const cx = 14;
    const cy = -88;
    const rx = isParryWindow ? 52 : 46;
    const ry = isParryWindow ? 74 : 68;
    const pulse = Math.sin(t * 0.35) * 2.5;

    // 1) Translucent Curved Energy Dome Fill in front of the fighter
    const grad = ctx.createRadialGradient(cx + rx * 0.65, cy, 4, cx + 10, cy, ry);
    grad.addColorStop(0, core);
    grad.addColorStop(0.42, primary);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = isParryWindow ? 0.42 : 0.24;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx + pulse, ry + pulse, 0, -Math.PI * 0.46, Math.PI * 0.46);
    ctx.quadraticCurveTo(cx + 12, cy, cx + Math.cos(-Math.PI * 0.46) * (rx + pulse), cy + Math.sin(-Math.PI * 0.46) * (ry + pulse));
    ctx.closePath();
    ctx.fill();

    // 2) Outer Luminous Crescent Arc
    ctx.globalAlpha = isParryWindow ? 0.95 : 0.78;
    ctx.strokeStyle = primary;
    ctx.lineWidth = isParryWindow ? 6 : 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx + pulse, ry + pulse, 0, -Math.PI * 0.44, Math.PI * 0.44);
    ctx.stroke();

    // 3) Inner Crisp White-Hot Energy Rim
    ctx.globalAlpha = isParryWindow ? 0.95 : 0.65;
    ctx.strokeStyle = core;
    ctx.lineWidth = isParryWindow ? 2.6 : 1.8;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx - 4 + pulse, ry - 5 + pulse, 0, -Math.PI * 0.38, Math.PI * 0.38);
    ctx.stroke();

    // 4) Subtle Floating Energy Ripple Rings on Shield Impact Face
    const rip = (t * 0.08) % 1;
    ctx.globalAlpha = (1 - rip) * (isParryWindow ? 0.75 : 0.42);
    ctx.strokeStyle = core;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(cx + rx * 0.78, cy, 5 + rip * 14, 12 + rip * 34, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  function drawPixelLightning(ctx, t, color, height, darkAccent = false) {
    ctx.save();
    ctx.lineCap = "round";
    const seed = Math.floor(t / 3) * 17;
    const strokeBolts = (col, width, comp) => {
      ctx.globalCompositeOperation = comp;
      ctx.strokeStyle = col;
      ctx.lineWidth = width;
      for (let b = 0; b < 3; b++) {
        const bx = Math.round(Math.sin(seed + b * 2.1) * 42);
        const by = -20 - ((seed * 3 + b * 41) % Math.round(height * 0.7));
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + (b % 2 ? 14 : -14), by - 14);
        ctx.lineTo(bx + (b % 2 ? -6 : 6), by - 30);
        ctx.stroke();
      }
    };
    if (darkAccent) strokeBolts("#08030a", 5.2, "source-over");
    strokeBolts(color, 2.6, "lighter");
    ctx.restore();
  }

  function drawCharacterSprite(ctx, charId, x, y, facing, state, animTick, awakened, tintOverride, poseTag, stateProgress, guardTimer, awakenedBuff) {
    const hasAwakenedBuff = awakenedBuff === undefined ? !!awakened : !!awakenedBuff;
    const charData = CHARACTERS.find((c) => c.id === charId) || CHARACTERS[0];
    const t = animTick || 0;
    const isCharging = state === "charge";
    const isGuarding = state === "guard";
    const hasAura = !tintOverride && (isCharging || hasAwakenedBuff || state === "ult");
    const auraIntensity = state === "ult" ? 1.32 : isCharging ? 1.08 : 0.88;
    const isAwkAura = !!(awakened || hasAwakenedBuff);
    const auraCol = isAwkAura ? (charData.awakenedColor || charData.themeColor) : (charData.auraColor || charData.themeColor);
    const auraCore = isAwkAura ? (charData.awakenedCore || charData.accentColor) : (charData.auraCore || charData.accentColor);
    const auraDark = isAwkAura && !!charData.awakenedDark;

    if (hasAura) {
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      drawAnimeAura(ctx, t, auraCol, auraCore, charData.targetHeight, auraIntensity, auraDark);
      ctx.restore();
    }

    if (window.SpriteEngine) {
      window.SpriteEngine.draw(ctx, charId, x, y, facing, state, animTick, awakened, tintOverride, stateProgress);
    }

    if (!tintOverride) {
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.scale(facing, 1);

      if (hasAura) {
        drawFrontAuraStreams(ctx, t, auraCol, auraCore, charData.targetHeight, auraIntensity, auraDark);
      }

      if (poseTag === "gojo_domain" && stateProgress > 0.32 && stateProgress < 0.7) {
        const m = (stateProgress - 0.32) / 0.38;
        const cx = 64, cy = -86;
        const sep = (1 - m) * 52;
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = "rgba(0, 176, 255, 0.85)";
        ctx.beginPath(); ctx.arc(cx - sep, cy - sep * 0.4, 15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#e1f5fe";
        ctx.beginPath(); ctx.arc(cx - sep, cy - sep * 0.4, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(255, 23, 68, 0.85)";
        ctx.beginPath(); ctx.arc(cx + sep, cy + sep * 0.4, 15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffebee";
        ctx.beginPath(); ctx.arc(cx + sep, cy + sep * 0.4, 7, 0, Math.PI * 2); ctx.fill();
        if (m > 0.65) {
          const r = (m - 0.65) * 95;
          ctx.fillStyle = "rgba(213, 0, 249, 0.82)";
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath(); ctx.arc(cx, cy, r * 0.48, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Signature Constant Ambient Character Effects (subtle shimmer; HD sprites already draw hand flames/ice!)
      if (charId === "bakugo" && t % 4 === 0) {
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = "rgba(255, 214, 0, 0.72)";
        ctx.beginPath(); ctx.arc(28 + Math.sin(t) * 8, -86 + Math.cos(t) * 8, 3.5, 0, Math.PI * 2); ctx.fill();
      }

      if (charId === "deku" || charId === "sasuke" || charId === "yuji" || charId === "zenitsu" || hasAwakenedBuff || isCharging) {
        const lCol =
          charId === "deku" ? "#00ff9d" :
          charId === "sasuke" ? "#00e5ff" :
          charId === "yuji" ? "#ff1744" :
          charId === "zenitsu" ? "#ffd600" :
          charId === "tanjiro" && isAwkAura ? (t % 4 < 2 ? "#ffd600" : "#ff2a00") :
          isAwkAura ? auraCol : auraCore;
        if (t % 2 === 0 || hasAwakenedBuff) drawPixelLightning(ctx, t, lCol, charData.targetHeight, auraDark);
      }

      if (isGuarding) {
        drawGuardBarrier(ctx, t, charData.themeColor, guardTimer);
      }
      ctx.restore();
    }
  }

  // 隱藏嘅我英內容：只限 yshui 校內電郵登入 + 輸入密碼 2048 先解鎖
  const MHA_UNLOCK_KEY = "anime_brawl_mha_unlock_v1";
  const readIsYshui = () => {
    try {
      const u = JSON.parse(localStorage.getItem("anime_brawl_school_user_v1") || "null");
      return !!(u && u.loggedIn && String(u.email || "").toLowerCase().split("@")[0] === "yshui");
    } catch (e) { return false; }
  };
  const isYshui = readIsYshui();
  const mhaUnlocked = isYshui && localStorage.getItem(MHA_UNLOCK_KEY) === "2048";
  const HIDDEN_ANIME = new Set(mhaUnlocked ? [] : ["mha"]);
  window.HIDDEN_ANIME = HIDDEN_ANIME;
  window.MHA_GATE = {
    isYshui, unlocked: mhaUnlocked,
    tryUnlock() {
      if (!readIsYshui()) return false;
      const old = document.getElementById("mha-gate-modal");
      if (old) old.remove();
      const wrap = document.createElement("div");
      wrap.id = "mha-gate-modal";
      wrap.style.cssText = "position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.7);";
      wrap.innerHTML = `
        <form style="background:#14161f;border:2px solid #ffd43b;border-radius:12px;padding:20px 22px;min-width:260px;color:#fff;font-family:inherit;display:flex;flex-direction:column;gap:12px;">
          <div style="font-weight:900;font-size:16px;color:#ffd43b;">🔐 輸入隱藏內容密碼</div>
          <input type="password" inputmode="numeric" autocomplete="off" style="font-size:20px;padding:8px 10px;border-radius:8px;border:1px solid #555;background:#0b0c12;color:#fff;letter-spacing:4px;" />
          <div class="mha-err" style="color:#ff5252;font-size:13px;min-height:16px;"></div>
          <div style="display:flex;gap:8px;justify-content:flex-end;">
            <button type="button" class="mha-cancel" style="padding:6px 14px;border-radius:8px;border:1px solid #777;background:#222;color:#fff;">取消</button>
            <button type="submit" style="padding:6px 14px;border-radius:8px;border:none;background:#ffd43b;color:#000;font-weight:900;">確定</button>
          </div>
        </form>`;
      document.body.appendChild(wrap);
      const form = wrap.querySelector("form");
      const inp = wrap.querySelector("input");
      const err = wrap.querySelector(".mha-err");
      wrap.querySelector(".mha-cancel").addEventListener("click", () => wrap.remove());
      wrap.addEventListener("click", (e) => { if (e.target === wrap) wrap.remove(); });
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (inp.value.trim() === "2048") { localStorage.setItem(MHA_UNLOCK_KEY, "2048"); location.reload(); }
        else { err.textContent = "密碼錯誤"; inp.value = ""; inp.focus(); }
      });
      setTimeout(() => inp.focus(), 50);
      return true;
    },
    lock() { localStorage.removeItem(MHA_UNLOCK_KEY); location.reload(); },
  };
  window.ANIME_GROUPS = ANIME_GROUPS.filter((g) => !HIDDEN_ANIME.has(g.key));
  // 我英角色排喺最尾，等其他角色嘅編號（連機用）保持不變
  window.CHARACTERS = CHARACTERS.filter((c) => c.animeKey !== "mha")
    .concat(mhaUnlocked ? CHARACTERS.filter((c) => c.animeKey === "mha") : []);
  window.CHARACTER_SPRITES = SPRITES;
  window.CHARACTER_PORTRAITS = PORTRAITS;
  window.drawCharacterSprite = drawCharacterSprite;
})();

// 隱藏內容解鎖掣（只會喺 yshui 登入時出現，喺「🔑 老師」隔籬）
(function () {
  const setup = () => {
    const admin = document.getElementById("btn-quiz-admin");
    if (!admin || document.getElementById("btn-mha-gate")) return;
    const btn = document.createElement("button");
    btn.id = "btn-mha-gate";
    btn.className = admin.className;
    btn.style.display = "none";
    admin.insertAdjacentElement("afterend", btn);
    const sync = () => {
      const g = window.MHA_GATE;
      let show = false;
      try {
        const u = JSON.parse(localStorage.getItem("anime_brawl_school_user_v1") || "null");
        show = !!(u && u.loggedIn && String(u.email || "").toLowerCase().split("@")[0] === "yshui");
      } catch (e) {}
      btn.style.display = show ? "" : "none";
      btn.textContent = g && g.unlocked ? "🙈 收埋我英" : "🔐 隱藏內容";
    };
    btn.addEventListener("click", () => {
      const g = window.MHA_GATE;
      if (!g) return;
      if (g.unlocked) g.lock(); else g.tryUnlock();
    });
    sync();
    setInterval(sync, 1500);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup);
  else setup();
})();
