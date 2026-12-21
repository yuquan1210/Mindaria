export const cast={
 moth:['缝光','它替你补好漏掉的记忆。偶尔，左右两边补出了不同的图案。','右翅的眼斑会离开翅膀，悬在空中一瞬。'],
 dew:['逆露','它收集一滴清晨，里面却一直是昨天的黄昏。','水面错开，倒影里的太阳先升了起来。'],
 crow:['迟羽','它能听见你还没写下的句子。飞过以后，最后几根羽毛才想起要跟上。','尾羽拖出几行紫色残像，光环短暂断线。'],
 fox:['重影','它在两条可能的路上同时走过。只有一条路留下了脚印。','另一只耳朵和尾巴从身后探出来，又重合。']
}
const ink='#28243d',milk='#fff6dc',gold='#ffbd55',cyan='#52f3ed',rose='#ff7188'
const size=44

// Pixel polygons use scanline fills so no anti-aliased edges appear on tiny sprites.
function frame(id,beat,fault){
 const src=document.createElement('canvas')
 src.width=src.height=size
 const c=src.getContext('2d')
 function rect(color,x,y,w=1,h=1){
   c.fillStyle=color
   c.fillRect(x,y,w,h)
 }
 function poly(color,...points){
   for(let y=0;y<size;y++){
     const cuts=[]
     for(let i=0;i<points.length;i+=2){
       const j=(i+2)%points.length,x1=points[i],y1=points[i+1],x2=points[j],y2=points[j+1]
       if((y+.5<y1)!==(y+.5<y2))cuts.push(Math.round(x1+(y+.5-y1)*(x2-x1)/(y2-y1)))
     }
     cuts.sort((a,b)=>a-b)
     for(let i=0;i<cuts.length;i+=2)rect(color,cuts[i],y,cuts[i+1]-cuts[i])
   }
 }
 function oval(color,x,y,a,b=a){
   for(let j=-b;j<=b;j++){
     const r=Math.floor((a+.4)*Math.sqrt(1-(j/(b+.4))**2))
     rect(color,x-r,y+j,2*r+1)
   }
 }
 function sparkle(x,y,color){
   rect(color,x-2,y,5);rect(color,x,y-2,1,5);rect('#fff',x,y)
 }
 if(id==='moth'){
   for(const side of [0,1]){
     c.save()
     if(side){c.translate(44,0);c.scale(-1,1)}
     const fold=beat===1?2:0
     const wing=side&&fault?4:fold
     poly(ink,21,23,14,36,11,39,10,34,6,32,7,26,16,21)
     poly('#f6be69',20,24,12,36,11,32,8,31,9,27,16,23)
     poly(milk,18,24,12,32,10,30,10,27)
     rect('#bd6f41',12,28,2,2)
     poly(ink,21,19,13,11,7,9,1+wing,9,wing,14,4+wing,23,9,27,19,24)
     poly('#e69d57',21,21,12,12,3+wing,10,2+wing,14,5+wing,22,9,25,18,23)
     poly(milk,21,21,11,13,4+wing,11,6+wing,19,10,24)
     poly('#d59265',19,22,8,19,9,20)
     const x=side&&fault?6:10+fold
     oval('#b9763c',x,16,4)
     oval('#50bdae',x,16,3)
     oval(ink,x,16,2)
     rect(side&&fault?rose:milk,x-1,15)
     poly(ink,21,18,18,11,14,7,16,7,20,11)
     rect(gold,14,6,2,1)
     c.restore()
   }
   oval(ink,21,26,3,7);rect('#5f6489',20,27,3,3)
   oval(ink,21,22,5,4);oval(milk,21,22,4,3)
   oval(ink,21,18,4);rect(gold,19,17,2,2);rect(gold,23,17,2,2)
   if(fault){rect(cyan,37,9,5,1);rect(rose,39,21,3,2)}
 }
 if(id==='dew'){
   const y=beat===1?4:3
   oval(ink,21,y,3);oval('#79cfff',21,y,2);rect('#fff',20,y-1,2)
   oval(ink,21,24,15);oval('#96ecff',21,24,14)
   oval('#459bd0',21,24,13)
   oval('#70c5ee',21,26,12)
   poly('#fff',9,21,11,16,15,13,18,13,13,18,12,21)
   rect('#fff',19,12,2);rect(milk,31,17,2,3)
   rect(ink,16,20,2,4);rect(ink,25,20,2,4)
   poly('#ffb181',8,26,34,26,32,31,27,35,16,35,11,32)
   poly('#82659c',9,27,13,28,16,30,20,31,25,30,29,27,34,27,31,33,21,36,13,33)
   poly('#514676',11,30,15,31,18,33,26,33,32,30,29,35,21,37,14,35)
   oval('#fff6b4',21,fault?26:33,2)
   rect(milk,11,25,18);rect(cyan,30,25,fault?12:7)
   rect('#f68892',8,26,fault?11:3)
   rect('#fff',12,30,1,2);rect('#fff',29,32,2)
   if(fault){rect('#fff7d9',19,29,5);rect(cyan,6,24,6)}
 }
 if(id==='crow'){
   oval('#9f582e',25,16,13);oval('#ffdc7a',25,16,12)
   c.clearRect(25,2,3,4);c.clearRect(35,13,5,2)
   c.globalCompositeOperation='destination-out'
   oval(ink,25,16,11)
   c.globalCompositeOperation='source-over'
   sparkle(33,7,'#ffdc74')
   if(fault)c.clearRect(27,2,14,12)
   const t=fault?5:beat
   poly(ink,18,28,27,22,38+t,22,34+t,25,39+t,27,34+t,29,40,34,34,34,36,39,27,35,24,38)
   poly('#685781',25,26,37+t,27,28,28,36+t,32,27,30)
   rect('#9a86dd',36+t,26,3);rect('#8f74d1',33,31,5);rect('#efbaff',40,29,2,2)
   poly(ink,13,17,17,11,26,9,24,13,29,13,24,18,28,22,22,29,16,36,12,31,9,33,10,28,6,30,9,22)
   oval(ink,16,18,8,7)
   poly('#504662',9,17,13,12,23,11,19,14,23,14,19,17,13,16)
   poly(ink,10,16,4,18,1,23,12,21)
   poly(gold,9,17,5,19,4,21,11,20)
   poly('#433953',13,25,19,19,25,18,31,26,27,25,31,31,26,29,27,33,20,31)
   poly('#695882',16,24,21,20,25,20,20,22,18,26)
   poly('#534863',10,27,13,22,18,23,14,30,14,26)
   if(beat===1)rect(gold,13,17,3)
   else sparkle(14,17,gold)
   rect('#c491ef',39,22,2);rect('#aa96ef',37,35,2)
 }
 if(id==='fox'){
   const fur='#fff3df',shadow='#c8b5cf'
   function tail(dy,shade){
     c.save();c.translate(0,dy)
     poly(shade,16,27,24,34,31,33,36,27,42,26,39,30,43,30,37,36,28,40,20,39,14,34)
     poly(shadow,18,29,25,35,31,34,37,28,40,28,37,31,40,31,33,36,24,39,17,35)
     poly(fur,21,35,30,36,36,30,36,33,40,31,34,36,28,38,23,37)
     c.restore()
   }
   if(fault)tail(-5,cyan)
   tail(beat===1?-1:0,ink)
   if(fault)poly(cyan,20,15,31,3,28,15)
   poly(ink,9,18,5,12,4,2,9,4,16,13,22,13,26,10,25,14,31,11,36,13,42,23,36,22,29,17,27,21,31,24,26,25,28,28,22,28,22,34,18,32,17,37,12,34,10,30,7,31,9,26,3,26,7,23,3,22)
   poly(fur,10,18,6,11,6,4,10,7,15,15,20,14,24,13,23,16,31,12,35,14,40,21,35,20,29,15,25,20,28,23,23,24,26,26,20,27,21,31,18,30,16,34,13,32,11,28,9,29,11,25,6,25,10,22,6,22)
   poly('#eba5a4',8,8,13,15,10,16)
   poly(shadow,29,15,32,14,39,21,34,19)
   poly(shadow,11,27,15,28,13,32)
   poly(ink,10,19,14,20,15,23,12,22)
   poly(ink,18,23,20,20,24,19,22,22)
   rect(ink,16,24,2)
   poly('#d55556',17,14,19,17,17,20,15,17)
   rect(milk,16,16,1,2);rect('#ffaba8',9,23,3);rect('#ffaba8',22,23,3)
 }
 return src
}

export function mountSpirit(canvas,id){
 const still=frame(id,0,false),alive=frame(id,1,false),broken=frame(id,0,true)
 canvas.width=canvas.height=size
 const ctx=canvas.getContext('2d')
 canvas.setAttribute('role','img')
 canvas.setAttribute('aria-label',cast[id][0])
 function draw(phase){
   ctx.clearRect(0,0,size,size)
   if(phase<2){ctx.drawImage(phase?alive:still,0,0);return}
   const y={moth:14,dew:25,crow:27,fox:18}[id]
   ctx.drawImage(broken,0,0)
   ctx.clearRect(0,y,size,2)
   ctx.drawImage(broken,0,y,size,2,phase===2?3:-2,y,size,2)
   ctx.fillStyle=cyan;ctx.fillRect(33,y+4,6,1)
   ctx.fillStyle=rose;ctx.fillRect(5,y-2,3,1)
 }
 draw(0)
 return draw
}
