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

// Board artwork uses three trace pixels per landscape pixel. Keep the
// horizontal traces at their native pitch even when a narrow sky crops them.
const skyBoard = {
  width: 22, height: 46,
  blocks: [
    [10, 1, 6, 5], [7, 4, 7, 6], [13, 6, 6, 8], [6, 9, 10, 9],
    [3, 12, 6, 4], [9, 15, 8, 14], [16, 17, 5, 5], [4, 19, 11, 10],
    [1, 22, 4, 4], [14, 24, 5, 10], [18, 28, 3, 3], [6, 27, 8, 11],
    [3, 32, 6, 4], [12, 31, 5, 10], [8, 37, 5, 8], [15, 37, 4, 2],
  ],
  edges: [[3, 13], [21, 20], [1, 24], [19, 32], [8, 42]],
};
const grassBoard = {
  width: 64, height: 18,
  blocks: [
    [1, 9, 10, 3], [6, 7, 12, 6], [12, 5, 6, 4], [16, 8, 12, 7],
    [21, 12, 4, 5], [23, 6, 15, 8], [28, 2, 7, 13], [32, 4, 13, 8],
    [37, 11, 5, 3], [42, 6, 12, 5], [47, 3, 6, 4], [51, 7, 9, 6],
    [56, 6, 7, 3], [54, 12, 3, 3],
  ],
  edges: [[1, 10], [12, 6], [25, 15], [35, 3], [57, 14], [63, 7]],
};

function openingFor(meadow, ground, cloud, board) {
  const w = meadow.width, h = meadow.height;
  const sx = innerWidth / w, sy = innerHeight / h;
  const obstacles = [...document.querySelectorAll(
    '.brand,.controls,#titlemark,.welcome>p,.arrival>*,.house,.message,.entrances,footer',
  )].map(el => el.getBoundingClientRect()).filter(r => r.width && r.height);
  const sky = board === skyBoard;
  const minY = sky ? 2 : ground + 16;
  const bottom = sky ? Math.floor(h * 0.35) : h - 3;
  // Aim through one lobe of the actual right cloud, including in the cabin.
  const targetX = sky ? cloud.x - 5 : w * 0.83;
  const targetY = sky ? cloud.y - 4 : h * 0.84;
  let best, score = Infinity;
  for (const size of sky ? [1, 0.8, 0.6, 0.48, 0.36] : [1, 0.75, 0.6]) {
    const width = Math.round(board.width * size), height = Math.round(board.height * size);
    const crop = sky ? board.height - height : board.width - width;
    if (crop >= score) break;
    for (let x = w - width - 3; x >= (w - width) / 2; x -= 2) {
      for (let y = minY; y <= bottom - height; y += 2) {
        const distance = Math.abs(x + width / 2 - targetX) + Math.abs(y + height / 2 - targetY);
        const missesCloud = sky && (y > cloud.y || y + height < cloud.y - 2 ||
          x > cloud.x + 19 || x + width < cloud.x - 19);
        const cost = crop + distance + (missesCloud ? board.height : 0);
        if (cost >= score) continue;
        if (obstacles.some(r => x * sx < r.right + 4 && (x + width) * sx > r.left - 4 &&
            y * sy < r.bottom + 4 && (y + height) * sy > r.top - 4)) continue;
        best = { left: x, top: y, width, height };
        score = cost;
      }
    }
  }
  return best;
}

function patch(c, kit, board, phase, night, wiring) {
  const sky = board === skyBoard;
  const slip = [0, 1, 0, -1, 0, 0, 1, 0][phase];
  c.clearRect(0, 0, c.canvas.width, c.canvas.height);
  c.save();
  // Scale the stepped outline on small screens, cropping only the wiring.
  const w = c.canvas.width / 3, h = c.canvas.height / 3;
  const px = x => Math.round(x * w / board.width) * 3;
  const py = y => Math.round(y * h / board.height) * 3;
  c.beginPath();
  for (const [x, y, width, height] of board.blocks) {
    c.rect(px(x), py(y), px(x + width) - px(x), py(y + height) - py(y));
  }
  if (slip) {
    for (const [x, y] of board.edges) c.rect(px(x) + (slip - 1) * 3, py(y), 6, 3);
  }
  c.clip();
  c.translate(-3 * Math.floor((board.width - w) / 2), -3 * Math.floor((board.height - h) / 2));
  kit.box(0, 0, board.width * 3, board.height * 3, sky ? (night ? '#102237' : '#123345') : mask);
  if (sky) wiring(kit, phase);
  else roots(c, kit, phase);
  c.restore();
}

// Lay out a rectangular PCB once per appearance. Its buses and components
// continue through the mask, so a cut edge can cross a chip or an entire bus.
function skyWiring() {
  const w = skyBoard.width * 3, h = skyBoard.height * 3;
  const rand = n => Math.floor(Math.random() * n);
  const traces = [], chips = [], pads = [];
  const metals = [teal, copper, plane, '#389d98', '#c68948', '#287875'];
  // Route groups of parallel tracks between independent left and right
  // endpoints. Stagger the turns to keep the tracks separated.
  for (let y = -5; y < h + 5;) {
    const count = 2 + rand(4), pitch = 2 + rand(2);
    const bend = rand(w - 9), rise = rand(9) - 4;
    const metal = metals[rand(metals.length)];
    const live = rand(count);
    for (let i = 0; i < count; i++) {
      const x = bend - i * Math.sign(rise);
      const path = [-8, y, x, y, x + Math.abs(rise), y + rise, w + 8, y + rise];
      const color = rand(3) ? metal : metals[rand(metals.length)];
      traces.push({ color, path, live: i === live, start: -rand(10) });
      y += pitch;
    }
    y += rand(2);
  }
  // Keep a short live track in view even in the smallest crop. Leave room
  // for its signal to run beside a package instead of across its face.
  const tapX = w / 2 - 5 + rand(4), tapY = h / 2 - 8 + rand(16);
  for (let y = rand(12); y < h + 8; y += 15 + rand(13)) {
    const pins = 2 + rand(5), clearance = pins + 4;
    let x = 7 + rand(w - 14);
    if (Math.abs(y - tapY) < clearance && x > tapX - clearance && x < tapX + 7 + clearance) {
      x = x < tapX + 4 ? tapX - clearance : tapX + 7 + clearance;
    }
    chips.push({ x, y, pins, lit: rand(8) });
  }
  for (let y = rand(4); y < h; y += 5 + rand(4)) {
    for (let x = rand(19); x < w; x += 15 + rand(14)) {
      pads.push({ x, y, kind: rand(4) });
    }
  }
  return ({ trace, smd, via, chip, box }, phase) => {
    for (const { color, path, live, start } of traces) {
      if (live) trace(color, path, start, start + 16);
      else trace(color, path);
    }
    for (const { x, y, kind } of pads) {
      if (kind < 2) {
        box(x - 2, y - 2, 5, 5, ink);
        via(x, y, kind ? copper : teal);
        if (kind) via(x + 4, y);
        else {
          trace(plane, [x, y + 2, x, y + 5, x + 3, y + 8]);
          via(x + 3, y + 8, solder);
        }
      } else {
        smd(x, y, kind === 3);
      }
    }
    trace(copper, [tapX, tapY, tapX + 7, tapY], 0, 7);
    for (const { x, y, pins, lit } of chips) chip(x, y, pins, phase === lit);
  };
}

function roots(c, { box, chip, trace, via, smd }, phase) {
  box(82, 17, 28, 19, plane);
  for (const side of [1, -1]) {
    c.save();
    if (side < 0) {
      c.translate(grassBoard.width * 3, 0);
      c.scale(-1, 1);
    }
    for (let i = -2; i <= 2; i++) {
      const y = 27 + 2 * i, x = 81 + 2 * Math.abs(i), d = Math.abs(i) * 3;
      const y2 = y + 3 * i, y3 = y2 + side * 6;
      trace(i % 2 ? teal : copper, [89, y, x, y, x - d, y2, 56, y2, 50, y3, 2, y3], 1, 7);
      via(63, y2, i % 2 ? copper : teal);
    }
    smd(71, 19);
    smd(73, 34, false, copper);
    trace(teal, [90, 21, 85, 16, 78, 16, 74, 12]);
    via(84, 16);
    chip(68, 27, 2, phase === 3);
    chip(39, 27 + side * 6, 3, phase === 5);
    for (const x of [16, 20, 24]) via(x, 26 + side * 6);
    c.restore();
  }
  for (let i = 0; i < 5; i++) {
    const x = 92 + i * 2;
    trace(i % 2 ? copper : teal, [x, 7, x, 43], 0, 3);
    box(x, 37, 1, 4, solder);
  }
  trace(solder, [77, 26, 84, 26], 0, 7);
  chip(96, 27, 6, phase === 3 || phase === 4);
}

export function mountCircuit(name, { tree, fence, ground, rightCloud }, night = false) {
  const meadow = document.querySelector('#meadow');
  const canvas = document.createElement('canvas');
  canvas.className = 'circuit';
  canvas.setAttribute('aria-hidden', 'true');
  const board = name === 'skyBoard' ? skyBoard : name === 'grassBoard' ? grassBoard : null;
  const trunk = name === 'tree';
  const { x, y, k, silhouette } = tree;
  const scale = trunk && k >= 18 ? 2 : 3;
  const area = board ? openingFor(meadow, ground, rightCloud, board) : trunk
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
  // Sample once per appearance. Keep the first and last frames visible
  // and leave two lit frames between the two 80 ms interruptions.
  const twice = Math.random() < 0.5;
  const wiring = board === skyBoard ? skyWiring() : null;
  if (!board) c.setTransform(scale, 0, 0, scale, -left * scale, -top * scale);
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
    canvas.hidden = twice ? phase === 2 || phase === 5 : phase === 4;
    const kit = parts(c, phase);
    if (board) return patch(c, kit, board, phase, night, wiring);
    c.save();
    c.translate(trunk ? x : fence.x, trunk ? y - 12 - k : fence.y);
    c.scale(1 / scale, 1 / scale);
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
