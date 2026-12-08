# 重生之我在聯合國被壓榨 — V4.0 運鏡與品質改善版

本版以 V3.0 為基礎，完成第四階段「運鏡、光影、特效及測試」。保留 Flask JSON API、既有遊戲規則、玩家設定、事件／卡牌流程、事件紀錄、Session 隔離及程序化 3D 棋盤／角色模型；沿用 V3.0 骰子、角色移動、事件／卡牌及結算演出，新增開場全景、玩家正面／側面切鏡、移動跟隨、格位聚焦、結算鏡頭、色調映射及陰影品質調整。

## 需求
- Python 3.10 以上（建議 3.11 或 3.12）
- Windows 10/11 或 macOS/Linux
- Chrome 瀏覽器

## 本機啟動（Windows）
1. 解壓縮專案資料夾。
2. 開啟 PowerShell 或命令提示字元，切換到解壓縮後的 `UN_SDGs_V4.0` 資料夾。
3. 建立虛擬環境並安裝套件：

```powershell
py -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

4. 啟動 Flask：

```powershell
py app.py
```

5. 使用 Chrome 開啟 `http://127.0.0.1:5000`。

## macOS / Linux

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

## Render 部署
- 將整個專案推送至 GitHub。
- Render 建立 **Web Service**，連結該儲存庫。
- Build Command：`pip install -r requirements.txt`
- Start Command：`gunicorn app:app`
- Runtime 選擇 Python。

目前每個瀏覽器會以獨立的遊戲 Session 儲存一局遊戲，避免不同瀏覽器使用者的玩家名單、事件紀錄與操作互相混在一起。同一瀏覽器的分頁會共用同一個 Session；不同裝置／不同瀏覽器會各自建立獨立遊戲。狀態仍暫存在 Flask 程序記憶體中，Render 若使用多個 worker、重啟或多個實例，遊戲狀態不會共享或持久保存；若要讓同一局遊戲跨裝置同步，後續需加入房間代碼與 Redis／資料庫。

## 遊玩方式
1. 選擇 2 或 3 位玩家，輸入名稱、不同角色及猜拳後的先後順序。
2. 確認後遊戲開始並倒數 30 分鐘。
3. 當前玩家按「擲骰子並執行回合」。
4. 踩到 SDGs 事件格會顯示事件；踩到機會卡／命運卡格會顯示 12 張卡背供玩家選擇。
5. 事件紀錄會分開標示「擲骰紀錄」、「格子事件」及「卡牌結果」，並標出觸發玩家；最新紀錄顯示於最上方。
6. 玩家狀態卡與棋盤棋子會顯示角色圖示及玩家名稱，棋子上方會顯示玩家名稱。
7. 按「繼續遊戲」後輪到下一位玩家。
8. 首位到達或超過 35 格者獲勝；時間到則位置最遠者獲勝。

## 執行測試

安裝 requirements 後，在專案根目錄執行：

```bash
python -m pytest -q
```

V4.0 交付前測試：`python -m pytest -q` 為 **15 passed**；`node --check static/game.js`、`node --check static/scene3d.js`、Python HTMLParser 及 `compileall` 均通過。Flask HTTP 與 Chrome/WebGL 實機測試未能於本次執行環境完成，詳見 `PROGRESS.md`。

## V4.0 運鏡、光影與品質改善
- 遊戲建立後先以第三人稱全景展示整張棋盤。
- 擲骰前切至目前玩家正面鏡頭；骰子演出後切至側面鏡頭，角色移動時鏡頭平滑跟隨。
- 玩家抵達格位時顯示 3D 發光格位標記；SDGs 事件可切換至角色近景，確認事件後清除標記。
- 抽卡效果移動沿用側面跟隨；移動完成後返回全景。遊戲結束時切換至高角度結算視角。
- 調整 Three.js ACES 色調映射、曝光、日光方向光、環境補光、PCF 柔和陰影及陰影相機範圍；降低像素比上限以兼顧效能。
- 加強 3D 容器的天空／草地色彩層次與 UI 卡片陰影；支援 `prefers-reduced-motion`。

## V2.0 3D 場景
- 3D 棋盤依 1～34 蛇行格位排列，包含起點 0、終點 35、SDGs 格及機會／命運卡格。
- 場景包含草地底座、樹木／植栽、聯合國風格辦公建築及地球裝飾。
- 研究員、工程師、場勘以 Three.js 基本幾何程序化組合，依角色呈現不同服裝配色及識別道具；角色頭上顯示玩家名稱與角色名稱。
- 3D 場景採固定視角、靜態待機；遊戲狀態更新時，角色位置同步更新。
- 原有文字版格位索引保留於「展開文字版格位索引」，作為輔助查閱。


## V3.0 動畫及互動演出
- 3D 骰子會旋轉投擲，並以 API 回傳的點數停在對應骰面方向；操作期間鎖定擲骰按鈕。
- 3D 角色會依骰子點數沿格位逐格小跑，SDGs 事件效果及卡牌效果再以獨立移動段落呈現；待機時保持靜止。
- SDGs 事件彈窗放大呈現事件名稱與位置變化，至少 3 秒後才可按「繼續遊戲」。
- 機會卡／命運卡以 6×2 卡背呈現，玩家點選其中一張後，顯示放大的卡牌結果及光圈效果，至少 3 秒後才可繼續。
- 抽到「過度浪費食物被外星人抓走」時，3D 老闆大腳從側邊踢入，玩家角色回到起點。
- 結算畫面增加頒獎台、老闆入場／噴鈔意象及鈔票雨；保留重新開始與結束遊戲按鈕。
- V3.0 當時尚未實作 V4.0 運鏡；目前已由下方 V4.0 章節補上。

## 專案檔案
- `app.py`：Flask 應用、遊戲規則、JSON API。
- `templates/index.html`：遊戲頁面。
- `static/style.css`：視覺樣式與響應式版面。
- `static/game.js`：玩家操作、文字格位索引、抽卡、瀏覽器 Session 識別、動畫流程編排及 3D 角色位置同步。
- `static/scene3d.js`：Three.js 程序化 3D 棋盤、環境佈景、三種角色模型、骰子投擲、角色移動及老闆踢人動畫。
- `static/board-reference.png`：本次提供的彩色遊戲地圖參考圖。
- `original_main.py`：由使用者提供的 7z 專案保留的原始 Python 程式，未覆寫。
- `tests/test_game.py`：API 與規則測試。
- `PROGRESS.md`：階段進度、測試與待辦。

## API
- `GET /api/state`：取得目前狀態。
- `POST /api/setup`：建立玩家與猜拳順序，JSON `{ "players": [{"name":"A","character":"研究員"}, ...], "order": [0,1] }`。`order` 是依先後順序排列的原玩家索引。
- `POST /api/start`：開始計時。
- `POST /api/roll`：目前玩家擲骰並處理落點。
- `POST /api/draw`：抽卡格選擇卡背，JSON `{ "index": 0 }`。
- `POST /api/continue`：確認事件並切換回合。
- `POST /api/reset`：重置遊戲。

## 範圍聲明
V4.0 的鏡頭以程式化平滑插值控制，並非電影級攝影機軌道；畫面特效以 Three.js 基礎材質／燈光與 CSS 完成，未引入付費 API。V3.0 已加入以程序化幾何體控制的角色肢體擺動、逐格移動、骰子旋轉、事件／卡牌揭曉、老闆踢人及結算視覺演出。V4.0 已加入鏡頭運動與畫面品質調整。角色仍非完整骨架動畫，骰子沒有角色手部抓取動作；卡牌 6×2 及結果放大由 HTML/CSS 完成。3D 場景使用 Three.js CDN，首次載入需網路連線。V4.0 已加入第三人稱鏡頭切換／跟隨及畫面品質調校；Chrome/WebGL 實機驗收仍待使用者環境執行。
