# Deploying: one-time setup + how releases work

**Stack:** Astro (static HTML) → GitHub → Cloudflare Pages. No servers, no database, $0/month.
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

### 2. Cloudflare Pages
1. Create a Cloudflare account under a shared email that both of you can get into.
2. **Workers & Pages → Create → Pages → Connect to Git** → choose the repo.
3. Build settings:
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Output directory: `dist`
   - Environment variable: `NODE_VERSION` = `22`
4. Deploy. You'll get a `brown-bag-boogaloo.pages.dev` address right away.
5. Preview deployments are on by default, so every pull request gets its own preview URL.

### 3. Domain
- **Cloudflare Registrar** (simplest): Domain Registration → Register → search `brownbagboogaloo.org`.
  Then Pages project → **Custom domains** → add it. HTTPS is set up automatically.
- **Porkbun instead:** buy it there, add the domain to Cloudflare (free plan), paste Cloudflare's two
  nameservers into Porkbun, wait for it to go active, then add it under Custom domains.
- Turn on **auto-renew**. Also add `www.` and have it redirect to the bare domain.
- Update `site:` in `astro.config.mjs` to the real domain.

### 4. Contact form (Web3Forms)
1. Go to https://web3forms.com, enter the shared inbox email, and they email you an access key.
2. Paste it into `web3forms_key` in `src/data/contact.yaml`.
3. The key is **meant to be public**: it can only send mail *to* your inbox, so it's safe in the repo.
4. Send yourself a test message after the site goes live.

## Releasing & rolling back

- **Release** = merge a PR into `main`. That's it.
- **Bad release?** Cloudflare dashboard → your project → **Deployments** → pick the last good one →
  ⋯ → **Rollback to this deployment**. Instant. Then fix the code at your own pace.
- **Mark a version** (optional): `git tag v2026.12-drive && git push --tags`. This is handy before big changes.

## Local development

```bash
npm install
npm run dev        # http://localhost:4321, auto-reloads as you edit
npm run check      # exactly what the GitHub check runs
```
