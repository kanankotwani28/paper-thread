// The letter page, and the layer of stickers and words that can be moved about.
import { FONTS, INKS, PAGE, byId } from './catalog.js';
import { itemArt, esc } from './art.js';
import { el } from './ui.js';

const PAD = { x: 30, top: 34, bottom: 30 };
const boxW = PAGE.w - PAD.x * 2;
const boxH = PAGE.h - PAD.top - PAD.bottom;
const leading = (font) => (font.id === 'apple' ? 1.7 : 1.38);

let mirror;
/**
 * Largest size at which the whole letter fits the page. `fits` says whether that is within the
 * handwriting's readable range; below it the size keeps shrinking so no words are ever cut off.
 */
export function fitSize(text, fontId) {
  const font = byId(FONTS, fontId);
  mirror ??= document.body.appendChild(el(`<div class="ink mirror" aria-hidden="true" style="width:${boxW}px"></div>`));
  mirror.style.fontFamily = font.family;
  mirror.textContent = `${text}\u200b`;
  for (let size = font.max; size >= 6; size -= 0.5) {
    mirror.style.fontSize = `${size}px`;
    mirror.style.lineHeight = `${Math.round(size * leading(font))}px`;
    if (mirror.offsetHeight <= boxH) return { size, fits: size >= font.min };
  }
  return { size: 6, fits: false };
}

export const loadFont = (fontId) => {
  const font = byId(FONTS, fontId);
  return document.fonts.load(`${font.max}px ${font.family}`).catch(() => {});
};

/** The right-hand page of the card. When editable, you type straight onto it. */
export function letterPage(gift, { editable = false, onType } = {}) {
  const page = el(`<div class="page">${editable
    ? `<textarea class="ink" spellcheck="true" aria-label="Your letter" maxlength="800"></textarea>`
    : '<div class="ink"></div>'}</div>`);
  const ink = page.firstElementChild;
  Object.assign(ink.style, { left: `${PAD.x}px`, top: `${PAD.top}px`, width: `${boxW}px`, height: `${boxH}px` });
  if (editable) ink.value = gift.text;
  else ink.textContent = gift.text;

  page.refit = () => {
    const font = byId(FONTS, gift.font);
    const { size, fits } = fitSize(gift.text, gift.font);
    const line = Math.round(size * leading(font));
    ink.style.fontFamily = font.family;
    ink.style.fontSize = `${size}px`;
    ink.style.lineHeight = `${line}px`;
    ink.style.color = byId(INKS, gift.ink).hex;
    page.style.setProperty('--line', `${line}px`);
    page.style.setProperty('--first', `${PAD.top + line - 5}px`);
    return fits;
  };
  page.refit();
  loadFont(gift.font).then(page.refit);

  if (editable) {
    let last = gift.text;
    ink.addEventListener('input', () => {
      const fitted = fitSize(last, gift.font).fits;
      gift.text = ink.value;
      const fits = page.refit();
      // Never let writing run off the card: undo a change that cannot fit. A shorter paste can
      // still be taller, so length only decides when the letter already overflowed (a font change).
      if (!fits && (fitted || ink.value.length > last.length)) {
        ink.value = gift.text = last;
        page.refit();
        onType?.(false);
        return;
      }
      last = gift.text;
      onType?.(true);
    });
  }
  return page;
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const turn = (deg) => ((((deg + 180) % 360) + 360) % 360) - 180;

/** Stickers and words on one surface ('page' or 'wrap'): drag, turn, resize, remove. */
export function itemLayer(gift, surface, { editable = false, onChange, onSelect } = {}) {
  const layer = el(`<div class="items${editable ? ' editable' : ''}"></div>`);
  const nodes = new Map();
  let selected = null;

  function place(node, item) {
    const art = itemArt(item);
    const w = (art.w * item.s) / 100;
    const h = (art.h * item.s) / 100;
    Object.assign(node.style, { left: `${item.x - w / 2}px`, top: `${item.y - h / 2}px`, width: `${w}px`, height: `${h}px`, transform: `rotate(${item.r}deg)` });
  }

  function draw(node, item) {
    const art = itemArt(item);
    node.querySelector('.art').innerHTML = `<svg viewBox="${-art.w / 2} ${-art.h / 2} ${art.w} ${art.h}" overflow="visible" aria-hidden="true">${art.inner}</svg>`;
    node.setAttribute('aria-label', `${item.k === 's' ? art.label : `words: ${esc(item.t)}`}. Arrow keys move it, plus and minus resize, square brackets turn, delete removes.`);
    place(node, item);
  }

  function select(item) {
    selected = item;
    nodes.forEach((node, it) => node.classList.toggle('selected', it === item));
    onSelect?.(item);
  }

  function remove(item) {
    gift.items.splice(gift.items.indexOf(item), 1);
    nodes.get(item)?.remove();
    nodes.delete(item);
    if (selected === item) select(null);
    onChange?.();
  }

  function track(event, move) {
    const target = event.currentTarget;
    target.setPointerCapture(event.pointerId);
    const end = () => {
      target.removeEventListener('pointermove', move);
      target.removeEventListener('pointerup', end);
      target.removeEventListener('pointercancel', end);
      onChange?.();
    };
    target.addEventListener('pointermove', move);
    target.addEventListener('pointerup', end);
    target.addEventListener('pointercancel', end);
  }

  function mount(item) {
    const node = el(`<div class="item"><div class="art"></div></div>`);
    nodes.set(item, node);
    layer.append(node);
    draw(node, item);
    if (!editable) return node;
    node.tabIndex = 0;
    node.setAttribute('role', 'button');
    node.insertAdjacentHTML('beforeend', `<button type="button" class="handle drop" aria-label="Remove">×</button><button type="button" class="handle spin" aria-label="Turn">↻</button><button type="button" class="handle size" aria-label="Resize">⤡</button>`);

    const logicalPerPixel = () => PAGE.w / layer.getBoundingClientRect().width;
    node.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.handle')) return;
      e.preventDefault();
      select(item);
      node.focus({ preventScroll: true });
      const k = logicalPerPixel();
      const start = { px: e.clientX, py: e.clientY, x: item.x, y: item.y };
      track(e, (m) => {
        item.x = Math.round(clamp(start.x + (m.clientX - start.px) * k, -20, PAGE.w + 20));
        item.y = Math.round(clamp(start.y + (m.clientY - start.py) * k, -20, PAGE.h + 20));
        place(node, item);
      });
    });

    const around = (handle, apply) => handle.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const box = node.getBoundingClientRect();
      const cx = box.left + box.width / 2;
      const cy = box.top + box.height / 2;
      const measure = (p) => ({ d: Math.hypot(p.clientX - cx, p.clientY - cy), a: (Math.atan2(p.clientY - cy, p.clientX - cx) * 180) / Math.PI });
      const start = { ...measure(e), s: item.s, r: item.r };
      track(e, (m) => {
        apply(measure(m), start);
        place(node, item);
      });
    });
    around(node.querySelector('.size'), (now, start) => { item.s = Math.round(clamp((start.s * now.d) / Math.max(1, start.d), 40, 300)); });
    around(node.querySelector('.spin'), (now, start) => { item.r = Math.round(turn(start.r + now.a - start.a)); });
    node.querySelector('.drop').addEventListener('click', () => remove(item));

    node.addEventListener('focus', () => select(item));
    node.addEventListener('keydown', (e) => {
      const step = e.shiftKey ? 1 : 8;
      const moves = {
        ArrowLeft: () => { item.x -= step; }, ArrowRight: () => { item.x += step; },
        ArrowUp: () => { item.y -= step; }, ArrowDown: () => { item.y += step; },
        '+': () => { item.s = clamp(item.s + 10, 40, 300); }, '=': () => { item.s = clamp(item.s + 10, 40, 300); },
        '-': () => { item.s = clamp(item.s - 10, 40, 300); },
        '[': () => { item.r = turn(item.r - 10); }, ']': () => { item.r = turn(item.r + 10); },
      };
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); remove(item); return; }
      if (!moves[e.key]) return;
      e.preventDefault();
      moves[e.key]();
      item.x = clamp(item.x, -20, PAGE.w + 20);
      item.y = clamp(item.y, -20, PAGE.h + 20);
      place(node, item);
      onChange?.();
    });
    return node;
  }

  gift.items.filter((i) => i.on === surface).forEach(mount);
  layer.add = (item) => {
    gift.items.push(item);
    mount(item);
    select(item);
    onChange?.();
  };
  layer.redraw = (item) => nodes.has(item) && draw(nodes.get(item), item);
  layer.deselect = () => select(null);
  document.fonts.ready.then(() => nodes.forEach((node, item) => draw(node, item)));
  return layer;
}
