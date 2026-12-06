// Hotspots for Gull Rock: what can be clicked, where it sits, what it
// says, and what it does. The puzzle is a short chain told by the story:
// key opens the door, oil fills the lamp, flint lights it. Nothing is
// solved by combining everything with everything.

import { addItem, hasItem, removeItem } from './state.js';
import { say, bramGreeting, bramFirstMeeting, narration } from './dialogue.js';
import { sfx } from './audio.js';

// One hotspot: id, view, position, radius, label (shown on hover),
// and `act(state)` — what a click does.
function hotspot(id, view, x, y, r, label, act) {
  return { id, view, x, y, r, label, act };
}

function takeKey(state) {
  state.flags.hasKey = true;
  addItem(state, { id: 'brassKey', name: 'Brass Key', blurb: 'Heavy, old, made for one door.' });
  sfx.pickup();
  say(state, 'Wren', narration.keyHook);
}

function takeOil(state) {
  state.flags.hasOil = true;
  addItem(state, { id: 'oilCan', name: 'Oil Can', blurb: 'Full to the brim. Lamp oil.' });
  sfx.pickup();
  say(state, 'Wren', narration.crate);
}

export function hotspotsFor(state) {
  const f = state.flags;
  if (state.view === 'lamp') {
    return [
      hotspot('lamp', 'lamp', 640, 300, 115, f.lampLit ? 'The Great Lamp — burning' : f.lampFilled ? 'The Great Lamp — strike the flint' : 'The Great Lamp — dry', (s) => {
        if (f.lampLit) {
          say(s, 'Wren', narration.alreadyLit);
          return;
        }
        if (!f.lampFilled) {
          if (hasItem(s, 'oilCan')) {
            f.lampFilled = true;
            removeItem(s, 'oilCan');
            sfx.pour();
            say(s, 'Wren', narration.pourOil);
          } else {
            say(s, 'Wren', narration.needOilFirst);
          }
          return;
        }
        // Filled: strike the flint and light it.
        f.lampLit = true;
        s.lampLitAt = performance.now();
        sfx.flint();
        setTimeout(() => sfx.lampHum(), 350);
        say(s, 'Wren', narration.lampLit);
      }),
      hotspot('logbook', 'lamp', 245, 470, 60, 'The keeper’s logbook', (s) => {
        if (!f.readLogbook) {
          f.readLogbook = true;
          say(s, 'Keeper’s log', narration.logbook);
        } else {
          say(s, 'Keeper’s log', '“A keeper who cannot light their own lamp is just a tenant with a view.” — Bram, probably right.');
        }
      }),
      hotspot('stormWindow', 'lamp', 1050, 220, 105, 'Round window — the storm', (s) => {
        say(s, 'Wren', narration.windowStorm);
      }),
      hotspot('stairs', 'lamp', 130, 560, 70, 'Down the stairs', (s) => {
        sfx.click();
        s.view = 'exterior';
        say(s, 'Wren', narration.stairsDown);
      }),
    ];
  }

  // Exterior view.
  const list = [
    hotspot('bram', 'exterior', 310, 580, 60, 'Old Bram, keeper of Gull Rock', (s) => {
      if (!f.talkedBram) bramFirstMeeting(s);
      else say(s, 'Old Bram, keeper of Gull Rock', bramGreeting(s));
    }),
    hotspot('keyHook', 'exterior', 270, 500, 34, f.hasKey ? 'The empty key hook' : 'Brass key on its hook', (s) => {
      if (f.hasKey) say(s, 'Wren', narration.keyHookEmpty);
      else takeKey(s);
    }),
    hotspot('crate', 'exterior', 430, 590, 44, f.hasOil ? 'The supply crate' : 'Supply crate — something glints', (s) => {
      if (f.hasOil) say(s, 'Wren', narration.crateEmpty);
      else takeOil(s);
    }),
    hotspot('chart', 'exterior', 372, 520, 30, 'Tide chart by the door', (s) => {
      if (!f.readChart) {
        f.readChart = true;
        say(s, 'Wren', narration.chart);
      } else {
        say(s, 'Wren', narration.chartAgain);
      }
    }),
    hotspot('window', 'exterior', 178, 528, 36, 'Cottage window', (s) => {
      if (!f.lookedWindow) {
        f.lookedWindow = true;
        sfx.bell();
      }
      say(s, 'Wren', narration.windowStorm);
    }),
    hotspot('gull', 'exterior', 1010, 500, 40, 'A gull, unimpressed', (s) => {
      sfx.gull();
      if (!f.metGull) {
        f.metGull = true;
        say(s, 'The gull', narration.gull);
      } else {
        say(s, 'The gull', narration.gullAgain);
      }
    }),
    hotspot('door', 'exterior', 830, 530, 52, f.doorOpen ? 'Lighthouse door — open' : f.doorUnlocked ? 'Lighthouse door — unlocked' : 'Lighthouse door — locked', (s) => {
      if (f.doorOpen) {
        s.view = 'lamp';
        sfx.doorCreak();
        say(s, 'Wren', 'Up the winding stairs — the lamp room smells of oil and cold stone.');
        return;
      }
      if (!f.doorUnlocked) {
        if (hasItem(s, 'brassKey')) {
          f.doorUnlocked = true;
          f.doorOpen = true;
          removeItem(s, 'brassKey');
          sfx.unlock();
          setTimeout(() => sfx.doorCreak(), 250);
          say(s, 'Wren', narration.useKeyOnDoor);
        } else {
          say(s, 'Wren', narration.needKeyFirst);
        }
        return;
      }
      f.doorOpen = true;
      sfx.doorCreak();
      say(s, 'Wren', narration.doorUnlocked);
    }),
    hotspot('wren', 'exterior', 560, 610, 42, 'Wren, apprentice keeper', (s) => {
      say(s, 'Wren', narration.wrenSelf);
    }),
  ];
  return list;
}

// The hotspot under a point, if any — nearest first, so small ones win.
export function hotspotAt(state, x, y) {
  const list = hotspotsFor(state).filter((h) => {
    const dx = x - h.x;
    const dy = y - h.y;
    return dx * dx + dy * dy <= h.r * h.r;
  });
  list.sort((a, b) => a.r - b.r);
  return list[0] || null;
}

// Inventory strip hit test: returns the item id clicked, or null.
export function inventoryAt(state, x, y) {
  if (y < 742 || y > 792) return null;
  if (x >= 96 && x <= 180) return state.inventory[0] ? state.inventory[0].id : 'empty0';
  if (x >= 192 && x <= 276) return state.inventory[1] ? state.inventory[1].id : 'empty1';
  return null;
}
