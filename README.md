# MistArcade 迷霧樂園 v1
Cloudflare Workers Static Assets 網頁遊戲區。現有 Worker 名為 aaa，設定已對應；若改專案名稱，請同步修改 wrangler.jsonc 的 name。
## GitHub 部署
1. 解壓縮 ZIP，開啟 mistarcade-v1 資料夾。
2. 將裡面的 public 資料夾、wrangler.jsonc、package.json、README.md 及 .gitignore 放在現有 GitHub Ai83454/AAA 儲存庫 main 分支的最外層（不要額外包一層資料夾）。
3. Cloudflare Workers > aaa > Settings > Builds，確認 Git repository 對應、Root directory：/，Build command：留空，Deploy command：npx wrangler deploy。
4. 提交變更。Cloudflare 通常會自動部署；若沒有，按 Retry build。
5. 部署成功後，從 Overview / Domains 打開實際 workers.dev 網址。
## 本機預覽
直接用瀏覽器開 public/index.html，或 VS Code 開啟專案，終端執行 npm install 再 npm run dev。
## 功能及範圍
三款單機小遊戲、分類、搜尋、隨機遊玩、收藏、個別本機遊玩次數、手機及電腦支援。不需後端，不需金流，不需任何付費素材；第一版尚無登入、全站排行、雲端同步、多人房間。
## 擴增遊戲
public/app.js 中的 games 陣列包含遊戲 ID、名稱、分類、摘要、玩法及啟動函式；目前為小型 MVP，日後可拆成獨立模組與清單，加入 Worker API、D1、Durable Objects。
