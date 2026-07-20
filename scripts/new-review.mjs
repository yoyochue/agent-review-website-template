import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Helper to convert arbitrary string into a URL-friendly slug
function slugify(text) {
  if (!text) return 'new-run';
  const str = text
    .trim()
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return str || 'new-run';
}

function getTimestampString() {
  const d = new Date();
  const pad = (n) => n.toString().padStart(2, '0');
  const year = d.getFullYear();
  const month = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const hours = pad(d.getHours());
  const mins = pad(d.getMinutes());
  const secs = pad(d.getSeconds());
  return `${year}${month}${day}-${hours}${mins}${secs}`;
}

function getGitInfo() {
  try {
    const commit = execSync('git rev-parse --short HEAD', { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'ignore'] }).trim();
    const branch = execSync('git rev-parse --abbrev-ref HEAD', { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'ignore'] }).trim();
    return { commit, branch };
  } catch {
    return { commit: 'unknown', branch: 'main' };
  }
}

const rawTitle = process.argv.slice(2).join(' ') || 'new-feature-review';
const timestamp = getTimestampString();
const slug = slugify(rawTitle);
const runId = `${timestamp}-${slug}`;

const runDir = path.join(rootDir, 'public', 'reviews', 'runs', runId);

if (fs.existsSync(runDir)) {
  console.error(`Error: Run directory already exists: ${runDir}`);
  process.exit(1);
}

fs.mkdirSync(path.join(runDir, 'images'), { recursive: true });
fs.mkdirSync(path.join(runDir, 'logs'), { recursive: true });
fs.mkdirSync(path.join(runDir, 'attachments'), { recursive: true });

const git = getGitInfo();
const isoNow = new Date().toISOString();

const yamlContent = `version: 1

title: "${rawTitle.replace(/"/g, '\\"')}"
status: needs_review

project: your-project
agent: codex

created_at: "${isoNow}"

git:
  commit: "${git.commit}"
  branch: "${git.branch}"

summary: >
  Write a short summary of this task here.

changes:
  - Added the main feature/logic
  - Fixed a potential issue

checks:
  - name: Build & Check
    status: passed
    verification: command
    evidence: logs/build.txt

  - name: Human verification
    status: needs_human
    verification: human
    note: Describe what still needs manual/human verification

views:
  - id: main-screen
    title: Main screen comparison
    type: compare
    before: images/main.before.webp
    after: images/main.after.webp
    caption: Describe what changed between before and after
`;

fs.writeFileSync(path.join(runDir, 'review.yml'), yamlContent, 'utf-8');

console.log(`\n✅ Created review run bundle successfully!`);
console.log(`📁 Directory: public/reviews/runs/${runId}`);
console.log(`📄 Review spec: public/reviews/runs/${runId}/review.yml\n`);
