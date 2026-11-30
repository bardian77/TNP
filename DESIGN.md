---
name: Follow one photo
description: One photograph's trip through the internet, drawn as a transit line with five stations and a terminus.
colors:
  line-1-cobalt: "oklch(0.47 0.2 264)"
  line-2-vermilion: "oklch(0.68 0.19 40)"
  line-3-green: "oklch(0.5 0.13 158)"
  line-4-magenta: "oklch(0.5 0.21 352)"
  line-5-yellow: "oklch(0.87 0.17 96)"
  ink: "oklch(0.22 0.04 268)"
  ink-soft: "oklch(0.4 0.04 266)"
  ground: "oklch(0.965 0.008 240)"
  paper: "oklch(0.995 0.003 240)"
  rule: "oklch(0.86 0.016 250)"
  water: "oklch(0.925 0.02 235)"
typography:
  display:
    fontFamily: "'Overpass Variable', system-ui, sans-serif"
    fontSize: "clamp(3rem, 8.4vw, 6rem)"
    fontWeight: 880
    lineHeight: 0.92
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "'Overpass Variable', system-ui, sans-serif"
    fontSize: "clamp(2.1rem, 5.4vw, 4rem)"
    fontWeight: 860
    lineHeight: 0.98
    letterSpacing: "-0.03em"
  title:
    fontFamily: "'Overpass Variable', system-ui, sans-serif"
    fontSize: "1.45rem"
    fontWeight: 750
    lineHeight: 1.2
  lead:
    fontFamily: "'Overpass Variable', system-ui, sans-serif"
    fontSize: "1.2rem"
    fontWeight: 400
    lineHeight: 1.4
  body:
    fontFamily: "'Overpass Variable', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  reading:
    fontFamily: "'Overpass Variable', system-ui, sans-serif"
    fontSize: "1.3rem"
    fontWeight: 780
    lineHeight: 1.2
    fontFeature: "'tnum'"
  label:
    fontFamily: "'Overpass Variable', system-ui, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 400
    lineHeight: 1.5
  strip-label:
    fontFamily: "'Overpass Variable', system-ui, sans-serif"
    fontSize: "0.72rem"
    fontWeight: 600
    lineHeight: 1.15
  code:
    fontFamily: "'Overpass Mono Variable', ui-monospace, monospace"
    fontSize: "0.84rem"
    fontWeight: 400
rounded:
  mark: "2px"
  picture: "4px"
  control: "8px"
  ticket: "10px"
  ring: "50%"
spacing:
  gutter: "clamp(16px, 4vw, 40px)"
  wrap: "1180px"
  rail: "76px"
  rail-phone: "44px"
  strip: "64px"
  control-gap: "12px"
  stack: "18px"
  notice: "24px"
  block: "clamp(40px, 6vw, 72px)"
  control-height: "52px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "0.55em 1.35em 0.45em"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.line-1-cobalt}"
    textColor: "{colors.paper}"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0.55em 1.35em 0.45em"
    height: "52px"
  button-quiet-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  button-light:
    backgroundColor: "{colors.line-5-yellow}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0.55em 1.35em 0.45em"
    height: "52px"
  button-light-hover:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "0.55em 1.35em 0.45em"
    height: "52px"
  button-ghost-hover:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  choice:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0.5em 1.2em 0.4em"
    height: "52px"
  choice-hover:
    backgroundColor: "{colors.paper}"
  choice-checked:
    backgroundColor: "{colors.line-2-vermilion}"
    textColor: "{colors.ink}"
  station-sign:
    backgroundColor: "{colors.line-1-cobalt}"
    textColor: "{colors.paper}"
    typography: "{typography.headline}"
  notice:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "24px"
  notice-works:
    backgroundColor: "{colors.line-5-yellow}"
    textColor: "{colors.ink}"
  ticket:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.ticket}"
    padding: "clamp(18px, 2.6vw, 28px)"
  strip-map:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink-soft}"
    typography: "{typography.strip-label}"
    height: "64px"
---

# Design System: Follow one photo

## Overview

**Creative North Star: "The Line Map"**

The whole site is one transit line. A photograph boards at a large ring, rides five stations, and ends at a terminus where it is handed a ticket. Everything on screen is either the line itself (thick flat strokes, rings, a bar at the end), a station sign (a full-width band in that stop's colour with a heavy name on it), or a reading taken at that station (ruled rows, like a departure board). The system has no second idea; a new screen is a new station on the same line.

The material is enamel signage: flat colour, heavy ink keylines, no gradients, no shadows, no texture. The ground is a cool near-white and almost everything is drawn in one deep navy ink. Six line colours exist, one per stop, and colour only ever means "which stop you are at". Type is a single road-signage family set heavy for names and regular for reading. The visitor's own photograph is the only image, so the interface stays flat and quiet around it.

Density is generous and legible from the back of a classroom: an 18px base, 52px controls, wide ruled rows. On a phone the same line turns vertical and runs down the left edge of every stop.

**Key Characteristics:**
- One route, drawn three times at three scales: the opening map, the sticky strip map, and the rail down each stop.
- Six line colours, one per stop, each owning a full-bleed station sign.
- Stations are paper-filled rings with heavy ink borders; the end of the line is an ink bar.
- One typeface (Overpass) at signage weights, plus its mono for codes.
- Flat throughout: 2px and 3px ink keylines do the work shadows would do.
- Readings are ruled rows with tabular figures, never cards.

## Colors

Cool enamel-white, one navy ink, and six saturated line colours that each belong to exactly one stop. Values are authored in OKLCH and that is the normative form.

### Primary
- **Cobalt, line 1** (`line-1-cobalt`): the first section of the route and the "Hidden data" station sign. Also the single interactive accent outside the stops: primary button hover, the photo ring while a file is dragged over it, the map pin and its inset window, form accent and caret colour.

### Secondary
- **Vermilion, line 2** (`line-2-vermilion`): the "Upload" station; carries ink text, never paper.
- **Green, line 3** (`line-3-green`): the "Machine" station; carries paper text.
- **Magenta, line 4** (`line-4-magenta`): the "Passed along" station; carries paper text. Also the error message colour on the opening map, and the "detail left" series in the pass chart.

### Tertiary
- **Signal Yellow, line 5** (`line-5-yellow`): the "Redrawn" station, and the system's highlighter everywhere else: text selection, face boxes and their numbered tags, the "how it works" notice, the save button on the terminus, the hover fill of the empty photo ring, and the focus outline on ink. Always carries ink text.

### Neutral
- **Ink** (`ink`): all text, all keylines and rules, every ring border, the primary button, and line 6 (the terminus, which is a full ink band).
- **Soft Ink** (`ink-soft`): secondary text only: captions, reading labels, asides, strip-map names, the footer.
- **Enamel Ground** (`ground`): the page and the sticky strip.
- **Paper** (`paper`): the inside of every ring, raised surfaces (notice, ticket), land on the world map, and text on dark line colours and on ink.
- **Placeholder Grey** (`rule`): the fill behind a picture or loupe before it paints, and the "off" squares of the fingerprint grid. Despite its token name it is not used for rules; rules are ink.
- **Water** (`water`): the sea on the world map and its inset. Nothing else.

### Named Rules
**The One Stop, One Colour Rule.** A line colour means a position on the route and nothing else. Each stop sets a local `--line` and `--on-line`; everything inside that stop that needs colour (sign, rail, selected choice, chart series, selected thumbnail) takes it from there. Never pick a line colour for a component because it looks good.

**The Paired Ink Rule.** Every line colour has a fixed text partner: paper on cobalt, green, magenta and ink; ink on vermilion and yellow. Use the pair, never the other one (paper on vermilion is about 3:1 and fails for body text).

**The Yellow And Vermilion Are Not Text Rule.** On the ground, yellow (about 1.3:1) and vermilion (about 2.8:1) are route colour only, always beside an ink-bordered ring and a written stop name. Cobalt, green and magenta clear 4.5:1 on the ground and may colour a short label, as the chart does at stop 4.

## Typography

**Display Font:** Overpass Variable (with system-ui, sans-serif)
**Body Font:** Overpass Variable (with system-ui, sans-serif)
**Label/Mono Font:** Overpass Mono Variable (with ui-monospace, monospace)

**Character:** A road-signage face used the way signage uses it: very heavy and tight for names, plain regular weight for everything you read. One family carries the whole site; the mono appears only for literal machine values (raw coordinates, the ticket number).

The root size is 112.5% (18px), so every rem below is 18px-based.

### Hierarchy
- **Display** (880, clamp(3rem, 8.4vw, 6rem), line-height 0.92, tracking -0.035em): the site title on the opening map. The terminus heading is the same voice one step smaller (880, clamp(2.6rem, 6.4vw, 5rem), 0.94).
- **Headline** (860, clamp(2.1rem, 5.4vw, 4rem), line-height 0.98, tracking -0.03em): the station name on each coloured sign. One per stop.
- **Title** (750, 1.45rem, line-height 1.2): the question or sub-heading inside a stop, and the legend of a choice group.
- **Lead** (400, 1.2rem, line-height 1.4, max 58ch): the sentence under a station name and under the terminus heading. The opening "why" is the same role at 1.12rem / 1.45, max 46ch.
- **Body** (400, 1rem, line-height 1.5, max 68ch): running text. Emphasis inside body copy is weight (650 to 780), never colour.
- **Reading** (780, 1.3rem, line-height 1.2, tabular figures): the measured value in a ruled row. Stop names on the opening map and ticket rows use the neighbouring 800 weight at 1.08rem to 1rem.
- **Label** (400 to 650, 0.9rem to 0.92rem, soft ink): captions, reading labels and notes, asides, footer.
- **Strip label** (600, 0.72rem, line-height 1.15; 800 and ink when current): stop names under the strip map only. This is the smallest text in the system (about 13px).
- **Code** (Overpass Mono, 0.84rem; 600 for the ticket number): raw machine values only.

### Named Rules
**The Sentence Case Rule.** All signage is sentence case at natural tracking. Nothing in the build is uppercased or letter-spaced out; hierarchy comes from weight and size. Large sizes are tracked in (-0.03em to -0.035em), small sizes are left alone.

**The Tabular Rule.** Any number a visitor compares (readings, notes, chart ticks and labels, pass counters under thumbnails) sets `font-variant-numeric: tabular-nums`.

**The Mono Means Literal Rule.** Mono is for a value copied from the machine verbatim. It is never a label style.

## Layout

A single column, 1180px wide at most, with a fluid gutter of clamp(16px, 4vw, 40px). Station signs, the terminus and the strip are full-bleed; their content sits on the same 1180px measure.

Inside every stop, content is indented by the rail (76px; 44px at 760px and below) and a vertical line in the stop's colour runs the full height of the stop at the left of the measure (12px wide; 8px on phones), switching to the sign's text colour where it crosses the sign. A 42px ring (30px on phones) sits on that rail beside the station name. Stops butt directly against each other, so the rail reads as one continuous line changing colour.

Within a stop, blocks are separated by clamp(40px, 6vw, 72px). The working layout is a two-column split, 1.2fr / 1fr by default or even halves, with a clamp(24px, 4vw, 56px) gap, collapsing to one column at 860px. Text and controls stack at 18px; buttons and choices sit 12px (10px for choices) apart and wrap.

The opening map draws the route across a 1200 by 250 field: horizontal runs joined by 45-degree diagonals with rounded joins, stop names alternating above and below. At 860px and below the drawn map is replaced by a vertical version of the same line: the photo ring at 84px with a 10px line dropping out of it, each stop a 26px ring with its name to the right.

The sticky strip map is 64px tall with a 2px ink bottom rule. From 761px up it shows the site name at left and six named rings at right (max 820px). At 760px and below the names are hidden visually, rings keep 44px touch targets, and the name of the current stop is shown at the right instead.

Breakpoints in use: 1080px (ticket stacks its stub underneath), 860px (splits, opening map and terminus go single column), 760px (strip and rail go compact), 480px (reading rows stack label over value).

## Elevation & Depth

Flat. There are no drop shadows, no blurs, no gradients and no translucent layers anywhere in the build. Separation is done with ink keylines (2px rules and control borders, 3px borders on notices, the world map and the ticket perforation) and with full-bleed colour changes between stops.

The only `box-shadow` in the system is a zero-offset, zero-blur 2px ink ring (`0 0 0 2px`) used as a second keyline around yellow face boxes and their numbered tags so they hold on any photograph. The sticky strip sits above content by z-index and its bottom rule, not by shadow.

### Named Rules
**The Flat Enamel Rule.** If something needs to stand off the ground, give it an ink border or a paper fill. Nothing floats.

**The Double Keyline Rule.** A mark that must sit on top of a photograph is yellow with a 2px ink ring outside it, so it survives both light and dark pictures.

## Shapes

Two shape families. The line family is geometric and absolute: perfect circles for stations, square-ended bars for line sections and the terminus, 45-degree bends with round joins on the drawn route. The signage family is rectangular with small, firm corners: pictures and thumbnails at 4px, controls, notices and the map frame at 8px, the ticket at 10px, tiny marks (face box, fingerprint cells) at 2px. No pills, no large radii.

Ring proportions are consistent: border about one fifth of the diameter, always ink, always paper inside unless the state says otherwise. Sizes in use are 20px/4px (strip), 22px/5px (ticket), 26px/6px (phone map, loop list), 42px/8px (stop; 30px/6px on phones) and the photo ring at 8px border (6px on phones).

Line weights step with scale: 6px on the strip, 8px in lists, 10px on the phone map and ticket, 12px on the stop rail (8px on phones), 14 units on the drawn opening map.

Dashed strokes mean "torn or missing": the 3px dashed perforation between ticket and stub, and the 2px dashed outline of a loupe whose patch has been cropped away. Dashes are not used decoratively.

## Components

### Buttons
Signage plates: blunt, heavy, one line of text.
- **Shape:** gently squared corners (8px), 2px border, 52px minimum height, padding 0.55em 1.35em 0.45em (the lighter bottom padding optically centres Overpass), weight 750.
- **Primary:** ink fill, paper text. Hover turns fill and border cobalt. Active nudges down 1px. Disabled drops to 55% opacity.
- **Quiet:** transparent with ink border and text; hover inverts to ink fill, paper text. Used beside a primary for the second option.
- **Light (on ink only):** yellow fill, ink text; hover turns paper. The terminus's primary action.
- **Ghost (on ink only):** transparent with paper border and text; hover inverts to paper fill, ink text.
- **Focus:** 3px ink outline at 3px offset; inside the terminus the outline is yellow.
- **Motion:** colour and transform over 0.18s with the system ease (cubic-bezier(0.16, 1, 0.3, 1)).

### Chips
The platform choice at stop 2 is a radio group dressed as plates.
- **Style:** same 52px height, 8px corners and 2px ink border as a quiet button, weight 750. The legend sits inline at title size.
- **State:** hover fills paper; checked fills with the stop's line colour and its paired text colour; keyboard focus draws the standard 3px ink outline on the plate.

### Cards / Containers
There are no cards. The only boxed containers are:
- **Notice:** paper fill, 3px ink border, 8px corners, 24px padding, 12px internal gap. The "works" variant fills yellow.
- **Picture plate:** an image at 4px corners with a soft-ink caption 10px beneath; no border, no frame.
- **World map:** 3px ink border, 8px corners, water fill, paper land with a 1.5px ink coast; an inset locator at 30% width in the lower right with a 2px border.

### Inputs / Fields
No text inputs exist. The file input is visually hidden and driven by the primary button and by the photo ring itself, which is a circular button showing a line-drawn camera (3px stroke, round joins) and filling yellow on hover. Dropping a file anywhere on the opening map turns the ring's border cobalt and scales it 1.04.

### Navigation
The strip map is the only navigation: six rings on a 6px line, each section coloured for the stop it arrives at. A ring is paper when ahead, filled with its line colour when passed, and ink-filled and scaled 1.25 when it is the current stop, whose name also turns ink at weight 800. Names underline (2px) on hover. Before a photo is chosen the stops are plain text, not links. Ring fill and scale ease over 0.3s.

### Station sign
The signature component. A full-bleed band in the stop's colour with the station name (headline) and one lead sentence, padded clamp(40px, 6vw, 72px) above and clamp(32px, 5vw, 56px) below. The rail passes through it in the sign's text colour, and the stop ring sits on the rail with an extra 4px outline in the sign colour so the rail appears to break around it.

### Readings
Departure-board rows. Each row has a 2px ink rule above, padding 12px 0 10px, a soft-ink label (0.92rem, 650) in a narrow left column and the value (reading style) with an optional soft-ink note beneath it on the right. The list closes with a 2px ink rule. Under 480px label and value stack.

### Ticket
The terminus sits on a full ink band; the ticket is a paper plate (10px corners) split into a main part and a stub by a 3px dashed ink perforation. The main part shows the route in miniature (five 10px colour sections with 22px rings and a 34px ink end bar) and one ruled row per stop, each led by a ring filled with that stop's colour. The stub holds the before and after pictures and a small soft-ink footer with the ticket number in mono. The saved picture of the ticket is drawn from the same colour tokens.

### Route marks
- **Thumbnail track:** 64px square thumbnails at 4px corners with tabular pass numbers beneath; hover shows an ink border, the selected one a border in the stop colour with a 2px ink outline. Wraps on desktop, scrolls sideways at 860px and below.
- **Loop list:** an ordered list drawn as a small vertical line (8px ink) with 26px rings filled yellow.
- **Chart:** drawn as two more lines: 9-unit round-capped strokes, ink for the frame and the stop colour for detail, with paper rings at each measured point and a 3-unit ink baseline.

### Motion
The route on the opening map draws itself once on load, section by section (0.42s each, staggered 0.16s, system ease). Everything else is a short state transition (0.18s on controls, 0.3s on rings). Under reduced motion all transitions and the draw-in are effectively instant and smooth scrolling is off.

## Do's and Don'ts

### Do:
- **Do** treat any new section as a station: give it a line colour through `--line` and `--on-line`, a full-bleed sign, a ring on the rail, and ruled readings.
- **Do** draw stations as paper-filled circles with an ink border about one fifth of the diameter, and end a line with a square ink bar.
- **Do** keep every keyline ink: 2px for rules and controls, 3px for boxed containers.
- **Do** set names heavy (750 to 880) and reading text regular (400), in sentence case.
- **Do** use the fixed text partner for each line colour: paper on cobalt, green, magenta and ink; ink on vermilion and yellow.
- **Do** keep controls at 52px minimum height and strip targets at 44px on phones.
- **Do** set compared numbers in tabular figures and say every charted value in words as well.
- **Do** use yellow as the one highlighter: selection, marks on a photograph, focus on ink, the terminus action.
- **Do** honour reduced motion: the route appears already drawn.

### Don't:
- **Don't** add drop shadows, blurs, gradients or translucent overlays; the system is flat and the only box-shadow is a zero-offset 2px ink ring.
- **Don't** use a line colour outside its own stop for decoration, or introduce a seventh colour.
- **Don't** set text in yellow or vermilion on the ground or on paper, or paper text on vermilion or yellow.
- **Don't** wrap readings in cards or tinted panels; they are ruled rows on the ground.
- **Don't** round corners past 10px or make pill-shaped controls; circles are reserved for stations and their tags.
- **Don't** bring in a second typeface, or use the mono for anything that is not a literal machine value.
- **Don't** use dashed strokes as ornament; dashed means torn off or missing.
- **Don't** frame or decorate the visitor's photograph beyond a 4px corner; marks placed on it are yellow with an ink ring.
