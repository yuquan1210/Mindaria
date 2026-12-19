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

// These abrupt displacements are separate from the ordinary wind animation.
export const shifts={
 drop:['失重的星星','几颗星星突然垂直坠落，光还留在原来的轨道上。'],
 skip:['飞鸟跳帧','一只鸟没拍翅膀，沿着同一行像素滑了出去。'],
 pine:['不安分的松树','远处的松树连根挪了几步，身后还留着轮廓。']
}
export const shiftFrames=24

export function selectStars(stars,w,h,phase,narrow){
  const guides=narrow?[.32,.62]:[.105,.84,.17]
  const chosen=new Map()
  for(const [i,x] of guides.entries()){
    const targetY=[.04,.07,.095][i]
    let best,score=Infinity
    for(const point of stars){
      if(chosen.has(point)||point[1]<3||point[1]>h*.14)continue
      const d=Math.abs(point[0]/w-x)+Math.abs(point[1]/h-targetY)
      if(d<score){score=d;best=point}
    }
    const age=phase-[2,0,5][i]
    const distance=Math.max(12,Math.round(h*(narrow ? .146 : .29)*(1-.12*i)))
    if(best&&age>=0&&age<=17)chosen.set(best,{age,distance})
  }
  return chosen
}

export function fallingStars(rect,chosen){
  for(const [[x,y],{age,distance}] of chosen){
    const at=frame=>Math.round(distance*Math.min(1,Math.max(0,frame/13))**1.65)
    const tail=['#fffcb4','#ffcd69','#ff9c77','#ee82ae','#a693dc','#72dddd']
    for(let j=tail.length;j>0;j--){
      if(age<=j)continue
      const dy=at(age-j)
      if(dy===at(age))continue
      rect(x,y+dy,1,j<4?3:1,tail[j-1])
      if(j===2||j===4)rect(x-1,y+dy,3,1,tail[j-1])
    }
    const head=y+at(age)
    rect(x-2,head,5,1,'#ffdd7d')
    rect(x,head-2,1,5,'#ffdd7d')
    rect(x-1,head,3,1,'#fffceb')
    rect(x,head-1,1,3,'#fffceb')
  }
}

export function bird(rect,x,y,offset=0,phase=0){
  function wings(u,col){
    rect(u,y,2,1,col);rect(u+2,y+1,1,1,col);rect(u+3,y,2,1,col)
  }
  const jump=frame=>Math.round(offset*Math.max(0,Math.min(1,(frame-2)/12)))
  if(!offset||phase>=22){wings(x,'#568396');return}
  const trail=['#ff749d','#29b9ba','#6f91b9','#a39dd1','#92c9d6']
  for(let j=5;j>0;j--){
    const echo=jump(phase-2*j)
    if(phase>2*j&&echo!==jump(phase))wings(x+echo,trail[j-1])
  }
  const dest=x+jump(phase)
  if(phase>4&&phase<18){
    rect(dest-6,y,4,1,'#eaffff')
    rect(dest-11,y+2,6,1,'#4ac9ce')
  }
  wings(dest,'#29445b')
}

export function fir(rect,x,base,k,night,phase){
  const draw=(u,shadow,leaf,outline=false)=>{
    rect(u-1,base-6,3,6,shadow)
    for(let j=0;j<3;j++){
      const top=base-k+4*j
      for(let row=0;row<6;row++){
        const d=Math.floor(row*.75)+j
        if(outline){
          rect(u-d,top+row,1,1,leaf)
          rect(u+d,top+row,1,1,leaf)
        }else{
          rect(u-d,top+row,2*d+1,1,shadow)
          rect(u-d,top+row,d+1,1,leaf)
        }
      }
    }
  }
  const step=[0,0,0,0,1,2,5,9,15,21,24,24,24,24,24,24,24,24,22,19,12,5,0,0,0][phase]
  if(step){
    draw(x,'#386269','#8debd3',true)
    if(step>12)draw(x+Math.floor(step*.55),'#597f77','#e3bd84',true)
    if(step>2)rect(x+1,base-k+9,step-2,1,'#87f8d9')
    rect(x+5,base-k+4,step*.45,1,'#ff98a4')
  }
  draw(x+step,night?'#142741':'#306e61',night?'#366276':'#50966b')
}
