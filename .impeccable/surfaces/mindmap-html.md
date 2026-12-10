---
version: 1
slug: "mindmap-html"
primary_target: "mindmap.html"
related_targets: []
---

Scope: `mindmap.html`, the whole product, a single-file 3D mind map shipped as a Claude artifact. Visitor mode: Experience.

Audience and job: anyone arriving from claude.ai/explore. They add a first thought within seconds with no instructions, build a map of their own, and want to show it to someone. Constraints: one HTML file, artifact sandbox, touch first class, private map per visitor.

Chosen by the user from four working prototypes. Memorable moment: a flat metro diagram tilts and turns out to be three-dimensional.

Unresolved: durable per-person storage beyond the browser, and a way to share or export a map.

## Direction contract

THESIS: A mind map is a transit system. Branches are lines, thoughts are stations, and the diagram everyone can already read becomes a 3D structure of stacked levels. It refuses the category default of glowing nodes floating in dark space.

OWN-WORLD: Cool white enamel-sign ground, black ink, six flat saturated line colours (red, blue, yellow, green, violet, orange). Thick tubes routed only at 0, 45 and 90 degrees with rounded corners and a white gap at crossings. White disc stations with a black ring, capsule junctions, thin grey risers between levels, dashed black walkways for cross links. Barlow Condensed for signs, Barlow Semi Condensed for station names. No gradients, glow, or lighting.

STORY: The visitor recognises a metro map, sees it tilt into depth, taps a station, and extends a line with their own thought. Add, rename, recolour, emoji, connect, change level, delete, undo and redo all have a working control.

FIRST VIEWPORT: The sample network fills the view, opening near top-down and tilting into perspective inside three seconds. A black wayfinding strip holds undo, redo, recentre and new map on the left edge on desktop and the bottom edge on phones. A line legend sits top right on desktop and as a top chip row on phones. The primary action is tapping a station, which opens its row of round pictogram actions with add first.

FORM: Transit diagram, third on the ordered list of seven; the user picked it over the rolled assignment after trying working prototypes. seed:1748c4dcd6dcdd46. Signature interaction: adding a station draws the line on along its heading. Motion grammar: the opening tilt, a slow sway that reveals levels, and drawn-on strokes.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
