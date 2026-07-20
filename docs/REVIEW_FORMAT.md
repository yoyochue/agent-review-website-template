# Agent Review Format Specification

本文檔完整記錄 `agent-review-template` 的資料結構規範、Zod Schema、路徑規則與 YAML 範例。

---

## 📁 資料夾架構

所有 Review Bundles 存放於：

```text
public/
└── reviews/
    └── runs/
        └── <run-id>/
            ├── review.yml
            ├── images/
            │   ├── example.before.webp
            │   ├── example.after.webp
            │   └── result.webp
            ├── logs/
            │   ├── build.txt
            │   └── tests.txt
            └── attachments/
```

### Run ID 命名規範

`<run-id>` 格式為：

```text
YYYYMMDD-HHMMSS-short-description
```

例如：

```text
20260718-143025-fix-remote-lobby
```

---

## 📋 review.yml 欄位與 Enum 規範

### 1. Status Enums

- **Review status** (`status`):
  - `passed`: 變更完成且驗證全數通過
  - `warning`: 變更完成，但有次要注意事項
  - `failed`: 驗證失敗
  - `needs_review`: 變更完成，等待審閱者或人工確認
  - `in_progress`: 進行中
  - `superseded`: 此 run 已被後續 run 取代

- **Check status** (`checks[].status`):
  - `passed`: 該項驗證成功
  - `warning`: 該項驗證有警告
  - `failed`: 該項驗證失敗
  - `needs_human`: 需要人工親自確認
  - `skipped`: 跳過驗證

- **Verification type** (`checks[].verification`):
  - `command`: 透過 CLI 指令驗證 (如 `npm run build`)
  - `automated_test`: 自動化單元/整合測試
  - `screenshot`: 截圖比對
  - `agent_claim`: Agent 自行主張 (未經自動測試)
  - `human`: 人工實機操作測試

- **View type** (`views[].type`):
  - `image`: 單張截圖
  - `compare`: Before / After 兩張圖片比較
  - `gallery`: 多張圖片畫廊展示

---

### 2. Summary / Changes 的排版語法（Markdown-lite）

`summary` 與 `changes[]` 內的文字會經過輕量渲染，讓報告更好讀。渲染前一律做 HTML 逃逸，所以放心貼入任何符號都不會破版：

- **段落**：空一行分段，會渲染成獨立段落（`summary` 建議善用，不要寫成一整片文字牆）。
- **換行**：段落內單一換行會保留成 `<br>`。
- **項目清單**：以 `- ` 或 `* ` 開頭的連續行會渲染成 bullet list。
- **行內程式碼**：用反引號包住專有名詞或變數名稱，例如 `` `GameManager.on_ko()` ``，會渲染成程式碼標記，且過長時會自動換行、不會撐破排版。
- **粗體**：`**重點**` 會渲染成粗體。

範例（推薦寫法）：

```yaml
summary: |
  真人測試回報第一張地圖毒圈只有 3/10：被推卻卡住、掉落無回饋。

  逐行讀碼定位到多個確診根因並修復：

  - `GameFeel.on_ko()` 移除 host-only 守衛
  - `ShrinkingZone` 推力加入 `up_bias`
  - 新增 **exposure timer** 保底傷害
```

> 提示：YAML `|` 會保留換行（適合分段/清單）；`>` 會把換行摺疊成空白（適合單一段落）。想要分段清單就用 `|`。

---

## 🖼 圖片路徑規則

YAML 內的圖片路徑皆相對於該 `<run-id>` 資料夾。

例如：

```yaml
views:
  - id: main
    type: compare
    before: images/lobby.before.webp
    after: images/lobby.after.webp
```

網站在 rendering 時會透過 URL Helper 自動結合環境變數 `BASE_PATH` 展開為：

```text
<BASE_PATH>/reviews/runs/<run-id>/images/lobby.before.webp
```

---

## 📝 review.yml 完整範例

```yaml
version: 1

title: "修正遠端大廳連線與 Steam API 呼叫"
status: needs_review

project: voice_game
agent: codex

created_at: "2026-07-18T14:30:25+08:00"

git:
  commit: 6af841b
  branch: feature/lobby-fix

summary: >
  統一邀請與代碼加入流程，並加入 connection generation guard，
  避免舊 callback 修改新的連線狀態。

changes:
  - 統一邀請和代碼加入流程
  - 加入 connection generation guard
  - 修正中途離開時的狀態清理

checks:
  - name: Astro production build
    status: passed
    verification: command
    evidence: logs/build.txt

  - name: 遠端 Steam 加入
    status: needs_human
    verification: human
    note: 仍需要第二台實體電腦測試 Steam P2P 邀請

views:
  - id: lobby
    title: 大廳畫面
    type: compare
    before: images/lobby.before.webp
    after: images/lobby.after.webp
    caption: 新版加入連線狀態提示，失敗後按鈕會恢復。

  - id: main-menu
    title: 主選單
    type: image
    image: images/main-menu.webp
    caption: Windows build 已成功進入主選單。

  - id: join-flow
    title: 加入房間流程
    type: gallery
    images:
      - image: images/join-flow.01-code.webp
        caption: "Step 1: 輸入房間代碼"
      - image: images/join-flow.02-connecting.webp
        caption: "Step 2: 顯示連線狀態"
      - image: images/join-flow.03-room.webp
        caption: "Step 3: 成功進入房間"
```
