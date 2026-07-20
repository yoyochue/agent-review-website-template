# Agent Review Template ⚡

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

`agent-review-template` 是一個以 **Astro** 為基礎的純靜態「Agent 工作成果審閱網站 Template」。

當 AI Coding Agent（如 Claude、Codex 或其他 Agent）完成任務後，不需要修改任何網站程式碼，只需透過 command 建立 review run 目錄、放入圖片與記錄，網站會在 Build Time 自動渲染出響應式的 Dashboard 與審閱頁面。

---

## 🔌 裝成 Claude Code Skill（一行指令安裝）

這個 repo 本身就是一個 Claude Code plugin marketplace。裝好之後你的 Claude Code
會多一個 `/agent-review:review-run` 技能，任務做完一句話就能自動產出審閱頁：

```
/plugin marketplace add yoyochue/agent-review-template
/plugin install agent-review@agent-review-template
```

也可以先在本機不推上 GitHub、直接用資料夾路徑測試：

```
/plugin marketplace add ./agent-review-template
/plugin install agent-review@agent-review-template
```

---

## ✨ 專案特點

- **純靜態輸出 (Static SSG)**：無資料庫、無伺服器、無 SSR、無登入系統。
- **無 UI 框架依賴**：基於原生 Astro、TypeScript (Strict Mode)、CSS Variables 與少量 Vanilla JS。
- **強型別 Schema 驗證**：在 Build Time 使用 Zod 嚴格驗證 `review.yml` 與檔案結構。
- **Vercel 部署**：連接 GitHub Repository 後，由 Vercel 發布 Static Output (`dist/`)；本專案不使用 GitHub Pages。
- **完整視覺對比組件**：提供 Before / After 並排、拖曳 Slider、按鈕 Toggle 與圖片畫廊。
- **手機優先與開關 JS 相容**：即便關閉 JavaScript，仍可正常閱讀 Before/After 並排圖片與 Log 內容。

---

## 🚀 快速開始

### 1. 本地開發

```bash
# 安裝依賴
npm install

# 啟動開發伺服器 (http://localhost:4321)
npm run dev
```

### 2. 建立第一個 Review Run

```bash
npm run review:new -- "修正遠端大廳連線"
```

此指令會在 `public/reviews/runs/` 下建立如 `20260718-143025-fix-remote-lobby/` 的資料夾結構。

### 3. 加入圖片與 YAML 內容

1. 將截圖放入該 Run 資料夾的 `images/`。
2. 將 Log 檔放入 `logs/`。
3. 編輯該 Run 資料夾中的 `review.yml`（參考 [docs/REVIEW_FORMAT.md](docs/REVIEW_FORMAT.md)）。

### 4. 驗證與 Build

```bash
# 驗證 Review Bundle 格式與圖片路徑
npm run review:validate

# TypeScript 檢查與 Static Build
npm run build
```

---

## 📦 Agent 最短操作流程 (Agent Workflow)

詳見 [AGENTS.md](AGENTS.md)。

```bash
# 1. 建立 run
npm run review:new -- "Feature description"

# 2. 放入圖片至 public/reviews/runs/<run-id>/images/ 並且編輯 review.yml

# 3. 執行驗證與建置
npm run review:validate
npm run build

# 4. Commit & Push
git add public/reviews/runs/<run-id>
git commit -m "docs(review): add review run <run-id>"
git push
```

---

## 🌐 部署說明

### 1. 連接 Vercel 部署

本專案採用純靜態輸出（Output: `static`），不需要在 Vercel 設定任何 Node Server Adapter。

1. 在 Vercel 新增專案並連結 GitHub Repository。
2. 系統設定：
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. 點擊 **Deploy** 即可完成發布。

> 此 Repository 刻意不包含 GitHub Pages workflow。請勿新增 `deploy-pages`、
> `upload-pages-artifact` 或 `pages: write`；push 至 `main` 後由既有 Vercel 整合自動部署。

### 2. 設定為 GitHub Template

1. 前往您在 GitHub 上的 repository 頁面。
2. 點擊 **Settings** (設定)。
3. 勾選 **Template repository** (範本儲存庫)。
4. 未來其他專案即可點擊 `Use this template` 直接建立獨立的 Agent 審閱網站！

---

## 📚 檔案規格與文件

- **[AGENTS.md](AGENTS.md)**：Agent 專用操作規範與原則。
- **[docs/REVIEW_FORMAT.md](docs/REVIEW_FORMAT.md)**：`review.yml` 完整 Schema、Enum 與範例。
