# 《消失的第七天：沙漠中的失落文明》美術素材文字說明與 AI Agent 引用指南

本文件為 `assets/` 目錄下全部 **84 張正式 PNG 美術素材**（由 PixelLab AI MCP 生成）的完整文字索引與視覺說明書。  
**AI Agent 專用設計目標**：讓任何後續接手開發、除錯或擴充的 AI Agent 只需閱讀本文件或 [assets_manifest.json](file:///i:/goo_project/15%E6%B6%88%E5%A4%B1%E7%9A%84%E7%AC%AC%E4%B8%83%E5%A4%A9/assets/assets_manifest.json)，無需把 PNG 圖片載入上下文，即可精準了解每張圖片的構圖內容、主色調、尺寸、去背狀態、`AssetLoader` 鍵名與程式碼引用點。

---

## 一、AI Agent 快速引用指南

### 1.1 `AssetLoader` 鍵名規則（定義於 `src/core/Game.js`）
所有圖片在啟動時透過 `Game._preloadAssets()` 預載入 `AssetLoader`，後續請直接以鍵名向 `assetLoader.get(key)` 取得：
- **場景背景**：`bg_<sceneId>`（例：`bg_desert_entrance`）
- **人物立繪與表情**：`char_<charId>_<emotion>`（例：`char_hassan_happy`，支援 `idle`, `talking`, `surprised`, `angry`, `sad`, `happy`）
- **背包道具**：`item_<itemId>`（例：`item_repaired_compass`）
- **場景互動物件**：`obj_<objectId>`（例：`obj_ancient_stele`）
- **UI 面板**：`ui_parchment`、`ui_slot`

### 1.2 畫布與渲染規格
- **邏輯畫布尺寸**：`1600 × 900`（16:9），背景圖原生為 `688 × 384`，由 `SceneBase.render()` 滿版縮放繪製於畫布。
- **人物立繪尺寸**：原生 `128 × 192`（透明背景），於場景中按 `CHARACTERS[id].hotspot` 尺寸繪製並套用呼吸動畫；於 `DialogueUI` 對話框兩側顯示原比例立繪。
- **道具與場景物件尺寸**：原生 `64 × 64`（透明背景），背包欄顯示 `44 × 44`，場景內置中繪製於 `hotspot` 範圍的 72% 寬高並附 Hover／修復發光陰影。
- **環境與動態遮罩**：場景隨 `currentDay`（Day 1–7）在 `SceneBase.render()` 套用 `DAILY_EVENTS[day].tint` 色調濾鏡與對應 Canvas 2D 粒子動畫。

---

## 二、統一美術風格規範（Stylized Cartoon 2D）

- **核心畫風**：風格化卡通 2D（Stylized Cartoon 2D），參考高品質 2D 卡通冒險解謎遊戲。
- **共同視覺特徵**：深色手繪外輪廓線（clean hand-drawn dark outlines）、誇張不規則建築與人物頭身比例、鮮明飽和的色彩對比、柔和手繪陰影與質感，完全不含嵌入文字與浮水印。
- **風格基準鎖定**：
  - 場景基準圖：`assets/backgrounds/lost_city.png`（其餘 9 張背景皆複製其 `outline`, `detail`, `shading` 並切換各自場景主色調）。
  - 角色基準圖：`assets/characters/alex/idle.png`（其餘 3 名角色複製其輪廓、細節與陰影比例，表情圖以 `use_color_palette_correction=true` 維持原角色配色鎖定）。

---

## 三、場景背景清單（10 張，688×384，滿版不透明背景）

> 註：雖然 PNG 檔頭格式為 RGBA，但 10 張背景皆為 `no_background: false` 的全畫幅不透明場景圖，無需做去背裁切。

| # | `AssetLoader` Key | 檔案路徑 | 對應場景名稱 | 主色調 Hex | 畫面視覺構成與物件留白位置 | 程式碼引用 |
|---|---|---|---|---|---|---|
| 1 | `bg_desert_entrance` | `assets/backgrounds/desert_entrance.png` | 沙漠入口 — 被遺忘的旅人 | `#E8A838`, `#D96B27`, `#A63A1E` | 金黃與赭紅色廣闊沙漠；左側半埋沙中的傾斜木製商隊馬車與廢棄駱駝貨包，中右側為立於沙丘上的古老沙岩碑石與乾枯石井，遠方地平線浮現失落古城剪影；天空留白帶風沙氛圍。 | `src/data/scenes.js`, `src/data/storyEvents.js` (INTRO #1) |
| 2 | `bg_lost_city` | `assets/backgrounds/lost_city.png` | 失落的沙漠城市 | `#D4B483`, `#C18C5D`, `#2A9D8F` | 風格基準圖；不規則斜傾的沙岩古代建築與拱門街道，左側為掛著彩條布幔的露天市集攤位，中央廣場有大型乾涸石噴泉，右上方矗立巨型守護者雕像與青綠色裝飾釉磚。 | `src/data/scenes.js`, `src/data/storyEvents.js` (INTRO #2) |
| 3 | `bg_seven_day_inn` | `assets/backgrounds/seven_day_inn.png` | 七日旅館 | `#C89B62`, `#8D5B34`, `#E9C46A` | 溫暖琥珀燈光照亮的古老沙岩旅館大廳；左側是弧形木質前台櫃檯，後方延伸出一條帶有七扇微歪編號木門的走廊與餐廳隔間，中央牆面留有懸掛老式大掛鐘的位置。 | `src/data/scenes.js` |
| 4 | `bg_oasis` | `assets/backgrounds/oasis.png` | 沙漠綠洲 | `#2A9D8F`, `#38B6A8`, `#4EA8DE` | 翠綠與湖水藍主調；中央與前景為清澈的藍綠色地下水泉池，岸邊搖曳著誇張比例的卡通棕櫚樹與發光奇異植物，中右側跨越古代石拱橋，兩側有木製水車與石製水閘空間。 | `src/data/scenes.js` |
| 5 | `bg_underground_market` | `assets/backgrounds/underground_market.png` | 被埋藏的地下市場 | `#1D2D50`, `#4A2C6D`, `#F4A261` | 深藍與暗紫色地下穹頂大廳，兩側燃燒著暖金色火炬；石拱廊下搭著彩色布幔的地下攤位，前景有地下水渠與古代祭壇石台，整體光影對比強烈。 | `src/data/scenes.js` |
| 6 | `bg_pyramid` | `assets/backgrounds/pyramid.png` | 沙漠金字塔 | `#D4A373`, `#9B2226`, `#E9C46A` | 沙金與暗紅主調的金字塔內部大廳；左右排開刻有象形壁畫的粗壯斜切石柱走廊，後方有四座空置的動物雕像基座，中央擺放金色太陽盤祭壇並有上方投射下的暖金光柱。 | `src/data/scenes.js` |
| 7 | `bg_ancient_library` | `assets/backgrounds/ancient_library.png` | 失落的地下圖書館 | `#1B264F`, `#5A3D8A`, `#4CC9F0` | 深靛藍與紫色穹頂地下藏書室；左側聳立高大微歪的古代旋轉書架，右側石壁閃耀青藍色發光古代符文文字牆，中央設有秘密檔案長桌，空中飄浮金色微光塵埃。 | `src/data/scenes.js` |
| 8 | `bg_observatory` | `assets/backgrounds/observatory.png` | 沙漠中的失落天文台 | `#0F172A`, `#38BDF8`, `#D97706` | 深午夜藍星空穹頂下的露天觀星平台；右側架設指向星空的巨型古銅天文望遠鏡，中左側擺放旋轉青銅渾天儀／天文儀與石製星盤平台，繁星與青色星軌點綴天際。 | `src/data/scenes.js` |
| 9 | `bg_time_temple` | `assets/backgrounds/time_temple.png` | 時間核心神殿 | `#312E81`, `#06B6D4`, `#F59E0B` | 藍紫、青色與耀金色交織的神殿空間；背景與兩側懸浮著巨型咬合青銅齒輪與懸空石階、旋轉石橋，中央控制祭壇上方漂浮紫色與青色交錯的時空裂縫電弧。 | `src/data/scenes.js`, `src/data/storyEvents.js` (INTRO #3) |
| 10 | `bg_final_day` | `assets/backgrounds/final_day.png` | 第七天 — 消失的真相 | `#F59E0B`, `#FDE68A`, `#06B6D4` | 璀璨金色天空下的完整繁榮古代城市全景；建築群完好無缺且閃耀金光，逆重力漂浮的金色沙粒與裂縫環繞天際，高空懸浮巨大發光的金色七日時間沙漏。 | `src/data/scenes.js`, `src/data/storyEvents.js` (INTRO #4, #5) |

---

## 四、主要人物立繪與表情清單（4 人 × 6 表情 = 24 張，128×192，透明去背）

> 所有人物皆為透明背景（`alpha: true`）、3/4 正面站姿、深色卡通輪廓線。於 `DialogueUI` 中左側固定顯示 `alex/idle.png`，右側動態切換 `assets/characters/<charId>/<emotion>.png`。

### 4.1 亞歷克斯（`alex`）— 年輕考古學家（主角）
- **固定外觀特徵**：風格基準人物。略大頭部比例、誇張圓大鼻子、微亂棕色短髮、卡其色沙漠探險背心與襯衫、工具腰帶、探險背包與棕色長靴。
- **使用位置**：對話框左側主角立繪（`DialogueUI.js`）、探險日誌人物檔案（`JournalUI.js`）。

| Key | 檔案路徑 | 表情與姿態說明 |
|---|---|---|
| `char_alex_idle` | `assets/characters/alex/idle.png` | 自然站立 3/4 正面像，眼神好奇警覺，雙手垂於腰包旁。 |
| `char_alex_talking` | `assets/characters/alex/talking.png` | 嘴巴張開正在說話，單手微微抬起配合交談手勢。 |
| `char_alex_surprised` | `assets/characters/alex/surprised.png` | 雙眼睜大、眉毛高挑、嘴巴呈驚訝 O 型。 |
| `char_alex_angry` | `assets/characters/alex/angry.png` | 眉頭緊皺下壓、堅定皺眉抿嘴，神情嚴肅抗議。 |
| `char_alex_sad` | `assets/characters/alex/sad.png` | 眼瞼下垂、神色憂慮沮喪、嘴角向下撇。 |
| `char_alex_happy` | `assets/characters/alex/happy.png` | 眼睛亮起、露齒燦爛微笑，充滿自信與喜悅。 |

### 4.2 哈桑（`hassan`）— 神秘古代商人
- **固定外觀特徵**：誇張大鼻子、寬大條紋彩色頭巾、戲劇性向上捲曲的濃密鬍鬚、多層次繽紛商人長袍與腰巾。
- **場內現身條件**：`lost_city`（除第 5 天外）與 `underground_market`（第 2 天起），熱區 `{ x: 430, y: 370, w: 130, h: 240 }`。

| Key | 檔案路徑 | 表情與姿態說明 |
|---|---|---|
| `char_hassan_idle` | `assets/characters/hassan/idle.png` | 雙手微張抱胸或立於袍前，露出神祕友善商人站姿。 |
| `char_hassan_talking` | `assets/characters/hassan/talking.png` | 開口侃侃而談並做出歡迎招攬手勢。 |
| `char_hassan_surprised` | `assets/characters/hassan/surprised.png` | 瞪大雙眼、鬍鬚微微豎起、張口驚訝神情（常用於記得跨循環交易時）。 |
| `char_hassan_angry` | `assets/characters/hassan/angry.png` | 雙眉緊鎖、嘴角下撇的不滿或慍怒表情。 |
| `char_hassan_sad` | `assets/characters/hassan/sad.png` | 低眉垂眼、對遺忘昨日感到無奈與惆悵。 |
| `char_hassan_happy` | `assets/characters/hassan/happy.png` | 滿面笑容、眼睛笑成彎月，熱情招呼客人。 |

### 4.3 米拉（`mira`）— 地下圖書館管理員
- **固定外觀特徵**：鼻樑架著超大圓框眼鏡、身穿深藍色鑲金邊學者長袍、手中抱持一卷散發微光的古代羊皮卷軸。
- **場內現身條件**：常駐於 `ancient_library`（熱區 `{ x: 850, y: 360, w: 130, h: 240 }`）。

| Key | 檔案路徑 | 表情與姿態說明 |
|---|---|---|
| `char_mira_idle` | `assets/characters/mira/idle.png` | 端莊站姿，圓眼鏡後眼神沉靜睿智，抱著古代卷軸。 |
| `char_mira_talking` | `assets/characters/mira/talking.png` | 微微舉起手邊卷軸開口解說歷史線索。 |
| `char_mira_surprised` | `assets/characters/mira/surprised.png` | 圓框眼鏡後雙眸睜圓、微張口露出吃驚神情。 |
| `char_mira_angry` | `assets/characters/mira/angry.png` | 鏡片後眉頭緊蹙、神情嚴厲警告勿隨意破壞藏書。 |
| `char_mira_sad` | `assets/characters/mira/sad.png` | 垂眸輕蹙眉宇，回憶起多次循環離別時的感傷神色。 |
| `char_mira_happy` | `assets/characters/mira/happy.png` | 露出溫柔欣慰的微笑，對玩家找回記憶感到開心。 |

### 4.4 阿蒙（`amon`）— 失落文明的最後領袖
- **固定外觀特徵**：佩戴巨大華麗金色王室頭飾、誇張深邃且帶有威嚴的雙眼、青綠色與黃金紋飾古代帝王長袍。
- **場內現身條件**：第 2 天於 `seven_day_inn` 以半透明殘影現身（`globalAlpha = 0.62`）；於 `final_day` 正式現身（熱區 `{ x: 1030, y: 350, w: 150, h: 260 }`）。

| Key | 檔案路徑 | 表情與姿態說明 |
|---|---|---|
| `char_amon_idle` | `assets/characters/amon/idle.png` | 莊嚴帝王站姿，雙手自然垂放或扶杖，凝視前方。 |
| `char_amon_talking` | `assets/characters/amon/talking.png` | 抬手示意、莊重開口述說時間循環緣由。 |
| `char_amon_surprised` | `assets/characters/amon/surprised.png` | 雙目圓睜、難以置信地看著集齊記憶水晶的玩家。 |
| `char_amon_angry` | `assets/characters/amon/angry.png` | 眉宇深鎖威壓全開，神情嚴峻冷冽。 |
| `char_amon_sad` | `assets/characters/amon/sad.png` | 垂眼嘆息、流露身負千年愧疚與疲憊的哀傷。 |
| `char_amon_happy` | `assets/characters/amon/happy.png` | 露出釋懷而莊嚴的微笑，迎接第八天黎明的到來。 |

---

## 五、背包道具圖示清單（32 件，64×64，透明去背）

> 全部存於 `assets/objects/inventory/`，由 `src/data/items.js` 定義，顯示於底部背包欄、道具詳情彈窗與獲得道具飛行動畫。

| `itemId` / Key | 檔案路徑 | 中文名稱 | 視覺外觀文字描述 | 屬性與取得／用途說明 |
|---|---|---|---|---|
| `broken_compass` (`item_broken_compass`) | `assets/objects/inventory/broken_compass.png` | 破損的指南針 | 圓形舊黃銅指南針外殼，表面玻璃有裂痕，盤內缺少指針與軸心。 | 任務道具｜消耗品。取自 `caravan_luggage`，組合 `repaired_compass` 材料之一。 |
| `magnetic_needle` (`item_magnetic_needle`) | `assets/objects/inventory/magnetic_needle.png` | 藍光磁針 | 細長菱形磁石指針，尖端散發冰藍色魔法微光。 | 任務道具｜消耗品。取自 `caravan_luggage`，組合 `repaired_compass` 材料之一。 |
| `brass_pivot` (`item_brass_pivot`) | `assets/objects/inventory/brass_pivot.png` | 黃銅中心軸 | 精緻小巧的金色黃銅齒軸與軸心針釘。 | 任務道具｜消耗品。取自 `buried_wagon`，組合 `repaired_compass` 材料之一。 |
| `repaired_compass` (`item_repaired_compass`) | `assets/objects/inventory/repaired_compass.png` | 修復的古代指南針 | 完整閃亮的金色羅盤，玻璃完好，內部藍金指針發光指向前方。 | 任務道具｜跨循環保留。組合上述 3 零件所得；用於 `ancient_stele` 解鎖 `p2_stele_direction`。 |
| `caravan_rope` (`item_caravan_rope`) | `assets/objects/inventory/caravan_rope.png` | 商隊麻繩與鐵鉤 | 盤捲紮實的棕色麻繩，繩端繫著彎曲深鐵抓鉤。 | 任務道具。取自 `buried_wagon`；用於 `dry_well` 打撈 `fountain_gear`。 |
| `ancient_coin` (`item_ancient_coin`) | `assets/objects/inventory/ancient_coin.png` | 古代太陽金幣 | 厚實圓形古代金幣，表面浮雕七道光芒太陽圖騰。 | 跨循環保留。取自 `broken_pots`；可向哈桑交換第二日記憶。 |
| `fountain_gear` (`item_fountain_gear`) | `assets/objects/inventory/fountain_gear.png` | 噴泉青銅齒輪 | 帶青銅綠鏽與刻紋的機械齒輪盤。 | 任務道具｜跨循環保留｜消耗品。完成 `p3_well_salvage` 獲得；用於 `plaza_fountain`。 |
| `inn_master_key` (`item_inn_master_key`) | `assets/objects/inventory/inn_master_key.png` | 七日旅館萬能鑰匙 | 復古雕花黃銅大鑰匙，鑰匙柄刻有羅馬數字裝飾。 | 任務道具｜跨循環保留。完成 `p4_market_code` 獲得；用於打開 `wall_clock`（`p8_wall_clock`）。 |
| `sluice_wrench` (`item_sluice_wrench`) | `assets/objects/inventory/sluice_wrench.png` | 石製水閘扳手 | 沉重厚實的青銅雙頭工業扳手。 | 任務道具｜跨循環保留。完成 `p5_fountain_repair` 獲得；用於 `sluice_gate`（`p12_sluice_gate`）。 |
| `city_emblem` (`item_city_emblem`) | `assets/objects/inventory/city_emblem.png` | 失落城市徽章 | 鑲嵌青綠寶石與黃金邊框的圓形太陽徽章獎牌。 | 任務道具｜跨循環保留。完成 `p6_stone_calendar` 獲得。 |
| `room4_key` (`item_room4_key`) | `assets/objects/inventory/room4_key.png` | 四號房黃銅鑰匙 | 帶有吊牌的經典黃銅客房門鑰匙。 | 任務道具｜跨循環保留。完成 `p7_inn_register` 獲得；用於 `basement_secret_wall`（`p9_hidden_passage`）。 |
| `market_token` (`item_market_token`) | `assets/objects/inventory/market_token.png` | 地下市場通行代幣 | 深紫色石雕方圓形代幣，中央刻有天秤凹紋。 | 任務道具｜跨循環保留。完成 `p9_hidden_passage` 獲得。 |
| `ancient_lamp` (`item_ancient_lamp`) | `assets/objects/inventory/ancient_lamp.png` | 幽藍古代油燈 | 阿拉丁神燈造型的華麗黃銅提燈，燈嘴燃燒幽藍色冷火焰。 | 任務道具｜跨循環保留。完成 `p8_wall_clock` 獲得；搭配 `torn_map` 解鎖 `p20_star_map_coords`。 |
| `glowing_seeds` (`item_glowing_seeds`) | `assets/objects/inventory/glowing_seeds.png` | 發光綠洲種子 | 敞開小布袋，露出幾顆散發螢光青綠色的植物種子。 | 任務道具｜消耗品。完成 `p10_irrigation_pipes` 獲得；用於 `p11_glowing_seeds`。 |
| `aqua_crystal` (`item_aqua_crystal`) | `assets/objects/inventory/aqua_crystal.png` | 水光結晶 | 淚滴造型透明水藍晶體，內部泛著流動水波光澤。 | 任務道具｜跨循環保留｜消耗品。完成 `p11_glowing_seeds` 獲得；與 `star_crystal` 合成 `memory_crystal_4`。 |
| `sun_lens` (`item_sun_lens`) | `assets/objects/inventory/sun_lens.png` | 太陽聚光透鏡 | 金色雕花圓框嵌著晶瑩琥珀金凸透鏡。 | 任務道具｜跨循環保留。完成 `p12_sluice_gate` 獲得；用於 `sun_disc_altar`（`p16_sun_disc_light`）。 |
| `time_crystal_shard` (`item_time_crystal_shard`) | `assets/objects/inventory/time_crystal_shard.png` | 時間水晶碎片 | 尖銳多面體的發光紫色水晶碎塊，邊緣帶電紫高光。 | 任務道具｜跨循環保留｜消耗品。完成 `p13_ancient_scale` 獲得；與 `ancient_time_key` 合成 `time_core_key`。 |
| `scarab_key` (`item_scarab_key`) | `assets/objects/inventory/scarab_key.png` | 聖甲蟲金鑰 | 黃金打造且背甲鑲藍寶石的古埃及聖甲蟲造型鑰匙。 | 任務道具｜跨循環保留。完成 `p16_sun_disc_light` 獲得；用於 `animal_statues`（`p18_animal_statues`）。 |
| `library_seal` (`item_library_seal`) | `assets/objects/inventory/library_seal.png` | 圖書館青銅印章 | 青綠色玉石印面搭配青銅握柄的古代印章。 | 任務道具｜跨循環保留。完成 `p15_golden_statues` 獲得。 |
| `astrolabe_needle` (`item_astrolabe_needle`) | `assets/objects/inventory/astrolabe_needle.png` | 星盤黃銅指針 | 雙端尖銳並刻有刻度與孔洞的華麗黃銅觀星指針。 | 任務道具｜跨循環保留。完成 `p19_seven_diaries` 獲得；用於 `p22_seven_star_crystals`。 |
| `ancient_time_key` (`item_ancient_time_key`) | `assets/objects/inventory/ancient_time_key.png` | 古代時間鑰匙 | 鑰匙頭為微型青銅沙漏造型的古代神殿鑰匙。 | 任務道具｜跨循環保留｜消耗品。完成 `p21_history_scrolls` 獲得；與 `time_crystal_shard` 合成 `time_core_key`。 |
| `time_core_key` (`item_time_core_key`) | `assets/objects/inventory/time_core_key.png` | 時間核心鑰匙 | 藍金能量光環包覆的完全體神聖鑰匙。 | 任務道具｜跨循環保留。合成所得；用於 `seven_day_ring`（`p25_seven_day_ring`）。 |
| `star_crystal` (`item_star_crystal`) | `assets/objects/inventory/star_crystal.png` | 第七星辰水晶 | 七角星形的亮青色魔法結晶，中心閃耀星芒。 | 任務道具｜跨循環保留｜消耗品。完成 `p22_seven_star_crystals` 獲得；與 `aqua_crystal` 合成 `memory_crystal_4`。 |
| `memory_crystal_1` (`item_memory_crystal_1`) | `assets/objects/inventory/memory_crystal_1.png` | 記憶水晶 I（旅人的選擇） | 散發暖琥珀橘金色光芒的多稜記憶結晶。 | 任務道具｜跨循環保留｜解鎖 `memory_1`。完成 `p2_stele_direction` 獲得。 |
| `memory_crystal_2` (`item_memory_crystal_2`) | `assets/objects/inventory/memory_crystal_2.png` | 記憶水晶 II（市集的誓言） | 散發明亮琥珀金光的雙尖記憶結晶。 | 任務道具｜跨循環保留｜解鎖 `memory_2`。完成 `p4_market_code` 獲得。 |
| `memory_crystal_3` (`item_memory_crystal_3`) | `assets/objects/inventory/memory_crystal_3.png` | 記憶水晶 III（七號房的房客） | 冰青藍色通透稜柱形記憶結晶。 | 任務道具｜跨循環保留｜解鎖 `memory_3`。完成 `p7_inn_register` 獲得。 |
| `memory_crystal_4` (`item_memory_crystal_4`) | `assets/objects/inventory/memory_crystal_4.png` | 記憶水晶 IV（逆流之泉） | 翠綠寶石色調發光記憶結晶。 | 任務道具｜跨循環保留｜解鎖 `memory_4`。合成 `aqua_crystal` + `star_crystal` 獲得。 |
| `memory_crystal_5` (`item_memory_crystal_5`) | `assets/objects/inventory/memory_crystal_5.png` | 記憶水晶 V（記憶交易） | 夢幻紫羅蘭色透亮記憶結晶。 | 任務道具｜跨循環保留｜解鎖 `memory_5`。完成 `p14_trade_cipher` 獲得。 |
| `memory_crystal_6` (`item_memory_crystal_6`) | `assets/objects/inventory/memory_crystal_6.png` | 記憶水晶 VI（時間實驗） | 深緋紅色熾熱微光記憶結晶。 | 任務道具｜跨循環保留｜解鎖 `memory_6`。完成 `p18_animal_statues` 獲得。 |
| `memory_crystal_7` (`item_memory_crystal_7`) | `assets/objects/inventory/memory_crystal_7.png` | 記憶水晶 VII（最後的承諾） | 耀眼純金且帶神聖光暈的第七核心記憶結晶。 | 任務道具｜跨循環保留｜解鎖 `memory_7`。完成 `p26_crystal_slots` 獲得。 |
| `archeologist_diary` (`item_archeologist_diary`) | `assets/objects/inventory/archeologist_diary.png` | 亞歷克斯的考古日記 | 棕色皮革精裝田野筆記本，書脊與頁角微舊並繫有書籤帶。 | 任務道具｜跨循環保留。完成 `p27_temple_gears` 獲得。 |
| `torn_map` (`item_torn_map`) | `assets/objects/inventory/torn_map.png` | 破損的星象地圖 | 邊緣撕裂殘缺的古黃色羊皮星圖卷軸。 | 任務道具｜跨循環保留。完成 `p14_trade_cipher` 獲得；搭配 `ancient_lamp` 解鎖 `p20_star_map_coords`。 |

---

## 六、場景互動物件圖示清單（16 件，64×64，透明去背）

> 全部存於 `assets/objects/interactive/`，於 `SceneBase.render()` 中依據 `OBJECTS[id].hotspot` 疊加繪製於場景背景之上（修復／解鎖後會發散青藍光暈）。

| `objectId` / Key | 檔案路徑 | 中文名稱 | 所屬場景 | 熱區座標 (`1600×900`) | 外觀視覺描述與互動關聯 |
|---|---|---|---|---|---|
| `caravan_luggage` (`obj_caravan_luggage`) | `assets/objects/interactive/caravan_chest.png` | 商隊行李箱 | `desert_entrance` | `{ x: 250, y: 580, w: 170, h: 130 }` | 舊化木製旅行箱配黃銅扣帶；內含 `broken_compass`、`magnetic_needle`。 |
| `ancient_stele` (`obj_ancient_stele`) | `assets/objects/interactive/ancient_stele.png` | 古老石碑 | `desert_entrance` | `{ x: 890, y: 360, w: 160, h: 250 }` | 刻有太陽與古代紋飾的沙岩直立石碑；對應謎題 `p2_stele_direction`。 |
| `merchant_stall` (`obj_merchant_stall`) | `assets/objects/interactive/merchant_stall.png` | 商人攤位密碼箱 | `lost_city` | `{ x: 260, y: 470, w: 210, h: 180 }` | 彩色條紋棚頂木製沙漠攤販架；對應謎題 `p4_market_code`。 |
| `stone_calendar` (`obj_stone_calendar`) | `assets/objects/interactive/stone_calendar.png` | 七日石製日曆 | `lost_city` | `{ x: 980, y: 420, w: 180, h: 170 }` | 雕刻七個區段符號的圓形古代沙岩日曆盤；對應謎題 `p6_stone_calendar`。 |
| `inn_register` (`obj_inn_register`) | `assets/objects/interactive/inn_register.png` | 旅客登記簿 | `seven_day_inn` | `{ x: 490, y: 490, w: 140, h: 110 }` | 攤開的紅色／棕色皮革大登記簿配羽毛筆；對應謎題 `p7_inn_register`。 |
| `wall_clock` (`obj_wall_clock`) | `assets/objects/interactive/wall_clock.png` | 牆上老掛鐘 | `seven_day_inn` | `{ x: 750, y: 240, w: 140, h: 250 }` | 古典木框立式老爺鐘附黃銅鐘擺；對應謎題 `p8_wall_clock`（修復後鐘擺會動態擺動）。 |
| `water_wheel` (`obj_water_wheel`) | `assets/objects/interactive/water_wheel.png` | 古代水車與水管 | `oasis` | `{ x: 260, y: 380, w: 220, h: 220 }` | 石造基座架起的木葉輪水車；對應謎題 `p10_irrigation_pipes`。 |
| `sluice_gate` (`obj_sluice_gate`) | `assets/objects/interactive/sluice_gate.png` | 石製水閘 | `oasis` | `{ x: 1120, y: 420, w: 190, h: 210 }` | 雕花沙岩水門與上方轉閥；對應謎題 `p12_sluice_gate`。 |
| `ancient_scale` (`obj_ancient_scale`) | `assets/objects/interactive/ancient_scale.png` | 古代天秤 | `underground_market` | `{ x: 300, y: 440, w: 190, h: 180 }` | 華麗黃金雙盤平衡天秤；對應謎題 `p13_ancient_scale`。 |
| `golden_altar` (`obj_golden_altar`) | `assets/objects/interactive/golden_statue.png` | 黃金雕像神秘祭壇 | `underground_market` | `{ x: 1000, y: 410, w: 220, h: 210 }` | 閃閃發光的黃金古代神祇小雕像；對應謎題 `p15_golden_statues`。 |
| `sun_disc_altar` (`obj_sun_disc_altar`) | `assets/objects/interactive/sun_disc.png` | 石製太陽盤 | `pyramid` | `{ x: 680, y: 390, w: 230, h: 210 }` | 嵌有鏡面圓盤的古代沙岩太陽祭壇；對應謎題 `p16_sun_disc_light`。 |
| `animal_statues` (`obj_animal_statues`) | `assets/objects/interactive/animal_statue.png` | 四座動物雕像 | `pyramid` | `{ x: 1030, y: 360, w: 220, h: 250 }` | 沙岩雕刻的胡狼守護神坐姿雕像；對應謎題 `p18_animal_statues`。 |
| `seven_diaries_shelf` (`obj_seven_diaries_shelf`) | `assets/objects/interactive/seven_diaries.png` | 七本古代日記書架 | `ancient_library` | `{ x: 250, y: 310, w: 220, h: 310 }` | 疊放整齊的七本古代皮革精裝日記；對應謎題 `p19_seven_diaries`。 |
| `star_astrolabe` (`obj_star_astrolabe`) | `assets/objects/interactive/star_astrolabe.png` | 七星水晶星盤 | `observatory` | `{ x: 320, y: 460, w: 230, h: 200 }` | 多環同心圓古銅天文星盤儀器；對應謎題 `p22_seven_star_crystals`。 |
| `giant_gears` (`obj_giant_gears`) | `assets/objects/interactive/giant_gear.png` | 神殿巨型齒輪組 | `time_temple` | `{ x: 1020, y: 310, w: 230, h: 260 }` | 咬合的巨大青銅機械齒輪組；對應謎題 `p27_temple_gears`。 |
| `time_core_device` (`obj_time_core_device`) | `assets/objects/interactive/time_hourglass.png` | 時間核心控制裝置 | `final_day` | `{ x: 640, y: 300, w: 310, h: 350 }` | 閃耀金青光芒的古代七日魔法沙漏核心；對應最終抉擇謎題 `p28_final_memory_core`。 |

---

## 七、UI 介面素材清單（2 張，256×256，透明去背）

| Key | 檔案路徑 | 名稱 | 尺寸 | 視覺外觀描述與程式碼引用 |
|---|---|---|---|---|
| `ui_parchment` | `assets/ui/panels/parchment_panel.png` | 古代羊皮紙面板框 | `256×256` | 暖米黃羊皮紙質感方形面板，四角綴有青銅與青綠松石雕花裝飾及深色輪廓；預載於 `Game._preloadAssets()` 備作面板風格參考或 UI 貼圖。 |
| `ui_slot` | `assets/ui/panels/inventory_slot.png` | 木質金邊背包格框 | `256×256` | 雕刻深棕木紋正方形框，搭配古金邊飾角花，中央留空供道具圖示疊加；由 `style.css` 的 `.inv-slot` 作為背景引用。 |
