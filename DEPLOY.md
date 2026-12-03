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

### 3. Domain
- **Cloudflare Registrar** (simplest): Domain Registration → Register → search `brownbagboogaloo.org`.
  Then Worker → **Settings → Domains & Routes → Add → Custom domain**. HTTPS is set up automatically.
- **Porkbun instead:** buy it there, add the domain to Cloudflare (free plan), paste Cloudflare's two
  nameservers into Porkbun, wait for it to go active, then add it under Domains & Routes.
- Turn on **auto-renew**. Also add `www.` and have it redirect to the bare domain.
- Update `site:` in `astro.config.mjs` to the real domain.

### 4. Contact form (Web3Forms)
1. Go to https://web3forms.com, enter the shared inbox email, and they email you an access key.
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
