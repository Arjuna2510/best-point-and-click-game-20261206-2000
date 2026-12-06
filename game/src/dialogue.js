// Dialogue for Gull Rock: every line the game can say, and the one rule
// that makes Bram feel alive — he remembers what Wren has already done.
// `say(state, speaker, text)` puts a line in the dialogue bar; the bar
// stays until the player clicks something else.

export function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

export function clearDialogue(state) {
  state.dialogue = null;
}

// Bram's greeting, chosen by how far the story has got. He never repeats
// the opening line once Wren has done the work he asked for.
export function bramGreeting(state) {
  const f = state.flags;
  if (f.lampLit) {
    return 'There she burns, Wren. The Merryweather will see us from ten miles out. You did it, lad — I mean, lass. You did it.';
  }
  if (f.doorOpen) {
    return 'The lamp room stairs, Wren. Mind the last step — it lies about being there. The lamp takes oil, then the flint.';
  }
  if (f.doorUnlocked) {
    return 'Key turned, eh? Then in you go. The lamp is dry as a sermon — fill her from the oil can before you strike the flint.';
  }
  if (f.hasKey) {
    return 'You found the key! The door has not opened in three winters. Turn it slow — the lock is older than you are.';
  }
  if (f.talkedBram) {
    return 'The lamp, Wren. No light, no ship, no supper. Key hangs by the cottage door. Oil can is in the supply crate.';
  }
  return 'The great lamp is dark, Wren, and the storm is coming in off the Grey Sea. The Merryweather reaches us at dawn — if she can see us. You are the keeper tonight. Key hangs by the cottage door.';
}

export function bramFirstMeeting(state) {
  state.flags.talkedBram = true;
  say(state, 'Old Bram, keeper of Gull Rock', bramGreeting(state));
}

// Short narration lines for the world itself.
export const narration = {
  wrenSelf:
    'Wren, apprentice keeper of Gull Rock. Nineteen, quick hands, quicker feet — and tonight, the only keeper on the rock.',
  chart:
    'Tide chart, inked in Bram\u2019s careful hand: \u201cMERRYWEATHER — DAWN, FIRST LIGHT. NO LIGHT, NO LANDING.\u201d',
  chartAgain:
    'The chart has not changed: the Merryweather comes at dawn, light or no light. Best make it light.',
  windowStorm:
    'Through the cottage window: black water, white horses on the waves, and far out — the running lights of the Merryweather, waiting for a light to steer by.',
  gull:
    'The gull eyes Wren, unimpressed, and says nothing — which, from a gull, is practically a blessing.',
  gullAgain:
    'The gull has moved three inches to the left. It considers this a full day\u2019s work.',
  keyHook:
    'The brass key, warm from the cottage wall. Heavy. Old. It smells faintly of oil and storms.',
  keyHookEmpty:
    'The hook where the brass key hung. Bram nailed it there the year Wren was born.',
  crate:
    'The oil can, full to the brim. It sloshes when Wren lifts it. Lamp oil — the lighthouse\u2019s supper.',
  crateEmpty:
    'The supply crate: rope, a spare wick, and a mouse that has filed a formal complaint.',
  doorLocked:
    'Locked. The lighthouse door has not opened since the great gale — and the key is somewhere close, Bram says.',
  doorUnlocked:
    'The brass key turns with a clunk that echoes up the tower. The door swings open on the lamp room stairs.',
  doorOpen:
    'The door stands open. Cold air and the smell of old oil breathe down the stairs.',
  lampDry:
    'The great lamp, cold and dry. Her glass is clean, her wick is trimmed — she only wants oil, and then a spark.',
  lampFilled:
    'Oil glugs into the lamp\u2019s belly. The gauge needle climbs. Now she wants a spark.',
  lampLit:
    'Wren strikes the flint — once, twice — and the great lamp catches with a soft whoomp. Light floods the room, and out across the sea.',
  logbook:
    'The keeper\u2019s log, last entry in Bram\u2019s hand: \u201cLamp dry. Oil in the crate. Flint in the lamp\u2019s own drawer. A keeper who cannot light their own lamp is just a tenant with a view.\u201d',
  stairsDown:
    'Back down the stairs, into the wind off the sea.',
  needOilFirst:
    'The lamp is dry. Fill her from the oil can first — a spark in a dry lamp is just a rude noise.',
  needKeyFirst:
    'Wren rattles the handle. Locked fast. The brass key must be somewhere in the cottage.',
  alreadyLit:
    'The great lamp burns steady, turning slow against the dark. The Merryweather will find her way home.',
  selectKey:
    'Brass key in hand. It feels like it was made for exactly one door.',
  selectOil:
    'Oil can in hand. Heavy, and sloshing with promise.',
  deselect:
    'Wren puts that away.',
  useKeyOnDoor:
    'The brass key slides in like it never left. Turn — clunk — the lighthouse door is open.',
  pourOil:
    'Wren pours, slow and steady. The lamp drinks it down, and the gauge needle climbs to FULL.',
  title:
    'Click anywhere to begin the night.',
};

// The ending lines, for the dawn screen.
export function endingLines(state) {
  const seconds = Math.max(1, Math.round(((state.endedAt || performance.now()) - state.startedAt) / 1000));
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const time = minutes > 0 ? `${minutes}m ${secs}s` : `${secs}s`;
  return {
    heading: 'THE LIGHT IS LIT',
    body: `Dawn breaks over the Grey Sea, and the Merryweather steers safe into Gull Rock by the light Wren lit. Old Bram pretends not to be proud, and fails completely.`,
    stats: `Lit in ${time}  ·  ${state.clicks} clicks  ·  both the key and the oil found`,
  };
}
