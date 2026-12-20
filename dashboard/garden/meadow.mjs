import { displace, shifts } from './weather.mjs';
// Draw the landscape outside the existing 4:3 room on a low-resolution grid.
export function paint(canvas, night, effect = '', phase = 0, starIndex = 0) {
  const unit = innerWidth < 650 ? 3 : 4;
  const w = (canvas.width = Math.ceil(innerWidth / unit));
  const h = (canvas.height = Math.ceil(innerHeight / unit));
  const c = canvas.getContext('2d', { willReadFrequently: true });
  const wind = { grass: [], crowns: [], lights: [] };
  const anchors = { star: [], flower: [], bird: [], peak: [], wind };
  const opening = document.body.classList.contains('opening');
  const compact = w < 210;
  const narrow = innerWidth < 900;
  const house = !opening && narrow && document.querySelector('.house')?.getClientRects()[0];
  const roomTop = house ? Math.round((house.top + scrollY) / unit) : 0;
  const highSky = opening && innerWidth < 1320;
  const pin = (name, x, y) =>
    anchors[name].push({ x: ((x + 0.5) * innerWidth) / w, y: ((y + 0.5) * innerHeight) / h });
  let seed = 47;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let silhouette;
  const rect = (x, y, a, b, col) => {
    c.fillStyle = col;
    silhouette?.rect(Math.round(x), Math.round(y), Math.round(a), Math.round(b));
    c.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b));
  };
  const color = (a, b) => (night ? b : a);
  const sky = c.createLinearGradient(0, 0, 0, h * 0.65);
  sky.addColorStop(0, color('#70bef3', '#16224b'));
  sky.addColorStop(0.78, color('#cdedf9', '#554a80'));
  sky.addColorStop(1, color('#fff2cc', '#b5778d'));
  rect(0, 0, w, h, sky);
  // Keep both stars fixed relative to the clouds at every viewport size.
  const lx = Math.round(w * (narrow ? 0.085 : 0.094)),
    ly = Math.round(h * (narrow ? 0.157 : 0.265));
  const mx = Math.round(w * (narrow ? (opening ? 0.49 : 0.56) : 0.235));
  const middleY = Math.round(h * (narrow ? (opening ? 0.072 : 0.09) : 0.105));
  // Reserve a short free fall above the cloud even on tablets with a low roof.
  const my = night && roomTop ? Math.max(11, Math.min(middleY, roomTop - 15)) : middleY;
  const cx = Math.round(w * (narrow ? 0.83 : 0.855));
  // Leave space above the wordmark for the displaced edge on short tablets.
  const cloudY = night && narrow && w > h ? 0.14 : narrow ? 0.157 : 0.213;
  const cy = roomTop ? roomTop - 1 : Math.round(h * cloudY);
  anchors.rightCloud = { x: cx, y: cy };
  // The right star aims at the top of one of the lobes drawn below.
  const [rightX, rim] = roomTop
    ? [mx + 7, my - 3]
    : narrow
      ? [cx - 24, cy - 4]
      : highSky
        ? [cx + 21, cy - 3]
        : [cx + 12, cy - 6];
  const fallSpan = Math.round(h * (highSky ? 0.145 : 0.275));
  const gap = roomTop ? Math.round((roomTop - rim) * 0.3) : Math.round(fallSpan * 0.27);
  // Leave the middle cloud's thin wisp undisturbed on short phones.
  const minY = narrow && opening && rightX < mx + 23 ? my + 6 : 2;
  const targets = [
    roomTop ? [mx - 4, my + 4] : [highSky ? Math.max(6, lx - 6) : lx + 12, ly + 6],
    [rightX, Math.max(minY, rim - gap - 1), rim],
  ];
  function star(x, y, bright) {
    pin('star', x, y);
    rect(x, y, 1, 1, '#fff1b6');
    if (bright) {
      rect(x - 1, y, 3, 1, '#ffedb477');
      rect(x, y - 1, 1, 3, '#ffedb477');
    }
  }
  if (night) {
    for (let j = 0; j < w * 0.62; j++) {
      const x = Math.round(rand() * w),
        y = Math.round(rand() * h * 0.5);
      // Thin the sky without shifting the cloud, tree and flower samples.
      if (j % 2 === 1) continue;
      if (targets.some(([u, v]) => Math.abs(x - u) <= 6 && Math.abs(y - v) <= 10)) continue;
      star(x, y, j % 9 === 0);
      if (j % 7 === 0 && y < h * 0.36) wind.lights.push([x, y]);
    }
  }
  const oval = (x, y, rx, ry, col) => {
    for (let j = -ry; j <= ry; j++) {
      const a = Math.floor(rx * Math.sqrt(1 - (j * j) / (ry * ry)));
      rect(x - a, y + j, 2 * a + 1, 1, col);
    }
  };
  // Three different profiles: cumulus, wind-swept bank, and two small drifting wisps.
  const lit = color('#fffdf1', '#796c9d'),
    shade = color('#d8edf5', '#504d7c');
  function bank(x, y, lobes, plinth, streaks) {
    c.save();
    c.translate(Math.round(x), Math.round(y));
    for (const [dx, dy, rx, ry] of lobes) oval(dx, dy, rx, ry, shade);
    rect(plinth[0], 0, plinth[1], 3, shade);
    for (const [dx, dy, rx, ry] of lobes) oval(dx, dy - 2, rx, ry - 1, lit);
    rect(plinth[0] - 1, 0, plinth[1] + 2, 1, lit);
    for (const [dx, dy, width] of streaks) rect(dx, dy, width, 1, dy > 1 ? shade : lit);
    c.restore();
  }
  bank(
    lx,
    ly,
    [
      [-11, -2, 6, 5],
      [-5, -5, 8, 8],
      [0, -10, 7, 7],
      [5, -5, 6, 6],
      [10, -2, 7, 5],
      [16, 0, 5, 3],
    ],
    [-17, 38],
    [
      [-20, 1, 7],
      [15, 4, 5],
      [-4, 5, 9],
    ],
  );
  bank(
    mx,
    my,
    [
      [-4, 0, 4, 3],
      [1, -2, 5, 4],
      [6, 0, 4, 3],
    ],
    [-8, 18],
    [
      [10, 0, 6],
      [14, 3, 7],
    ],
  );
  bank(
    cx,
    cy,
    [
      [-21, 0, 6, 2],
      [-13, -1, 8, 4],
      [-6, -4, 7, 6],
      [2, -3, 8, 5],
      [12, -1, 9, 4],
      [21, 0, 5, 2],
    ],
    [-26, 52],
    [
      [-34, 0, 13],
      [-27, -4, 14],
      [8, -5, 6],
      [18, -4, 11],
      [25, 0, 11],
      [-16, 4, 29],
      [4, 6, 14],
    ],
  );
  if (night) for (const [x, y] of targets) star(x, y, true);
  if (night && !effect) {
    // Keep twinkles on exposed stars only.
    const skyPixels = c.getImageData(0, 0, w, h).data;
    wind.lights = wind.lights.filter(([x, y]) => skyPixels[(y * w + x) * 4] === 255);
  }
  if (effect === 'cloud') {
    // Slide the original cloud rows over the same sky, without edge tints.
    const shift = [-3, 3, 0, 2][phase % 4];
    for (const [dy, width, offset, depth] of [
      [-9, 29, 7, 2],
      [-6, 53, -11 + shift, 3],
      [-2, 60, 10, 3],
      [2, 54, -7 - shift, 2],
    ]) {
      const left = Math.max(0, cx - Math.ceil(width / 2));
      const size = Math.min(width, w - left);
      const strip = c.getImageData(left, cy + dy, size, depth);
      rect(left, cy + dy, size, depth, sky);
      c.putImageData(strip, left + offset, cy + dy);
    }
  }
  // On phones the sky above the roof and the gap below the floor are
  // the only unobstructed strips. Keep the landscape behind all controls.
  const birds = [];
  const flock = roomTop
    ? [
        [0.21, roomTop - 6],
        [0.28, roomTop - 5],
        [0.8, roomTop - 4],
      ]
    : highSky
      ? [
          [0.33, h * 0.137],
          [0.38, h * 0.16],
          [0.435, h * 0.125],
        ]
      : [
          [0.08, h * 0.34],
          [0.12, h * 0.317],
          [0.88, h * 0.29],
        ];
  if (!night)
    for (const [fraction, height] of flock) {
      const x = Math.round(fraction * w),
        y = Math.round(height);
      birds.push([x, y]);
      pin('bird', x + 2, y);
      rect(x, y, 2, 1, '#568396');
      rect(x + 2, y + 1, 1, 1, '#568396');
      rect(x + 3, y, 2, 1, '#568396');
    }
  const ground = house
    ? Math.min(Math.floor(h * 0.76), Math.round((house.bottom + scrollY + 37) / unit))
    : Math.floor(h * 0.6);
  anchors.ground = ground;
  const layers = night ? ['#6e6086', '#514e78', '#3a4669'] : ['#aad4cd', '#88c4b2', '#63a797'];
  layers.forEach((col, i) => {
    for (let x = 0; x < w; x++) {
      const y =
        (house ? ground - h * 0.6 : 0) +
        h * (0.44 + i * 0.055) +
        Math.sin(x / 17 + i * 3) * 5 +
        Math.sin(x / 8 + i) * 2;
      if (i === 0 && x % 5 === 0) pin('peak', x, y);
      rect(x, y, 1, h, col);
    }
  });
  const trees = [];
  for (let i = 0; i < w; i += 4) {
    const y = ground - 5 - rand() * 6;
    trees.push([i, Math.round(y)]);
    const col = color(i % 3 ? '#609979' : '#6da982', i % 3 ? '#253863' : '#31416b');
    for (let j = 0; j < 5; j++) rect(i - j, y + j * 2, j * 2 + 1, 11, col);
  }
  if (Object.hasOwn(shifts, effect))
    displace(c, effect, phase, {
      target: targets[starIndex],
      fallSpan,
      sky,
      birds,
      trees,
      highSky,
      roomTop,
      opening,
    });
  const rightRadius = Math.min(26, Math.floor(w * 0.073));
  const grass = color('#acd373', '#436570');
  rect(0, ground, w, h, grass);
  for (let j = 0; j < 95; j++) {
    rect(rand() * w, ground + rand() * h * 0.42, rand() * 23 + 3, rand() * 3 + 1, color('#c1df79', '#527076'));
  }
  for (let x = 0; x < w; x++) {
    const y = ground + 10 + Math.sin(x * 0.06) * 4;
    if (x % 3 === 0) rect(x, y, 2, 1, color('#92bd61', '#355969'));
  }
  // Fence rails, with a gap around the doorway.
  for (let x = 0; x < w; x += 12) {
    if (Math.abs(x - w / 2) < w * 0.23) continue;
    const y = ground + 3;
    for (const j of [0, 4]) {
      rect(x, y + j, 12, 3, color('#966943', '#45374d'));
      rect(x, y + j, 12, 1, color('#ffda96', '#a58277'));
    }
    rect(x, y - 3, 4, 13, color('#845738', '#403851'));
    rect(x + 1, y - 3, 2, 11, color('#e5ac72', '#997773'));
    rect(x, y - 3, 4, 1, color('#ffe0a7', '#d19c82'));
  }
  function tree(x, y, k) {
    const dir = x < w / 2 ? 1 : -1;
    if (roomTop && compact) {
      // The phone's message hides the base of the tree. A leaf can still
      // fall from the forest visible to the right of the label.
      wind.crowns.push([Math.round(w * 0.59), ground - 8, 7, dir]);
    } else wind.crowns.push([Math.round(x + dir * k * 0.78), Math.round(y - 10 - k), k + 12, dir]);
    oval(x, y + 1, k + 3, 3, color('#80b05e', '#284859'));
    // Reuse the actual painted pixels for the PCB cutout and fence occlusion.
    if (dir === 1) silhouette = new Path2D();
    const leaves = night
      ? ['#162e4a', '#20475e', '#346068', '#527772']
      : ['#357560', '#509454', '#80b94c', '#b5d65b'];
    rect(x - 4, y - 29, 9, 30, color('#6c473a', '#342b40'));
    rect(x - 2, y - 25, 4, 25, color('#aa6845', '#614353'));
    rect(x - 6, y - 1, 13, 2, color('#704636', '#30263c'));
    for (const [dx, dy, r] of [
      [0, 0, 1],
      [-0.55, 0.16, 0.68],
      [0.52, 0.24, 0.66],
      [0.03, -0.58, 0.79],
    ]) {
      const a = x + dx * k,
        b = y - 12 - k + dy * k,
        n = Math.round(k * r);
      oval(a, b, n, n, leaves[0]);
      oval(a - 1, b - 2, n - 1, n - 1, leaves[1]);
      oval(a - 2, b - n * 0.32, n - 3, Math.floor(n * 0.58), leaves[2]);
      for (let j = 0; j < 15; j++)
        rect(a + (rand() - 0.5) * n * 1.3, b - rand() * n * 0.65, 3, 2, leaves[(j % 2) + 2]);
    }
    if (silhouette) {
      anchors.tree = { x, y, k, silhouette };
      silhouette = null;
    }
  }
  const radius = compact ? 13 : Math.min(22, Math.floor(w * 0.065));
  const tx = compact ? 4 : Math.round(w * 0.04),
    ty = ground + (compact ? 8 : 24);
  // Use the last fully visible post on phones, or the first one clear of the crown.
  const small = compact || !!roomTop;
  const post = small
    ? Math.floor((w - 4) / 12)
    : Math.max(Math.floor(w * 0.12 / 12), Math.ceil((tx + radius - 2) / 12));
  anchors.fence = { x: post * 12, y: ground + 3, small };
  tree(tx, ty, radius);
  if (!compact) tree(w * 0.968, ground + 18, rightRadius);
  for (let i = 0; i < (w * h) / 165; i++) {
    const x = rand() * w,
      y = ground + 13 + rand() * (h - ground - 12);
    rect(x, y, 3, 1, color('#78ad59', '#335461'));
    rect(x + 1, y - 1, 1, 1, color('#85b957', '#385b63'));
    if (i % 7 === 1 && i % 4 !== 0 && y < h - 1) wind.grass.push([Math.round(x) + 1, Math.round(y)]);
    if (i % 8 === 0) {
      rect(x + 1, y - 3, 1, 3, color('#508e52', '#244d56'));
      pin('flower', Math.round(x) + 1, Math.round(y) - 3);
      const petal = night ? '#c7a6c2' : ['#fffbe0', '#ffc04f', '#ff9180'][i % 3];
      rect(x, y - 3, 3, 1, petal);
      rect(x + 1, y - 4, 1, 3, petal);
      rect(x + 1, y - 3, 1, 1, '#ffe974');
    }
  }
  return anchors;
}
