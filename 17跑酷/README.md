# NEON RONIN — 橫向捲軸動作遊戲

使用純 HTML、SVG、原生 JavaScript 與 Web Audio API 製作的橫向捲軸動作遊戲，無需安裝任何相依套件，直接以瀏覽器開啟 `index.html` 即可遊玩。

## 關卡一覽

- **STAGE 1 — 霓虹都市**（賽博夜城 ｜ BOSS：守衛者 MK-II）
- **STAGE 2 — 熔岩要塞**（赤焰火山 ｜ BOSS：赤焰飛龍 Ω）
- **STAGE 3 — 極光凍原**（極光冰域 ｜ BOSS：極光晶核 Σ）

## 操作方式

- `←` / `→`：移動（選單畫面可切換關卡）
- `SPACE`：跳躍／二段跳
- `Z` / `J`：攻擊
- `SHIFT`：衝刺（無敵幀）
- `P`：暫停／繼續
- `M`：暫停時返回選單
- `1` / `2` / `3` / `ENTER`：選擇關卡與開始遊戲

## 檔案結構

- `index.html`：遊戲頁面、SVG 場景圖層、HUD 與選單介面
- `game.js`：遊戲主迴圈、關卡資料、敵人與 BOSS 行為、Web Audio API 音效
- `README.md`：專案說明文件
