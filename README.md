# jrucs.com

The official website and Scryfall-style card gallery for **JRUCS (Reconfigurable Universal Card System)**, hosted on GitHub Pages under the `jrucs` GitHub organization.

## Features

- **Landing Page (`/`):** Overview of JRUCS, featured Alchemy Tarot cards, card sets, and printed Amazon deck links.
- **Scryfall-Style Card Gallery (`/sets/alchemy`, `/sets/gods`):**
  - `Images` (4/3/2-col Tarot `11:19` grid grouped by element), `Checklist` (dense sortable table), and `Text Only` views
  - Live search supporting plain text and Scryfall-style tokens (`e:air`, `t:creature`, `set:gods`, `cost:2`)
  - Element quick-filter pills, card type filter, and sorting (`Set/Number`, `Name`, `Cost`, `Element`, `Type`, `Attack`)
- **Card Detail View (`/card/:set/:slug`):** 3-column Scryfall-inspired layout with large Tarot artwork, structured rules/flavor box, collapsible AI art prompt, Print PNG download (500+ DPI), and one-click Copy Text / Copy YAML.
- **Rules (`/rules`) & Create (`/contribute`):** Automatically synced from `jrucs/jrucs-rules`, `jrucs/alchemy`, `jrucs/gods`, and `jrucs/alchemy-contrib`.

## Local Development

```bash
npm install
npm run sync:pull   # Clones/pulls JRUCS repos into .cache/repos and builds WebP thumbnails
npm run dev         # Starts local Vite dev server
```

For fast offline rebuilds after the first sync, run `npm run sync`.

## Hosting on GitHub Pages (`jrucs.com`)

1. Create a public repo named **`jrucs/jrucs.github.io`** under the `jrucs` GitHub organization and push this project to `main`.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. `public/CNAME` is already configured for `jrucs.com`. Point your DNS apex (`jrucs.com`) `A` records to GitHub Pages (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) and `www` CNAME to `jrucs.github.io`.
4. Enable **Enforce HTTPS** once the certificate provisions.
