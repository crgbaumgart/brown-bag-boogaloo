# 🛍️ Brown Bag Boogaloo

Website for **Brown Bag Boogaloo** (Triple B): neighbors handing neighbors bags of essentials in Denton, TX.

- **Editing words or numbers?** → [HOW-TO-EDIT.md](HOW-TO-EDIT.md) (no coding needed)
- **Setting up hosting, the domain, or rolling back?** → [DEPLOY.md](DEPLOY.md)

## How it's built

Plain static site: [Astro](https://astro.build) turns Markdown + YAML into HTML at build time.
There's no server or database, and the only JavaScript on any page is the "If I give…" slider.

```
src/
  content/   ← page words (Markdown). Erin-friendly.
  data/      ← all the numbers (YAML). Erin-friendly.
    bag-items.yaml   what's in a bag + prices (from the original spreadsheet)
    drive.yaml       December drive: dates, place, what to bring, bag goal
    tracker.yaml     money in, bags packed, bags delivered, other spending
    contact.yaml     people, phones, payment handles, wishlist, form key
  lib/data.ts       loads + VALIDATES the YAML, does all the math
  components/       counters, tracker, cost breakdown, donate, calculator
  pages/            one file per page (index = December drive)
  layouts/Base.astro  header, nav, footer
  styles/global.css   palette + base styles
wrangler.jsonc       Cloudflare settings (serve ./dist as a static site)
scripts/
  spreadsheet_to_yaml.py   optional: regenerate bag-items.yaml from an .xlsx
```

### The safety net
`src/lib/data.ts` checks every YAML file against a schema. A typo (a `$` in a money field,
a date written `12/5`) **fails the build** with a 🛑 message that names the file, the line, and the fix.
Because Cloudflare only publishes successful builds, a bad edit can never reach the live site.

### Palette (from the logo)

| | Name | Hex | Used for |
|---|---|---|---|
| 🟦 | sky | `#67AFC5` | header, highlights |
| 🟨 | butter | `#FAE98F` | buttons, callouts |
| 🟫 | kraft | `#C48C67` | bags, filled meters |
| 🟤 | kraft-dark | `#A0663E` | accents |
| ⬛ | cocoa | `#5E3E33` | outlines, footer |
| ⬜ | paper | `#FFFAF0` | page background |

Font: JetBrains Mono (free, OFL), self-hosted through Fontsource.
