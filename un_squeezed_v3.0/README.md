# 重生之我在聯合國被壓榨 — V3.0

本版本以 V1.0 完整可玩的 Flask 網頁遊戲為基礎，完成第三階段「動畫及互動演出」。保留原有 Python 遊戲規則、JSON API、玩家設定、擲骰、事件／卡牌、30 分鐘計時、勝負判定、事件紀錄與 Session 遊戲隔離。

## V3.0 新增內容

- 使用 Three.js 建立 3D 場景視窗。
- 將原始正式棋盤圖片載入為 3D 棋盤平面材質，保留原始格位與美術。
- 使用程序化幾何模型建立研究員、工程師、場勘三種卡通比例角色，依角色配置不同服裝顏色、配件與裝備。
- 加入白天環境光、方向光、陰影、地面、簡化聯合國風格總部背景及樹木。
- 玩家完成設定或遊戲狀態更新時，3D 角色會依目前格數放置在棋盤上。
- 擲骰按鈕播放旋轉骰子動畫，動畫期間鎖定重複操作。
- 角色依擲骰結果在 3D 棋盤上逐格移動，並以手腳擺動呈現小跑動作。
- SDGs 事件以置中彈窗展示，約 3 秒後自動收起，也可手動繼續。
- 機會卡／命運卡格會展開 12 張可點選卡牌，選取後放大展示結果約 3 秒，再更新回合。
- 保留原有 DOM 操作面板與事件彈窗；3D 場景背景維持靜態，僅角色移動時播放小跑動作。

## 技術

- 後端：Python Flask，`app.py` 中 Flask 物件名稱為 `app`
- 前端：HTML、CSS、JavaScript、Three.js 0.160.0
- 遊戲狀態：Flask JSON API
- 3D 模型：程序化幾何建模，無付費 AI API
- Three.js 透過 jsDelivr CDN 載入，因此瀏覽器初次載入 3D 場景需要網路連線。若 CDN 無法載入，頁面仍保留原有操作介面，但 3D 畫面不會顯示。

## Windows 本機啟動

```powershell
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Chrome 開啟 <http://127.0.0.1:5000>。

## Render 部署

使用 Python Web Service，Build Command：

```bash
pip install -r requirements.txt
```

Start Command：

```bash
gunicorn app:app
```

建議設定環境變數 `SECRET_KEY` 為長且隨機的值。現有遊戲狀態仍儲存在單一 Flask 程序記憶體中；若部署多個 worker／instance 或需要重啟後保存遊戲，需另行加入 Redis／資料庫。

## 操作方式

1. 玩家在現實中猜拳決定順序。
2. 選擇 2～3 位玩家並選擇不重複角色。
3. 開始遊戲後，依序點擊「擲骰子並執行回合」。
4. 右側玩家狀態、事件紀錄與 3D 棋盤角色位置會隨 JSON API 狀態更新。
5. 落格事件／抽卡視窗按「繼續遊戲」後繼續操作。

## 專案結構

```text
un_squeezed_v1/
├── app.py
├── game_logic.py
├── game_data.py
├── requirements.txt
├── README.md
├── PROGRESS.md
├── templates/index.html
├── static/style.css
├── static/game.js
├── static/scene3d.js
├── static/assets/board.png
├── tests/test_game.py
└── source_reference/   # 原始報告、Python 程式及棋盤素材
```

## 階段界線

V3.0 完成骰子旋轉、角色小跑移動、SDGs 事件展示、12 張卡牌選取及卡牌結果展示。第三人稱鏡頭切換、老闆大腳踢回起點、完整頒獎台／噴鈔／交錢結局演出與運鏡品質改善保留至 V4.0 或後續指示，未在本版本宣稱完成。
