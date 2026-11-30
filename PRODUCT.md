# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + React + TypeScript, static build, deployed to GitHub Pages. Approved by the user in the project plan.

## Users

- Photography students and two tutors on The Networked Photograph (5IMAG022W, University of Westminster). They are visually literate and not technical.
- They meet the site in a classroom presentation, on a projector or laptop, and afterwards on their own phones.
- Their job: drop in a photo (or use a sample) and understand what happens to a picture once it is posted online.

## Product Purpose

"Follow one photo" is the final practical outcome of an Experimentation Portfolio worth 50% of the module. A visitor follows one photograph through the stops a picture passes on the internet and leaves with a receipt of what was lost and what was learned about them.

The "why": every time you post a photo, you hand it to a chain of machines you never see. They shrink it, read it, copy it and learn from it. This project lets you follow one photo down that chain and see what comes out the other end, and what it told them about you.

Success: a classmate with no technical background can use it unaided, and can say afterwards what each stop did to their picture.

## Positioning

It works on the visitor's own photograph, live, and the photograph never leaves their browser. The site demonstrates the privacy point on itself rather than describing it.

## Operating Context

Five stops, in order:

1. What's hidden in the file (location, time, device).
2. You upload it (what Instagram, WhatsApp, X and others do to it).
3. A machine looks at it (what computer vision reads off it).
4. It gets passed along (the telephone game: screenshots, crops, re-uploads, up to 40 passes).
5. AI describes it and redraws it (pre-run chains made with free open-source models).

Then the receipt.

The assessment criteria reward experimentation, iteration, appropriate technique and coherent presentation. Module references: Steyerl ("In Defense of the Poor Image", "Mean Images"), Paglen ("Invisible Images"), Manovich, Crawford and Paglen.

## Capabilities and Constraints

- All processing of the visitor's photo happens in the browser. No request may carry the photo. The location is sent nowhere unless the visitor presses the button for the real street map, which asks OpenStreetMap for map pictures of that area.
- Sample photos are offered because many phones strip hidden data before a website sees the file.
- Stop 2 uses re-encoding recipes. Until the author's real upload test is done, these are published estimates and must be labelled as such.
- Stop 5 shows pre-run results stored in the repo, made with open-source models. No API key is involved.
- Plain language throughout. No jargon without a one-line explanation.
- Undecided: the author's own sample photographs and the real upload-test results are not supplied yet.

## Brand Commitments

Working title: "Follow one photo". No existing identity, logo or palette.

## Evidence on Hand

- No sample photographs from the author yet. Placeholder samples must be labelled as placeholders.
- No real platform measurements yet. Do not present estimated recipes as measured results.
- One AI chain, made from the stand-in picture. Chains from the author's photos are still to come.

## Product Principles

1. Show it happening to the visitor's own picture; never just assert it.
2. Say it in the words a classmate would use.
3. Every number on screen is measured, or is labelled as an estimate.
4. The site keeps the promise it makes: the photo stays on the device.
5. The photograph is the subject; the interface stays out of its way.

## Accessibility & Inclusion

WCAG 2.1 AA. Keyboard-operable, works at phone width, respects reduced motion. Every reading shown as an image or chart is also given in words.
