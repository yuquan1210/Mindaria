import { mountShell } from './ui/shell.mjs';
import { icon } from './ui/icons.mjs';
import { paint } from './ui/garden/meadow.mjs';
import { mountPip } from './ui/garden/replies.mjs';

const $ = s => document.querySelector(s);
const study = $('#study');
mountShell();
document.body.append(study);
mountPip($('.arrival canvas'))(0);
const meadow = $('#meadow'), period = $('.period');
const baseline = document.createElement('i'), overlay = document.createElement('canvas');
overlay.setAttribute('aria-hidden', 'true');
period.append(baseline, overlay);
const seek = $('#tools input'), reduce = matchMedia('(prefers-reduced-motion: reduce)');
let view, rate = 1, frozen = reduce.matches, night = false, timer, steps = [];
const times = [0, 60, 100, 140, 180, 210, 250, 290, 360];
const variants = ['A', 'B', 'C'];

function surface(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// Rasterize only the punctuation. Every displaced fragment is removed from
// the original glyph and reappears at its new location on the same frame.
function renderAt(size, dpr, variant, target, zoom) {
  const font = getComputedStyle(period);
  const em = Math.round(size * dpr);
  const width = zoom ? 104 : em * 2, height = zoom ? 52 : em * 2;
  const x = zoom ? 64 : Math.round(em * .6), y = zoom ? 37 : Math.round(em * 1.4);
  const glyph = surface(width, height), ink = glyph.getContext('2d');
  ink.font = 'italic ' + em + 'px ' + font.fontFamily;
  ink.fillStyle = font.color;
  ink.fillText('?', x, y);
  const m = ink.measureText('?');
  const left = x - m.actualBoundingBoxLeft, top = y - m.actualBoundingBoxAscent;
  const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = y - top;
  const unit = Math.max(1, Math.round(em / 16));
  const ground = surface(width, height), scene = ground.getContext('2d');
  const ratio = innerWidth / meadow.width * em / parseFloat(font.fontSize);
  const anchor = period.getBoundingClientRect(), line = baseline.getBoundingClientRect();
  const mx = anchor.left * meadow.width / innerWidth, my = line.top * meadow.height / innerHeight;
  scene.imageSmoothingEnabled = false;
  scene.drawImage(meadow, x - mx * ratio, y - my * ratio, meadow.width * ratio, meadow.height * ratio);
  // Borrow a tiny patch from the nearest contrasting edge below the mark.
  // The screen can place it over a flat stretch of sky on tall phones.
  const edge = surface(3, 2);
  if (variant === 'C') {
    const sx = Math.min(meadow.width - 3, Math.round(mx + w / ratio));
    const sy = Math.max(0, Math.floor(my - h * .55 / ratio));
    const rows = Math.min(meadow.height - sy, Math.ceil(meadow.height * .18));
    const colors = meadow.getContext('2d').getImageData(sx, sy, 1, rows).data;
    let dy = 1;
    while (dy < rows - 2) {
      const delta = [0, 1, 2].reduce((sum, k) => sum + Math.abs(colors[4 * dy + k] - colors[k]), 0);
      if (delta > 55) break;
      dy++;
    }
    edge.getContext('2d').drawImage(meadow, sx, sy + dy, 3, 2, 0, 0, 3, 2);
  }
  target.width = width;
  target.height = height;
  if (!zoom) {
    Object.assign(target.style, { width: width / dpr + 'px', height: height / dpr + 'px',
      left: -x / dpr + 'px', top: (line.top - anchor.top - y / dpr) + 'px' });
  }
  const ctx = target.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const scratch = surface(width, height), mark = scratch.getContext('2d');
  const row = f => top + Math.round(h * f);
  function pull(sx, sy, sw, sh, dx, dy) {
    mark.clearRect(sx, sy, sw, sh);
    mark.drawImage(glyph, sx, sy, sw, sh, sx + dx, sy + dy, sw, sh);
  }
  return frame => {
    ctx.clearRect(0, 0, width, height);
    if (zoom) ctx.drawImage(ground, 0, 0);
    ctx.save();
    if (night) {
      ctx.shadowColor = '#302749';
      ctx.shadowOffsetY = unit;
      ctx.shadowBlur = unit * 2;
    }
    ctx.fillStyle = font.color;
    ctx.font = ink.font;
    if (zoom) {
      ctx.textAlign = 'right';
      ctx.fillText('you', x, y);
      ctx.textAlign = 'left';
    }
    if (frame === 8) {
      if (zoom) ctx.fillText('.', x, y);
      ctx.restore();
      return;
    }
    mark.clearRect(0, 0, width, height);
    mark.drawImage(glyph, 0, 0);
    if (variant === 'A') {
      // The middle scanline slips, catches, repeats and snaps into sync.
      const dx = [0, 1, 3, 3, 0, 1, 0, 0][frame] * unit;
      if (dx) {
        pull(left, row(.34), w, unit, dx, 0);
        if (frame === 2 || frame === 3) pull(left, row(.34) + unit, w, unit, -unit, 0);
      }
    } else if (variant === 'B') {
      // A stalled hook loses its bottom dot in two pieces.
      const drop = [0, 0, 1, 2, 2, 1, 0, 0][frame] * unit;
      if (drop) {
        const cut = row(.81);
        const split = frame === 3 || frame === 4;
        const end = split ? y - unit : y + unit;
        if (split) pull(left, end, w, unit * 2, unit * 3, drop + unit);
        pull(left, cut, w, end - cut, unit, drop);
        pull(left, row(.59), w, unit, drop, 0);
      }
    } else {
      // A brief hitch carries a narrow piece of the real landscape with it.
      const dx = [0, 1, 2, 2, 1, 2, 0, 0][frame] * unit;
      if (dx) {
        const bx = left + w - unit * 2, by = row(.14);
        const shift = dx + unit;
        pull(bx, by, unit * 2, unit * 3, shift, -unit);
        ctx.save();
        ctx.shadowColor = 'transparent';
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(edge, bx, by, 2 * unit, 2 * unit);
        if (dx > unit) ctx.drawImage(edge, bx + shift, by + 2 * unit, 3 * unit, unit);
        ctx.restore();
      }
    }
    ctx.drawImage(scratch, 0, 0);
    ctx.restore();
  };
}

function draw(ms) {
  const frame = times.findLastIndex(t => ms >= t);
  period.classList.toggle('show', ms < 360 && view !== 'compare');
  overlay.hidden = ms >= 360 || view === 'compare';
  for (const step of steps) step(frame);
  $('#tools output').textContent = ms + ' ms';
}

function play() {
  clearTimeout(timer);
  if (document.hidden) return;
  if (frozen) return draw(+seek.value);
  let i = 0;
  function tick() {
    draw(times[i]);
    if (i === times.length - 1) timer = setTimeout(play, 1350);
    else {
      const delay = times[i + 1] - times[i];
      i++;
      timer = setTimeout(tick, delay * rate);
    }
  }
  tick();
}

function refresh() {
  view = variants.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'compare';
  const compare = view === 'compare';
  document.body.classList.toggle('comparing', compare);
  $('#compare').hidden = !compare;
  document.documentElement.classList.toggle('night', night);
  $('#theme').dataset.icon = night ? 'sun' : 'moon';
  $('#theme').innerHTML = icon($('#theme').dataset.icon);
  $('#theme').setAttribute('aria-label', night ? '切换日景' : '切换夜景');
  paint(meadow, night);
  steps = compare ? variants.map(v => renderAt(32, 1, v, $('#cards [data-view="' + v + '"] canvas'), true))
    : [renderAt(parseFloat(getComputedStyle(period).fontSize), devicePixelRatio, view, overlay, false)];
  for (const b of study.querySelectorAll('button')) {
    b.setAttribute('aria-pressed', b.id === 'freeze' ? frozen :
      b.dataset.view ? b.dataset.view === view : !frozen && +b.dataset.rate === rate);
  }
  $('#tools label').hidden = !frozen;
  play();
}

for (const b of study.querySelectorAll('button')) b.onclick = () => {
  if (b.dataset.view) history.replaceState(null, '', '#' + b.dataset.view);
  else if (b.dataset.rate) { rate = +b.dataset.rate; frozen = false; }
  else frozen = !frozen;
  refresh();
};
$('#theme').onclick = () => { night = !night; refresh(); };
seek.oninput = () => draw(+seek.value);
$('.arrival a').removeAttribute('href');
$('.arrival a').title = '仅试播启动画面';
$('.arrival .spirit').onclick = play;
window.addEventListener('resize', refresh);
window.addEventListener('hashchange', refresh);
document.addEventListener('visibilitychange', play);
reduce.onchange = () => { frozen = reduce.matches; refresh(); };
refresh();
