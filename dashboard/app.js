import {$, brandName, fetchJson, text} from './shared.mjs';
import {mountShell} from './shell.mjs';
import {icon} from './icons.mjs';
import {garden} from './garden/index.mjs';
import {createObservations, loadData} from './observations.mjs';
import {mountPanel} from './panel.mjs';

// Keep the original visit key so returning users still go straight to the room.
const entered = 'mindoria-entered';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let scene, observations, outside, opening, disposed = false;
let initialReader = $('.note-document');

function firstVisit() {
    if (location.hash === '#welcome') return true;
    if (location.hash || !['/', '/index.html'].includes(location.pathname) || history.state?.inside) return false;
    if (performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return false;
    try { return !localStorage.getItem(entered); }
    catch { return true; }
}

function control(button, label, name) {
    if (button.dataset.icon === name) return;
    button.title = label;
    button.dataset.icon = name;
    button.setAttribute('aria-label', label);
    button.innerHTML = icon(name);
}

function theme() {
    const dark = document.documentElement.classList.contains('night');
    document.querySelectorAll('[data-theme-toggle]').forEach(button =>
        control(button, dark ? '切换到浅色' : '切换到深色', dark ? 'sun' : 'moon'));
    outside?.refresh();
}

function playback() {
    outside?.update();
    if (!scene) return;
    const stop = reduced.matches || $('dialog').open || document.hidden || opening;
    if (stop) scene.renderer.pause();
    else scene.renderer.resume();
    $('#world-status').textContent = (scene.generated ? '记忆场景' : '示例场景') + (stop ? '已暂停' : '循环播放中');
}

async function startWorld(runtime) {
    const world = runtime?.pixel_world;
    if (!world?.enabled || world.renderer !== 'pixel_world') {
        $('#world-source').textContent = world?.enabled === false ? '房间已关闭' : '房间暂不可用';
        return;
    }
    try {
        const {showWorld} = await import('./world/dashboard.mjs');
        $('#world-status').textContent = '正在加载场景…';
        scene = await showWorld(world.fixture);
        if (disposed) scene?.renderer.destroy();
        else playback();
    } catch {
        $('#world-source').textContent = '房间暂不可用';
    }
}

function updateTitle() {
    const sectionTitle = $('.note-reader-section h1')?.textContent;
    const title = sectionTitle || $('#heading').textContent;
    const brand = $('#dashboard-title').textContent;
    document.title = $('dialog').open ? title + ' · ' + brand : brand + ' · 一个由你构成的小世界。';
}

function enter() {
    opening = false;
    document.body.classList.remove('opening');
    history.replaceState({...history.state, inside: true}, '');
    outside?.destroy();
    outside = garden(false, reduced);
    playback();
    let runtimeTitle;
    function title(value) {
        const label = typeof value === 'string' && value.trim() && value !== 'Mindraft' ? value : brandName;
        $('#dashboard-title').textContent = label;
        updateTitle();
    }

    fetchJson('/runtime-config.json', {signal: AbortSignal.timeout(5000)}).catch(() => null).then(runtime => {
        runtimeTitle = runtime?.dashboard_title;
        if (runtimeTitle) title(runtimeTitle);
        startWorld(runtime);
    });
    const loaded = loadData().then(data => {
        title(runtimeTitle || data.config?.dashboard_title);
        observations = createObservations(data, history.state?.turn, navigate, remember, outside.touch, reduced);
        return observations.ready.then(() => data);
    });
    const index = () => observations?.index() ?? history.state?.turn ?? 0;
    function remember() {
        history.replaceState({...history.state, turn: index()}, '');
    }
    const navigate = mountPanel({
        reduced, loaded, suspend: playback, initialReader, updateTitle, index, card: key => observations.current(key),
        info(sheet) {
            sheet.append(text('small', $('#world-source').textContent + $('#last-updated').textContent),
                text('p', scene?.description || $('#world-status').textContent || $('#world-source').textContent));
            if ($('#empty-state')) {
                sheet.append(text('h3', '第一次分析'),
                    text('p', '按 README 设置 config.yml 中的笔记库路径。在库内的 raw_notes/ 直接放入一篇 .md 笔记，正文至少 20 个有效字符。'),
                    text('p', '在项目目录激活虚拟环境，加载模型密钥后运行 python run.py --analyze。笔记和记忆会发送给所选模型服务，可能计费。'),
                    text('p', '完成后刷新本页。只想浏览时运行 python run.py --dashboard，无需密钥。'));
            } else {
                sheet.append(text('p', '观察和侧写由 AI 根据记忆生成，可能有误。生成日期与写作日期可能不同。点圆箭头翻页，打开段落可找到原笔记文件名。'));
            }
        },
    });
    initialReader = null;
    $('#dashboard-title').onclick = event => {
        event.preventDefault();
        remember();
        history.replaceState(history.state, '', '/#welcome');
        location.reload();
    };
}

function legacyLink() {
    if (location.hash !== '#note-browser') return false;
    location.replace('/notes.html' + location.search);
    return true;
}

if (!legacyLink()) {
    mountShell();
    theme();
    opening = firstVisit();
    if (opening) {
        document.body.classList.add('opening');
        outside = garden(true, reduced);
        $('.arrival a').onclick = event => {
            event.preventDefault();
            try { localStorage.setItem(entered, '1'); } catch { /* This visit still works. */ }
            history.replaceState(history.state, '', '/');
            enter();
            $('#dashboard-title').focus({preventScroll: true});
            scrollTo(0, 0);
        };
    } else enter();
    document.addEventListener('themechange', theme);
    window.addEventListener('hashchange', legacyLink);
    document.addEventListener('visibilitychange', playback);
    reduced.addEventListener('change', playback);
    window.addEventListener('resize', () => outside.refresh());
    window.addEventListener('scroll', () => outside.clear(), {passive: true});
    const roomSize = new ResizeObserver(() => outside.refresh());
    roomSize.observe($('#world-section'));
    window.addEventListener('pagehide', event => {
        if (event.persisted) return;
        disposed = true;
        roomSize.disconnect();
        outside.destroy();
        observations?.destroy();
        scene?.renderer.destroy();
    });
}
