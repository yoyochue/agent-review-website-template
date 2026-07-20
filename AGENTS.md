# AGENTS.md — Agent Operating Instructions

未來 Claude、Codex 或其他 AI Coding Agent 在完成程式碼開發任務後，請嚴格遵守以下工作流程。

---

## 🚫 核心原則

1. **不得修改網站 UI 或 Astro 程式碼**（除非任務本身的目標就是維護/更新 `agent-review-template` 本身）。
2. **不得冒充測試結果**：無自動測試支援的項目，不得標示為 `verification: automated_test`，必須如實標示為 `needs_human` 或 `agent_claim` / `human`。
3. **路徑限制**：所有圖片與 log 檔案必須放在該 Review Run 資料夾內，不得使用 `../` 路徑穿透。
4. **只使用 Vercel 部署**：此 Repository 已連接 Vercel。Agent 只需 commit 並 push；不得建立或恢復 GitHub Pages workflow，也不得加入 `deploy-pages`、`upload-pages-artifact` 或 `pages: write`。

---

## 🚀 最短操作流程

### 步驟 1：建立新的 Review Run Bundle

執行 npm 腳本建立 run 目錄結構：

```bash
npm run review:new -- "簡短說明任務內容"
```

這會在 `public/reviews/runs/` 下自動建立符合格式的目錄：
`YYYYMMDD-HHMMSS-description`，包含 `images/`、`logs/`、`attachments/` 與 `review.yml`。

### 步驟 2：放妥截圖與 Logs

- 將 Before / After 比較圖片放入 `images/`（例如 `lobby.before.webp` 與 `lobby.after.webp`）。
- 將單張或畫廊截圖放入 `images/`。
- 將建置或測試 log 輸出寫入 `logs/`（例如 `logs/build.txt` 或 `logs/tests.txt`）。

### 步驟 3：編輯 `review.yml`

開啟 `public/reviews/runs/<run-id>/review.yml` 並完成填寫：
- **title**：任務簡短標題。若包含冒號 `:`，請使用雙引號括起。
- **status**：`needs_review` | `passed` | `warning` | `failed` | `in_progress` | `superseded`
- **summary**：簡短說明做了什麼。
- **changes**：變更項目列表。
- **checks**：驗證項目（包含 status 與 verification 方式）。無法自動驗證的項目請設為 `status: needs_human`。
- **views**：介面比較或截圖展示（支援 `compare`, `image`, `gallery`）。

### 步驟 4：執行驗證與 Build

在提交 commit 前，務必執行：

```bash
npm run review:validate
npm run build
```

### 步驟 5：Git Commit & Push

確認 validation 與 build 均通過後，提交 Review bundle：

```bash
git add public/reviews/runs/<run-id>
git commit -m "docs(review): add review run <run-id>"
git push
```

---

## 🛠 本地開發伺服器管理

當需要預覽時：

```bash
npm run dev
```
