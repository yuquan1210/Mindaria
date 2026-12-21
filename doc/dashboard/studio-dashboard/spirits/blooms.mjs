// 25-pixel silhouettes. The face uses the same display as the original sprout.
export const blooms={
 sol:['日葵','向日葵','花瓣是太阳能板。攒够了阳光，花盘就亮起一圈小灯。'],
 chime:['铃音','铃兰','弯弯的茎是一根天线。收到信号，铃铛会轻轻摆动。'],
 maple:['旋翼','枫树翅果','两枚翅果是它的螺旋桨。转上几圈，小种子就飞起来了。'],
 pond:['浮灯','睡莲','花瓣是折叠的充电座。睡醒时，水面亮起一圈涟漪。']
}

const mirror=rows=>rows.map(row=>row+[...row.slice(0,-1)].reverse().join(''))
const sol=mirror([
 '...........xx',
 '.......xx.xwy',
 '......xwyxwyy',
 '...xxxxyyyoyo',
 '...xwyyyoyoxx',
 '...xyyyoxxxss',
 '....xyxxswwww',
 '..xxxoxtwiiii',
 '.xwyoxswiiiii',
 '.xyyyxtwiiiii',
 '..xxoxtwiiiii',
 '.xwyyxtwiiiii',
 '.xyyoxswiiiii',
 '..xxxoxtwiiii',
 '....xyxxswwww',
 '...xyyyoxxxss',
 '...xyooyoyoxx',
 '....xxxyyyoyo',
 '.......xxoxyo',
 '...xxxx..xxox',
 '...xlggxx.xgG',
 '....xgggGxxgG',
 '.....xxGGGxgG',
 '.......xxxxxG',
 '...........xx'
])
const chime=[
 '.........xxxxx...........',
 '.......xxllgggxx.........',
 '......xlgxxxxxgGx..xxxx..',
 '.....xlgx.....xGxxxlllgx.',
 '.....xGx.......xGglgggx..',
 '....xxGxx.....xlGggGxx...',
 '...xwwwwwx...xglgxGx.....',
 '...xwiiawx..xggGxxGx.....',
 '..xwwwswwwx..xx.xgGx.....',
 '...xxxxyxx....xxggGxx....',
 '......xx....xxwxxxxwwxx..',
 '...........xwhhhwwwwwwwx.',
 '..........xwhwiiiiiiiswx.',
 '..........xwwiiiiiiiiiwwx',
 '.........xwwiiiiiiiiiiiwx',
 '.........xwwiiiiiiiiiiiwx',
 '.........xwwiiiiiiiiiiiwx',
 '.........xwwiiiiiiiiiiiwx',
 '........xwwwwiiiiiiiiiwsx',
 '........xwwwwwwwwwwwwwwwx',
 '.........xxssxxwwwxxssxx.',
 '...........xx..xxx..xx...',
 '...............xyx.......',
 '...............xox.......',
 '................x........'
]
const wings=mirror([
 '.............',
 '.............',
 '.xxxx........',
 'xwyyyxxx.....',
 'xyppppppxx...',
 'xppprrrrrpx..',
 '.xrrpppprrrxx',
 '..xxrrRRpprrx',
 '....xxxxRRxxg',
 '........xxGGg',
 '..........xax',
 '..........xax'
])
const seed=mirror([
 '........xxxxx',
 '......xxhwwww',
 '.....xwhwwwww',
 '....xwwiiiiii',
 '...xgsiiiiiii',
 '...xGaiiiiiii',
 '...xGaiiiiiii',
 '....xsiiiiiii',
 '.....xpiiiiii',
 '......xxwwsss',
 '........xxoog',
 '..........xGg',
 '...........xx'
])
const pond=mirror([
 '.............',
 '.............',
 '.............',
 '...........xx',
 '..........xhw',
 '....xxx..xwqq',
 '....xwqxxwqPP',
 '....xwqqxxxxx',
 '......xxxwwww',
 '.....xwwiiiii',
 '....xqwiiiiii',
 '....xwiiiiiii',
 '.xx.xwiiiiiii',
 '.xwxxwiiiiiii',
 '.xwqxxiiiiiii',
 '..xwqqxiiiiii',
 '...xqPqxxiiii',
 '...xxqPqqxwwx',
 '..xlgxxxPqxqP',
 '.xggggGGxxxxx',
 '..xxxGGGGGaia',
 '.....xxxxxxxx',
 '.............',
 '.............',
 '.............'
])

export function drawBloom(id,frame,stamp,face){
 const active=frame>=2
 const rows=(pixels,x,y)=>pixels.forEach((row,i)=>stamp(x,y+i,row))
 if(id==='sol'){
   rows(sol,0,0)
   face(12,10)
   if(active){
     for(const [x,y] of [[12,2],[5,5],[3,10],[5,15],[12,17],[19,15],[21,10],[19,5]]){
       stamp(x,y,frame===3?'h':'w')
     }
     if(frame===3){
       stamp(1,2,'y.....................y')
       stamp(0,3,'yhy...................yhy')
       stamp(1,4,'y.....................y')
     }
   }
 }else if(id==='chime'){
   // Swing from the top of the stem, keeping the clapper below the dome.
   const shift=frame===2?-2:frame===3?-1:0
   chime.forEach((row,y)=>stamp(y>=10?shift:0,y,row))
   face(17+shift,15)
   if(active){
     stamp(6,9,'a')
     stamp(2,13,'..a');stamp(2,14,'.a');stamp(2,15,'.a');stamp(2,16,'..a')
     if(frame===3){stamp(0,13,'a');stamp(0,14,'a');stamp(0,15,'a')}
   }
 }else if(id==='maple'){
   const lift=active?-2:0
   if(frame===2){
     stamp(2,3,'rrrrrr.........rrrrrr')
     stamp(0,4,'xppppprrrrrrrrrrrrppppppx')
     stamp(4,5,'rrrrrrrxxxrrrrrrr')
     stamp(10,6,'xGggx')
     stamp(10,7,'xGGGx')
     stamp(10,8,'xaxax')
     stamp(10,9,'xaxax')
   }else rows(wings,0,lift)
   rows(seed,0,12+lift)
   face(12,18+lift)
   if(active){
     stamp(2,20,'a...................a')
     stamp(4,22,'aa.............aa')
     stamp(8,24,'...aaa')
   }
 }else{
   rows(pond,0,0)
   face(12,13)
   if(active){
     stamp(0,12,'xx.....................xx')
     stamp(0,13,'xwxx.................xxwx')
     stamp(0,14,'.xqqx...............xqqx')
     stamp(0,15,'..xPPx.............xPPx')
     stamp(0,22,'aaaa.................aaaa')
     stamp(3,23,'..aaa.........aaa')
     if(frame===3)stamp(8,24,'aaaaaaaaa')
   }
 }
}
