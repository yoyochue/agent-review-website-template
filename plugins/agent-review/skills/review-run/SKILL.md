---
description: Package recently finished coding work into a review-run bundle on the companion "agent review site" (this Astro template), then commit and push. Use when the user asks to "add a review run", "publish this to the review site", or wants a visual before/after report of work just completed.
---

# review-run — publish a review run to the agent-review-template site

Turns "what was just done" into one new review-run bundle in this site's
`public/reviews/runs/` and ships it. The site build validates every bundle with
Zod and renders it as a Dashboard entry (before/after compares, galleries, log
viewer, needs-human markers).

## Step 0 — find the site repo

This skill's own repo (wherever it was installed from) *is* the site repo if
it directly contains `public/reviews/runs/` and a `review:new` npm script.
Check that first:

```bash
[ -f package.json ] && grep -q '"review:new"' package.json && [ -d public/reviews/runs ] && echo "SITE_REPO=$(pwd)"
```

If that doesn't match, the site repo is probably a sibling of (or a
subdirectory in) whatever project you're currently working in — this template
is commonly cloned alongside a separate app/game repo so review bundles ship
from an independent git history:

```bash
PROJECT_REPO=$(git rev-parse --show-toplevel)
for d in "$(dirname "$PROJECT_REPO")"/*/ "$PROJECT_REPO"/*/; do
  [ -f "$d/package.json" ] && grep -q '"review:new"' "$d/package.json" 2>/dev/null && echo "$d"
done
```

If exactly one match → that's `$SITE_REPO`. If zero or multiple, **ask the
user** which directory it is rather than guessing.

Read `AGENTS.md` (or `CLAUDE.md`) at the root of `$SITE_REPO` in full — it is
the authoritative process doc for that repo and overrides anything below if
the two disagree. Its hard rules, restated here because they matter most:

1. Never touch the site's own UI/framework code — only add files under
   `public/reviews/runs/<run-id>/`.
2. Never claim `verification: automated_test` for anything not actually run
   by a script. Anything a human needs to confirm in-app must be
   `status: needs_human`.
3. No `../` path escapes — everything the bundle references must live inside
   its own run folder.

## Step 1 — figure out what "recent work" is

Prefer conversation context: if this session just fixed/built something,
that's the content. Don't re-derive it from git if you already know it.

If invoked cold, reconstruct it:

```bash
cd "$SITE_REPO"
ls -t public/reviews/runs | head -5
grep -A2 '^git:' "public/reviews/runs/$(ls -t public/reviews/runs | head -1)/review.yml"
cd "$PROJECT_REPO"   # or wherever the actual code changes live
git log --oneline <that-commit>..HEAD
```

If it's genuinely unclear which commits/changes belong in this run, stop and
ask the user instead of guessing — don't invent a summary.

## Step 2 — scaffold the run

```bash
cd "$SITE_REPO"
npm run review:new -- "<short title, e.g. 'fix remote lobby connection'>"
```

Creates `public/reviews/runs/<timestamp>-<slug>/{images,logs,attachments}/`
plus a template `review.yml`.

## Step 3 — fill review.yml

Edit the generated file directly. Look at an existing run in
`public/reviews/runs/` first for the established tone/format. Minimal shape:

```yaml
version: 1
title: "short task title"
status: needs_review   # passed | warning | failed | needs_review | in_progress | superseded

project: <project name>
agent: claude

created_at: "2026-01-01T12:00:00+08:00"
git:
  commit: <short sha, from the PROJECT repo, not the site repo>
  branch: <branch name>

summary: |
  What broke, root cause, what changed. Use blank lines for paragraphs,
  `- ` for bullets, and backticks for identifiers — this renders as
  lightweight markdown, so don't write it as a single wall of text.

changes:
  - one concrete change per line

checks:
  - name: <what was verified>
    status: passed        # passed | warning | failed | needs_human | skipped
    verification: command # command | automated_test | screenshot | agent_claim | human
    evidence: logs/build.txt   # only if you actually saved a log for this
    note: <optional context>

views:
  - id: main
    title: <label>
    type: compare          # image | compare | gallery
    before: images/x.before.png
    after: images/x.after.png
    caption: <what changed, visually>
```

Full schema and more examples: `docs/REVIEW_FORMAT.md` in `$SITE_REPO`.

Key rules:
- `checks` — one entry per verification **actually performed**. A build/test
  command that really ran → `verification: command` / `automated_test` with
  a log saved to `logs/` and referenced via `evidence`. Anything not yet
  confirmed by a human in the running app → `status: needs_human`, no
  fabricated evidence.
- `views` — only add this section if real screenshots exist in `images/`.
  Don't fabricate before/after images.
- Don't put anything sensitive in `logs/` — those files ship publicly with
  the review bundle (absolute local paths, usernames, internal file
  structure, etc. should not appear in committed logs).

## Step 4 — validate & build

```bash
cd "$SITE_REPO"
npm run review:validate
npm run build
```

Both must pass before committing. Fix the bundle (not the site code) if they
don't.

## Step 5 — commit & push

```bash
cd "$SITE_REPO"
git add public/reviews/runs/<run-id>
git commit -m "docs(review): add review run <run-id>"
git push
```

Confirm with the user before pushing unless they've already authorized it for
this repo.

## Step 6 (optional) — notify on publish

Only if the user has asked to be notified when a run goes live. Send **one**
notification after the push succeeds, not one per step. If your framework has
its own notification tool, use that; otherwise `curl -d "..."
ntfy.sh/<their-private-topic>` works with no account. Never invent or reuse a
topic name yourself — ask the user for theirs, and warn them that an ntfy
topic is only as private as its name (long/random, not committed anywhere
public) if they don't already have one.

## Step 7 — report back

Tell the user: the run id/title, the deployed URL if it can be worked out
(check `astro.config.mjs` in `$SITE_REPO` for `site`/`base`, cross-referenced
with the repo's git remote), and anything skipped or guessed at (no
screenshots, no human verification yet, ambiguous scope).
