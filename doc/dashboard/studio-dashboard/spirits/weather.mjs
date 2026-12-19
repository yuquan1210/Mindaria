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
    // Leaves fall in broad arcs. The changing face and edge represent a flip.
    for(const [i,[x,y,reach,dir]] of wind.crowns.entries()){
      for(const [j,delay] of [1.2,3.1].entries()){
        const local=t-delay-i*6.5
        if(local<0)continue
        const cycle=Math.floor(local/14)
        const age=local%14
        const u=age/(4.7+j*.6)
        if(u>1.23)continue
        const p=Math.min(1,u),swing=8*p+cycle*1.5+j*2
        const dx=p*w*(.104+.03*Math.sin(cycle+j))+Math.sin(swing)*5
        const lx=x+dir*(dx+3*j)
        const ly=y+p*(reach+4*j)+2*Math.sin(swing*1.5)
        const face=Math.cos(swing*1.6),sign=face>0?1:-1
        const body=night?'#79ba91':j?'#91bc3b':'#f2b542'
        const shade=night?'#254f60':j?'#357145':'#98522b'
        if(p>.78)dot(lx-1,y+reach+4*j+2,4,night?'#315461':'#8ab25c')
        c.globalAlpha=Math.min(1,(1.23-u)*6)
        dot(lx-2,ly,4,shade)
        if(Math.abs(face)>.32){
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
 drop:['失重的星星','星星直直掉下去，沿途的一小条夜空也被往下拽。'],
 skip:['飞鸟跳帧','一只鸟突然横移，身后的天空卡在了前几帧。'],
 pine:['不安分的松树','树梢挪了位置，背后的山坡也跟着错了一截。']
}
export const shiftFrames=24

export function displace(c,name,phase,{stars,birds,trees,highSky,roomTop,opening}){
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
    const guides=roomTop ? [.48] : highSky ? [.31,.63] : [.105,.84]
    const visible=stars.filter(([x,y])=>x>2&&x<w-3&&y>2&&y<h*.16&&
      (!roomTop||y<roomTop-10)&&(sample(x,y)&255)>230)
    for(const [i,guide] of guides.entries()){
      if(!visible.length)continue
      const [x,y]=near(visible,w*guide,roomTop?roomTop-17:h*(.052+i*.025))
      const max=roomTop?roomTop-y-3:Math.round(h*(highSky ? .145 : .275))
      const distance=Math.round(max*progress/16*(1-.16*i))
      const head=y+distance
      // Columns of the same cloud and stars freeze at different offsets.
      for(const [dx,width,delay] of [[-8,2,8],[-5,1,4],[-3,3,2],[1,2,5],[4,1,1],[6,3,9]]){
        const dy=Math.max(0,distance-delay+jitter)
        copy(x+dx,y-3,width,Math.min(distance+6,14),0,dy)
        if(dy>3)copy(x+dx,head-9,width,7,jitter,4)
      }
      copy(x-1,y+2,3,3,0,-3)
      // Repeated one-pixel steps share the previous star's arms.
      const tail=Math.min(distance,18)
      for(let j=tail;j>=0;j--){
        if(j>8&&j%4===1)continue
        const side=j===0?2:j%3===0?1:0
        const u=x+(j>9&&j%5<2?jitter:0)
        for(let k=-side;k<=side;k++)copy(x,y,1,1,u-x+k,head-y-j)
        if(j===0)copy(x,y,1,1,0,distance+1)
        if(j===5||j===10)copy(x-1,y,3,1,jitter*2,distance-j)
      }
    }
  }
  if(name==='skip'&&birds.length){
    const [x,y]=birds[highSky?2:1]
    const distance=Math.round(w*(roomTop ? .31 : highSky ? .34 : opening ? .097 : .11)*progress/16)
    const end=x+distance
    // Pull strips of the sky above and below the bird out of sync.
    for(const [dy,len,offset] of [[-6,9,-3],[-4,16,4],[-3,12,2],[-1,19,-4],[2,8,-2],[4,15,5],[5,6,-5]]){
      const left=end-len+jitter*(dy%3)
      copy(left-distance, y+dy+offset, len, 1, distance+3,-offset)
    }
    copy(x,y+2,5,2,0,-2)
    for(let j=Math.min(18,distance);j>0;j-=3){
      const lag=j>10?jitter:j%6===0?1:0
      copy(x,y,2,1,distance-j,lag)
      copy(x+2,y+1,1,1,distance-j,lag)
      copy(x+3,y,2,1,distance-j,lag)
      if(j%4===0)copy(x,y,4,1,distance-j-2,lag-2)
    }
    copy(x,y,5,2,distance,0)
  }
  if(name==='pine'){
    // Pick a real treetop from the existing forest, favoring a taller one.
    const target=roomTop ? .66 : opening&&w<210 ? .64 : .765
    const grove=trees.filter(([u])=>Math.abs(u-w*target)<w*.045)
    const [x,y]=grove.reduce((a,b)=>a[1]<b[1]?a:b)
    const distance=Math.round(progress*(w<180 ? .9 : 1.25))
    const lift=roomTop?1:Math.round(progress*.78)
    // Erase the source with torn strips from its neighbors. The skyline
    // above and the dark pixels between the trunks shift with the tree.
    for(const [dy,width,dx,sy] of [[-6,8,4,3],[-4,15,0,-3],[-2,17,6,3],[4,21,-3,-3],[7,14,4,2]]){
      copy(x-6,y+dy,width,2,distance+dx+jitter,sy)
    }
    for(let j=0;j<10;j++){
      const half=Math.floor(j/2)
      copy(x-half-9,y+j,half*2+1,1,9,0)
    }
    for(let lag=Math.min(12,distance-distance%4);lag>=0;lag-=4){
      const rise=lift-Math.floor(lag*.5)
      for(let j=0;j<10;j++){
        const half=Math.floor(j/2)
        const slip=(j===4||j===7)?jitter:0
        copy(x-half,y+j,2*half+1,1,distance-lag+slip,-rise)
      }
      for(let j=9;j<rise+9;j+=2){
        copy(x-1,y+6,3,2,distance-lag,j-rise-6)
      }
    }
  }
  c.putImageData(frame,0,0)
}
