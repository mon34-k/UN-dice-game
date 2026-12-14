# V5.5 更新紀錄：故事開場與永續聯合國場景

1. 新增遊戲開始前的故事介紹視窗，加入使用者提供的 2045 年世界觀完整背景文字。
2. 提供 X、關閉介紹按鈕、點擊遮罩及 Escape 鍵等關閉方式。
3. 頁首新增「故事背景」按鈕，可在遊戲任何階段重新開啟介紹。
4. 新增 `static/future-un-campus.png` 原創未來永續聯合國園區圖，設定為 Three.js 場景背景。
5. 強化 3D 棋盤周邊的聯合國總部、國旗、屋頂太陽能板、風力發電機與太陽能陣列。
6. 保留原有遊戲規則、V5.4 玩家併排及路徑避讓、V5.3 事件移動順序等功能。

驗證：pytest 26 passed；`node --check static/game.js`、`node --check static/scene3d.js`、Python 編譯檢查及 HTML 解析檢查通過。尚未進行實際 Chrome/WebGL 與 Render 線上畫面驗收。
