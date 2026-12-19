// Foreground of the meadow only. All coordinates are native landscape pixels.
export function breeze(canvas){
  const c=canvas.getContext('2d')
  let wind,night,clock=0,timer

  function draw(){
    const w=canvas.width,h=canvas.height
    c.clearRect(0,0,w,h)
    const t=clock/10
    const dot=(x,y,width,color)=>{
      c.fillStyle=color
      c.fillRect(Math.round(x),Math.round(y),width,1)
    }
    // A gust crosses the grass from one side, with a small delay by depth.
    for(const [x,y] of wind.grass){
      const delay=x/w*3.6+(h-y)/h*1.9
      const angle=(t-delay)*1.3
      const gust=Math.max(0,Math.sin(angle*.53))
      const bend=Math.round(gust*(1.25+1.15*Math.sin(angle*2.4))+.38*Math.sin(t*2+x))
      const stem=night?'#294f59':'#639b49',edge=night?'#699484':'#e4eb82'
      dot(x,y-1,1,stem)
      dot(x+Math.round(bend/2),y-2,1,stem)
      dot(x+bend,y-3,1,edge)
      dot(x-1,y-1,1,stem)
      dot(x-2+Math.round(bend/2),y-2,1,stem)
      dot(x+1,y-1,1,stem)
      dot(x+2+bend,y-2,1,edge)
    }
    // Let the leaf rock around its stem, then settle directly below it.
    for(const [i,[x,y,reach,dir]] of wind.crowns.entries()){
      for(const [j,delay] of [1.2,3.1].entries()){
        const local=t-delay-i*6.5
        if(local<0)continue
        const cycle=Math.floor(local/14)
        const age=local%14
        const u=age/(3.1+j*.5)
        if(u>1.55)continue
        const p=Math.min(1,u),swing=p*8+cycle*1.5+j*2
        const sway=Math.sin(swing)*2.3*Math.sin(Math.PI*p)
        const lx=x+dir*(sway-j*3)
        const ly=y+Math.round(p*reach)
        const face=Math.cos(swing*1.6),sign=face>0?1:-1
        const body=night?'#79ba91':j?'#91bc3b':'#f2b542'
        const shade=night?'#254f60':j?'#357145':'#98522b'
        c.globalAlpha=Math.min(1,(1.55-u)*4)
        if(p>.78)dot(lx-2,y+reach+1,4,night?'#315461':'#8ab25c')
        dot(lx-2,ly,4,shade)
        if(p===1)dot(lx-1,ly,2,body)
        else if(Math.abs(face)>.32){
          dot(lx-1,ly-1,3,body)
          dot(lx,ly,1,body)
          dot(lx+sign*2,ly-1,1,shade)
          dot(lx+sign,ly-2,1,night?'#bbf2ac':'#fff497')
          dot(lx-2*sign,ly+1,1,shade)
        }
        c.globalAlpha=1
      }
    }
    if(night&&document.body.dataset.echo!=='drop')for(const [i,[x,y]] of wind.lights.entries()){
      const strength=Math.sin(t*1.9+i*7.3)
      if(strength<.55)continue
      c.globalAlpha=(strength-.55)*1.5
      dot(x-1,y,3,'#fff7b5')
      dot(x,y-1,1,'#fff7b5')
      dot(x,y+1,1,'#fff7b5')
      c.globalAlpha=1
    }
  }
  function active(on){
    clearInterval(timer)
    if(on&&wind){
      draw()
      timer=setInterval(()=>{clock++;draw()},100)
    }else c.clearRect(0,0,canvas.width,canvas.height)
  }
  function update(source,points,dark){
    if(canvas.width!==source.width)canvas.width=source.width
    if(canvas.height!==source.height)canvas.height=source.height
    wind=points
    night=dark
  }
  return {active,update}
}

// Displace only pixels already on the meadow, including the edge of the
// surrounding clouds or ridge. Never mix colors or sample the room renderer.
export const shifts={
 drop:['失重的星星','一颗星直直坠落，拖着几帧重叠的星光。'],
 skip:['飞鸟跳帧','一只鸟突然横移，身后的天空卡在了前几帧。'],
 pine:['不安分的松树','林子里的一棵松树突然横挪了一小段。']
}
export const shiftFrames=24

export function displace(c,name,phase,{stars,birds,trees,highSky,roomTop,opening,starIndex}){
  if(phase<2||phase>=22)return
  const {width:w,height:h}=c.canvas
  const frame=c.getImageData(0,0,w,h)
  const pixels=new Uint32Array(frame.data.buffer)
  const original=pixels.slice()
  const sample=(x,y)=>original[Math.min(h-1,Math.max(0,y))*w+Math.min(w-1,Math.max(0,x))]
  function copy(x,y,width,height,dx,dy){
    for(let j=0;j<height;j++){
      const v=y+j+dy
      if(v<0||v>=h)continue
      for(let i=0;i<width;i++){
        const u=x+i+dx
        if(u>=0&&u<w)pixels[v*w+u]=sample(x+i,y+j)
      }
    }
  }
  // Short holds, a skipped frame and a partial rollback instead of smooth travel.
  const progress=[0,0,1,2,2,4,4,7,9,9,8,12,14,14,16,16,16,15,16,16,7,2][phase]
  const jitter=[1,-1,2,0,-2,1][Math.floor(phase/2)%6]
  const near=(points,x,y)=>points.reduce((a,b)=>{
    const score=p=>Math.abs(p[0]-x)+Math.abs(p[1]-y)
    return score(a)<score(b)?a:b
  })
  if(name==='drop'&&stars.length){
    const guides=roomTop ? [.43,.58] : highSky ? [.31,.63] : [.105,.84]
    const visible=stars.filter(([x,y])=>x>2&&x<w-3&&y>2&&y<h*.16&&
      (!roomTop||y<roomTop-10)&&(sample(x,y)&255)>230)
    if(!visible.length)return
    const [x,y]=near(visible,w*guides[starIndex],roomTop?roomTop-17:h*(.052+starIndex*.025))
    const span=roomTop?roomTop-y-3:Math.round(h*(highSky ? .145 : .275))
    const distance=Math.round(span*.5*progress/16)
    const head=y+distance
    // Only two thin streaks beside the trail borrow pixels from the sky.
    for(const [dx,len,delay] of [[-3,7,4],[3,4,1]]){
      const offset=Math.max(0,distance-delay+jitter)
      copy(x+dx,y-2,1,len,0,offset)
    }
    copy(x-1,y+2,3,3,0,-3)
    for(let j=Math.min(distance,13);j>=0;j--){
      if(j>8&&j%4===1)continue
      const side=j===0?2:j%3===0?1:0
      const u=x+(j>9&&j%5<2?jitter:0)
      for(let k=-side;k<=side;k++)copy(x,y,1,1,u-x+k,head-y-j)
    }
    copy(x,y,1,1,0,distance+1)
  }
  if(name==='skip'&&birds.length){
    const [x,y]=birds[highSky?2:1]
    const distance=Math.round(w*(roomTop ? .31 : highSky ? .34 : opening ? .097 : .11)*progress/16)
    const end=x+distance
    // Pull strips of the sky above and below the bird out of sync.
    for(const [dy,len,offset] of [[-3,7,2],[-1,9,-4],[3,6,4]]){
      const left=end-len+jitter*(dy%3)
      copy(left-distance, y+dy+offset, len, 1, distance+3,-offset)
    }
    copy(x,y+2,5,2,0,-2)
    for(let j=Math.min(12,distance);j>0;j-=3){
      const lag=j>10?jitter:j%6===0?1:0
      copy(x,y,2,1,distance-j,lag)
      copy(x+2,y+1,1,1,distance-j,lag)
      copy(x+3,y,2,1,distance-j,lag)
    }
    copy(x,y,5,2,distance,0)
  }
  if(name==='pine'){
    // Pick a real treetop from the existing forest, favoring a taller one.
    const target=roomTop ? .66 : opening&&w<210 ? .775 : .765
    const grove=trees.filter(([u])=>Math.abs(u-w*target)<w*.045)
    const [x,y]=grove.reduce((a,b)=>a[1]<b[1]?a:b)
    const distance=Math.round(progress*(w<180 ? .9 : 1.25))
    // All copies stay on the original scanline. Slide the neighboring
    // forest into the gap and keep two overlapping silhouettes behind it.
    for(let j=0;j<10;j++){
      const half=Math.floor(j/2)
      copy(x+half+1,y+j,distance,1,-(2*half+1),0)
      for(const lag of [6,3,0]){
        if(lag>distance)continue
        copy(x-half,y+j,2*half+1,1,distance-lag,0)
      }
    }
  }
  c.putImageData(frame,0,0)
}
