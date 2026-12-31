// Packs a whole gift into a short, link-safe token and reads it back.
//   token = PT1.<payload>.<checksum>     payload = z<deflate+base64url> or r<base64url>
//   code  = [gift:<token>]               what people paste when a link can't carry it
import { CARDS, FONTS, INKS, PAPERS, RIBBONS, RCOLORS, TAPES, STICKERS, PAGE, byId } from './catalog.js';

export const LIMITS = { text: 800, items: 30, itemText: 60, name: 20 };

export class GiftError extends Error {
  constructor(reason) {
    super(`gift ${reason}`);
    this.reason = reason; // 'none' | 'cut' | 'browser'
  }
}

const pick = (list, id, fallback) => (byId(list, id) ? id : fallback);
const str = (v, max) => (typeof v === 'string' ? [...v].slice(0, max).join('').slice(0, max) : '');
const num = (v, min, max, fallback) => (Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback);

function normalizeItem(item) {
  if (!item || typeof item !== 'object') return null;
  const base = {
    on: item.on === 'wrap' ? 'wrap' : 'page',
    x: num(item.x, -60, PAGE.w + 60, PAGE.w / 2),
    y: num(item.y, -60, PAGE.h + 60, PAGE.h / 2),
    s: num(item.s, 40, 300, 100),
    r: num(item.r, -180, 180, 0),
  };
  if (item.k === 's') return byId(STICKERS, item.id) ? { k: 's', id: item.id, ...base } : null;
  if (item.k !== 't') return null;
  const t = str(item.t, LIMITS.itemText);
  return t ? { k: 't', t, ...base, font: pick(FONTS, item.font, 'caveat'), ink: pick(INKS, item.ink, 'ink') } : null;
}

export function normalizeGift(g = {}) {
  return {
    card: pick(CARDS, g.card, 'blank'),
    text: str(g.text, LIMITS.text),
    font: pick(FONTS, g.font, 'caveat'),
    ink: pick(INKS, g.ink, 'ink'),
    paper: pick(PAPERS, g.paper, 'candy'),
    ribbon: pick(RIBBONS, g.ribbon, 'bow'),
    rcolor: pick(RCOLORS, g.rcolor, 'red'),
    tape: pick(TAPES, g.tape, 'butter'),
    to: str(g.to, LIMITS.name),
    from: str(g.from, LIMITS.name),
    items: (Array.isArray(g.items) ? g.items : []).map(normalizeItem).filter(Boolean).slice(0, LIMITS.items),
  };
}

// Compact array form. Order is part of the format: only ever append.
function pack(g) {
  const items = g.items.map((i) => {
    const place = [i.on === 'wrap' ? 1 : 0, i.x, i.y, i.s, i.r];
    return i.k === 's' ? [0, i.id, ...place] : [1, i.t, ...place, i.font, i.ink];
  });
  return [g.card, g.text, g.font, g.ink, g.paper, g.ribbon, g.rcolor, g.tape, g.to, g.from, items];
}

function unpack(a) {
  if (!Array.isArray(a)) throw new GiftError('cut');
  const [card, text, font, ink, paper, ribbon, rcolor, tape, to, from, items] = a;
  return normalizeGift({
    card, text, font, ink, paper, ribbon, rcolor, tape, to, from,
    items: (Array.isArray(items) ? items : []).map((v) => {
      if (!Array.isArray(v)) return null;
      const [kind, what, on, x, y, s, r, f, c] = v;
      const place = { on: on ? 'wrap' : 'page', x, y, s, r };
      return kind === 0 ? { k: 's', id: what, ...place } : { k: 't', t: what, ...place, font: f, ink: c };
    }),
  });
}

const toBase64Url = (bytes) => {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
};
const fromBase64Url = (s) => Uint8Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));

async function pipe(bytes, stream) {
  const out = new Blob([bytes]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

export async function encodeGift(gift) {
  const bytes = new TextEncoder().encode(JSON.stringify(pack(normalizeGift(gift))));
  if (typeof CompressionStream === 'undefined') return `r${toBase64Url(bytes)}`;
  return `z${toBase64Url(await pipe(bytes, new CompressionStream('deflate-raw')))}`;
}

function checksum(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(36);
}

export const makeToken = (payload) => `PT1.${payload}.${checksum(payload)}`;
export const makeCode = (token) => `[gift:${token}]`;
export const makeLink = (base, token) => `${base}#g=${token}`;

const TOKEN = /PT1\.([A-Za-z0-9_-]+)\.([0-9a-z]+)/;

function check(match) {
  if (!match || checksum(match[1]) !== match[2]) throw new GiftError('cut');
  return match[0];
}

/** Finds the token in anything a person might paste: a link, a code, a quoted email. */
export function findToken(input) {
  const text = String(input ?? '');
  // Drop quote marks at line starts and soft line breaks, then close up the lines.
  const joined = text.replace(/^[ \t>|]+/gm, '').replace(/=\r?\n/g, '').replace(/[\s\u200b\ufeff]+/g, '');
  const code = joined.match(/\[gift:([^\]]*)\]/i);
  if (code) return check(code[1].match(TOKEN));
  if (/\[gift:/i.test(joined)) throw new GiftError('cut');
  // A bare link or token: read it before lines are joined, so following words aren't swallowed.
  const bare = text.match(TOKEN) ?? (/^PT1\./.test(joined) ? joined.match(TOKEN) : null);
  if (bare) return check(bare);
  if (/PT1\./.test(joined)) throw new GiftError('cut');
  throw new GiftError('none');
}

export async function decodeGift(token) {
  const payload = check(String(token).match(TOKEN)).split('.')[1];
  if (payload[0] === 'z' && typeof DecompressionStream === 'undefined') throw new GiftError('browser');
  try {
    let bytes = fromBase64Url(payload.slice(1));
    if (payload[0] === 'z') bytes = await pipe(bytes, new DecompressionStream('deflate-raw'));
    return unpack(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    throw new GiftError('cut');
  }
}
