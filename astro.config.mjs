// Astro settings. You rarely need to touch this.
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Change to the real domain once you have it (used for share previews).
  site: 'https://brownbagboogaloo.org',
  output: 'static',
  trailingSlash: 'ignore',
});
