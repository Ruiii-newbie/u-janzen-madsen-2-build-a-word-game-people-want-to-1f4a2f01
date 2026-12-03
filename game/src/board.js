// board.js — the 5x5 letter sea: where the tiles sit, what touches what,
// and what the tide does after every word.
// One job: hold the grid and run the tide. It never scores and never renders.

import { countVowels, drawLetter, freshTimer, isVowel, makeTile } from './letters.js';
import { LETTER_VALUES } from './words.js';

export const BOARD_SIZE = 5;
export const MIN_VOWELS = 7;

/** Row and column of a flat index on the 5x5 grid. */
export function rowOf(index) {
  return Math.floor(index / BOARD_SIZE);
}

/** Column of a flat index on the 5x5 grid. */
export function colOf(index) {
  return index % BOARD_SIZE;
}

/**
 * True when two tiles touch, including diagonally. A word is a path of
 * touching tiles, so this is the rule the selection follows.
 */
export function areAdjacent(a, b) {
  if (a === b) return false;
  const rowDiff = Math.abs(rowOf(a) - rowOf(b));
  const colDiff = Math.abs(colOf(a) - colOf(b));
  return rowDiff <= 1 && colDiff <= 1;
}

/** A fresh board: 25 tiles, always with enough vowels to play on. */
export function buildBoard(random) {
  const tiles = [];
  for (let i = 0; i < BOARD_SIZE * BOARD_SIZE; i++) tiles.push(makeTile(random));
  while (countVowels(tiles) < MIN_VOWELS) {
    const consonants = tiles
      .map((tile, i) => ({ tile, i }))
      .filter(({ tile }) => !isVowel(tile.letter));
    if (consonants.length === 0) break;
    const pick = consonants[Math.floor(random() * consonants.length)];
    const vowel = ['A', 'E', 'I', 'O', 'U'][Math.floor(random() * 5)];
    tiles[pick.i] = { letter: vowel, value: 1, timer: freshTimer(random) };
  }
  return tiles;
}

/**
 * Run the tide one step: every tile loses a turn, tiles at zero sink and a
 * fresh letter washes in. Returns the indexes that sank, so the game can
 * tell the player what the tide took.
 */
export function advanceTide(tiles, random) {
  const sank = [];
  for (let i = 0; i < tiles.length; i++) {
    tiles[i].timer -= 1;
    if (tiles[i].timer <= 0) {
      sank.push(i);
      const letter = drawLetter(random);
      tiles[i] = { letter, value: LETTER_VALUES[letter], timer: freshTimer(random) };
    }
  }
  return sank;
}
