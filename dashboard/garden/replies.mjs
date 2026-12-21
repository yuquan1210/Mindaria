import { hardware } from './hardware.mjs';
import { mountSprout } from './sprout.mjs';

export const replies = {
  smile: ['笑弯了眼', '开心地一蹦，脸颊红了。'],
  heart: ['比心', '竖起叶子，送你一颗心。'],
  wink: ['眨眼暗号', '眨眨眼，叶尖闪了一下。'],
  tune: ['哼小调', '哼着歌，音符慢慢飘远。'],
  nap: ['打个盹', '脑袋一点，鼻涕泡越吹越大。'],
  stars: ['星星眼', '收到好消息，眼睛里亮起两颗星。'],
  board: ['背面的秘密', '翻过身，叶脉里的信号流向芯片。'],
  gears: ['检修中', '两扇小门打开，齿轮带动活塞。'],
};
export const hidden = ['board', 'gears'];
const common = Object.keys(replies).filter((key) => !hidden.includes(key));
export function chooseReply(previous, touched) {
  const rare = touched && !hidden.includes(previous) && Math.random() < 0.1;
  const pool = rare ? hidden : common.filter((key) => key !== previous);
  return pool[Math.floor(Math.random() * pool.length)];
}

// The original 20x20 art stays intact. Each pixel can carry 3x3 subpixels
// for the exposed hardware, small notes and eye highlights.
export function mountPip(canvas) {
  const base = document.createElement('canvas');
  const sprite = mountSprout(base);
  // Keep the sprite on the same pixel grid throughout the animation.
  // Reserve 15 transparent pixels on each side for the swinging doors.
  canvas.width = 90;
  canvas.height = 60;
  canvas.setAttribute('data-wide', '');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', '芽点');
  const c = canvas.getContext('2d');
  c.imageSmoothingEnabled = false;
  c.translate(15, 0);
  const ink = '#372e32',
    screen = '#23363e',
    mint = '#78f6dc',
    gold = '#ffcf54',
    cream = '#fff5d6',
    pink = '#ff9176';
  function box(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function line(x, y, ex, ey, color) {
    const length = Math.max(Math.abs(ex - x), Math.abs(ey - y), 1);
    for (let i = 0; i <= length; i++)
      box(Math.round(x + ((ex - x) * i) / length), Math.round(y + ((ey - y) * i) / length), 1, 1, color);
  }
  function star(x, y, r, color) {
    box(x - 1, y - r, 3, 2 * r + 1, color);
    box(x - r, y - 1, 2 * r + 1, 3, color);
    box(x - 2, y - 2, 5, 5, color);
    box(x - 1, y - 1, 3, 3, cream);
  }
  const { board, service } = hardware(c);
  function draw(name = 0, phase = 0) {
    c.clearRect(-15, 0, 90, 60);
    if (name === 'gears') {
      sprite();
      service(base, phase);
      return;
    }
    if (typeof name === 'number') {
      sprite(name);
      c.drawImage(base, 0, 0, 60, 60);
      return;
    }
    const beat = phase % 2;
    const rise = [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][phase];
    const turn =
      name === 'board'
        ? [56, 42, 20, 8, 27, 49, 60, 60, 60, 60, 60, 60, 60, 60, 49, 27, 8, 20, 42, 56][phase]
        : 60;
    sprite(name === 'heart' ? (phase > 1 && phase < 7 ? 3 : 2) : 0);
    c.save();
    if (name === 'nap') c.translate(0, Math.min(2, rise));
    else if (name === 'smile' || name === 'stars') c.translate(0, -Math.min(3, rise));
    if (name === 'wink' || name === 'tune') {
      c.translate(30, 41);
      c.rotate((name === 'wink' ? -rise : Math.sin(phase * 1.5) * 5) * 0.025);
      c.translate(-30, -41);
    }
    if (name === 'board') {
      c.translate((60 - turn) / 2, 0);
      c.scale(turn / 60, 1);
      if (phase >= 4 && phase < 16) {
        c.translate(60, 0);
        c.scale(-1, 1);
      }
    }
    c.drawImage(base, 0, 0, 60, 60);
    if (name === 'heart' && (phase === 1 || phase === 5)) {
      // Two short pulses, keeping the warm shell and leaves in place.
      c.drawImage(base, 6, 10, 9, 6, 16, 29, 31, 20);
    }
    if (name === 'board') {
      if (phase >= 4 && phase < 16) board(phase);
    } else if (name !== 'heart') {
      box(15, 37, 30, 10, screen);
      if (name === 'smile') {
        for (const x of [18, 33]) {
          box(x, 40, 3, 5, mint);
          box(x + 3, 37, 3, 3, mint);
          box(x + 6, 40, 3, 5, mint);
        }
        box(28, 44, 4, 2, pink);
        if (phase > 0 && phase < 8) {
          box(12, 45, 6, 3, pink);
          box(42, 45, 6, 3, pink);
          box(3, 22, 3, 6, gold);
          box(54, 22, 3, 6, gold);
        }
      } else if (name === 'wink') {
        box(18, 38, 6, 7, mint);
        box(34, 37, 5, 3, mint);
        box(38, 40, 5, 3, mint);
        box(34, 43, 5, 3, mint);
        star(51, 18 - rise, beat ? 4 : 6, gold);
      } else if (name === 'stars') {
        for (const x of [21, 39]) star(x, 41, beat ? 5 : 6, gold);
        star(6, 14 + rise, 3, mint);
        star(51, 20 - rise, 4, cream);
      } else if (name === 'nap') {
        box(17, 43, 9, 3, mint);
        box(34, 43, 9, 3, mint);
        const r = 3 + rise;
        for (let y = -r; y <= r; y++)
          for (let x = -r; x <= r; x++) {
            const d = Math.hypot(x, y);
            if (d <= r) box(46 + x, 39 - rise + y, 1, 1, d > r - 2 ? '#418caa' : '#adeaf2');
          }
        box(43, 36 - rise, 3, 3, cream);
        const y = 17 - rise;
        box(49, y, 8, 2, ink);
        box(49, y + 7, 8, 2, ink);
        line(56, y, 49, y + 7, ink);
        line(55, y, 48, y + 7, ink);
      } else if (name === 'tune') {
        for (let i = 0; i < 7; i++) {
          const h = 2 + Math.round(4 * Math.abs(Math.sin(i * 0.8 + phase)));
          box(16 + i * 4, 42 - h, 3, h * 2, i === 3 ? pink : mint);
        }
        for (const [x, y] of [
          [4, 19 - phase],
          [49, 22 - phase * 2],
        ]) {
          box(x, y, 6, 5, ink);
          box(x + 4, y - 9, 2, 10, ink);
          box(x + 6, y - 9, 4, 3, ink);
          box(x + 1, y + 1, 3, 2, gold);
        }
      }
    }
    c.restore();
  }
  draw();
  return draw;
}

export function playReply(draw, name, still, done) {
  let phase = 0,
    timer;
  const frames = hidden.includes(name) ? 20 : 10;
  const step = frames === 20 ? 84 : 115;
  function next() {
    if (phase === frames) {
      done();
      return;
    }
    draw(name, phase++);
    timer = setTimeout(next, step);
  }
  if (still) {
    draw(name, hidden.includes(name) ? 8 : 4);
    timer = setTimeout(done, step * frames);
  } else next();
  return () => clearTimeout(timer);
}
