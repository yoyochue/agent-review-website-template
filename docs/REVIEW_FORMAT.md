# Agent Review Format Specification

This document is the full reference for `agent-review-template`'s data
structure, Zod schema, path rules, and YAML examples.

---

## 📁 Folder structure

All review bundles live under:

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

### Run ID naming convention

`<run-id>` follows this format:

```text
YYYYMMDD-HHMMSS-short-description
```

Example:

```text
20260718-143025-fix-remote-lobby
```

---

## 📋 review.yml fields and enums

### 1. Status enums

- **Review status** (`status`):
  - `passed`: the change is complete and every verification passed
  - `warning`: the change is complete, but has minor caveats
  - `failed`: verification failed
  - `needs_review`: the change is complete, awaiting a reviewer or human
    confirmation
  - `in_progress`: work in progress
  - `superseded`: this run has been replaced by a later run

- **Check status** (`checks[].status`):
  - `passed`: this verification succeeded
  - `warning`: this verification has a warning
  - `failed`: this verification failed
  - `needs_human`: requires manual human confirmation
  - `skipped`: verification was skipped

- **Verification type** (`checks[].verification`):
  - `command`: verified via a CLI command (e.g. `npm run build`)
  - `automated_test`: automated unit/integration tests
  - `screenshot`: verified by comparing screenshots
  - `agent_claim`: the agent's own claim (not backed by automated testing)
  - `human`: verified by a human operating the real app

- **View type** (`views[].type`):
  - `image`: a single screenshot
  - `compare`: a Before/After image comparison
  - `gallery`: a multi-image gallery

---

### 2. Summary / Changes formatting (Markdown-lite)

Text inside `summary` and `changes[]` goes through a lightweight renderer to
make reports easier to read. Everything is HTML-escaped before rendering, so
any characters you paste in are safe and won't break the layout:

- **Paragraphs**: a blank line starts a new paragraph (use this in `summary`
  — don't write it as a single wall of text).
- **Line breaks**: a single newline inside a paragraph is kept as `<br>`.
- **Bullet lists**: consecutive lines starting with `- ` or `* ` render as a
  bullet list.
- **Inline code**: wrap identifiers or variable names in backticks, e.g.
  `` `GameManager.on_ko()` `` — this renders as an inline code chip that
  wraps instead of breaking the layout when it's long.
- **Bold**: `**emphasis**` renders as bold text.

Example (recommended style):

```yaml
summary: |
  Playtesting reported the first map's shrinking zone scoring only 3/10:
  players got pushed but stuck, and falls gave no feedback.

  Read through the code line by line, found several confirmed root causes,
  and fixed them:

  - Removed the host-only guard in `GameFeel.on_ko()`
  - Added `up_bias` to `ShrinkingZone`'s push force
  - Added an **exposure timer** as a damage floor
```

> Tip: YAML `|` preserves newlines (good for paragraphs/lists); `>` folds
> newlines into spaces (good for a single paragraph). Use `|` when you want
> paragraphs or lists.

---

## 🖼 Image path rules

Image paths in the YAML are always relative to that `<run-id>` folder.

Example:

```yaml
views:
  - id: main
    type: compare
    before: images/lobby.before.webp
    after: images/lobby.after.webp
```

At render time, the site's URL helper combines this with the `BASE_PATH`
environment variable to produce:

```text
<BASE_PATH>/reviews/runs/<run-id>/images/lobby.before.webp
```

---

## 📝 Full review.yml example

```yaml
version: 1

title: "Fix remote lobby connection and Steam API calls"
status: needs_review

project: your-project
agent: codex

created_at: "2026-07-18T14:30:25+08:00"

git:
  commit: 6af841b
  branch: feature/lobby-fix

summary: >
  Unified the invite and room-code join flow, and added a connection
  generation guard to prevent stale callbacks from mutating a newer
  connection's state.

changes:
  - Unified the invite and room-code join flow
  - Added a connection generation guard
  - Fixed state cleanup when leaving mid-connection

checks:
  - name: Astro production build
    status: passed
    verification: command
    evidence: logs/build.txt

  - name: Remote Steam join
    status: needs_human
    verification: human
    note: Still needs a second physical machine to test the Steam P2P invite

views:
  - id: lobby
    title: Lobby screen
    type: compare
    before: images/lobby.before.webp
    after: images/lobby.after.webp
    caption: The new version shows a connection status indicator, and the button resets on failure.

  - id: main-menu
    title: Main menu
    type: image
    image: images/main-menu.webp
    caption: The Windows build now reaches the main menu successfully.

  - id: join-flow
    title: Join-room flow
    type: gallery
    images:
      - image: images/join-flow.01-code.webp
        caption: "Step 1: enter the room code"
      - image: images/join-flow.02-connecting.webp
        caption: "Step 2: connecting status shown"
      - image: images/join-flow.03-room.webp
        caption: "Step 3: successfully joined the room"
```
