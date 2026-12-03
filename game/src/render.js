// render.js — what the player sees: the board, the score, the feedback, and the
// how-to-play and round-end screens.
// One job: turn a game state into DOM. It never changes the rules.

import { BOARD_SIZE } from './board.js';

const $ = (id) => document.getElementById(id);

/** Build the static shell once: grid cells, panel, buttons, overlays. */
export function buildShell(onTap, onSubmit, onClear, onStart, onHowto, onAgain) {
  const grid = $('grid');
  grid.innerHTML = '';
  for (let i = 0; i < BOARD_SIZE * BOARD_SIZE; i++) {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'tile';
    cell.dataset.index = String(i);
    cell.addEventListener('click', () => onTap(i));
    grid.appendChild(cell);
  }
  $('submitBtn').addEventListener('click', onSubmit);
  $('clearBtn').addEventListener('click', onClear);
  $('startBtn').addEventListener('click', onStart);
  $('howtoBtn').addEventListener('click', onHowto);
  $('againBtn').addEventListener('click', onAgain);
  $('closeHowtoBtn').addEventListener('click', onHowto);
}

/** Paint one tile: its letter, its point value, and the turns before it sinks. */
function paintTile(cell, tile, index, state) {
  cell.textContent = '';
  const letter = document.createElement('span');
  letter.className = 'tile-letter';
  letter.textContent = tile.letter;
  const value = document.createElement('span');
  value.className = 'tile-value';
  value.textContent = String(tile.value);
  const timer = document.createElement('span');
  timer.className = 'tile-timer';
  timer.title = `Sinks in ${tile.timer} turn${tile.timer === 1 ? '' : 's'}`;
  timer.textContent = `~${tile.timer}`;
  cell.appendChild(letter);
  cell.appendChild(value);
  cell.appendChild(timer);
  cell.classList.toggle('selected', state.selection.includes(index));
  cell.classList.toggle('sinking', tile.timer <= 2);
  cell.classList.toggle('sank', state.sank.includes(index));
  cell.setAttribute('aria-label', `Letter ${tile.letter}, ${tile.value} points, sinks in ${tile.timer} turns`);
}

/** Paint the whole screen from the current state. */
export function render(state) {
  document.querySelectorAll('.tile').forEach((cell, i) => {
    paintTile(cell, state.tiles[i], i, state);
  });
  $('score').textContent = String(state.score);
  $('wordsLeft').textContent = String(state.wordsLeft);
  $('currentWord').textContent = state.currentWord || '—';
  const message = $('message');
  message.textContent = state.message;
  message.className = `message ${state.messageKind}`;
  $('foundList').innerHTML = '';
  for (const entry of state.wordsFound) {
    const li = document.createElement('li');
    li.innerHTML = '';
    const word = document.createElement('strong');
    word.textContent = entry.word;
    const points = document.createElement('span');
    points.textContent = ` +${entry.points}`;
    li.appendChild(word);
    li.appendChild(points);
    $('foundList').appendChild(li);
  }
  $('submitBtn').disabled = state.phase !== 'playing' || state.currentWord.length < 3;
  $('clearBtn').disabled = state.phase !== 'playing' || state.selection.length === 0;
  $('howtoOverlay').classList.toggle('open', state.phase === 'howto');
  $('endOverlay').classList.toggle('open', state.phase === 'roundEnd');
  if (state.phase === 'roundEnd') {
    $('finalScore').textContent = String(state.score);
    $('bestWord').textContent = state.bestWord ? `${state.bestWord} (+${state.bestPoints})` : '—';
    $('endWords').textContent = state.wordsFound.map((e) => e.word).join(', ') || '—';
  }
  document.body.dataset.phase = state.phase;
}
