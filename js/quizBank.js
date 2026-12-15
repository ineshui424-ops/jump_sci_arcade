// HK Biology (Ch 1-6) & HK Science (Unit 1, 2, 3, 7, 8) Bilingual Vocabulary Bank
// Adapted from hk-subject-nba-jam for fast C2 Chinese Tile-Building & English Spelling Unlock Trials
(function () {
  const UNITS = {
    bio: [
      { id: "all", label: "全部生物單元 (Ch 1–6)" },
      { id: "bio_ch1", label: "Ch 1 生物學入門" },
      { id: "bio_ch2", label: "Ch 2 生命的基本單位" },
      { id: "bio_ch3", label: "Ch 3 物質穿越細胞膜" },
      { id: "bio_ch4", label: "Ch 4 酶和新陳代謝" },
      { id: "bio_ch5", label: "Ch 5 食物和人類" },
      { id: "bio_ch6", label: "Ch 6 人的營養" },
    ],
    sci1: [
      { id: "all", label: "全部中一科學 (U1–3)" },
      { id: "sci_u1", label: "U1 科學入門" },
      { id: "sci_u2", label: "U2 水" },
      { id: "sci_u3", label: "U3 觀察生物" },
    ],
    sci2: [
      { id: "all", label: "全部中二科學 (U7–8)" },
      { id: "sci_u7", label: "U7 生物與空氣" },
      { id: "sci_u8", label: "U8 電的使用" },
    ],
  };

  // Curated concise curriculum terms (zh: 2-5 chars for fun C2 tile building; en: single/clean word for spelling!)
  const BANK = [
    // ==================== BIOLOGY CH 1 ====================
    { subject: "bio", unit: "bio_ch1", zh: "排泄", en: "excretion", zhClue: "排出體內代謝廢物（如呼出二氧化碳）的生命過程", enClue: "removal of metabolic waste from the body" },
    { subject: "bio", unit: "bio_ch1", zh: "體內平衡", en: "homeostasis", zhClue: "生物保持身體內在環境穩定的過程", enClue: "maintaining a stable internal environment" },
    { subject: "bio", unit: "bio_ch1", zh: "感應性", en: "irritability", zhClue: "生物探測環境刺激並作出反應的能力", enClue: "ability to detect stimuli and produce responses" },
    { subject: "bio", unit: "bio_ch1", zh: "光合作用", en: "photosynthesis", zhClue: "綠色植物利用光能自行製造食物的過程", enClue: "process by which green plants make food using light" },
    { subject: "bio", unit: "bio_ch1", zh: "呼吸作用", en: "respiration", zhClue: "細胞分解食物釋出能量供生命活動使用", enClue: "breakdown of food in cells to release energy" },
    { subject: "bio", unit: "bio_ch1", zh: "生殖", en: "reproduction", zhClue: "生物產生下一代以延續物種的生命過程", enClue: "producing offspring to ensure continuation of species" },
    { subject: "bio", unit: "bio_ch1", zh: "營養", en: "nutrition", zhClue: "生物獲取食物以取得能量和生長原料的過程", enClue: "process of obtaining food for energy and growth" },
    { subject: "bio", unit: "bio_ch1", zh: "病毒", en: "virus", zhClue: "必須進入活細胞才能繁殖，介乎生物與非生物之間", enClue: "reproduces only inside living host cells" },
    { subject: "bio", unit: "bio_ch1", zh: "假說", en: "hypothesis", zhClue: "科學探究中提出、可經實驗驗證的合理解釋", enClue: "a testable proposed explanation to a scientific question" },
    { subject: "bio", unit: "bio_ch1", zh: "自變量", en: "variable", zhClue: "公平測試中實驗者唯一主動改變的因素", enClue: "factor changed or measured in a fair test" },
    { subject: "bio", unit: "bio_ch1", zh: "對照組", en: "control", zhClue: "欠缺所探究因素、用作比較結果的實驗裝置", enClue: "setup lacking the factor under investigation for comparison" },
    { subject: "bio", unit: "bio_ch1", zh: "公平測試", en: "experiment", zhClue: "只改變一個自變量而其餘變量保持不變的探究", enClue: "scientific test conducted to test a hypothesis" },

    // ==================== BIOLOGY CH 2 ====================
    { subject: "bio", unit: "bio_ch2", zh: "細胞核", en: "nucleus", zhClue: "儲存遺傳物質 DNA 並控制細胞一切活動的構造", enClue: "contains DNA and controls cell activities" },
    { subject: "bio", unit: "bio_ch2", zh: "細胞膜", en: "membrane", zhClue: "具選擇透性，控制物質進出細胞的薄膜", enClue: "selectively permeable layer controlling substance movement" },
    { subject: "bio", unit: "bio_ch2", zh: "細胞壁", en: "cellwall", zhClue: "植物細胞外層由纖維素構成、提供保護和支撐的構造", enClue: "rigid cellulose outer layer supporting plant cells (no space)" },
    { subject: "bio", unit: "bio_ch2", zh: "細胞質", en: "cytoplasm", zhClue: "細胞內啫喱狀物質，是進行各種化學反應的場所", enClue: "jelly-like substance where chemical reactions take place" },
    { subject: "bio", unit: "bio_ch2", zh: "葉綠體", en: "chloroplast", zhClue: "植物細胞內含有葉綠素、進行光合作用的細胞器", enClue: "organelle containing chlorophyll for photosynthesis" },
    { subject: "bio", unit: "bio_ch2", zh: "線粒體", en: "mitochondrion", zhClue: "進行需氧呼吸釋出能量的「細胞發電廠」", enClue: "site of aerobic respiration releasing energy" },
    { subject: "bio", unit: "bio_ch2", zh: "液泡", en: "vacuole", zhClue: "植物細胞中央儲存細胞液及維持膨壓的大囊", enClue: "large sac storing cell sap in plant cells" },
    { subject: "bio", unit: "bio_ch2", zh: "核糖體", en: "ribosome", zhClue: "細胞內負責合成蛋白質的微細粒子", enClue: "tiny organelle involved in protein synthesis" },
    { subject: "bio", unit: "bio_ch2", zh: "組織", en: "tissue", zhClue: "一群構造相似並共同執行特定功能的細胞", enClue: "a group of similar cells working together" },
    { subject: "bio", unit: "bio_ch2", zh: "器官", en: "organ", zhClue: "由不同組織組成的身體結構（如心臟、葉片）", enClue: "different tissues grouped together for a function" },
    { subject: "bio", unit: "bio_ch2", zh: "顯微鏡", en: "microscope", zhClue: "用來放大並觀察微細細胞構造的儀器", enClue: "instrument used to observe tiny cells" },
    { subject: "bio", unit: "bio_ch2", zh: "放大率", en: "magnification", zhClue: "接目鏡倍數乘以接物鏡倍數所得的影像倍數", enClue: "ratio of image size to actual object size" },

    // ==================== BIOLOGY CH 3 ====================
    { subject: "bio", unit: "bio_ch3", zh: "擴散作用", en: "diffusion", zhClue: "粒子由高濃度區域淨移動至低濃度區域的過程", enClue: "net movement of particles down a concentration gradient" },
    { subject: "bio", unit: "bio_ch3", zh: "滲透作用", en: "osmosis", zhClue: "水分子經選擇透性膜由高水勢移向低水勢的過程", enClue: "net movement of water across a selectively permeable membrane" },
    { subject: "bio", unit: "bio_ch3", zh: "主動轉運", en: "transport", zhClue: "需消耗能量把物質逆濃度梯度運過細胞膜的過程", enClue: "active movement of substances using energy" },
    { subject: "bio", unit: "bio_ch3", zh: "吞噬作用", en: "phagocytosis", zhClue: "白血球伸出偽足包圍並吞入細菌的過程", enClue: "engulfing solid particles by cell membrane" },
    { subject: "bio", unit: "bio_ch3", zh: "選擇透性", en: "permeable", zhClue: "細胞膜只容許部分特定物質穿過的特性", enClue: "allowing certain substances to pass through" },
    { subject: "bio", unit: "bio_ch3", zh: "質壁分離", en: "plasmolysis", zhClue: "植物細胞在高滲溶液中失水令細胞膜脫離細胞壁", enClue: "shrinking of cytoplasm away from cell wall due to water loss" },
    { subject: "bio", unit: "bio_ch3", zh: "水勢", en: "potential", zhClue: "衡量溶液內水分子向外移動趨勢的指標（純水最高）", enClue: "water tendency to move out of a solution (water ___)" },
    { subject: "bio", unit: "bio_ch3", zh: "磷脂", en: "phospholipid", zhClue: "構成細胞膜雙層基本結構的脂質分子", enClue: "molecule forming the bilayer of cell membrane" },
    { subject: "bio", unit: "bio_ch3", zh: "高滲溶液", en: "hypertonic", zhClue: "水勢比細胞內部低的溶液，會令細胞失水收縮", enClue: "solution with lower water potential than the cell" },
    { subject: "bio", unit: "bio_ch3", zh: "低滲溶液", en: "hypotonic", zhClue: "水勢比細胞內部高的溶液，會令細胞吸水膨脹", enClue: "solution with higher water potential than the cell" },

    // ==================== BIOLOGY CH 4 ====================
    { subject: "bio", unit: "bio_ch4", zh: "新陳代謝", en: "metabolism", zhClue: "生物體內進行的一切化學反應的總稱", enClue: "sum of all chemical reactions in an organism" },
    { subject: "bio", unit: "bio_ch4", zh: "分解代謝", en: "catabolism", zhClue: "把複雜分子分解為簡單分子並釋出能量的反應", enClue: "breaking down complex molecules to release energy" },
    { subject: "bio", unit: "bio_ch4", zh: "合成代謝", en: "anabolism", zhClue: "消耗能量把簡單分子合成為複雜分子的反應", enClue: "building up complex molecules from simple ones" },
    { subject: "bio", unit: "bio_ch4", zh: "催化劑", en: "catalyst", zhClue: "加快化學反應速率而在反應後不被消耗的物質", enClue: "substance that speeds up a reaction without being used up" },
    { subject: "bio", unit: "bio_ch4", zh: "活性部位", en: "activesite", zhClue: "酶分子上具特定形狀、與受質結合的區域", enClue: "specific region on an enzyme where substrate binds (no space)" },
    { subject: "bio", unit: "bio_ch4", zh: "受質", en: "substrate", zhClue: "在酶促反應中與酶結合並被轉化為產物的物質", enClue: "substance on which an enzyme acts" },
    { subject: "bio", unit: "bio_ch4", zh: "變性", en: "denaturation", zhClue: "高温或極端 pH 破壞酶的結構令其永久失去活性", enClue: "permanent change in enzyme shape losing activity" },
    { subject: "bio", unit: "bio_ch4", zh: "抑制劑", en: "inhibitor", zhClue: "與酶結合從而減慢或阻止酶促反應的物質", enClue: "substance that slows down or stops enzyme activity" },
    { subject: "bio", unit: "bio_ch4", zh: "酶", en: "enzyme", zhClue: "由蛋白質構成的生物催化劑，具專一性", enClue: "biological catalyst made of protein" },
    { subject: "bio", unit: "bio_ch4", zh: "活化能", en: "activation", zhClue: "引發化學反應所需最低能量（酶可降低此能量）", enClue: "minimum energy needed to start a reaction (___ energy)" },

    // ==================== BIOLOGY CH 5 ====================
    { subject: "bio", unit: "bio_ch5", zh: "葡萄糖", en: "glucose", zhClue: "最常見的單糖，是細胞呼吸作用的主要能量來源", enClue: "main simple sugar broken down for energy" },
    { subject: "bio", unit: "bio_ch5", zh: "澱粉", en: "starch", zhClue: "植物儲存能量的多糖，遇碘液會變成藍黑色", enClue: "storage carbohydrate in plants turning iodine blue-black" },
    { subject: "bio", unit: "bio_ch5", zh: "蛋白質", en: "protein", zhClue: "由胺基酸構成，用於身體生長和修補組織的營養素", enClue: "nutrient made of amino acids for growth and repair" },
    { subject: "bio", unit: "bio_ch5", zh: "胺基酸", en: "aminoacid", zhClue: "構成蛋白質的基本小分子單位", enClue: "basic building block of proteins (no space)" },
    { subject: "bio", unit: "bio_ch5", zh: "脂質", en: "lipid", zhClue: "由脂肪酸和甘油組成，可儲存能量和保暖的營養素", enClue: "fats and oils providing energy reserve and insulation" },
    { subject: "bio", unit: "bio_ch5", zh: "維生素", en: "vitamin", zhClue: "只需少量即可維持身體健康、防止缺乏病的保護性物質", enClue: "protective nutrient needed in small amounts" },
    { subject: "bio", unit: "bio_ch5", zh: "食用纖維", en: "fibre", zhClue: "不能被人體消化但有助腸道蠕動、預防便秘的物質", enClue: "indigestible plant material preventing constipation" },
    { subject: "bio", unit: "bio_ch5", zh: "壞血病", en: "scurvy", zhClue: "缺乏維生素 C 導致牙齦出血的缺乏病", enClue: "deficiency disease caused by lack of vitamin C" },
    { subject: "bio", unit: "bio_ch5", zh: "佝僂病", en: "rickets", zhClue: "兒童缺乏維生素 D 或鈣導致骨骼軟化彎曲的病", enClue: "softening of bones due to lack of vitamin D or calcium" },
    { subject: "bio", unit: "bio_ch5", zh: "貧血", en: "anaemia", zhClue: "缺乏鐵質令血紅蛋白不足、容易疲倦頭暈的病", enClue: "condition caused by lack of iron and haemoglobin" },
    { subject: "bio", unit: "bio_ch5", zh: "碘液", en: "iodine", zhClue: "用來檢測食物是否含有澱粉的棕色試劑", enClue: "brown reagent that turns blue-black with starch" },

    // ==================== BIOLOGY CH 6 ====================
    { subject: "bio", unit: "bio_ch6", zh: "消化作用", en: "digestion", zhClue: "把大而不可溶的食物分子分解成小而可溶分子的過程", enClue: "breaking large insoluble food into small soluble molecules" },
    { subject: "bio", unit: "bio_ch6", zh: "吸收", en: "absorption", zhClue: "已消化的食物分子穿過小腸壁進入血液的過程", enClue: "movement of digested food from gut into blood" },
    { subject: "bio", unit: "bio_ch6", zh: "同化作用", en: "assimilation", zhClue: "身體細胞吸收並利用養分作生長或釋出能量的過程", enClue: "uptake and use of absorbed food by body cells" },
    { subject: "bio", unit: "bio_ch6", zh: "排遺", en: "egestion", zhClue: "把未經消化的食物殘渣（糞便）經肛門排出的過程", enClue: "removal of undigested waste as faeces" },
    { subject: "bio", unit: "bio_ch6", zh: "蠕動", en: "peristalsis", zhClue: "消化道肌肉交替收縮和放鬆推動食物前進的動作", enClue: "wave-like muscle contraction pushing food along gut" },
    { subject: "bio", unit: "bio_ch6", zh: "澱粉酶", en: "amylase", zhClue: "唾液和胰液中含有、負責把澱粉分解成麥芽糖的酶", enClue: "enzyme that breaks down starch into maltose" },
    { subject: "bio", unit: "bio_ch6", zh: "蛋白酶", en: "protease", zhClue: "胃液和胰液中含有、負責把蛋白質分解的酶", enClue: "enzyme that digests proteins into peptides/amino acids" },
    { subject: "bio", unit: "bio_ch6", zh: "脂肪酶", en: "lipase", zhClue: "把脂質分解為脂肪酸和甘油的消化酶", enClue: "enzyme that breaks down lipids into fatty acids and glycerol" },
    { subject: "bio", unit: "bio_ch6", zh: "膽汁", en: "bile", zhClue: "由肝臟製造並儲存於膽囊、用來乳化脂質的鹼性液體", enClue: "alkaline fluid from liver that emulsifies lipids" },
    { subject: "bio", unit: "bio_ch6", zh: "乳化作用", en: "emulsification", zhClue: "膽鹽把大油滴打散成微小油滴以增大表面積的物理過程", enClue: "breaking large oil droplets into tiny droplets by bile salts" },
    { subject: "bio", unit: "bio_ch6", zh: "絨毛", en: "villus", zhClue: "小腸內壁大量指狀突起，大大增加吸收表面積", enClue: "finger-like projection in small intestine for absorption" },
    { subject: "bio", unit: "bio_ch6", zh: "乳糜管", en: "lacteal", zhClue: "位於絨毛中央、負責吸收脂肪酸和甘油的淋巴管", enClue: "lymph vessel inside a villus absorbing lipids" },

    // ==================== SCIENCE S1: UNIT 1 ====================
    { subject: "sci1", unit: "sci_u1", zh: "觀察", en: "observation", zhClue: "科學探究第一步，利用感官或儀器收集現象資料", enClue: "first step of scientific investigation using senses" },
    { subject: "sci1", unit: "sci_u1", zh: "假說", en: "hypothesis", zhClue: "根據觀察提出、有待實驗驗證的可能解釋", enClue: "a proposed explanation to be tested by experiment" },
    { subject: "sci1", unit: "sci_u1", zh: "自變量", en: "independent", zhClue: "公平測試中唯一需要主動改變的因素", enClue: "the only variable changed in a fair test (___ variable)" },
    { subject: "sci1", unit: "sci_u1", zh: "因變量", en: "dependent", zhClue: "實驗中需要量度或觀察結果變化的變量", enClue: "the variable measured as the result (___ variable)" },
    { subject: "sci1", unit: "sci_u1", zh: "通風櫥", en: "fumecupboard", zhClue: "實驗室中用來抽走有毒或刺激性氣體的安全設施", enClue: "safety cabinet removing toxic gases in lab (no space)" },
    { subject: "sci1", unit: "sci_u1", zh: "火三角", en: "firetriangle", zhClue: "代表燃燒必備條件：燃料、高温和氧的模型", enClue: "model showing fuel, heat and oxygen for burning (no space)" },
    { subject: "sci1", unit: "sci_u1", zh: "本生燈", en: "bunsen", zhClue: "實驗室常用的煤氣加熱儀器，點火前須關氣孔", enClue: "gas burner used for heating in laboratory (___ burner)" },
    { subject: "sci1", unit: "sci_u1", zh: "量筒", en: "cylinder", zhClue: "實驗室中用來準確量度液體體積的刻度儀器", enClue: "graduated tube for measuring liquid volume (measuring ___)" },
    { subject: "sci1", unit: "sci_u1", zh: "燒杯", en: "beaker", zhClue: "實驗室常用來盛載、混合或加熱液體的玻璃容器", enClue: "glass container for holding or heating liquids" },
    { subject: "sci1", unit: "sci_u1", zh: "漏斗", en: "funnel", zhClue: "進行過濾實驗時用來承托濾紙的錐形儀器", enClue: "cone-shaped tool holding filter paper during filtration" },
    { subject: "sci1", unit: "sci_u1", zh: "滴管", en: "dropper", zhClue: "用來逐滴移取少量液體的儀器", enClue: "tool used to transfer a few drops of liquid" },
    { subject: "sci1", unit: "sci_u1", zh: "彎液面", en: "meniscus", zhClue: "量筒內水面的弧形液面，讀數時視線須平齊其底部", enClue: "curved surface of liquid in a measuring cylinder" },

    // ==================== SCIENCE S1: UNIT 2 ====================
    { subject: "sci1", unit: "sci_u2", zh: "熔化", en: "melting", zhClue: "固體吸收熱能轉變為液體的物態變化", enClue: "change of state from solid to liquid" },
    { subject: "sci1", unit: "sci_u2", zh: "凝固", en: "freezing", zhClue: "液體釋出熱能轉變為固體的物態變化", enClue: "change of state from liquid to solid" },
    { subject: "sci1", unit: "sci_u2", zh: "沸騰", en: "boiling", zhClue: "液體在固定沸點快速變成氣體並產生氣泡的過程", enClue: "rapid change from liquid to gas at boiling point" },
    { subject: "sci1", unit: "sci_u2", zh: "蒸發", en: "evaporation", zhClue: "液體表面在低於沸點時慢慢變成氣體的過程", enClue: "slow change from liquid to gas below boiling point" },
    { subject: "sci1", unit: "sci_u2", zh: "凝結", en: "condensation", zhClue: "氣體遇冷釋出熱能轉變為液體的過程（如形成雲）", enClue: "change of state from gas to liquid upon cooling" },
    { subject: "sci1", unit: "sci_u2", zh: "過濾", en: "filtration", zhClue: "利用濾紙把不溶於水的固體雜質從水中分離的方法", enClue: "separating insoluble solids using filter paper" },
    { subject: "sci1", unit: "sci_u2", zh: "蒸餾", en: "distillation", zhClue: "透過沸騰及凝結把純水從溶液中完全分離的方法", enClue: "purifying water by boiling followed by condensation" },
    { subject: "sci1", unit: "sci_u2", zh: "溶質", en: "solute", zhClue: "溶解於溶劑中的物質（如糖水中的砂糖）", enClue: "substance that dissolves in a solvent" },
    { subject: "sci1", unit: "sci_u2", zh: "溶劑", en: "solvent", zhClue: "用來溶解其他物質的液體（如水）", enClue: "liquid that dissolves a solute" },
    { subject: "sci1", unit: "sci_u2", zh: "溶解度", en: "solubility", zhClue: "固定温度下一定體積溶劑最多可溶解的溶質質量", enClue: "maximum amount of solute dissolving in a given solvent" },
    { subject: "sci1", unit: "sci_u2", zh: "沉澱", en: "sedimentation", zhClue: "靜置泥水讓較重的不溶雜質沉到容器底部的過程", enClue: "allowing heavy insoluble impurities to settle at bottom" },
    { subject: "sci1", unit: "sci_u2", zh: "濾液", en: "filtrate", zhClue: "過濾實驗中穿過濾紙並流進下方容器的液體", enClue: "liquid that passes through filter paper" },

    // ==================== SCIENCE S1: UNIT 3 ====================
    { subject: "sci1", unit: "sci_u3", zh: "脊椎動物", en: "vertebrate", zhClue: "體內具有脊骨的動物（包括魚、兩棲、爬行、鳥、哺乳）", enClue: "animal that has a backbone" },
    { subject: "sci1", unit: "sci_u3", zh: "哺乳類", en: "mammal", zhClue: "身體有毛髮、恆温及以乳汁哺育幼體的脊椎動物", enClue: "warm-blooded vertebrate with hair and mammary glands" },
    { subject: "sci1", unit: "sci_u3", zh: "兩棲類", en: "amphibian", zhClue: "幼體用鰓、成體用肺和濕潤皮膚呼吸的脊椎動物", enClue: "cold-blooded vertebrate living in water and on land" },
    { subject: "sci1", unit: "sci_u3", zh: "爬行類", en: "reptile", zhClue: "身體覆蓋乾燥硬鱗、用肺呼吸的冷血脊椎動物", enClue: "cold-blooded vertebrate with dry scaly skin" },
    { subject: "sci1", unit: "sci_u3", zh: "生境", en: "habitat", zhClue: "生物自然居住並獲取食物和庇護的環境", enClue: "natural environment where a living thing lives" },
    { subject: "sci1", unit: "sci_u3", zh: "分類", en: "classification", zhClue: "根據生物的共同特徵將牠們有系統地分門別類", enClue: "grouping living things by shared features" },
    { subject: "sci1", unit: "sci_u3", zh: "檢索表", en: "key", zhClue: "利用一系列二選一特徵問題來辨識生物的工具", enClue: "chart used to identify unknown organisms" },
    { subject: "sci1", unit: "sci_u3", zh: "生物多樣性", en: "biodiversity", zhClue: "地球上各式各樣不同種類生物的豐富程度", enClue: "wide variety of living things on Earth" },
    { subject: "sci1", unit: "sci_u3", zh: "瀕危物種", en: "endangered", zhClue: "數量極度稀少、正面臨滅絕危險的物種", enClue: "species in danger of becoming extinct (___ species)" },

    // ==================== SCIENCE S2: UNIT 7 ====================
    { subject: "sci2", unit: "sci_u7", zh: "氮氣", en: "nitrogen", zhClue: "佔大氣約 78%、性質不活躍、常用於包裝薯片的氣體", enClue: "gas making up 78% of air, unreactive" },
    { subject: "sci2", unit: "sci_u7", zh: "氧氣", en: "oxygen", zhClue: "佔大氣約 21%、有助燃性並能令有餘燼木條重燃", enClue: "gas making up 21% of air, relights glowing splint" },
    { subject: "sci2", unit: "sci_u7", zh: "二氧化碳", en: "carbondioxide", zhClue: "佔空氣約 0.04%、能令石灰水由無色變成乳濁的氣體", enClue: "gas that turns limewater milky (no space)" },
    { subject: "sci2", unit: "sci_u7", zh: "石灰水", en: "limewater", zhClue: "用來檢測二氧化碳的無色試劑，遇之會變乳濁", enClue: "reagent that turns milky in carbon dioxide" },
    { subject: "sci2", unit: "sci_u7", zh: "氯化鈷", en: "cobalt", zhClue: "乾燥試紙遇水汽會由藍色變成粉紅色的檢水化學品", enClue: "dry paper turning blue to pink with water (___ chloride)" },
    { subject: "sci2", unit: "sci_u7", zh: "葉綠素", en: "chlorophyll", zhClue: "綠葉中負責吸收光能進行光合作用的綠色色素", enClue: "green pigment absorbing light for photosynthesis" },
    { subject: "sci2", unit: "sci_u7", zh: "脫澱粉", en: "destarching", zhClue: "把植物放於暗處至少 24 小時消耗原有澱粉的步驟", enClue: "putting plant in dark for 24h to remove stored starch" },
    { subject: "sci2", unit: "sci_u7", zh: "鹼石灰", en: "sodalime", zhClue: "實驗中用來吸收密封容器內二氧化碳的固體", enClue: "solid used to absorb carbon dioxide in experiments (no space)" },
    { subject: "sci2", unit: "sci_u7", zh: "食物鏈", en: "foodchain", zhClue: "以箭號顯示生物之間攝食及能量傳遞方向的鏈條", enClue: "diagram showing feeding and energy flow (no space)" },
    { subject: "sci2", unit: "sci_u7", zh: "生產者", en: "producer", zhClue: "食物鏈起點、能藉光合作用自製食物的綠色植物", enClue: "green plant that makes its own food in a food chain" },
    { subject: "sci2", unit: "sci_u7", zh: "氣孔", en: "stoma", zhClue: "葉表皮上讓氧和二氧化碳進出的微細小孔", enClue: "tiny pore on leaf surface for gas exchange" },
    { subject: "sci2", unit: "sci_u7", zh: "氣囊", en: "airsac", zhClue: "肺部末端負責讓血液與空氣進行氣體交換的微細囊泡", enClue: "tiny sac in lungs where gas exchange occurs (no space)" },
    { subject: "sci2", unit: "sci_u7", zh: "焦油", en: "tar", zhClue: "香煙煙霧中積聚於肺部、減低氣體交換並致癌的物質", enClue: "sticky substance in cigarette smoke causing lung cancer" },
    { subject: "sci2", unit: "sci_u7", zh: "尼古丁", en: "nicotine", zhClue: "香煙煙霧中會令人上癮的化學物質", enClue: "addictive substance found in cigarette smoke" },
    { subject: "sci2", unit: "sci_u7", zh: "温室效應", en: "greenhouse", zhClue: "大氣中温室氣體困住熱能令地球保持温暖的現象", enClue: "trapping of heat by gases in atmosphere (___ effect)" },

    // ==================== SCIENCE S2: UNIT 8 ====================
    { subject: "sci2", unit: "sci_u8", zh: "導體", en: "conductor", zhClue: "容易讓電流通過的物質（例如銅、鐵、石墨）", enClue: "material that allows electricity to flow easily" },
    { subject: "sci2", unit: "sci_u8", zh: "絕緣體", en: "insulator", zhClue: "不容許電流通過的物質（例如塑膠、橡膠、玻璃）", enClue: "material that does not allow electricity to flow" },
    { subject: "sci2", unit: "sci_u8", zh: "電流", en: "current", zhClue: "電荷在閉合電路中的流動，單位是安培 (A)", enClue: "flow of electric charges measured in amperes" },
    { subject: "sci2", unit: "sci_u8", zh: "安培計", en: "ammeter", zhClue: "用來量度電流大小、必須串聯接駁的儀器", enClue: "instrument connected in series to measure current" },
    { subject: "sci2", unit: "sci_u8", zh: "電壓", en: "voltage", zhClue: "推動電流在電路中流動的「推力」，單位是伏特 (V)", enClue: "electrical push driving current, measured in volts" },
    { subject: "sci2", unit: "sci_u8", zh: "伏特計", en: "voltmeter", zhClue: "用來量度電壓、必須並聯接駁在元件兩端的儀器", enClue: "instrument connected in parallel to measure voltage" },
    { subject: "sci2", unit: "sci_u8", zh: "電阻", en: "resistance", zhClue: "阻礙電流通過的程度，單位是歐姆 (Ω)", enClue: "opposition to current flow measured in ohms" },
    { subject: "sci2", unit: "sci_u8", zh: "變阻器", en: "rheostat", zhClue: "可透過改變電阻線長度來調校電流大小的元件", enClue: "variable resistor used to adjust current in a circuit" },
    { subject: "sci2", unit: "sci_u8", zh: "串聯電路", en: "series", zhClue: "所有元件接成單一迴路、只有一條電流路徑的電路", enClue: "circuit with only one path for current (___ circuit)" },
    { subject: "sci2", unit: "sci_u8", zh: "並聯電路", en: "parallel", zhClue: "電流分成多條分支、其中一燈燒毀其餘仍會亮的電路", enClue: "circuit with multiple branches for current (___ circuit)" },
    { subject: "sci2", unit: "sci_u8", zh: "短路", en: "shortcircuit", zhClue: "電流繞過用電器走極低電阻路徑導致急劇發熱的危險", enClue: "low-resistance bypass causing dangerous huge current (no space)" },
    { subject: "sci2", unit: "sci_u8", zh: "保險絲", en: "fuse", zhClue: "電流過大時內裡細金屬絲會熔斷以切斷電路的裝置", enClue: "safety device with thin wire that melts on overload" },
    { subject: "sci2", unit: "sci_u8", zh: "斷路器", en: "breaker", zhClue: "電流過大時自動跳掣切斷電源、且可重設再用的開關", enClue: "resettable safety switch that trips on overload (circuit ___)" },
    { subject: "sci2", unit: "sci_u8", zh: "地線", en: "earthwire", zhClue: "黃綠間條電線，漏電時把電流安全引入大地防觸電", enClue: "yellow-green safety wire directing leakage to ground (no space)" },
  ];

  // Pool of common distractor characters per subject for C2 Chinese Tile-Building
  const DISTRACTOR_CHARS = {
    bio: "細胞膜壁核質葉綠線粒體液泡光合作呼吸排泄營養生殖感應體內平衡假說變量對照擴散滲透主動轉運吞噬磷脂酶催化活性受質基抑制變性澱粉葡萄蛋白胺脂維素纖維消化吸收同化蠕膽汁絨毛乳糜管",
    sci1: "觀察假說變量公平測試通風櫥火三角本生燈量筒燒杯漏斗滴管彎液面熔化凝固沸騰蒸發凝結過濾蒸餾溶質劑度沉澱濾脊椎哺乳兩棲爬行生境分類檢索多樣瀕危物種",
    sci2: "氮氧二氧化碳石灰氯化鈷葉綠脫澱粉鹼食物鏈生產氣孔囊焦油尼古丁温室效應導體絕緣電流安培電壓伏特阻變器串並聯短路保險絲斷地活中線",
  };

  window.QUIZ_UNITS = UNITS;
  window.QUIZ_BANK = BANK;
  window.QUIZ_DISTRACTORS = DISTRACTOR_CHARS;
})();
