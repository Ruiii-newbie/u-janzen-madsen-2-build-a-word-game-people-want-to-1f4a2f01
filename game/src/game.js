// game.js — the round itself: picking tiles, submitting words, scoring them,
// and knowing when the round is over.
// One job: the rules. It never touches the DOM; render.js does that.

import { advanceTide, areAdjacent, buildBoard } from './board.js';
import { LETTER_VALUES, isWord } from './words.js';

export const WORDS_PER_ROUND = 8;
export const MIN_WORD_LENGTH = 3;
export const RESCUE_BONUS = 10;
export const RESCUE_TIMER = 2;

/** Points for one word: letter values, plus a length bonus, plus a rescue bonus. */
export function scoreWord(word, timers) {
  const letters = [...word].reduce((sum, ch) => sum + (LETTER_VALUES[ch] ?? 1), 0);
  const lengthBonus = (word.length - MIN_WORD_LENGTH + 1) * 5;
  const rescued = timers.filter((t) => t <= RESCUE_TIMER).length;
  return {
    points: letters + lengthBonus + rescued * RESCUE_BONUS,
    rescued,
  };
}

/** A new round: a fresh board, an empty score, and eight words to find. */
export function newRound(random) {
  return {
    phase: 'howto',
    started: false,
    tiles: buildBoard(random),
    selection: [],
    currentWord: '',
    score: 0,
    wordsFound: [],
    wordsLeft: WORDS_PER_ROUND,
    bestWord: null,
    bestPoints: 0,
    message: 'Welcome to the tide. Press START when you are ready.',
    messageKind: 'info',
    sank: [],
  };
}

/** The word the selected tiles spell, in order. */
export function wordOfSelection(state) {
  return state.selection.map((i) => state.tiles[i].letter).join('');
}

/**
 * Tap a tile. A fresh tile joins the path when it touches the last one; tapping
 * the last tile steps back; tapping an earlier tile in the path trims the path
 * back to it. Anything else is ignored, and the player is told why.
 */
export function tapTile(state, index) {
  if (state.phase !== 'playing') return state;
  const at = state.selection.indexOf(index);
  if (at !== -1) {
    state.selection = state.selection.slice(0, at);
  } else if (state.selection.length === 0) {
    state.selection = [index];
  } else {
    const last = state.selection[state.selection.length - 1];
    if (areAdjacent(last, index)) {
      state.selection = [...state.selection, index];
    } else {
      state.message = 'Tiles must touch — pick one next to the last letter.';
      state.messageKind = 'warn';
      return state;
    }
  }
  state.currentWord = wordOfSelection(state);
  state.message = state.currentWord
    ? `Spelling “${state.currentWord}” — Enter to submit, Backspace to undo.`
    : 'Pick touching letters to spell a word.';
  state.messageKind = 'info';
  return state;
}

/** Clear the current path without submitting it. */
export function clearSelection(state) {
  state.selection = [];
  state.currentWord = '';
  state.message = 'Cleared. Pick touching letters to spell a word.';
  state.messageKind = 'info';
  return state;
}

/**
 * Submit the word on the path. Too short, or not in the book, and the tide
 * holds: no points, no tide step, the player just tries again. A real word
 * scores, counts toward the round, and the tide rises — letters that hit zero
 * sink and fresh ones wash in.
 */
export function submitWord(state, random) {
  if (state.phase !== 'playing') return state;
  const word = wordOfSelection(state);
  if (word.length < MIN_WORD_LENGTH) {
    state.message = `“${word || '…'}” is too short — words need at least ${MIN_WORD_LENGTH} letters.`;
    state.messageKind = 'warn';
    return state;
  }
  if (!isWord(word)) {
    state.message = `“${word}” is not in the word book — the tide holds, try again.`;
    state.messageKind = 'warn';
    return state;
  }
  const timers = state.selection.map((i) => state.tiles[i].timer);
  const { points, rescued } = scoreWord(word, timers);
  state.score += points;
  state.wordsFound.push({ word, points });
  if (points > state.bestPoints) {
    state.bestPoints = points;
    state.bestWord = word;
  }
  state.wordsLeft -= 1;
  const sank = advanceTide(state.tiles, random);
  state.sank = sank;
  const rescueNote = rescued > 0 ? ` You rescued ${rescued} sinking letter${rescued > 1 ? 's' : ''} (+${rescued * RESCUE_BONUS})!` : '';
  const tideNote = sank.length > 0 ? ` The tide took ${sank.length} letter${sank.length > 1 ? 's' : ''}.` : ' The tide held its breath.';
  state.message = `✓ “${word}” — +${points} points!${rescueNote}${tideNote}`;
  state.messageKind = 'good';
  state.selection = [];
  state.currentWord = '';
  if (state.wordsLeft <= 0) {
    state.phase = 'roundEnd';
    state.message = `Round over — ${state.score} points from ${state.wordsFound.length} words.`;
  }
  return state;
}

/** Start a round over from the how-to screen, with a fresh board. */
export function startRound(state, random) {
  const fresh = newRound(random);
  fresh.phase = 'playing';
  fresh.started = true;
  fresh.message = 'The tide is in. Spell your first word!';
  return fresh;
}
