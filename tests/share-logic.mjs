// Share codes: round trips, rejection of bad input, alphabet, size. Usage: node share-logic.mjs   (MM_HTML=path to override the page)
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { gzipSync, deflateRawSync } from 'node:zlib';
const HTML = process.env.MM_HTML || new URL('../mindmap.html', import.meta.url).pathname;
const src = fs.readFileSync(HTML, 'utf8').match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
const MM = new Function(src + '\nreturn MM;')();
const MM_PLAIN = new Function('CompressionStream', 'DecompressionStream', src + '\nreturn MM;')(undefined, undefined);   // a browser with no compression streams
let pass = 0;
const t = async (name, fn) => { try { await fn(); pass++; console.log('ok  ', name); } catch (e) { console.log('FAIL', name, '\n   ', e.message); process.exitCode = 1; } };

// Same labels, colours, emoji, parents, links; positions within 0.01. Labels are unique in these maps, so they identify stations.
function same(a, b) {
  assert.equal(b.nodes.length, a.nodes.length);
  const byLabel = m => new Map(m.nodes.map(n => [n.label, n])), A = byLabel(a), B = byLabel(b), nameOf = m => { const i = MM.index(m); return id => id === null ? null : i.get(id).label; };
  assert.equal(A.size, a.nodes.length, 'test maps use unique labels');
  const pa = nameOf(a), pb = nameOf(b);
  for (const [label, n] of A) {
    const o = B.get(label); assert.ok(o, 'station survives: ' + label);
    assert.equal(o.color, n.color, label + ' colour'); assert.equal(o.emoji, n.emoji, label + ' emoji');
    assert.equal(pb(o.parent), pa(n.parent), label + ' parent');
    for (let k = 0; k < 3; k++) assert.ok(Math.abs(o.pos[k] - n.pos[k]) < 0.01, label + ' position ' + k + ': ' + o.pos[k] + ' vs ' + n.pos[k]);
  }
  const L = (m, f) => m.links.map(l => [f(l[0]), f(l[1])].sort().join('|')).sort();
  assert.deepEqual(L(b, pb), L(a, pa), 'links');
}
function generated(n, seed = 7) {
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const words = ['東京', 'Привет', 'مرحبا', 'Ångström', 'naïve', 'ça va', '🧳 trip', 'plain', '한국어', 'Ελληνικά'];
  const emo = [null, null, '💡', '🍽️', '👨‍👩‍👧', '🇵🇹', '❤️'];
  const nodes = [{ id: 'r', label: 'Root 0', color: 0, emoji: '🧳', parent: null, pos: [0, 0, 0] }];
  for (let i = 1; i < n; i++) {
    const p = nodes[Math.floor(rnd() * nodes.length)];
    nodes.push({ id: 'x' + i, label: 'Station ' + i + ' ' + words[i % words.length], color: Math.floor(rnd() * 6), emoji: emo[i % emo.length], parent: p.id,
      pos: [Math.round(rnd() * 20000 - 10000) / 100, Math.round((rnd() * 12 - 4) * 100) / 100, Math.round(rnd() * 20000 - 10000) / 100] });
  }
  const links = []; for (let i = 0; i < 40; i++) { const a = nodes[Math.floor(rnd() * n)], b = nodes[Math.floor(rnd() * n)]; if (a !== b && !links.some(l => (l[0] === a.id && l[1] === b.id) || (l[0] === b.id && l[1] === a.id))) links.push([a.id, b.id]); }
  return { version: 1, nodes, links };
}
const sample = MM.sampleMap(), big = generated(300);
const ALPHABET = /^mm1[cu]-[0-9A-Za-z]+$/;
const rt = async m => { const code = await MM.encodeShare(m); const back = await MM.decodeShare(code); assert.ok(back, 'decodes'); return { code, back }; };

await t('sample map: round trip keeps labels, colours, emoji, parents, positions, links', async () => { const { code, back } = await rt(sample); same(sample, back); console.log('     sample code length:', code.length, 'chars; prefix', code.slice(0, 5)); });
await t('300-node generated map: round trip', async () => { assert.equal(big.nodes.length, 300); assert.ok(MM.validate(big)); const { code, back } = await rt(big); same(big, back); assert.equal(back.nodes.length, 300); console.log('     300-node code length:', code.length); });
await t('decoded map passes the validator the app uses for saved maps', async () => { const { back } = await rt(big); assert.ok(MM.validate(JSON.parse(MM.serialize(back)))); assert.equal(back.nodes.filter(n => n.parent === null).length, 1); });
await t('emoji and non-Latin labels survive, including ZWJ sequences and flags', async () => {
  const m = { version: 1, nodes: [{ id: 'a', label: '東京タワー', color: 1, emoji: '👨‍👩‍👧', parent: null, pos: [0, 0, 0] }, { id: 'b', label: 'Привет, мир', color: 2, emoji: '🇵🇹', parent: 'a', pos: [5, 0, 0] },
    { id: 'c', label: 'مرحبا بالعالم', color: 3, emoji: '❤️', parent: 'a', pos: [0, 4, 5] }, { id: 'd', label: 'Ελληνικά ñ é ü 🍽️', color: 4, emoji: null, parent: 'b', pos: [10, 0, 0] }], links: [['c', 'd']] };
  const { back } = await rt(m); same(m, back);
  assert.deepEqual(back.nodes.map(n => n.emoji).sort(), ['❤️', '🇵🇹', '👨‍👩‍👧', null].sort());
});
await t('duplicate labels and an empty label keep the tree shape', async () => {
  const m = { version: 1, nodes: [{ id: 'a', label: '', color: 0, emoji: null, parent: null, pos: [0, 0, 0] }, { id: 'b', label: 'x', color: 1, emoji: null, parent: 'a', pos: [5, 0, 0] }, { id: 'c', label: 'x', color: 2, emoji: null, parent: 'a', pos: [0, 0, 5] }, { id: 'd', label: 'x', color: 3, emoji: null, parent: 'c', pos: [0, 0, 10] }], links: [] };
  const { back } = await rt(m); const sig = (mm, id) => { const i = MM.index(mm); return JSON.stringify([i.get(id).label, i.get(id).color, MM.childrenOf(mm, id).map(k => sig(mm, k.id)).sort()]); };
  assert.equal(sig(back, MM.rootOf(back).id), sig(m, 'a'));
});
await t('a map whose array lists a child before its parent (after a reparent) still round trips', async () => {
  let m = MM.reparent(sample, 'alfama', 'eat'); const ia = m.nodes.findIndex(n => n.id === 'alfama'), ie = m.nodes.findIndex(n => n.id === 'eat');
  m = { ...m, nodes: m.nodes.slice() }; [m.nodes[ia], m.nodes[ie]] = [m.nodes[ie], m.nodes[ia]];       // force the child ahead of its parent
  assert.ok(MM.validate(m)); const { back } = await rt(m); same(m, back);
});
await t('positions are rounded to 2 decimals', async () => { const m = { version: 1, nodes: [{ id: 'a', label: 'a', color: 0, emoji: null, parent: null, pos: [1.23456, -0.004, 99.999] }], links: [] }; const { back } = await rt(m); assert.deepEqual(back.nodes[0].pos, [1.23, 0, 100]); });
await t('the code is letters, digits and hyphens only, with a known prefix', async () => {
  for (const m of [sample, big, MM.newMap()]) { const c = await MM.encodeShare(m); assert.match(c, ALPHABET); assert.ok(/^[A-Za-z0-9-]+$/.test(c)); }
  assert.equal((await MM.encodeShare(sample)).slice(0, 5) === 'mm1c-' || (await MM.encodeShare(sample)).slice(0, 5) === 'mm1u-', true);
});
await t('compression is used when it helps: sample and 300-node codes start mm1c-', async () => { assert.equal((await MM.encodeShare(sample)).slice(0, 5), 'mm1c-'); assert.equal((await MM.encodeShare(big)).slice(0, 5), 'mm1c-'); });
await t('same map encodes to the same code every time, and a decoded map re-encodes to it', async () => { const a = await MM.encodeShare(sample); assert.equal(await MM.encodeShare(sample), a); assert.equal(await MM.encodeShare(await MM.decodeShare(a)), a); });
await t('a blank map round trips', async () => { const m = MM.newMap(); const { code, back } = await rt(m); assert.equal(back.nodes.length, 1); assert.equal(back.nodes[0].label, 'Central'); console.log('     blank map code length:', code.length); });
await t('decoding hands out fresh ids, none starting with n, unique across decodes', async () => {
  const c = await MM.encodeShare(sample), a = await MM.decodeShare(c), b = await MM.decodeShare(c);
  for (const m of [a, b]) for (const n of m.nodes) assert.ok(!n.id.startsWith('n'), n.id);
  const ids = new Set([...a.nodes, ...b.nodes].map(n => n.id)); assert.equal(ids.size, a.nodes.length * 2);
});
await t('accepts a bare code, #code, a full link, and a sentence around a link', async () => {
  const c = await MM.encodeShare(sample), n = sample.nodes.length, url = 'https://claude.ai/artifact/G51uhAssa5KocSD17i3WLU';
  for (const text of [c, '#' + c, url + '#' + c, '  ' + c + '\n', 'Look at my trip: ' + url + '#' + c + ' (it is good!)', '<' + url + '#' + c + '>']) { const m = await MM.decodeShare(text); assert.ok(m, 'accepts: ' + text.slice(0, 40)); assert.equal(m.nodes.length, n); }
});
await t('garbage, empty and non-string input return null and never throw', async () => {
  for (const x of ['', ' ', 'hello', 'mm1c-', 'mm1u-', 'mm1c-!!!', 'mm1x-AAAA', 'https://claude.ai/artifact/G51uhAssa5KocSD17i3WLU', 'mm1c-AAAAAAA', 'mm1u-AAAAAAAAAAAA', 'mm1c-' + 'z'.repeat(40), '#', '{"version":1}', null, undefined, 42, {}, [], 'mm1c-' + 'AB'.repeat(3)])
    assert.equal(await MM.decodeShare(x), null, 'null for ' + JSON.stringify(x));
  let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, ab = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  for (let i = 0; i < 300; i++) { let r = 'mm1' + 'cu'[i % 2] + '-'; for (let k = 0, n = 1 + Math.floor(rnd() * 400); k < n; k++) r += ab[Math.floor(rnd() * 62)]; assert.equal(await MM.decodeShare(r), null, 'random ' + r.slice(0, 30)); }
});
await t('truncated codes return null, at every cut point of the sample code', async () => {
  for (const m of [sample, MM.newMap()]) { const c = await MM.encodeShare(m); for (let k = 5; k < c.length; k++) assert.equal(await MM.decodeShare(c.slice(0, k)), null, 'cut at ' + k + ' of ' + c.length); }
});
await t('a single changed character in a code never throws; it fails or decodes to a valid map', async () => {
  const c = await MM.encodeShare(sample); let nulls = 0, valid = 0;
  for (let k = 5; k < c.length; k += 3) { const x = c.slice(0, k) + (c[k] === 'A' ? 'B' : 'A') + c.slice(k + 1); const m = await MM.decodeShare(x); if (m === null) nulls++; else { assert.ok(MM.validate(JSON.parse(MM.serialize(m)))); valid++; } }
  console.log('     corrupted codes:', nulls, 'rejected,', valid, 'still valid maps');
});
await t('1 MB strings return null, fast: garbage, a huge code, and a code with trailing junk', async () => {
  const MB = 1024 * 1024, t0 = Date.now();
  for (const x of ['x'.repeat(MB), 'A'.repeat(MB), 'mm1c-' + 'A'.repeat(MB), 'mm1u-' + 'z'.repeat(MB), ' '.repeat(MB) + 'mm1c-AAAA', (await MM.encodeShare(sample)) + 'A'.repeat(MB)])
    assert.equal(await MM.decodeShare(x), null);
  const dt = Date.now() - t0; console.log('     six 1 MB inputs rejected in', dt, 'ms'); assert.ok(dt < 2000);
});
const craft = async (payload, zip = true) => { const raw = Buffer.from(typeof payload === 'string' ? payload : JSON.stringify(payload)); const body = zip ? deflateRawSync(raw) : raw; return (zip ? 'mm1c-' : 'mm1u-') + toB62(body); };
// Re-encode with the same alphabet through the module itself: decode wants base 62, so build it with encodeShare's own writer via a tiny map trick is not possible; write it here.
function toB62(bytes) {
  const B = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', D = [0, 2, 3, 5, 6, 7]; let out = '';
  for (let i = 0; i < bytes.length; i += 5) { const n = Math.min(5, bytes.length - i); let v = 0, s = ''; for (let j = 0; j < n; j++) v = v * 256 + bytes[i + j]; for (let k = 0; k < D[n]; k++) { s = B[v % 62] + s; v = Math.floor(v / 62); } out += s; }
  return out;
}
const N = (label = 'a', col = 0, em = 0, par = -1, x = 0, y = 0, z = 0) => [label, col, em, par, x, y, z];
await t('crafted payloads: the hand-built writer is accepted when the payload is good (control for the rejections below)', async () => {
  const m = await MM.decodeShare(await craft([[N('r'), N('k', 1, '💡', 0, 5, 0, 0)], [[0, 1]].slice(0, 0)])); assert.ok(m); assert.equal(m.nodes.length, 2);
  assert.ok(await MM.decodeShare(await craft([[N('r'), N('k', 1, 0, 0, 5)], []], false)), 'plain mm1u- also reads');
});
await t('crafted payloads: bad shapes are rejected', async () => {
  const bad = [
    [[], []], [[N('r'), N('r2')], []], [[N('r', 0, 0, 0)], []], [[N('r'), N('a', 0, 0, 2), N('b', 0, 0, 1)], []],                       // empty, two roots, self parent, cycle
    [[N('r'), N('a', 0, 0, 7)], []], [[N('r'), N('a', 0, 0, -2)], []], [[N('r'), N('a', 0, 0, 0.5)], []],                                // parent out of range / not an integer
    [[N('r', 0, 0, -1, 1e5)], []], [[N('r', 0, 0, -1, 0, 0, -1e5)], []], [[N('r', 0, 0, -1, '1')], []], [[N('r', 0, 0, -1, null)], []],      // positions too far, wrong type
    [[['r', 0, 0, -1, 0, 0]], []], [[['r', 0, 0, -1, 0, 0, 0, 0]], []], [[[1, 0, 0, -1, 0, 0, 0]], []], [[N('r', 0, 5)], []], [[N('r', 0, {})], []],  // tuple length, label type, emoji type
    [[N('r'), N('a', 0, 0, 0)], [[0, 5]]], [[N('r'), N('a', 0, 0, 0)], [[0, -1]]], [[N('r'), N('a', 0, 0, 0)], [[0, 'length']]], [[N('r'), N('a', 0, 0, 0)], [[0]]], [[N('r'), N('a', 0, 0, 0)], 'x'],
    { nodes: [N('r')], links: [] }, 'null', '7', '"str"', '[1]', '[[N]]', 'not json {{{'
  ];
  for (const p of bad) for (const zip of [true, false]) assert.equal(await MM.decodeShare(await craft(p, zip)), null, 'rejects ' + JSON.stringify(p).slice(0, 80));
  assert.equal(await MM.decodeShare('mm1u-' + toB62(Buffer.from([0xff, 0xfe, 0xfd, 0x80]))), null, 'invalid UTF-8');
});
await t('crafted payloads: 2001 stations rejected, 2000 accepted', async () => {
  const mk = n => [Array.from({ length: n }, (_, i) => N('s' + i, i % 6, 0, i ? 0 : -1, i, 0, 0)), []];
  assert.equal((await MM.decodeShare(await craft(mk(2001)))), null); const ok = await MM.decodeShare(await craft(mk(2000))); assert.ok(ok); assert.equal(ok.nodes.length, 2000);
});
await t('a decompression bomb (a valid map followed by 60 MB of spaces, a few KB packed) is refused without being inflated', async () => {
  // valid JSON, so only the size cap can stop it
  const bomb = deflateRawSync(Buffer.from('[[["r",0,0,-1,0,0,0]],[]]' + ' '.repeat(60 * 1024 * 1024))); console.log('     bomb size', bomb.length, 'bytes'); const code = 'mm1c-' + toB62(bomb);
  const t0 = Date.now(); assert.equal(await MM.decodeShare(code), null); const dt = Date.now() - t0; console.log('     rejected in', dt, 'ms'); assert.ok(dt < 3000);
});
await t('gzip bytes, or a code with the wrong mode letter, are rejected', async () => {
  const raw = Buffer.from(JSON.stringify([[N('r')], []])); assert.equal(await MM.decodeShare('mm1c-' + toB62(gzipSync(raw))), null); assert.equal(await MM.decodeShare('mm1u-' + toB62(deflateRawSync(raw))), null);
});
await t('a browser without compression streams writes mm1u- codes that the full build reads, and refuses mm1c-', async () => {
  const u = await MM_PLAIN.encodeShare(sample); assert.equal(u.slice(0, 5), 'mm1u-'); assert.match(u, ALPHABET);
  same(sample, await MM.decodeShare(u)); same(sample, await MM_PLAIN.decodeShare(u));
  assert.equal(await MM_PLAIN.decodeShare(await MM.encodeShare(sample)), null);
  console.log('     uncompressed sample code length:', u.length);
});
await t('base 62 round trips every byte length from 0 to 40 (through mm1u-)', async () => {
  for (let n = 1; n <= 40; n++) { const label = 'q'.repeat(n); const m = await MM.decodeShare(await MM_PLAIN.encodeShare({ version: 1, nodes: [{ id: 'a', label, color: 0, emoji: null, parent: null, pos: [0, 0, 0] }], links: [] })); assert.equal(m.nodes[0].label, label); }
});
await t('a 2000-station map of 120-character labels is under the 600000-character cap', async () => {
  const m = generated(2000, 3); for (const n of m.nodes) n.label = (n.label + ' ' + Math.random().toString(36).repeat(8)).slice(0, 120);
  const c = await MM.encodeShare(m); console.log('     worst realistic code length:', c.length); assert.ok(c.length < 600000); assert.equal((await MM.decodeShare(c)).nodes.length, 2000);
});
console.log(pass + ' passed');
