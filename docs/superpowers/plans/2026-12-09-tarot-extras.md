# Tarot extras — plan

Approved in chat on 2026-12-09.

1. **Fool typo.** "Сміливо крок" → "Сміливий крок".
2. **Softer yes/no for some reversed cards.** Optional `reversedYesNo: 'maybe'` on
   Devil, Tower, 3/7/8/9/10 of Swords, 5 of Cups, 5 and 10 of Wands, 5 of Pentacles.
   `yesNoVerdict` uses it when reversed, otherwise the old shift toward "no".
3. **Free spread.** `SPREADS[0]` = `{ id: 'free', name: 'Вільний розклад', free: true,
   minCards: 1, maxCards: 5, defaultCards: 3, positions: [] }`.
   `drawReading('free', { count })` deals `count` cards with empty positions;
   a count outside 1–5 or not an integer throws `RangeError`. UI: number chips 1–5,
   shown only for the free spread; cards labelled with numbers only.
4. **History.** `src/history.js` with storage injected:
   `loadHistory(storage)`, `addToHistory(storage, reading, question, now)`,
   `clearHistory(storage)`, `restoreReading(entry)`. Key `tarot.history`, newest first,
   max 30. Corrupt or hostile data is dropped, not trusted. UI: "☾ Історія" panel,
   tap an entry to show the reading with all cards open; "Очистити історію" with confirm.
5. Precache `src/history.js`, bump `CACHE` to `tarot-v3`.

Each step: failing test first, then code, then `npm test`; UI checked in Chrome.
