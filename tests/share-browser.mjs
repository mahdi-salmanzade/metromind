// Sharing in a real (headless) Chrome: the sign, the link, paste-open, hash-open, errors, phone layout.
// Usage: node share-browser.mjs        (needs Google Chrome; MM_HTML=path overrides the page)
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { launch } from './cdp.mjs';
import { build, SRC } from './mk-test-copy.mjs';

const PAGE = build(), URL = 'file://' + PAGE, PUBLIC = 'https://claude.ai/artifact/G51uhAssa5KocSD17i3WLU';
const MM = new Function(fs.readFileSync(SRC, 'utf8').match(/<script id="logic">([\s\S]*?)<\/script>/)[1] + '\nreturn MM;')();
let pass = 0, fail = 0; const live = new Set();       // browsers still open: a failing case must not leave Chrome running
const t = async (name, fn) => { if (process.env.ONLY && !name.includes(process.env.ONLY)) return; try { await fn(); pass++; console.log('ok  ', name); } catch (e) { fail++; process.exitCode = 1; console.log('FAIL', name, '\n   ', (e.stack || e.message).split('\n').slice(0, 4).join('\n    ')); } finally { for (const b of [...live]) await b.close(); } };

const theirs = { version: 1, nodes: [
  { id: 't0', label: 'Zebra plan', color: 2, emoji: '🦓', parent: null, pos: [0, 0, 0] }, { id: 't1', label: 'Café 東京', color: 1, emoji: null, parent: 't0', pos: [8, 0, 0] },
  { id: 't2', label: 'Plan B', color: 3, emoji: '💡', parent: 't0', pos: [0, 0, 7] }, { id: 't3', label: 'Deep', color: 3, emoji: null, parent: 't2', pos: [0, 4, 12] }], links: [['t1', 't3']] };
const mine = { version: 1, nodes: [
  { id: 'm0', label: 'My own map', color: 0, emoji: '🏠', parent: null, pos: [0, 0, 0] }, { id: 'm1', label: 'Mine one', color: 4, emoji: null, parent: 'm0', pos: [8, 0, 0] }, { id: 'm2', label: 'Mine two', color: 5, emoji: null, parent: 'm1', pos: [16, 0, 0] }], links: [] };
const labels = m => m.nodes.map(n => n.label).sort();

async function open({ w = 1440, h = 900, mobile = false, url = URL, local = null, init = null } = {}) {
  const b = await launch({ w, h, mobile }); live.add(b); const close = b.close; b.close = async () => { live.delete(b); await close(); };
  if (init) await b.send('Page.addScriptToEvaluateOnNewDocument', { source: init });
  if (local) { await b.goto(URL); await b.eval(`localStorage.setItem('mindmap3d.v1', ${JSON.stringify(JSON.stringify(local))})`); }
  await b.goto(url); await b.sleep(900);
  b.st = () => b.eval('window.__mm.state()');
  b.q = (sel, prop) => b.eval(`(()=>{const e=document.querySelector(${JSON.stringify(sel)}); return e ? ${prop} : null})()`);
  b.rect = sel => b.eval(`(()=>{const e=document.querySelector(${JSON.stringify(sel)}); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,left:r.left,right:r.right,top:r.top,bottom:r.bottom,w:r.width,h:r.height}})()`);
  b.clickEl = async sel => { const r = await b.rect(sel); await b.click(r.x, r.y); await b.sleep(250); };
  b.active = () => b.eval('document.activeElement && document.activeElement.id');
  b.press = async (key, vk, text) => { await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key, code: key, windowsVirtualKeyCode: vk, text }); await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key, code: key, windowsVirtualKeyCode: vk }); await b.sleep(150); };
  b.paste = async text => { await b.eval(`document.getElementById('sPaste').focus()`); await b.type(text); await b.sleep(100); };
  b.live = () => b.eval(`document.getElementById('live').textContent`);
  b.saved = () => b.eval(`JSON.parse(localStorage.getItem('mindmap3d.v1'))`);
  b.settle = async () => { let last = ''; for (let i = 0; i < 40; i++) { const c = JSON.stringify(await b.eval('window.__mm.state().cam')); if (c === last) return; last = c; await b.sleep(150); } };
  return b;
}
const onTop = (b, id) => b.eval(`(() => { const e = document.getElementById('${id}'), r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!t && (t === e || e.contains(t)); })()`);
const ENTER = (b) => b.press('Enter', 13, '\r'), ESC = b => b.press('Escape', 27), TAB = b => b.press('Tab', 9);
const codeOf = m => MM.encodeShare(m);

// ---------------------------------------------------------------- the sign
await t('share sign: opens and closes by mouse (button, Close, Escape, map click); one sign at a time', async () => {
  const b = await open();
  let s = await b.st(); assert.equal(s.confirming, false);
  assert.equal(await b.q('#bShare', 'e.getAttribute("aria-label")'), 'Share this map');
  await b.clickEl('#bShare'); s = await b.st();
  assert.equal(s.confirming, true); assert.equal(s.signId, 'share'); assert.equal(await b.q('#bShare', 'e.getAttribute("aria-expanded")'), 'true');
  assert.equal(await b.q('#share', '!e.hidden'), true); assert.equal(await b.q('#confirm', '!e.hidden'), false);
  assert.equal(await b.active(), 'sCopy', 'focus lands on the Copy button');
  assert.equal(await b.q('#share h2, #sTitle', 'e.textContent'), 'Share this map');
  assert.equal(await b.q('#sText', 'e.textContent'), 'Send the link. They open it, select Share and paste it in to get their own copy.');
  assert.equal(await b.q('#hint', 'getComputedStyle(e).display'), 'none', 'the hint sign steps aside');
  await b.clickEl('#bShare'); s = await b.st(); assert.equal(s.confirming, false, 'the Share button toggles'); assert.equal(await b.q('#bShare', 'e.getAttribute("aria-expanded")'), 'false');
  assert.equal(await b.active(), 'bShare', 'focus goes back to the button');
  await b.clickEl('#bShare'); await b.clickEl('#sClose'); s = await b.st(); assert.equal(s.confirming, false); assert.equal(await b.active(), 'bShare');
  await b.clickEl('#bShare'); await ESC(b); s = await b.st(); assert.equal(s.confirming, false, 'Escape closes'); assert.equal(await b.active(), 'bShare');
  await b.clickEl('#bShare'); await b.click(900, 300); await b.sleep(250); s = await b.st(); assert.equal(s.confirming, false, 'a click on the map closes it');
  // only one of the two signs at a time: New map while Share is open swaps them (sample untouched, so edit first to give New map something to ask about)
  await b.eval(`document.getElementById('bShare').click()`); await b.sleep(300);
  await b.eval(`document.getElementById('bNew').click()`); await b.sleep(300); s = await b.st();
  assert.equal(s.confirming, false, 'an untouched example has nothing to ask about: New map just starts, and the share sign is gone');
  assert.equal(await b.q('#share', '!e.hidden'), false);
  assert.deepEqual(b.consoleErrors(), []); await b.close();
});
await t('share sign: keyboard. Enter opens, focus order, Escape from inside a field, Enter in the paste field opens the map', async () => {
  const b = await open();
  await b.eval(`document.getElementById('bShare').focus()`); await ENTER(b); await b.sleep(300);
  let s = await b.st(); assert.equal(s.signId, 'share'); assert.equal(await b.active(), 'sCopy');
  const order = [await b.active()]; for (let i = 0; i < 3; i++) { await TAB(b); order.push(await b.active()); }
  console.log('     tab order from Copy:', order.join(' > ')); assert.deepEqual(order.slice(0, 4), ['sCopy', 'sPaste', 'sOpen', 'sClose']);
  await b.eval(`document.getElementById('sPaste').focus()`); await b.type('abc'); await ESC(b); s = await b.st();
  assert.equal(s.confirming, false, 'Escape inside the field closes the sign'); assert.equal(await b.active(), 'bShare');
  await b.eval(`document.getElementById('bShare').focus()`); await ENTER(b); await b.sleep(300);
  await b.paste('Look: ' + PUBLIC + '#' + await codeOf(theirs) + ' ok'); await ENTER(b); await b.sleep(500); s = await b.st();
  assert.equal(s.confirming, false); assert.deepEqual(labels(s.map), labels(theirs), 'Enter in the paste field opens the shared map');
  assert.deepEqual(b.consoleErrors(), []); await b.close();
});

// ---------------------------------------------------------------- the link
await t('the field holds PUBLIC_URL#code, and the code decodes to the map on screen (sample, then after an edit)', async () => {
  const b = await open();
  await b.clickEl('#bShare');
  let v = await b.q('#sLink', 'e.value'); assert.ok(v.startsWith(PUBLIC + '#mm1'), v.slice(0, 60));
  assert.equal(await b.q('#sLink', 'e.readOnly'), true);
  assert.match(v.slice(PUBLIC.length + 1), /^mm1[cu]-[0-9A-Za-z]+$/);
  let s = await b.st(), back = await MM.decodeShare(v); assert.deepEqual(labels(back), labels(s.map)); assert.equal(back.nodes.length, 18); assert.equal(back.links.length, 2);
  console.log('     sample link length:', v.length, 'chars');
  await b.clickEl('#sClose');
  // edit: add a station through the UI, name it, then share again
  await b.settle(); const p = await b.eval(`window.__mm.screen('market')`); await b.click(p.x, p.y); await b.sleep(400);
  await b.clickEl('[data-act="add"]'); await b.type('Fado night'); await ENTER(b); await b.sleep(500);
  await b.clickEl('#bShare'); v = await b.q('#sLink', 'e.value'); back = await MM.decodeShare(v);
  assert.equal(back.nodes.length, 19); assert.ok(labels(back).includes('Fado night'), 'the link carries the edit');
  s = await b.st(); assert.deepEqual(labels(back), labels(s.map));
  // a change under an open sign closes it (Undo), so a stale link is never copied
  await b.clickEl('#bUndo'); s = await b.st(); assert.equal(s.confirming, false, 'Undo closes the share sign'); assert.equal(s.map.nodes.length, 18);
  assert.deepEqual(b.consoleErrors(), []); await b.close();
});
await t('Copy link: success reads "Copied" for about 1.6 s and announces; refusal selects the field and shows the key hint', async () => {
  const b = await open({ init: `window.__copied = null; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: t => { window.__copied = t; return window.__refuse ? Promise.reject(new Error('denied')) : Promise.resolve(); } } }); document.execCommand = () => { window.__exec = (window.__exec || 0) + 1; return !!window.__execOk; };` });
  await b.clickEl('#bShare'); const link = await b.q('#sLink', 'e.value');
  assert.equal(await b.q('#sCopy', 'e.textContent'), 'Copy link');
  await b.eval(`window.__tl = []; new MutationObserver(() => window.__tl.push([document.getElementById('sCopy').textContent, performance.now()])).observe(document.getElementById('sCopy'), { childList: true, characterData: true, subtree: true })`);
  await b.clickEl('#sCopy');
  assert.equal(await b.q('#sCopy', 'e.textContent'), 'Copied'); assert.equal(await b.eval('window.__copied'), link, 'the whole link was copied'); assert.equal(await b.live(), 'Link copied');
  assert.equal(await b.q('#sNote', 'e.hidden'), true);
  await b.sleep(2000); const tl = await b.eval('window.__tl'); assert.deepEqual(tl.map(x => x[0]), ['Copied', 'Copy link']); const back = tl[1][1] - tl[0][1];
  console.log('     "Copied" lasted', Math.round(back), 'ms'); assert.ok(back > 1500 && back < 1750, 'about 1.6 s');
  // refused, and the legacy copy command also fails: select + hint
  await b.eval(`window.__refuse = true; window.__execOk = false`); await b.clickEl('#sCopy'); await b.sleep(150);
  assert.equal(await b.q('#sNote', '!e.hidden'), true); assert.equal(await b.q('#sNote', 'e.textContent'), 'Press Ctrl or Cmd C to copy');
  assert.equal(await b.q('#sCopy', 'e.textContent'), 'Copy link');
  assert.deepEqual(await b.eval(`(() => { const f = document.getElementById('sLink'); return [document.activeElement === f, f.selectionStart, f.selectionEnd, f.value.length]; })()`), [true, 0, link.length, link.length], 'the whole link is selected');
  assert.equal(await b.live(), 'Press Ctrl or Cmd C to copy');
  // refused by the clipboard API but the legacy command works: still copied
  await b.eval(`window.__execOk = true`); await b.clickEl('#sCopy'); assert.equal(await b.q('#sCopy', 'e.textContent'), 'Copied');
  // no clipboard object at all
  await b.eval(`Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined }); window.__execOk = false`); await b.sleep(1800);
  await b.clickEl('#sCopy'); await b.sleep(100); assert.equal(await b.q('#sNote', '!e.hidden'), true, 'no clipboard object: same fallback');
  // closing and reopening starts clean
  await b.clickEl('#sClose'); await b.clickEl('#bShare'); assert.equal(await b.q('#sNote', 'e.hidden'), true); assert.equal(await b.q('#sCopy', 'e.textContent'), 'Copy link');
  assert.deepEqual(b.consoleErrors(), []); await b.close();
});
await t('Copy link with the real clipboard (permission granted to the headless profile)', async () => {
  const b = await open();
  try { await b.send('Browser.grantPermissions', { permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] }); } catch (e) { console.log('     (grantPermissions refused: ' + e.message.slice(0, 80) + ')'); }
  await b.clickEl('#bShare'); const link = await b.q('#sLink', 'e.value'); await b.clickEl('#sCopy'); await b.sleep(200);
  const label = await b.q('#sCopy', 'e.textContent'); let read = null;
  try { read = await b.eval(`navigator.clipboard.readText()`); } catch (e) { read = 'read failed: ' + e.message.slice(0, 60); }
  console.log('     label after click:', label, '| clipboard read back equals link:', read === link, read === link ? '' : '(' + String(read).slice(0, 60) + ')');
  assert.ok(label === 'Copied' || (await b.q('#sNote', '!e.hidden')), 'either copied or showed the hint, never silent');
  await b.close();
});

// ---------------------------------------------------------------- opening a shared map
await t('paste-open on a fresh profile replaces the example at once, no question; Undo brings the example back', async () => {
  const b = await open(); let s = await b.st(); assert.equal(s.fromSample, true); assert.equal(s.edited, false); assert.equal(await b.q('#stExample', '!e.hidden'), true);
  await b.settle(); const p = await b.eval(`window.__mm.screen('market')`); await b.click(p.x, p.y); await b.sleep(300); assert.equal((await b.st()).sel, 'market');
  await b.clickEl('#bShare'); await b.paste(await codeOf(theirs)); await b.clickEl('#sOpen'); await b.sleep(500); s = await b.st();
  assert.equal(s.confirming, false, 'no question'); assert.deepEqual(labels(s.map), labels(theirs));
  assert.equal(s.sel, null, 'selection cleared'); assert.equal(s.undo, true); assert.equal(await b.q('#stExample', '!e.hidden'), false, 'no Example sign: it is the visitor\'s map now');
  assert.equal(await b.live(), 'Shared map opened');
  const sv = await b.saved(); assert.deepEqual(labels(sv), labels(theirs), 'saved to this device in the same shape'); assert.equal(sv.version, 1); assert.deepEqual(Object.keys(sv).sort(), ['links', 'nodes', 'version']);
  assert.ok(MM.validate(sv));
  const ids = s.map.nodes.map(n => n.id); assert.ok(ids.every(i => !i.startsWith('n')));
  await b.settle(); let inside = true; for (const id of ids) { const q = await b.eval(`window.__mm.screen('${id}')`); if (!(q.x > 64 && q.x < 1440 - 268 && q.y > 0 && q.y < 900 - 64)) inside = false; }
  assert.ok(inside, 'camera fitted to the whole shared map');
  await b.press('z', 90); // plain z does nothing; use the button
  await b.clickEl('#bUndo'); s = await b.st(); assert.equal(s.map.nodes.length, 18); assert.ok(labels(s.map).includes('Lisbon weekend'), 'Undo restores the example');
  await b.clickEl('#bRedo'); s = await b.st(); assert.deepEqual(labels(s.map), labels(theirs), 'Redo brings the shared map back');
  assert.deepEqual(b.consoleErrors(), []); await b.close();
});
await t('paste-open over a blank map opens at once too', async () => {
  const blank = MM.newMap(); const b = await open({ local: blank });
  await b.clickEl('#bShare'); await b.paste('#' + await codeOf(theirs)); await b.clickEl('#sOpen'); await b.sleep(400); const s = await b.st();
  assert.equal(s.confirming, false); assert.deepEqual(labels(s.map), labels(theirs)); await b.close();
});
await t('paste-open with own work asks first (Keep mine keeps; Open it replaces; Undo restores); text restored for New map', async () => {
  const b = await open({ local: mine }); let s = await b.st(); assert.deepEqual(labels(s.map), labels(mine)); assert.equal(await b.q('#stExample', '!e.hidden'), false);
  await b.clickEl('#bShare'); await b.paste(PUBLIC + '#' + await codeOf(theirs)); await b.clickEl('#sOpen'); await b.sleep(400); s = await b.st();
  assert.equal(s.confirming, true); assert.equal(s.signId, 'confirm'); assert.equal(s.askKind, 'shared'); assert.deepEqual(labels(s.map), labels(mine), 'still the visitor\'s map while asking');
  assert.equal(await b.q('#share', '!e.hidden'), false, 'the share sign is gone; one sign at a time');
  assert.equal(await b.q('#cTitle', 'e.textContent'), 'Open the shared map?'); assert.equal(await b.q('#cText', 'e.textContent'), 'It replaces your map. Undo brings yours back.');
  assert.equal(await b.q('#cGo', 'e.textContent'), 'Open it'); assert.equal(await b.q('#cKeep', 'e.textContent'), 'Keep mine'); assert.equal(await b.active(), 'cKeep', 'focus on the safe button');
  await b.clickEl('#cKeep'); s = await b.st(); assert.equal(s.confirming, false); assert.deepEqual(labels(s.map), labels(mine), 'Keep mine keeps'); assert.equal(await b.active(), 'bShare');
  // again, dismiss with Escape
  await b.clickEl('#bShare'); await b.paste(await codeOf(theirs)); await ENTER(b); await b.sleep(400); assert.equal((await b.st()).askKind, 'shared');
  await ESC(b); s = await b.st(); assert.equal(s.confirming, false); assert.deepEqual(labels(s.map), labels(mine), 'Escape keeps');
  // and accept
  await b.clickEl('#bShare'); await b.paste(await codeOf(theirs)); await b.clickEl('#sOpen'); await b.sleep(400); await b.clickEl('#cGo'); await b.sleep(500); s = await b.st();
  assert.equal(s.confirming, false); assert.deepEqual(labels(s.map), labels(theirs)); assert.equal(s.sel, null); assert.equal(await b.live(), 'Shared map opened'); assert.equal(s.undo, true);
  assert.deepEqual(labels(await b.saved()), labels(theirs));
  await b.clickEl('#bUndo'); s = await b.st(); assert.deepEqual(labels(s.map), labels(mine), 'Undo brings the visitor\'s own map back'); assert.deepEqual(labels(await b.saved()), labels(mine));
  // New map asks with its own words again
  await b.clickEl('#bNew'); s = await b.st(); assert.equal(s.askKind, 'fresh');
  assert.equal(await b.q('#cTitle', 'e.textContent'), 'Start a new map?'); assert.equal(await b.q('#cText', 'e.textContent'), 'Undo brings this one back.');
  assert.equal(await b.q('#cGo', 'e.textContent'), 'Start new'); assert.equal(await b.q('#cKeep', 'e.textContent'), 'Keep this');
  await b.clickEl('#cGo'); await b.sleep(400); s = await b.st(); assert.equal(s.map.nodes.length, 1, 'Start new still starts a new map (not the shared one)'); assert.equal(s.confirming, false);
  assert.deepEqual(b.consoleErrors(), []); await b.close();
});
await t('pasting the map that is already open says so instead of asking', async () => {
  const b = await open({ local: mine }); await b.clickEl('#bShare'); const link = await b.q('#sLink', 'e.value');
  await b.clickEl('#sClose'); await b.clickEl('#bShare'); await b.paste(link); await b.clickEl('#sOpen'); await b.sleep(400); const s = await b.st();
  assert.equal(s.confirming, false); assert.equal(await b.live(), 'That map is already open'); assert.deepEqual(labels(s.map), labels(mine)); await b.close();
});
await t('bad paste: garbage, empty, truncated code shows the error in Stop Red, no shake; typing clears it; nothing changes', async () => {
  const b = await open({ local: mine }); await b.clickEl('#bShare'); const code = await codeOf(theirs);
  for (const text of ['nonsense', '', '   ', 'mm1c-', code.slice(0, code.length - 9), 'x'.repeat(5000)]) {
    await b.eval(`document.getElementById('sPaste').value = ''; document.getElementById('sErr').hidden = true`); if (text) await b.paste(text);
    await b.clickEl('#sOpen'); await b.sleep(200);
    assert.equal(await b.q('#sErr', '!e.hidden'), true, 'error for ' + JSON.stringify(text.slice(0, 20))); assert.equal(await b.q('#sErr', 'e.textContent'), 'That link could not be read');
    assert.equal(await b.q('#sPaste', 'e.getAttribute("aria-invalid")'), 'true'); assert.equal(await b.active(), 'sPaste');
    assert.equal((await b.st()).signId, 'share', 'the sign stays open'); assert.deepEqual(labels((await b.st()).map), labels(mine), 'the map is untouched');
  }
  assert.equal(await b.q('#sErr', 'getComputedStyle(e).backgroundColor'), 'rgb(199, 28, 35)', 'Stop Red'); assert.equal(await b.q('#sErr', 'getComputedStyle(e).color'), 'rgb(255, 255, 255)');
  assert.equal(await b.q('#sErr', 'getComputedStyle(e).animationName'), 'none'); assert.equal(await b.q('#sErr', 'getComputedStyle(e).transform'), 'none');
  const xs = []; for (let i = 0; i < 8; i++) { xs.push(JSON.stringify(await b.rect('#share'))); await b.sleep(60); } assert.equal(new Set(xs).size, 1, 'the sign does not move: no shake');
  await b.type('a'); await b.sleep(100); assert.equal(await b.q('#sErr', 'e.hidden'), true, 'typing clears the error'); assert.equal(await b.q('#sPaste', 'e.hasAttribute("aria-invalid")'), false);
  assert.equal(await b.q('#sPaste', 'getComputedStyle(e).fontSize'), '17px'); assert.deepEqual(b.consoleErrors(), []); await b.close();
});

// ---------------------------------------------------------------- opening from the address
const DRAWN = `window.__drawn = new Set(); { const f = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { window.__drawn.add(String(t)); return f.call(this, t, ...a); }; }`;
await t('load with #code on a fresh profile: opens the shared map, clears the hash, first frame is the shared map, the opening plays on it', async () => {
  const code = await codeOf(theirs), b = await open({ url: URL + '#' + code, init: DRAWN });
  // the page was held until the hash was read: poll for the first frame
  let s = await b.st(); assert.equal(await b.eval('window.__mm.booted()'), true);
  assert.deepEqual(labels(s.map), labels(theirs)); assert.equal(s.confirming, false, 'no question when there is nothing to lose');
  assert.equal(await b.eval('location.hash'), '', 'hash cleared'); assert.equal(await b.eval('location.href.includes("#")'), false);
  const drawn = await b.eval('[...window.__drawn]'); assert.ok(drawn.some(x => x.includes('Zebra')), 'the shared names were drawn'); assert.ok(!drawn.some(x => /Lisbon|Pastéis|Tram|Walking/.test(x)), 'the sample was never drawn: ' + drawn.slice(0, 8).join('|'));
  assert.equal(await b.q('#stExample', '!e.hidden'), false); assert.equal(s.undo, true, 'Undo would bring the example back');
  assert.deepEqual(labels(await b.saved()), labels(theirs));
  // the flat-to-tilt opening runs on the shared map: a fresh load again, sampled early and late
  await b.goto('about:blank'); await b.goto(URL + '#' + code); const early = []; for (let i = 0; i < 6; i++) { early.push(await b.eval('window.__mm.state().cam.ph')); await b.sleep(120); }
  // a reload keeps the saved shared map; the hash is gone, so nothing asks
  await b.send('Page.reload'); await b.sleep(900); s = await b.st(); assert.equal(s.confirming, false); assert.deepEqual(labels(s.map), labels(theirs)); await b.close();
  console.log('     cam.ph while the opening runs:', early.map(x => x.toFixed(2)).join(' '));
});
await t('the opening animation starts flat (ph = pi/2) on the shared map and tilts to rest', async () => {
  const b = await open({ url: 'about:blank' }); await b.goto(URL + '#' + await codeOf(theirs));
  const a0 = await b.eval('[window.__mm.age(), window.__mm.state().auto, window.__mm.state().cam.ph, window.__mm.state().cam.k]'); await b.sleep(3700); const a1 = await b.eval('[window.__mm.state().cam.ph, window.__mm.state().cam.k]');
  console.log('     early age/auto/ph/k', a0.map(x => typeof x === 'number' ? +x.toFixed(2) : x).join(' '), ' later ph/k', a1.map(x => +x.toFixed(2)).join(' '));
  assert.ok(a0[0] < 1500 && a0[1] === true && a0[2] > 1.3 && a0[3] < 0.5, 'still flat early on'); assert.ok(a1[0] < 1.3 && a1[1] > 0.99, 'tilted to rest later'); await b.close();
});
await t('control: without a hash the sample is what draws first (so the check above can fail)', async () => {
  const b = await open({ init: DRAWN }); const drawn = await b.eval('[...window.__drawn]'); assert.ok(drawn.some(x => /Lisbon|Pastéis|Tram|Walking/.test(x))); await b.close();
});
await t('load with #code while the visitor has their own map: their map shows, then the question; hash cleared; reload does not ask again', async () => {
  const code = await codeOf(theirs), b = await open({ local: mine, url: 'about:blank' }); await b.goto(URL + '#' + code); await b.sleep(500);
  let s = await b.st(); assert.equal(s.confirming, true); assert.equal(s.askKind, 'shared'); assert.deepEqual(labels(s.map), labels(mine)); assert.equal(await b.eval('location.hash'), '');
  assert.equal(await b.q('#cTitle', 'e.textContent'), 'Open the shared map?'); assert.equal(await b.active(), 'cKeep');
  await b.send('Page.reload'); await b.sleep(900); s = await b.st(); assert.equal(s.confirming, false, 'reload: hash was cleared, nothing asks'); assert.deepEqual(labels(s.map), labels(mine));
  await b.goto('about:blank'); await b.goto(URL + '#' + code); await b.sleep(500); await b.clickEl('#cGo'); await b.sleep(500); s = await b.st();
  assert.deepEqual(labels(s.map), labels(theirs)); assert.equal(s.sel, null); assert.equal(await b.live(), 'Shared map opened');
  await b.clickEl('#bUndo'); assert.deepEqual(labels((await b.st()).map), labels(mine));
  // the same link again once it is the saved map: nothing to ask
  await b.clickEl('#bRedo'); await b.goto('about:blank'); await b.goto(URL + '#' + code); await b.sleep(500); s = await b.st(); assert.equal(s.confirming, false, 'already open: silent'); assert.deepEqual(labels(s.map), labels(theirs));
  assert.deepEqual(b.consoleErrors(), []); await b.close();
});
await t('a hash that is not a share code is ignored silently (and left alone)', async () => {
  for (const h of ['#hello', '#', '#section-2', '#mm2c-abc', '#mm1c']) {
    const b = await open({ url: 'about:blank' }); await b.goto(URL + h); await b.sleep(500); const s = await b.st();
    assert.equal(s.confirming, false, h); assert.equal(s.map.nodes.length, 18, h + ' sample still there'); assert.equal(await b.q('#stExample', '!e.hidden'), true); assert.equal(s.undo, false);
    assert.deepEqual(b.consoleErrors(), [], h); await b.close();
  }
});
await t('a hash that looks like a code but cannot be read opens the share sign with the error, map untouched, hash cleared', async () => {
  const code = await codeOf(theirs), b = await open({ url: 'about:blank' }); await b.goto(URL + '#' + code.slice(0, code.length - 9)); await b.sleep(600); const s = await b.st();
  assert.equal(s.signId, 'share'); assert.equal(await b.q('#sErr', '!e.hidden'), true); assert.equal(s.map.nodes.length, 18); assert.equal(await b.eval('location.hash'), ''); assert.equal(s.undo, false); await b.close();
});
await t('hashchange while the page is open: opens at once on an untouched map, asks when there is own work', async () => {
  const code = await codeOf(theirs);
  let b = await open(); await b.eval(`location.hash = ${JSON.stringify('#' + code)}`); await b.sleep(600); let s = await b.st();
  assert.deepEqual(labels(s.map), labels(theirs)); assert.equal(s.confirming, false); assert.equal(await b.eval('location.hash'), ''); await b.close();
  b = await open({ local: mine }); await b.eval(`location.hash = ${JSON.stringify('#' + code)}`); await b.sleep(600); s = await b.st();
  assert.equal(s.confirming, true); assert.equal(s.askKind, 'shared'); assert.deepEqual(labels(s.map), labels(mine)); assert.equal(await b.eval('location.hash'), '');
  await b.eval(`location.hash = '#hello'`); await b.sleep(300); assert.equal(await b.eval('location.hash'), '#hello', 'other hashes are left alone');
  await b.close();
});
await t('a decode that never answers cannot hold the page: it starts after 2.5 s on the visitor\'s own map', async () => {
  const code = await codeOf(theirs), b = await open({ url: 'about:blank', init: `{ const D = DecompressionStream; window.DecompressionStream = function () { return new TransformStream({ transform() {} , flush() { return new Promise(() => {}); } }); }; }` });
  await b.goto(URL + '#' + code); await b.sleep(1000); assert.equal(await b.eval('window.__mm ? window.__mm.booted() : false'), false, 'still holding at 1 s');
  await b.sleep(2200); assert.equal(await b.eval('window.__mm.booted()'), true, 'started after the timeout'); const s = await b.st(); assert.equal(s.signId, 'share'); assert.equal(s.map.nodes.length, 18); await b.close();
});

// ---------------------------------------------------------------- phone
async function phone(w, h) {
  const b = await open({ w, h, mobile: true });
  const tap = async sel => { const r = await b.rect(sel); await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x, y: r.y, id: 1 }] }); await b.sleep(40); await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await b.sleep(300); };
  return { b, tap };
}
for (const [w, h] of [[390, 844], [360, 740], [320, 568]]) {
  await t(`phone ${w}x${h}: five bar buttons at 44px or more, inside the bar; the share sign sits above the bar and fits`, async () => {
    const { b, tap } = await phone(w, h);
    const ids = ['bUndo', 'bRedo', 'bCentre', 'bNew', 'bShare'], R = {}; for (const id of ids) R[id] = await b.rect('#' + id);
    const bar = await b.rect('#strip'); assert.equal(bar.h, 64); assert.equal(Math.round(bar.bottom), h);
    for (const id of ids) { assert.ok(R[id].w >= 44 && R[id].h >= 44, id + ' target ' + R[id].w + 'x' + R[id].h); assert.ok(R[id].left >= 0 && R[id].right <= w, id + ' inside the screen'); assert.ok(R[id].top >= bar.top - 0.5 && R[id].bottom <= bar.bottom + 0.5, id + ' inside the bar'); }
    for (let i = 1; i < ids.length; i++) assert.ok(R[ids[i]].left >= R[ids[i - 1]].right - 0.5, ids[i] + ' does not overlap ' + ids[i - 1]);
    console.log('     targets', ids.map(i => Math.round(R[i].w) + 'x' + Math.round(R[i].h)).join(' '));
    await tap('#bShare'); const s = await b.st(); assert.equal(s.signId, 'share', 'a tap opens it');
    const sg = await b.rect('#share'); assert.ok(sg.bottom <= bar.top, 'above the bar: ' + sg.bottom + ' <= ' + bar.top); assert.ok(sg.left >= 0 && sg.right <= w, 'inside the width'); assert.ok(sg.top >= 56, 'below the line chips: ' + sg.top);
    for (const id of ['sLink', 'sPaste', 'sCopy', 'sOpen', 'sClose']) { const r = await b.rect('#' + id); assert.ok(r.h >= 44, id + ' is ' + r.h + ' high'); assert.ok(r.left >= sg.left && r.right <= sg.right, id + ' inside the sign'); }
    for (const id of ['sLink', 'sPaste']) assert.ok(parseFloat(await b.q('#' + id, 'getComputedStyle(e).fontSize')) >= 16, id + ' font at least 16px so iOS does not zoom');
    await tap('#sClose'); assert.equal((await b.st()).confirming, false); assert.deepEqual(b.consoleErrors(), []); await b.close();
  });
}
await t('phone 390x844 with the keyboard up (visualViewport shrunk by 336px): the sign lifts above it and stays whole; short viewport: it scrolls inside', async () => {
  const { b, tap } = await phone(390, 844);
  await b.eval(`(() => { const vv = { width: 390, height: 844, offsetTop: 0, offsetLeft: 0, scale: 1, addEventListener() {}, removeEventListener() {} }; window.__vv = vv; Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => vv }); return true; })()`);
  await tap('#bShare'); let sg = await b.rect('#share'), bar = await b.rect('#strip'); assert.ok(sg.bottom <= bar.top, 'no keyboard: above the bar');
  for (const kb of [336, 420]) {
    await b.eval(`window.__vv.height = ${844 - kb}; window.dispatchEvent(new Event('resize')); true`); await b.sleep(200); sg = await b.rect('#share');
    console.log('     keyboard', kb, 'px: sign top', Math.round(sg.top), 'bottom', Math.round(sg.bottom), 'visible bottom', 844 - kb);
    assert.ok(sg.bottom <= 844 - kb, 'bottom above the keyboard'); assert.ok(sg.top >= 0, 'top on screen'); assert.ok(sg.bottom >= 844 - kb - 16, 'stands on the keyboard, not floating');
    for (const id of ['sPaste', 'sOpen', 'sClose']) { const r = await b.rect('#' + id); assert.ok(r.top >= sg.top - 0.5 && r.bottom <= sg.bottom + 0.5, id + ' visible inside the sign'); assert.ok(await onTop(b, id), id + ' is on top, not under the bar'); }
    assert.equal(await b.q('#share', 'e.classList.contains("tight")'), true, 'the helper line steps aside to save height');
  }
  await b.eval(`window.__vv.height = 260; window.dispatchEvent(new Event('resize')); true`); await b.sleep(200); sg = await b.rect('#share');
  assert.ok(sg.top >= 0 && sg.bottom <= 260, 'a very short viewport: the sign is capped to it (' + Math.round(sg.top) + '..' + Math.round(sg.bottom) + ')');
  assert.ok(await b.q('#share', 'e.scrollHeight > e.clientHeight'), 'and scrolls inside'); assert.equal(await b.q('#share', 'getComputedStyle(e).overflowY'), 'auto');
  await b.eval(`window.__vv.height = 844; window.dispatchEvent(new Event('resize')); true`); await b.sleep(200); sg = await b.rect('#share'); assert.ok(sg.bottom <= bar.top, 'keyboard gone: back above the bar'); assert.equal(await b.q('#signs', 'e.style.bottom'), '', 'no inline lift'); assert.equal(await b.q('#signs', 'e.style.zIndex'), '');
  assert.equal(await b.q('#share', 'e.classList.contains("tight")'), false, 'helper line is back');
  // what iOS Safari does on an iPhone SE: the page is 549 tall, the keyboard leaves 340 visible and the view is panned to the bottom (verified on the iOS simulator)
  const decide = (ih, vh, top) => b.eval(`(() => { Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => ${ih} }); window.__vv.height = ${vh}; window.__vv.offsetTop = ${top}; window.dispatchEvent(new Event('resize')); const s = document.getElementById('signs'), e = document.getElementById('share'); return { tight: e.classList.contains('tight'), bottom: s.style.bottom, z: s.style.zIndex, max: e.style.maxHeight }; })()`);
  assert.deepEqual(await decide(549, 549, 0), { tight: false, bottom: '', z: '', max: '' }, 'iPhone SE, no keyboard: above the bar');
  assert.deepEqual(await decide(549, 340, 208), { tight: true, bottom: '9px', z: '8', max: '324px' }, 'iPhone SE, keyboard up and view panned: foot of the visible area, over the bar');
  assert.deepEqual(await decide(549, 549, 0), { tight: false, bottom: '', z: '', max: '' }, 'keyboard dismissed: back to normal');
  await tap('#sClose'); assert.equal(await b.q('#signs', 'e.style.bottom'), '', 'inline lift removed on close'); await b.close();
});
await t('phone landscape 844x390: the sign stands over the bar, whole and reachable', async () => {
  const { b, tap } = await phone(844, 390); await tap('#bShare'); const sg = await b.rect('#share'), bar = await b.rect('#strip');
  console.log('     sign', Math.round(sg.top), '..', Math.round(sg.bottom), 'bar top', Math.round(bar.top)); assert.ok(sg.top >= 0 && sg.bottom <= 390, 'whole sign on screen');
  for (const id of ['sLink', 'sCopy', 'sPaste', 'sOpen', 'sClose']) assert.ok(await onTop(b, id), id + ' is reachable'); await b.close();
});
await t('phone: paste-open then the question shows above the bar; fits at 360 wide', async () => {
  const { b, tap } = await phone(360, 740); await b.eval(`localStorage.setItem('mindmap3d.v1', ${JSON.stringify(JSON.stringify(mine))})`); await b.send('Page.reload'); await b.sleep(900);
  await tap('#bShare'); await b.paste(await codeOf(theirs)); await tap('#sOpen'); await b.sleep(300); const s = await b.st(); assert.equal(s.askKind, 'shared');
  const sg = await b.rect('#confirm'), bar = await b.rect('#strip'); assert.ok(sg.bottom <= bar.top && sg.left >= 0 && sg.right <= 360); await tap('#cGo'); await b.sleep(300);
  assert.deepEqual(labels((await b.st()).map), labels(theirs)); await b.close();
});
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
