# AGENTS.md — Agent Operating Instructions

Claude, Codex, or any other AI coding agent must follow this workflow strictly
after finishing a development task.

---

## 🚫 Core rules

1. **Never modify the site's UI or Astro code** (unless the task itself is to
   maintain/update `agent-review-template` itself).
2. **Never fake verification results**: anything without real automated-test
   coverage must not be marked `verification: automated_test` — mark it
   honestly as `needs_human`, `agent_claim`, or `human`.
3. **Path restriction**: all images and log files must live inside their own
   review-run folder. Never use `../` to escape it.
4. **Vercel deployment only**: this repository is already connected to
   Vercel. An agent only needs to commit and push — never create or restore
   a GitHub Pages workflow, and never add `deploy-pages`,
   `upload-pages-artifact`, or `pages: write`.

---

## 🚀 Shortest workflow

### Step 1: Scaffold a new review-run bundle

Run the npm script to create the run directory structure:

```bash
npm run review:new -- "short description of the task"
```

This creates a folder under `public/reviews/runs/` following the format
`YYYYMMDD-HHMMSS-description`, containing `images/`, `logs/`,
`attachments/`, and `review.yml`.

### Step 2: Drop in screenshots and logs

- Put Before/After comparison images into `images/` (e.g. `lobby.before.webp`
  and `lobby.after.webp`).
- Put single screenshots or gallery images into `images/`.
- Put build or test log output into `logs/` (e.g. `logs/build.txt` or
  `logs/tests.txt`).

### Step 3: Edit `review.yml`

Open `public/reviews/runs/<run-id>/review.yml` and fill it in:
- **title**: short task title. If it contains a colon `:`, wrap it in double
  quotes.
- **status**: `needs_review` | `passed` | `warning` | `failed` |
  `in_progress` | `superseded`
- **summary**: a short explanation of what was done.
- **changes**: a list of the changes made.
- **checks**: verification entries (status + verification method). Anything
  that can't be verified automatically must be `status: needs_human`.
- **views**: UI comparisons or screenshots (supports `compare`, `image`,
  `gallery`).

### Step 4: Validate and build

Before committing, always run:

```bash
npm run review:validate
npm run build
```

### Step 5: Git commit & push

Once validation and the build both pass, commit the review bundle:

```bash
git add public/reviews/runs/<run-id>
git commit -m "docs(review): add review run <run-id>"
git push
```

---

## 🛠 Local dev server

When you need a live preview:

```bash
npm run dev
```
