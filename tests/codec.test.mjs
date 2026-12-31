import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeGift, encodeGift, decodeGift, makeToken, makeCode, findToken, LIMITS } from '../app/js/codec.js';

const gift = () => normalizeGift({
  card: 'lv-heart', text: 'Dear Meera,\nthank you for every late call. 💌', font: 'kalam', ink: 'navy',
  paper: 'gingham', ribbon: 'twine', rcolor: 'sage', tape: 'rose', to: 'Meera', from: 'Arjun',
  items: [
    { k: 's', id: 'cherry', on: 'page', x: 300, y: 440, s: 120, r: -12 },
    { k: 's', id: 'tulip', on: 'wrap', x: 60, y: 70, s: 90, r: 30 },
    { k: 't', t: 'open slowly', on: 'wrap', x: 180, y: 420, s: 100, r: 4, font: 'caveat', ink: 'red' },
  ],
});

test('a gift survives the trip into a token and back', async () => {
  const token = makeToken(await encodeGift(gift()));
  assert.deepEqual(await decodeGift(findToken(token)), gift());
});

test('the token is safe to put in a link and compresses a full letter', async () => {
  const long = { ...gift(), text: 'I miss you and I wanted to say so. '.repeat(23).slice(0, 800) };
  const token = makeToken(await encodeGift(long));
  assert.match(token, /^PT1\.[A-Za-z0-9_-]+\.[0-9a-z]+$/);
  assert.ok(token.length < 500, `token is ${token.length} characters`);
});

test('the token is found in a full link', async () => {
  const token = makeToken(await encodeGift(gift()));
  assert.equal(findToken(`Untie it here: https://example.com/app/#g=${token} \nLove`), token);
});

test('the code is found inside quoted, re-wrapped email text', async () => {
  const token = makeToken(await encodeGift(gift()));
  const wrapped = makeCode(token).match(/.{1,30}/g).map((line) => `>> ${line}`).join('\r\n');
  const email = `On Thu, Arjun wrote:\r\n> Meera, I wrapped something for you.\r\n${wrapped}\r\n> Love, Arjun`;
  assert.equal(findToken(email), token);
});

test('quoted-printable soft line breaks do not damage the code', async () => {
  const token = makeToken(await encodeGift(gift()));
  const code = makeCode(token);
  assert.equal(findToken(`${code.slice(0, 40)}=\r\n${code.slice(40)}`), token);
});

test('a cut off code is reported as cut off', async () => {
  const code = makeCode(makeToken(await encodeGift(gift())));
  assert.throws(() => findToken(code.slice(0, -12)), { reason: 'cut' });
});

test('text with no code is reported as having none', () => {
  assert.throws(() => findToken('see you on Sunday'), { reason: 'none' });
  assert.throws(() => findToken(''), { reason: 'none' });
});

test('unknown ids from a newer or edited link fall back to safe defaults', () => {
  const g = normalizeGift({
    card: 'zz-new', font: 'nope', ink: 'x', paper: 'y', ribbon: 'z', rcolor: 'q', tape: 'w',
    items: [{ k: 's', id: 'not-a-sticker', on: 'page', x: 1, y: 1, s: 100, r: 0 }],
  });
  assert.equal(g.card, 'blank');
  assert.equal(g.font, 'caveat');
  assert.equal(g.ink, 'ink');
  assert.equal(g.paper, 'candy');
  assert.equal(g.ribbon, 'bow');
  assert.equal(g.rcolor, 'red');
  assert.equal(g.tape, 'butter');
  assert.deepEqual(g.items, []);
});

test('a hostile link cannot exceed the limits', () => {
  const g = normalizeGift({
    text: 'a'.repeat(5000), to: 'b'.repeat(200), from: 7,
    items: Array.from({ length: 200 }, () => ({ k: 't', t: 'c'.repeat(500), on: 'sky', x: 1e9, y: -1e9, s: 1e6, r: 'x' })),
  });
  assert.equal(g.text.length, LIMITS.text);
  assert.equal(g.to.length, LIMITS.name);
  assert.equal(g.from, '');
  assert.equal(g.items.length, LIMITS.items);
  assert.equal(g.items[0].t.length, LIMITS.itemText);
  assert.equal(g.items[0].on, 'page');
  assert.ok(g.items[0].x <= 420 && g.items[0].y >= -60 && g.items[0].s <= 300);
  assert.equal(g.items[0].r, 0);
});

test('a damaged token is rejected, not half-opened', async () => {
  const token = makeToken(await encodeGift(gift()));
  const [head, payload, sum] = token.split('.');
  const damaged = `${head}.${payload.slice(0, -4)}.${sum}`;
  await assert.rejects(decodeGift(damaged), { reason: 'cut' });
});
