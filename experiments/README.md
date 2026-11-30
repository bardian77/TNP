# Experiments

Raw evidence for the research log. Nothing here is shown on the site until it has been measured.

## Upload test (`uploads/`)

What each platform really does to a photo.

1. Put the untouched photos in `uploads/original/`.
2. Post each photo to a platform, download it back, and save it with the **same file name** in `uploads/<platform>/` (for example `uploads/instagram/`).
3. Run `npm run measure`.

The script writes `uploads/results.json` and prints a table: file size, pixel size and how much hidden data survived. Those results replace the estimates in `src/lib/recipes.ts`.

## AI telephone (`../public/ai/`)

`npm run ai -- <photo> "<title>" 6` runs six rounds of describe-then-redraw with the Grok API and adds the chain to stop 5. It needs `XAI_API_KEY` (see `.env.example`). Not run yet.
