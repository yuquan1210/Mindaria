import {mountBot} from './bots.mjs'

export const replies={
 smile:['笑弯了眼','开心地一蹦，脸颊红了。'],
 heart:['比心','竖起叶子，送你一颗心。'],
 wink:['眨眼暗号','眨眨眼，叶尖闪了一下。'],
 tune:['哼小调','哼着歌，音符慢慢飘远。'],
 nap:['打个盹','脑袋一点，鼻涕泡越吹越大。'],
 stars:['星星眼','收到好消息，眼睛里亮起两颗星。'],
 board:['背面的秘密','翻过身，信号沿铜线流进芯片。'],
 gears:['检修中','外壳向两边滑开，露出转动的齿轮。']
}
export const hidden=['board','gears']
const common=Object.keys(replies).filter(key=>!hidden.includes(key))
export function chooseReply(previous,touched){
  const rare=touched&&!hidden.includes(previous)&&Math.random()<.05
  const pool=rare?hidden:common.filter(key=>key!==previous)
  return pool[Math.floor(Math.random()*pool.length)]
}

// The original 20x20 art stays intact. Each pixel can carry 3x3 subpixels
// for the exposed hardware, small notes and eye highlights.
export function mountPip(canvas){
  const base=document.createElement('canvas')
  const sprite=mountBot(base,'pip')
  canvas.width=canvas.height=60
  canvas.setAttribute('role','img')
  canvas.setAttribute('aria-label','芽点')
  const c=canvas.getContext('2d')
  c.imageSmoothingEnabled=false
  const ink='#372e32',screen='#23363e',mint='#78f6dc',gold='#ffcf54',cream='#fff5d6',pink='#ff9176'
  function box(x,y,w,h,color){
    c.fillStyle=color
    c.fillRect(x,y,w,h)
  }
  function line(x,y,ex,ey,color){
    const length=Math.max(Math.abs(ex-x),Math.abs(ey-y),1)
    for(let i=0;i<=length;i++)box(Math.round(x+(ex-x)*i/length),Math.round(y+(ey-y)*i/length),1,1,color)
  }
  function star(x,y,r,color){
    box(x-1,y-r,3,2*r+1,color)
    box(x-r,y-1,2*r+1,3,color)
    box(x-2,y-2,5,5,color)
    box(x-1,y-1,3,3,cream)
  }
  function chip(phase){
    box(9,31,42,20,ink)
    box(11,32,38,18,'#104b49')
    for(const side of [0,1]){
      c.save()
      if(side){c.translate(60,0);c.scale(-1,1)}
      for(let i=0;i<4;i++){
        const y=34+i*4
        const end=37+i*3
        box(12,y-1,3,3,'#ecaf58')
        line(15,y,17+i%2*3,y,'#ce8a42')
        line(17+i%2*3,y,21,end,'#ffca6e')
        line(21,end,24,end,'#ffca6e')
        const x=14+(phase*3+i*2+side*4)%10
        box(x,Math.round(y+(end-y)*(x-14)/10)-1,2,2,mint)
      }
      box(19,32,6,2,'#102c37')
      box(20,32,2,2,phase%2?pink:cream)
      c.restore()
    }
    for(let i=25;i<=34;i+=3){
      box(i,33,2,16,cream)
    }
    box(23,35,14,13,'#071f2b')
    box(25,36,10,10,'#39626a')
    box(26,37,8,8,'#142d3b')
    box(28,39,4,4,phase%2?mint:'#27aa96')
    for(let i=0;i<4;i++)box(19+i*6,51,4,3,i===phase%4?mint:gold)
  }
  function gear(cx,cy,r,angle,color){
    for(let y=-r-2;y<=r+2;y++)for(let x=-r-2;x<=r+2;x++){
      const tooth=Math.cos(8*(Math.atan2(y,x)-angle))>0
      const d=Math.hypot(x,y)
      if(d>r+(tooth?2:0))continue
      box(cx+x,cy+y,1,1,d<2?mint:d<r*.56?screen:y>1?'#b86e40':color)
    }
    box(cx+Math.round((r-1)*Math.cos(angle)),cy+Math.round((r-1)*Math.sin(angle)),2,2,cream)
  }
  function machinery(phase){
    const gap=[4,11,16,16,16,16,16,16,11,4][phase]
    c.save()
    c.beginPath()
    c.rect(30-gap,28,2*gap,25)
    c.clip()
    box(13,27,34,27,'#151e30')
    box(14,29,32,2,'#4d7882')
    box(14,50,32,2,'#4d7882')
    for(let j=0;j<5;j++)box(16+3*j,32,2,2,j===phase%5?mint:'#32635c')
    gear(24,43,7,phase*.26,gold)
    gear(38,36,5,-phase*.35,cream)
    box(34,45,10,3,'#8ea8ac')
    box(34+phase%4,44,4,5,pink)
    c.restore()
    for(const x of [28-gap,30+gap]){
      box(x,29,2,23,ink);box(x,32,1,15,'#ffa558')
    }
  }
  function draw(name=0,phase=0){
    c.clearRect(0,0,60,60)
    if(typeof name==='number'){
      sprite(name)
      c.drawImage(base,0,0,60,60)
      return
    }
    const beat=phase%2
    const rise=[0,2,4,5,4,3,2,1,0,0][phase]
    const turn=name==='board'?[46,16,39,60,60,60,60,60,31,12][phase]:60
    sprite(name==='heart'?(phase>1&&phase<7?3:2):0)
    c.save()
    if(name==='nap')c.translate(0,Math.min(2,rise))
    else if(name==='smile'||name==='stars')c.translate(0,-Math.min(3,rise))
    if(name==='wink'||name==='tune'){
      c.translate(30,41)
      c.rotate((name==='wink'?-rise:Math.sin(phase*1.5)*5)*.025)
      c.translate(-30,-41)
    }
    if(name==='board'){
      c.translate((60-turn)/2,0)
      c.scale(turn/60,1)
      if(phase>=2&&phase<9){c.translate(60,0);c.scale(-1,1)}
    }
    c.drawImage(base,0,0,60,60)
    if(name==='heart'&&(phase===1||phase===5)){
      // Two short pulses, keeping the warm shell and leaves in place.
      c.drawImage(base,6,10,9,6,16,29,31,20)
    }
    if(name==='board'){
      if(phase>=2&&phase<9)chip(phase)
    }else if(name==='gears'){
      machinery(phase)
    }else if(name!=='heart'){
      box(15,37,30,10,screen)
      if(name==='smile'){
        for(const x of [18,33]){
          box(x,40,3,5,mint);box(x+3,37,3,3,mint);box(x+6,40,3,5,mint)
        }
        box(28,44,4,2,pink)
        if(phase>0&&phase<8){
          box(12,45,6,3,pink);box(42,45,6,3,pink)
          box(3,22,3,6,gold);box(54,22,3,6,gold)
        }
      }else if(name==='wink'){
        box(18,38,6,7,mint)
        box(34,37,5,3,mint);box(38,40,5,3,mint);box(34,43,5,3,mint)
        star(51,18-rise,beat?4:6,gold)
      }else if(name==='stars'){
        for(const x of [21,39])star(x,41,beat?5:6,gold)
        star(6,14+rise,3,mint)
        star(51,20-rise,4,cream)
      }else if(name==='nap'){
        box(17,43,9,3,mint);box(34,43,9,3,mint)
        const r=3+rise
        for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){
          const d=Math.hypot(x,y)
          if(d<=r)box(46+x,39-rise+y,1,1,d>r-2?'#418caa':'#adeaf2')
        }
        box(43,36-rise,3,3,cream)
        const y=17-rise
        box(49,y,8,2,ink);box(49,y+7,8,2,ink)
        line(56,y,49,y+7,ink);line(55,y,48,y+7,ink)
      }else if(name==='tune'){
        for(let i=0;i<7;i++){
          const h=2+Math.round(4*Math.abs(Math.sin(i*.8+phase)))
          box(16+i*4,42-h,3,h*2,i===3?pink:mint)
        }
        for(const [x,y] of [[4,19-phase],[49,22-phase*2]]){
          box(x,y,6,5,ink);box(x+4,y-9,2,10,ink);box(x+6,y-9,4,3,ink)
          box(x+1,y+1,3,2,gold)
        }
      }
    }
    c.restore()
  }
  draw()
  return draw
}

// One timeline for the actual companion and the slow-motion gallery.
export function playReply(draw,name,still,done,speed=1){
  let phase=0,timer
  const step=(hidden.includes(name)?168:115)*speed
  function next(){
    if(phase===10){done();return}
    draw(name,phase++)
    timer=setTimeout(next,step)
  }
  if(still){
    draw(name,4)
    timer=setTimeout(done,step*10)
  }else next()
  return ()=>clearTimeout(timer)
}
