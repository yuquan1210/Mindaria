// The exposed boards have their own finer pixel grid. Only their small cutouts
// are animated, so the meadow and its sampling grid stay untouched.
const mask = '#174944', ink = '#09202f', plane = '#146361';
const copper = '#f4bc65', teal = '#59d3c0', solder = '#b3d4c8', pulse = '#ffffbe';

function parts(c, phase) {
  function box(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function via(x, y, metal = copper) {
    box(x - 1, y - 1, 3, 3, metal);
    box(x, y, 1, 1, ink);
  }
  // A surface-mount component with a tinned termination at either end.
  function smd(x, y, vertical = false, body = ink) {
    box(x, y, vertical ? 2 : 5, vertical ? 5 : 2, solder);
    box(x + (vertical ? 0 : 1), y + (vertical ? 1 : 0), vertical ? 2 : 3, vertical ? 3 : 2, body);
  }
  // Paths consist of orthogonal and 45-degree runs. A signal follows the
  // actual length of the copper, including the turns between pins and vias.
  function trace(color, points, start, end) {
    let length = 0;
    const active = phase >= start && phase <= end;
    const run = i => Math.max(Math.abs(points[i] - points[i - 2]), Math.abs(points[i + 1] - points[i - 1]));
    if (active) for (let i = 2; i < points.length; i += 2) length += run(i);
    let head = active ? Math.round(((phase - start) * length) / (end - start)) : -1;
    for (let i = 2; i < points.length; i += 2) {
      const x = points[i - 2], y = points[i - 1];
      const dx = Math.sign(points[i] - x), dy = Math.sign(points[i + 1] - y);
      const size = run(i);
      for (let j = 0; j <= size; j++)
        box(x + j * dx, y + j * dy, 1, 1, j <= head && j > head - 5 ? pulse : color);
      head -= size;
    }
  }
  function chip(x, y, pins, powered) {
    const r = pins + 1;
    for (let i = 1 - pins; i < pins; i += 2) {
      box(x - r - 2, y + i, 2 * r + 5, 1, solder);
      box(x + i, y - r - 2, 1, 2 * r + 5, copper);
    }
    box(x - r, y - r, 2 * r + 1, 2 * r + 1, ink);
    box(x - r + 1, y - r + 1, 2 * r - 1, 1, '#447b85');
    box(x - r + 1, y - r + 1, 1, 2 * r - 1, '#447b85');
    box(x - r + 2, y - r + 2, 1, 1, solder);
    if (pins > 3) {
      box(x - 3, y - 3, 7, 7, plane);
      box(x - 2, y - 2, 5, 5, powered ? pulse : teal);
      box(x - 1, y - 1, 3, 3, powered ? copper : mask);
    } else {
      box(x - 1, y, 4, 1, plane);
      if (powered) box(x - 1, y - 1, 3, 3, pulse);
    }
  }
  return { box, trace, via, smd, chip };
}

// Local origin at the trunk centre, level with the processor.
function canopy({box, trace, via, smd, chip}, scale, k, phase) {
  const radius = k * scale, bottom = (k + 12) * scale;
  const tip = -Math.floor(radius * 1.22);
  box(-6, tip - 10, radius * 2, bottom - tip + 14, mask);
  box(1, tip, 8, bottom - tip, plane);
  box(10, -12, 17, 24, plane);
  // Trunk feed and return. The pulse reaches the die before the leaves.
  for (let i = 0; i < 4; i++) {
    const x = 2 + 2 * i, y = 25 - 2 * i;
    trace(i % 2 ? teal : copper, [x, bottom, x, y, x + 9, y - 9, x + 9, 7], 0, 3);
    box(x, bottom - 5, 1, 5, solder);
    if (i % 2 === 0) smd(x, bottom - 14, true);
  }
  trace(teal, [1, 18, 1, 11, 7, 5, 7, -1]);
  via(3, 3);
  via(3, 14, teal);
  // Stagger the fan-out to keep daylight between adjacent runs.
  for (let i = 0; i < 5; i++) {
    const x = 11 + 2 * i, y = -16 - 2 * i, pad = 6 + 3 * i;
    const top = tip + 3 * i;
    trace(i % 2 ? teal : copper, [x, -7, x, y, pad, y - (x - pad), pad, top], 3, 7);
    via(pad, top, phase === 7 ? pulse : copper);
  }
  trace(teal, [3, -4, 3, -20, 1, -22, 1, tip + 7]);
  via(3, -5, teal);
  smd(6, -16, true);
  smd(6, -10, true, copper);
  trace(teal, [22, -19, 22, -33, 19, -36, 19, tip - 1]);
  trace(copper, [24, -19, 24, -33, 21, -36, 21, tip + 5]);
  smd(25, -31);
  smd(25, -28, false, copper);
  trace(teal, [21, -7, 21, -11, 24, -14]);
  trace(copper, [25, -15, 29, -15, 33, -19, 33, -24]);
  via(33, -24);
  via(26, -22, teal);
  chip(23, -16, 2, phase === 5);
  // Pairs of traces skirt the lower driver, with test pads at the edge.
  const edge = Math.floor(radius * 1.05);
  for (let i = -2; i <= 2; i++) {
    const x = 30 - Math.abs(i) * 2, y = 5 * i;
    trace(i % 2 ? teal : copper, [22, 2 * i, x, 2 * i, x + Math.abs(3 * i), y, edge, y], 3, 7);
    via(edge, y, phase === 7 ? pulse : teal);
  }
  trace(teal, [29, -10, 35, -16, edge - 3, -16]);
  via(29, -10);
  via(edge - 3, -16, teal);
  smd(35, -14);
  smd(34, 12, false, copper);
  trace(copper, [32, 10, 32, 15, 26, 21, 26, 27], 3, 6);
  via(26, 27);
  trace(teal, [25, 23, 29, 23, 35, 17, edge - 1, 17]);
  via(edge - 1, 17);
  trace(copper, [21, 34, 28, 34, 40, 22, edge - 3, 22]);
  via(edge - 3, 22, teal);
  trace(teal, [24, 30, 29, 30, 37, 22]);
  smd(30, 24, true);
  smd(36, 19);
  smd(34, 30, false, copper);
  for (let x = 13; x <= 21; x += 4) {
    trace(plane, [x, 25, x, 34]);
    via(x, 34, solder);
  }
  trace(teal, [25, 10, 25, 13, 23, 15, 23, 24, 19, 28, 14, 28]);
  via(14, 28, teal);
  chip(15, 0, 5, phase === 3 || phase === 4);
  chip(18, 19, 3, phase === 5);
  smd(9, 23, true);
  smd(11, 30);
}

// Three fine pixels per landscape pixel. The compact return bends up from
// the post so its contacts stay visible above the welcome card.
function rails(c, {box, trace, via, smd, chip}, small, phase) {
  const bays = small ? 1 : 3;

  if (small) {
    box(-66, -30, 75, 9, mask);
    box(0, -24, 9, 27, mask);
    for (let i = 0; i < 3; i++) {
      const y = -28 + 3 * i, x = 7 - 3 * i;
      trace(i === 1 ? teal : copper, [-66, y, x - 4, y, x, y + 4, x, 0], 0, 5);
    }
    for (let i = 0; i < 3; i++) {
      const tap = -66 + i * 24;
      box(tap - 6, -33, 15, 15, mask);
      chip(tap + 1, -26, 3, phase === i + 1);
      box(tap - 1, -28, 5, 5, phase === i + 1 ? pulse : teal);
      box(tap, -27, 3, 3, phase === i + 1 ? copper : plane);
      smd(tap + 10, -27, true, copper);
    }
    // Turn back down the rail instead of cutting off a chip at the screen edge.
    c.translate(12, 0);
    c.scale(-1, 1);
  }
  box(0, 0, bays * 36 + 12, 21, mask);
  for (let i = 0; i < bays; i++) {
    const x = 36 * i;
    const start = small ? 4 : i * 2;
    trace(copper, [x + 6, 4, x + 15, 4, x + 17, 2, x + 30, 2, x + 32, 4, x + 42, 4], start, start + 3);
    trace(teal, [x + 6, 16, x + 16, 16, x + 18, 18, x + 30, 18, x + 32, 16, x + 42, 16]);
    trace(teal, [x + 10, 7, x + 14, 7, x + 17, 10, x + 31, 10, x + 34, 7, x + 38, 7]);
    via(x + 14, 12);
    via(x + 33, 11, teal);
    smd(x + 16, 5);
    smd(x + 28, 13, false, copper);
    smd(x + 29, 5, false, ink);
    chip(x + 24, 10, 3, phase === start + 2);
    if (i === 1) box(x + 22, 12, 5, 1, copper);
  }
  for (let i = 0; i <= bays; i++) {
    const x = i * 36, active = phase === (small ? 4 + i * 3 : i * 2 + 1);
    box(x, -6, 12, 39, ink);
    box(x + 1, -5, 10, 36, plane);
    box(x, 4, 12, 1, copper);
    box(x, 16, 12, 1, teal);
    trace(copper, [x + 4, 0, x + 4, 7, x + 7, 10, x + 7, 25]);
    trace(teal, [x + 2, 7, x + 2, 21, x + 5, 24, x + 5, 30]);
    box(x + 2, -4, 8, 6, active ? pulse : teal);
    box(x + 3, -3, 6, 4, active ? copper : ink);
    box(x + 4, -2, 4, 2, active ? pulse : teal);
    via(x + 7, 25);
    smd(x + 4, 19);
    box(x + 4, 9, 6, 6, ink);
    box(x + 5, 10, 4, 4, active ? pulse : i === bays ? copper : teal);
    for (let pin = 2; pin < 11; pin += 3) box(x + pin, 28, 2, 3, copper);
  }
}

// Search the right half on the native grid. The reading panels and the
// sprout take precedence, particularly when the mobile card fills the grass.
function openingFor(meadow, ground, sky) {
  const w = meadow.width, h = meadow.height;
  const sx = innerWidth / w, sy = innerHeight / h;
  const obstacles = [...document.querySelectorAll(
    '.brand,.controls,#titlemark,.welcome>p,.arrival>*,.house,.message,.entrances,footer',
  )].map(el => el.getBoundingClientRect()).filter(r => r.width && r.height);
  const width = 36, height = 21;
  const minY = sky ? 2 : ground + 16;
  const maxY = (sky ? Math.floor(h * 0.34) : h - 3) - height;
  const targetY = Math.round(h * (sky ? 0.12 : 0.84) - height / 2);
  const targetX = Math.round(w * (sky ? 0.86 : 0.83) - width / 2);
  let best, score = Infinity;
  for (let x = w - width - 3; x >= (w - width) / 2; x -= 2) {
    for (let y = minY; y <= maxY; y += 2) {
      const cost = Math.abs(x - targetX) + Math.abs(y - targetY);
      if (cost >= score) continue;
      if (obstacles.some(r => x * sx < r.right + 4 && (x + width) * sx > r.left - 4 &&
          y * sy < r.bottom + 4 && (y + height) * sy > r.top - 4)) continue;
      best = { left: x, top: y, width, height };
      score = cost;
    }
  }
  return best;
}

// Each column is two scenery pixels wide. Offset the two banks of the tear
// independently so the exposed edge reads as missing scenery, not a window.
const skyEdge = [
  [12, 13], [10, 14], [10, 15], [8, 16], [9, 16], [7, 17], [6, 17], [6, 16], [4, 15],
  [5, 15], [5, 13], [3, 14], [3, 12], [4, 12], [4, 10], [2, 10], [5, 8], [6, 7],
];
const turfEdge = [
  [10, 11], [9, 13], [8, 13], [6, 15], [6, 16], [4, 16], [5, 17], [4, 17], [4, 16],
  [3, 17], [4, 17], [5, 16], [5, 15], [7, 16], [6, 14], [8, 13], [9, 11], [9, 10],
];

function breach(c, kit, sky, phase, night) {
  const { box } = kit;
  const edge = sky ? skyEdge : turfEdge;
  const aperture = [0.12, 0.62, 0.92, 1, 1, 1, 0.74, 0.24][phase];
  const light = sky ? (night ? '#a598cb' : '#fffdf1') : (night ? '#85b957' : '#d9ec84');
  const shade = sky ? (night ? '#31375b' : '#5186ae') : (night ? '#34475b' : '#59894b');
  const lip = sky ? (night ? '#504d7c' : '#a5daef') : (night ? '#614353' : '#976042');
  c.clearRect(0, 0, c.canvas.width, c.canvas.height);
  c.save();
  c.beginPath();
  edge.forEach(([a, b], i) => {
    const x = i * 6;
    const cut = 3 * Math.round((b - a - 1) * (1 - aperture) / 2);
    const top = a * 3 + cut, bottom = Math.max(top + 3, b * 3 - cut);
    if (i === 0 || i === edge.length - 1) {
      box(x, top, 6, 2, shade);
      box(x + (i ? 0 : 3), top + 2, 3, 2, ink);
      return;
    }
    box(x, top - 3, 6, 3, shade);
    box(x, top, 6, bottom - top, ink);
    box(x, top, 6, sky ? 2 : 4, lip);
    box(x, bottom, 6, 3, light);
    box(x, bottom + 3, 6, 2, shade);
    if (!sky) {
      if (i % 3 === 1) {
        box(x, bottom - 3, 3, 6, light);
        box(x + 3, bottom - 6, 2, 6, shade);
      }
      if (i % 4 === 2) {
        box(x, top - 6, 3, 4, shade);
        box(x + 3, top - 5, 3, 3, light);
      }
      if (i % 5 === 1) box(x, top + 2, 2, 3, night ? '#856757' : '#cc9153');
    }
    const depth = sky ? 4 : 7;
    if (bottom - top > depth + 2) c.rect(x, top + depth, 6, bottom - top - depth - 2);
  });
  c.clip();
  box(0, 0, c.canvas.width, c.canvas.height, sky ? '#123345' : mask);
  if (sky) ribbon(kit, phase);
  else roots(c, kit, phase);
  c.restore();
  // Short forks grow out of the sky, leaving the detached blocks between them.
  if (sky && phase >= 2 && phase <= 5) {
    const split = night ? '#232948' : '#39668a';
    kit.trace(split, [29, 25, 24, 20, 19, 20, 19, 15, 12, 8]);
    kit.trace(split, [19, 20, 9, 20, 6, 23]);
    kit.trace(split, [77, 36, 77, 42, 83, 48, 91, 48, 95, 52]);
    kit.trace(split, [83, 48, 83, 55, 87, 59]);
  }
  // A few detached blocks lift off and settle back as the seam closes.
  if (phase > 0 && phase < 7) {
    const lift = [0, 2, 5, 8, 9, 7, 3, 0][phase];
    for (const i of [3, 7, 13]) {
      const y = Math.max(2, edge[i][0] * 3 - lift - 3);
      box(i * 6 - phase, y, 6, 4, shade);
      box(i * 6 - phase, y - 2, 6, 3, light);
    }
  }
}

function ribbon({ chip, trace, via, smd }, phase) {
  // A staggered ribbon, with a pair of controllers set into the cloud line.
  for (let i = 0; i < 5; i++) {
    const y = 29 + i * 3, x = 43 + i * 2;
    trace(i % 2 ? copper : teal, [2, y, x, y, x + 10, y - 10, 106, y - 10], 0, 7);
  }
  for (const x of [22, 26, 30, 34]) {
    trace(solder, [x, 38, x, 44, x + 4, 48]);
    via(x, 44);
  }
  trace(teal, [45, 16, 45, 23, 48, 26, 56, 18, 80, 18]);
  trace(copper, [62, 44, 62, 38, 65, 35, 85, 35, 90, 30]);
  for (const x of [50, 54, 58]) via(x, 41, teal);
  for (const x of [83, 87, 91]) via(x, 16, copper);
  smd(17, 33, true);
  smd(39, 26, false, copper);
  smd(64, 33);
  smd(86, 26, true, copper);
  chip(32, 35, 4, phase === 2 || phase === 3);
  chip(74, 25, 4, phase === 4 || phase === 5);
}

function roots(c, { box, chip, trace, via, smd }, phase) {
  // The ground has a single buried die. Its copper branches mimic roots.
  box(38, 24, 28, 19, plane);
  for (const side of [1, -1]) {
    c.save();
    if (side < 0) {
      c.translate(c.canvas.width, 0);
      c.scale(-1, 1);
    }
    for (let i = -2; i <= 2; i++) {
      const y = 34 + 2 * i, x = 36 + 2 * Math.abs(i), d = Math.abs(i) * 3;
      trace(i % 2 ? teal : copper, [47, y, x, y, x - d, y + 3 * i, 5, y + 3 * i], 2, 7);
      via(21, y + 3 * i, i % 2 ? copper : teal);
    }
    smd(29, 27);
    smd(31, 40, false, copper);
    trace(teal, [48, 28, 43, 23, 36, 23, 32, 19]);
    via(42, 23);
    chip(25, 34, 2, phase === 5);
    c.restore();
  }
  for (let i = 0; i < 5; i++) {
    const x = 50 + i * 2;
    trace(i % 2 ? copper : teal, [x, 14, x, 48], 0, 3);
    box(x, 44, 1, 4, solder);
  }
  chip(54, 34, 6, phase === 3 || phase === 4);
}

export function mountCircuit(name, { tree, fence, ground }, night = false) {
  const meadow = document.querySelector('#meadow');
  const canvas = document.createElement('canvas');
  canvas.className = 'circuit';
  canvas.setAttribute('aria-hidden', 'true');
  const torn = name === 'skyBoard' || name === 'grassBoard';
  const sky = name === 'skyBoard';
  const trunk = name === 'tree';
  const { x, y, k, silhouette } = tree;
  const scale = trunk && k >= 18 ? 2 : 3;
  const area = torn ? openingFor(meadow, ground, sky) : trunk
    ? { left: x - 3, top: y - 12 - 3 * k, width: 2 * k + 3, height: 3 * k + 14 }
    : { left: fence.x - (fence.small ? 24 : 0), top: fence.y - 11, width: fence.small ? 28 : 40, height: 22 };
  if (!area) return null;
  const { left, top, width, height } = area;
  canvas.width = width * scale;
  canvas.height = height * scale;
  const sx = innerWidth / meadow.width, sy = innerHeight / meadow.height;
  Object.assign(canvas.style, {
    left: left * sx + 'px', top: top * sy + 'px', width: width * sx + 'px', height: height * sy + 'px',
  });
  meadow.after(canvas);
  const c = canvas.getContext('2d');
  const destroy = () => canvas.remove();
  if (torn) return {
    draw: phase => breach(c, parts(c, phase), sky, phase, night),
    destroy,
  };
  c.setTransform(scale, 0, 0, scale, -left * scale, -top * scale);
  if (trunk) {
    c.clip(silhouette);
    c.beginPath();
    for (let j = 0; j <= 12 + 3 * k; j += 5) {
      const dx = [0, -2, 1, -1, 0, 2][(j / 5) % 6];
      c.rect(x + dx, y - j - 4, k * 2, 5);
    }
    c.clip();
  }
  function draw(phase) {
    // One 80 ms glimpse of the untouched landscape, then resume the signal.
    canvas.hidden = phase === 4;
    c.save();
    c.translate(trunk ? x : fence.x, trunk ? y - 12 - k : fence.y);
    c.scale(1 / scale, 1 / scale);
    const kit = parts(c, phase);
    if (trunk) canopy(kit, scale, k, phase);
    else rails(c, kit, fence.small, phase);
    c.restore();
    if (!trunk) {
      c.globalCompositeOperation = 'destination-out';
      c.fill(silhouette);
      c.globalCompositeOperation = 'source-over';
    }
  }
  return { draw, destroy };
}
