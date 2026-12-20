// The rear PCB has the exact silhouette of the original 60px sprite. Coordinates
// for both mechanisms stay relative to its centreline (x=30).
const dark = '#102237',
  mask = '#146361',
  copper = '#ffbb58',
  lit = '#92fff2',
  shell = '#fff2cc';

export function hardware(c) {
  function rect(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function pad(x, y, color = copper) {
    rect(x - 1, y - 1, 3, 3, color);
    rect(x, y, 1, 1, dark);
  }
  // Follow the actual length of each copper run, including diagonal corners.
  function trace(points, signal = -1, color = copper) {
    let offset = 0;
    for (let i = 2; i < points.length; i += 2) {
      const [x, y, u, v] = points.slice(i - 2, i + 2);
      const n = Math.max(Math.abs(u - x), Math.abs(v - y));
      for (let k = 0; k <= n; k++) {
        const hot = signal >= 0 && Math.abs(offset + k - signal) <= 1;
        const px = Math.round(x + ((u - x) * k) / n),
          py = Math.round(y + ((v - y) * k) / n);
        rect(px, py, hot ? 2 : 1, hot ? 2 : 1, hot ? lit : color);
      }
      offset += n;
    }
  }
  function board(frame) {
    c.save();
    c.globalCompositeOperation = 'source-atop';
    rect(0, 0, 60, 60, dark);
    // Independent traces fork through the two leaves and meet in the stem.
    rect(11, 8, 12, 8, mask);
    rect(14, 15, 14, 4, mask);
    rect(23, 12, 20, 8, mask);
    rect(33, 8, 12, 6, mask);
    rect(37, 5, 12, 6, mask);
    rect(27, 18, 6, 10, mask);
    // Fill the entire rounded case, including the shoulders and lower contacts.
    rect(17, 26, 26, 32, mask);
    rect(11, 29, 38, 26, mask);
    rect(8, 32, 44, 20, mask);
    rect(5, 38, 50, 11, mask);
    const flow = (frame - 3) * 3;
    trace([13, 10, 17, 10, 22, 15, 25, 15, 28, 18, 28, 29, 26, 31, 26, 35], flow);
    trace([46, 7, 42, 7, 36, 13, 34, 13, 31, 16, 31, 29, 33, 31, 33, 35], flow);
    trace([14, 14, 17, 14, 20, 17, 23, 17], flow - 6, lit);
    trace([42, 12, 40, 12, 35, 17, 33, 17], flow - 9, lit);
    trace([23, 11, 25, 13, 27, 13], -1, '#6ae9bf');
    for (const [x, y] of [
      [13, 10],
      [23, 11],
      [17, 16],
      [46, 7],
      [42, 12],
      [36, 10],
    ])
      pad(x, y);
    for (const side of [0, 1]) {
      c.save();
      if (side) {
        c.translate(60, 0);
        c.scale(-1, 1);
      }
      trace([13, 31, 16, 31, 19, 28, 24, 28, 24, 34], flow % 15);
      trace([10, 35, 17, 35, 21, 39, 24, 39], (flow + 6) % 16);
      trace([7, 40, 14, 40, 16, 42, 24, 42], (flow + 1) % 17);
      trace([7, 46, 12, 46, 15, 43, 17, 43, 19, 45, 24, 45], (flow + 10) % 19);
      trace([11, 50, 16, 50, 18, 48, 23, 48], (flow + 8) % 14);
      trace([15, 53, 20, 53, 23, 50, 26, 50, 26, 48], flow % 13);
      for (const [x, y] of [
        [13, 31],
        [10, 35],
        [7, 40],
        [7, 46],
        [11, 50],
        [15, 53],
      ])
        pad(x, y);
      rect(19, 30, 4, 5, dark);
      rect(20, 31, 2, 2, frame % 3 === side ? lit : '#588a93');
      rect(10, 42, 3, 2, '#7abcc2');
      rect(13, 37, 5, 2, dark);
      rect(14, 37, 2, 2, '#b3d4c8');
      rect(24, 52, 3, 4, dark);
      rect(25, 53, 1, 2, lit);
      c.restore();
    }
    // Dual rows of soldered pins, ceramic package and a pulsing die.
    for (let k = 23; k <= 35; k += 3) {
      rect(k, 32, 2, 19, '#fbe2ac');
      rect(19, k + 12, 22, 2, '#fbe2ac');
    }
    rect(21, 34, 18, 15, dark);
    rect(23, 36, 14, 11, '#447b85');
    rect(24, 37, 12, 9, '#112e40');
    rect(26, 39, 8, 5, frame % 4 < 2 ? lit : '#24b49f');
    rect(28, 40, 4, 3, frame % 4 < 2 ? shell : lit);
    rect(19, 56, 22, 3, dark);
    for (let i = 0; i < 5; i++) rect(20 + i * 4, 55, 2, 3, i === frame % 5 ? lit : copper);
    c.restore();
  }

  function gear(cx, cy, r, teeth, angle, metal, shade) {
    for (let y = -r - 2; y <= r + 2; y++)
      for (let x = -r - 2; x <= r + 2; x++) {
        const tooth = Math.cos(teeth * (Math.atan2(y, x) - angle)) > 0;
        const d = Math.hypot(x, y);
        if (d > r + (tooth ? 2 : 0)) continue;
        const hole = d > 2 && d < r * 0.57;
        rect(cx + x, cy + y, 1, 1, hole ? dark : y > 1 ? shade : metal);
      }
    rect(cx - 1, cy - 1, 3, 3, lit);
    rect(cx + Math.round((r - 1) * Math.cos(angle)), cy + Math.round((r - 1) * Math.sin(angle)), 2, 2, shell);
  }
  // Make the inner liner in door-local coordinates, hinge at the left.
  const liner = document.createElement('canvas');
  liner.width = 24;
  liner.height = 32;
  const panel = liner.getContext('2d');
  function inset(x, y, w, h, color) {
    panel.fillStyle = color;
    panel.fillRect(x, y, w, h);
  }
  inset(0, 0, 24, 32, '#382f38');
  inset(2, 2, 20, 28, '#f5b86a');
  inset(3, 2, 18, 26, shell);
  inset(5, 5, 14, 21, '#956442');
  inset(6, 7, 12, 18, '#34475b');
  for (const y of [9, 13, 17, 21]) {
    inset(8, y, 8, 2, '#83aea9');
    inset(8, y, 3, 1, lit);
  }
  for (const y of [3, 27]) inset(17, y, 3, 2, '#754e36');
  inset(20, 13, 3, 6, '#ff9254');

  // Project a rigid door about its outside hinge. At 90 degrees only the
  // edge is visible. Beyond that angle the inner liner faces the viewer.
  function door(front, theta, mirror) {
    c.save();
    if (mirror) {
      c.translate(60, 0);
      c.scale(-1, 1);
    }
    const cos = Math.cos(theta),
      sin = Math.sin(theta);
    const span = Math.round((24 * cos) / (1 - 0.19 * sin));
    const width = Math.abs(span);
    for (let x = 0; x < width; x++) {
      const t = (x + 0.5) / width;
      const u = Math.min(23, Math.floor((24 * t) / (1 - 0.19 * sin * (1 - t))));
      const dy = Math.round(3 * sin * t);
      if (span > 0) {
        c.drawImage(front, Math.floor((6 + u) / 3), 8, 1, 12, 6 + x, 24 - dy, 1, 36 + dy);
      } else {
        c.drawImage(liner, u, 0, 1, 32, 5 - x, 26 - dy, 1, 32 + dy);
      }
    }
    const edge = 6 + span;
    rect(edge - 1, 26 - Math.round(3 * sin), 2, 32 + Math.round(3 * sin), '#382f38');
    if (width < 9) rect(edge, 29, 1, 25, copper);
    for (const y of [31, 48]) {
      rect(4, y, 5, 7, '#282b37');
      rect(5, y + 1, 3, 5, '#ac8660');
      rect(5, y + 1, 3, 2, shell);
    }
    c.restore();
  }

  function service(front, frame) {
    // The leaves and chassis stay fixed while the face separates.
    c.drawImage(front, 0, 0, 60, 60);
    rect(12, 24, 36, 36, '#392e36');
    rect(6, 27, 48, 30, '#392e36');
    rect(11, 28, 38, 28, '#668594');
    rect(12, 29, 36, 26, dark);
    rect(16, 26, 28, 2, shell);
    for (let i = 0; i < 4; i++) rect(15 + i * 4, 31, 3, 2, i === frame % 4 ? lit : '#357e79');
    gear(22, 44, 8, 10, frame * 0.24, '#ffd966', '#da803f');
    gear(36, 37, 6, 8, 0.38 - frame * 0.3, '#fff1ce', '#8fa9b8');
    // Reciprocating piston underneath the smaller gear.
    rect(32, 48, 14, 4, '#708d9c');
    rect(32, 48, 14, 1, shell);
    rect(33 + Math.round(4 + 4 * Math.sin(frame * 0.9)), 46, 5, 7, '#fa8255');
    rect(16, 56, 28, 2, '#c99762');
    const angle = [0, 28, 55, 76, 90, 110, 128, 133, 133, 133, 133, 133, 133, 128, 110, 90, 76, 55, 28, 0][frame];
    for (const mirror of [false, true]) door(front, (angle * Math.PI) / 180, mirror);
  }
  return { board, service };
}
