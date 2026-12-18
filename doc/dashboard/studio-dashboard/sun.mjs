import {bots,mountBot} from './spirits/bots.mjs'
import {cast,mountSpirit} from './spirits/art.mjs'
import {paint} from './meadow.mjs'
import {readJson,mountScene} from './world/sample.mjs'

const $=selector=>document.querySelector(selector)
const colors={x:'#463528',y:'#ffcc49',o:'#dd8539',w:'#fff6cd',g:'#76c554',d:'#348467',r:'#db6952',b:'#73b7d9',t:'#ac6941',p:'#f9b38e'}
const icons={
 sun:['......y......','..y.......y..','....xxxxx....','...xyyyyyx...','..xywwyyyyx..','..xywyyyyyx..','y.xyyyyyyyx.y','..xyyyyyyox..','..xyyyyyoox..','...xoooox...','....xxxxx....','..y.......y..','......y......'],
 moon:['....xxx.....','...xyyx.....','..xyyox...y.','.xyyox...yyy','.xyyox....y.','.xyyox......','.xyyyox....x','.xyyyyxxxxxw','..xyyyyyyyx.','...xoyyyyx..','....xxxxx...'],
 pause:['............','..xxx..xxx..','..xyx..xyx..','..xyx..xyx..','..xyx..xyx..','..xyx..xyx..','..xyx..xyx..','..xyx..xyx..','..xxx..xxx..'],
 play:['..x.........','..xxx.......','..xyyxx.....','..xyyxx.....','..xyyyyxx...','..xyyyyyyxx.','..xyyyyxx...','..xyyxx.....','..xxx.......','..x.........'],
 book:['..xxxxxxxxxx.','.xdggggggggx.','.xdgwwwwwggx.','.xdggggggggx.','.xdgggyggggx.','.xdggyyygggx.','.xdgggyggggx.','.xdggggggggx.','.xxxxxxxxxxx.','.xwwwwwwwwwx.','.xwwwrrwwwwx.','..xxxrrxxxxx.','.....r.......'],
 chest:['..............','..xxxxxxxxxx..','.xtoyooooyotx.','xttoyooooyottx','xttoyooooyottx','xxxxxxxxxxxxxx','xyyyyxxxyyyyyx','xtttxyyyxttttx','xtttxyxyxttttx','xtttxxxxxttttx','xttttttttttttx','.xxxxxxxxxxxx.'],
 map:['.........xxx..','....xxx.xwwx..','..xxwwwxwwwxx.','.xwwggwwwwwbx.','.xwgggwwwrwbx.','.xwwwwwwrwwbx.','.xwwrrwrwwbbx.','.xwrwwrwwbbwx.','.xwwwwwwbwwwx.','.xwwggwwwwxxx.','.xxxxwwxxx....','.....xx.......']
}
function icon(name){
 const rows=icons[name]
 return `<svg aria-hidden="true" viewBox="0 0 ${Math.max(...rows.map(row=>row.length))} ${rows.length}" shape-rendering="crispEdges">${rows.map((row,y)=>[...row].map((v,x)=>colors[v]?`<rect x="${x}" y="${y}" width="1" height="1" fill="${colors[v]}"/>`:'').join('')).join('')}</svg>`
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
// The title uses a dedicated pixel alphabet. Keep the full name accessible.
function wordmark(){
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
 for(const letter of 'Mindoria'){
   const glyph=glyphs[letter]
   glyph.forEach((row,y)=>[...row].forEach((cell,x)=>{
     if(cell==='x')path+=`M${start+x} ${y+1}h1v1h-1Z`
   }))
   start+=glyph[0].length+1
 }
 return `<svg viewBox="0 0 ${start} 12" role="img" aria-label="Mindoria" shape-rendering="crispEdges">
 <defs><path id="letters" d="${path}"/><linearGradient id="honey" x2="0" y2="1"><stop stop-color="#fffddd"/><stop offset="0.62" stop-color="#ffed98"/><stop offset="0.63" stop-color="#ffd164"/><stop offset="1" stop-color="#ffb854"/></linearGradient></defs>
 <use href="#letters" stroke="#56372a" stroke-width=".85" transform="translate(0 .65)"/>
 <use href="#letters" stroke="#56372a" stroke-width=".85" fill="#56372a"/>
 <use href="#letters" fill="url(#honey)"/></svg>`
}
const variant=new URLSearchParams(location.search).get('logo')||''
if(/^[abcd]$/.test(variant)){
 const opening=document.body.classList.contains('opening')
 if(opening){
   $('#titlemark').innerHTML=`<img src="logos/${variant}.svg" alt="Mindoria">`
   $('.arrival a').href='sun.html?logo='+variant
   $('header').insertAdjacentHTML('afterbegin','<a id="compare" href="logos.html">← 四版对比</a>')
 }else{
   $('.brand span').innerHTML=`<img src="logos/${variant}-icon.svg" alt="">`
   $('.brand a').href='?welcome&logo='+variant
 }
}else if(document.body.classList.contains('opening'))$('#titlemark').innerHTML=wordmark()
let night=sessionStorage.getItem('mindoria-theme')===null ? matchMedia('(prefers-color-scheme:dark)').matches : sessionStorage.getItem('mindoria-theme')==='night'
let paused=matchMedia('(prefers-reduced-motion:reduce)').matches
let renderer
const query=new URLSearchParams(location.search)
const choice=query.get('spirit')
const spirit=Object.hasOwn(cast,choice)||Object.hasOwn(bots,choice)?choice:'pip'
const robot=Object.hasOwn(bots,spirit)
const opening=document.body.classList.contains('opening')
const button=$(opening?'.arrival .spirit':'.speech .spirit')
const draw=(robot?mountBot:mountSpirit)(button.querySelector('canvas'),spirit)
button.title=(robot?bots:cast)[spirit][0]+' · 点一下'
button.setAttribute('aria-label',button.title)
if(!variant){
 const gallery=robot?'spirits/garden.html':'spirits/'
 $('.arrival a').href='sun.html?spirit='+spirit
 $('.brand a').href='?welcome&spirit='+spirit
 if(opening)$('header').insertAdjacentHTML('afterbegin',`<a id="compare" href="${gallery}">← 精灵对比</a>`)
 else $('footer').insertAdjacentHTML('afterbegin',`<a href="${gallery}">精灵对比</a>　·　`)
}
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const effects=['tree','fence','title','button','cloud']
const terrain=['tree','fence','cloud']
let index=robot?effects.indexOf(bots[spirit][3]):4
let fault=false,activeEffect='',timers=[]
function resetSpirit(){
 for(const timer of timers)clearTimeout(timer)
 timers=[]
 if(terrain.includes(activeEffect))paint($('#meadow'),night)
 document.body.removeAttribute('data-echo')
 activeEffect=''
 fault=false
 draw(0)
}
function reveal(effect,phase){
 if(!effect)return
 activeEffect=effect
 document.body.dataset.echo=effect
 if(terrain.includes(effect))paint($('#meadow'),night,effect,phase)
}
function signal(effect='',demo=false){
 const wasActive=fault
 resetSpirit()
 if(reduced.matches||paused){
   fault=!wasActive
   draw(fault?2:0)
   if(fault)reveal(effect,1)
   return
 }
 fault=true
 const duration=demo?3600:robot?1550:360
 draw(2)
 timers.push(setTimeout(()=>{
   draw(3)
   reveal(effect,0)
 },robot?230:180),setTimeout(resetSpirit,duration))
 if(robot){
   for(const phase of [1,2])timers.push(setTimeout(()=>reveal(effect,phase),230+phase*280))
   timers.push(setTimeout(()=>draw(0),1100))
 }
}
function nextEffect(){
 if(!robot)return 'cloud'
 // In the narrow room view the dialogue covers the fence, and trees are offscreen.
 if(!opening&&innerWidth<790)return ['button','title'][index++%2]
 return effects[index++%effects.length]
}
button.onclick=()=>signal(nextEffect())
reduced.addEventListener('change',resetSpirit)
document.addEventListener('visibilitychange',resetSpirit)
function free(){
 return !document.hidden&&!paused&&!reduced.matches&&!fault&&!$('dialog').open
}
function quietMoment(){
 if(free()){
   draw(1)
   timers.push(setTimeout(resetSpirit,robot?180:360))
 }
 setTimeout(quietMoment,3400+Math.random()*2900)
}
function anomaly(){
 if(free()){
   if(robot){
     // A quiet response is more common than a visible break in the scenery.
     const roll=Math.random()
     if(roll<.25)signal(nextEffect())
     else if(roll<.6)signal()
     else{
       fault=true
       document.body.dataset.echo='float'
       timers.push(setTimeout(resetSpirit,1300))
     }
   }else signal(Math.random()<.35?'cloud':'')
 }
 setTimeout(anomaly,18000+Math.random()*20000)
}
setTimeout(quietMoment,2400)
setTimeout(anomaly,10000+Math.random()*8000)
if(robot&&effects.includes(query.get('demo')))signal(query.get('demo'),true)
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
 paint($('#meadow'),night,activeEffect,1)
}
function playback(){
 document.body.toggleAttribute('data-still',paused)
 control('#play',paused?'播放房间':'暂停房间',paused?'play':'pause')
 if(paused)renderer?.pause()
 else renderer?.resume()
}
$('#theme').onclick=()=>{night=!night;sessionStorage.setItem('mindoria-theme',night?'night':'day');light()}
$('#play').onclick=()=>{paused=!paused;resetSpirit();playback()}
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
 ['上周的记忆','你开始在工作间隙出门走走。有时带着播客，有时只听街上的声音。','打开记忆匣 ▸','memory'],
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

const dialog=$('dialog'),content=$('#content')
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
 const tabs=['成长时间轴','五域观察','性格侧写']
 const views=[
 `<small>12 月 11 日　·　周快照</small><p>${pages[1][1]}</p><small>12 月 4 日　·　周快照</small><p>忙起来时，你总想把每一分钟填满。河边安静的那段路，让你想给自己多留一点空白。</p><h3>最近的笔记</h3>${notes.map((_,j)=>row(j)).join('')}`,
 `<small>活跃标签　#散步　#评审　#表达</small>${['工作 · 开场从讲过程变成讲一个人的故事。','生活 · 回家的路上，你开始愿意绕远。','成长 · 你在试着用更少的页数讲清一件事。','身心 · 散步时偶尔也愿意摘下耳机。','自我 · 你开始在意自己是怎样找到答案的。'].map(t=>`<p>${t}</p>`).join('')}`,
 '<small>AI 侧写 · 基于近期记忆</small><p>你会认真留意别人听懂的瞬间，也会记住自己想通的过程。比起同事的夸奖，那十分钟的路反倒更让你在意。</p>']
 return `<div class="filters">${tabs.map((t,j)=>`<button data-pick="${j}" aria-pressed="${j===s.pick}">${t}</button>`).join('')}</div>${views[s.pick]}`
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
const views={list:['笔记本',list],memory:['记忆匣',memory],map:['关系图',graph],about:['关于 Mindoria',()=>'<p><i lang="en">A little world made of you.</i><br>一个由你构成的小世界。</p><p>这是交互原型。笔记、原文、记忆和日期都是虚构示例。房间播放离线剧本，暂不支持点击家具。</p><p>翻页可以看到观察、快照和旧笔记。近期笔记供你自行对照，不代表 AI 观察的逐句来源。</p><p>网页摘要演示首次失败和重试成功，不访问网络。关系图只演示三个节点。</p>']}
function render(focus){
 const s=stack.at(-1)
 const [title,template]=views[s.id]||['笔记段落',detail]
 $('#heading').textContent=title
 $('#back').textContent=stack.length>1?'← 返回':'← 小屋'
 content.innerHTML=template(s)
 if(!dialog.open)dialog.showModal()
 if(s.done)$('#summary').textContent='先让听众认识一个具体的人，再讲他遇到的困难和做出的选择。'
 if(focus)$(focus)?.focus({preventScroll:true})
 else $('#heading').focus({preventScroll:true})
 content.scrollTop=s.scroll||0
}
function goBack(){
 stack.pop()
 if(!stack.length){dialog.close();return}
 const s=stack.at(-1)
 render(s.focus)
}
$('#close').onclick=()=>{stack.length=0;dialog.close()}
$('#back').onclick=goBack
dialog.oncancel=e=>{e.preventDefault();goBack()}
document.addEventListener('click',e=>{
 const button=e.target.closest('button')
 if(!button)return
 const s=stack.at(-1)
 if(button.dataset.open){
   if(!s)resetSpirit()
   if(s)Object.assign(s,{scroll:content.scrollTop,focus:`#content [data-open="${button.dataset.open}"]`,source:$('#source')?.open,url:$('#url')?.open})
   stack.push({id:button.dataset.open,pick:0})
   render()
 }else if(button.dataset.pick){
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
if(!document.body.classList.contains('opening'))try{
 const [scene,manifest]=await Promise.all([readJson('fixtures/studio-furnished-v1.json'),readJson('assets/assets_manifest.json')])
 ;({renderer}=await mountScene($('.world-stage'),scene,manifest))
 $('#play').disabled=false
 playback()
}catch{
 $('#status').textContent=' · 静态房间'
}
