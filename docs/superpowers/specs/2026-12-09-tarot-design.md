# Tarot web app — design

## Intent
A pocket tarot deck for someone who reads tarot but does not always have
cards at hand. It must feel like a real deck (honest shuffle, positions,
reversals), open on any phone, and work offline.

## Goals
- Full 78-card Rider–Waite–Smith deck (public-domain 1909 artwork from
  Wikimedia Commons), shuffled with `crypto.getRandomValues` + Fisher–Yates.
- Reversals, toggle in settings, on by default (50% per card).
- Optional "your question" field shown above the spread.
- Spreads (positions in Ukrainian):
  1. Карта дня (1)
  2. Так / Ні (1) — shows a yes / no / maybe verdict per card; reversed
     shifts toward "no" (yes→maybe, maybe→no).
  3. Минуле · Теперішнє · Майбутнє (3)
  4. Ситуація · Перешкода · Порада · Результат (4)
  5. Тиждень: Загальна енергія · Справи · Почуття · Порада (4)
  6. Стосунки: Ти · Партнер · Що між вами · До чого йде (4)
  7. Кельтський хрест (10)
- Cards dealt face down, revealed one by one by tap.
- Short upright and reversed meaning (1–2 sentences, Ukrainian) per card,
  expandable under each card.
- Ukrainian UI, dark "mystic" look, mobile first.
- Installable PWA, works offline after first load.

## Non-goals (v1)
History of readings, accounts, AI interpretation, custom decks.

## Anti-goals
- Predictable or biased randomness.
- The app pretending to "interpret" a whole spread (except Так/Ні).

## Approaches
- **A. RWS public-domain images (chosen).** Recognisable, authentic; a few
  MB of images, cached by the service worker.
- B. Own generated cards (name + suit symbol). Light, but does not feel
  like tarot.
- Stack: plain HTML/CSS/ES modules, no build, no dependencies. Logic in
  pure modules tested with `node --test`. A framework would add a build step
  for no gain at this size.

## Left to the builder
Exact visual styling, card back design (CSS), image size/compression,
Celtic Cross layout on narrow screens, wording of meanings.

## Hosting
Static files; GitHub Pages setup is the owner's action.
