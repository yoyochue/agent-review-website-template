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
4. **Deploys via GitHub Pages**: this repository deploys automatically
   through `.github/workflows/deploy.yml` on every push to `main`. An agent
   only needs to commit and push — never remove or bypass that workflow. If
   you fork or "Use this template" this repo for your own project, you're
   free to switch to Vercel, Cloudflare Pages, Netlify, or any other static
   host instead; just update this file to match whatever you actually use.
   **Before wiring up GitHub Pages for someone else's fork**: GitHub's free
   plan only serves Pages from a public repo, so review-run content
   (screenshots, logs, summaries) becomes publicly visible. Confirm with the
   user that the repo is meant to be public before adding a Pages workflow
   — if it's reviewing private/internal work, default to Vercel (or another
   host that supports private repos) instead.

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

### Step 6 (optional): Notify the user when the site updates

Not required, but if the user has asked to be pinged when a review run goes
live, send one notification **after the push succeeds** (once the deploy
workflow has had a chance to pick it up) — not one per intermediate step.

If your agent framework has its own notification/messaging tool, use that.
Otherwise, [ntfy.sh](https://ntfy.sh) works with a single `curl` and no
account:

```bash
curl -d "Review run published: <run-id>" ntfy.sh/<your-private-topic>
```

**Security note**: an ntfy topic is not private by default — anyone who
knows (or guesses) the topic name can read your messages and subscribe to
future ones. Never use a short/guessable topic name like `updates` or your
project name. Generate a long random one instead (e.g.
`your-project-` + a random 8+ character suffix), or self-host ntfy for
real privacy. Never commit your actual topic name to a public repo — treat
it like a password.

---

## 🛠 Local dev server

When you need a live preview:

```bash
npm run dev
```
