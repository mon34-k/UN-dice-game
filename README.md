# 重生之我在聯合國被壓榨 — Web V1.0

這是依照提供的期中報告 PDF 與 `main.py` 規則內容製作的可遊玩 Flask 網頁版。V1.0 重點是規則、回合與 JSON API；尚未進入 3D、角色／骰子動畫、特殊運鏡階段。

## Windows 本機啟動

1. 安裝 Python 3.10 或更新版本。
2. 在專案資料夾開啟 PowerShell／命令提示字元：

```powershell
python -m venv .venv
.venv\Scripts\activate
python -m pip install -r requirements.txt
python app.py
```

3. Chrome 開啟 <http://127.0.0.1:5000>。

## Render 部署

- 建立 Render Web Service，連結此專案 Git repository。
- Build Command：`pip install -r requirements.txt`
- Start Command：`gunicorn app:app`
- Python runtime 使用 Render 支援的 Python 3 版本。

## 操作

1. 選擇 2 或 3 位玩家，輸入名稱並分配不重複角色。
2. 依現實猜拳結果順序排列玩家輸入順序。
3. 確認玩家設定、開始遊戲，再依畫面提示輪流擲骰。
4. 30 分鐘倒數；玩家走到機會／命運卡格會抽牌。遊戲結束時顯示勝者／最遠位置。

## API

- `GET /api/state`：目前遊戲狀態
- `POST /api/setup`：`{"players":[{"name":"玩家A","character":"永續環保大使"}, ...]}`
- `POST /api/start`：開始倒數
- `POST /api/roll`：執行當前玩家擲骰、移動、落格事件與回合輪替
- `POST /api/reset`：重設遊戲

API 回傳 JSON。遊戲狀態目前存在 Flask 程序記憶體，適合本機單局／單一 Render instance 示範；重新部署或重啟會清除遊戲。多人跨瀏覽器即時同步、資料庫與房間機制不在 V1.0 範圍。

## 來源與待確認

- 角色名稱採原始程式：永續環保大使、聯合國實習生、地球守護者；使用者提供的研究員／工程師／場勘服裝描述用作角色 UI 的辨識描述。
- 卡牌與 SDGs 事件沿用來源 `main.py`。後續補交的正式地圖圖片已整合至 `static/assets/board.png`；V1.0 使用原圖展示並在格子位置疊加玩家棋子。棋子疊加座標為依圖面人工估算，若需像素級準確可於後續校正。
- 原始資料沒有定義各格的正式 SDG 編號／圖示、地圖座標與卡牌美術；待確認後可在後續階段補入。

## 試玩回饋修正（V1.0 更新）

- 事件紀錄現在會同時列出擲骰移動、踩到的 SDGs 事件／抽到的卡片、事件／卡片效果及最後位置。
- 不同瀏覽器 session 使用各自獨立的遊戲狀態與事件紀錄；同一瀏覽器 session 的分頁共用同一局。若多位玩家要一起玩同一局，請在同一瀏覽器／裝置輪流操作。
- 棋盤棋子會顯示角色圖示，並在圖示上方標示玩家名稱；玩家狀態區也顯示角色圖示、角色名稱及位置。

注意：目前遊戲狀態仍儲存在 Flask 程序記憶體，伺服器重啟會清除；跨裝置加入同一房間、跨 worker／instance 同步及資料庫持久化尚未實作。部署前請設定環境變數 `SECRET_KEY` 為隨機長字串。
