# Weather Dashboard

A responsive Angular 19 + Material + NgRx weather dashboard with map and charts.

## Build

```powershell
cd .\Digital
npm ci # or npm install
npm run build
```

Output goes to `dist/weather-dashboard`.

## Deploy options

### 1) Netlify (recommended for SPAs)
- Create a new site from `dist/weather-dashboard`.
- Ensure SPA redirects: we already add `src/_redirects` -> copied to build as `_redirects`.
- Or set framework preset: Angular.

### 2) Vercel
- Run `vercel` in `Digital` folder and pick `dist/weather-dashboard` as output.
- Set Framework: Angular.
- Add a rewrite: `source: /(.*)`, `destination: /index.html` for SPA routing.

### 3) GitHub Pages
- Install: `npm i -D angular-cli-ghpages`.
- Build production and deploy:
  ```powershell
  ng build --base-href "/<repo-name>/" ; npx ngh --dir=dist/weather-dashboard
  ```
- SPA routing on GH Pages needs a 404 fallback. Copy `index.html` to `404.html` after build (can be scripted) so deep links work.

### 4) Static hosting (S3/CloudFront, Firebase, etc.)
- Upload the contents of `dist/weather-dashboard`.
- Set SPA rewrite to `index.html` for all 404s.

## Local preview of production build

```powershell
cd .\Digital ; npm run build
npx http-server .\dist\weather-dashboard -p 5000 -o
```

## Environment variables
- Put API keys in `src/environments/environment.ts` (and prod) and use Angular environment replacement.

## Notes
- This project uses Leaflet and Highcharts; budgets were increased to accommodate size.
- For stricter budgets, consider lazy-loading features and trimming dependencies.
