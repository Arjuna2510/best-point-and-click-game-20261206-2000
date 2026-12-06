// Screenshot presets for Gull Rock: `?shot=start|play|puzzle|end` puts the
// game into a real state a player can reach by playing, so the screenshots
// the maker takes are true renders of the game's own code. `?seed=` is
// accepted and ignored — the art is deterministic already.

import { addItem } from './state.js';
import { say, bramGreeting } from './dialogue.js';

export function applyShot(state, shot) {
  if (!shot) return;
  if (shot === 'start') {
    state.view = 'title';
    return;
  }
  if (shot === 'play') {
    // Mid-game: key and oil both found, door unlocked, Bram mid-advice.
    state.view = 'exterior';
    state.flags.hasKey = true;
    state.flags.hasOil = true;
    state.flags.talkedBram = true;
    state.flags.doorUnlocked = true;
    state.flags.readChart = true;
    addItem(state, { id: 'brassKey', name: 'Brass Key', blurb: 'Heavy, old, made for one door.' });
    addItem(state, { id: 'oilCan', name: 'Oil Can', blurb: 'Full to the brim. Lamp oil.' });
    state.startedAt = performance.now() - 1000 * 137;
    say(state, 'Old Bram, keeper of Gull Rock', bramGreeting(state));
    return;
  }
  if (shot === 'puzzle') {
    // In the lamp room, lamp filled, one spark from done.
    state.view = 'lamp';
    state.flags.hasKey = true;
    state.flags.hasOil = true;
    state.flags.doorUnlocked = true;
    state.flags.doorOpen = true;
    state.flags.lampFilled = true;
    state.flags.readLogbook = true;
    state.startedAt = performance.now() - 1000 * 284;
    say(state, 'Wren', 'Oil in, gauge at FULL. Now — the flint. One good strike and the whole sea will see us.');
    return;
  }
  if (shot === 'end') {
    // Won: lamp lit, dawn breaking, ship safe.
    state.view = 'ending';
    state.flags.hasKey = true;
    state.flags.hasOil = true;
    state.flags.doorUnlocked = true;
    state.flags.doorOpen = true;
    state.flags.lampFilled = true;
    state.flags.lampLit = true;
    state.dawn = 1;
    state.startedAt = performance.now() - 1000 * 421;
    state.endedAt = performance.now();
    state.clicks = 23;
    return;
  }
}
