import { SPREADS } from './spreads.js';
import { drawReading, yesNoVerdict } from './reading.js';
import { startSky, sparkleBurst, reducedMotion } from './fx.js';
import { loadHistory, addToHistory, clearHistory, restoreReading } from './history.js';

const VERDICT_TEXT = { yes: 'Так', no: 'Ні', maybe: 'Можливо' };
const REVERSALS_KEY = 'tarot.reversals';
const SPREAD_KEY = 'tarot.spread';
const COUNT_KEY = 'tarot.count';
const SHUFFLE_MS = 1300;
const FLIGHT_MS = 700;
const FLIGHT_STAGGER_MS = 110;

const $ = (id) => document.getElementById(id);
const form = $('setup');
const spreadSelect = $('spread');
const countField = $('count-field');
const countChips = $('count');
const questionInput = $('question');
const reversalsBox = $('reversals');
const dealBtn = $('deal');
const readingSection = $('reading');
const cardsEl = $('cards');
const metaEl = $('reading-meta');
const questionEl = $('reading-question');
const hintEl = $('reading-hint');
const revealAllBtn = $('reveal-all');
const ritual = $('ritual');
const deckEl = $('deck');
const historyToggle = $('history-toggle');
const historyPanel = $('history');
const historyList = $('history-list');
const historyEmpty = $('history-empty');
const historyClear = $('history-clear');

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const storage = (() => { try { return window.localStorage; } catch { return null; } })();

const dateFormat = new Intl.DateTimeFormat('uk-UA', {
  day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
});

function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else node.setAttribute(k, v);
  }
  for (const child of children) node.append(child);
  return node;
}

const currentSpread = () => SPREADS.find((s) => s.id === spreadSelect.value);
const selectedCount = () => Number(countChips.querySelector('input:checked')?.value) || undefined;

function spreadLabel(spread, cardCount) {
  return spread.free ? `${spread.name} · ${cardCount}` : spread.name;
}

/* ---------- Settings ---------- */

function renderCountChips(selected) {
  const free = SPREADS.find((s) => s.free);
  const chips = [];
  for (let n = free.minCards; n <= free.maxCards; n++) {
    const input = el('input', { type: 'radio', name: 'count', value: String(n), 'aria-label': `${n} карт` });
    input.checked = n === selected;
    chips.push(el('label', { class: 'chip' }, [input, el('span', { text: String(n) })]));
  }
  countChips.replaceChildren(...chips);
}

function syncCountVisibility() {
  countField.hidden = !currentSpread().free;
}

function loadSettings() {
  for (const s of SPREADS) spreadSelect.append(el('option', { value: s.id, text: s.name }));
  const free = SPREADS.find((s) => s.free);
  let count = free.defaultCards;
  try {
    const savedSpread = storage?.getItem(SPREAD_KEY);
    if (SPREADS.some((s) => s.id === savedSpread)) spreadSelect.value = savedSpread;
    const savedRev = storage?.getItem(REVERSALS_KEY);
    if (savedRev != null) reversalsBox.checked = savedRev === '1';
    const savedCount = Number(storage?.getItem(COUNT_KEY));
    if (Number.isInteger(savedCount) && savedCount >= free.minCards && savedCount <= free.maxCards) count = savedCount;
  } catch { /* storage may be unavailable (private mode) */ }
  renderCountChips(count);
  syncCountVisibility();
}

function saveSettings() {
  try {
    storage?.setItem(SPREAD_KEY, spreadSelect.value);
    storage?.setItem(REVERSALS_KEY, reversalsBox.checked ? '1' : '0');
    if (selectedCount()) storage?.setItem(COUNT_KEY, String(selectedCount()));
  } catch { /* ignore */ }
}

/* ---------- Cards ---------- */

function renderSlot({ card, reversed, position }, index, spreadId) {
  const front = el('div', { class: `face front${reversed ? ' reversed' : ''}` }, [
    el('img', { src: card.image, alt: card.name }),
  ]);
  const back = el('div', { class: 'face back' }, [el('img', { src: 'img/back.svg', alt: '' })]);
  const infoId = `info-${index}`;
  const placeName = position ? `${position}` : `Карта ${index + 1}`;
  const button = el('button', {
    type: 'button',
    class: 'card',
    'aria-label': `${index + 1}. ${placeName}. Торкнися, щоб відкрити`,
  }, [el('div', { class: 'card-inner' }, [back, front])]);
  // Desynchronise the idle levitation so the spread feels alive.
  button.style.animationDelay = `${-(index * 0.7) % 4.2}s`;

  const info = el('div', { class: 'info', id: infoId, 'aria-live': 'polite' });
  info.hidden = true;
  if (spreadId === 'yesno') {
    const v = yesNoVerdict(card, reversed);
    info.append(el('div', { class: `verdict ${v}`, text: VERDICT_TEXT[v] }));
  }
  info.append(el('div', { class: 'name', text: card.name }));
  if (reversed) info.append(el('span', { class: 'tag', text: '↺ перевернута' }));
  const main = reversed ? card.reversed : card.upright;
  const other = reversed ? card.upright : card.reversed;
  info.append(el('details', {}, [
    el('summary', { text: 'Значення' }),
    el('p', { text: main }),
    el('p', { class: 'other', text: `${reversed ? 'Пряме' : 'Перевернуте'}: ${other}` }),
  ]));

  const reveal = ({ silent = false } = {}) => {
    if (button.classList.contains('flipped')) return;
    button.classList.add('flipped');
    button.setAttribute('aria-label', `${placeName}: ${card.name}${reversed ? ', перевернута' : ''}`);
    button.setAttribute('aria-describedby', infoId);
    button.setAttribute('aria-disabled', 'true');
    info.hidden = false;
    updateRevealAll();
    if (silent) return;
    button.classList.add('flipping');
    // Sparks at the moment the card turns edge-on.
    setTimeout(() => {
      const r = button.getBoundingClientRect();
      sparkleBurst(r.left + r.width / 2, r.top + r.height / 2);
    }, reducedMotion() ? 0 : 380);
    setTimeout(() => button.classList.remove('flipping'), 950);
  };
  button.addEventListener('click', () => reveal());

  const label = el('div', { class: 'position' }, [el('span', { class: 'num', text: `${index + 1}${position ? '.' : ''}` })]);
  if (position) label.append(position);
  const slot = el('div', { class: 'slot' }, [label, button, info]);
  slot.reveal = reveal;
  return slot;
}

function updateRevealAll() {
  const hidden = cardsEl.querySelectorAll('.card:not(.flipped)').length;
  revealAllBtn.hidden = hidden === 0;
  hintEl.hidden = hidden === 0;
}

function showReadingFrame(reading, question, meta) {
  metaEl.textContent = meta;
  questionEl.textContent = question;
  cardsEl.className = `cards ${reading.spread.id}`;
  readingSection.hidden = false;
  return reading.cards.map((c, i) => renderSlot(c, i, reading.spread.id));
}

/* ---------- Dealing ---------- */

/** Cards fly out of the ritual deck to their places in the spread. */
async function flyFromDeck(slots) {
  const d = deckEl.getBoundingClientRect();
  const from = { x: d.left + d.width / 2, y: d.top + d.height / 2 };
  cardsEl.classList.add('flying');
  ritual.classList.add('dealt');
  const flights = slots.map((slot, i) => {
    const card = slot.querySelector('.card');
    const r = card.getBoundingClientRect();
    const dx = from.x - (r.left + r.width / 2);
    const dy = from.y - (r.top + r.height / 2);
    const scale = d.width / r.width;
    const tilt = (i % 2 ? -1 : 1) * (8 + i * 2);
    slot.classList.remove('pending');
    const opts = { duration: FLIGHT_MS, delay: i * FLIGHT_STAGGER_MS, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'backwards' };
    slot.querySelector('.position').animate([{ opacity: 0 }, { opacity: 1 }], opts);
    return card.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(${scale}) rotate(${tilt}deg)` },
      { transform: `translate(${dx * 0.15}px, ${dy * 0.15 - 30}px) scale(1.05) rotate(${tilt / 3}deg)`, offset: 0.75 },
      { transform: 'none' },
    ], opts).finished;
  });
  // Let the ritual fade while the cards are still in the air.
  setTimeout(() => ritual.classList.add('leaving'), FLIGHT_MS * 0.5);
  await Promise.all(flights);
  cardsEl.classList.remove('flying');
}

function hideRitual() {
  ritual.hidden = true;
  ritual.classList.remove('shuffling', 'dealt', 'leaving');
}

let dealing = false;

async function deal() {
  if (dealing) return;
  dealing = true;
  dealBtn.disabled = true;
  saveSettings();
  closeHistory();

  const spread = currentSpread();
  const reading = drawReading(spread.id, {
    reversals: reversalsBox.checked,
    count: spread.free ? selectedCount() : undefined,
  });
  const question = questionInput.value.trim();
  if (storage) addToHistory(storage, reading, question);
  const slots = showReadingFrame(reading, question, '');

  try {
    if (reducedMotion()) {
      cardsEl.replaceChildren(...slots);
      readingSection.scrollIntoView({ block: 'start' });
    } else {
      slots.forEach((s) => s.classList.add('pending'));
      cardsEl.replaceChildren(...slots);
      ritual.hidden = false;
      ritual.classList.add('shuffling');
      readingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      await wait(SHUFFLE_MS);
      ritual.classList.remove('shuffling');
      await flyFromDeck(slots);
    }
  } finally {
    hideRitual();
    slots.forEach((s) => s.classList.remove('pending'));
    updateRevealAll();
    dealBtn.disabled = false;
    dealing = false;
  }
}

/* ---------- History ---------- */

function renderHistory() {
  const entries = storage ? loadHistory(storage) : [];
  historyEmpty.hidden = entries.length > 0;
  historyClear.hidden = entries.length === 0;
  historyList.replaceChildren(...entries.map((entry) => {
    const reading = restoreReading(entry);
    const thumbs = el('div', { class: 'thumbs' }, reading.cards.map(({ card, reversed }) =>
      el('img', { src: card.image, alt: '', class: reversed ? 'reversed' : '' })));
    const button = el('button', { type: 'button', class: 'entry' }, [
      el('div', { class: 'entry-head' }, [
        el('span', { class: 'when', text: dateFormat.format(new Date(entry.at)) }),
        el('span', { class: 'what', text: spreadLabel(reading.spread, reading.cards.length) }),
      ]),
      el('div', { class: entry.question ? 'q' : 'q none', text: entry.question || 'без питання' }),
      thumbs,
    ]);
    button.addEventListener('click', () => openFromHistory(entry));
    return el('li', {}, [button]);
  }));
}

function openFromHistory(entry) {
  const reading = restoreReading(entry);
  const meta = `${dateFormat.format(new Date(entry.at))} · ${spreadLabel(reading.spread, reading.cards.length)}`;
  const slots = showReadingFrame(reading, entry.question, meta);
  cardsEl.replaceChildren(...slots);
  slots.forEach((s) => s.reveal({ silent: true }));
  closeHistory();
  readingSection.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
}

function openHistory() {
  renderHistory();
  historyPanel.hidden = false;
  historyToggle.setAttribute('aria-expanded', 'true');
  historyPanel.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
}

function closeHistory() {
  historyPanel.hidden = true;
  historyToggle.setAttribute('aria-expanded', 'false');
  resetClearButton();
}

let clearTimer = 0;
function resetClearButton() {
  clearTimeout(clearTimer);
  historyClear.classList.remove('confirm');
  historyClear.textContent = 'Очистити історію';
}

historyClear.addEventListener('click', () => {
  // Two taps instead of a blocking dialog: the first asks, the second clears.
  if (!historyClear.classList.contains('confirm')) {
    historyClear.classList.add('confirm');
    historyClear.textContent = 'Точно очистити? Торкнись ще раз';
    clearTimer = setTimeout(resetClearButton, 4000);
    return;
  }
  resetClearButton();
  if (storage) clearHistory(storage);
  renderHistory();
});

historyToggle.addEventListener('click', () => {
  if (historyPanel.hidden) openHistory();
  else closeHistory();
});

/* ---------- Wiring ---------- */

form.addEventListener('submit', (e) => {
  e.preventDefault();
  deal();
});

spreadSelect.addEventListener('change', syncCountVisibility);

revealAllBtn.addEventListener('click', () => {
  cardsEl.querySelectorAll('.slot').forEach((slot, i) => setTimeout(() => slot.reveal(), i * 220));
});

loadSettings();
if (!storage) $('history-toggle').hidden = true;
startSky($('sky'));

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* offline mode unavailable */ });
}
