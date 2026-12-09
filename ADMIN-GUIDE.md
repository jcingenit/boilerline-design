# Boiler Line Design: Admin Dashboard Guide

The dashboard lives at **https://your-site/admin**. It lets club members edit homes, page text, contact info and images without touching code.

## Signing in

Go to `/admin` and sign in with:

- **Username:** `admin`
- **Password:** `DEVnahbPURDUE`

This account is created automatically the first time the dashboard is opened. Anyone who knows this password can edit the site, so only share it with club members. You can change it any time under **My account**, or add personal accounts under **Team members**.

## Automatic publishing (GitHub to Cloudways)

Every push to `main` builds the site on GitHub and publishes it to the `cloudways-dist` branch. To make Cloudways pull that branch by itself (one-time setup):

1. In Cloudways: your application, **Deployment Via Git**, connect the repo, branch `cloudways-dist`, deployment path `public_html`, then **Deploy** once.
2. On the same page, copy the **webhook URL** for automatic deployment.
3. In GitHub: repo **Settings, Secrets and variables, Actions, New repository secret**. Name it `CLOUDWAYS_DEPLOY_WEBHOOK` and paste the URL.

After that, merging to `main` updates the live site within a couple of minutes. Without the secret the build is still published and you press **Pull** in Cloudways yourself. Check progress under the repo's **Actions** tab.

## Everyday use

- Change things, then click **Save & publish**. Changes go live immediately for all visitors; there is no rebuild or deploy.
- **Homes & projects**: add a home (it starts hidden), edit its details, plans, gallery and page text, and tick "Show this home on the website" when it is ready.
- **Images & files**: upload JPG/PNG/WebP/GIF images and PDFs (15 MB max). Pick them from any image field.
- **Saved versions**: every save keeps a backup (the last 40). Restore any version if a mistake slips through.
- Two people editing at once: the second person to save gets a warning and must reload, so nobody silently overwrites someone else.

## Handing over each year

- Add the new officers, then **delete the accounts of members who graduated** (Team members → Delete).
- Keep at least two administrators.
- Forgotten password: an administrator can reset it under Team members.
- If everyone is locked out: delete `users.json` from the `bld-cms` (or `cms-private`) folder on the server. The default `admin` account is recreated on the next visit.

## How it works (for the next developer)

- `public/api/*.php`: the small PHP backend (login, saving, uploads, users). Works on any Apache + PHP 7.4+ host.
- Saved content: `content.json` in the private data folder. If it does not exist, the site shows the built-in defaults in `src/content/defaults.ts` (seeded from `src/content/projects/*.md`).
- Uploads: `public_html/uploads/` (never overwritten by deploys, and ignored by git).
- The React admin is in `src/admin/` and is only downloaded when someone opens `/admin`.
- Local development (`npm run dev`) has no PHP, so the dashboard shows "Admin server not available" and the site uses the built-in defaults. To test the dashboard locally, run the built site under PHP (`php -S localhost:8000 -t build` after `npm run build`).

## Things to know

- Editing in the dashboard does **not** change the `.md` files in the repo. The dashboard's saved content wins. Use **Saved versions** as your backup.
- Back up the server's `bld-cms` folder and `uploads` folder occasionally (Cloudways backups include them).
- Never delete or "clean" `uploads/`, `private_html/bld-cms/` or `cms-private/` during deploys.
- Serve the site over HTTPS (Cloudways SSL) so sign-in cookies are secure.
