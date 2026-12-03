# Deploying: one-time setup + how releases work

**Stack:** Astro (static HTML) → GitHub → Cloudflare Workers (static assets). No servers, no database, $0/month.
The only real cost is the domain, about $10–12 a year.

```
 edit (GitHub web or local) ──► pull request ──► "Site check" ✅ + preview URL
                                                        │
                                                   merge to main
                                                        │
                                    Cloudflare builds ──┴──► live site
                                    (failed build = live site untouched)
```

## One-time setup (~30 minutes)

### 1. GitHub
1. Create the repo `brown-bag-boogaloo` (public or private, both work) and push this folder to `main`.
2. **Settings → Branches → Add branch ruleset** (or "branch protection rule") for `main`:
   - ✅ Require a pull request before merging
   - ✅ Require status checks to pass → pick **Site check / build**
   - (Optional, if you want to push small fixes yourself: let admins bypass)
3. **Settings → Collaborators** → invite Erin (Write access).

### 2. Cloudflare (Workers, static assets)
Cloudflare's "Create" button now opens the Workers setup by default. That's what we use. The
`wrangler.jsonc` file in this repo tells Cloudflare to serve the built `dist/` folder as a plain static site.

1. Create a Cloudflare account under a shared email that both of you can get into.
2. **Workers & Pages → Create → Import a repository** → pick `crgbaumgart/brown-bag-boogaloo`.
3. Fill in:
   | Field | Value |
   |---|---|
   | Project name | `brown-bag-boogaloo` (must match `name` in `wrangler.jsonc`) |
   | Build command | `npm run build` |
   | Deploy command | `npx wrangler deploy` (the default) |
   | Enable Preview builds | ✅ on. Every non-main branch/PR gets its own preview URL |
   | Protect with Cloudflare Access | ❌ off for now. It would put a login wall in front of previews |
   | API token | "Create new token" (automatic) |
   | Advanced → Variables | `NODE_VERSION` = `22` |
   | Advanced → Non-production deploy command | `npx wrangler versions upload` (the default) |
4. Deploy. You'll get a `brown-bag-boogaloo.<your-subdomain>.workers.dev` address.
5. Under the Worker's **Settings → Build → Branch control**, check that the production branch is `main`.

### 3. Domain: `brownbagboogaloo.org` ✅ purchased
The domain is already set in code, in three places:
`astro.config.mjs` (`site:`), `wrangler.jsonc` (`routes`), and `public/robots.txt`.

**a. Make sure the domain is "Active" in the same Cloudflare account as the Worker**
- Bought through Cloudflare Registrar? It's already there. Skip to b.
- Bought elsewhere (Porkbun etc.)? Cloudflare → **Add a domain** → Free plan → copy the two
  nameservers → paste them into your registrar's "Nameservers" field. Wait until Cloudflare
  shows the domain as **Active** (minutes to a few hours).

**b. Deploy.** Merge to `main`. The `routes` entry in `wrangler.jsonc` attaches
`brownbagboogaloo.org` to the Worker and sets up HTTPS on its own.
> If you deploy before the domain is Active, *that build fails* and the live site stays as it was.
> Wait for Active, then re-run the build from the Worker's **Deployments** tab.

**c. Send `www` to the bare domain**
1. Domain → **DNS → Records → Add record**: Type `AAAA`, Name `www`, IPv6 `100::`, Proxy **on** (orange cloud).
   (A placeholder address, since the redirect rule answers before anything is looked up.)
2. Domain → **Rules → Redirect Rules → Create rule → template "Redirect from WWW to root"**.
   Status code `301`, keep query string on. Save.

**d. Housekeeping**
- Domain → **SSL/TLS → Edge Certificates**: turn on **Always Use HTTPS**.
- Registrar: turn on **auto-renew**. A lapsed charity domain can get bought by someone else.
- Leave the old `workers.dev` address on. Preview links run on it, and every page already tells
  search engines that `brownbagboogaloo.org` is the real address (canonical tags).
- Optional: add the site to [Google Search Console](https://search.google.com/search-console)
  and submit `https://brownbagboogaloo.org/sitemap.xml`.

**e. A matching email address (free)**
Domain → **Email → Email Routing** → enable → add `hello@brownbagboogaloo.org` → forward to the
project Gmail. Once a test email arrives, change `email:` in `src/data/contact.yaml`.
(This only forwards incoming mail. Replies still go out from the Gmail address unless you set up
Gmail's "Send mail as".)

### 4. Contact form (Web3Forms)
1. Go to https://web3forms.com, enter the project email, and they email you an access key.
2. Paste it into `web3forms_key` in `src/data/contact.yaml`.
3. The key is **meant to be public**: it can only send mail *to* your inbox, so it's safe in the repo.
4. Send yourself a test message after the site goes live.

## Releasing & rolling back

- **Release** = merge a PR into `main`. That's it.
- **Bad release?** Cloudflare dashboard → the Worker → **Deployments** → find the last good version →
  ⋯ → **Rollback**. Instant. Then fix the code at your own pace.
- **Mark a version** (optional): `git tag v2026.12-drive && git push --tags`. This is handy before big changes.

## Local development

```bash
npm install
npm run dev        # http://localhost:4321, auto-reloads as you edit
npm run check      # exactly what the GitHub check runs
```
