// Game state for The Last Light of Gull Rock.
// One plain object holds everything the story remembers: flags, inventory,
// dialogue, and the run's own score. Nothing here touches the network.

export function createState() {
  return {
    // Which screen the player is on: 'title' | 'exterior' | 'lamp' | 'ending'
    view: 'title',
    // Story flags — Bram the keeper remembers all of these.
    flags: {
      hasKey: false,
      hasOil: false,
      readChart: false,
      metGull: false,
      lookedWindow: false,
      doorUnlocked: false,
      doorOpen: false,
      lampFilled: false,
      lampLit: false,
      readLogbook: false,
      talkedBram: false,
    },
    // Inventory: at most two objects, shown in the strip at the bottom.
    // Each entry: { id, name, blurb }. `selected` is the id in hand, or null.
    inventory: [],
    selected: null,
    // Dialogue bar: { speaker, text } or null when the bar is hidden.
    dialogue: null,
    // Hover: the hotspot under the mouse, for the cursor and its label.
    hover: null,
    mouse: { x: 0, y: 0, inside: false },
    // Run score, shown on the ending screen.
    clicks: 0,
    startedAt: 0,
    endedAt: 0,
    // Dawn transition once the lamp is lit: 0..1.
    dawn: 0,
    // Beam sweep angle once the lamp is lit.
    beamAngle: 0,
  };
}

// Fresh start for a new run: a new state object, same shape.
export function resetState(state) {
  const fresh = createState();
  fresh.view = 'exterior';
  fresh.startedAt = performance.now();
  return fresh;
}

// Inventory helpers: the strip holds two objects at most.
export function addItem(state, item) {
  if (state.inventory.some((i) => i.id === item.id)) return false;
  if (state.inventory.length >= 2) return false;
  state.inventory.push(item);
  return true;
}

export function hasItem(state, id) {
  return state.inventory.some((i) => i.id === id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((i) => i.id !== id);
  if (state.selected === id) state.selected = null;
}

// How long the run took, in whole seconds, for the ending screen.
export function runSeconds(state) {
  const end = state.endedAt || performance.now();
  const start = state.startedAt || end;
  return Math.max(0, Math.round((end - start) / 1000));
}
