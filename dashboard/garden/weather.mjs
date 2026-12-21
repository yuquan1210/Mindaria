// Foreground of the meadow only. All coordinates are native landscape pixels.
export function breeze(canvas) {
  const c = canvas.getContext('2d');
  let wind,
    night,
    clock = 0,
    timer;

  function draw() {
    const w = canvas.width,
      h = canvas.height;
    c.clearRect(0, 0, w, h);
    const t = clock / 10;
    const dot = (x, y, width, color) => {
      c.fillStyle = color;
      c.fillRect(Math.round(x), Math.round(y), width, 1);
    };
    // One gentle pass, then hold the grass still until the next breeze.
    const breezeTime = t % 22;
    for (const [x, y] of wind.grass) {
      const delay = (x / w) * 3.6 + ((h - y) / h) * 1.9;
      const phase = breezeTime - delay;
      const bend = phase > 0 && phase < 5 ? Math.round(Math.sin((Math.PI * phase) / 5)) : 0;
      const stem = night ? '#294f59' : '#639b49',
        edge = night ? '#699484' : '#e4eb82';
      dot(x, y - 1, 1, stem);
      dot(x + Math.round(bend / 2), y - 2, 1, stem);
      dot(x + bend, y - 3, 1, edge);
      dot(x - 1, y - 1, 1, stem);
      dot(x - 2 + Math.round(bend / 2), y - 2, 1, stem);
      dot(x + 1, y - 1, 1, stem);
      dot(x + 2 + bend, y - 2, 1, edge);
    }
    // Let the leaf rock around its stem, then settle directly below it.
    // One leaf at a time, alternating trees on wide screens.
    const local = t - 10;
    if (local >= 0 && wind.crowns.length) {
      const cycle = Math.floor(local / 21);
      const [x, y, reach, dir] = wind.crowns[cycle % wind.crowns.length];
      const green = cycle % 2 === 1;
      const u = (local % 21) / (green ? 3.6 : 3.1);
      if (u <= 1.55) {
        const p = Math.min(1, u),
          swing = p * 8 + cycle * 1.5;
        const sway = Math.sin(swing) * 2.3 * Math.sin(Math.PI * p);
        const lx = x + dir * sway;
        const ly = y + Math.round(p * reach);
        const face = Math.cos(swing * 1.6),
          sign = face > 0 ? 1 : -1;
        const body = night ? '#79ba91' : green ? '#91bc3b' : '#f2b542';
        const shade = night ? '#254f60' : green ? '#357145' : '#98522b';
        c.globalAlpha = Math.min(1, (1.55 - u) * 4);
        if (p > 0.78) dot(lx - 2, y + reach + 1, 4, night ? '#315461' : '#8ab25c');
        dot(lx - 2, ly, 4, shade);
        if (p === 1) dot(lx - 1, ly, 2, body);
        else if (Math.abs(face) > 0.32) {
          dot(lx - 1, ly - 1, 3, body);
          dot(lx, ly, 1, body);
          dot(lx + sign * 2, ly - 1, 1, shade);
          dot(lx + sign, ly - 2, 1, night ? '#bbf2ac' : '#fff497');
          dot(lx - 2 * sign, ly + 1, 1, shade);
        }
        c.globalAlpha = 1;
      }
    }
    if (night && document.body.dataset.echo !== 'drop')
      for (const [i, [x, y]] of wind.lights.entries()) {
        const strength = Math.sin(t * 1.9 + i * 7.3);
        if (strength < 0.55) continue;
        c.globalAlpha = (strength - 0.55) * 1.5;
        dot(x - 1, y, 3, '#fff7b5');
        dot(x, y - 1, 1, '#fff7b5');
        dot(x, y + 1, 1, '#fff7b5');
        c.globalAlpha = 1;
      }
  }
  function active(on) {
    clearInterval(timer);
    if (on && wind) {
      draw();
      timer = setInterval(() => {
        clock++;
        draw();
      }, 100);
    } else c.clearRect(0, 0, canvas.width, canvas.height);
  }
  function update(source, points, dark) {
    if (canvas.width !== source.width) canvas.width = source.width;
    if (canvas.height !== source.height) canvas.height = source.height;
    wind = points;
    night = dark;
  }
  return { active, update };
}

// Displace only pixels already on the meadow, including the edge of the
// surrounding clouds or ridge. Never mix colors or sample the room renderer.
export const shifts = {
  drop: ['失重的星星', '左边的星带着云边下坠，右边的星碰到云顶才拖走几格像素。'],
  skip: ['飞鸟跳帧', '一只鸟突然横移，身后的天空卡在了前几帧。'],
  pine: ['不安分的松树', '林子里的一棵松树突然横挪了一小段。'],
};
export const shiftFrames = 24;

export function displace(c, name, phase, { target, fallSpan, sky, birds, trees, highSky, roomTop, opening }) {
  if (phase < 2 || phase >= 22) return;
  const { width: w, height: h } = c.canvas;
  // Short holds, a skipped frame and a partial rollback instead of smooth travel.
  const progress = [0, 0, 1, 2, 2, 4, 4, 7, 9, 9, 8, 12, 14, 14, 16, 16, 16, 15, 16, 16, 7, 2][phase];
  const jitter = [1, -1, 2, 0, -2, 1][Math.floor(phase / 2) % 6];
  if (name === 'drop') {
    const [x, y, rim] = target;
    const span = roomTop ? roomTop - y - 3 : fallSpan;
    const distance = Math.round((span * 0.5 * progress) / 16);
    if (!distance) return;
    c.fillStyle = sky;
    if (rim !== undefined) {
      // The lower tip of the moving star must touch the rim before
      // any cloud pixels are lifted. Each frame starts from the intact sky.
      const star = c.getImageData(x - 1, y - 1, 3, 3);
      c.fillRect(x - 1, y - 1, 3, 3);
      const head = y + distance;
      const pull = head + 1 - rim;
      if (pull > 0) {
        const edge = c.getImageData(x - 2, rim, 5, 3);
        c.fillRect(x - 2, rim, 5, 3);
        c.putImageData(edge, x - 2, rim + pull);
      }
      if (distance > 3) c.putImageData(star, x - 1, head - 3, 0, 1, 3, 1);
      c.putImageData(star, x - 1, head - 1);
      return;
    }
    // Lift separate flecks from the lower edge. Leave intact columns of
    // cloud between the cuts and let each fragment fall at its own pace.
    const star = c.getImageData(x - 1, y - 1, 3, 3);
    const edge = y - (roomTop ? 4 : 6);
    const pieces = roomTop
      ? [
          [-2, 0, 1, 2, 0.65],
          [0, -1, 1, 3, 1],
          [2, 1, 1, 2, 0.8],
        ]
      : [
          [-3, 0, 2, 3, 0.62],
          [0, -1, 1, 2, 0.82],
          [2, 1, 2, 2, 1],
        ];
    c.fillRect(x - 1, y - 1, 3, 3);
    for (const [dx, dy, width, height, rate] of pieces) {
      const u = x + dx,
        v = edge + dy;
      const piece = c.getImageData(u, v, width, height);
      c.fillRect(u, v, width, height);
      c.putImageData(piece, u, v + Math.round(distance * rate));
    }
    if (distance > 3) c.putImageData(star, x - 1, y + distance - 3, 0, 1, 3, 1);
    c.putImageData(star, x - 1, y + distance - 1);
    return;
  }
  const frame = c.getImageData(0, 0, w, h);
  const pixels = new Uint32Array(frame.data.buffer);
  const original = pixels.slice();
  const sample = (x, y) => original[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))];
  function copy(x, y, width, height, dx, dy) {
    for (let j = 0; j < height; j++) {
      const v = y + j + dy;
      if (v < 0 || v >= h) continue;
      for (let i = 0; i < width; i++) {
        const u = x + i + dx;
        if (u >= 0 && u < w) pixels[v * w + u] = sample(x + i, y + j);
      }
    }
  }
  if (name === 'skip' && birds.length) {
    const [x, y] = birds[highSky ? 2 : 1];
    const distance = Math.round((w * (roomTop ? 0.31 : highSky ? 0.34 : opening ? 0.097 : 0.11) * progress) / 16);
    const end = x + distance;
    // Pull strips of the sky above and below the bird out of sync.
    for (const [dy, len, offset] of [
      [-3, 7, 2],
      [-1, 9, -4],
      [3, 6, 4],
    ]) {
      const left = end - len + jitter * (dy % 3);
      copy(left - distance, y + dy + offset, len, 1, distance + 3, -offset);
    }
    copy(x, y + 2, 5, 2, 0, -2);
    for (let j = Math.min(12, distance); j > 0; j -= 3) {
      const lag = j > 10 ? jitter : j % 6 === 0 ? 1 : 0;
      copy(x, y, 2, 1, distance - j, lag);
      copy(x + 2, y + 1, 1, 1, distance - j, lag);
      copy(x + 3, y, 2, 1, distance - j, lag);
    }
    copy(x, y, 5, 2, distance, 0);
  }
  if (name === 'pine') {
    // Pick a real treetop from the existing forest, favoring a taller one.
    const target = roomTop ? 0.66 : opening && w < 210 ? 0.775 : 0.765;
    const grove = trees.filter(([u]) => Math.abs(u - w * target) < w * 0.045);
    const [x, y] = grove.reduce((a, b) => (a[1] < b[1] ? a : b));
    const distance = Math.round(progress * (w < 180 ? 0.9 : 1.25));
    // All copies stay on the original scanline. Slide the neighboring
    // forest into the gap and keep two overlapping silhouettes behind it.
    for (let j = 0; j < 10; j++) {
      const half = Math.floor(j / 2);
      copy(x + half + 1, y + j, distance, 1, -(2 * half + 1), 0);
      for (const lag of [6, 3, 0]) {
        if (lag > distance) continue;
        copy(x - half, y + j, 2 * half + 1, 1, distance - lag, 0);
      }
    }
  }
  c.putImageData(frame, 0, 0);
}
