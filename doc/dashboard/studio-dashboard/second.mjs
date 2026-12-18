import {mountScene,readJson} from './world/sample.mjs'

const snapshot = '这一周，你开始在工作间隙出门走走。以前离开屏幕时，你常带着播客，现在偶尔也听听街上的声音。'

function landscape(){
  const cloud='M0 10h3V7h5V4h3V1h10v3h4v4h5v2h4v3H0z'
  const tree='M0 0h2v-4h2v-4h3v-3h4v3h3v4h2v4h2v5H0z'
  return `<svg class="sky" aria-hidden="true" viewBox="0 0 300 180" preserveAspectRatio="none" shape-rendering="crispEdges">
    <defs><path id="cloud" d="${cloud}"/><path id="tree" d="${tree}"/></defs>
    <g fill="#fffdf0"><use href="#cloud" transform="translate(13 36) scale(1.65)"/><use href="#cloud" x="77" y="19"/><use href="#cloud" x="207" y="54"/><use href="#cloud" transform="translate(249 25) scale(2)"/></g>
    <path fill="#a8d4c7" d="M0 117h12v-4h9v-4h13v-4h18v4h13v5h11v6h151v-8h14v-6h11v-5h13v-5h14v5h12v5h10v74H0Z"/>
    <path fill="#87bca2" d="M0 104h11v5h8v5h9v4h15v5h18v6h164v-8h10v-5h17v-4h24v5h25v64H0Z"/>
    ${Array.from({length:26},(_,i)=>`<use href="#tree" transform="translate(${i*12-8} ${130+i%4}) scale(${1+i%3*.32})" fill="${['#689f81','#77af89','#8ab980'][i%3]}"/>`).join('')}
    <path fill="#b4d88a" d="M0 133h34v3h32v3h150v-3h37v-4h47v48H0z"/>
    ${Array.from({length:72},(_,i)=>`<path transform="translate(${(i*73)%300} ${142+i*13%38})" fill="${['#fff9de','#86b56c','#ffda69','#9ac570'][i%4]}" d="M0 0h1v-1h1v1h1v1H2v1H1V1H0z"/>`).join('')}
  </svg>`
}

export async function showSecond({key,names,notes,insight,room,article,rows}){
  const id=key[0]
  document.body.className='round '+id+(article?' reading':'')
  document.title=names[id]+' · 窗边工作室'
  const mark={d:'☀︎',e:'◉',f:'✧'}[id]
  const logo=`<a href="./" class="logo" aria-label="返回方案对比"><i>${mark}</i>${names[id]}</a>`
  const stage=`<div class="world-stage">${room}</div>`
  const observation=`<small>AI 观察</small><h1>${insight}</h1>`
  const date='<time>2026　12 / 18</time>'
  const archive=`<details><summary>上周的记忆快照</summary><p>${snapshot}</p></details>`
  if(id==='d'){
    document.body.innerHTML=`${landscape()}<header>${logo}${date}</header>
    <main>${stage}
    <section class="dialog">${article||`<div>${observation}</div>
    <a class="go" href="?d0">读「绕远路回家」 ▸</a>
    <details><summary>全部 3 篇笔记</summary>${rows}</details>`}</section></main>`
  }
  if(id==='e'){
    document.body.innerHTML=`<header>${logo}<time>个人手记　 /　 2026 年 12 月</time></header>
    <main><section><div class="folio"><span>窗边工作室</span><time>FRI　18</time></div>
    ${stage}<div class="folio"><span>在窗边写几行笔记，再泡一杯茶。</span><i>✳</i></div></section>
    <aside>${article||`${observation}<div class="folio">十二月的笔记 <time>03</time></div>${rows}${archive}`}</aside></main>`
  }
  if(id==='f'){
    const rail=notes.map(([dt,domain,title],j)=>`<a href="?f${j}"><time>${dt}　/　${domain}</time><b>${title}　↗</b></a>`).join('')
    document.body.innerHTML=`<header>${logo}${date}</header><main>
    <section>${stage}<small>窗边工作室　·　现在</small></section>
    <aside>${article||`<div class="switch"><button aria-pressed="true">最近观察</button><button aria-pressed="false">上周快照</button></div>
    <div class="focus" aria-live="polite">${observation}</div>
    <a class="go" href="?f0">读「绕远路回家」　→</a>`}</aside>
    ${article?'':`<div class="rail">${rail}</div>`}</main>`
    const tabs = document.querySelectorAll('button')
    tabs.forEach((button,index)=>button.onclick=()=>{
      tabs.forEach(tab=>tab.setAttribute('aria-pressed',String(tab===button)))
      document.querySelector('.focus').innerHTML=index?`<small>记忆档案　/　上周</small><h1 class="past">${snapshot}</h1>`:observation
    })
  }
  const [scene,manifest]=await Promise.all([readJson('fixtures/studio-furnished-v1.json'),readJson('assets/assets_manifest.json')])
  await mountScene(document.querySelector('.world-stage'),scene,manifest)
}
