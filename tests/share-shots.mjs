// Screenshots of the share sign states at 1440x900 and 390x844. Usage: node share-shots.mjs [outDir]
import fs from 'node:fs';
import { launch } from './cdp.mjs';
import { build, SRC } from './mk-test-copy.mjs';
const OUT = process.argv[2] || new URL('../.impeccable/review/', import.meta.url).pathname; fs.mkdirSync(OUT, { recursive: true });
const URL = 'file://' + build();
const MM = new Function(fs.readFileSync(SRC, 'utf8').match(/<script id="logic">([\s\S]*?)<\/script>/)[1] + '\nreturn MM;')();
const theirs = { version: 1, nodes: [
  { id: 't0', label: 'Reading list', color: 2, emoji: '📚', parent: null, pos: [0, 0, 0] }, { id: 't1', label: 'Novels', color: 1, emoji: null, parent: 't0', pos: [8, 0, 0] },
  { id: 't2', label: 'Essays', color: 3, emoji: '💡', parent: 't0', pos: [0, 0, 7] }, { id: 't3', label: 'Poetry', color: 3, emoji: null, parent: 't2', pos: [0, 4, 12] }], links: [] };
const code = await MM.encodeShare(theirs);
for (const [tag, w, h, mobile] of [['desktop', 1440, 900, false], ['mobile', 390, 844, true]]) {
  const b = await launch({ w, h, mobile });
  const rect = sel => b.eval(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  const press = async sel => { const r = await rect(sel); if (mobile) { await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x, y: r.y, id: 1 }] }); await b.sleep(40); await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); } else await b.click(r.x, r.y); await b.sleep(350); };
  const load = async local => { await b.goto(URL); if (local) { await b.eval(`localStorage.setItem('mindmap3d.v1', ${JSON.stringify(JSON.stringify(local))})`); await b.goto(URL); } await b.sleep(3600); };
  await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.resolve() } });` });
  await load(null);
  await press('#bShare'); await b.shot(OUT + `share-${tag}-open.png`);
  await press('#sCopy'); await b.shot(OUT + `share-${tag}-copied.png`); await b.sleep(1800);
  await b.eval(`document.getElementById('sPaste').focus()`); await b.type('not a link'); await press('#sOpen'); await b.sleep(200); await b.shot(OUT + `share-${tag}-error.png`);
  await load(MM.sampleMap());
  await press('#bShare'); await b.eval(`document.getElementById('sPaste').focus()`); await b.type(code); await press('#sOpen'); await b.sleep(300); await b.shot(OUT + `share-${tag}-confirm.png`);
  console.log(tag, 'errors', b.consoleErrors()); await b.close();
}
console.log(fs.readdirSync(OUT).filter(f => f.startsWith('share-')).join('\n'));
