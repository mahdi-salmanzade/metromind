# Metromind

A 3D mind map drawn as a metro map. Thoughts are stations, topics are coloured lines, and levels stack so you can tilt and orbit the whole network.

**Try it:** https://claude.ai/artifact/G51uhAssa5KocSD17i3WLU

## What it does

- Add, rename, recolour, connect, move and delete stations, with undo and redo.
- Put stations on different levels and orbit the map in 3D.
- Your map is saved in your own browser. Nothing goes to a server.
- Share a map as a link. The link holds the whole map, and whoever pastes it in gets their own copy.

## How it is built

`mindmap.html` is the whole app: one file, no build step, no framework. It draws on a 2D canvas with its own perspective camera. Open the file in a browser to run it.

## Folder guide

- `mindmap.html`: the app.
- `tests/`: sharing tests. See `tests/README.md`.
- `PRODUCT.md`, `DESIGN.md`, `.impeccable/`: product and design records.
- `designs/` and `index.html`: the four early prototypes and the page used to choose between them.
