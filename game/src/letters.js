// letters.js — the letter sea: which letters wash up, and how long each one lasts.
// One job: draw letters the way the tide would (common letters often, rare ones seldom)
// and hand each new tile a tide timer before it sinks.

import { LETTER_VALUES } from './words.js';

// A weighted bag: the letter appears as many times as its weight, so E washes up
// far more often than Q. Vowels are heavy on purpose — a board with no vowels is
// a board nobody can play.
const LETTER_BAG = [
  ['E', 12], ['A', 9], ['I', 9], ['O', 8], ['N', 6], ['R', 6], ['T', 6],
  ['L', 4], ['S', 4], ['U', 4], ['D', 4], ['G', 3],
  ['B', 2], ['C', 2], ['M', 2], ['P', 2], ['F', 2], ['H', 2], ['V', 2],
  ['W', 2], ['Y', 2],
  ['J', 1], ['K', 1], ['Q', 1], ['X', 1], ['Z', 1],
];

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

/** A tiny seeded random source so demo boards are the same every time. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Draw one letter from the weighted bag using the given random function. */
export function drawLetter(random) {
  const total = LETTER_BAG.reduce((sum, [, weight]) => sum + weight, 0);
  let roll = random() * total;
  for (const [letter, weight] of LETTER_BAG) {
    roll -= weight;
    if (roll <= 0) return letter;
  }
  return 'E';
}

/** A fresh tide timer: a new letter lasts 4 to 6 turns before it sinks. */
export function freshTimer(random) {
  return 4 + Math.floor(random() * 3);
}

/** Build one tile: a letter, its point value, and the turns it has left. */
export function makeTile(random) {
  const letter = drawLetter(random);
  return { letter, value: LETTER_VALUES[letter], timer: freshTimer(random) };
}

/** True when the letter is a vowel. */
export function isVowel(letter) {
  return VOWELS.has(letter);
}

/**
 * Count the vowels on a list of tiles. A playable board needs vowels, so the
 * board builder calls this and swaps consonants for vowels until there are enough.
 */
export function countVowels(tiles) {
  return tiles.filter((tile) => isVowel(tile.letter)).length;
}
