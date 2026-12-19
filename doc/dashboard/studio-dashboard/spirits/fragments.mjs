// Temporary, inert slices of the sky and title. Never copy note text or room content.
import {paint} from '../meadow.mjs'

export const fragments={
 slide:['方块漂移','画面里的一块沿着像素网格滑走，露出底下的空隙。'],
 missing:['尚未加载','一簇黑色区块丢失了贴图，又逐格补全。'],
 zipper:['地平线脱轨','山脊被切成几条，朝着相反的方向滑开。'],
 dusk:['漏进来的夜晚','同一片草地里，有几个格子活在另一个时区。'],
 coarse:['分辨率遗失','局部像素突然变大，像是世界忘了这一带的细节。'],
 tear:['错行的名字','字标中间的扫描行比其余字母慢了半拍。']
}
export function fragment(name,demo,night,ground,slow){
  const source=document.querySelector('#meadow')
  const W=innerWidth,H=innerHeight,unit=W/source.width
  const opening=document.body.classList.contains('opening')
  const title=document.querySelector('#titlemark svg,#titlemark img')
  const step=W<650?12:20
  const snap=x=>Math.round(x/step)*step
  const pick=array=>array[Math.floor(Math.random()*array.length)]
  const stage=document.createElement('div')
  stage.className='fragment'
  stage.inert=true
  stage.setAttribute('aria-hidden','true')
  // Keep the low-resolution background's exact grid, even on HiDPI screens.
  function surface(canvas){
    const copy=document.createElement('canvas')
    copy.width=canvas.width
    copy.height=canvas.height
    copy.getContext('2d').drawImage(canvas,0,0)
    return copy
  }
  const layer=surface(source)
  const ctx=layer.getContext('2d')
  ctx.imageSmoothingEnabled=false
  const delayed=slow?1.72:.43
  const timers=[]
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
  const later=(ms,fn)=>{if(!reduced)timers.push(setTimeout(fn,ms*delayed))}
  function rect(x,y,w,h,color){
    ctx.fillStyle=color
    ctx.fillRect(x,y,w,h)
  }
  const side=!!demo||Math.random()<.5
  const left=side?0:source.width
  const tight=!opening&&W<900
  const low=ground
  const bank=side?1:-1
  const tile=Math.max(3,Math.min(Math.floor(source.height/6),Math.round(step/unit*1.65)))
  // Reproducible first choices for the player. In the meadow, vary the
  // location within each band without hiding a coarse patch in blank sky.
  function patch(width,height){
    const zones={
      missing:[[.28,.86],[.69,.88],[.48,.9],[.14,.8],[.85,.82]],
      dusk:[[.78,.17],[.21,.13],[.51,.09],[.64,.12]],
      coarse:[[.88,.55],[.12,.52],[.19,.62],[.81,.61]]
    }[name]
    // In the room the middle of the sky and lawn are behind the house and journal.
    const visible=opening ? zones : zones.filter(([x])=>x<.22||x>.78)
    // The narrow room leaves a strip of sky and the treetops exposed.
    const compact={missing:[.92,.94],dusk:[.65,.07],coarse:[.76,low/source.height]}
    const [x,y]=tight ? compact[name] : demo ? zones[0] : pick(visible)
    const start=(length,center,size)=>Math.max(0,Math.min(length-size,Math.round(length*center-size/2)))
    return [start(source.width,x,width),start(source.height,y,height)]
  }
  if(name==='slide'||name==='tear'){
    // A slice can cross both layers, so the glyph and the landscape travel together.
    const bounds=title?.getBoundingClientRect()
    const across=opening&&bounds?.width&&(name==='tear'||demo||Math.random()<.58)
    const torn=name==='tear'
    const w=across ? Math.round(bounds.width*(torn ? .94 : .42)) : snap(W*.25)
    const h=across ? Math.round(bounds.height*(torn ? .18 : .88)) : snap(H*.22)
    const offset=torn ? .03 : demo ? .35 : Math.random()*.58
    const edge=snap(W*Math.random()*.15)
    const x=across ? Math.round(bounds.left+bounds.width*offset) : side ? edge : W-w-edge
    const y=across ? Math.round(bounds.top+bounds.height*(torn ? .49 : .06)) : tight ? 0 : snap(H*pick([.12,.35,.48,.55,.7]))
    const slice=document.createElement('div')
    slice.className='slice'
    slice.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`
    layer.style.cssText=`left:${-x}px;top:${-y}px`
    slice.append(layer)
    if(across){
      const logo=title.cloneNode(true)
      // References in the duplicate resolve to the original SVG definitions.
      logo.querySelector('defs')?.remove()
      logo.style.cssText=`position:absolute;left:${bounds.left-x}px;top:${bounds.top-y}px;width:${bounds.width}px;height:${bounds.height}px`
      slice.append(logo)
    }
    if(torn||across){
      const hole=slice.cloneNode(false)
      if(torn)hole.classList.add('void')
      else{
        // Moving part of the wordmark reveals the meadow already behind it.
        const backdrop=surface(source)
        backdrop.style.cssText=layer.style.cssText
        hole.append(backdrop)
      }
      stage.append(hole)
    }
    stage.append(slice)
    function move(dx,dy){
      slice.style.transform=`translate(${dx}px,${dy}px)`
      if(torn)slice.style.boxShadow='-4px 0 #4be3d2, 4px 0 #ef6488'
    }
    const dx=bank*step*(name==='tear'?2:3)
    move(dx,name==='tear'?0:step)
    later(340,()=>move(torn ? -dx/2 : bank*step*2,torn ? 0 : step))
    later(630,()=>move(bank*step,0))
  }else{
    stage.append(layer)
    const right=source.width
    const tiles=[[0,0],[1,0],[0,-1],[1,1],[2,0],[-1,-1],[0,1],[2,2],[3,-1],[2,-1]]
    if(name==='missing'||name==='dusk'){
      const alternate=document.createElement('canvas')
      if(name==='dusk')paint(alternate,!night)
      const cells=name==='missing'?tiles:[...tiles,[1,-1],[1,-2],[2,-2],[2,1],[3,0],[3,1]]
      const [left,top]=patch(5*tile,(name==='missing'?4:5)*tile)
      const col=left+(side?1:3)*tile
      const base=top+(name==='missing'?1:2)*tile
      const draw=count=>{
        ctx.drawImage(source,0,0)
        for(const [i,j] of cells.slice(0,count)){
          const x=col+i*tile*bank,y=base+j*tile
          if(name==='missing')rect(x,y,tile,tile,'#050609')
          else ctx.drawImage(alternate,x,y,tile,tile,x,y,tile,tile)
        }
      }
      draw(cells.length)
      later(380,()=>draw(7))
      later(640,()=>draw(4))
      later(870,()=>draw(1))
    }else if(name==='zipper'){
      const lines=[-9,14,-18,8,-13,21,-6]
      const breadth=Math.floor(right*(W<650 ? .92 : .48))
      const height=Math.max(3,Math.round(source.height*.021))
      function shear(m){
        ctx.drawImage(source,0,0)
        lines.forEach((offset,i)=>{
          const y=low-(7-i)*height
          const x=left+(side?0:-breadth)
          ctx.drawImage(source,x,y,breadth,height,x+Math.round(offset*m),y,breadth,height)
          if(i%2)rect(side?breadth-6:x+3,y,Math.abs(offset),1,i===3?'#ff9e8a':'#8efdeb')
        })
      }
      shear(1)
      later(300,()=>shear(-.52))
      later(570,()=>shear(.35))
    }else{
      const cols=Math.floor(Math.min(right*.32,tile*7))
      const [x,y]=patch(cols,tile*5)
      const miniature=document.createElement('canvas')
      function resample(scale){
        miniature.width=Math.ceil(cols/scale)
        miniature.height=Math.ceil(tile*5/scale)
        miniature.getContext('2d').drawImage(source,x,y,cols,tile*5,0,0,miniature.width,miniature.height)
        ctx.drawImage(miniature,x,y,cols,tile*5)
      }
      resample(7)
      later(410,()=>resample(4))
      later(710,()=>resample(2))
    }
  }
  document.body.append(stage)
  return ()=>{
    timers.forEach(clearTimeout)
    stage.remove()
  }
}
