// All drawing is SVG built here, so a gift looks the same on every screen and device.
import { PAGE, RCOLORS, TAPES, CARDS, INKS, FONTS, STICKERS, PAPERS, stickerUrl, byId } from './catalog.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const isDark = (hex) => [1, 3, 5].reduce((sum, i, n) => sum + parseInt(hex.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][n], 0) < 130;

export function shade(hex, f) {
  const t = f > 0 ? 255 : 0;
  const k = Math.abs(f);
  return '#' + [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16);
    return Math.round(v + (t - v) * k).toString(16).padStart(2, '0');
  }).join('');
}

/* ---------------------------------------------------------------- shared defs */

const pattern = (id, w, h, body, extra = '') => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" ${extra}>${body}</pattern>`;
const fill = (w, h, c) => `<rect width="${w}" height="${h}" fill="${c}"/>`;
const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const star = (x, y, r, c) => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="${c}"/>`;

const PAPER_ART = {
  candy: () => pattern('paper-candy', 24, 24, fill(24, 24, '#F1CDD3') + fill(12, 24, '#D89BA8'), 'patternTransform="rotate(45)"'),
  gingham: () => pattern('paper-gingham', 26, 26, fill(26, 26, '#F4F0E2') + '<rect width="13" height="26" fill="#7A8766" opacity=".42"/><rect width="26" height="13" fill="#7A8766" opacity=".42"/>'),
  dots: () => pattern('paper-dots', 24, 24, fill(24, 24, '#F3E3A2') + dot(6, 6, 3.4, '#873D46') + dot(18, 18, 3.4, '#873D46')),
  ticking: () => pattern('paper-ticking', 22, 22, fill(22, 22, '#F4EEE0') + '<path d="M13 0V22M16.5 0V22M20 0V22" stroke="#56698A" stroke-width="1.4"/><path d="M16.5 0V22" stroke="#873D46" stroke-width="1"/>'),
  kraft: () => pattern('paper-kraft', 46, 46, fill(46, 46, '#C5A57C') + '<path d="M3 7l9 1M20 3l2 7M33 12l10-3M8 25l3 6M24 22l11 2M40 30l-2 9M15 39l9-2M29 41l7 3" stroke="#8A6A45" stroke-width=".8" opacity=".45"/><path d="M12 14l6-2M30 30l5-4M5 40l5 2" stroke="#F0DDBB" stroke-width=".8" opacity=".6"/>'),
  graph: () => pattern('paper-graph', 16, 16, fill(16, 16, '#F7F3E8') + '<path d="M0 .5H16M.5 0V16" stroke="#56698A" stroke-width="1" opacity=".34"/>'),
  stars: () => pattern('paper-stars', 52, 52, fill(52, 52, '#3F4A63') + star(13, 12, 6, '#F3E3A2') + star(39, 37, 4.5, '#F3E3A2') + dot(38, 9, 1.3, '#F3E3A2') + dot(10, 38, 1.3, '#F3E3A2') + dot(26, 25, .9, '#F7F3E8')),
  berry: () => pattern('paper-berry', 46, 48, fill(46, 48, '#873D46') + '<path d="M12 8q4 5 10 4q-4-7-10-4ZM35 32q4 5 10 4q-4-7-10-4Z" fill="#A4AD94"/>' + dot(9, 17, 4.6, '#F1CDD3') + dot(17, 20, 4.6, '#E5AFB9') + dot(32, 41, 4.6, '#F1CDD3') + dot(40, 44, 4.6, '#E5AFB9')),
  sage: () => pattern('paper-sage', 26, 26, fill(26, 26, '#A4AD94') + '<path d="M4 0V26" stroke="#C7CDB9" stroke-width="4"/><path d="M11 0V26" stroke="#8D977C" stroke-width="1.2"/>', 'patternTransform="rotate(-42)"'),
  confetti: () => pattern('paper-confetti', 54, 54, fill(54, 54, '#F7F3E8') + dot(8, 9, 3.4, '#D89BA8') + dot(34, 30, 2.8, '#7E8C6B') + dot(20, 44, 3, '#D9B64A') + dot(46, 8, 2, '#873D46') + '<path d="M24 12l8 3M44 44l3-8M6 28l7-4" stroke="#56698A" stroke-width="2.4" stroke-linecap="round"/><path d="M38 17l6 5M30 50l8-1" stroke="#D89BA8" stroke-width="2.4" stroke-linecap="round"/>'),
  scallop: () => pattern('paper-scallop', 28, 16, fill(28, 16, '#E7B9C1') + '<path d="M0 0a14 14 0 0 0 28 0M-14 16a14 14 0 0 1 28 0a14 14 0 0 1 28 0" fill="none" stroke="#F9EBEC" stroke-width="1.6"/>'),
  sprigs: () => pattern('paper-sprigs', 52, 56, fill(52, 56, '#EFE8D5') + [[13, 16, -18], [39, 44, 22]].map(([x, y, r]) =>
    `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 11Q1 1 0-7M0 4Q-6 3-8-3M0 1Q6 0 8-6" fill="none" stroke="#7E8C6B" stroke-width="1.5" stroke-linecap="round"/>${dot(0, -9, 3, '#C9707F')}${dot(-8, -4, 1.8, '#D89BA8')}${dot(8, -7, 1.8, '#D89BA8')}</g>`).join('')),
};

function noiseTile() {
  const c = document.createElement('canvas');
  c.width = c.height = 160;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(160, 160);
  let seed = 9;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = seed % 100;
    const light = v > 55;
    img.data[i] = light ? 255 : 90;
    img.data[i + 1] = light ? 252 : 74;
    img.data[i + 2] = light ? 240 : 52;
    img.data[i + 3] = Math.abs(v - 55) * 0.55;
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

const gradient = (id, x2, y2, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;

/** Call once at start-up: patterns, satin gradients and the sticker die-cut live in one hidden SVG. */
export function installDefs() {
  const noise = noiseTile();
  document.documentElement.style.setProperty('--grain', `url(${noise})`);
  const satin = RCOLORS.map(({ id, hex }) => {
    const stops = [[0, shade(hex, -0.32)], [0.2, hex], [0.42, shade(hex, 0.4)], [0.56, hex], [1, shade(hex, -0.26)]];
    return gradient(`satin-v-${id}`, 1, 0, stops) + gradient(`satin-h-${id}`, 0, 1, stops) +
      gradient(`satin-b-${id}`, 1, 1, [[0, shade(hex, -0.3)], [0.3, hex], [0.47, shade(hex, 0.38)], [0.66, hex], [1, shade(hex, -0.34)]]);
  }).join('');
  const tapes = TAPES.filter((t) => t.hex).map(({ id, hex }) => pattern(`tape-${id}`, 11, 11, fill(11, 11, hex) + dot(5.5, 5.5, 1.5, shade(hex, -0.28)))).join('');
  const defs = PAPERS.map((p) => PAPER_ART[p.id]()).join('') + satin + tapes +
    pattern('noise', 160, 160, `<image href="${noise}" width="160" height="160"/>`) +
    gradient('light', 1, 0.8, [[0, '#FFFFFF', 0.36], [0.4, '#FFFFFF', 0], [0.62, '#38332E', 0], [1, '#38332E', 0.18]]) +
    // blur then steepen the alpha: a rounded die-cut edge around any sticker
    `<filter id="cut" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="1.7" result="soft"/>
      <feComponentTransfer in="soft" result="grown"><feFuncA type="linear" slope="16" intercept="-.6"/></feComponentTransfer>
      <feFlood flood-color="#fff"/><feComposite in2="grown" operator="in" result="edge"/>
      <feDropShadow in="edge" dx="0" dy="1.6" stdDeviation="1.3" flood-color="#38332E" flood-opacity=".34" result="lifted"/>
      <feMerge><feMergeNode in="lifted"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>`;
  const shadows = [['soft', 2, 3, 2.2, 0.34], ['cast', 0, 6, 6, 0.42], ['thin', 0, 1, 1, 0.22]].map(([id, dx, dy, blur, a]) =>
    `<filter id="${id}" filterUnits="userSpaceOnUse" x="-120" y="-120" width="640" height="760" color-interpolation-filters="sRGB"><feDropShadow dx="${dx}" dy="${dy}" stdDeviation="${blur}" flood-color="#38332E" flood-opacity="${a}"/></filter>`).join('');
  const host = document.createElement('div');
  host.innerHTML = `<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>${defs}${shadows}</defs></svg>`;
  document.body.prepend(host.firstChild);
}

export const swatch = (paperId) => `<svg viewBox="0 0 56 56" aria-hidden="true"><rect width="56" height="56" fill="url(#paper-${paperId})"/><rect width="56" height="56" fill="url(#light)"/></svg>`;

/* ---------------------------------------------------------------- stickers and words */

let measurer;
function textWidth(text, fontPx, family) {
  measurer ??= document.createElement('canvas').getContext('2d');
  measurer.font = `${fontPx}px ${family}`;
  return measurer.measureText(text).width;
}

function wrapWords(text, max = 22) {
  const lines = [''];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    for (let part = word; part; part = part.slice(max)) {
      const chunk = part.slice(0, max);
      const last = lines.length - 1;
      if (!lines[last]) lines[last] = chunk;
      else if (lines[last].length + chunk.length + 1 <= max) lines[last] += ` ${chunk}`;
      else lines.push(chunk);
    }
  }
  return lines;
}

/** A sticker or a line of text, drawn around (0,0) at size 100%. */
export function itemArt(item) {
  if (item.k === 's') {
    const st = byId(STICKERS, item.id);
    return { w: 72, h: 72, label: st.label, inner: `<svg x="-36" y="-36" width="72" height="72" viewBox="0 0 72 72" overflow="visible"><image href="${stickerUrl(st.code)}" width="72" height="72" filter="url(#cut)"/></svg>` };
  }
  const font = byId(FONTS, item.font);
  const family = `${font.family}, cursive`;
  const size = Math.round(font.max * 1.05);
  const lines = wrapWords(item.t);
  const lh = size * 1.15;
  const w = Math.ceil(Math.max(40, ...lines.map((l) => textWidth(l, size, family)))) + 18;
  const h = Math.ceil(lines.length * lh) + 10;
  const spans = lines.map((l, i) => `<text x="0" y="${(i - (lines.length - 1) / 2) * lh + size * 0.32}" text-anchor="middle">${esc(l)}</text>`).join('');
  return { w, h, label: item.t, inner: `<g style="font:${size}px ${family.replaceAll('"', "'")}" fill="${byId(INKS, item.ink).hex}" stroke="#FFFDF6" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${spans}</g>` };
}

export function itemsSVG(items, surface) {
  return items.filter((i) => i.on === surface)
    .map((i) => `<g transform="translate(${i.x} ${i.y}) rotate(${i.r}) scale(${i.s / 100})">${itemArt(i).inner}</g>`).join('');
}

/* ---------------------------------------------------------------- ribbon, tape, tag */

export function bowSVG(color) {
  const grad = `url(#satin-b-${color})`;
  const hex = byId(RCOLORS, color).hex;
  const dark = shade(hex, -0.3);
  const gleam = shade(hex, 0.45);
  return `<g class="bow">
    <g class="tail-l"><path d="M96 56C82 84 66 112 50 142L68 134L76 148C86 116 98 88 108 62Z" fill="${grad}"/><path d="M94 66C82 90 70 112 60 132" fill="none" stroke="${gleam}" stroke-width="2" opacity=".5"/></g>
    <g class="tail-r"><path d="M106 58C120 86 140 108 158 134L139 130L132 146C118 116 102 92 94 62Z" fill="${grad}"/><path d="M110 70C121 90 134 108 146 124" fill="none" stroke="${gleam}" stroke-width="2" opacity=".5"/></g>
    <g class="loop-l"><path d="M100 50C68 6 14 6 14 40C14 74 70 72 100 50Z" fill="${grad}"/><path d="M95 49C72 28 40 24 36 40C40 54 72 58 95 49Z" fill="${dark}" opacity=".78"/><path d="M24 30C34 16 60 18 82 34" fill="none" stroke="${gleam}" stroke-width="2.5" stroke-linecap="round" opacity=".7"/></g>
    <g class="loop-r"><path d="M100 50C132 6 186 6 186 40C186 74 130 72 100 50Z" fill="${grad}"/><path d="M105 49C128 28 160 24 164 40C160 54 128 58 105 49Z" fill="${dark}" opacity=".78"/><path d="M176 30C166 16 140 18 118 34" fill="none" stroke="${gleam}" stroke-width="2.5" stroke-linecap="round" opacity=".7"/></g>
    <g class="knot"><path d="M88 40C96 33 108 34 113 41C118 50 114 62 102 63C90 64 84 52 88 40Z" fill="${grad}"/><path d="M93 43C97 50 97 56 95 60M108 42C105 49 105 55 108 59" fill="none" stroke="${dark}" stroke-width="1.6" opacity=".7"/></g>
  </g>`;
}

function ribbonSVG(style, color) {
  if (style === 'none') return '';
  const lift = 'filter="url(#soft)"';
  if (style === 'twine') {
    const strand = (d) => `<path d="${d}" fill="none" stroke="#8C6A45" stroke-width="4.5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#D9BE93" stroke-width="4.5" stroke-dasharray="3 5"/>`;
    return `<g class="ribbon" ${lift}>
      <g class="band-v">${strand('M176 -3C178 140 174 360 176 503')}${strand('M184 -3C182 150 187 350 184 503')}</g>
      <g class="band-h">${strand('M-3 216C110 219 250 213 363 217')}${strand('M-3 224C120 221 240 227 363 224')}</g>
      <g transform="translate(180 220)"><g class="bow">
        <g class="loop-l">${strand('M0 0C-20-34-68-26-52-4C-44 8-18 6 0 0')}</g><g class="loop-r">${strand('M0 0C20-34 68-26 52-4C44 8 18 6 0 0')}</g>
        <g class="tail-l">${strand('M0 0C-12 22-10 40-34 62')}</g><g class="tail-r">${strand('M0 0C14 20 8 44 30 66')}</g>
        <g class="knot"><circle r="7" fill="#8C6A45"/></g></g></g></g>`;
  }
  const flat = style === 'band';
  const w = flat ? 44 : 20;
  const stitch = shade(byId(RCOLORS, color).hex, 0.5);
  return `<g class="ribbon" ${lift}>
    ${flat ? '' : `<g class="band-v"><rect x="${180 - w / 2}" y="-3" width="${w}" height="506" fill="url(#satin-v-${color})"/></g>`}
    <g class="band-h"><rect x="-3" y="${220 - w / 2}" width="366" height="${w}" fill="url(#satin-h-${color})"/>
      ${flat ? `<path d="M-3 ${220 - w / 2 + 5}H363M-3 ${220 + w / 2 - 5}H363" stroke="${stitch}" stroke-dasharray="5 4" opacity=".75"/>` : ''}</g>
    ${flat ? '' : `<g transform="translate(180 220) scale(1.08) translate(-100 -50)">${bowSVG(color)}</g>`}
  </g>`;
}

function tapeSVG(id, x, y, rot) {
  if (id === 'none') return '';
  return `<g transform="translate(${x} ${y}) rotate(${rot})" filter="url(#thin)"><path d="M-46-13L-44-6L-47 0L-43 7L-46 13L45 12L42 6L47 1L43-6L46-13Z" fill="url(#tape-${id})" opacity=".86"/></g>`;
}

function tagSVG(to, from) {
  if (!to && !from) return '';
  const longest = Math.max(to.length, from.length);
  const size = longest > 14 ? 17 : longest > 10 ? 20 : 23;
  const lines = [to && `for ${esc(to)}`, from && `from ${esc(from)}`].filter(Boolean);
  return `<g class="tag"><path d="M182 222C190 260 196 300 206 334" fill="none" stroke="#A8977B" stroke-width="1.5"/>
    <g transform="translate(196 318) rotate(-7)" filter="url(#soft)">
      <path d="M0 38L22 0H156V76H22Z" fill="#FBF8EF"/><circle cx="19" cy="38" r="5" fill="#B9AE98"/>
      ${lines.map((l, i) => `<text x="34" y="${(lines.length === 1 ? 45 : 32 + i * 28)}" font-family="Caveat, cursive" font-size="${size}" fill="#38332E">${l}</text>`).join('')}
    </g></g>`;
}

/* ---------------------------------------------------------------- the parcel */

const EDGE = 'M1 3C90 -1 250 2 358 0C361 140 358 360 360 498C250 501 100 497 2 500C-1 360 2 160 1 3Z';

/** The wrapped paper with its tape and outside stickers, without ribbon or tag. */
export function wrapSVG(g, { items = true } = {}) {
  return `<path d="${EDGE}" fill="url(#paper-${g.paper})"/>
    <path d="${EDGE}" fill="url(#noise)"/>
    <path d="${EDGE}" fill="url(#light)"/>
    <g fill="none"><path d="M58 0L96 500M0 404C120 388 250 420 360 392" stroke="#fff" stroke-width="1.4" opacity=".4"/>
      <path d="M60 0L98 500M0 406C120 390 250 422 360 394" stroke="#38332E" stroke-width="1" opacity=".13"/>
      <path d="M14 0V500M346 0V500" stroke="#38332E" opacity=".09"/></g>
    <path d="M308 0L360 0L360 52Z" fill="#38332E" opacity=".14"/><path d="M308 0L360 52L314 46Z" fill="#fff" opacity=".42"/>
    ${tapeSVG(g.tape, 12, 36, -41)}${tapeSVG(g.tape, 348, 468, -39)}
    ${items ? itemsSVG(g.items, 'wrap') : ''}`;
}

const svgBox = (body, cls, label) => `<svg class="${cls}" viewBox="0 0 ${PAGE.w} ${PAGE.h}" overflow="visible" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'}>${body}</svg>`;

export const giftLabel = (g) => `A wrapped letter${g.to ? ` for ${g.to}` : ''}${g.from ? ` from ${g.from}` : ''}`;

export function parcelSVG(g, { items = true, ribbon = true, tag = true } = {}) {
  return svgBox(`<g class="paper">${wrapSVG(g, { items: false })}</g>${ribbon ? ribbonSVG(g.ribbon, g.rcolor) : ''}${tag ? tagSVG(g.to, g.from) : ''}${items ? `<g class="on-top">${itemsSVG(g.items, 'wrap')}</g>` : ''}`, 'parcel', giftLabel(g));
}

/* ---------------------------------------------------------------- card art, on a 200 x 200 board */

const line = (ink, w = 3) => `fill="none" stroke="${ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const leaf = (x, y, r, c = '#7E8C6B') => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0C8-10 22-10 30 0C22 10 8 10 0 0Z" fill="${c}"/>`;
const heart = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 34C-26 18-40 2-34-12C-28-27-8-25 0-10C8-25 28-27 34-12C40 2 26 18 0 34Z" fill="${c}"/>`;
const bloom = (x, y, r, petal, eye = '#E2B93B') => `<g transform="translate(${x} ${y})">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse transform="rotate(${a})" cy="${-r * 0.62}" rx="${r * 0.36}" ry="${r * 0.56}" fill="${petal}"/>`).join('')}<circle r="${r * 0.32}" fill="${eye}"/></g>`;
const tulip = (x, y, c, tilt) => `<g transform="translate(${x} ${y}) rotate(${tilt})"><path d="M0 24Q3 60 0 96" ${line('#6E7F55', 4)}/>${leaf(1, 76, -52)}<path d="M-20-22L-8-10L0-28L8-10L20-22C24 6 16 26 0 26C-16 26-24 6-20-22Z" fill="${c}"/></g>`;
const flame = (x, y) => `<path transform="translate(${x} ${y})" d="M0-16C9-5 8 6 0 7C-8 6-9-5 0-16Z" fill="#E2A23B"/><path transform="translate(${x} ${y})" d="M0-6C4 0 3 4 0 4C-3 4-4 0 0-6Z" fill="#FBF0C4"/>`;

const MOTIFS = {
  cake: (ink) => `<path d="M36 112Q100 90 164 112V166H36Z" fill="#EBC79B"/><path d="M36 112Q100 84 164 112C160 140 146 114 138 128C130 146 114 114 102 130C88 148 76 114 66 126C54 142 40 130 36 112Z" fill="#D67F90"/><path d="M36 143H164" ${line('#FBF6E6', 5)}/><path d="M24 168H176" ${line(ink)}/>${[68, 100, 132].map((x, i) => `<path d="M${x} ${96 - (i === 1 ? 6 : 0)}V${60 - (i === 1 ? 8 : 0)}" ${line('#56698A', 6)}/>${flame(x, 48 - (i === 1 ? 8 : 0))}`).join('')}`,
  balloons: (ink) => `<path d="M62 86Q80 130 98 186M104 66Q92 130 100 186M146 94Q116 140 102 186" ${line(ink, 1.8)}/><ellipse cx="58" cy="60" rx="30" ry="36" fill="#C9707F"/><ellipse cx="106" cy="38" rx="31" ry="37" fill="#E2B93B"/><ellipse cx="150" cy="68" rx="29" ry="35" fill="#6D7F9E"/><path d="M42 48Q46 34 58 32M90 26Q94 14 106 10M136 56Q140 44 150 40" ${line('#FFFDF6', 4)}/><path d="M92 182q8-8 16 0q-8 8-16 0Z" fill="#873D46"/>`,
  cupcake: (ink) => `<path d="M58 118H142L130 178H70Z" fill="#A4AD94"/><path d="M76 120L82 176M100 120V176M124 120L118 176" ${line('#FBF6E6', 3)}/><path d="M50 118C40 96 64 84 76 92C70 66 108 58 114 80C132 68 156 86 146 102C164 108 156 122 140 120H62C54 122 48 122 50 118Z" fill="#FBF6EC" stroke="${ink}" stroke-width="2"/><path d="M100 70V38" ${line('#C9707F', 7)}/>${flame(100, 24)}${[[72, 104], [96, 96], [122, 106], [112, 90], [134, 110]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${['#D67F90', '#E2B93B', '#6D7F9E'][i % 3]}"/>`).join('')}`,
  bunting: (ink) => `<path d="M10 34Q100 74 190 30" ${line(ink, 2)}/>${[['#C9707F', 26, 41], ['#E2B93B', 58, 51], ['#7E8C6B', 92, 55], ['#6D7F9E', 126, 52], ['#873D46', 160, 43]].map(([c, x, y], i) => `<path d="M${x - 14} ${y - (i > 2 ? -2 : 3)}L${x + 14} ${y + (i < 2 ? 4 : -3)}L${x} ${y + 32}Z" fill="${c}"/>`).join('')}<rect x="52" y="116" width="96" height="64" fill="#D89BA8"/><rect x="44" y="100" width="112" height="22" fill="#E7B9C1"/><path d="M100 100V180" ${line('#873D46', 11)}/><path d="M100 100C78 70 56 86 72 98ZM100 100C122 70 144 86 128 98Z" fill="#873D46"/>`,
  stitched: (ink) => `${heart(100, 74, 2.3, ink)}<g transform="translate(100 74) scale(1.95)"><path d="M0 34C-26 18-40 2-34-12C-28-27-8-25 0-10C8-25 28-27 34-12C40 2 26 18 0 34Z" fill="none" stroke="#FBF6E6" stroke-width="1.6" stroke-dasharray="4 3.4"/></g>`,
  twohearts: (ink) => `<path d="M4 150C40 190 70 110 100 128C136 150 120 186 196 166" ${line(ink, 2.4)}/>${heart(66, 72, 1.5, '#F1CDD3')}${heart(138, 96, 1.1, '#E2B93B')}<path d="M66 122Q70 138 84 134M138 133Q132 148 118 146" ${line(ink, 2.4)}/>`,
  envelope: (ink) => `<g transform="rotate(-6 100 104)"><rect x="24" y="56" width="152" height="104" fill="#FBF6E6" stroke="${ink}" stroke-width="2.4"/><path d="M24 56L100 118L176 56M24 160L80 102M176 160L120 102" ${line(ink, 2.4)}/>${heart(100, 108, 0.62, '#873D46')}</g>`,
  rose: (ink) => `<path d="M100 96Q94 140 108 188" ${line('#6E7F55', 5)}/>${leaf(101, 146, -30)}${leaf(99, 162, 200)}<path d="M62 60C56 98 76 116 100 116C126 116 146 96 138 58C124 68 118 46 100 46C84 46 78 70 62 60Z" fill="${ink}"/><path d="M82 72C92 56 120 60 118 76C116 92 90 92 90 78C90 68 106 68 106 76M70 76Q78 104 108 106M132 72Q128 92 114 98" ${line('#F1CDD3', 2.6)}/>`,
  tulips: (ink) => `${tulip(66, 70, '#D67F90', -14)}${tulip(134, 72, '#E2A23B', 14)}${tulip(100, 50, '#873D46', 0)}<path d="M72 138Q100 150 130 138" ${line('#D89BA8', 7)}/><path d="M100 144l-16 26M100 144l18 24" ${line('#D89BA8', 4)}/>`,
  teacup: (ink) => `<path d="M46 96H150C148 142 128 164 98 164C68 164 48 142 46 96Z" fill="#FBF6EC" stroke="${ink}" stroke-width="2.6"/><path d="M149 108C178 100 178 140 141 138" ${line(ink, 5)}/><path d="M30 174Q98 192 170 174" ${line(ink, 3)}/>${bloom(98, 128, 17, '#D67F90')}<path d="M76 80C66 64 88 56 78 38M104 82C94 62 118 52 106 30M130 80C122 68 140 58 132 46" ${line(ink, 2.4)} opacity=".6"/>`,
  wreath: () => `${Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2; return leaf(Math.round(100 + 66 * Math.cos(a)), Math.round(100 + 66 * Math.sin(a)), Math.round((a * 180) / Math.PI + 70 + (i % 2) * 40), i % 3 ? '#7E8C6B' : '#A4AD94'); }).join('')}${bloom(100, 34, 17, '#C9707F')}${bloom(46, 138, 13, '#E7B9C1')}${bloom(156, 132, 14, '#D67F90')}`,
  jar: (ink) => `<path d="M68 104H132V116C146 124 148 134 148 150V172C148 182 140 188 130 188H70C60 188 52 182 52 172V150C52 134 54 124 68 116Z" fill="#FFFDF6" fill-opacity=".65" stroke="${ink}" stroke-width="2.6"/><path d="M84 120L66 66M100 122V46M116 120L140 70" ${line('#6E7F55', 3)}/>${bloom(64, 58, 20, '#FBF8EF')}${bloom(100, 38, 23, '#D89BA8')}${bloom(142, 62, 20, '#FBF8EF')}<path d="M66 108H134" ${line('#873D46', 6)}/>`,
  holly: (ink) => `<path d="M98 94C76 100 30 88 18 46C40 58 44 44 58 36C64 58 84 52 96 58C88 70 108 82 98 94Z" fill="#6F8A66"/><path d="M106 96C130 104 176 86 182 40C162 54 154 42 140 36C136 60 116 52 104 60C114 74 96 84 106 96Z" fill="#8AA07C"/><path d="M96 92Q60 66 40 58M108 94Q140 66 162 52" ${line('#38486A', 2)}/><circle cx="86" cy="112" r="17" fill="#C4404C"/><circle cx="116" cy="114" r="17" fill="#A8323E"/><circle cx="101" cy="136" r="17" fill="#C4404C"/><path d="M78 106q4-6 10-7M108 108q4-6 10-7" ${line('#FBF0E4', 3)}/>${star(34, 140, 12, ink)}${star(168, 130, 9, ink)}${star(150, 170, 6, ink)}`,
  tree: (ink) => `<path d="M100 26L138 80H120L152 124H132L170 168H30L68 124H48L80 80H62Z" fill="#7E8C6B"/><rect x="89" y="168" width="22" height="20" fill="#8C6A45"/>${star(100, 22, 17, '#E2B93B')}<path d="M70 84Q100 104 130 90M56 128Q100 152 148 134" ${line('#F3E3A2', 2.4)}/>${[[86, 70, '#C4404C'], [112, 108, '#FBF6E6'], [78, 118, '#D89BA8'], [132, 156, '#C4404C'], [64, 156, '#FBF6E6'], [100, 138, '#873D46']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="6" fill="${c}"/>`).join('')}`,
  fireworks: (ink) => [[68, 70, 46, ink], [142, 112, 36, '#E7B9C1'], [74, 154, 24, '#A4AD94']].map(([x, y, r, c]) => Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return `<path d="M${x + Math.cos(a) * r * 0.3} ${y + Math.sin(a) * r * 0.3}L${x + Math.cos(a) * r * (i % 2 ? 0.72 : 1)} ${y + Math.sin(a) * r * (i % 2 ? 0.72 : 1)}" ${line(c, 2.6)}/>`; }).join('')).join('') + star(154, 40, 11, ink) + star(30, 122, 7, ink),
  diya: (ink) => `<path d="M30 118C44 176 156 176 170 118C132 134 68 134 30 118Z" fill="#C97B4A"/><path d="M30 118C68 104 132 104 170 118C132 134 68 134 30 118Z" fill="#8E4F2E"/><path d="M46 140Q100 168 154 140" ${line(ink, 2.4)} stroke-dasharray="2 9"/><path d="M100 32C128 66 126 108 100 112C74 108 72 66 100 32Z" fill="#E2A23B"/><path d="M100 62C114 84 112 102 100 104C88 102 86 84 100 62Z" fill="#FBF0C4"/>${[[40, 62], [162, 56], [56, 30], [146, 24], [178, 92], [22, 96]].map(([x, y]) => star(x, y, 8, ink)).join('')}<path d="M52 182H148" ${line(ink, 2)}/>`,
  lemon: (ink) => `<path d="M32 118C34 74 88 52 134 72C152 80 166 76 166 92C178 134 132 174 88 168C62 170 46 160 36 148C42 134 32 130 32 118Z" fill="#E8C543"/><path d="M58 98Q76 76 108 76" ${line('#FBF0B8', 6)}/><path d="M134 72Q138 50 126 34" ${line('#6E7F55', 4)}/>${leaf(128, 46, -12)}${leaf(130, 52, -68, '#A4AD94')}<path d="M86 130h1M106 142h1M118 122h1M70 140h1" ${line(ink, 3.4)} opacity=".45"/>`,
  moon: (ink) => `<path d="M122 30C70 34 40 78 52 122C64 166 118 184 158 156C112 156 86 128 88 94C90 66 104 44 122 30Z" fill="${ink}"/>${star(148, 62, 15, ink)}${star(166, 112, 9, ink)}${star(40, 48, 8, ink)}<circle cx="128" cy="96" r="2.4" fill="${ink}"/><circle cx="34" cy="158" r="2" fill="${ink}"/>`,
  cat: (ink) => `<path d="M44 46L76 66Q100 58 124 66L156 46L152 106C164 150 138 172 100 172C62 172 36 150 48 106Z" fill="#FBF0E0" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/><circle cx="78" cy="112" r="6" fill="${ink}"/><circle cx="122" cy="112" r="6" fill="${ink}"/><path d="M94 128h12l-6 7Z" fill="#C9707F"/><path d="M100 135q-7 10-14 3M100 135q7 10 14 3M60 128L24 120M60 138L28 144M140 128l36-8M140 138l32 6" ${line(ink, 2.2)}/><ellipse cx="66" cy="132" rx="9" ry="5" fill="#D89BA8" opacity=".7"/><ellipse cx="134" cy="132" rx="9" ry="5" fill="#D89BA8" opacity=".7"/>`,
  mushroom: (ink) => `<path d="M76 108Q68 160 72 178H128Q122 150 124 108Z" fill="#F4E7CF" stroke="${ink}" stroke-width="2.4"/><path d="M24 112C24 56 62 34 100 34C140 34 176 58 176 112C130 98 70 98 24 112Z" fill="#B84A4A"/>${[[62, 76, 11], [104, 58, 13], [142, 82, 9], [98, 90, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FBF3E0"/>`).join('')}<path d="M40 180q6-18 12 0q5-22 12 0M140 180q6-16 12 0q5-20 12 0" ${line('#7E8C6B', 3)}/>`,
  plaster: (ink) => `${heart(100, 74, 2.3, '#C9707F')}<path d="M100 56L92 72L106 84M96 112L108 126L98 146" ${line('#FBF6E6', 3.4)}/><g transform="rotate(-24 100 98)"><rect x="42" y="82" width="116" height="34" rx="17" fill="#EBD2AE" stroke="${ink}" stroke-width="2.4"/><rect x="82" y="85" width="36" height="28" fill="#F7E7CC"/>${[[56, 93], [66, 93], [56, 105], [66, 105], [134, 93], [144, 93], [134, 105], [144, 105]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#B8966B"/>`).join('')}</g>`,
  olive: (ink) => `<path d="M28 176C70 150 108 112 172 34" ${line('#8C6A45', 4)}/>${[[46, 164, -92], [56, 154, 6], [74, 140, -96], [86, 128, 2], [104, 112, -98], [116, 98, -2], [134, 80, -102], [146, 66, -6], [170, 36, -48]].map(([x, y, r], i) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(1.35)">${leaf(0, 0, 0, i % 2 ? '#7E8C6B' : '#A4AD94')}</g>`).join('')}${[[80, 152], [122, 118], [148, 92]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="12" transform="rotate(38 ${x} ${y})" fill="${ink}"/>`).join('')}`,
  raincloud: (ink) => `<path d="M52 104C24 104 22 66 52 64C50 34 96 24 110 50C128 32 164 46 156 72C184 72 184 104 154 104Z" fill="#8FA0BA" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/><path d="M62 82q8-12 22-9" ${line('#E8EDF4', 4)}/>${[[60, 124], [94, 134], [140, 122], [74, 162], [150, 156]].map(([x, y]) => `<path d="M${x} ${y}c7 10 8 18 0 19c-8-1-7-9 0-19Z" fill="${ink}" opacity=".75"/>`).join('')}${heart(114, 160, 0.62, '#C9707F')}`,
  daisy: (ink) => `<path d="M92 188C96 140 82 112 116 80" ${line('#6E7F55', 5)}/>${leaf(94, 154, -38)}${leaf(92, 134, 208)}${bloom(124, 70, 46, '#FCFAF3')}<g fill="#FCFAF3"><ellipse cx="48" cy="166" rx="9" ry="17" transform="rotate(68 48 166)"/><ellipse cx="146" cy="178" rx="9" ry="17" transform="rotate(-76 146 178)"/><ellipse cx="54" cy="112" rx="8" ry="15" transform="rotate(34 54 112)"/></g><path d="M30 188H170" ${line(ink, 2)} opacity=".5"/>`,
};

export const motifSVG = (card) => (card.motif ? MOTIFS[card.motif](card.ink) : '');

function trimSVG(card) {
  const c = card.ink;
  switch (card.trim) {
    case 'frame': return `<rect x="20" y="20" width="320" height="460" fill="none" stroke="${c}" opacity=".4"/>`;
    case 'double': return `<g fill="none" stroke="${c}" opacity=".45"><rect x="18" y="18" width="324" height="464" stroke-width="2.5"/><rect x="26" y="26" width="308" height="448"/></g>`;
    case 'dots': return `<rect x="20" y="20" width="320" height="460" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-dasharray=".1 14" opacity=".55"/>`;
    case 'stitch': return `<rect x="18" y="18" width="324" height="464" rx="3" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="9 7" opacity=".65"/>`;
    case 'scallop': return `<g fill="#FBF6E6" opacity=".85">${Array.from({ length: 18 }, (_, i) => dot(10 + i * 20, 0, 11, '#FBF6E6') + dot(10 + i * 20, 500, 11, '#FBF6E6')).join('')}</g>`;
    case 'post': return `<g stroke-width="10" stroke-dasharray="18 14" fill="none"><rect x="9" y="9" width="342" height="482" stroke="#873D46"/><rect x="9" y="9" width="342" height="482" stroke="#2F4A73" stroke-dashoffset="16"/></g>`;
    default: return '';
  }
}

const paperFace = (bg) => `<rect width="360" height="500" fill="${bg}"/><rect width="360" height="500" fill="url(#noise)"/><rect width="360" height="500" fill="url(#light)" opacity=".7"/>`;
const caption = (text, y, size, color) => `<text x="180" y="${y}" text-anchor="middle" font-family="Caveat, cursive" font-weight="700" font-size="${size}" fill="${color}">${esc(text)}</text>`;

export function cardFront(cardId) {
  const card = byId(CARDS, cardId);
  return svgBox(`${paperFace(card.bg)}${trimSVG(card)}<svg x="55" y="78" width="250" height="250" viewBox="0 0 200 200" overflow="visible">${motifSVG(card)}</svg>${caption(card.caption, 410, 46, card.ink)}`, 'face', card.caption ? `Card: ${card.caption}` : 'Blank card');
}

export function insideLeft(cardId) {
  const card = byId(CARDS, cardId);
  const tint = card.cat === 'blank' ? '#FAF6EA' : shade(card.bg, isDark(card.bg) ? 0.86 : 0.45);
  const ink = card.cat === 'blank' || !isDark(card.ink) ? '#873D46' : card.ink;
  const art = card.motif ? `<svg x="115" y="96" width="130" height="130" viewBox="0 0 200 200" overflow="visible">${MOTIFS[card.motif](ink)}</svg>` : '';
  const lines = wrapWords(card.verse, 18);
  return svgBox(`${paperFace(tint)}${art}${lines.map((l, i) => caption(l, 290 + i * 38, 32, ink)).join('')}`, 'face', card.verse);
}
