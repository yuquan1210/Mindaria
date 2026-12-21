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

// The rail and posts are one continuous cutout. On phones the last
// complete post has a short return above it, clear of the welcome card.
function clipFence(c, small) {
  const left = small ? 36 : 0, bays = small ? 1 : 3;
  c.beginPath();
  c.rect(left, 33, bays * 36 + 12, 21);
  for (let i = 0; i <= bays; i++) c.rect(left + i * 36, 27, 12, 39);
  if (small) {
    c.rect(6, 3, 75, 9);
    c.rect(72, 9, 9, 27);
    for (let i = 0; i < 3; i++) c.rect(i * 24, 0, 15, 15);
  }
  c.clip();
}

// All outlines use landscape pixels. The board underneath keeps its fine
// pixel pitch when the available space changes.
const skyBoard = {
  width: 10, height: 34,
  blocks: [
    [4, 1, 4, 6], [2, 3, 5, 10], [6, 6, 3, 8], [1, 10, 4, 8],
    [3, 12, 5, 17], [1, 16, 8, 4], [2, 18, 4, 10], [7, 22, 2, 4],
    [1, 25, 4, 5], [3, 29, 4, 4],
  ],
  edges: [[2, 6], [9, 11], [1, 18], [8, 27], [3, 31]],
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

function clipPatch(c, board, phase) {
  const slip = [0, 0, 0, -1, 0, 0, 1, 0][phase];
  // Scale the stepped outline on small screens, cropping only the wiring.
  const w = c.canvas.width / 3, h = c.canvas.height / 3;
  // Reveal the existing wiring on whole landscape rows or columns. Both
  // sides of the grass reach their ends together despite unequal distances.
  if (phase < 3) {
    const progress = [0.12, 0.42, 0.74][phase];
    c.beginPath();
    if (board === skyBoard) {
      c.rect(0, 0, w * 3, Math.round(h * progress) * 3);
    } else {
      const origin = Math.round(w * 2 / 3);
      const left = Math.round(origin * (1 - progress));
      const right = origin + Math.round((w - origin) * progress);
      c.rect(left * 3, 0, (right - left) * 3, h * 3);
    }
    c.clip();
  }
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
}

// Lay out a rectangular PCB once per appearance. Its buses and components
// continue through the mask, so a cut edge can cross a chip or an entire bus.
function makeWiring(w, h, centerX, centerY) {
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
  const tapX = centerX - 4 + (w < 24 ? 0 : rand(3) - 1);
  const tapY = centerY - 3 + rand(7);
  // Populate wide boards across their full span, staggering the packages
  // independently in each column before the landscape clips the artwork.
  const columns = Math.max(1, Math.round(w / 55));
  const span = Math.floor(w / columns);
  for (let col = 0; col < columns; col++) {
    for (let y = rand(15); y < h + 8; y += 15 + rand(13)) {
      const pins = 2 + rand(5), clearance = pins + 4;
      let x = col * span + (span <= 14 ? Math.floor(span / 2) : 7 + rand(span - 14));
      if (Math.abs(y - tapY) < clearance && x > tapX - clearance && x < tapX + 7 + clearance) {
        x = x < tapX + 4 ? tapX - clearance : tapX + 7 + clearance;
      }
      chips.push({ x, y, pins, lit: rand(8) });
    }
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
  // A single optional 80 ms glimpse of the original scene after opening.
  const blink = Math.random() < 0.5;
  const base = board === skyBoard ? (night ? '#102237' : '#123345') : mask;
  const landscape = () => c.setTransform(scale, 0, 0, scale, -left * scale, -top * scale);
  // Anchor a live trace on the visible crown, rail or centre of the patch.
  let cx = Math.floor(canvas.width / 2), cy = Math.floor(canvas.height / 2);
  if (trunk) {
    cx = Math.round((3 + k * 0.5) * scale);
    cy = 2 * k * scale;
    landscape();
    c.clip(silhouette);
    c.beginPath();
    for (let j = 0; j <= 12 + 3 * k; j += 5) {
      const dx = [0, -2, 1, -1, 0, 2][(j / 5) % 6];
      c.rect(x + dx, y - j - 4, k * 2, 5);
    }
    c.clip();
    c.resetTransform();
  } else if (!board) {
    clipFence(c, fence.small);
    cx = fence.small ? 54 : 60;
    cy = 43;
  }
  const wiring = makeWiring(canvas.width, canvas.height, cx, cy);
  function draw(phase) {
    canvas.hidden = blink && phase === 5;
    const kit = parts(c, phase);
    c.save();
    if (board) {
      c.clearRect(0, 0, canvas.width, canvas.height);
      clipPatch(c, board, phase);
    }
    kit.box(0, 0, canvas.width, canvas.height, base);
    wiring(kit, phase);
    if (!trunk && !board) {
      // The foreground tree still occludes the fence.
      landscape();
      c.globalCompositeOperation = 'destination-out';
      c.fill(silhouette);
    }
    c.restore();
  }
  return { draw, destroy };
}
