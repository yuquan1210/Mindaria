// The title uses a dedicated pixel alphabet. Keep the full name accessible.
export const selectedAccent='plain'
export const accents={
 plain:['余晖','只留暖色渐变和轮廓微光。'],
 glint:['一闪','让一颗小星星在第二个 i 上闪烁。'],
 orbit:['小行星','在末尾的 a 上方，藏一颗带光环的星球。'],
 stray:['散落像素','几块发光像素从最后一个字母悄悄飘走。']
}
export function wordmark(accent=selectedAccent){
 const glyphs={
   M:['xx.....xx','xxx...xxx','xxxx.xxxx','xx.xxx.xx','xx..x..xx','xx.....xx','xx.....xx','xx.....xx','xx.....xx'],
   i:['xx','xx','..','xx','xx','xx','xx','xx','xx'],
   n:['......','......','......','xxxxx.','xx..xx','xx..xx','xx..xx','xx..xx','xx..xx'],
   d:['....xx','....xx','....xx','.xxxxx','xx..xx','xx..xx','xx..xx','xx..xx','.xxxxx'],
   o:['......','......','......','.xxxx.','xx..xx','xx..xx','xx..xx','xx..xx','.xxxx.'],
   r:['.....','.....','.....','xx.xx','xxx..','xx...','xx...','xx...','xx...'],
   a:['......','......','......','.xxxx.','....xx','.xxxxx','xx..xx','xx..xx','.xxxxx']
 }
 let start=1,path=''
 for(const [index,letter] of [...'Mindoria'].entries()){
   const glyph=glyphs[letter]
   glyph.forEach((row,y)=>[...row].forEach((cell,x)=>{
     if(accent==='glint'&&index===6&&y<2)return
     if(accent==='stray'&&index===7&&y===3&&x===4)return
     if(cell==='x')path+=`M${start+x} ${y+1}h1v1h-1Z`
   }))
   start+=glyph[0].length+1
 }
 const detail={
   plain:'',
   glint:`<g transform="translate(42 1.9)">
    <path class="glint" fill="#fff9ae" stroke="#56372a" stroke-width=".4" d="M-.55-1.65H.55V-.55H1.65V.55H.55V1.65H-.55V.55H-1.65V-.55H-.55Z"/>
    <rect x="-.38" y="-.38" width=".76" height=".76" fill="white"/></g>`,
   orbit:`<g transform="translate(47 1.95)">
    <path fill="#ffb04b" stroke="#56372a" stroke-width=".35" d="M-1.45-.85H-.85V-1.45H.85V-.85H1.45V.85H.85V1.45H-.85V.85H-1.45Z"/>
    <path fill="#fff6b5" d="M-.85-.85H0V0H-.85Z"/>
    <path fill="#87efd8" stroke="#56372a" stroke-width=".24" d="M-2.75.5H-1.6V.1H0V-.35H1.5V-.75H2.75V-.1H1.55V.35H0V.8H-1.5V1.15H-2.75Z"/></g>`,
   stray:`<g stroke="#56372a" stroke-width=".27">
    <rect x="48.3" y="2.95" width="1" height="1" fill="#ffcf60"/>
    <rect x="46.7" y="1.5" width=".78" height=".78" fill="#86eddb"/>
    <rect x="49.3" y=".45" width=".58" height=".58" fill="#fff5b7"/></g>`
 }[accent]
 return `<svg viewBox="0 0 ${start} 12" role="img" aria-label="Mindoria" shape-rendering="crispEdges">
 <defs><path id="letters-${accent}" d="${path}"/><linearGradient id="honey-${accent}" x2="0" y2="1"><stop stop-color="#fffddd"/><stop offset="0.59" stop-color="#ffe68c"/><stop offset="0.60" stop-color="#ffbf60"/><stop offset="1" stop-color="#ff9754"/></linearGradient></defs>
 <use href="#letters-${accent}" stroke="#56372a" stroke-width=".85" transform="translate(0 .65)"/>
 <use href="#letters-${accent}" stroke="#56372a" stroke-width=".85" fill="#56372a"/>
 <use href="#letters-${accent}" fill="url(#honey-${accent})"/>
 ${detail}</svg>`
}
