import { SPREADS } from './spreads.js';
import { drawReading, yesNoVerdict } from './reading.js';

const VERDICT_TEXT = { yes: 'Так', no: 'Ні', maybe: 'Можливо' };
const REVERSALS_KEY = 'tarot.reversals';
const SPREAD_KEY = 'tarot.spread';

const $ = (id) => document.getElementById(id);
const form = $('setup');
const spreadSelect = $('spread');
const questionInput = $('question');
const reversalsBox = $('reversals');
const readingSection = $('reading');
const cardsEl = $('cards');
const questionEl = $('reading-question');
const revealAllBtn = $('reveal-all');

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

function loadSettings() {
  for (const s of SPREADS) spreadSelect.append(el('option', { value: s.id, text: s.name }));
  try {
    const savedSpread = localStorage.getItem(SPREAD_KEY);
    if (SPREADS.some((s) => s.id === savedSpread)) spreadSelect.value = savedSpread;
    const savedRev = localStorage.getItem(REVERSALS_KEY);
    if (savedRev !== null) reversalsBox.checked = savedRev === '1';
  } catch { /* storage may be unavailable (private mode) */ }
}

function saveSettings() {
  try {
    localStorage.setItem(SPREAD_KEY, spreadSelect.value);
    localStorage.setItem(REVERSALS_KEY, reversalsBox.checked ? '1' : '0');
  } catch { /* ignore */ }
}

function renderSlot({ card, reversed, position }, index, spreadId) {
  const front = el('div', { class: `face front${reversed ? ' reversed' : ''}` }, [
    el('img', { src: card.image, alt: card.name, loading: 'eager' }),
  ]);
  const back = el('div', { class: 'face back' }, [el('img', { src: 'img/back.svg', alt: '' })]);
  const button = el('button', {
    type: 'button',
    class: 'card',
    'aria-label': `Карта ${index + 1}: ${position}. Торкнися, щоб відкрити`,
  }, [el('div', { class: 'card-inner' }, [back, front])]);

  const info = el('div', { class: 'info' });
  info.hidden = true;
  if (spreadId === 'yesno') {
    const v = yesNoVerdict(card, reversed);
    info.append(el('div', { class: `verdict ${v}`, text: VERDICT_TEXT[v] }));
  }
  info.append(el('div', { class: 'name', text: card.name }));
  if (reversed) info.append(el('span', { class: 'tag', text: 'перевернута' }));
  const main = reversed ? card.reversed : card.upright;
  const other = reversed ? card.upright : card.reversed;
  info.append(el('details', {}, [
    el('summary', { text: 'Значення' }),
    el('p', { text: main }),
    el('p', { class: 'other', text: `${reversed ? 'Пряме' : 'Перевернуте'}: ${other}` }),
  ]));

  const reveal = () => {
    if (button.classList.contains('flipped')) return;
    button.classList.add('flipped');
    button.setAttribute('aria-label', `${position}: ${card.name}${reversed ? ', перевернута' : ''}`);
    info.hidden = false;
    updateRevealAll();
  };
  button.addEventListener('click', reveal);

  const slot = el('div', { class: 'slot' }, [
    el('div', { class: 'position', text: `${index + 1}. ${position}` }),
    button,
    info,
  ]);
  slot.style.animationDelay = `${index * 0.08}s`;
  slot.reveal = reveal;
  return slot;
}

function updateRevealAll() {
  const hidden = cardsEl.querySelectorAll('.card:not(.flipped)').length;
  revealAllBtn.hidden = hidden === 0;
}

function deal() {
  saveSettings();
  const reading = drawReading(spreadSelect.value, { reversals: reversalsBox.checked });
  questionEl.textContent = questionInput.value.trim();
  cardsEl.className = `cards ${reading.spread.id}`;
  cardsEl.replaceChildren(...reading.cards.map((c, i) => renderSlot(c, i, reading.spread.id)));
  readingSection.hidden = false;
  updateRevealAll();
  readingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  deal();
});

revealAllBtn.addEventListener('click', () => {
  cardsEl.querySelectorAll('.slot').forEach((slot, i) => setTimeout(slot.reveal, i * 150));
});

loadSettings();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* offline mode unavailable */ });
}
