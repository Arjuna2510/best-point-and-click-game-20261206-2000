// The Last Light of Gull Rock — bootstrap, game loop and input.
// The game is one canvas, one state object, and two views (the cliff
// outside, the lamp room inside) plus a title and an ending screen.
// Everything is drawn every frame; clicks are routed to hotspots or to
// the inventory strip. No network requests, no storage, no cookies.

import { createState, resetState } from './state.js';
import { drawExterior, drawLampRoom, drawHover, drawDialogueBar, drawInventory, drawTitle, drawEnding } from './art.js';
import { hotspotAt, inventoryAt, hotspotsFor } from './hotspots.js';
import { applyShot } from './shots.js';
import { ensureAudio, setMuted, isMuted, sfx } from './audio.js';
import { say, narration } from './dialogue.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const soundBtn = document.getElementById('soundBtn');
const restartBtn = document.getElementById('restartBtn');

const params = new URLSearchParams(window.location.search);
let state = createState();
state.startedAt = performance.now();
applyShot(state, params.get('shot'));

// Exposed for play-testing: the live state and the hotspot list.
window.__gullRock = {
  get state() { return state; },
  hotspotsFor,
};

// The lamp lit starts a slow dawn: the sky brightens over four seconds of
// wall-clock time (not frame count, so a throttled tab still dawns), then
// the ending screen.
function advanceDawn(now, dt) {
  if (state.flags.lampLit && state.view !== 'ending') {
    const litAt = state.lampLitAt || now;
    state.dawn = Math.min(1, (now - litAt) / 4000);
    state.beamAngle += dt;
    if (state.dawn >= 1) {
      state.endedAt = performance.now();
      state.view = 'ending';
      sfx.win();
    }
  }
}

function draw(t) {
  ctx.clearRect(0, 0, 1280, 800);
  if (state.view === 'title') {
    drawTitle(ctx, state, t);
    return;
  }
  if (state.view === 'ending') {
    drawEnding(ctx, state, t);
    return;
  }
  if (state.view === 'lamp') drawLampRoom(ctx, state, t);
  else drawExterior(ctx, state, t);
  drawDialogueBar(ctx, state);
  drawInventory(ctx, state);
  if (state.mouse.inside && state.view !== 'title') {
    const hot = hotspotAt(state, state.mouse.x, state.mouse.y);
    state.hover = hot;
    if (hot) drawHover(ctx, hot, state.mouse);
    canvas.style.cursor = hot ? 'pointer' : 'default';
  }
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  advanceDawn(now, dt);
  draw(now / 1000);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Canvas coordinates from a mouse event, whatever the page's scale.
function toGame(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * 1280,
    y: ((e.clientY - rect.top) / rect.height) * 800,
  };
}

function begin() {
  ensureAudio();
  if (state.view === 'title') {
    state = resetState(state);
    state.view = 'exterior';
    state.startedAt = performance.now();
    say(state, 'Old Bram, keeper of Gull Rock', 'The great lamp is dark, Wren, and the storm is coming in off the Grey Sea. The Merryweather reaches us at dawn — if she can see us. You are the keeper tonight. Key hangs by the cottage door.');
    sfx.bell();
  }
}

canvas.addEventListener('click', (e) => {
  ensureAudio();
  const p = toGame(e);
  state.clicks += 1;
  if (state.view === 'title') {
    begin();
    return;
  }
  if (state.view === 'ending') return;
  // Inventory first: picking an object up, or putting it back down.
  const slot = inventoryAt(state, p.x, p.y);
  if (slot) {
    if (slot === 'empty0' || slot === 'empty1') return;
    if (state.selected === slot) {
      state.selected = null;
      say(state, 'Wren', narration.deselect);
    } else {
      state.selected = slot;
      const item = state.inventory.find((i) => i.id === slot);
      say(state, 'Wren', item && item.id === 'brassKey' ? narration.selectKey : narration.selectOil);
    }
    sfx.click();
    return;
  }
  const hot = hotspotAt(state, p.x, p.y);
  if (hot) {
    hot.act(state);
  }
});

canvas.addEventListener('mousemove', (e) => {
  const p = toGame(e);
  state.mouse = { x: p.x, y: p.y, inside: true };
});

canvas.addEventListener('mouseleave', () => {
  state.mouse.inside = false;
  state.hover = null;
});

function toggleSound() {
  ensureAudio();
  const nowMuted = setMuted(!isMuted());
  soundBtn.textContent = nowMuted ? 'Sound: off' : 'Sound: on';
}
soundBtn.addEventListener('click', toggleSound);

function restart() {
  ensureAudio();
  state = resetState(state);
  state.view = 'exterior';
  state.startedAt = performance.now();
  say(state, 'Old Bram, keeper of Gull Rock', 'The great lamp is dark, Wren, and the storm is coming in off the Grey Sea. The Merryweather reaches us at dawn — if she can see us. You are the keeper tonight. Key hangs by the cottage door.');
}
restartBtn.addEventListener('click', restart);

document.addEventListener('keydown', (e) => {
  if (e.key === 'm' || e.key === 'M') toggleSound();
  if (e.key === 'r' || e.key === 'R') restart();
  if (e.key === 'Escape' && state.selected) state.selected = null;
});
