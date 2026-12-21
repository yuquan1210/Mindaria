import { mountQuestion } from './question.mjs';
import { mountCircuit } from './circuits.mjs';
import { shifts, shiftFrames } from './weather.mjs';
import { fragment, fragments } from './fragments.mjs';
// All strings are fictional scenery. Never inspect a note to create an effect.
export const exhibits = {
  tree: ['树的另一半', '半棵树短暂露出密布的铜线和芯片。'],
  skyBoard: ['天空的接缝', '一条窄窄的电路从上往下穿过右云。'],
  grassBoard: ['草地下的回路', '草地下的电路从偏右的一点向两侧展开。'],
  ...fragments,
  cloud: ['被剪开的云', '风把同一朵云吹向了两个方向。'],
  ...shifts,
  flower: ['一朵花的记忆', '花瓣知道自己是哪一次春天。'],
  star: ['迟到的星光', '夜空里的一颗星还没收到昨天的光。'],
  title: ['世界种子', '字标下露出最初的种子编号。'],
  fence: ['栅栏通电', '横梁与立柱上的电路突然通电。'],
  bird: ['雁群导航', '有一只鸟在确认回家的坐标。'],
  peak: ['山的远近', '地平线背后藏着另一层山。'],
  button: ['金手指', '进入小屋的按钮下方露出一排接点。'],
  season: ['昼夜开关', '这颗太阳知道自己什么时候下班。'],
  time: ['星期五的循环', '日历差一点就要第二次翻到今天。', 'room'],
  memory: ['记忆的底层', '有些记忆的保存期限是永远。', 'room'],
  graph: ['看不见的线', '关系图还在寻找下一处相遇。', 'room'],
  book: ['书页的背面', '未写的下一页已经占好了位置。', 'room'],
  question: ['一瞬的疑问', '句号变成了问号，弯钩还带走了几格背景。'],
};
const snippets = {
  flower: ['petal[4].unfold()', 'bloom(spring % 7)', 'daisy.sleep(false)'],
  star: ['star.delay(1yr)', 'light.from(yesterday)', 'sky[42].blink()'],
  bird: ['flock.seek(home)', 'wing.sync(0.98)'],
  peak: ['ridge.depth += 1', 'noise.octave(3)'],
  season: ['sun.set(18:04)', 'light.mode = dusk'],
  time: ['today.repeat(2)', 'clock.skip(1s)'],
  memory: ['memory.ttl = ∞', 'keep(this_moment)'],
  graph: ['link(then, now)', 'edge.find(echo)'],
  book: ['page.next = null', 'ink.buffer(1)'],
};
const controls = {
  season: '#theme',
  time: 'time',
  memory: '[data-open="memory"]',
  graph: '[data-open="map"]',
  book: '[data-open="list"]',
};
const pick = (items) => items[Math.floor(Math.random() * items.length)];
const terrain = ['cloud', ...Object.keys(shifts)];
export const nextDelay = () => 15000 + Math.floor(Math.random() * 10001);

// A label must fit beside a real scene point or control. Skip obscured points.
function place(name, anchors) {
  const control = controls[name] && document.querySelector(controls[name]);
  const points = control
    ? [control.getBoundingClientRect()].map((r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }))
    : anchors[name];
  if (!points?.length) return false;
  const trace = document.createElement('div');
  trace.className = 'leak';
  trace.setAttribute('aria-hidden', 'true');
  const text = document.createElement('code');
  text.textContent = pick(snippets[name]);
  trace.append(text);
  document.body.append(trace);
  if (control && name !== 'season') {
    const r = control.getBoundingClientRect();
    // Dock in the gap above the three navigation buttons, or alongside the date.
    trace.classList.add('dock');
    const compactDate = name === 'time' && innerWidth <= 650;
    if (compactDate) text.textContent = innerWidth < 355 ? '++' : 'day++';
    const w = text.offsetWidth,
      h = text.offsetHeight;
    const top = compactDate ? r.top : name === 'time' ? r.top - h + 1 : r.top - h + 5;
    const left = compactDate ? r.right + 4 : Math.max(4, Math.min(innerWidth - w - 4, r.left + (r.width - w) / 2));
    if (
      top < 0 ||
      top + h > innerHeight ||
      left + w > innerWidth - 5 ||
      (compactDate && left + w > document.querySelector('.controls').getBoundingClientRect().left - 2)
    ) {
      trace.remove();
      return false;
    }
    trace.style.top = top + 'px';
    trace.style.left = left + 'px';
    return true;
  }
  const w = text.offsetWidth,
    h = text.offsetHeight;
  const blocks = [
    ...document.querySelectorAll('.brand,.controls,.welcome>p,#titlemark,.arrival>*,.house,.message,nav,footer'),
  ]
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.width);
  const clear = (x, y, width, height) =>
    x >= 5 &&
    x + width <= innerWidth - 5 &&
    y >= 5 &&
    y + height <= innerHeight - 5 &&
    !blocks.some((r) => x < r.right + 3 && x + width > r.left - 3 && y < r.bottom + 3 && y + height > r.top - 3);
  // Some stars were painted before the clouds. Only mark exposed points of light.
  const canvas = document.querySelector('#meadow');
  const pixels =
    name === 'star' ? canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data : null;
  const start = Math.floor(Math.random() * points.length);
  for (let i = 0; i < points.length; i++) {
    let { x, y } = points[(i + start) % points.length];
    if (!control && !clear(x - 5, y - 5, 10, 10)) continue;
    if (pixels) {
      const ix = Math.floor((x * canvas.width) / innerWidth),
        iy = Math.floor((y * canvas.height) / innerHeight);
      if (pixels[(iy * canvas.width + ix) * 4] < 240) continue;
    }
    const left = Math.max(8, Math.min(innerWidth - w - 8, x - w * 0.25));
    for (const dir of [-1, 1]) {
      const edge = control ? control.getBoundingClientRect()[dir < 0 ? 'top' : 'bottom'] : y;
      const top = dir < 0 ? edge - 18 - h : edge + 18;
      if (!clear(left, top, w, h)) continue;
      if (!control && !clear(x - 2, Math.min(y, top + h), 4, 18)) continue;
      trace.style.left = left + 'px';
      trace.style.top = top + 'px';
      trace.style.setProperty('--pin', x - left + 'px');
      trace.classList.toggle('below', dir > 0);
      trace.classList.toggle('element', !!control);
      return true;
    }
  }
  trace.remove();
  return false;
}

export function worldEvents({ paintScene, night, opening, blocked }) {
  let anchors,
    running = '',
    last = '',
    timers = [],
    removeOverlay;
  let nextStar = 0,
    restoreTerrain;
  function finishAfter(duration) {
    timers.push(
      setTimeout(() => {
        clear();
      }, duration),
    );
  }
  function clear() {
    removeOverlay?.();
    removeOverlay = null;
    timers.forEach(clearTimeout);
    timers = [];
    restoreTerrain?.();
    restoreTerrain = null;
    document.querySelector('.leak')?.remove();
    document.body.removeAttribute('data-echo');
    running = '';
  }
  function show(name) {
    if (snippets[name] && !place(name, anchors)) return false;
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const sliced = Object.hasOwn(fragments, name);
    if (sliced) removeOverlay = fragment(name, night(), anchors.ground);
    if (terrain.includes(name)) {
      // Chrome can dither gradients differently on a repaint. Restore the
      // original pixels exactly and release the snapshot after this effect.
      const sky = document.querySelector('#meadow');
      const ctx = sky.getContext('2d');
      const frame = ctx.getImageData(0, 0, sky.width, sky.height);
      restoreTerrain = () => ctx.putImageData(frame, 0, 0);
    }
    const wired = ['tree', 'fence', 'skyBoard', 'grassBoard'].includes(name);
    const circuit = wired && mountCircuit(name, anchors, night());
    if (wired && !circuit) return false;
    running = last = name;
    document.body.dataset.echo = name;
    if (name === 'question') {
      const mark = mountQuestion(night());
      removeOverlay = mark.destroy;
      mark.draw(0);
      // Hold the displaced hook through 140 ms, then stutter once on return.
      for (const [time, offset] of [[60, 1], [100, 2], [180, 1], [210, 2], [250, 0]]) {
        timers.push(setTimeout(() => mark.draw(offset), time));
      }
      finishAfter(360);
      return true;
    }
    if (circuit) {
      removeOverlay = circuit.destroy;
      circuit.draw(still ? 3 : 0);
      if (!still) {
        for (let i = 1; i <= 7; i++) timers.push(setTimeout(() => circuit.draw(i), i * 80));
        finishAfter(660);
      }
      return true;
    }
    if (Object.hasOwn(shifts, name)) {
      // Choose once for the whole sequence, including every overlapping frame.
      const star = nextStar;
      if (name === 'drop') nextStar = 1 - nextStar;
      const draw = (phase) => paintScene(name, phase, star);
      draw(still ? 12 : 0);
      if (!still) {
        const interval = 24;
        for (let i = 1; i < shiftFrames; i++) timers.push(setTimeout(() => draw(i), i * interval));
        finishAfter(shiftFrames * interval);
      }
      return true;
    }
    const cloud = name === 'cloud';
    if (cloud) {
      paintScene(name, still ? 1 : 0);
      if (!still) {
        for (let i = 1; i <= 3; i++) timers.push(setTimeout(() => paintScene(name, i), i * 85));
      }
    }
    if (!still) finishAfter(cloud ? 440 : sliced ? 480 : 840);
    return true;
  }
  function randomEvent() {
    if (!blocked() && !running) {
      // Strong distortions share one slot, so adding variants doesn't increase their frequency.
      const strong = Object.keys(fragments).filter((key) => key !== last && (opening || key !== 'tear'));
      const pool = Object.keys(exhibits).filter((key) => {
        if (Object.hasOwn(fragments, key)) return false;
        if (key === last || (opening && exhibits[key][2] === 'room')) return false;
        if (!opening && key === 'question') return false;
        if (!night() && (key === 'star' || key === 'drop')) return false;
        if (night() && (key === 'bird' || key === 'skip')) return false;
        return true;
      });
      if (strong.length) pool.push(pick(strong));
      // Four slots when eligible. No extra timer or consecutive questions.
      if (pool.includes('question')) pool.push('question', 'question', 'question');
      while (pool.length) {
        const [choice] = pool.splice(Math.floor(Math.random() * pool.length), 1);
        if (show(choice)) break;
      }
    }
    schedule();
  }
  function refresh() {
    clear();
    anchors = paintScene();
  }
  let timer;
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(randomEvent, nextDelay());
  }
  function destroy() {
    clearTimeout(timer);
    clear();
  }
  schedule();
  return { clear, refresh, destroy };
}
