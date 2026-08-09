# Deploying Campaign Ledger

The app is fully static (HTML + CSS + JS, no build step, no backend server) —
Supabase is the only service behind it. Deployment = hosting the files anywhere.

## What to upload

The whole `campaign-ledger-v2/` folder — or at minimum:

```
index.html  dashboard.html  market.html  calendar.html  calculator.html
campaigns.html  boosters.html  tge.html  overview.html  suggestion.html  settings.html
config.js
css/styles.css
js/common.js
```

## 0. Before you deploy (important)

1. Create a Supabase project → run the schema from `README.md` (SQL Editor).
2. Copy your **project URL** + **anon key** (*Settings → API*) into `config.js`.
3. **Keep them as placeholders and the deployed app just runs in demo mode**
   (works, but data stays local to each visitor's browser).

> Security note: the anon key is **meant to be public** — it's not a secret.
> Your data is protected by the Row Level Security policies in the schema.
> So it's safe to ship it inside `config.js`.

## Option A — Netlify drag & drop (easiest, ~1 minute)

1. Go to <https://app.netlify.com/drop>
2. Drag the `campaign-ledger-v2` folder onto the page.
3. Done — live URL like `https://something.netlify.app`.
   Custom domain: *Site settings → Domain management*.

## Option B — Vercel

### B1 · Git import (recommended — auto-redeploys on every push)

1. Put the project in a GitHub/GitLab/Bitbucket repo.
   **Important:** the files (`index.html`, `dashboard.html`, `css/`, `js/`) must be at the
   **repo root** — don't nest them in a subfolder.
2. Go to <https://vercel.com/new> → **Import Git Repository** → pick the repo.
3. In the configure step, Vercel should auto-detect it as a static site. If it asks:
   - **Framework Preset:** *Other*
   - **Build Command:** (leave empty)
   - **Output Directory:** (leave empty / `.`)
   - **Install Command:** (leave empty)
4. Click **Deploy** → you get `https://<project>.vercel.app` in ~30 seconds.
5. Bonus: every `git push` to the repo redeploys automatically.

### B2 · Vercel CLI (no git needed — push the folder directly)

1. Install the CLI: `npm i -g vercel`
2. Inside the folder:
   ```
   vercel
   ```
   - When asked *"Set up and deploy?"* → **yes**
   - *Which scope?* → your account
   - *Link to existing project?* → **no**
   - *What's your project's name?* → e.g. `campaign-ledger`
   - *In which directory is your code?* → `.`  (current folder)
   - *Want to modify settings?* → **no** (the `vercel.json` in the folder handles it)
3. First run deploys a preview URL. When you're happy, ship it:
   ```
   vercel --prod
   ```
4. That's it — production live at `https://campaign-ledger.vercel.app`.

> The included `vercel.json` pins it as a static site (no build step), so the CLI
> won't try to run any build commands.

### B3 · Vercel dashboard drag & drop

Vercel removed the old drag-and-drop for new projects; the modern flow is a git
import (B1) or the CLI (B2). If you only want drag & drop, use Netlify (Option A).

## Option C — GitHub Pages

1. Push the folder to a GitHub repo.
2. *Settings → Pages* → deploy from `main` / root.
3. Your site is at `https://<username>.github.io/<repo>/`.

## Option D — Cloudflare Pages

1. <https://pages.cloudflare.com> → *Create a project* → *Direct upload*.
2. Upload the files above (keep the same folder structure).

## Option E — Any traditional hosting (cPanel, Hostinger, etc.)

Upload the files to `public_html/` (or `www/`) via File Manager or FTP,
keeping `css/` and `js/` subfolders intact.

## Updating the site later

Edit the files locally, then re-upload / re-push. For Netlify drop and
Cloudflare, just re-drag the folder / re-upload to overwrite.

## Checking it worked

- Open the live URL. You should see the sign-in screen.
- **Supabase configured:** sign up → data syncs; navigate all 6 pages.
- **Not configured:** you'll see the demo-mode card → "Explore with sample data".

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Stuck on the sign-in screen with a config error | Edit `config.js` on the server (re-upload) — or use demo mode |
| Clicking "Explore with sample data" does nothing | Old cached files — hard refresh (Ctrl+Shift+R) or re-deploy |
| Sign-in says "Email not confirmed" | New accounts need email confirmation by default; check your inbox |
| Data not loading after login | Check the Supabase URL/anon key are pasted correctly; RLS policies exist |
| Pages 404 after deploy | Make sure all 6 `.html` files are uploaded to the same level as `css/` and `js/` |
