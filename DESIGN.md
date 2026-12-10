---
name: 3D Mind Map
description: A mind map drawn as a metro diagram that tilts into three dimensions.
colors:
  ink: "#0A0D14"
  ground: "#FFFFFF"
  line-red: "#E4262D"
  line-blue: "#0B6FD6"
  line-yellow: "#FFC600"
  line-green: "#00A859"
  line-violet: "#8A3FCF"
  line-orange: "#FF7F11"
  ink-raised: "#222836"
  stop-red: "#C71C23"
  hair: "#D5DBE6"
  wash: "#EEF2F8"
  deck-wash: "#F0F3FA"
  deck-edge: "#C7CFDD"
  deck-wash-active: "#E5ECF7"
  deck-edge-active: "#8D9AB2"
  riser: "#9BA5B6"
  placeholder: "#5A6372"
typography:
  sign:
    fontFamily: "Barlow Condensed, Arial Narrow, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.08em"
  sign-title:
    fontFamily: "Barlow Condensed, Arial Narrow, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "0.08em"
  sign-quiet:
    fontFamily: "Barlow Condensed, Arial Narrow, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.08em"
  level-tile:
    fontFamily: "Barlow Condensed, Arial Narrow, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.02em"
  station:
    fontFamily: "Barlow Semi Condensed, Arial Narrow, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: 1.15
  helper:
    fontFamily: "Barlow Semi Condensed, Arial Narrow, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: 1.25
rounded:
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "14px"
  full: "999px"
spacing:
  xs: "4px"
  sm: "6px"
  md: "8px"
  lg: "12px"
  xl: "16px"
  target: "44px"
  strip: "60px"
components:
  strip:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    width: "{spacing.strip}"
    padding: "12px 0"
  strip-button:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    rounded: "{rounded.md}"
    width: "48px"
    height: "52px"
  strip-button-hover:
    backgroundColor: "{colors.ink-raised}"
  action-button:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    rounded: "{rounded.full}"
    size: "{spacing.target}"
  action-button-hover:
    backgroundColor: "{colors.ink-raised}"
  action-button-pressed:
    backgroundColor: "{colors.line-blue}"
  action-button-danger:
    backgroundColor: "{colors.line-red}"
    textColor: "{colors.ground}"
    rounded: "{rounded.full}"
    size: "{spacing.target}"
  action-button-danger-hover:
    backgroundColor: "{colors.stop-red}"
  legend:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    width: "240px"
  legend-row:
    textColor: "{colors.ink}"
    typography: "{typography.station}"
    rounded: "{rounded.sm}"
    height: "{spacing.target}"
    padding: "0 10px"
  legend-row-hover:
    backgroundColor: "{colors.wash}"
  legend-row-current:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
  sign:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    typography: "{typography.sign}"
    rounded: "{rounded.full}"
    padding: "11px 20px 10px"
  sign-quiet:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    typography: "{typography.sign-quiet}"
    rounded: "{rounded.full}"
    padding: "7px 13px 6px"
  sign-quiet-warn:
    backgroundColor: "{colors.stop-red}"
    textColor: "{colors.ground}"
  confirm-button-go:
    backgroundColor: "{colors.stop-red}"
    textColor: "{colors.ground}"
    typography: "{typography.sign}"
    rounded: "{rounded.full}"
    height: "{spacing.target}"
    padding: "0 12px"
  confirm-button-keep:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    typography: "{typography.sign}"
    rounded: "{rounded.full}"
    height: "{spacing.target}"
    padding: "0 12px"
  panel:
    backgroundColor: "{colors.ground}"
    rounded: "{rounded.xl}"
    padding: "{spacing.md}"
  swatch:
    rounded: "{rounded.full}"
    size: "{spacing.target}"
  label-editor:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    typography: "{typography.station}"
    rounded: "{rounded.md}"
    width: "236px"
    height: "42px"
    padding: "0 12px"
  level-tile:
    textColor: "{colors.ground}"
    typography: "{typography.level-tile}"
    rounded: "{rounded.sm}"
    width: "34px"
    height: "26px"
  level-tile-active:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
---

# Design System: 3D Mind Map

## Overview

**Creative North Star: "The Enamel Network Map"**

Everything on screen is either the diagram or a sign bolted next to it. The diagram is a transit map: thick flat tubes in six saturated line colours, white station discs ringed in black, capsule interchanges, all on a cool white ground. The signs are black enamel plates with white condensed capitals and a thin white inset keyline, the way a platform sign is made. There is no third kind of surface. No cards, no soft panels, no chrome that is not a sign.

Depth comes from geometry, not from light. The map opens almost top-down, tilts into perspective, then sways slowly so stacked levels read as stacked. Each level sits on a pale deck traced around its own tubes, thin grey risers join the levels, and a faint 5-unit grid marks the active deck. Nothing glows, nothing is lit, nothing fades through a gradient. The category default of luminous nodes floating in dark space is the thing this world refuses.

The interface is dense where the map is and silent elsewhere. Controls are icon-only pictograms at 44px or larger; words appear only as short sign text and as station names the visitor wrote.

**Key Characteristics:**
- Flat colour only: solid fills, solid strokes, zero-blur rings.
- Two materials: white enamel ground and black enamel sign.
- Six line colours carry meaning; ink and white carry everything else.
- Routes run at 0, 45 and 90 degrees with filleted corners and a white casing where they cross.
- Condensed type throughout; capitals and tracking belong to signs only.
- Every control is a round or capsule pictogram with a 44px minimum target.

## Colors

Black ink on white enamel, with six flat line colours that are the only chroma in the system.

### Primary
- **Sign Black** (`ink`, #0A0D14): the wayfinding strip, sign plates, action buttons, station rings, panel and legend borders, all text. A blue-leaning near-black, never pure #000.
- **Enamel White** (`ground`, #FFFFFF): the page, station discs, panels, the casing gap where tubes cross, text and pictograms on ink.

### Secondary
The line palette. One colour per branch, chosen from the colour panel in this order. A line's roundel numeral is its position in the legend, not its colour.
- **Line Red** (`line-red`, #E4262D): also the destructive action button.
- **Line Blue** (`line-blue`, #0B6FD6): also focus on light surfaces and the pressed state of a toggle action.
- **Line Yellow** (`line-yellow`, #FFC600): also focus on ink surfaces and the text selection colour.
- **Line Green** (`line-green`, #00A859): line colour only.
- **Line Violet** (`line-violet`, #8A3FCF): line colour only.
- **Line Orange** (`line-orange`, #FF7F11): line colour only.

### Tertiary
- **Stop Red** (`stop-red`, #C71C23): the deeper red for hover on the destructive button, the confirming button of a destructive prompt, and the storage warning sign.

### Neutral
- **Raised Ink** (`ink-raised`, #222836): hover on any ink control.
- **Hairline** (`hair`, #D5DBE6): resting border of emoji buttons and mobile legend chips.
- **Wash** (`wash`, #EEF2F8): hover fill on legend rows.
- **Deck Wash / Deck Edge** (`deck-wash`, `deck-edge`): the pale platform under each level's tubes and its outline.
- **Active Deck Wash / Edge** (`deck-wash-active`, `deck-edge-active`): the same platform for the level in focus, one step darker.
- **Riser Grey** (`riser`, #9BA5B6): the thin verticals between levels and drop lines to the deck.
- **Placeholder** (`placeholder`, #5A6372): placeholder text in the label editor only.

### Named Rules
**The Six Lines Rule.** Chroma means "this is a line". The six line colours appear on tubes, station pips, roundels and swatches. In chrome they are borrowed for exactly three jobs: red for destroy, blue for focus and pressed on white, yellow for focus on ink.

**The Readable Roundel Rule.** A numeral on a line colour is white on red, blue and violet, and ink on yellow, green and orange.

**The Two Focus Rule.** Focus is a 3px solid outline: `line-blue` on white surfaces, `line-yellow` on ink surfaces. Never one colour for both.

## Typography

**Display Font:** Barlow Condensed (with Arial Narrow, system-ui, sans-serif), weights 600 and 700 loaded, 700 used.
**Body Font:** Barlow Semi Condensed (with Arial Narrow, system-ui, sans-serif), weights 500, 600, 700.

**Character:** One superfamily at two widths. The condensed cut speaks in capitals as signage; the semi condensed cut carries the words people write, in sentence case, at a width that still fits beside a station.

### Hierarchy
- **Sign Title** (700, 18px, 1.1, 0.08em, uppercase): the question on a confirm sign.
- **Sign** (700, 16px, 1, 0.08em, uppercase): hint and banner signs, confirm buttons. The legend heading uses the same voice at 15px and 0.09em.
- **Sign Quiet** (700, 13px, 1, 0.08em, uppercase): status chips such as the example and storage notices.
- **Level Tile** (700, 14px, 1, 0.02em): level codes (B1, G, 1, 2) in the strip and on the canvas; roundel numerals use the same face.
- **Station** (600, 17px, 1.15): legend rows and the label editor. On the canvas, station names use this face at a base of 14 to 18px scaled to viewport height (13px at 860px wide and under), weight 600; the root is 1.22x at 700; the selected station is 1.36x at 700 and may wrap to three lines.
- **Helper** (500, 15px, 1.25): the one line of explanation under a confirm title.

### Named Rules
**The Sign Voice Rule.** Uppercase with 0.08em tracking is reserved for Barlow Condensed on a sign plate. Station names and helper text are never uppercased or tracked.

**The Halo Rule.** Canvas labels sit on a 95 percent white rounded plate (5px radius) so they stay legible over tubes and decks. No text outline, no text shadow.

## Layout

A full-viewport canvas with fixed signage on its edges. Nothing scrolls except the legend list.

- **Desktop:** the wayfinding strip is a 60px ink column on the left edge, full height, with actions at the top and level tiles at the bottom. The legend is a 240px bordered plate 16px from the top right. Hint signs sit centred over the map area 26px from the bottom, offset by half the strip width. Station actions float as a row above the selected station.
- **860px and under:** the strip becomes a 64px bar on the bottom edge with buttons 64 by 56px and vertical dividers; level tiles are hidden. The legend becomes a full-width top row of scrolling capsule chips with a 2px ink bottom rule. Station actions dock centred 70px from the bottom, panels at 122px, signs lift to clear them.
- **Narrow phones:** the emoji grid drops from 7 to 6 columns at 389px; the action row gap tightens from 6px to 3px at 359px.
- **Rhythm:** gaps of 6px between sibling controls, 8px panel padding, 12px inside plates, 16px from viewport edges. Every interactive target is 44px or larger.

The map itself is laid out in world units: stations step 5 units along a line (3.5 on the diagonal), levels are 4 units apart, corners are filleted at 1.25, and headings are restricted to eight compass directions.

## Elevation & Depth

Flat. There are no blurred shadows, no glows, no gradients and no lighting anywhere in the build. Depth is carried by three things: real perspective on the canvas, overlap separated by a white casing, and stacked level decks joined by risers.

`box-shadow` is used only as a zero-offset, zero-blur ring, never as a shadow.

### Shadow Vocabulary
- **Sign keyline** (`inset 0 0 0 1.5px ink, inset 0 0 0 3px rgba(255,255,255,.85)`): the white inset line on every ink sign plate.
- **Button casing** (`0 0 0 2px ground, inset 0 0 0 1.5px ink, inset 0 0 0 3px rgba(255,255,255,.8)`): action buttons; the outer white ring separates the button from the map beneath it, the same job the casing does at a tube crossing.
- **Selected ring** (`0 0 0 3px ground, 0 0 0 6px ink`): the chosen colour swatch.
- **Editing ring** (`0 0 0 3px ground, 0 0 0 6px line-blue`): the label editor.

### Named Rules
**The Casing Rule.** When one thing passes over another, a band of ground white separates them: tubes at crossings, buttons over the map, rings around a selection. Separation is never done with blur or transparency.

**The Geometry Rule.** If something needs to read as higher or nearer, move it in the 3D model. Do not fake it with a shadow.

## Shapes

Circles and capsules on straight runs. Stations are discs with an ink ring and a centre pip in the line colour; interchanges and the root are capsules holding one pip per line; a line's last station carries a short ink terminus bar across the tube. Tubes are constant-width strokes that turn only at 45 and 90 degrees through rounded fillets.

Chrome follows the same vocabulary: round 44px buttons, full capsule signs and chips, and softly rounded plates (6px for rows and tiles, 8px for strip buttons and the editor, 10px for the legend and the strip keyline, 14px for panels). Borders are solid ink at 2px on plates and 3px on swatches; hairline borders are 2px in `hair`. Dashes are a meaning, not a decoration: a dashed ink stroke is a walkway (cross link) or something not yet committed (a connection being drawn, a station being placed, a candidate target). Nothing settled is dashed except a walkway.

Pictograms are 24px line icons drawn at 2.2px stroke with round caps and joins, from an inline SVG sprite.

## Components

### Wayfinding Strip
The one permanent ink surface. Ink fill, 60px wide, with a 1.5px white keyline inset 4px at 10px radius. Buttons are 48 by 52px, white pictogram on ink, separated by a 1px rule of white at 22 percent.
- **Hover:** `ink-raised`. **Active:** scale to 0.92. **Focus:** 3px `line-yellow` outline, inset.
- **Unavailable:** the pictogram drops to 36 percent opacity and hover does nothing; the button stays focusable.
- **Level tiles:** 34 by 26px, 1.5px outline of white at 50 percent; the active level is a solid white tile with ink text.

### Action Buttons
Round 44px ink pictograms that appear in a row beside the selected station, add first, delete last.
- **Shape:** full circle with the button casing ring.
- **Hover:** `ink-raised`. **Active:** scale to 0.9. **Focus:** 3px `line-blue` outline, offset 3px.
- **Pressed (panel open or mode on):** `line-blue` fill.
- **Danger:** `line-red` fill, `stop-red` on hover.

### Signs
Capsule ink plates with the sign keyline and sign type. Used for the hint at the bottom and the mode banner at the top. They do not take input.
- **Quiet:** white capsule, 2px ink border, smaller type, no keyline; for passive status.
- **Quiet warn:** `stop-red` fill, white text.
- **Confirm:** the same ink plate at 18px radius, up to 320px wide, holding a sign title, one helper line and two capsule buttons side by side: the destructive choice in `stop-red`, the safe choice in white with ink text, both with a 2px white border. Focus is `line-yellow`.
- **Motion:** signs leave by fading and dropping 8px over 350ms.

### Legend
A white plate with a 2px ink border and an ink header strip in sign type. Each row is a 44px button: a 28px roundel (line colour disc, ink ring, numeral), then the line's emoji and name in station type, truncated with an ellipsis.
- **Hover:** `wash`. **Current:** ink fill, white text. **Focus:** `line-blue`, or `line-yellow` on the current row.
- **Mobile:** rows become capsule chips with a 2px `hair` border, ink when current.

### Panels and Swatches
Popovers anchored to the action row: white, 2px ink border, 14px radius, 8px padding, a grid of 44px circles with 6px gaps (6 colours, 5 emoji columns on desktop, 2 level buttons).
- **Colour swatch:** line-colour disc with a 3px ink border; selected adds the selected ring.
- **Emoji button:** white disc, 2px `hair` border, ink on hover, ink with a 2px ink ring when selected.
- **Level button:** ink disc with white pictogram; 30 percent opacity when unavailable.

### Label Editor
A white field 236 by 42px with a 2.5px ink border, 8px radius and station type, placed over the station being named. It always wears the editing ring; there is no separate focus state because it is only visible while focused.

### The Map (signature)
Drawn on canvas with the same tokens.
- **Tubes:** line colour, round joins, white casing either side.
- **Stations:** white disc, ink ring, line-colour pip; capsule for the root and interchanges.
- **Walkways:** dashed ink on a white casing.
- **Risers and drops:** 1.2 to 1.3px `riser` grey.
- **Decks:** `deck-wash` with a `deck-edge` outline; the active level uses the darker pair and shows the grid.
- **Selection:** a double ink ring around the station and a small ink train that runs the route to it.
- **Hover:** a single ring of ink at 32 percent.
- **Motion:** the opening holds flat for 0.45s then tilts over 2.35s; a slow sway follows; a new line segment draws on over 560ms; a new station pops in over 240ms with slight overshoot. Chrome transitions are 150ms on `cubic-bezier(.16,1,.3,1)`. With reduced motion the map opens already tilted, does not sway, and the train is not drawn.

## Do's and Don'ts

### Do:
- **Do** build every new control as a sign or a pictogram: ink fill, white content, the inset white keyline, 44px minimum.
- **Do** keep chroma for lines. A new accent need is met by ink, white, or one of the three borrowed jobs in the Six Lines Rule.
- **Do** separate overlapping elements with a band of ground white (the Casing Rule).
- **Do** use `box-shadow` only as a zero-blur, zero-offset ring.
- **Do** set sign text in Barlow Condensed 700, uppercase, 0.08em; set anything a person wrote in Barlow Semi Condensed, sentence case.
- **Do** use `line-blue` focus on white and `line-yellow` focus on ink, 3px solid.
- **Do** route at 0, 45 and 90 degrees with rounded corners, on the canvas and in any diagram drawn for this product.
- **Do** honour reduced motion by landing on the final pose, as the build does.

### Don't:
- **Don't** add gradients, glow, blur, drop shadows or lighting. The build has none.
- **Don't** put the map on a dark ground or make stations luminous.
- **Don't** introduce a seventh hue, a tint of a line colour, or a grey text colour for hierarchy; hierarchy is weight and size in ink.
- **Don't** use a dashed stroke for anything settled other than a walkway; dashes otherwise mean "not yet committed".
- **Don't** uppercase or track station names, legend rows or helper text.
- **Don't** add cards, soft panels or translucent surfaces; the only containers are sign plates and ink-bordered white plates.
- **Don't** label a pictogram with visible text in the strip or action row; the name lives in `aria-label` and `title`.
