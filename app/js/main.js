// Decides which side of the gift this visit is on.
import { findToken, decodeGift } from './codec.js';
import { installDefs } from './art.js';
import { muteButton } from './sound.js';
import { render, reply, setActions } from './send.js';
import { receive, pasteScreen } from './receive.js';

installDefs();
muteButton(document.getElementById('mute'));

// iOS zooms the page when a field under 16px takes focus; the letter is scaled, so stop that there only.
if (/iP(hone|ad|od)/.test(navigator.userAgent)) {
  document.querySelector('meta[name="viewport"]').content = 'width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover';
}

const clearAddress = (state) => history.pushState(state, '', location.pathname + location.search);
const open = (gift) => receive(gift, { onReply: reply });

function openPaste(problem) {
  if (location.hash !== '#open') history.pushState({}, '', '#open');
  pasteScreen({ problem, onGift: open });
}

setActions({
  openPaste: () => openPaste(),
  preview: (gift) => {
    clearAddress({ step: 'preview' });
    receive(gift, { preview: true });
  },
});

async function route() {
  if (location.hash.startsWith('#g=')) {
    try {
      open(await decodeGift(findToken(location.hash.slice(3))));
    } catch (error) {
      pasteScreen({ problem: error.reason === 'browser' ? 'browser' : 'link', onGift: open });
    }
  } else if (location.hash === '#open') {
    pasteScreen({ onGift: open });
  } else {
    render(history.state?.step ?? 'welcome');
  }
}

window.addEventListener('popstate', route);
window.addEventListener('hashchange', () => { if (location.hash && history.state === null) route(); });
route();
