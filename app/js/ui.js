// Small DOM helpers shared by the writing and reading screens.
import { bowSVG, esc } from './art.js';

export function el(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

export const $ = (root, sel) => root.querySelector(sel);
export const $$ = (root, sel) => [...root.querySelectorAll(sel)];
export const narrow = () => window.matchMedia('(max-width: 760px)').matches;
export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function show(screen) {
  const app = document.getElementById('app');
  app.replaceChildren(screen);
  window.scrollTo(0, 0);
  const heading = screen.querySelector('[data-focus]');
  heading?.focus({ preventScroll: true });
}

/**
 * A surface drawn at a fixed logical size and scaled to the room available, so
 * text wraps and stickers sit identically on a phone and a desktop.
 */
export function scaled(width, height, content, { max = 1.2, tall = 0.66, floor = 300 } = {}) {
  const frame = el('<div class="fit"><div class="sizer"><div class="logical"></div></div></div>');
  const sizer = frame.firstElementChild;
  const logical = sizer.firstElementChild;
  logical.style.width = `${width}px`;
  logical.style.height = `${height}px`;
  logical.append(...[content].flat());
  const resize = () => {
    if (!frame.clientWidth) return;
    const room = Math.max(floor, window.innerHeight * tall);
    const k = Math.min(frame.clientWidth / width, room / height, max);
    sizer.style.width = `${width * k}px`;
    sizer.style.height = `${height * k}px`;
    logical.style.transform = `scale(${k})`;
    logical.style.setProperty('--inv', String(1 / k));
  };
  new ResizeObserver(resize).observe(frame);
  return frame;
}

const STEPS = ['Card', 'Letter', 'Decorate', 'Wrap', 'Send'];

export function stepper(current, onGo) {
  const bow = `<svg class="step-bow" viewBox="0 0 200 160" aria-hidden="true">${bowSVG('red')}</svg>`;
  const nav = el(`<nav class="thread" aria-label="Steps"><svg class="thread-line" viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 11Q50 2 100 10T200 10T300 11T400 8" fill="none" stroke="#A8977B" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg><ol>${STEPS.map((name, i) =>
    `<li class="${i < current ? 'done' : i === current ? 'now' : ''}"><button type="button" ${i === current ? 'aria-current="step"' : ''} ${i > current ? 'disabled' : ''}><span>${name}</span><i>${i === current ? bow : ''}</i></button></li>`).join('')}</ol></nav>`);
  $$(nav, 'button').forEach((b, i) => b.addEventListener('click', () => i < current && onGo(i)));
  return nav;
}

export function footer(nextLabel, { onBack, onNext }) {
  const bar = el(`<footer class="bar"><button type="button" class="link back">Back</button><p class="hint" role="status"></p><button type="button" class="ribbon-btn next">${esc(nextLabel)}</button></footer>`);
  $(bar, '.back').addEventListener('click', onBack);
  $(bar, '.next').addEventListener('click', onNext);
  bar.hint = (message) => { $(bar, '.hint').textContent = message; };
  return bar;
}

/** Copies the text of a visible field; if the browser refuses, leaves it selected to copy by hand. */
export async function copyFrom(field, button) {
  const done = button.dataset.label ??= button.textContent;
  let ok = false;
  try {
    await navigator.clipboard.writeText(field.value);
    ok = true;
  } catch {
    field.focus();
    field.select();
    ok = document.execCommand('copy');
  }
  button.textContent = ok ? 'Copied' : 'Selected: copy it now';
  setTimeout(() => { button.textContent = done; }, 2400);
}
