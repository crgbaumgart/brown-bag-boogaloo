// Astro settings. You rarely need to touch this.
import { defineConfig } from 'astro/config';

export default defineConfig({
  // The real domain. Used for share previews, canonical links and the sitemap.
  site: 'https://brownbagboogaloo.org',
  output: 'static',
  trailingSlash: 'ignore',
});
