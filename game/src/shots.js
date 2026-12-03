// shots.js — staged states for screenshots: the same game, set up deterministically
// so each picture shows the real board, the real rules and real feedback.
// One job: build a start, a mid-round, and a round-end state from a seed.
// The mid-round and end states are made by really playing: words are found on the
// board and submitted through the game's own submitWord.

import { BOARD_SIZE, areAdjacent } from './board.js';
import { WORDS_PER_ROUND, newRound, startRound, submitWord, tapTile } from './game.js';
import { mulberry32 } from './letters.js';
import { WORDS } from './words.js';

const MAX_WORD_LEN = 6;

/**
 * Find a word on the board: depth-first over touching tiles, longest first,
 * skipping words already used. Returns { word, path } or null.
 */
export function findWordPath(tiles, used) {
  let best = null;
  const seen = new Set();
  const walk = (index, path, letters) => {
    const word = letters.join('');
    if (word.length >= 3 && WORDS.has(word.toLowerCase()) && !used.has(word)) {
      if (!best || word.length > best.word.length) best = { word, path: [...path] };
    }
    if (path.length >= MAX_WORD_LEN) return;
    for (let next = 0; next < tiles.length; next++) {
      if (path.includes(next)) continue;
      if (!areAdjacent(index, next)) continue;
      const key = `${next}:${[...path, next].join(',')}`;
      if (seen.has(key)) continue;
      seen.add(key);
      walk(next, [...path, next], [...letters, tiles[next].letter]);
    }
  };
  for (let start = 0; start < tiles.length; start++) {
    walk(start, [start], [tiles[start].letter]);
  }
  return best;
}

/** Play a whole round for real: find a word, tap its path, submit, repeat. */
function playFullRound(state, random) {
  const used = new Set();
  let guard = 0;
  while (state.wordsLeft > 0 && guard < 60) {
    guard += 1;
    const found = findWordPath(state.tiles, used);
    if (!found) break;
    used.add(found.word);
    for (const index of found.path) tapTile(state, index);
    submitWord(state, random);
  }
  return state;
}

/** The how-to-play screen over a fresh seeded board. */
function startState(seed) {
  return newRound(mulberry32(seed));
}

/** Mid-round: three words already found, a fourth spelled out on the board. */
function playState(seed) {
  const random = mulberry32(seed);
  const state = startRound(newRound(random), random);
  const used = new Set();
  let guard = 0;
  while (state.wordsFound.length < 3 && guard < 40) {
    guard += 1;
    const found = findWordPath(state.tiles, used);
    if (!found) break;
    used.add(found.word);
    for (const index of found.path) tapTile(state, index);
    submitWord(state, random);
  }
  const next = findWordPath(state.tiles, used);
  if (next) {
    for (const index of next.path) tapTile(state, index);
    state.message = `Spelling “${next.word}” — Enter to submit, Backspace to undo.`;
    state.messageKind = 'info';
  }
  return state;
}

/** The end of a round: eight words found, the score, and the best word. */
function endState(seed) {
  const random = mulberry32(seed);
  const state = startRound(newRound(random), random);
  return playFullRound(state, random);
}

/**
 * Read ?shot=start|play|end&seed=N from the URL. Returns the staged state,
 * or null when no shot was asked for (normal play).
 */
export function stateForShot(search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  if (!shot) return null;
  const seed = Number(params.get('seed') || '1') || 1;
  if (shot === 'play') return playState(seed);
  if (shot === 'end') return endState(seed);
  return startState(seed);
}

export { BOARD_SIZE, WORDS_PER_ROUND };
