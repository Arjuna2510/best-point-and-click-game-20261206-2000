// Painted art for Gull Rock: every pixel is drawn on the canvas here —
// dusk sky, grey sea, the lighthouse, the cottage, Bram, Wren and the
// gull. No image files, so the game loads nothing from anywhere.
// The canvas is 1280 x 800. The scene fills the top, the dialogue bar
// sits above the inventory strip at the bottom.

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const stars = (() => {
  const rand = mulberry32(20261206);
  const out = [];
  for (let i = 0; i < 90; i++) {
    out.push({ x: rand() * 1280, y: rand() * 300, r: 0.6 + rand() * 1.4, tw: rand() * 6.28 });
  }
  return out;
})();

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function mix(c1, c2, t) {
  return [
    Math.round(lerp(c1[0], c2[0], t)),
    Math.round(lerp(c1[1], c2[1], t)),
    Math.round(lerp(c1[2], c2[2], t)),
  ];
}

function rgb(c, a = 1) {
  return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
}

// Sky colours: dusk indigo at the top, ember at the horizon; dawn golds
// take over as state.dawn rises from 0 to 1.
function skyStops(dawn) {
  const topDusk = [11, 16, 38];
  const midDusk = [46, 42, 84];
  const lowDusk = [214, 110, 58];
  const topDawn = [58, 84, 138];
  const midDawn = [232, 164, 96];
  const lowDawn = [255, 214, 140];
  return {
    top: mix(topDusk, topDawn, dawn),
    mid: mix(midDusk, midDawn, dawn),
    low: mix(lowDusk, lowDawn, dawn),
  };
}

export function drawSky(ctx, t, dawn) {
  const s = skyStops(dawn);
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, rgb(s.top));
  g.addColorStop(0.55, rgb(s.mid));
  g.addColorStop(1, rgb(s.low));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 560);
  // Stars fade out as dawn comes.
  if (dawn < 0.7) {
    for (const st of stars) {
      const a = (0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + st.tw))) * (1 - dawn);
      ctx.fillStyle = `rgba(255,244,214,${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, 6.29);
      ctx.fill();
    }
  }
  // Moon, high over the sea.
  ctx.save();
  ctx.fillStyle = rgb(mix([240, 230, 200], [255, 240, 210], dawn), 0.95);
  ctx.beginPath();
  ctx.arc(1080, 110, 42, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = 'rgba(200,190,160,0.5)';
  ctx.beginPath();
  ctx.arc(1066, 100, 9, 0, 6.29);
  ctx.arc(1092, 122, 6, 0, 6.29);
  ctx.fill();
  ctx.restore();
}

export function drawSea(ctx, t, dawn) {
  const deep = mix([16, 28, 58], [52, 96, 130], dawn);
  const crest = mix([214, 110, 58], [255, 214, 140], dawn);
  const g = ctx.createLinearGradient(0, 520, 0, 660);
  g.addColorStop(0, rgb(crest, 0.55));
  g.addColorStop(0.25, rgb(deep));
  g.addColorStop(1, rgb([10, 18, 40]));
  ctx.fillStyle = g;
  ctx.fillRect(0, 520, 1280, 140);
  // Three rows of slow waves, each a chain of arcs.
  for (let row = 0; row < 3; row++) {
    const y = 545 + row * 38;
    ctx.strokeStyle = `rgba(220,235,255,${0.28 - row * 0.07})`;
    ctx.lineWidth = 2.5 - row * 0.5;
    ctx.beginPath();
    for (let x = -20; x <= 1300; x += 14) {
      const yy = y + Math.sin(x * 0.02 + t * (0.9 + row * 0.3) + row * 2) * 5;
      if (x === -20) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // The Merryweather, far out, waiting for a light to steer by.
  drawShip(ctx, 1120, 505, 0.7, dawn);
}

function drawShip(ctx, x, y, s, dawn) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#0d1526';
  ctx.beginPath();
  ctx.moveTo(-58, 0);
  ctx.lineTo(58, 0);
  ctx.lineTo(44, 16);
  ctx.lineTo(-44, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-4, -52, 4, 52);
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(0, -12);
  ctx.lineTo(26, -12);
  ctx.closePath();
  ctx.fill();
  // Two small running lights, red and green.
  ctx.fillStyle = dawn > 0.5 ? '#ff5a4a' : '#ff8a7a';
  ctx.beginPath();
  ctx.arc(-52, -6, 3, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#7dff9a';
  ctx.beginPath();
  ctx.arc(52, -6, 3, 0, 6.29);
  ctx.fill();
  ctx.restore();
}

// The cliff the lighthouse stands on, and the ground the cottage sits on.
function drawCliffAndGround(ctx, dawn) {
  ctx.fillStyle = rgb(mix([24, 22, 34], [74, 62, 52], dawn));
  ctx.beginPath();
  ctx.moveTo(0, 800);
  ctx.lineTo(0, 640);
  ctx.lineTo(180, 620);
  ctx.lineTo(420, 636);
  ctx.lineTo(640, 622);
  ctx.lineTo(760, 640);
  ctx.lineTo(760, 800);
  ctx.closePath();
  ctx.fill();
  // Rocky texture: a few darker facets on the cliff face.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.moveTo(760, 640);
  ctx.lineTo(700, 700);
  ctx.lineTo(760, 760);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(60, 640);
  ctx.lineTo(200, 660);
  ctx.lineTo(120, 760);
  ctx.closePath();
  ctx.fill();
  // The lighthouse rock: a sheer island of stone on the right.
  ctx.fillStyle = rgb(mix([30, 28, 42], [88, 72, 58], dawn));
  ctx.beginPath();
  ctx.moveTo(740, 800);
  ctx.lineTo(760, 560);
  ctx.lineTo(980, 540);
  ctx.lineTo(1060, 620);
  ctx.lineTo(1080, 800);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.beginPath();
  ctx.moveTo(760, 560);
  ctx.lineTo(980, 540);
  ctx.lineTo(1000, 580);
  ctx.lineTo(780, 600);
  ctx.closePath();
  ctx.fill();
  // A worn path from the cottage to the lighthouse door.
  ctx.strokeStyle = 'rgba(220,200,160,0.35)';
  ctx.lineWidth = 10;
  ctx.setLineDash([16, 12]);
  ctx.beginPath();
  ctx.moveTo(360, 690);
  ctx.quadraticCurveTo(560, 660, 800, 640);
  ctx.stroke();
  ctx.setLineDash([]);
}

// The lighthouse tower itself, with its red bands and lamp room.
export function drawLighthouse(ctx, state, t) {
  const lit = state.flags.lampLit;
  const dawn = state.dawn;
  const x = 830;
  // Tower: tapered, stone white with two red bands.
  ctx.save();
  ctx.translate(x, 0);
  ctx.fillStyle = rgb(mix([232, 226, 210], [240, 228, 200], dawn));
  ctx.beginPath();
  ctx.moveTo(-38, 560);
  ctx.lineTo(-26, 300);
  ctx.lineTo(26, 300);
  ctx.lineTo(38, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a63a2e';
  ctx.beginPath();
  ctx.moveTo(-35, 500);
  ctx.lineTo(-31, 440);
  ctx.lineTo(31, 440);
  ctx.lineTo(35, 500);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-29, 380);
  ctx.lineTo(-27, 330);
  ctx.lineTo(27, 330);
  ctx.lineTo(29, 380);
  ctx.closePath();
  ctx.fill();
  // Gallery railing under the lamp room.
  ctx.fillStyle = '#20242e';
  ctx.fillRect(-46, 292, 92, 10);
  for (let i = -44; i <= 44; i += 8) ctx.fillRect(i, 276, 3, 16);
  // Lamp room: glass panes, glowing when lit.
  const glow = lit ? 0.85 + 0.15 * Math.sin(t * 5) : 0;
  ctx.fillStyle = lit ? `rgba(255,220,120,${glow})` : 'rgba(120,140,170,0.85)';
  ctx.fillRect(-30, 238, 60, 40);
  ctx.strokeStyle = '#20242e';
  ctx.lineWidth = 3;
  ctx.strokeRect(-30, 238, 60, 40);
  ctx.beginPath();
  ctx.moveTo(-10, 238);
  ctx.lineTo(-10, 278);
  ctx.moveTo(10, 238);
  ctx.lineTo(10, 278);
  ctx.stroke();
  // Roof cap.
  ctx.fillStyle = '#20242e';
  ctx.beginPath();
  ctx.moveTo(-36, 238);
  ctx.lineTo(0, 208);
  ctx.lineTo(36, 238);
  ctx.closePath();
  ctx.fill();
  // Door at the tower's foot.
  const doorOpen = state.flags.doorOpen;
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(-20, 500, 40, 60);
  ctx.strokeStyle = '#1c1408';
  ctx.lineWidth = 2;
  ctx.strokeRect(-20, 500, 40, 60);
  if (doorOpen) {
    ctx.fillStyle = '#f7c95c';
    ctx.fillRect(-16, 504, 32, 52);
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(-16, 504, 32, 52);
    ctx.fillStyle = '#f7c95c';
    ctx.fillRect(-14, 540, 28, 4);
    ctx.fillRect(-14, 528, 28, 4);
  } else {
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(10, 532, 4, 0, 6.29);
    ctx.fill();
  }
  ctx.restore();
  // The beam, sweeping slow across the sea once the lamp burns.
  if (lit) drawBeam(ctx, x, 258, t);
}

function drawBeam(ctx, x, y, t) {
  const angle = Math.sin(t * 0.45) * 0.9;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle - Math.PI / 2 + 0.35);
  const g = ctx.createLinearGradient(0, 0, 560, 0);
  g.addColorStop(0, 'rgba(255,230,140,0.55)');
  g.addColorStop(1, 'rgba(255,230,140,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(560, -90);
  ctx.lineTo(560, 90);
  ctx.lineTo(0, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// The keeper's cottage, warm window and all.
export function drawCottage(ctx, state, t) {
  const dawn = state.dawn;
  ctx.save();
  ctx.translate(150, 0);
  // Stone walls.
  ctx.fillStyle = rgb(mix([150, 138, 118], [176, 152, 120], dawn));
  ctx.fillRect(0, 470, 230, 150);
  // Roof.
  ctx.fillStyle = '#5a3a28';
  ctx.beginPath();
  ctx.moveTo(-16, 472);
  ctx.lineTo(115, 400);
  ctx.lineTo(246, 472);
  ctx.closePath();
  ctx.fill();
  // Chimney with a curl of smoke.
  ctx.fillStyle = '#6a6a72';
  ctx.fillRect(190, 408, 22, 44);
  ctx.strokeStyle = 'rgba(230,230,230,0.35)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(201, 404);
  ctx.quadraticCurveTo(210 + Math.sin(t) * 6, 380, 200 + Math.sin(t * 0.8) * 10, 356);
  ctx.stroke();
  // Window: warm lamplight inside.
  ctx.fillStyle = '#f7c95c';
  ctx.fillRect(28, 500, 52, 56);
  ctx.strokeStyle = '#2a2018';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 500, 52, 56);
  ctx.beginPath();
  ctx.moveTo(54, 500);
  ctx.lineTo(54, 556);
  ctx.moveTo(28, 528);
  ctx.lineTo(80, 528);
  ctx.stroke();
  // Door of the cottage (shut; nobody goes in tonight).
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(150, 500, 56, 120);
  ctx.strokeStyle = '#2a2018';
  ctx.strokeRect(150, 500, 56, 120);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(196, 562, 4, 0, 6.29);
  ctx.fill();
  // Tide chart pinned beside the door.
  ctx.fillStyle = '#e8ddc0';
  ctx.fillRect(222, 496, 34, 46);
  ctx.strokeStyle = '#2a2018';
  ctx.lineWidth = 2;
  ctx.strokeRect(222, 496, 34, 46);
  ctx.strokeStyle = '#3355aa';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(226, 534);
  ctx.quadraticCurveTo(235, 520, 252, 530);
  ctx.stroke();
  // Key hook on the wall, with the brass key while it hangs there.
  ctx.strokeStyle = '#1c1408';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(120, 480);
  ctx.lineTo(120, 492);
  ctx.stroke();
  if (!state.flags.hasKey) {
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(120, 500, 7, 0, 6.29);
    ctx.moveTo(120, 507);
    ctx.lineTo(120, 518);
    ctx.moveTo(120, 512);
    ctx.lineTo(126, 512);
    ctx.stroke();
  }
  ctx.restore();
}

// The supply crate by the path, holding the oil can.
export function drawCrate(ctx, state) {
  ctx.save();
  ctx.translate(430, 600);
  ctx.fillStyle = '#7a5a30';
  ctx.fillRect(-32, -28, 64, 28);
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 2;
  ctx.strokeRect(-32, -28, 64, 28);
  ctx.beginPath();
  ctx.moveTo(-32, -14);
  ctx.lineTo(32, -14);
  ctx.stroke();
  if (!state.flags.hasOil) {
    // The oil can pokes out of the crate.
    ctx.fillStyle = '#3f6d4e';
    ctx.fillRect(6, -52, 26, 26);
    ctx.fillStyle = '#2c4f38';
    ctx.fillRect(6, -52, 26, 6);
    ctx.strokeStyle = '#1c2a20';
    ctx.beginPath();
    ctx.moveTo(32, -46);
    ctx.lineTo(44, -58);
    ctx.stroke();
  }
  ctx.restore();
}

// Wren, the apprentice: dark blue coat, red scarf, a hand lantern.
export function drawWren(ctx, x, y, t, flip = false) {
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  const bob = Math.sin(t * 2) * 1.5;
  // Lantern glow.
  const g = ctx.createRadialGradient(18, -28 + bob, 2, 18, -28 + bob, 42);
  g.addColorStop(0, 'rgba(255,210,110,0.5)');
  g.addColorStop(1, 'rgba(255,210,110,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(18, -28 + bob, 42, 0, 6.29);
  ctx.fill();
  // Coat.
  ctx.fillStyle = '#2c3e6e';
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.lineTo(-10, -44);
  ctx.lineTo(10, -44);
  ctx.lineTo(12, 0);
  ctx.closePath();
  ctx.fill();
  // Head and hair.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -54, 11, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#4a2f1c';
  ctx.beginPath();
  ctx.arc(0, -56, 11, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-11, -58, 22, 6);
  // Red scarf, fluttering.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-8, -44);
  ctx.quadraticCurveTo(-20, -40 + Math.sin(t * 3) * 3, -26, -34 + Math.sin(t * 3) * 4);
  ctx.stroke();
  // Legs.
  ctx.strokeStyle = '#1e2a4a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-5, 0);
  ctx.lineTo(-6, 12);
  ctx.moveTo(5, 0);
  ctx.lineTo(6, 12);
  ctx.stroke();
  // Lantern in hand.
  ctx.fillStyle = '#f7c95c';
  ctx.fillRect(12, -36 + bob, 12, 16);
  ctx.strokeStyle = '#2a2018';
  ctx.lineWidth = 2;
  ctx.strokeRect(12, -36 + bob, 12, 16);
  ctx.restore();
}

// Old Bram: tall, grey beard, yellow oilskin, cap.
export function drawBram(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  const sway = Math.sin(t * 0.8) * 1.2;
  // Oilskin coat.
  ctx.fillStyle = '#b8862e';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(-13, -58);
  ctx.lineTo(13, -58);
  ctx.lineTo(16, 0);
  ctx.closePath();
  ctx.fill();
  // Beard.
  ctx.fillStyle = '#d8d8d0';
  ctx.beginPath();
  ctx.moveTo(-9, -66);
  ctx.lineTo(9, -66);
  ctx.lineTo(4, -46);
  ctx.lineTo(-4, -46);
  ctx.closePath();
  ctx.fill();
  // Face and cap.
  ctx.fillStyle = '#d9a06a';
  ctx.beginPath();
  ctx.arc(0, -72, 11, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#3a3a3a';
  ctx.beginPath();
  ctx.arc(0, -76, 11, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-13, -78, 26, 4);
  // Legs and boots.
  ctx.strokeStyle = '#2a2018';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-7, 0);
  ctx.lineTo(-8, 12);
  ctx.moveTo(7, 0);
  ctx.lineTo(8, 12);
  ctx.stroke();
  // Pipe smoke, curling.
  ctx.strokeStyle = 'rgba(230,230,230,0.4)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(10 + sway, -62);
  ctx.quadraticCurveTo(16 + sway, -76, 10 + sway, -88);
  ctx.stroke();
  ctx.restore();
}

// The gull on its post, unimpressed by everything.
export function drawGull(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  // Post.
  ctx.fillStyle = '#4a3a28';
  ctx.fillRect(-4, 0, 8, 60);
  const bob = Math.sin(t * 1.4) * 2;
  // Body.
  ctx.fillStyle = '#f2f2ee';
  ctx.beginPath();
  ctx.ellipse(0, -12 + bob, 18, 11, 0, 0, 6.29);
  ctx.fill();
  // Head and beak.
  ctx.beginPath();
  ctx.arc(14, -22 + bob, 8, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(20, -24 + bob);
  ctx.lineTo(30, -20 + bob);
  ctx.lineTo(20, -19 + bob);
  ctx.closePath();
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#141414';
  ctx.beginPath();
  ctx.arc(16, -24 + bob, 1.8, 0, 6.29);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#c8ccd2';
  ctx.beginPath();
  ctx.ellipse(-2, -12 + bob, 12, 6, -0.3, 0, 6.29);
  ctx.fill();
  ctx.restore();
}

// The whole exterior scene, in paint order.
export function drawExterior(ctx, state, t) {
  drawSky(ctx, t, state.dawn);
  drawSea(ctx, t, state.dawn);
  drawCliffAndGround(ctx, state.dawn);
  drawCottage(ctx, state, t);
  drawCrate(ctx, state);
  drawLighthouse(ctx, state, t);
  drawBram(ctx, 310, 632, t);
  drawWren(ctx, 560, 648, t, false);
  drawGull(ctx, 1010, 520, t);
}

// The lamp room: the great lamp, the logbook, the storm window, the stairs.
export function drawLampRoom(ctx, state, t) {
  const lit = state.flags.lampLit;
  // Round stone walls, warm in lamplight.
  const g = ctx.createRadialGradient(640, 360, 60, 640, 360, 620);
  g.addColorStop(0, lit ? '#6a5232' : '#4a4058');
  g.addColorStop(1, lit ? '#2e2114' : '#1a1426');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 640);
  // Stone courses on the walls, faint.
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 2;
  for (const y of [120, 240, 360, 480]) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  // Wooden floor.
  ctx.fillStyle = '#4a3624';
  ctx.fillRect(0, 580, 1280, 60);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x < 1280; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 580);
    ctx.lineTo(x, 640);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.lineTo(1280, 600);
  ctx.stroke();
  // Round window on the storm.
  ctx.save();
  ctx.beginPath();
  ctx.arc(1050, 220, 110, 0, 6.29);
  ctx.clip();
  drawSky(ctx, t, state.dawn);
  ctx.fillStyle = '#101c3a';
  ctx.fillRect(940, 300, 220, 120);
  ctx.strokeStyle = 'rgba(220,235,255,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(950, 330 + i * 24);
    ctx.quadraticCurveTo(1050, 320 + i * 24 + Math.sin(t * 2 + i) * 6, 1160, 330 + i * 24);
    ctx.stroke();
  }
  drawShip(ctx, 1050, 360, 0.55, state.dawn);
  ctx.restore();
  ctx.strokeStyle = '#1c1408';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(1050, 220, 110, 0, 6.29);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1050, 110);
  ctx.lineTo(1050, 330);
  ctx.moveTo(940, 220);
  ctx.lineTo(1160, 220);
  ctx.stroke();
  // A barrel and a coiled rope, left of the lamp.
  ctx.fillStyle = '#6a4a26';
  ctx.beginPath();
  ctx.ellipse(400, 560, 34, 44, 0, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = '#3a2a14';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(400, 540, 34, 12, 0, 0, 6.29);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(368, 560);
  ctx.lineTo(432, 560);
  ctx.stroke();
  ctx.strokeStyle = '#c9b078';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(470, 580, 22, 0, 6.29);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(470, 580, 13, 0, 6.29);
  ctx.stroke();
  // The great lamp: brass pedestal, glass dome, Fresnel lens of rings.
  const cx = 640;
  const cy = 300;
  if (lit) {
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 300);
    glow.addColorStop(0, 'rgba(255,220,120,0.8)');
    glow.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 300, 0, 6.29);
    ctx.fill();
  }
  // Glass dome over the lens.
  ctx.fillStyle = lit ? 'rgba(255,230,150,0.22)' : 'rgba(160,180,210,0.14)';
  ctx.beginPath();
  ctx.arc(cx, cy, 108, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2a2018';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 108, Math.PI, 0);
  ctx.stroke();
  // Lens rings.
  ctx.strokeStyle = lit ? '#ffd970' : '#9aa4b8';
  ctx.lineWidth = 5;
  for (const r of [34, 58, 82]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 6.29);
    ctx.stroke();
  }
  const flame = lit ? 0.9 + 0.1 * Math.sin(t * 6) : 0;
  ctx.fillStyle = lit ? `rgba(255,190,60,${flame})` : '#3a3f4a';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 16, 30, 0, 0, 6.29);
  ctx.fill();
  // Brass pedestal: tapered, with a rim and a foot.
  ctx.fillStyle = '#8a6a2e';
  ctx.beginPath();
  ctx.moveTo(cx - 96, cy + 96);
  ctx.lineTo(cx - 70, cy + 170);
  ctx.lineTo(cx + 70, cy + 170);
  ctx.lineTo(cx + 96, cy + 96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6a4a1e';
  ctx.fillRect(cx - 104, cy + 92, 208, 12);
  ctx.fillRect(cx - 88, cy + 170, 176, 14);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(cx, cy + 132, 7, 0, 6.29);
  ctx.fill();
  // Oil gauge: a glass tube on the pedestal's front.
  ctx.fillStyle = '#e8ddc0';
  ctx.fillRect(cx + 48, cy + 112, 26, 48);
  ctx.strokeStyle = '#1c1408';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx + 48, cy + 112, 26, 48);
  ctx.fillStyle = '#3f6d4e';
  const fillH = state.flags.lampFilled || lit ? 44 : 5;
  ctx.fillRect(cx + 50, cy + 158 - fillH, 22, fillH);
  ctx.fillStyle = '#e8ddc0';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('OIL', cx + 44, cy + 178);
  // The flint striker on its little side table, right of the lamp.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(950, 520, 110, 12);
  ctx.fillRect(998, 532, 12, 56);
  ctx.strokeStyle = '#c9c9c9';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(968, 512);
  ctx.lineTo(992, 512);
  ctx.stroke();
  ctx.fillStyle = '#c9c9c9';
  ctx.fillRect(986, 500, 10, 12);
  ctx.fillStyle = '#e8ddc0';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('flint striker', 952, 556);
  // The logbook on its lectern.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(180, 480, 130, 16);
  ctx.fillRect(198, 496, 12, 96);
  ctx.fillRect(280, 496, 12, 96);
  ctx.fillStyle = '#e8ddc0';
  ctx.beginPath();
  ctx.moveTo(190, 480);
  ctx.lineTo(300, 480);
  ctx.lineTo(292, 452);
  ctx.lineTo(198, 452);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2a2018';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(245, 452);
  ctx.lineTo(245, 480);
  ctx.stroke();
  ctx.strokeStyle = '#4455aa';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(210, 462 + i * 6);
    ctx.lineTo(238, 462 + i * 6);
    ctx.moveTo(252, 462 + i * 6);
    ctx.lineTo(280, 462 + i * 6);
    ctx.stroke();
  }
  // Stairs down, bottom left, with a handrail.
  ctx.fillStyle = '#2a2118';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(56, 556 - i * 10, 120 - i * 16, 10);
  }
  ctx.strokeStyle = '#8a6a3e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(56, 520);
  ctx.lineTo(150, 470);
  ctx.stroke();
  ctx.fillStyle = '#e8ddc0';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('▼ down the stairs', 64, 600);
  // Wren, small in the lamplight.
  drawWren(ctx, 880, 600, t, true);
}

// A soft pulsing ring over a hotspot the mouse is on, plus its label.
export function drawHover(ctx, hotspot, mouse) {
  if (!hotspot) return;
  const pulse = 1 + 0.08 * Math.sin(performance.now() / 240);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,220,120,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(hotspot.x, hotspot.y, hotspot.r * pulse, 0, 6.29);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,120,0.35)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(hotspot.x, hotspot.y, (hotspot.r + 8) * pulse, 0, 6.29);
  ctx.stroke();
  // Label near the cursor.
  const label = hotspot.label;
  ctx.font = '15px Georgia, serif';
  const w = ctx.measureText(label).width + 18;
  let lx = mouse.x + 16;
  let ly = mouse.y - 14;
  if (lx + w > 1270) lx = mouse.x - w - 10;
  if (ly < 8) ly = mouse.y + 22;
  ctx.fillStyle = 'rgba(12,14,30,0.88)';
  ctx.beginPath();
  ctx.roundRect(lx, ly, w, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#f3e2b3';
  ctx.fillText(label, lx + 9, ly + 18);
  ctx.restore();
}

// The dialogue bar above the inventory strip.
export function drawDialogueBar(ctx, state) {
  const d = state.dialogue;
  ctx.fillStyle = 'rgba(10,12,28,0.82)';
  ctx.beginPath();
  ctx.roundRect(24, 648, 1232, 78, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,39,0.7)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (!d) {
    ctx.fillStyle = 'rgba(243,226,179,0.6)';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillText('Click what looks usable — the gull, the cottage, the lighthouse door…', 48, 694);
    return;
  }
  ctx.fillStyle = '#c9a227';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(d.speaker.toUpperCase(), 48, 678);
  ctx.fillStyle = '#f3e2b3';
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, d.text, 48, 704, 1184, 22);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
}

// The inventory strip: two slots, the selected one lifted and gold.
export function drawInventory(ctx, state) {
  ctx.fillStyle = 'rgba(8,10,24,0.9)';
  ctx.fillRect(0, 734, 1280, 66);
  ctx.fillStyle = '#c9a227';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('PACK', 24, 772);
  const slots = [
    { x: 96, item: state.inventory[0] || null },
    { x: 192, item: state.inventory[1] || null },
  ];
  for (const slot of slots) {
    const selected = slot.item && state.selected === slot.item.id;
    ctx.fillStyle = selected ? 'rgba(201,162,39,0.35)' : 'rgba(255,255,255,0.06)';
    ctx.beginPath();
    ctx.roundRect(slot.x, 742, 84, 50, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd970' : 'rgba(201,162,39,0.5)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.stroke();
    if (slot.item) drawItemIcon(ctx, slot.item.id, slot.x + 42, 767, selected);
  }
  ctx.fillStyle = 'rgba(243,226,179,0.55)';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText(
    state.selected ? 'An object in hand — click something to use it on.' : 'Click an object to pick it up, then click where it belongs.',
    300, 772,
  );
}

function drawItemIcon(ctx, id, x, y, selected) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'brassKey') {
    ctx.strokeStyle = '#ffd970';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-8, 0, 9, 0, 6.29);
    ctx.moveTo(1, 0);
    ctx.lineTo(18, 0);
    ctx.moveTo(12, 0);
    ctx.lineTo(12, 7);
    ctx.moveTo(18, 0);
    ctx.lineTo(18, 7);
    ctx.stroke();
  } else if (id === 'oilCan') {
    ctx.fillStyle = '#3f6d4e';
    ctx.fillRect(-14, -12, 28, 24);
    ctx.fillStyle = '#2c4f38';
    ctx.fillRect(-14, -12, 28, 6);
    ctx.strokeStyle = '#d8d8d0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(14, -6);
    ctx.lineTo(22, -14);
    ctx.stroke();
  }
  ctx.restore();
}

// Title screen: the scene behind a dark veil, the name in gold.
export function drawTitle(ctx, state, t) {
  drawExterior(ctx, state, t);
  ctx.fillStyle = 'rgba(8,10,26,0.55)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#f3e2b3';
  ctx.font = 'bold 62px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LAST LIGHT', 640, 250);
  ctx.fillText('OF GULL ROCK', 640, 322);
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(440, 352);
  ctx.lineTo(840, 352);
  ctx.stroke();
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillStyle = '#e8c98a';
  ctx.fillText('A point-and-click adventure in one long night', 640, 398);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#f3e2b3';
  const blink = 0.6 + 0.4 * Math.sin(t * 2.4);
  ctx.fillStyle = `rgba(243,226,179,${blink.toFixed(2)})`;
  ctx.fillText('— click anywhere to begin —', 640, 470);
  ctx.textAlign = 'left';
  drawInventory(ctx, state);
}

// Ending screen: dawn, the beam, and the keeper's report.
export function drawEnding(ctx, state, t) {
  drawExterior(ctx, state, t);
  ctx.fillStyle = `rgba(10,12,28,${(0.45 * (1 - state.dawn * 0.5)).toFixed(2)})`;
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = 'rgba(10,12,28,0.72)';
  ctx.beginPath();
  ctx.roundRect(290, 150, 700, 330, 14);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd970';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('THE LIGHT IS LIT', 640, 230);
  ctx.fillStyle = '#f3e2b3';
  ctx.font = '19px Georgia, serif';
  wrapTextCentered(ctx, 'Dawn breaks over the Grey Sea, and the Merryweather steers safe into Gull Rock by the light Wren lit. Old Bram pretends not to be proud — and fails completely.', 640, 280, 620, 28);
  const seconds = Math.max(1, Math.round(((state.endedAt || performance.now()) - state.startedAt) / 1000));
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const time = minutes > 0 ? `${minutes}m ${secs}s` : `${secs}s`;
  ctx.fillStyle = '#e8c98a';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText(`Lit in ${time}  ·  ${state.clicks} clicks  ·  key and oil both found`, 640, 420);
  const blink = 0.6 + 0.4 * Math.sin(t * 2.4);
  ctx.fillStyle = `rgba(243,226,179,${blink.toFixed(2)})`;
  ctx.font = '17px Georgia, serif';
  ctx.fillText('— click anywhere to keep the light, or press R to play again —', 640, 458);
  ctx.textAlign = 'left';
  drawInventory(ctx, state);
}

function wrapTextCentered(ctx, text, cx, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, cx, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, cx, yy);
}
