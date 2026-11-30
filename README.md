# Follow one photo

An Experimentation Portfolio for **The Networked Photograph** (5IMAG022W, University of Westminster, 2026–27).

> Every time you post a photo, you hand it to a chain of machines you never see. They shrink it, read it, copy it and learn from it. This project lets you follow one photo down that chain and see what comes out the other end, and what it told them about you.

You put one photograph on the line and follow it through five stops:

| Stop | What you see |
|---|---|
| 1. What's hidden in the file | Where and when it was taken, and on what device |
| 2. You upload it | What Instagram, WhatsApp, X, Facebook and email each do to it |
| 3. A machine looks at it | The faces software finds, what it guesses about them, and the fingerprint it keeps |
| 4. It gets passed along | The game of Telephone: up to 40 screenshots, crops and re-posts |
| 5. AI describes it and redraws it | A photo turned into words and back into a picture, again and again |

It ends with a receipt: what was lost, and what was learned about you.

**Your photo never leaves your device.** Everything runs in the browser. The site makes no request that carries the picture or its location.

## Status

| Part | State |
|---|---|
| Stops 1 to 4 and the receipt | Working |
| Sample picture | A drawn stand-in with made-up hidden data, until real photographs are added |
| Stop 2 settings | Estimates from published reports, until the upload test is run (`experiments/README.md`) |
| Stop 5 | Working, with one chain made from the stand-in picture. Needs the real photographs |

## Run it

```bash
npm install
```

```bash
npm run dev
```

Other commands: `npm test` (checks the measuring code), `npm run build`, `npm run measure` (the upload test), `npm run samples` (re-makes the stand-in picture).

## How it is put together

- `src/lib/` holds the measuring code. `metrics.ts` is plain arithmetic with tests; `image.ts` and `passes.ts` do the browser-side picture work.
- `src/stops/` has one file per stop.
- `scripts/` has the two experiments that feed stops 2 and 5.
- `experiments/` holds raw evidence; `log/` holds material for the research log.
- `PRODUCT.md` records what the project is for.

### How the numbers are measured

- **Fine detail left** compares edges and texture in a copy against the same part of the original at the original's scale. Only detail that lines up with the original counts, so compression blocks do not score as detail. An untouched copy reads 100%.
- **Frame left** is the share of the original frame that has not been cropped away.
- **Fingerprint** is a 64-bit "difference hash", the kind of code platforms use to recognise a picture they have seen before.

## References

- Hito Steyerl, "In Defense of the Poor Image" (2009) and "Mean Images" (2023)
- Trevor Paglen, "Invisible Images (Your Pictures Are Looking at You)" (2016)
- Kate Crawford and Trevor Paglen, "Excavating AI" (2019)
- Lev Manovich, *The Language of New Media* (2001)

`public/samples/placeholder.jpg` is not a photograph. It is drawn by `scripts/make-placeholder-sample.mjs` (an SVG street scene rendered to JPEG), and its hidden data (Bologna, 14 July 2026, iPhone 15) is written in by the same script.

### Stop 5: the AI loop

Stop 5 uses two free open-source models with no API key: `Salesforce/blip-image-captioning-large` writes the description and `stabilityai/sd-turbo` (a fast Stable Diffusion, non-commercial research licence) draws from it. Install the libraries once with `npm run setup-ai`, which makes a private Python folder (`.venv`) inside the project so nothing is installed system-wide. The models (about 6 GB) download on first use.

- **On the public site** it shows chains made ahead of time. To add one: `.venv/bin/python scripts/ai-telephone.py <photo> "<title>" --rounds 6`.
- **On your own computer** it can redraw whatever photo is loaded, live. Run `npm run live`, wait for "Ready", and open http://127.0.0.1:8765 on the same computer. Stop 5 then shows a "Redraw my photo" button. The photo is handed to the program on that machine and goes nowhere else. The program listens only on that computer, answers only pages opened on it, and saves nothing.

Face reading uses the open-source `@vladmandic/face-api` models, served from this site.
