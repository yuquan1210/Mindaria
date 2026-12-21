// Keep the period's advance. Measure the inline baseline before drawing the
// italic glyph at device resolution, including the hook's right overhang.
function surface(width, height = width) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

// The mark can sit over flat sky. Sample a tiny patch at the first nearby
// colour change below the hook, without repainting the landscape.
function sample(meadow, x, y) {
  const sx = Math.max(0, Math.min(meadow.width - 3, Math.round(x)));
  const sy = Math.max(0, Math.min(meadow.height - 3, Math.floor(y)));
  const rows = Math.min(meadow.height - sy, Math.ceil(meadow.height * 0.18));
  const colors = meadow.getContext('2d').getImageData(sx, sy, 1, rows).data;
  let dy = 1;
  while (dy < rows - 2) {
    const delta = [0, 1, 2].reduce((sum, k) => sum + Math.abs(colors[4 * dy + k] - colors[k]), 0);
    if (delta > 55) break;
    dy++;
  }
  const patch = surface(3, 2);
  patch.getContext('2d').drawImage(meadow, sx, sy + dy, 3, 2, 0, 0, 3, 2);
  return patch;
}

export function mountQuestion(night) {
  const period = document.querySelector('.period');
  const meadow = document.querySelector('#meadow');
  const font = getComputedStyle(period);
  const size = parseFloat(font.fontSize);
  const em = Math.round(size * devicePixelRatio);
  const unit = Math.max(1, Math.round(em / 16));
  const x = Math.round(em * 0.6), y = Math.round(em * 1.4);
  const glyph = surface(em * 2), scratch = surface(em * 2), layer = surface(em * 2);
  const ink = glyph.getContext('2d'), mark = scratch.getContext('2d'), ctx = layer.getContext('2d');
  ink.font = 'italic ' + em + 'px ' + font.fontFamily;
  ink.fillStyle = font.color;
  ink.fillText('?', x, y);
  const metrics = ink.measureText('?');
  const height = metrics.actualBoundingBoxAscent;
  const width = metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight;
  const bx = x + metrics.actualBoundingBoxRight - unit * 2;
  const by = y - height + Math.round(height * 0.14);

  const baseline = document.createElement('i');
  baseline.style.display = 'inline-block';
  period.append(baseline);
  const line = baseline.getBoundingClientRect().top;
  baseline.remove();
  const anchor = period.getBoundingClientRect();
  const ratio = (innerWidth / meadow.width) * em / size;
  const edge = sample(meadow, anchor.left * meadow.width / innerWidth + width / ratio,
    line * meadow.height / innerHeight - height * 0.55 / ratio);
  Object.assign(layer.style, {
    width: layer.width / devicePixelRatio + 'px',
    height: layer.height / devicePixelRatio + 'px',
    left: -x / devicePixelRatio + 'px',
    top: line - anchor.top - y / devicePixelRatio + 'px',
  });
  layer.setAttribute('aria-hidden', 'true');
  period.append(layer);
  ctx.imageSmoothingEnabled = false;

  function draw(offset) {
    ctx.clearRect(0, 0, layer.width, layer.height);
    mark.clearRect(0, 0, scratch.width, scratch.height);
    mark.drawImage(glyph, 0, 0);
    if (offset) {
      const shift = (offset + 1) * unit;
      const w = 2 * unit, h = 3 * unit;
      mark.clearRect(bx, by, w, h);
      mark.drawImage(glyph, bx, by, w, h, bx + shift, by - unit, w, h);
      ctx.drawImage(edge, bx, by, w, w);
      if (offset > 1) ctx.drawImage(edge, bx + shift, by + w, h, unit);
    }
    ctx.save();
    if (night) {
      ctx.shadowColor = '#302749';
      ctx.shadowOffsetY = unit;
      ctx.shadowBlur = unit * 2;
    }
    ctx.drawImage(scratch, 0, 0);
    ctx.restore();
  }

  return { draw, destroy: () => layer.remove() };
}
