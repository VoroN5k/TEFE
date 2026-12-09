export const SPREADS = [
  // No fixed positions: the reader interprets the cards freely.
  { id: 'free', name: 'Вільний розклад', free: true, minCards: 1, maxCards: 5, defaultCards: 3, positions: [] },
  { id: 'day', name: 'Карта дня', positions: ['Карта дня'] },
  { id: 'yesno', name: 'Так / Ні', positions: ['Відповідь'] },
  { id: 'ppf', name: 'Минуле · Теперішнє · Майбутнє', positions: ['Минуле', 'Теперішнє', 'Майбутнє'] },
  { id: 'four', name: 'Ситуація · Перешкода · Порада · Результат', positions: ['Ситуація', 'Перешкода', 'Порада', 'Результат'] },
  { id: 'week', name: 'Тиждень', positions: ['Загальна енергія', 'Справи', 'Почуття', 'Порада'] },
  { id: 'love', name: 'Стосунки', positions: ['Ти', 'Партнер', 'Що між вами', 'До чого йде'] },
  {
    id: 'celtic',
    name: 'Кельтський хрест',
    positions: ['Суть', 'Перешкода', 'Основа', 'Минуле', 'Можливе', 'Найближче майбутнє', 'Ти', 'Оточення', 'Надії та страхи', 'Результат'],
  },
];
