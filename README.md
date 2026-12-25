# Hansıbank

Compares cards, deposits and loans from the banks of Azerbaijan by what a customer asks for, in speech or in text. Azerbaijani first, with an English switch. "Hansıbank" is a working name.

## Run

    npm install
    npm run dev          # local site
    npm test             # request parsing, ranking, cashback, campaign dates
    npm run check-data   # validates src/data/banks-data.json
    npm run build        # static site in dist/, any static host can serve it

## Deploy

Every push to `main` runs the tests and puts the site on GitHub Pages (`.github/workflows/pages.yml`).

## What is real and what is simulated

- Products come from `src/data/banks-data.json`. Every item has a source link and the date it was checked. `null` means the source doesn't state the value, and the site says so instead of showing 0.
- Loan applications, the SMS code and pre-approved limits are simulated in `src/api/gateway.ts`. Nothing is sent or stored. Connect real bank APIs behind that one file, through a server that holds the bank keys: never put them in this code.
- Ranking is by the figure shown. There are no paid places.

## Where things are

| Folder | What it holds |
| --- | --- |
| `src/data` | Bank data, its types and bank colours |
| `src/lib` | Understanding a request, ranking, cashback maths, campaign dates, languages, motion |
| `src/scene` | 3D scenes (Three.js): the fan of cards and the featured card |
| `src/components` | Page sections (React). `controls.tsx` holds the Chakra UI controls the sections share |
| `src/theme.ts` | Chakra UI in this site's look: colours come from the variables in `src/styles/site.css` |
| `src/api` | The seam for bank APIs |

## Card pictures

`public/cards/` holds pictures of real cards, cut out and straightened from what each bank publishes, with small copies for lists in `public/cards/s/`. `src/data/card-art.json` keeps the address each one came from. A card that isn't listed there gets our own neutral design with the bank's name; it never imitates the real card. The pictures and logos belong to the banks.

## Updating the data

Replace `src/data/banks-data.json`, put logos in `public/logos/`, then run `npm run check-data`. Campaigns leave the site by themselves after their end date.
