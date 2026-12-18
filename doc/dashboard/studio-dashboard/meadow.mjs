// Draw the landscape outside the existing 4:3 room on a low-resolution grid.
export function paint(canvas,night,drift=false){
  const unit=innerWidth<650?3:4
  const w=canvas.width=Math.ceil(innerWidth/unit)
  const h=canvas.height=Math.ceil(innerHeight/unit)
  const c=canvas.getContext('2d')
  let seed=47
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const rect=(x,y,a,b,col)=>{
    c.fillStyle=col
    c.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))
  }
  const color=(a,b)=>night?b:a
  const sky=c.createLinearGradient(0,0,0,h*.65)
  sky.addColorStop(0,color('#70bef3','#16224b'))
  sky.addColorStop(.78,color('#cdedf9','#554a80'))
  sky.addColorStop(1,color('#fff2cc','#b5778d'))
  rect(0,0,w,h,sky)
  if(night)for(let j=0;j<w*.62;j++){
    const x=rand()*w,y=rand()*h*.5
    rect(x,y,1,1,'#fff1b6')
    if(j%9===0){rect(x-1,y,3,1,'#ffedb477');rect(x,y-1,1,3,'#ffedb477')}
  }
  const oval=(x,y,rx,ry,col)=>{
    for(let j=-ry;j<=ry;j++){
      const a=Math.floor(rx*Math.sqrt(1-j*j/(ry*ry)))
      rect(x-a,y+j,2*a+1,1,col)
    }
  }
  function cloud(x,y,k){
    const shade=color('#d8edf5','#565281'),lit=color('#fffdf1','#706496')
    for(const [dx,r] of [[-11,4],[-6,7],[1,10],[9,6],[15,3]]){
      oval(x+dx*k,y,Math.round(r*k),Math.round(r*k),shade)
    }
    rect(x-16*k,y,35*k,5*k,shade)
    for(const [dx,r] of [[-11,4],[-6,7],[1,10],[9,6],[15,3]]){
      const radius=Math.round(r*k)
      for(let j=-radius;j<=0;j++){
        const a=Math.floor(Math.sqrt(radius**2-j**2))
        rect(x+dx*k-a,y+j-1,2*a+1,1,lit)
      }
    }
    rect(x-18*k,y,39*k,2*k,lit)
    rect(x+15*k,y+4*k,10*k,1,lit)
  }
  cloud(w*.09,h*.26,1.15);cloud(w*.87,h*.19,1.5)
  cloud(w*.22,h*.105,.55);cloud(w*.98,h*.37,.7)
  if(drift){
    const x=Math.round(w*.87),y=Math.round(h*.19)-3
    c.drawImage(canvas,x-33,y,52,3,x-29,y,52,3)
    rect('#76eff1',x-24,y,6,1)
    rect('#fa95a5',x-20,y+5,3,1)
    rect(color('#fffdf1','#706496'),x-31,y-2,2,2)
  }
  if(!night)for(const [x,y] of [[.16,.34],[.19,.31],[.82,.28]]){
    rect(x*w,y*h,2,1,'#568396');rect(x*w+2,y*h+1,1,1,'#568396');rect(x*w+3,y*h,2,1,'#568396')
  }
  const ground=Math.floor(h*.6)
  const layers=night?['#6e6086','#514e78','#3a4669']:['#aad4cd','#88c4b2','#63a797']
  layers.forEach((col,i)=>{
    for(let x=0;x<w;x++){
      const y=h*(.44+i*.055)+Math.sin(x/17+i*3)*5+Math.sin(x/8+i)*2
      rect(x,y,1,h,col)
    }
  })
  for(let i=0;i<w;i+=4){
    const y=ground-5-rand()*6
    const col=color(i%3?'#609979':'#6da982',i%3?'#253863':'#31416b')
    for(let j=0;j<5;j++)rect(i-j,y+j*2,j*2+1,11,col)
  }
  const grass=color('#acd373','#436570')
  rect(0,ground,w,h,grass)
  for(let j=0;j<95;j++){
    rect(rand()*w,ground+rand()*h*.42,rand()*23+3,rand()*3+1,color('#c1df79','#527076'))
  }
  for(let x=0;x<w;x++){
    const y=ground+10+Math.sin(x*.06)*4
    if(x%3===0)rect(x,y,2,1,color('#92bd61','#355969'))
  }
  // Fence rails, with a gap around the doorway.
  for(let x=0;x<w;x+=12){
    if(Math.abs(x-w/2)<w*.23)continue
    const y=ground+3
    for(const j of [0,4]){
      rect(x,y+j,12,3,color('#966943','#45374d'));rect(x,y+j,12,1,color('#ffda96','#a58277'))
    }
    rect(x,y-3,4,13,color('#845738','#403851'));rect(x+1,y-3,2,11,color('#e5ac72','#997773'))
    rect(x,y-3,4,1,color('#ffe0a7','#d19c82'))
  }
  function tree(x,y,k){
    const leaves=night?['#162e4a','#20475e','#346068','#527772']:['#357560','#509454','#80b94c','#b5d65b']
    oval(x,y+1,k+3,3,color('#80b05e','#284859'))
    rect(x-4,y-29,9,30,color('#6c473a','#342b40'))
    rect(x-2,y-25,4,25,color('#aa6845','#614353'))
    rect(x-6,y-1,13,2,color('#704636','#30263c'))
    for(const [dx,dy,r] of [[0,0,1],[-.55,.16,.68],[.52,.24,.66],[.03,-.58,.79]]){
      const a=x+dx*k,b=y-12-k+dy*k,n=Math.round(k*r)
      oval(a,b,n,n,leaves[0]);oval(a-1,b-2,n-1,n-1,leaves[1])
      oval(a-2,b-n*.32,n-3,Math.floor(n*.58),leaves[2])
      for(let j=0;j<15;j++)rect(a+(rand()-.5)*n*1.3,b-rand()*n*.65,3,2,leaves[j%2+2])
    }
  }
  if(w>195){tree(w*.04,ground+24,Math.min(22,Math.floor(w*.065)));tree(w*.968,ground+18,Math.min(26,Math.floor(w*.073)))}
  for(let i=0;i<w*h/165;i++){
    const x=rand()*w,y=ground+13+rand()*(h-ground-12)
    rect(x,y,3,1,color('#78ad59','#335461'));rect(x+1,y-1,1,1,color('#85b957','#385b63'))
    if(i%4===0){
      rect(x+1,y-3,1,3,color('#508e52','#244d56'))
      const petal=night?'#c7a6c2':['#fffbe0','#ffc04f','#ff9180'][i%3]
      rect(x,y-3,3,1,petal);rect(x+1,y-4,1,3,petal);rect(x+1,y-3,1,1,'#ffe974')
    }
  }
}
