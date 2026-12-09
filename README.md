# Boiler Line Design

Website for Purdue's Boiler Line Design NAHB Student Competition team. Built with Vite, React and TypeScript. Content is editable by club members through a private dashboard at `/admin`.

## Quick start

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build into build/
npm run preview  # serve the production build locally
```

`npm run dev` has no PHP, so `/admin` is unavailable there and the site shows its built-in content.
To try the dashboard locally, build and serve with PHP: `npm run build && php -S localhost:8000 -t build`.

## Where things live

| Path | What it is |
| --- | --- |
| `src/pages`, `src/components` | Public pages and shared pieces |
| `src/styles/site.css` | The whole design system (colors, type, layout) |
| `src/content/defaults.ts` | Built-in site content, used until something is saved in the dashboard |
| `src/content/projects/*.md` | Seed data for each home/project (see `README.md` there) |
| `src/admin` | The admin dashboard (loaded only at `/admin`) |
| `public/api` | PHP backend for the dashboard (login, saving, uploads) |
| `public/images` | Photos, logos and PDF packets |
| `.github/workflows/deploy-cloudways.yml` | Builds and publishes on every push to `main` |

## Deploying

Pushing to `main` builds the site and publishes it to the `cloudways-dist` branch, which Cloudways serves from `public_html`. See [ADMIN-GUIDE.md](ADMIN-GUIDE.md) for the one-time Cloudways setup, the dashboard sign-in, and handover notes.

## Notes

- Changes saved in the dashboard are stored on the server and take precedence over the files in `src/content`.
- Large photos slow the site down. Resize images to about 2400 px wide before adding them to `public/images`.
