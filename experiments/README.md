# Experiments

Raw evidence for the research log. Nothing here is shown on the site until it has been measured.

## Upload test (`uploads/`)

What each platform really does to a photo.

1. Put the untouched photos in `uploads/original/`.
2. Post each photo to a platform, download it back, and save it with the **same file name** in `uploads/<platform>/` (for example `uploads/instagram/`).
3. Run `npm run measure`.

The script writes `uploads/results.json` and prints a table: file size, pixel size and how much hidden data survived. Those results replace the estimates in `src/lib/recipes.ts`.

## AI telephone (`../public/ai/`)

`python scripts/ai-telephone.py <photo> "<title>" --rounds 6` runs six rounds of describe-then-redraw with two free open-source models and adds the chain to stop 5. No API key is needed. Install the libraries first with `pip install -r scripts/requirements-ai.txt`; the models (a few GB) download on the first run. Each round takes about 20 seconds on an ordinary processor.

The same seed gives the same chain, so a run can be repeated.
