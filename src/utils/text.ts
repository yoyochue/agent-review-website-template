/**
 * Lightweight text -> safe HTML rendering for agent-authored review content.
 *
 * Agents write `summary` and `changes` as plain text (often via YAML `>`/`|`
 * scalars). This module turns that text into structured, readable HTML while
 * escaping everything first, so authored content can never inject markup.
 *
 * Supported (Markdown-lite, intentionally minimal):
 *   - Paragraphs        : blank line separates <p> blocks
 *   - Soft line breaks  : a single newline inside a paragraph folds to a
 *                         space, like CommonMark — so hand-wrapping a long
 *                         sentence across multiple source lines (very
 *                         normal when authoring YAML) reflows naturally
 *                         instead of forcing a line break at the wrap width
 *   - Bullet lists      : lines starting with "- " or "* " become <ul><li>
 *   - Inline code        : `token` becomes <code>token</code>
 *   - Bold               : **text** becomes <strong>text</strong>
 */

/** Escape the five HTML-significant characters. Always run this first. */
export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Render inline spans (code + bold) from an already-escaped string.
 * Operates on escaped text so the backtick/asterisk parsing can never be
 * confused by user angle brackets.
 */
export function renderInline(escaped: string): string {
  // Inline code first so bold markers inside code are left untouched.
  let out = escaped.replace(/`([^`]+)`/g, (_m, code) => `<code>${code}</code>`);
  // Bold: **text** (non-greedy, single line).
  out = out.replace(/\*\*([^*\n]+)\*\*/g, (_m, text) => `<strong>${text}</strong>`);
  return out;
}

/**
 * Render a block of authored text into structured, safe HTML.
 * Returns a string intended for use with Astro's `set:html`.
 */
export function renderRichText(input?: string | null): string {
  if (!input) return '';

  const normalized = input.replace(/\r\n/g, '\n').trim();
  if (!normalized) return '';

  // Split into blocks on one-or-more blank lines.
  const blocks = normalized.split(/\n\s*\n/);

  return blocks
    .map((block) => {
      const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
      if (lines.length === 0) return '';

      // A block is a list if its first line starts a bullet. Lines after a
      // bullet that don't themselves start a new bullet are soft-wrapped
      // continuations of the previous item (agents commonly wrap long
      // bullet text across multiple source lines).
      if (/^[-*]\s+/.test(lines[0])) {
        const items: string[] = [];
        for (const line of lines) {
          if (/^[-*]\s+/.test(line)) {
            items.push(line.replace(/^[-*]\s+/, ''));
          } else if (items.length > 0) {
            items[items.length - 1] += ` ${line}`;
          }
        }
        const html = items
          .map((l) => `<li>${renderInline(escapeHtml(l))}</li>`)
          .join('');
        return `<ul>${html}</ul>`;
      }

      const paragraph = renderInline(escapeHtml(lines.join(' ')));
      return `<p>${paragraph}</p>`;
    })
    .filter(Boolean)
    .join('');
}
