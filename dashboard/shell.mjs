import {brandName} from './shared.mjs';
import {icon, symbol, wordmark} from './icons.mjs';

// Shared by all entry URLs. Only static artwork goes into this template.
export function mountShell() {
    document.body.innerHTML = `
    <section class="welcome" aria-label="${brandName}">
        <h1 id="titlemark" lang="en">${wordmark()}</h1>
        <p lang="en">A little world made of you<span class="period">.</span></p>
        <p>一个由你构成的小世界。</p>
        <div class="arrival">
            <button class="spirit" aria-label="点一下芽点"><canvas></canvas></button>
            <a class="gold" href="/">进入小屋　▸</a>
        </div>
    </section>
    <canvas id="meadow" aria-hidden="true"></canvas>
    <canvas id="air" aria-hidden="true"></canvas>
    <button id="skip">跳到主要内容</button>
    <header class="site-header">
        <div class="brand"><h1><a id="dashboard-title" href="/#welcome" title="重看启动画面">${brandName}</a></h1><time></time></div>
        <div class="controls">
            <button id="theme" data-theme-toggle></button>
        </div>
    </header>
    <main tabindex="-1">
        <section class="house" id="world-section" aria-label="窗边工作室" hidden>
            <div class="world-stage" id="world-room"></div>
        </section>
        <section class="message paper" id="daily-insight-section">
            <div class="tag" id="speaker">小屋</div>
            <div class="speech">
                <button class="spirit" aria-label="点一下芽点"><canvas></canvas></button>
                <p id="line" aria-live="polite">正在翻阅记忆…</p>
            </div>
            <div class="choices">
                <button id="turn" aria-label="换一页" title="换一页" hidden>${symbol('turn')}<span hidden>重试</span></button>
                <button id="recent" aria-label="回到最近的你" title="回到最近的你" hidden>${symbol('recent')}</button>
                <button id="more" hidden>读全文</button>
                <button id="read" class="gold" hidden></button>
            </div>
        </section>
        <nav class="entrances" aria-label="探索小世界">
            <button data-open="list">${icon('book')}笔记本</button>
            <button data-open="memory">${icon('memory')}观察室</button>
            <button data-open="map">${icon('map')}关系图</button>
        </nav>
    </main>
    <footer>
        <button id="about"><span id="world-source">小屋说明</span><span id="last-updated"></span>　ⓘ</button>
        <span id="world-status" role="status"></span>
    </footer>
    <dialog aria-labelledby="heading" class="paper">
        <div class="bar">
            <button id="back"></button>
            <h2 id="heading" tabindex="-1"></h2>
            <button id="close" aria-label="关闭窗口并回到小屋" title="关闭窗口并回到小屋">×</button>
        </div>
        <section id="content"><div id="sheet"></div></section>
    </dialog>`;
    document.querySelector('#skip').onclick = () => document.querySelector('main').focus();
    const date = new Date();
    document.querySelector('.brand time').textContent =
        `${date.getMonth() + 1} 月 ${date.getDate()} 日　周${'日一二三四五六'[date.getDay()]}`;
}
