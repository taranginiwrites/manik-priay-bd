export const BIRTHDAY_COLORS = [
  '#F8C8DC', // baby pink
  '#F4AFC8', // blush pink
  '#EFA6BD', // soft rose
  '#FFE1EC', // cotton candy
  '#FFF9F7', // cream white
  '#E8DDFB', // lavender
  '#FFDCCB', // peach
  '#D9A0A8', // rose gold
  '#F4D9A6', // soft champagne
];

export const BALLOON_PALETTE = [
  { body: '#F8C8DC', highlight: '#FFF5F9', shade: '#D48AA8' }, // baby pink
  { body: '#F4AFC8', highlight: '#FFEBF2', shade: '#C97595' }, // blush pink
  { body: '#EFA6BD', highlight: '#FFE4ED', shade: '#BD6B87' }, // soft rose
  { body: '#E8DDFB', highlight: '#FAF7FF', shade: '#B6A2DB' }, // lavender
  { body: '#FFDCCB', highlight: '#FFF5EE', shade: '#D6A48B' }, // peach
  { body: '#FFF9F7', highlight: '#FFFFFF', shade: '#E6CFCB' }, // cream white
  { body: '#F4D9A6', highlight: '#FFF9EB', shade: '#C49F62' }, // champagne gold
  { body: '#D9A0A8', highlight: '#F7E0E3', shade: '#A66B74' }, // rose gold
];

export function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function randomPick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
