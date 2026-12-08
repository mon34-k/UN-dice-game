# 重生之我在聯合國被壓榨 — V2.0 3D 場景及角色版

本版以 V1.0.1 為基礎，完成第二階段「3D 場景及角色」。保留 Flask JSON API、既有遊戲規則、玩家設定、事件／卡牌流程、事件紀錄及 Session 隔離；新增 Three.js 程序化 3D 棋盤、靜態環境佈景與研究員／工程師／場勘角色模型。角色會依目前玩家位置更新。角色跑步、骰子投擲、抽卡演出及運鏡仍留待 V3.0／V4.0。

## 需求
- Python 3.10 以上（建議 3.11 或 3.12）
- Windows 10/11 或 macOS/Linux
- Chrome 瀏覽器

## 本機啟動（Windows）
1. 解壓縮專案資料夾。
2. 開啟 PowerShell 或命令提示字元，切換到 `UN_SDGs_V1` 資料夾。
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

## V2.0 3D 場景
- 3D 棋盤依 1～34 蛇行格位排列，包含起點 0、終點 35、SDGs 格及機會／命運卡格。
- 場景包含草地底座、樹木／植栽、聯合國風格辦公建築及地球裝飾。
- 研究員、工程師、場勘以 Three.js 基本幾何程序化組合，依角色呈現不同服裝配色及識別道具；角色頭上顯示玩家名稱與角色名稱。
- 3D 場景採固定視角、靜態待機；遊戲狀態更新時，角色位置同步更新。
- 原有文字版格位索引保留於「展開文字版格位索引」，作為輔助查閱。

## 專案檔案
- `app.py`：Flask 應用、遊戲規則、JSON API。
- `templates/index.html`：遊戲頁面。
- `static/style.css`：視覺樣式與響應式版面。
- `static/game.js`：玩家操作、文字格位索引、抽卡、瀏覽器 Session 識別及 3D 角色位置同步。
- `static/scene3d.js`：Three.js 程序化 3D 棋盤、環境佈景及三種角色模型。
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
V2.0 已新增靜態 3D 棋盤及三種程序化角色模型，但角色目前為靜態模型，不含骨架、跑步或手部動作；3D 場景使用 Three.js CDN，首次載入需可連線取得套件。老闆踢人、角色跑步、骰子抓取／投擲、抽卡 6×2 演出、頒獎台與噴鈔動畫屬 V3.0／V4.0，尚未實作。
