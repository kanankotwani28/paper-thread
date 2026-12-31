// The sender's side: welcome, then Card, Letter, Decorate, Wrap, Send.
import { CARDS, CARD_CATEGORIES, FONTS, INKS, PAPERS, RIBBONS, RCOLORS, TAPES, STICKER_THEMES, PAGE, byId, stickerUrl } from './catalog.js';
import { LIMITS, normalizeGift, encodeGift, decodeGift, makeToken, makeCode, makeLink } from './codec.js';
import { cardFront, insideLeft, parcelSVG, swatch, esc } from './art.js';
import { el, $, $$, show, scaled, stepper, footer, copyFrom, narrow } from './ui.js';
import { letterPage, itemLayer } from './surface.js';
import { loadDraft, saveDraft, blankDraft, hasDraft } from './draft.js';

let draft = loadDraft();
let actions = {}; // supplied by main.js: openPaste(), preview(gift)
let cardFilter = 'all';
let themeOpen = 'cute';

const ORDER = ['card', 'letter', 'decorate', 'wrap', 'send'];
let saveTimer;
const save = () => {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => saveDraft(draft), 250);
};
window.addEventListener('pagehide', () => saveDraft(draft));

export const setActions = (a) => { actions = a; };

export function go(step) {
  history.pushState({ step }, '', location.pathname + location.search);
  render(step);
}

export function render(step) {
  if (step !== 'welcome' && !ORDER.includes(step)) step = 'welcome';
  if (step !== 'welcome') {
    draft.step = step;
    save();
  }
  show(screens[step]());
}

/** Starts a reply, swapping the names, unless that would throw away an unsent letter. */
export function reply(received) {
  if (hasDraft(draft)) return go('welcome');
  draft = blankDraft();
  Object.assign(draft.gift, { to: received.from, from: received.to });
  saveDraft(draft);
  go('card');
}

/** A button that asks to be pressed twice before doing something that loses work. */
function twice(button, warning, act) {
  let armed = false;
  button.addEventListener('click', () => {
    if (armed) return act();
    armed = true;
    button.textContent = warning;
    setTimeout(() => { armed = false; button.textContent = button.dataset.rest; }, 4000);
  });
  button.dataset.rest = button.textContent;
}

function startOver() {
  draft = blankDraft();
  saveDraft(draft);
  go('card');
}

/* ---------------------------------------------------------------- welcome */

function welcome() {
  const resume = hasDraft(draft);
  const screen = el(`<section class="screen welcome">
    <p class="brand">Paper &amp; Thread</p>
    <div class="intro">
      <h1 tabindex="-1" data-focus>Write a letter, wrap it, and send it to someone you love.</h1>
      <p>No account, nothing stored on a server. The whole gift travels inside what you send.</p>
      <div class="actions">
        <button type="button" class="ribbon-btn start">${resume ? 'Carry on your letter' : 'Start a letter'}</button>
        <button type="button" class="link open">Open a letter you received</button>
      </div>
      ${resume ? `<div class="slip"><p>You have an unsent letter<span class="who">${draft.gift.to ? ` to ${esc(draft.gift.to)}` : ''}</span>.</p><button type="button" class="link fresh">Start a new one instead</button></div>` : ''}
    </div>
    <figure class="hero"><div class="tilt"></div>
      <div class="names" role="group" aria-label="Names for the gift tag">
        <label><span>For</span><input type="text" data-who="to" maxlength="${LIMITS.name}" placeholder="their name" autocomplete="off" value="${esc(draft.gift.to)}"></label>
        <label><span>From</span><input type="text" data-who="from" maxlength="${LIMITS.name}" placeholder="your name" autocomplete="off" value="${esc(draft.gift.from)}"></label>
      </div>
      <figcaption class="hand">write your names, then make one of these</figcaption></figure>
  </section>`);
  // The tag on the sample parcel carries whatever names have been typed, ready for the real one.
  const paintTag = () => {
    $(screen, '.tilt').innerHTML = parcelSVG(normalizeGift({ to: draft.gift.to || 'you', from: draft.gift.from || 'someone' }));
  };
  paintTag();
  $$(screen, '.names input').forEach((input) => input.addEventListener('input', () => {
    draft.gift[input.dataset.who] = input.value.slice(0, LIMITS.name);
    paintTag();
    const who = $(screen, '.slip .who');
    if (who) who.textContent = draft.gift.to ? ` to ${draft.gift.to}` : '';
    save();
  }));
  $(screen, '.start').addEventListener('click', () => go(resume ? draft.step : 'card'));
  $(screen, '.open').addEventListener('click', () => actions.openPaste());
  if (resume) twice($(screen, '.fresh'), 'This clears the unsent one. Press again.', startOver);
  return screen;
}

/* ---------------------------------------------------------------- shared step frame */

function frame(index, name, nextLabel, onNext) {
  const screen = el(`<section class="screen step step-${name}"></section>`);
  const bar = footer(nextLabel, {
    onBack: () => go(index === 0 ? 'welcome' : ORDER[index - 1]),
    onNext: () => onNext(bar),
  });
  screen.append(stepper(index, (i) => go(ORDER[i])), el('<main></main>'), bar);
  return { screen, main: $(screen, 'main'), bar };
}

/** The open card: printed inside on the left, the letter on the right. Phones get the letter page alone. */
function spread(rightLeaf, maxScale = 1.15, phoneTall = 0.6) {
  const wide = !narrow();
  const left = wide ? el(`<div class="leaf left">${insideLeft(draft.gift.card)}</div>`) : null;
  const book = el(`<div class="spread${wide ? '' : ' single'}"></div>`);
  book.append(...[left, rightLeaf].filter(Boolean));
  return scaled(wide ? PAGE.w * 2 : PAGE.w, PAGE.h, book, { max: maxScale, tall: wide ? 0.68 : phoneTall });
}

/* ---------------------------------------------------------------- 1. card */

function cardStep() {
  const { screen, main, bar } = frame(0, 'card', 'Write the letter', (b) => {
    if (!draft.picked) return b.hint('Pick a card first.');
    go('letter');
  });
  main.append(
    el('<h1 tabindex="-1" data-focus>Choose a card</h1>'),
    el(`<div class="filters" role="group" aria-label="Card categories">${CARD_CATEGORIES.map((c) => `<button type="button" class="tab" data-cat="${c.id}">${c.name}</button>`).join('')}</div>`),
    el('<ul class="cards"></ul>'),
  );
  const list = $(main, '.cards');
  const paint = () => {
    $$(main, '.tab').forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.cat === cardFilter)));
    const shown = CARDS.filter((c) => cardFilter === 'all' || c.cat === cardFilter);
    list.replaceChildren(...shown.map((c) => {
      const on = draft.picked && draft.gift.card === c.id;
      const item = el(`<li><button type="button" class="card" data-id="${c.id}" aria-pressed="${on}" aria-label="${c.caption ? esc(c.caption) : 'Blank card'}">${cardFront(c.id)}</button></li>`);
      $(item, 'button').addEventListener('click', () => {
        draft.gift.card = c.id;
        draft.picked = true;
        save();
        bar.hint('');
        $$(list, '.card').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === c.id)));
      });
      return item;
    }));
  };
  $$(main, '.tab').forEach((t) => t.addEventListener('click', () => { cardFilter = t.dataset.cat; paint(); }));
  paint();
  return screen;
}

/* ---------------------------------------------------------------- 2. letter */

function letterStep() {
  let warned = false;
  const { screen, main, bar } = frame(1, 'letter', 'Decorate it', (b) => {
    if (!draft.gift.text.trim() && !warned) {
      warned = true;
      return b.hint('The page is still empty. Press again to carry on.');
    }
    if (!page.refit()) return b.hint('Shorten the letter a little so it all fits.');
    go('decorate');
  });
  const count = () => `${draft.gift.text.length} / ${LIMITS.text}`;
  const panel = el(`<aside class="panel">
    <h2>Handwriting</h2>
    <div class="fonts" role="radiogroup" aria-label="Handwriting">${FONTS.map((f) => `<button type="button" role="radio" data-id="${f.id}" style="font-family:${f.family}">${f.name}</button>`).join('')}</div>
    <h2>Ink</h2>
    <div class="inks" role="radiogroup" aria-label="Ink colour">${INKS.map((i) => `<button type="button" role="radio" data-id="${i.id}" style="--c:${i.hex}" aria-label="${i.name}"></button>`).join('')}</div>
    <p class="counter"><span>${count()}</span> characters</p>
  </aside>`);
  const page = letterPage(draft.gift, {
    editable: true,
    onType: (fits) => {
      $(panel, '.counter span').textContent = count();
      bar.hint(fits ? '' : 'The page is full.');
      save();
    },
  });
  const paint = () => {
    $$(panel, '.fonts button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.id === draft.gift.font)));
    $$(panel, '.inks button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.id === draft.gift.ink)));
    page.refit();
  };
  $$(panel, '.fonts button').forEach((b) => b.addEventListener('click', () => {
    draft.gift.font = b.dataset.id;
    paint();
    document.fonts.load(`20px ${byId(FONTS, draft.gift.font).family}`).then(() => {
      if (!page.refit()) bar.hint('This handwriting is larger: shorten the letter a little so it all fits.');
    });
    save();
  }));
  $$(panel, '.inks button').forEach((b) => b.addEventListener('click', () => { draft.gift.ink = b.dataset.id; paint(); save(); }));
  const leaf = el('<div class="leaf right"></div>');
  leaf.append(page);
  const stage = el('<div class="stage"></div>');
  stage.append(spread(leaf, 1.15, 0.5), el('<p class="hand under">click the page and write</p>'));
  main.append(el('<h1 class="quiet" tabindex="-1" data-focus>Write your letter</h1>'), stage, panel);
  paint();
  return screen;
}

/* ---------------------------------------------------------------- stickers and words (steps 3 and 4) */

const SPOTS = {
  // Letters fill from the top, so the first stickers land along the bottom, clear of the words.
  page: [[300, 446], [62, 452], [180, 456], [316, 330], [300, 40], [52, 30], [180, 30], [40, 260]],
  wrap: [[76, 420], [288, 92], [80, 92], [292, 210], [90, 300], [180, 450], [276, 420], [180, 60]],
};

/** The sticker drawer. `ref.layer` is the surface new things land on. */
function tray(surface, ref, bar) {
  const node = el(`<div class="tray">
    <div class="themes" role="group" aria-label="Sticker themes">${STICKER_THEMES.map((t) => `<button type="button" class="tab" data-id="${t.id}">${t.name}</button>`).join('')}</div>
    <div class="stickers"></div>
    <button type="button" class="link add-words">Add some text</button>
    <div class="words" hidden>
      <label>Your words <input type="text" maxlength="${LIMITS.itemText}"></label>
      <label>Handwriting <select>${FONTS.map((f) => `<option value="${f.id}">${f.name}</option>`).join('')}</select></label>
      <div class="inks" role="radiogroup" aria-label="Ink colour">${INKS.map((i) => `<button type="button" role="radio" data-id="${i.id}" style="--c:${i.hex}" aria-label="${i.name}"></button>`).join('')}</div>
    </div>
  </div>`);
  const input = $(node, 'input');
  const select = $(node, 'select');
  let words = null;

  const add = (item) => {
    if (draft.gift.items.length >= LIMITS.items) return bar.hint(`That is all ${LIMITS.items} pieces. Remove one to add another.`);
    const spots = SPOTS[surface];
    const used = draft.gift.items.filter((i) => i.on === surface).length;
    const [x, y] = spots[used % spots.length];
    const nudge = Math.floor(used / spots.length) * 14;
    // Words are wider than stickers, so they start in the middle where they can't hang off an edge.
    const at = item.k === 't' ? { x: 180, y: 446 - ((used * 34) % 170), r: -3 } : { x: x - nudge, y: y - nudge, r: [-8, 6, -4, 9, -6][used % 5] };
    ref.layer.add({ on: surface, s: 100, ...at, ...item });
    return true;
  };

  const paintThemes = () => {
    $$(node, '.tab').forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.id === themeOpen)));
    $(node, '.stickers').replaceChildren(...byId(STICKER_THEMES, themeOpen).stickers.map((s) => {
      const b = el(`<button type="button" class="sticker" aria-label="Add ${s.label}"><svg viewBox="0 0 72 72" overflow="visible" aria-hidden="true"><image href="${stickerUrl(s.code)}" width="72" height="72" filter="url(#cut)"/></svg></button>`);
      b.addEventListener('click', () => add({ k: 's', id: s.id }));
      return b;
    }));
  };
  $$(node, '.tab').forEach((t) => t.addEventListener('click', () => { themeOpen = t.dataset.id; paintThemes(); }));

  const paintWords = () => $$(node, '.words .inks button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.id === words?.ink)));
  const change = (patch) => {
    if (!words) return;
    Object.assign(words, patch);
    ref.layer.redraw(words);
    paintWords();
    save();
  };
  input.addEventListener('input', () => change({ t: input.value }));
  select.addEventListener('change', () => change({ font: select.value }));
  $$(node, '.words .inks button').forEach((b) => b.addEventListener('click', () => change({ ink: b.dataset.id })));
  $(node, '.add-words').addEventListener('click', () => {
    if (add({ k: 't', t: 'with love', font: draft.gift.font, ink: draft.gift.ink })) input.select();
  });

  node.selected = (item) => {
    words = item?.k === 't' ? item : null;
    $(node, '.words').hidden = !words;
    if (!words) return;
    input.value = words.t;
    select.value = words.font;
    paintWords();
  };
  paintThemes();
  return node;
}

/* ---------------------------------------------------------------- 3. decorate */

function decorateStep() {
  const { screen, main, bar } = frame(2, 'decorate', 'Wrap it up', () => go('wrap'));
  const ref = {};
  const drawer = tray('page', ref, bar);
  ref.layer = itemLayer(draft.gift, 'page', { editable: true, onChange: () => { bar.hint(''); save(); }, onSelect: drawer.selected });
  const leaf = el('<div class="leaf right"></div>');
  leaf.append(letterPage(draft.gift), ref.layer);
  const stage = el('<div class="stage"></div>');
  stage.append(spread(leaf, 1.15, 0.48), el('<p class="hand under">drag, turn, resize or remove anything</p>'));
  stage.addEventListener('pointerdown', (e) => { if (!e.target.closest('.item')) ref.layer.deselect(); });
  const panel = el('<aside class="panel paper-sheet"></aside>');
  panel.append(drawer);
  main.append(el('<h1 class="quiet" tabindex="-1" data-focus>Decorate the card</h1>'), stage, panel);
  return screen;
}

/* ---------------------------------------------------------------- 4. wrap */

const SECTIONS = [['paper', 'Paper'], ['ribbon', 'Ribbon'], ['tape', 'Tape'], ['tag', 'Tag'], ['stick', 'Stickers']];
let section = 'paper';

function wrapStep() {
  const { screen, main, bar } = frame(3, 'wrap', 'Get it ready', () => go('send'));
  const gift = draft.gift;
  const ref = {};
  const drawer = tray('wrap', ref, bar);
  ref.layer = itemLayer(gift, 'wrap', { editable: true, onChange: () => { bar.hint(''); save(); }, onSelect: drawer.selected });
  const art = el('<div class="art-host"></div>');
  const box = el('<div class="parcel-box"></div>');
  box.append(art, ref.layer);
  const stage = el('<div class="stage"></div>');
  stage.append(scaled(PAGE.w, PAGE.h, box, { max: 1.1, tall: narrow() ? 0.42 : 0.68 }), el('<p class="hand under">stickers can go on the outside too</p>'));
  stage.addEventListener('pointerdown', (e) => { if (!e.target.closest('.item')) ref.layer.deselect(); });

  const choice = (group, id, inner, label) => `<button type="button" role="radio" data-group="${group}" data-id="${id}" aria-label="${label}">${inner}</button>`;
  const panel = el(`<aside class="panel">
    <div class="sections" role="group" aria-label="Wrapping options">${SECTIONS.map(([id, name]) => `<button type="button" class="tab" data-section="${id}">${name}</button>`).join('')}</div>
    <div data-part="paper"><h2>Paper</h2><div class="swatches" role="radiogroup" aria-label="Paper">${PAPERS.map((p) => choice('paper', p.id, swatch(p.id), p.name)).join('')}</div></div>
    <div data-part="ribbon"><h2>Ribbon</h2>
      <div class="words-row" role="radiogroup" aria-label="Ribbon style">${RIBBONS.map((r) => choice('ribbon', r.id, r.name, r.name)).join('')}</div>
      <div class="inks satin" role="radiogroup" aria-label="Ribbon colour">${RCOLORS.map((c) => `<button type="button" role="radio" data-group="rcolor" data-id="${c.id}" style="--c:${c.hex}" aria-label="${c.name}"></button>`).join('')}</div></div>
    <div data-part="tape"><h2>Tape</h2><div class="tapes" role="radiogroup" aria-label="Tape">${TAPES.map((t) => choice('tape', t.id, t.hex ? `<span style="--c:${t.hex}"></span>` : 'none', t.name)).join('')}</div></div>
    <div data-part="tag"><h2>Gift tag</h2><div class="names">
      <label>For <input type="text" data-name="to" maxlength="${LIMITS.name}" autocomplete="off"></label>
      <label>From <input type="text" data-name="from" maxlength="${LIMITS.name}" autocomplete="off"></label></div></div>
    <div data-part="stick"><h2>Stickers</h2></div>
  </aside>`);
  $(panel, '[data-part="stick"]').append(drawer);

  const paint = () => {
    art.innerHTML = parcelSVG(gift, { items: false });
    $$(panel, '[data-group]').forEach((b) => b.setAttribute('aria-checked', String(gift[b.dataset.group] === b.dataset.id)));
    $$(panel, '[data-section]').forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.section === section)));
    $$(panel, '[data-part]').forEach((p) => p.classList.toggle('open', p.dataset.part === section));
  };
  $$(panel, '[data-group]').forEach((b) => b.addEventListener('click', () => { gift[b.dataset.group] = b.dataset.id; paint(); save(); }));
  $$(panel, '[data-section]').forEach((t) => t.addEventListener('click', () => { section = t.dataset.section; paint(); }));
  $$(panel, '[data-name]').forEach((i) => {
    i.value = gift[i.dataset.name];
    i.addEventListener('input', () => { gift[i.dataset.name] = i.value; paint(); save(); });
  });
  main.append(el('<h1 class="quiet" tabindex="-1" data-focus>Wrap your letter</h1>'), stage, panel);
  paint();
  document.fonts.ready.then(paint);
  return screen;
}

/* ---------------------------------------------------------------- 5. send */

// Some hosts (a sandboxed frame, a file on disk) drop everything after # in a link.
const linkWontTravel = () => window.self !== window.top || !/^https?:$/.test(location.protocol) || /claude|usercontent/.test(location.hostname);
let codeMode = null;

function sendStep() {
  const { screen, main, bar } = frame(4, 'send', 'Write another', () => {
    if (screen.dataset.armed) return startOver();
    screen.dataset.armed = '1';
    bar.hint('This clears the letter you just made. Copy it first, then press again.');
  });
  const gift = normalizeGift(draft.gift);
  const stage = el('<div class="stage"></div>');
  const box = el(`<div class="parcel-box">${parcelSVG(gift)}</div>`);
  stage.append(scaled(PAGE.w, PAGE.h, box, { max: 0.95, tall: narrow() ? 0.28 : 0.66, floor: narrow() ? 200 : 300 }));
  const local = /^(localhost|127\.|\[::1\])/.test(location.hostname);
  const panel = el(`<aside class="panel">
    <h1 tabindex="-1" data-focus>Your gift is ready</h1>
    <p class="lead"></p>
    <h2 class="link-title">Link</h2>
    <div class="copy-row"><input class="slip-field link-field" readonly aria-label="Link to your gift"><button type="button" class="link copy-link">Copy link</button></div>
    <h2>Message for email or text</h2>
    <div class="copy-row"><textarea class="slip-field message" rows="5" readonly aria-label="Message to send"></textarea><button type="button" class="link copy-message">Copy message</button></div>
    <button type="button" class="ribbon-btn try">Try opening it</button>
    <button type="button" class="link mode"></button>
    ${local ? '<p class="warn">You are running this on your own computer, so the link only opens here until the site is published.</p>' : ''}
  </aside>`);
  main.append(stage, panel);

  let token = '';
  const paint = () => {
    const code = codeMode ?? (linkWontTravel() || token.length > 6000);
    const base = location.href.split(/[?#]/)[0];
    const link = code ? `${base}#open` : makeLink(base, token);
    const hello = gift.to ? `${gift.to}, I wrapped something for you.` : 'I wrapped something for you.';
    $(panel, '.lead').textContent = code
      ? 'A long link may not survive here, so send the whole message. The gift is the code inside it.'
      : 'Send the link any way you like. Everything you made is inside it.';
    $(panel, '.link-title').textContent = code ? 'Short link' : 'Link';
    $(panel, '.link-field').value = link;
    $(panel, '.message').value = code ? `${hello}\nOpen ${link} and paste this whole message.\n${makeCode(token)}` : `${hello}\nUntie it here: ${link}`;
    $(panel, '.mode').textContent = code ? 'Use one long link instead' : 'Link getting cut off? Use a gift code';
    $(panel, '.mode').onclick = () => { codeMode = !code; paint(); };
  };
  const ready = encodeGift(gift).then((payload) => { token = makeToken(payload); paint(); });
  $(panel, '.copy-link').addEventListener('click', (e) => ready.then(() => copyFrom($(panel, '.link-field'), e.target)));
  $(panel, '.copy-message').addEventListener('click', (e) => ready.then(() => copyFrom($(panel, '.message'), e.target)));
  // Open what the link actually carries, not the draft, so the preview is honest.
  $(panel, '.try').addEventListener('click', () => ready.then(() => decodeGift(token)).then((received) => actions.preview(received)));
  return screen;
}

const screens = { welcome, card: cardStep, letter: letterStep, decorate: decorateStep, wrap: wrapStep, send: sendStep };

/** Redraws the current writing step when the window crosses the phone width. */
window.matchMedia('(max-width: 760px)').addEventListener('change', () => {
  const step = history.state?.step;
  if (document.querySelector('.screen.step') && ORDER.includes(step)) render(step);
});
