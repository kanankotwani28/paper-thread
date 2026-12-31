// Quiet paper sounds, made on the spot: no audio files to download.
const KEY = 'paperthread.muted';
let ctx;
let muted = false;
try { muted = localStorage.getItem(KEY) === '1'; } catch { /* private browsing */ }

function audio() {
  if (muted) return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  ctx ??= new Ctx();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function noise(seconds, shape) {
  const a = audio();
  if (!a) return null;
  const buffer = a.createBuffer(1, Math.ceil(a.sampleRate * seconds), a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * shape(i / data.length);
  const source = a.createBufferSource();
  source.buffer = buffer;
  return source;
}

function play(source, type, from, to, volume, seconds) {
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.setValueAtTime(from, ctx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(to, ctx.currentTime + seconds);
  filter.Q.value = 0.8;
  const gain = ctx.createGain();
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
}

export function rip() {
  const seconds = 0.2 + Math.random() * 0.14;
  // Sharp random grains are what make noise read as tearing fibres.
  const source = noise(seconds, (t) => (Math.random() < 0.08 ? 1 : 0.3) * Math.min(1, t * 12) * (1 - t) ** 1.4);
  if (source) play(source, 'bandpass', 1500 + Math.random() * 900, 3600, 0.22, seconds);
}

export function swish() {
  const source = noise(0.9, (t) => Math.sin(Math.PI * t) ** 2);
  if (source) play(source, 'bandpass', 700, 3000, 0.09, 0.9);
}

export function chime() {
  const a = audio();
  if (!a) return;
  [659.25, 987.77, 1318.5].forEach((freq, i) => {
    const osc = a.createOscillator();
    const gain = a.createGain();
    const at = a.currentTime + i * 0.13;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(0.055, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.4);
    osc.connect(gain).connect(a.destination);
    osc.start(at);
    osc.stop(at + 1.5);
  });
}

/** Wires the corner button that silences everything, and remembers the choice. */
export function muteButton(button) {
  const paint = () => {
    button.setAttribute('aria-pressed', String(muted));
    button.setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off');
    button.classList.toggle('off', muted);
  };
  button.addEventListener('click', () => {
    muted = !muted;
    try { localStorage.setItem(KEY, muted ? '1' : '0'); } catch { /* keep for this visit */ }
    paint();
    if (!muted) chime();
  });
  paint();
}
