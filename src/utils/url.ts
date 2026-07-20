import type { ReviewData } from '../schema/review';

/**
 * Cleanly joins a base URL with a relative path for Vercel or custom domains.
 */
export function getAssetUrl(relativePath: string = ''): string {
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
  return `${cleanBase}${cleanPath}`;
}

/**
 * Returns full URL for an asset inside a review run's directory.
 */
export function getRunAssetUrl(runId: string, relativePath: string = ''): string {
  const cleanRelative = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
  return getAssetUrl(`reviews/runs/${runId}/${cleanRelative}`);
}

/**
 * Returns canonical link for a review run detail page.
 */
export function getRunUrl(runId: string): string {
  return getAssetUrl(`runs/${runId}/`);
}

/**
 * Returns link for runs list page.
 */
export function getRunsUrl(): string {
  return getAssetUrl('runs/');
}

/**
 * Formats a date string or Date object into YYYY-MM-DD HH:mm:ss.
 */
export function formatDate(dateVal?: string | Date): string {
  if (!dateVal) return 'Unknown date';
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return String(dateVal);
  
  const pad = (n: number) => n.toString().padStart(2, '0');
  const year = d.getFullYear();
  const month = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const hours = pad(d.getHours());
  const mins = pad(d.getMinutes());
  const secs = pad(d.getSeconds());

  return `${year}-${month}-${day} ${hours}:${mins}:${secs}`;
}

/**
 * Returns short commit SHA (7 chars).
 */
export function formatShortCommit(commit?: string): string {
  if (!commit) return '';
  return commit.substring(0, 7);
}

/**
 * Determines whether a run needs human review/attention.
 */
export function needsHumanReview(data: ReviewData): boolean {
  if (data.status === 'needs_review') return true;
  if (data.checks && data.checks.length > 0) {
    return data.checks.some(
      (c) =>
        c.status === 'needs_human' ||
        c.verification === 'agent_claim' ||
        c.verification === 'human'
    );
  }
  return false;
}
