// The receiver's side: a parcel arrives, the ribbon unties, the paper tears, the card opens.
import { PAGE } from './catalog.js';
import { findToken, decodeGift } from './codec.js';
import { parcelSVG, wrapSVG, cardFront, insideLeft, giftLabel, esc } from './art.js';
import { el, $, $$, show, scaled, narrow, calm } from './ui.js';
import { letterPage, itemLayer } from './surface.js';
import { rip, swish, chime } from './sound.js';
import { go } from './send.js';

const UP_TO = { max: 1.15, tall: 0.62 };
let serial = 0;

function screenFor(title, { preview } = {}) {
  const screen = el(`<section class="screen receive">
    ${preview ? '<div class="preview-bar"><span>This is what they will see.</span><button type="button" class="link">Back to sending</button></div>' : ''}
    <h1 tabindex="-1" data-focus>${esc(title)}</h1><div class="scene"></div><div class="after"></div>
  </section>`);
  if (preview) $(screen, '.preview-bar button').addEventListener('click', () => history.back());
  return screen;
}

/* ---------------------------------------------------------------- arrival and untying */

export function receive(gift, options = {}) {
  const screen = screenFor(gift.to ? `${gift.to}, you've got a letter` : "You've got a letter", options);
  if (gift.ribbon === 'none') return tearScene(gift, options);
  const box = el(`<div class="parcel-box">${parcelSVG(gift)}<button type="button" class="knot-button" aria-label="Untie the ribbon. ${esc(giftLabel(gift))}"></button></div>`);
  const note = el(`<p class="hand beside">pull the ribbon to untie it
    <svg viewBox="0 0 90 60" aria-hidden="true"><path d="M84 8C60-4 34 8 10 46M9 33L9 47L23 45" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></p>`);
  $(screen, '.scene').append(scaled(PAGE.w, PAGE.h, box, UP_TO), note);
  const helper = el('<button type="button" class="link">Untie it for me</button>');
  $(screen, '.after').append(helper);

  let done = false;
  const untie = () => {
    if (done) return;
    done = true;
    swish();
    note.remove();
    helper.style.visibility = 'hidden';
    $(box, '.knot-button').remove();
    animateUntie(box).then(() => tearScene(gift, options));
  };
  helper.addEventListener('click', untie);
  $(box, '.knot-button').addEventListener('pointerdown', untie);
  $(box, '.knot-button').addEventListener('click', untie);
  $$(box, '.ribbon').forEach((r) => r.addEventListener('pointerdown', untie));
  show(screen);
}

function animateUntie(box) {
  if (calm()) {
    const fade = $$(box, '.ribbon, .tag').map((n) => n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished);
    return Promise.all(fade);
  }
  const moves = [];
  const move = (sel, frames, delay, duration, origin) => $$(box, sel).forEach((n) => {
    if (origin) n.style.transformOrigin = origin;
    moves.push(n.animate(frames, { delay, duration, fill: 'forwards', easing: 'cubic-bezier(.45,.05,.35,1)' }).finished);
  });
  // the twine bow is drawn around (0,0), the satin bow around (100,50)
  const centre = box.querySelector('.ribbon .bow path[d^="M0 0"]') ? '0px 0px' : '100px 50px';
  move('.tail-l', [{ transform: 'none' }, { transform: 'translate(-22px,46px) rotate(24deg)', opacity: 0 }], 0, 800, centre);
  move('.tail-r', [{ transform: 'none' }, { transform: 'translate(24px,52px) rotate(-20deg)', opacity: 0 }], 80, 800, centre);
  move('.loop-l', [{ transform: 'none' }, { transform: 'rotate(-24deg) scale(.7,.5)', offset: 0.45 }, { transform: 'rotate(-40deg) scale(0,.2)', opacity: 0 }], 120, 700, centre);
  move('.loop-r', [{ transform: 'none' }, { transform: 'rotate(20deg) scale(.75,.55)', offset: 0.5 }, { transform: 'rotate(34deg) scale(0,.2)', opacity: 0 }], 200, 700, centre);
  move('.knot', [{ transform: 'none' }, { transform: 'scale(0)', opacity: 0 }], 520, 300, centre);
  move('.band-v', [{ transform: 'none' }, { transform: 'translate(14px,560px) rotate(5deg)', opacity: 0 }], 620, 750);
  move('.band-h', [{ transform: 'none' }, { transform: 'translate(-430px,30px) rotate(-4deg)', opacity: 0 }], 700, 700);
  move('.tag', [{ transform: 'none' }, { transform: 'translate(60px,240px) rotate(16deg)', opacity: 0 }], 650, 750);
  return Promise.all(moves);
}

/* ---------------------------------------------------------------- tearing */

/** A 4 x 5 patchwork of ragged pieces that tile the paper exactly. */
function patchwork() {
  const xs = [-44, 92, 182, 268, 404];
  const ys = [-44, 104, 204, 298, 396, 544];
  const jitter = (n) => (Math.random() - 0.5) * n;
  const points = ys.map((y, r) => xs.map((x, c) => [
    c === 0 || c === xs.length - 1 ? x : x + jitter(40),
    r === 0 || r === ys.length - 1 ? y : y + jitter(40),
  ]));
  const edges = new Map();
  const edge = (a, b) => {
    const [r1, c1] = a;
    const [r2, c2] = b;
    const key = `${r1},${c1}-${r2},${c2}`;
    if (!edges.has(key)) {
      const p = points[r1][c1];
      const q = points[r2][c2];
      const outer = (r1 === r2 && (r1 === 0 || r1 === ys.length - 1)) || (c1 === c2 && (c1 === 0 || c1 === xs.length - 1));
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const mid = outer ? [] : Array.from({ length: 6 }, (_, i) => {
        const t = (i + 1) / 7;
        const off = (i % 2 ? 1 : -1) * (2 + Math.random() * 8);
        return [p[0] + (q[0] - p[0]) * t - ((q[1] - p[1]) / len) * off, p[1] + (q[1] - p[1]) * t + ((q[0] - p[0]) / len) * off];
      });
      edges.set(key, [p, ...mid, q]);
    }
    return edges.get(key);
  };
  const pieces = [];
  for (let r = 0; r < ys.length - 1; r++) {
    for (let c = 0; c < xs.length - 1; c++) {
      pieces.push([
        ...edge([r, c], [r, c + 1]),
        ...edge([r, c + 1], [r + 1, c + 1]).slice(1),
        ...[...edge([r + 1, c], [r + 1, c + 1])].reverse().slice(1),
        ...[...edge([r, c], [r + 1, c])].reverse().slice(1, -1),
      ]);
    }
  }
  return pieces;
}

function inside(point, polygon) {
  let hit = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    if (yi > point[1] !== yj > point[1] && point[0] < ((xj - xi) * (point[1] - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

const pointsOf = (piece) => piece.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const PAPER_SHAPE = '<rect x="0" y="0" width="360" height="500"/>';

function tearScene(gift, options) {
  const screen = screenFor('Tear it open', options);
  const pieces = patchwork();
  const torn = new Set();
  const id = ++serial;
  const paper = wrapSVG(gift);
  const stack = el(`<div class="tear" role="button" tabindex="0" aria-label="Wrapped paper. Press Enter to tear off a piece.">
    <div class="under">${cardFront(gift.card)}</div>
    <svg class="sheet" viewBox="0 0 360 500" overflow="visible" aria-hidden="true">
      <defs>
        <mask id="holes-${id}" maskUnits="userSpaceOnUse" x="-90" y="-90" width="540" height="680"><rect x="-90" y="-90" width="540" height="680" fill="#fff"/><g class="holes" fill="#000"></g></mask>
        <clipPath id="edge-${id}">${PAPER_SHAPE}</clipPath>
      </defs>
      <g filter="url(#cast)"><g mask="url(#holes-${id})">${paper}<g class="torn-edges" clip-path="url(#edge-${id})" fill="none" stroke="#FFFDF5" stroke-linejoin="bevel"></g></g></g>
    </svg>
  </div>`);
  const note = el('<p class="hand beside">click or drag to tear. each pull takes a little more</p>');
  $(screen, '.scene').append(scaled(PAGE.w, PAGE.h, stack, UP_TO), note);
  const helper = el('<button type="button" class="link">Unwrap it for me</button>');
  $(screen, '.after').append(helper);

  const ns = 'http://www.w3.org/2000/svg';
  const polygon = (points, attrs = {}) => {
    const p = document.createElementNS(ns, 'polygon');
    p.setAttribute('points', points);
    Object.entries(attrs).forEach(([k, v]) => p.setAttribute(k, v));
    return p;
  };

  function scrap(piece) {
    const points = pointsOf(piece);
    const cx = piece.reduce((s, p) => s + p[0], 0) / piece.length;
    const cy = piece.reduce((s, p) => s + p[1], 0) / piece.length;
    const clip = `scrap-${id}-${++serial}`;
    const node = el(`<div class="scrap" aria-hidden="true">
      <svg class="front" viewBox="0 0 360 500" overflow="visible"><clipPath id="${clip}"><polygon points="${points}"/></clipPath><clipPath id="${clip}-p">${PAPER_SHAPE}</clipPath>
        <g clip-path="url(#${clip}-p)"><g clip-path="url(#${clip})">${paper}<polygon points="${points}" fill="none" stroke="#FFFDF5" stroke-width="9"/></g></g></svg>
      <svg class="back" viewBox="0 0 360 500" overflow="visible"><clipPath id="${clip}-b">${PAPER_SHAPE}</clipPath><g clip-path="url(#${clip}-b)"><polygon points="${points}" fill="#F1E9D6" stroke="#FFFDF5" stroke-width="6"/></g></svg>
    </div>`);
    node.style.transformOrigin = `${cx}px ${cy}px`;
    $(node, '.back').style.transformOrigin = `${cx}px ${cy}px`;
    stack.append(node);
    const dx = (cx - 180) * 0.9 + (Math.random() - 0.5) * 90;
    const spin = (Math.random() - 0.5) * 150;
    const frames = calm()
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [
        { transform: 'translate(0,0) rotate(0deg) rotateX(0deg)', opacity: 1 },
        { transform: `translate(${dx * 0.3}px,-18px) rotate(${spin * 0.25}deg) rotateX(62deg)`, opacity: 1, offset: 0.25 },
        { transform: `translate(${dx}px,${330 + Math.random() * 190}px) rotate(${spin}deg) rotateX(190deg)`, opacity: 0 },
      ];
    node.animate(frames, { duration: calm() ? 250 : 1150 + Math.random() * 300, easing: 'cubic-bezier(.35,.1,.75,.6)', fill: 'forwards' }).finished.then(() => node.remove());
  }

  let finishing = false;
  function tear(index, quiet = false) {
    if (torn.has(index)) return;
    torn.add(index);
    note.classList.add('gone');
    const points = pointsOf(pieces[index]);
    $(stack, '.holes').append(polygon(points));
    $(stack, '.torn-edges').append(polygon(points, { 'stroke-width': 11 }), polygon(points, { 'stroke-width': 17, 'stroke-dasharray': '2 5', opacity: '.75' }));
    scrap(pieces[index]);
    if (!quiet) rip();
    // Once most of it is gone, the rest slips off by itself.
    if (!finishing && torn.size >= Math.ceil(pieces.length * 0.65)) finish(110);
    if (torn.size === pieces.length) setTimeout(() => revealScene(gift, options), calm() ? 300 : 1100);
  }

  function finish(gap) {
    finishing = true;
    helper.style.visibility = 'hidden';
    const middle = (p) => Math.hypot(p.reduce((s, q) => s + q[0], 0) / p.length - 180, p.reduce((s, q) => s + q[1], 0) / p.length - 230);
    pieces.map((p, i) => i).filter((i) => !torn.has(i)).sort((a, b) => middle(pieces[a]) - middle(pieces[b]))
      .forEach((i, n) => setTimeout(() => tear(i, n % 2 === 1), n * gap));
  }

  const toPaper = (e) => {
    const box = stack.getBoundingClientRect();
    return [((e.clientX - box.left) / box.width) * PAGE.w, ((e.clientY - box.top) / box.height) * PAGE.h];
  };
  const tearAt = (e) => {
    const at = toPaper(e);
    if (at[0] < 0 || at[0] > PAGE.w || at[1] < 0 || at[1] > PAGE.h) return;
    const index = pieces.findIndex((p) => inside(at, p));
    if (index >= 0) tear(index);
  };
  stack.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    stack.setPointerCapture(e.pointerId);
    tearAt(e);
  });
  stack.addEventListener('pointermove', (e) => { if (stack.hasPointerCapture(e.pointerId)) tearAt(e); });
  stack.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    const next = pieces.findIndex((_, i) => !torn.has(i));
    if (next >= 0) tear(next);
  });
  helper.addEventListener('click', () => finish(95));
  show(screen);
}

/* ---------------------------------------------------------------- the card */

function revealScene(gift, options) {
  if (!document.querySelector('.tear')) return; // the reader has already left
  const screen = screenFor(gift.from ? `A card from ${gift.from}` : 'Your card', options);
  const wide = !narrow();
  const page = el('<div class="leaf right"></div>');
  const letter = letterPage(gift);
  page.append(letter, itemLayer(gift, 'page'));
  page.inert = true;
  const cover = el(`<div class="cover" role="button" tabindex="0" aria-label="Open the card"><span>${cardFront(gift.card)}</span><span class="back">${insideLeft(gift.card)}</span></div>`);
  const book = el(`<div class="book ${wide ? 'wide' : 'single'}"></div>`);
  book.append(page, cover);
  const note = el('<p class="hand beside">tap the card to open it</p>');
  $(screen, '.scene').append(scaled(wide ? PAGE.w * 2 : PAGE.w, PAGE.h, book, UP_TO), note);

  cover.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cover.click(); }
  });
  cover.addEventListener('click', () => {
    if (book.classList.contains('open')) return;
    swish();
    note.remove();
    book.classList.add('open');
    page.inert = false;
    cover.tabIndex = -1;
    if (!calm()) $(letter, '.ink').animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 2200, delay: 700, fill: 'backwards', easing: 'ease-in-out' });
    const again = el('<button type="button" class="link">Wrap it up again</button>');
    again.addEventListener('click', () => receive(gift, options));
    $(screen, '.after').append(again);
    if (!options.preview) {
      const back = el('<button type="button" class="link accent">Write one back</button>');
      back.addEventListener('click', () => options.onReply?.(gift));
      $(screen, '.after').append(back);
    }
  });
  show(screen);
  chime();
}

/* ---------------------------------------------------------------- pasting a code */

const PROBLEMS = {
  none: "There's no gift code in that. Paste the whole message, including the part in square brackets.",
  cut: 'That code is cut off or changed. Copy the whole message and paste it again.',
  browser: 'This browser is too old to open the letter. Try an up-to-date one.',
  link: 'That link arrived cut off. Ask for it again, or paste the whole message here.',
};

export function pasteScreen({ problem, onGift }) {
  const screen = el(`<section class="screen paste">
    <h1 tabindex="-1" data-focus>Open your letter</h1>
    <p>Paste the message you were sent.</p>
    <textarea class="slip-field" rows="8" aria-label="The message you were sent" placeholder="Quoted email marks and line breaks are fine."></textarea>
    <div class="actions"><button type="button" class="ribbon-btn">Open it</button><p class="problem" role="alert">${problem ? PROBLEMS[problem] : ''}</p></div>
    <button type="button" class="link instead">Write a letter instead</button>
  </section>`);
  $(screen, '.ribbon-btn').addEventListener('click', async () => {
    try {
      const gift = await decodeGift(findToken($(screen, 'textarea').value));
      onGift(gift);
    } catch (error) {
      $(screen, '.problem').textContent = PROBLEMS[error.reason] ?? PROBLEMS.cut;
    }
  });
  $(screen, '.instead').addEventListener('click', () => go('welcome'));
  show(screen);
}
