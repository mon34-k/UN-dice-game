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
- 卡牌與 SDGs 事件沿用來源 `main.py`。來源提及地圖圖片 `聯合國.png`，但本次上傳未包含該圖片，因此 V1.0 以程式生成的格子棋盤呈現。
- 原始資料沒有定義各格的正式 SDG 編號／圖示、地圖座標與卡牌美術；待確認後可在後續階段補入。
