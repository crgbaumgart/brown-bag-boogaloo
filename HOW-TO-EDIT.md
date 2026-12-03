# How to edit the website (no coding needed)

Hi! 👋 This guide is for anyone updating words, numbers, or links on the site.
You only ever touch two folders, and everything happens in your web browser on GitHub.

| I want to change… | Open this file |
|---|---|
| Words on a page (headlines, paragraphs) | `src/content/` → the page's `.md` file |
| Drive date, time, place, "what to bring" list | `src/data/drive.yaml` |
| **Bag counts, money in, money spent** | `src/data/tracker.yaml` |
| Project phone, email, Venmo (and its note), Cash App, wishlist link | `src/data/contact.yaml` |
| Prices / items in a brown bag | `src/data/bag-items.yaml` |

Page files in `src/content/`:
`drive.md` = home page · `brown-bag-boogaloo.md` · `mission.md` · `about.md` · `contact.md`

---

## Making a change, step by step

1. Go to the project on GitHub and click into the file you want (e.g. `src/data/tracker.yaml`).
2. Click the **✏️ pencil** icon (top right of the file).
3. Make your change.
4. Click the green **Commit changes…** button.
5. Choose **"Create a new branch for this commit and start a pull request"**, then **Propose changes**, then **Create pull request**.
6. Wait about a minute. Two things show up on the pull request page:
   - ✅ or ❌ next to **Site check**. ✅ means everything works.
   - A **preview link** from Cloudflare. Click it to see your change on a private copy of the site.
7. Looks good? Click **Merge pull request**. The real site updates in about a minute. 🎉

If you see ❌, click **Details**. The message near the bottom starts with 🛑 and says
exactly which file and line has the problem, in plain English. Fix it the same way (pencil → commit to the same branch).

> **Nothing you do here can break the live site.** A change only goes live after the check passes
> and you merge it. And if something ever looks wrong after merging, Craig can roll back to
> any earlier version with one click.

---

## Writing words (`.md` files)

These are just text with a few symbols:

```
## A heading
A normal paragraph. Leave a blank line between paragraphs.

**bold words**   *italic words*   [link text](https://example.com)

- a bullet point
- another bullet
```

The part at the very top between the `---` lines is the page's **headline**. Change the words inside the quotes, but keep the quotes.

## Updating numbers (`.yaml` files)

YAML files are lists of `label: value`. Four rules cover almost every problem:

1. **Keep the spaces at the start of each line exactly as they are.** Use spaces, never Tab.
2. **Dates** are written year-month-day: `2026-12-13`
3. **Money** is a plain number with no `$` and no commas: `1250.75`
4. **Text with a `:` or `#` in it** needs quotes: `time: "1:00 – 2:30 PM"`

Lines starting with `#` are notes to humans. The website ignores them.

### Logging the drive (`tracker.yaml`)

Copy an example line, delete the `# ` in front, and fill it in:

```yaml
money_in:
  - { date: 2026-12-05, from: "Venmo", amount: 150 }

bags_packed:
  - { date: 2026-12-08, bags: 50, cost: 312.40, note: "Amazon bulk order" }

bags_delivered:
  - { date: 2026-12-13, where: "Denton Square giveaway", bags: 64 }
```

When a list gets its first entry, delete the `[]` after its name (so `money_in: []` becomes `money_in:`).

The site works out everything else on its own: totals, money left, cost per bag compared with our estimate,
the bag icons, and the progress bars.

### Turning on donation buttons (`contact.yaml`)

Fill in a handle between the quotes and its button and QR code appear on the site.
Leave it as `""` and the button stays hidden.

```yaml
venmo: "brownbagboogaloo"      # no @
cashapp: ""                   # no $ (empty = hidden)
venmo_note: "Brown Bag Boogaloo | Winter Drive"
```

`venmo_note` is the note we ask people to use, so drive money is easy to spot. The Venmo
button and QR code fill it in automatically. Change it for future drives (e.g. `"Brown Bag Boogaloo | Spring Drive"`).

> Only project contact info goes in this file. No personal names or numbers.

---

Stuck? Text Craig a screenshot. 💛
