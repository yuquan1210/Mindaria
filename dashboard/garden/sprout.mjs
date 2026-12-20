// Each cell is a single solid pixel. Separate face frames keep the silhouette legible at 48 px.
const colors = {
  t: '#b57139',
  q: '#ffb3c6',
  P: '#d9668a',
  x: '#372e32',
  i: '#23363e',
  w: '#fff5d6',
  s: '#ebbd83',
  p: '#ff9176',
  g: '#77c65d',
  G: '#378063',
  l: '#c6eb79',
  a: '#78f6dc',
  b: '#4d94aa',
  o: '#ef8b3c',
  y: '#ffd665',
  r: '#d64f40',
  R: '#873349',
  h: '#fffdf1',
  u: '#8cd2dd',
  v: '#696087',
};
const sprout = [
  '............xxxxx...',
  '....xxxx...xlllgx...',
  '...xlglgxxxgggGx....',
  '...xggggGxggGGx.....',
  '....xxGGGxGxxx......',
  '......xxxxxx........',
  '.......xggx.........',
  '.....xxxxxxxxxx.....',
  '...xxwwwwwwwwwwxx...',
  '..xwhhwwwwwwwwwwwx..',
  '..xwwiiiiiiiiiiwwx..',
  '.xwwiiiiiiiiiiiiwwx.',
  '.xwwiiaaiiiiaaiiwwx.',
  '.xwwiiaaiiiiaaiiwwx.',
  '.xwwiiiiiiiiiiiiwwx.',
  '..xppiiiiiiiiiippx..',
  '..xswwwwwwwwwwwwsx..',
  '...xxsssssossssxx...',
  '.....xxxxxxxxxx.....',
];
export function mountSprout(canvas) {
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext('2d');
  function stamp(x, y, row) {
    for (const pixel of row) {
      if (colors[pixel]) {
        ctx.fillStyle = colors[pixel];
        ctx.fillRect(x, y, 1, 1);
      }
      x++;
    }
  }
  function heart(x, y) {
    const rows = ['.pp.pp.', 'ppppppp', '.ppppp.', '..ppp..', '...p...'];
    rows.forEach((row, i) => stamp(x - 3, y - 2 + i, row.replaceAll('.', 'i')));
  }
  function draw(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const active = frame >= 2,
      blink = frame === 1;
    sprout.forEach((row, y) => {
      if (!active || y >= 6) stamp(0, y + 1, row);
    });
    if (blink) stamp(6, 13, 'iiiiiiii');
    if (active) {
      stamp(4, 2, 'xa..........ax');
      stamp(4, 3, 'xggx......xggx');
      stamp(5, 4, 'xlgx....xlgx');
      stamp(6, 5, 'xgGx..xgGx');
      stamp(7, 6, 'xxxxxx');
      stamp(7, 10, 'iiiiiii');
      stamp(5, 13, 'iiiiiiiiii');
      stamp(5, 14, 'iiiiiiiiii');
      heart(10, 13);
      if (frame === 3) {
        stamp(3, 1, 'aaa.........aaa');
        stamp(2, 2, 'a.a.........a.a');
      }
    }
  }
  return draw;
}
