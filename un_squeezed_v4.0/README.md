# 重生之我在聯合國被壓榨 — V4.0

V4.0 以既有 V3.0 專案為基礎，只改善第三人稱運鏡、光影、事件特效與品質檢查；保留 Flask 後端、JSON API、原本遊戲邏輯、棋盤圖片、3D 場景、程序化角色模型及 V3.0 動畫互動。

## V4.0 新增內容

- 回合演出加入正面角色鏡頭、側面移動鏡頭及回到棋盤全景的平滑切換。
- 角色移動後的落點加入地面光圈脈衝與點光源提示；不同卡格使用不同色彩。
- 加入補光與棋盤環境點光源，保留半球光、方向光、柔和陰影及 ACES 色調映射。
- 新增 V4.0 靜態品質檢查，驗證運鏡流程、事件光圈、光照設定及 V3.0 動畫 API 未被破壞。

## 沿用的 V3.0 功能

- 擲骰時顯示骰子旋轉動畫，動畫期間鎖定擲骰、玩家設定及重設操作。
- Three.js 現有角色沿棋盤格位逐格移動，並加入跑動時的上下起伏與身體擺動。
- SDGs 事件顯示遮罩式事件視窗，呈現事件內容及移動前後位置；玩家按「繼續遊戲」後才解鎖下一回合。
- 機會卡／命運卡顯示 6×2 共 12 張卡背，玩家點選任意卡背後揭曉本回合抽出的卡片，中央放大展示 3 秒。
- 特殊「回到起點」效果加入老闆大腳踢回起點的 3D 場景動畫。
- 遊戲結束顯示排名頒獎台、老闆噴鈔意象、鈔票雨、玩家交出剩餘現金的結算演出，以及重新開始／結束按鈕。
- 事件視窗及卡牌選取期間會鎖定回合操作，避免動畫播放時重複擲骰。

**卡牌規則說明：**為保留原本伺服器端洗牌牌堆及隨機抽牌規則，系統先依既有規則抽出卡片；玩家點選 12 張卡背中的任一張是揭曉卡片的互動方式，不會改變卡牌抽取順序或內容。

## 技術

- 後端：Python Flask，`app.py` 中 Flask 物件命名為 `app`
- 前端：HTML、CSS、JavaScript、Three.js 0.160.0
- 遊戲狀態：Flask JSON API
- 3D 模型：程序化幾何建模，無付費 AI API
- Three.js 透過 jsDelivr CDN 載入，顯示 3D 場景需要瀏覽器網路連線。

## Windows 本機啟動

```powershell
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Chrome 開啟 <http://127.0.0.1:5000>。

## Render 部署

建立 Python Web Service，Build Command：

```bash
pip install -r requirements.txt
```

Start Command：

```bash
gunicorn app:app
```

建議設定環境變數 `SECRET_KEY` 為長且隨機的值。遊戲狀態儲存在單一 Flask 程序記憶體中；多 worker／instance 或重啟後保存遊戲需另行加入 Redis／資料庫。

## 操作方式

1. 玩家先在現實中猜拳決定順序。
2. 選擇 2～3 位玩家並為每位玩家選擇不同角色。
3. 開始遊戲後，依序點擊「擲骰子並執行回合」。
4. 等待骰子及角色移動動畫；若觸發 SDGs 事件，按「繼續遊戲」。
5. 若踩到機會卡／命運卡格，點選 12 張卡背中的任一張，閱讀放大的卡片內容。
6. 遊戲結束後查看排名與結算演出，可選擇重新開始。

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
├── tests/test_v3_static.py
└── source_reference/   # 原始報告、Python 程式及棋盤素材
```

## 階段界線

V4.0 完成鏡頭正面／側面／全景切換、落點光圈特效及光照調整。完整骨架式手腳交替跑步、完整 3D 頒獎台及老闆與玩家逐人走位演出仍未完成。Chrome/WebGL 實際視覺驗證因執行環境限制未完成，詳見 PROGRESS.md。
