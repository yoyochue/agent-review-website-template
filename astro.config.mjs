// @ts-check
import { defineConfig } from 'astro/config';

function getBasePath() {
  if (process.env.BASE_PATH) {
    return process.env.BASE_PATH;
  }
  return '/';
}

function getSiteUrl() {
  return process.env.SITE_URL || undefined;
}

export default defineConfig({
  output: 'static',
  site: getSiteUrl(),
  base: getBasePath(),
});
