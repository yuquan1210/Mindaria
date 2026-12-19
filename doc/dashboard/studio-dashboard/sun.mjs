import {memories} from './spirits/memories.mjs'
import {breeze} from './spirits/weather.mjs'
import {accents,selectedAccent,wordmark} from './logos/accents.mjs'
import {mountPip,chooseReply,playReply} from './spirits/replies.mjs'
import {worldEvents,exhibits} from './spirits/echo.mjs'
import {blooms} from './spirits/blooms.mjs'
import {bots,mountBot} from './spirits/bots.mjs'
import {cast,mountSpirit} from './spirits/art.mjs'
import {paint} from './meadow.mjs'
import {readJson,mountScene} from './world/sample.mjs'

const $=selector=>document.querySelector(selector)
const colors={x:'#463528',y:'#ffcc49',o:'#dd8539',w:'#fff6cd',g:'#76c554',d:'#348467',r:'#db6952',b:'#73b7d9',t:'#ac6941',p:'#f9b38e',l:'#bbdf69',m:'#42638b',c:'#a0deda'}
const icons={
 sun:['......y......','..y.......y..','....xxxxx....','...xyyyyyx...','..xywwyyyyx..','..xywyyyyyx..','y.xyyyyyyyx.y','..xyyyyyyox..','..xyyyyyoox..','...xoooox...','....xxxxx....','..y.......y..','......y......'],
 moon:['....xxx.....','...xyyx.....','..xyyox...y.','.xyyox...yyy','.xyyox....y.','.xyyox......','.xyyyox....x','.xyyyyxxxxxw','..xyyyyyyyx.','...xoyyyyx..','....xxxxx...'],
 pause:['............','..xxx..xxx..','..xyx..xyx..','..xyx..xyx..','..xyx..xyx..','..xyx..xyx..','..xyx..xyx..','..xyx..xyx..','..xxx..xxx..'],
 play:['..x.........','..xxx.......','..xyyxx.....','..xyyxx.....','..xyyyyxx...','..xyyyyyyxx.','..xyyyyxx...','..xyyxx.....','..xxx.......','..x.........'],
 book:['..xxxxxxxxxx.','.xdggggggggx.','.xdgwwwwwggx.','.xdggggggggx.','.xdgggyggggx.','.xdggyyygggx.','.xdgggyggggx.','.xdggggggggx.','.xxxxxxxxxxx.','.xwwwwwwwwwx.','.xwwwrrwwwwx.','..xxxrrxxxxx.','.....r.......'],
 map:['.........xxx..','....xxx.xwwx..','..xxwwwxwwwxx.','.xwwggwwwwwbx.','.xwgggwwwrwbx.','.xwwwwwwrwwbx.','.xwwrrwrwwbbx.','.xwrwwrwwbbwx.','.xwwwwwwbwwwx.','.xwwggwwwwxxx.','.xxxxwwxxx....','.....xx.......']
}
function icon(name){
 const rows=icons[name]
 return `<svg aria-hidden="true" viewBox="0 0 ${Math.max(...rows.map(row=>row.length))} ${rows.length}" shape-rendering="crispEdges">${rows.map((row,y)=>[...row].map((v,x)=>colors[v]?`<rect x="${x}" y="${y}" width="1" height="1" fill="${colors[v]}"/>`:'').join('')).join('')}</svg>`
}
const query=new URLSearchParams(location.search)
const comparing=query.has('memories')
const memoryKey=Object.hasOwn(memories,query.get('memory'))?query.get('memory'):'window'
icons.memory=memories[memoryKey].art
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
if(comparing){
 document.body.classList.add('comparing')
 document.title='Mindoria · 观察室'
 $('#close').setAttribute('aria-label','回到四版对比')
 $('#gallery').hidden=false
 $('#designs').innerHTML=Object.entries(memories).map(([key,entry],i)=>{
   icons[key]=entry.art
   return `<article class="paper">
    <button data-open="memory" data-choice="${key}">
     <span class="letter">${'ABCD'[i]}</span>${icon(key)}
     <strong>${entry.name}</strong><span>${entry.line.replace('，','，<br>')}</span>
    </button>
    <a href="sun.html?memory=${key}">在小屋里看　▸</a>
   </article>`
 }).join('')
}else if(query.has('memory')){
 $('footer a').href='?memories'
 $('footer a').textContent='四版对比'
}
const accent=Object.hasOwn(accents,query.get('accent'))?query.get('accent'):''
const variant=/^[a-g]$/.test(query.get('logo')||'')?query.get('logo'):''
const choice=query.get('spirit')
const pair=['pip','honey','mist','courier'].includes(query.get('pair'))?query.get('pair'):''
const bloom=Object.hasOwn(blooms,query.get('bloom'))?query.get('bloom'):''
const spirit=bloom||pair||(Object.hasOwn(cast,choice)?choice:'pip')
const robot=Object.hasOwn(bots,spirit)
const opening=document.body.classList.contains('opening')
if(variant){
 $('#titlemark').innerHTML=`<img src="logos/${variant}.svg" alt="Mindoria">`
 $('.brand').insertAdjacentHTML('afterbegin',`<span><img src="logos/${variant}-icon.svg" alt=""></span>`)
}else if(opening)$('#titlemark').innerHTML=wordmark(accent||selectedAccent)
const selection=new URLSearchParams()
if(query.has('memory'))selection.set('memory',memoryKey)
if(bloom)selection.set('bloom',bloom)
else if(pair)selection.set('pair',pair)
else if(!robot)selection.set('spirit',spirit)
if(variant)selection.set('logo',variant)
if(accent)selection.set('accent',accent)
$('.arrival a').href='sun.html'+(selection.size?'?'+selection:'')
$('.brand a').href='?welcome'+(selection.size?'&'+selection:'')
const gallery=accent?'spirits/pip.html#logos':bloom?'spirits/blooms.html#'+bloom:pair?`spirits/pairs.html#${pair}-${variant}`:variant?'logos.html':!robot?'spirits/':''
if(gallery){
 const label=accent?'字标对比':bloom?'芽点对比':pair?'搭配对比':variant?'字标对比':'精灵对比'
 if(opening)$('header').insertAdjacentHTML('afterbegin',`<a id="compare" href="${gallery}">← ${label}</a>`)
 else $('footer').insertAdjacentHTML('afterbegin',`<a href="${gallery}">${label}</a>　·　`)
}
const preview=query.get('demo')
const demo=Object.hasOwn(exhibits,preview)?preview:''
let night=sessionStorage.getItem('mindoria-theme')===null ? matchMedia('(prefers-color-scheme:dark)').matches : sessionStorage.getItem('mindoria-theme')==='night'
const slow=!!demo&&query.has('slow')
document.body.toggleAttribute('data-slow',slow)
if(demo)night=demo==='star'||demo==='drop'
let paused=matchMedia('(prefers-reduced-motion:reduce)').matches
let renderer
const button=$(opening?'.arrival .spirit':'.speech .spirit')
const pip=spirit==='pip'
const draw=(pip?mountPip:robot?mountBot:mountSpirit)(button.querySelector('canvas'),spirit)
button.title=(robot?bots:cast)[spirit][0]+' · 点一下'
button.setAttribute('aria-label',button.title)
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
let reacting=false,spiritTimers=[],lastTouch=-Infinity
let previous='',cancelReply
function resetSpirit(){
 cancelReply?.()
 cancelReply=null
 delete button.dataset.reply
 spiritTimers.forEach(clearTimeout)
 spiritTimers=[]
 reacting=false
 button.classList.remove('hop')
 draw(0)
}
function greet(touched=false){
 const held=reacting
 resetSpirit()
 if(pip){
   reacting=true
   previous=chooseReply(previous,touched)
   button.dataset.reply=previous
   cancelReply=playReply(draw,previous,reduced.matches||paused,resetSpirit)
   return
 }
 if(reduced.matches||paused){
   reacting=!held
   draw(reacting?2:0)
   return
 }
 reacting=true
 button.classList.add('hop')
 draw(2)
 spiritTimers.push(setTimeout(()=>draw(3),230),setTimeout(resetSpirit,1050))
}
button.onclick=()=>{
 lastTouch=performance.now()
 greet(true)
}
function unavailable(){
 return document.hidden||paused||reduced.matches||$('dialog').open
}
function quietMoment(){
 if(!unavailable()&&!reacting){
   if(Math.random()<.1)greet()
   else{
     draw(1)
     const twice=pip&&Math.random()<.18
     if(twice){
       spiritTimers.push(setTimeout(()=>draw(0),150),setTimeout(()=>draw(1),300))
     }
     spiritTimers.push(setTimeout(resetSpirit,twice?460:robot?180:360))
   }
 }
 setTimeout(quietMoment,3400+Math.random()*2900)
}
setTimeout(quietMoment,2400)
const air=breeze($('#air'))
const updateAir=()=>air.active(!demo&&!unavailable())
const events=worldEvents({
 paintScene:(effect,phase,starIndex)=>{
   const source=$('#meadow')
   const anchors=paint(source,night,effect,phase,starIndex)
   if(!effect)air.update(source,anchors.wind,night)
   return anchors
 },
 night:()=>night,opening,demo,slow,
 blocked:()=>comparing||unavailable()||reacting||performance.now()-lastTouch<5000
})
function suspend(){
 resetSpirit()
 events.clear()
 air.active(false)
}
reduced.addEventListener('change',()=>{suspend();updateAir()})
document.addEventListener('visibilitychange',()=>{
 suspend()
 if(demo&&!document.hidden)events.refresh()
 updateAir()
})
$('dialog').addEventListener('close',updateAir)
window.addEventListener('scroll',()=>{if(!demo)events.clear()},{passive:true})
function control(id,label,name){
 const button=$(id)
 button.title=label
 button.setAttribute('aria-label',label)
 button.innerHTML=icon(name)
}
function light(){
 if((variant==="b"||variant==="c") && $("#titlemark img"))$("#titlemark img").src="logos/"+variant+(night?"-night":"")+".svg"
 document.documentElement.classList.toggle('night',night)
 control('#theme',night?'切到白天':'切到夜晚',night?'sun':'moon')
 events.refresh()
 updateAir()
}
function playback(){
 document.body.toggleAttribute('data-still',paused)
 control('#play',paused?'播放房间':'暂停房间',paused?'play':'pause')
 if(paused)renderer?.pause()
 else renderer?.resume()
}
if(['drop','skip','bird','star'].includes(demo))$('#theme').disabled=true
$('#theme').onclick=()=>{night=!night;if(!demo)sessionStorage.setItem('mindoria-theme',night?'night':'day');light()}
$('#play').onclick=()=>{paused=!paused;suspend();playback();updateAir()}
window.addEventListener('resize',light)
light()
playback()

const notes=[
 ['12.18','生活','散步','绕远路回家','经过第二座桥时，想清楚了评审开场。先讲一个人怎么用产品，回家把七页缩成两页。','从河边走回去多花了二十分钟。过第二座桥的时候，忽然想清楚了，明天的评审只需要先讲一个人是怎么用它的。','到家后把开场的七页删到了两页。茶泡好了，也没有再打开电脑。'],
 ['12.11','工作','表达','评审前的十分钟','暂时离开电脑，回来便选出了开场的第一张图。','下午一直在改第一页，怎么写都像是在解释自己有多忙。下楼买了杯茶，回来时终于知道应该先放哪张图。','同事说这次开场很容易懂。我想记住的其实是下楼那十分钟。'],
 ['12.04','身心','休息','不戴耳机的散步','耳机没电的散步途中，没写完的段落有了下文。','走到河边才发现耳机没电了。听了一路自行车铃，昨天没写完的那段话，慢慢有了下文。','回家写了几行。也许下次可以把耳机留在玄关。']
]
const pages=[
 ['今日观察 · AI','你最近几次理清思路，都发生在离开书桌之后。','读「绕远路回家」 ▸','n0'],
 ['上周的记忆','你开始在工作间隙出门走走。有时带着播客，有时只听街上的声音。','打开观察室 ▸','memory'],
 ['翻到一篇旧笔记','“走到河边才发现耳机没电了。听了一路自行车铃，昨天没写完的那段话，慢慢有了下文。”','读「不戴耳机的散步」 ▸','n2']
]
let turn=0
function flip(){
 const [who,words,action,dest]=pages[turn]
 $('#speaker').textContent=who
 $('#line').textContent=words
 $('#read').textContent=action
 $('#read').dataset.open=dest
}
$('#turn').onclick=()=>{turn=(turn+1)%pages.length;flip()}
flip()

const dialog=$('dialog'),content=$('#content'),sheet=$('#sheet')
const stack=[]
const option=(t,v)=>`<option ${t===v?'selected':''}>${t}</option>`
function row(j){
 const [date,domain,,title]=notes[j]
 return `<button class="line" data-open="n${j}"><small>${date}</small><b>${title}</b><small>${domain}</small>›</button>`
}
function list(s){
 const topics=notes.filter(n=>!s.domain||n[1]===s.domain).map(n=>n[2])
 return `<div class="filters"><select aria-label="领域" id="domain"><option value="">全部领域</option>${notes.map(n=>option(n[1],s.domain)).join('')}</select><select aria-label="子类" id="topic"><option value="">全部子类</option>${topics.map(t=>option(t,s.topic)).join('')}</select></div>
 ${notes.map((n,j)=>(!s.domain||s.domain===n[1])&&(!s.topic||s.topic===n[2])?row(j):'').join('')}`
}
function memory(s){
 const tabs=['最近的我','五域观察','成长时间轴']
 const views=[
 `<div class="portrait">
   ${icon(s.choice||'memory')}
   <div><small>AI 侧写 · 根据近期笔记生成</small>
    <p>你似乎很在意，听的人能不能跟上你的思路。</p></div>
  </div>
  <p>准备评审时，你把七页开场缩成两页，决定先讲一个人怎么用产品。</p>
  <p>还有一次，同事夸你讲得清楚。你写下想记住的，却是自己下楼买茶、想通怎么开场的那十分钟。</p>
  <h3>回看最近的笔记</h3>${notes.map((_,j)=>row(j)).join('')}`,
 `<small>AI 观察 · 活跃标签　#散步　#评审　#表达</small>${['工作 · 开场从讲过程变成讲一个人的故事。','生活 · 回家的路上，你开始愿意绕远。','成长 · 你在试着用更少的页数讲清一件事。','身心 · 散步时偶尔也愿意摘下耳机。','自我 · 你开始在意自己是怎样找到答案的。'].map(t=>`<p>${t}</p>`).join('')}`,
 `<small>12 月 11 日　·　AI 周快照</small><p>${pages[1][1]}</p><small>12 月 4 日　·　AI 周快照</small><p>忙起来时，你总想把每一分钟填满。河边安静的那段路，让你想给自己多留一点空白。</p>`]
 return `<div class="filters">${tabs.map((t,j)=>`<button data-pick="${j}" aria-pressed="${j===s.pick}">${t}</button>`).join('')}</div><div class="tab-page">${views[s.pick]}</div>`
}
function graph(s){
 const n=notes[s.pick]
 return `<small>选一篇笔记，看看和它相连的日子。</small>
 <div class="network"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M28 16 Q26 44 50 50 T72 84" fill="none" stroke="var(--accent)" stroke-width="2" vector-effect="non-scaling-stroke" stroke-dasharray="5 4"/></svg>
 ${[2,0,1].map((j,k)=>`<button style="left:${28+k*22}%;top:${16+k*34}%" data-pick="${j}" aria-pressed="${s.pick===j}">${notes[j][3]}</button>`).join('')}</div>
 <small>${n[0]}　·　${n[1]}　·　${s.pick?1:2} 篇关联笔记</small><p>${n[4]}</p><button class="gold" data-open="n${s.pick}">读「${n[3]}」 ▸</button>`
}
function detail(s){
 const j=Number(s.id[1]),n=notes[j]
 return `<small>2026.${n[0]}　/　${n[1]} · ${n[2]}</small><h3>${n[3]}</h3>
 <p>${n[4]}</p>
 <details id="source" ${s.source?'open':''}><summary>查看原笔记 · 模拟摘录</summary><blockquote>${n[5]}<br><br>${n[6]}</blockquote></details>
 ${j===0?`<details id="url" ${s.url?'open':''}><summary>网页摘要 · 模拟</summary><p>收藏的文章《怎样讲好开场》</p><div id="summary" role="status"><button class="soft" id="fetch">生成摘要</button></div></details>`:''}
 <h3>相关段落</h3>${(j?[0]:[1,2]).map(i=>row(i)+`<p>${notes[i][4]}</p>`).join('')}`
}
const views={list:['笔记本',list],memory:['观察室',memory],map:['关系图',graph],about:['关于 Mindoria',()=>'<p><i lang="en">A little world made of you.</i><br>一个由你构成的小世界。</p><p>这是交互原型。笔记、原文、记忆和日期都是虚构示例。房间播放离线剧本，暂不支持点击家具。</p><p>翻页可以看到观察、快照和旧笔记。近期笔记供你自行对照，不代表 AI 观察的逐句来源。</p><p>网页摘要演示首次失败和重试成功，不访问网络。关系图只演示三个节点。</p>']}
// Keep the sheet at its natural size. Only interpolate the outside frame,
// so text stays sharp even when switching from the longest to the shortest tab.
let panelHeight=0,resizeMotion,pageMotion
function resizePanel(){
 if(!dialog.open||dialog.classList.contains('closing'))return
 const from=resizeMotion?.playState==='running'?dialog.getBoundingClientRect().height:panelHeight
 resizeMotion?.cancel()
 panelHeight=dialog.getBoundingClientRect().height
 if(!from||Math.abs(from-panelHeight)<1||reduced.matches)return
 resizeMotion=dialog.animate({height:[from+'px',panelHeight+'px']},
   {duration:260,easing:'cubic-bezier(.22,.75,.24,1)'})
}
// Also track expanded excerpts and delayed summary results.
new ResizeObserver(resizePanel).observe(sheet)
function render(focus){
 const switching=dialog.open
 const s=stack.at(-1)
 const [title,template]=views[s.id]||['笔记段落',detail]
 const heading=$('#heading')
 heading.textContent=title
 if(s.id==='memory')heading.insertAdjacentHTML('afterbegin',icon(s.choice||'memory'))
 $('#back').textContent=stack.length>1||comparing?'← 返回':'← 小屋'
 sheet.innerHTML=template(s)
 if(!dialog.open)dialog.showModal()
 if(s.done)$('#summary').textContent='先让听众认识一个具体的人，再讲他遇到的困难和做出的选择。'
 resizePanel()
 pageMotion?.cancel()
 if(switching&&!reduced.matches){
   const page=focus&&s.id==='memory'?$('.tab-page'):sheet
   pageMotion=page.animate({opacity:[.2,1],transform:['translateY(5px)','translateY(0)']},
     {duration:190,easing:'ease-out'})
 }
 if(focus)$(focus)?.focus({preventScroll:true})
 else $('#heading').focus({preventScroll:true})
 content.scrollTop=s.scroll||0
}
async function closePanel(){
 if(!dialog.open||dialog.classList.contains('closing'))return
 dialog.classList.add('closing')
 const fade=dialog.getAnimations().find(a=>a.transitionProperty==='opacity')
 if(fade)await fade.finished.catch(()=>{})
 stack.length=0
 resizeMotion?.cancel()
 pageMotion?.cancel()
 panelHeight=0
 dialog.close()
 dialog.classList.remove('closing')
}
function goBack(){
 if(dialog.classList.contains('closing'))return
 if(stack.length===1)return closePanel()
 stack.pop()
 const s=stack.at(-1)
 render(s.focus)
}
$('#close').onclick=closePanel
$('#back').onclick=goBack
dialog.oncancel=e=>{e.preventDefault();goBack()}
document.addEventListener('click',e=>{
 const button=e.target.closest('button')
 if(!button||dialog.classList.contains('closing'))return
 const s=stack.at(-1)
 if(button.dataset.open){
   if(!s)suspend()
   if(s)Object.assign(s,{scroll:content.scrollTop,focus:`#content [data-open="${button.dataset.open}"]`,source:$('#source')?.open,url:$('#url')?.open})
   // The weekly card goes straight to its timeline. The main entrance opens the profile.
   const weekly=button.id==='read'&&button.dataset.open==='memory'
   stack.push({id:button.dataset.open,pick:weekly?2:0,choice:button.dataset.choice})
   render()
 }else if(button.dataset.pick){
   if(s.pick===Number(button.dataset.pick))return
   s.pick=Number(button.dataset.pick)
   s.scroll=0
   render(`[data-pick="${s.pick}"]`)
 }else if(button.id==='fetch'){
   const box=$('#summary')
   box.textContent='正在生成…'
   setTimeout(()=>{
     if(!box.isConnected)return
     if(!s.failed){
       box.innerHTML='暂时无法生成。 <button class="soft" id="fetch">重试</button>'
       s.failed=true
     }else{
       box.textContent='先让听众认识一个具体的人，再讲他遇到的困难和做出的选择。'
       s.done=true
     }
   },700)
 }
})
content.onchange=e=>{
 const s=stack.at(-1)
 s[e.target.id]=e.target.value
 if(e.target.id==='domain')s.topic=''
 s.scroll=0
 render('#'+e.target.id)
}
if(!opening&&!comparing)try{
 const [scene,manifest]=await Promise.all([readJson('fixtures/studio-furnished-v1.json'),readJson('assets/assets_manifest.json')])
 ;({renderer}=await mountScene($('.world-stage'),scene,manifest))
 $('#play').disabled=false
 playback()
}catch{
 $('#status').textContent=' · 静态房间'
}
