// main.js — the entry point: boot the game, wire mouse and keyboard, and keep
// the screen in step with the state after every move.
// One job: glue. The rules live in game.js, the board in board.js, the pixels in render.js.

import { clearSelection, newRound, startRound, submitWord, tapTile } from './game.js';
import { mulberry32 } from './letters.js';
import { buildShell, render } from './render.js';
import { findWordPath, stateForShot } from './shots.js';
import { isWord } from './words.js';

let state = stateForShot(window.location.search) ?? newRound(Math.random);
let random = Math.random;

/** Repaint after any change, so the screen never lags the state. */
function refresh() {
  render(state);
}

/** Start a fresh round from the how-to screen or the round-end screen. */
function onStart() {
  random = Math.random;
  state = startRound(state, random);
  refresh();
}

/** Play the round again with a new board. */
function onAgain() {
  random = Math.random;
  state = startRound(newRound(random), random);
  refresh();
}

/** Show or hide the how-to-play panel mid-round. */
function onHowto() {
  if (state.phase === 'howto') {
    // Only go back to the board when a round is actually under way; before
    // the first start, the panel stays until START PLAYING is pressed.
    if (state.started) {
      state.phase = 'playing';
      state.message = 'Back to the tide. Keep spelling!';
      state.messageKind = 'info';
    }
  } else {
    state.phase = 'howto';
  }
  refresh();
}

buildShell(
  (index) => {
    tapTile(state, index);
    refresh();
  },
  () => {
    submitWord(state, random);
    // Drop keyboard focus from the last tapped tile, or its focus ring reads
    // as a selected tile once the word is gone.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    refresh();
  },
  () => {
    clearSelection(state);
    refresh();
  },
  onStart,
  onHowto,
  onAgain,
);

window.addEventListener('keydown', (event) => {
  // Stop the browser from also activating the focused tile button: without
  // this, Enter after clicking a tile would re-tap that tile after submitting.
  if (['Enter', ' ', 'Backspace', 'Escape'].includes(event.key)) event.preventDefault();
  if (state.phase === 'howto' && (event.key === 'Enter' || event.key === ' ')) {
    onStart();
    return;
  }
  if (state.phase === 'roundEnd' && (event.key === 'r' || event.key === 'R' || event.key === 'Enter')) {
    onAgain();
    return;
  }
  if (state.phase !== 'playing') return;
  if (event.key === 'Enter') {
    submitWord(state, random);
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    refresh();
  } else if (event.key === 'Backspace' || event.key === 'Escape') {
    clearSelection(state);
    refresh();
  } else if (event.key === 'h' || event.key === 'H') {
    onHowto();
  }
});

refresh();

// A small hook for automated testing: the state, the rules, and a word finder,
// so a test can play a real round through the same functions the player uses.
window.__tidewords = {
  get state() {
    return state;
  },
  findWordPath: () => findWordPath(state.tiles, new Set(state.wordsFound.map((e) => e.word))),
  isWord: (word) => isWord(word),
  tapTile: (index) => {
    tapTile(state, index);
    refresh();
  },
  submitWord: () => {
    submitWord(state, random);
    refresh();
  },
  startRound: () => onStart(),
  newSeededRound: (seed) => {
    random = mulberry32(seed);
    state = startRound(newRound(random), random);
    refresh();
  },
};
