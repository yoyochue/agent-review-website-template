# Agent Review Template ⚡

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**[Live demo →](https://yoyochue.github.io/agent-review-website-template/)**

`agent-review-template` is a static **Astro** site template for turning an AI
coding agent's finished work into a reviewable "review run" bundle — before/after
comparisons, image galleries, log viewers, and human-verification markers.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/dashboard-preview-dark.png">
  <source media="(prefers-color-scheme: light)" srcset=".github/assets/dashboard-preview-light.png">
  <img alt="Dashboard preview" src=".github/assets/dashboard-preview-light.png">
</picture>

After an AI coding agent (Claude, Codex, or anything else) finishes a task, it
never touches the site's own code. It just runs a command to scaffold a review
run folder, drops in screenshots and logs, and the site renders a responsive
dashboard and detail page for it at build time.

---

## 🔌 Install as a Claude Code skill (one-line install)

This repo is itself a Claude Code plugin marketplace. Install it once, and
your Claude Code gains a `review-run` skill for producing review pages.

**Install:**
```
/plugin marketplace add yoyochue/agent-review-website-template
/plugin install agent-review@agent-review-template
```

You can also test it locally before pushing anything, straight from a folder
path:
```
/plugin marketplace add ./agent-review-website-template
/plugin install agent-review@agent-review-template
```

**Use it — two ways:**

1. **Explicit slash command.** After finishing a task, run:
   ```
   /agent-review:review-run
   ```
   (format is `/<plugin-name>:<skill-name>`).

2. **Just ask in plain language.** Claude Code matches what you say against
   the installed skill's description and can trigger it on its own — for
   example "publish what I just fixed to the review site" is enough; you
   don't have to remember the exact command.

Either way, Claude then walks through the flow in
[`plugins/agent-review/skills/review-run/SKILL.md`](plugins/agent-review/skills/review-run/SKILL.md):
scaffold a run with `review:new`, fill in `review.yml`, drop in
screenshots/logs, validate, build, and commit — the same steps described in
[AGENTS.md](AGENTS.md), just triggered by one sentence instead of five manual
commands.

> **Not using Claude Code?** The plugin/marketplace mechanism above is
> Claude Code-specific, but nothing else here is. [AGENTS.md](AGENTS.md) is a
> plain instructions file that other agents — Codex CLI, Cursor, etc. — pick
> up automatically when working in this repo, with the same full workflow.
> There's just no slash command or auto-trigger layer on top; the agent
> needs to know (or be told) to follow it.

---

## ✨ Features

- **Static output only**: no database, no server, no SSR, no login system.
- **No UI framework lock-in**: plain Astro, strict-mode TypeScript, CSS
  variables, and a little vanilla JS.
- **Strongly-typed schema validation**: `review.yml` and the run folder
  structure are validated with Zod at build time.
- **Deploys on Vercel**: connect the GitHub repository and Vercel serves the
  static output (`dist/`); this project does not use GitHub Pages.
- **Full comparison components**: Before/After side-by-side, a draggable
  slider, a toggle button, and image galleries.
- **Mobile-first and JS-optional**: Before/After images and log content stay
  readable even with JavaScript disabled.

---

## 🚀 Quick start

### 1. Local development

```bash
# Install dependencies
npm install

# Start the dev server (http://localhost:4321)
npm run dev
```

### 2. Create your first review run

```bash
npm run review:new -- "fix remote lobby connection"
```

This scaffolds a folder like `public/reviews/runs/20260718-143025-fix-remote-lobby/`.

### 3. Add images and fill in the YAML

1. Drop screenshots into that run's `images/` folder.
2. Drop log output into `logs/`.
3. Edit that run's `review.yml` (see [docs/REVIEW_FORMAT.md](docs/REVIEW_FORMAT.md)
   for the full schema).

### 4. Validate and build

```bash
# Validate the review bundle structure and image paths
npm run review:validate

# TypeScript check + static build
npm run build
```

---

## 📦 Agent workflow (shortest path)

Full details in [AGENTS.md](AGENTS.md).

```bash
# 1. Scaffold a run
npm run review:new -- "Feature description"

# 2. Drop images into public/reviews/runs/<run-id>/images/ and edit review.yml

# 3. Validate and build
npm run review:validate
npm run build

# 4. Commit & push
git add public/reviews/runs/<run-id>
git commit -m "docs(review): add review run <run-id>"
git push

# 5. (optional) notify when it's live — see AGENTS.md for the how-to and a
#    security note on picking a private topic name if you use ntfy.sh
```

---

## 🌐 Deployment

### 1. This repo's own demo: GitHub Pages

This repo deploys itself to GitHub Pages automatically via
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) on every push
to `main` — that's what powers the [live demo](https://yoyochue.github.io/agent-review-website-template/)
linked above. To turn this on for your own fork:

1. Go to **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Push to `main` — the workflow builds and deploys `dist/` for you. No
   further config needed; it derives the site URL and base path from the
   repository name automatically.

### 2. Using this as a template for your own project

Since this project builds to a plain static output (`output: "static"`,
no server adapter needed), it deploys equally well on Vercel, Cloudflare
Pages, Netlify, or any other static host — pick whichever you already use.
For example, on Vercel: create a project, link your repo, set **Build
Command** to `npm run build` and **Output Directory** to `dist`, then deploy.

> **Before you reach for GitHub Pages specifically**: GitHub's free plan only
> serves Pages from a **public** repository, and a public repo means the
> review runs you commit — screenshots, logs, summaries, everything under
> `public/reviews/runs/` — are visible to anyone. That's fine for this repo's
> own public demo, but if you're using this template to review a private or
> internal project, default to **Vercel** (or another host that deploys
> private repos) instead, and only switch to GitHub Pages once you've
> deliberately confirmed the repo is meant to be public.

### 3. Turn it into a GitHub Template
1. Go to this repository's **Settings**.
2. Check **Template repository**.
3. Anyone can now click **Use this template** to spin up their own agent
   review site.

---

## 📚 Reference docs

- **[AGENTS.md](AGENTS.md)**: operating rules and workflow for AI agents
  using this repo.
- **[docs/REVIEW_FORMAT.md](docs/REVIEW_FORMAT.md)**: full `review.yml`
  schema, enums, and examples.

---

## License

[MIT](LICENSE)
