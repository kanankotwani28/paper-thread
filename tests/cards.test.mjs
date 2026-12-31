import test from 'node:test';
import assert from 'node:assert/strict';
import { CARDS, CARD_CATEGORIES } from '../app/js/catalog.js';
import { cardFront, insideLeft } from '../app/js/art.js';
import { normalizeGift, encodeGift, decodeGift, makeToken } from '../app/js/codec.js';
import { blankDraft, hasDraft } from '../app/js/draft.js';

test('there is a Sorry category with several designs', () => {
  assert.ok(CARD_CATEGORIES.some((c) => c.id === 'sorry' && c.name === 'Sorry'));
  assert.ok(CARDS.filter((c) => c.cat === 'sorry').length >= 3);
});

test('every card draws its front and inside', () => {
  for (const card of CARDS) {
    assert.match(cardFront(card.id), /^<svg/, card.id);
    assert.match(insideLeft(card.id), /^<svg/, card.id);
  }
});

test('a sorry card is still the same card after sending', async () => {
  const sent = normalizeGift({ card: 'sr-plaster', to: 'Meera', from: 'Arjun' });
  assert.equal((await decodeGift(makeToken(await encodeGift(sent)))).card, 'sr-plaster');
});

test('names alone do not count as an unsent letter', () => {
  const draft = blankDraft();
  Object.assign(draft.gift, { to: 'Meera', from: 'Arjun' });
  assert.equal(hasDraft(draft), false);
  draft.gift.text = 'hello';
  assert.equal(hasDraft(draft), true);
});
