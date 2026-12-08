# Trolley

A personal grocery list for one phone. It is a static Progressive Web App: no account, no server, and no network calls after the first load. Prices stay in pence on the device. The starter catalogue is a Lidl shop (Cricklewood) in GBP.

## Run it locally

Service workers only install on `localhost` or HTTPS, so open it through a small web server rather than a `file://` URL.

```bash
python3 scripts/serve.py
```

Then open http://127.0.0.1:8080/ . The first load copies the starter list into IndexedDB. After that the app works offline.

## Put it on an iPhone

1. Deploy the site over HTTPS (below). The address can be a sub-path such as `https://example.github.io/trolley/`.
2. Open that address in Safari.
3. Share → **Add to Home Screen**.
4. Open **Trolley** from the home screen. It runs standalone, under the notch and above the home indicator.

The first open needs a connection. Later opens use the service worker cache and the on-phone database.

## Deploy it for free

The repository root **is** the site. There is no build step. Copy these files to any static host, or let GitHub Pages publish them.

### GitHub Pages

1. Push this repository to GitHub (the default branch should be `main`).
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. The workflow in `.github/workflows/pages.yml` publishes the root on every push to `main`.
4. The site will be at `https://<user>.github.io/<repo>/`.

Paths are relative, so the same files work at the domain root or in a project sub-path. A `.nojekyll` file is included so GitHub does not filter the seed files.

### Any other static host

Upload the repository contents (everything except `.git`) to Netlify Drop, Cloudflare Pages, or any other free static host. Keep `index.html` at the site root you will open. Use the HTTPS URL they give you.

## What is stored, and where

Edits, quantities, crossed-off items, photos and the eye toggle live in IndexedDB on that phone. Photos are resized on the device and never uploaded.

**Reset, backup, restore** (the yellow store name on the list, or the link under My items):

- **Reset trip** clears the crossed-off state only.
- **Export backup** downloads one JSON file, including photos, that you can keep in Files or iCloud.
- **Import backup** replaces this phone with that file. Use it to move phones.
- **Restore starter list** puts back the original Lidl catalogue.

## Checks

`scripts/verify.mjs` drives the app in Playwright WebKit at 390×844 (an iPhone-sized viewport): totals in pence, the eye toggle, add/edit/delete across a reload, and an offline reload through the service worker. The shots from that run are in `screenshots/`.

```bash
npm install playwright
npx playwright install webkit
node scripts/verify.mjs
```

## Limits

- One phone. There is no account and no sync. Move data with the backup file.
- The supplied catalogue has 17 products (that is the whole of `items.json`). All of them are seeded, with the trip state from the approved screens: 10 still to buy (£20.70), 4 crossed off (£9.81), 3 only in My items.
- New photos are centre-cropped to a square and compressed. Backgrounds are not removed.
- The healthiness box is a placeholder. There is no nutrition data.
- The price tracker draws a line after a price changes. Until then it shows the current price.
- A public GitHub Pages site makes the **starter** catalogue public, because those pictures and prices are files in the site. Edits made afterwards stay on the phone.
- HEIC photos open when the browser can decode them (Safari on iPhone usually can). If one fails, choose a JPEG.
