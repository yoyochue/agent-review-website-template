import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import { reviewSchema } from '../src/schema/review.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const runsDir = path.join(rootDir, 'public', 'reviews', 'runs');

const ALLOWED_IMAGE_EXTENSIONS = new Set([
  '.webp',
  '.png',
  '.jpg',
  '.jpeg',
  '.svg',
  '.gif',
  '.avif'
]);

const MAX_IMAGE_SIZE_BYTES = 15 * 1024 * 1024; // 15MB

const FORBIDDEN_PATTERNS = [
  /^\.env/i,
  /\.pem$/i,
  /^id_rsa/i,
  /^credentials\.json$/i,
  /^secrets\.yml$/i,
  /^secrets\.yaml$/i
];

let hasError = false;

function error(runId, msg) {
  console.error(`❌ [${runId}] Validation Error: ${msg}`);
  hasError = true;
}


function checkPathTraversal(relPath, runId) {
  if (!relPath) return false;
  if (relPath.startsWith('/') || relPath.includes('..')) {
    error(runId, `Forbidden path traversal or absolute path detected: "${relPath}"`);
    return false;
  }
  return true;
}

function validateFileExists(runDir, relPath, runId, fileDescription) {
  if (!checkPathTraversal(relPath, runId)) return false;
  const fullPath = path.resolve(runDir, relPath);
  
  // Extra security check to ensure target is within runDir
  const relativeFromRun = path.relative(runDir, fullPath);
  if (relativeFromRun.startsWith('..') || path.isAbsolute(relativeFromRun)) {
    error(runId, `Path escapes run folder: "${relPath}"`);
    return false;
  }

  if (!fs.existsSync(fullPath)) {
    error(runId, `${fileDescription} not found at: "${relPath}"`);
    return false;
  }

  return fullPath;
}

function validateImageFile(runDir, relPath, runId, description) {
  const fullPath = validateFileExists(runDir, relPath, runId, description);
  if (!fullPath) return;

  const ext = path.extname(fullPath).toLowerCase();
  if (!ALLOWED_IMAGE_EXTENSIONS.has(ext)) {
    error(runId, `Invalid image extension "${ext}" for ${description}: "${relPath}". Allowed: ${Array.from(ALLOWED_IMAGE_EXTENSIONS).join(', ')}`);
  }

  try {
    const stats = fs.statSync(fullPath);
    if (stats.size > MAX_IMAGE_SIZE_BYTES) {
      error(runId, `Image file exceeds maximum size limit (15MB): "${relPath}" (${(stats.size / 1024 / 1024).toFixed(2)} MB)`);
    }
  } catch (err) {
    error(runId, `Failed to inspect image file: "${relPath}" - ${err.message}`);
  }
}

function checkForbiddenFiles(dirPath, runId) {
  if (!fs.existsSync(dirPath)) return;
  const items = fs.readdirSync(dirPath, { withFileTypes: true });

  for (const item of items) {
    const itemName = item.name;
    for (const pattern of FORBIDDEN_PATTERNS) {
      if (pattern.test(itemName)) {
        error(runId, `Forbidden file detected in run bundle: "${itemName}"`);
      }
    }

    if (item.isDirectory()) {
      checkForbiddenFiles(path.join(dirPath, itemName), runId);
    }
  }
}

console.log('🔍 Validating review runs in public/reviews/runs/ ...\n');

if (!fs.existsSync(runsDir)) {
  console.log('No public/reviews/runs directory found. Skipping validation.');
  process.exit(0);
}

const entries = fs.readdirSync(runsDir, { withFileTypes: true });
const runFolders = entries.filter((e) => e.isDirectory()).map((e) => e.name);

if (runFolders.length === 0) {
  console.log('No review runs found.');
  process.exit(0);
}

const seenRunIds = new Set();

for (const runId of runFolders) {
  if (seenRunIds.has(runId)) {
    error(runId, `Duplicate run ID detected: ${runId}`);
  }
  seenRunIds.add(runId);

  const runDir = path.join(runsDir, runId);
  const yamlPath = path.join(runDir, 'review.yml');

  if (!fs.existsSync(yamlPath)) {
    error(runId, `Missing review.yml file in public/reviews/runs/${runId}/`);
    continue;
  }

  // 1. Forbidden files check
  checkForbiddenFiles(runDir, runId);

  // 2. YAML parsing check
  let parsedRaw;
  try {
    const rawContent = fs.readFileSync(yamlPath, 'utf-8');
    parsedRaw = YAML.parse(rawContent);
  } catch (err) {
    error(runId, `Failed to parse YAML in review.yml: ${err.message}`);
    continue;
  }

  // 3. Zod schema validation
  const parseResult = reviewSchema.safeParse(parsedRaw);
  if (!parseResult.success) {
    for (const issue of parseResult.error.issues) {
      error(runId, `Zod validation error at .${issue.path.join('.')}: ${issue.message}`);
    }
    continue;
  }

  const review = parseResult.data;

  // 4. Validate checks evidence files
  if (review.checks) {
    for (const check of review.checks) {
      if (check.evidence) {
        validateFileExists(runDir, check.evidence, runId, `Evidence file for check "${check.name}"`);
      }
    }
  }

  // 5. Validate views and image files
  if (review.views) {
    for (const view of review.views) {
      if (view.type === 'compare') {
        if (!view.before) {
          error(runId, `View "${view.id}" of type "compare" is missing "before" image path.`);
        } else {
          validateImageFile(runDir, view.before, runId, `Before image for view "${view.id}"`);
        }

        if (!view.after) {
          error(runId, `View "${view.id}" of type "compare" is missing "after" image path.`);
        } else {
          validateImageFile(runDir, view.after, runId, `After image for view "${view.id}"`);
        }
      } else if (view.type === 'image') {
        if (!view.image) {
          error(runId, `View "${view.id}" of type "image" is missing "image" path.`);
        } else {
          validateImageFile(runDir, view.image, runId, `Image for view "${view.id}"`);
        }
      } else if (view.type === 'gallery') {
        if (!view.images || !Array.isArray(view.images) || view.images.length === 0) {
          error(runId, `View "${view.id}" of type "gallery" must contain at least 1 image.`);
        } else {
          for (let i = 0; i < view.images.length; i++) {
            const item = view.images[i];
            if (!item.image) {
              error(runId, `Gallery view "${view.id}" item #${i + 1} is missing image path.`);
            } else {
              validateImageFile(runDir, item.image, runId, `Gallery view "${view.id}" item #${i + 1}`);
            }
          }
        }
      }
    }
  }
}

if (hasError) {
  console.error('\n❌ Review validation failed with errors!\n');
  process.exit(1);
} else {
  console.log(`\n✅ All ${runFolders.length} review run(s) validated successfully!\n`);
}
