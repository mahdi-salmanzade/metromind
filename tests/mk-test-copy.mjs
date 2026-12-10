// Writes a copy of mindmap.html with the window.__mm test hook injected, and prints its path. Usage: node mk-test-copy.mjs [out.html]
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
export const SRC = process.env.MM_HTML || new URL('../mindmap.html', import.meta.url).pathname;
const HOOK = `
// test hook for headless checks: state, projected positions, render cost. Removed before shipping.
window.__mm = {
  age: () => performance.now() - t0,
  state: () => ({ map, sel, mode, auto, gest: gest && gest.type, ptrs: ptrs.size, cam: { ...cam }, W, Hh, edit: !!edit, panel, store, confirming, gd, nLevels }),
  screen: id => { const P = NP.get(id); return P ? { x: P.x, y: P.y, r: P.r } : null; },
  labels: () => labelRects.map(r => ({ id: r.id, x: r.x, y: r.y, w: r.w, h: r.h, tc: r.tc, og: r.og })),
  tether: () => tether && tether.slice(),
  links: () => geo.links.map(l => ({ a: l.a, b: l.b, pts: l.poly.pts })),
  tags: () => tagRects.map(r => ({ l: r.l, x: r.x, y: r.y, w: r.w, h: r.h })),
  rest: () => ({ ...REST }),
  fit: (th, ph, k) => fitFor(th, ph, mapPoints(), k),
  ghost: () => ghost && { x: ghost.P.x, y: ghost.P.y },
  edges: () => geo.edges.size,
  bench: n => { const t = performance.now(); for (let i = 0; i < n; i++) render(performance.now()); return { ms: (performance.now() - t) / n, items: list.length }; }
};
// share additions
{ const s0 = window.__mm.state; window.__mm.state = () => ({ ...s0(), askKind, signId: signEl && signEl.id, fromSample, edited, undo: hist.canUndo(), pending: !!pendingShared }); window.__mm.booted = () => booted; }
`;
export function build(out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mmcopy-')), 'mm.html')) {
  const html = fs.readFileSync(SRC, 'utf8'), end = html.lastIndexOf('})();');
  fs.writeFileSync(out, html.slice(0, end) + HOOK + html.slice(end));
  return out;
}
if (process.argv[1] === new URL(import.meta.url).pathname) console.log(build(process.argv[2]));
