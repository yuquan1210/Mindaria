const colors = {
  x: '#463528',
  y: '#ffcc49',
  o: '#dd8539',
  w: '#fff6cd',
  g: '#76c554',
  d: '#348467',
  r: '#db6952',
  b: '#73b7d9',
  t: '#ac6941',
  p: '#f9b38e',
  l: '#bbdf69',
  m: '#42638b',
  c: '#a0deda',
};
const icons = {
  memory: [
    '..xxxxxxxxxxxxxxxx..',
    '.xwwwwwwwwwwwwwwwwx.',
    'xwppppppppppppppppox',
    'xwxxxxxxxxxxxxxpppox',
    'xwxmmmcxxxxmmmxpppox',
    'xwxmccxttttxmmxpxpox',
    'xwxmcxtootttxmxpppox',
    'xwxmmxttppptxmxpxpox',
    'xwxmmxtpxpxpxmxpppox',
    'xwxmmmxppppxmmxpppox',
    'xwxmmmxdwwdxmmxpgpox',
    'xwxmmxdggggdxmxpppox',
    'xwxxxxxxxxxxxxxpppox',
    '.xoooooooooooooooox.',
    '..xxxxxxxxxxxxxxxx..',
  ],
  sun: [
    '......y......',
    '..y.......y..',
    '....xxxxx....',
    '...xyyyyyx...',
    '..xywwyyyyx..',
    '..xywyyyyyx..',
    'y.xyyyyyyyx.y',
    '..xyyyyyyox..',
    '..xyyyyyoox..',
    '...xoooox...',
    '....xxxxx....',
    '..y.......y..',
    '......y......',
  ],
  moon: [
    '....xxx.....',
    '...xyyx.....',
    '..xyyox...y.',
    '.xyyox...yyy',
    '.xyyox....y.',
    '.xyyox......',
    '.xyyyox....x',
    '.xyyyyxxxxxw',
    '..xyyyyyyyx.',
    '...xoyyyyx..',
    '....xxxxx...',
  ],
  pause: [
    '............',
    '..xxx..xxx..',
    '..xyx..xyx..',
    '..xyx..xyx..',
    '..xyx..xyx..',
    '..xyx..xyx..',
    '..xyx..xyx..',
    '..xyx..xyx..',
    '..xxx..xxx..',
  ],
  play: [
    '..x.........',
    '..xxx.......',
    '..xyyxx.....',
    '..xyyxx.....',
    '..xyyyyxx...',
    '..xyyyyyyxx.',
    '..xyyyyxx...',
    '..xyyxx.....',
    '..xxx.......',
    '..x.........',
  ],
  book: [
    '..xxxxxxxxxx.',
    '.xdggggggggx.',
    '.xdgwwwwwggx.',
    '.xdggggggggx.',
    '.xdgggyggggx.',
    '.xdggyyygggx.',
    '.xdgggyggggx.',
    '.xdggggggggx.',
    '.xxxxxxxxxxx.',
    '.xwwwwwwwwwx.',
    '.xwwwrrwwwwx.',
    '..xxxrrxxxxx.',
    '.....r.......',
  ],
  map: [
    '.........xxx..',
    '....xxx.xwwx..',
    '..xxwwwxwwwxx.',
    '.xwwggwwwwwbx.',
    '.xwgggwwwrwbx.',
    '.xwwwwwwrwwbx.',
    '.xwwrrwrwwbbx.',
    '.xwrwwrwwbbwx.',
    '.xwwwwwwbwwwx.',
    '.xwwggwwwwxxx.',
    '.xxxxwwxxx....',
    '.....xx.......',
  ],
};
export function icon(name) {
  const rows = icons[name];
  return `<svg aria-hidden="true" viewBox="0 0 ${Math.max(...rows.map((row) => row.length))} ${rows.length}" shape-rendering="crispEdges">${rows.map((row, y) => [...row].map((v, x) => (colors[v] ? `<rect x="${x}" y="${y}" width="1" height="1" fill="${colors[v]}"/>` : '')).join('')).join('')}</svg>`;
}

export function wordmark() {
  const glyphs = {
    M: [
      'xx.....xx',
      'xxx...xxx',
      'xxxx.xxxx',
      'xx.xxx.xx',
      'xx..x..xx',
      'xx.....xx',
      'xx.....xx',
      'xx.....xx',
      'xx.....xx',
    ],
    i: ['xx', 'xx', '..', 'xx', 'xx', 'xx', 'xx', 'xx', 'xx'],
    n: ['......', '......', '......', 'xxxxx.', 'xx..xx', 'xx..xx', 'xx..xx', 'xx..xx', 'xx..xx'],
    d: ['....xx', '....xx', '....xx', '.xxxxx', 'xx..xx', 'xx..xx', 'xx..xx', 'xx..xx', '.xxxxx'],
    o: ['......', '......', '......', '.xxxx.', 'xx..xx', 'xx..xx', 'xx..xx', 'xx..xx', '.xxxx.'],
    r: ['.....', '.....', '.....', 'xx.xx', 'xxx..', 'xx...', 'xx...', 'xx...', 'xx...'],
    a: ['......', '......', '......', '.xxxx.', '....xx', '.xxxxx', 'xx..xx', 'xx..xx', '.xxxxx'],
  };
  let start = 1,
    path = '';
  for (const letter of 'Mindoria') {
    const glyph = glyphs[letter];
    glyph.forEach((row, y) =>
      [...row].forEach((cell, x) => {
        if (cell === 'x') path += `M${start + x} ${y + 1}h1v1h-1Z`;
      }),
    );
    start += glyph[0].length + 1;
  }
  return `<svg viewBox="0 0 ${start} 12" role="img" aria-label="Mindoria" shape-rendering="crispEdges">
 <defs><path id="letters-plain" d="${path}"/><linearGradient id="honey-plain" x2="0" y2="1"><stop stop-color="#fffddd"/><stop offset="0.59" stop-color="#ffe68c"/><stop offset="0.60" stop-color="#ffbf60"/><stop offset="1" stop-color="#ff9754"/></linearGradient></defs>
 <use href="#letters-plain" stroke="#56372a" stroke-width=".85" transform="translate(0 .65)"/>
 <use href="#letters-plain" stroke="#56372a" stroke-width=".85" fill="#56372a"/>
 <use href="#letters-plain" fill="url(#honey-plain)"/>
 </svg>`;
}
