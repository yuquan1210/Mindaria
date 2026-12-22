import {symbol} from './icons.mjs';
import {$, text} from './shared.mjs';
import {memory, showObservation} from './observations.mjs';
import {showReader} from './reader.mjs';
import {showNoteBrowser} from './note-browser.mjs';
import {showGraph} from './note-graph.mjs';

const titles = {list: '笔记本', memory: '观察室', map: '关系图', reader: '笔记段落',
    file: '生成笔记', observation: '小屋手记', about: '窗边工作室'};

function route() {
    if (location.pathname === '/notes.html') return new URLSearchParams(location.search).get('file') ? 'file' : 'list';
    if (location.pathname === '/relationships.html') return 'map';
    if (location.pathname.startsWith('/note-sections/')) return 'reader';
    return {'#memory': 'memory', '#timeline': 'memory', '#about': 'about', '#observation': 'observation'}[location.hash];
}

export function mountPanel({reduced, loaded, suspend, initialReader, updateTitle, info, card, index}) {
    const dialog = $('dialog'), content = $('#content'), sheet = $('#sheet'), heading = $('#heading');
    let panelHeight = 0, resizeMotion, pageMotion, controller, graph, timer;
    // Retain data only for this reading session. Filtering and returning should
    // not repeatedly scan the vault, or change the order underneath the reader.
    const cache = {};
    let restoring = false, data;
    history.scrollRestoration = 'manual';

    // Resize only the frame. Read the current interpolated height on rapid switches.
    function resizePanel() {
        if (!dialog.open || dialog.classList.contains('closing')) return;
        const from = resizeMotion?.playState === 'running' ? dialog.getBoundingClientRect().height : panelHeight;
        resizeMotion?.cancel();
        panelHeight = dialog.getBoundingClientRect().height;
        if (!from || Math.abs(from - panelHeight) < 1 || reduced.matches) return;
        resizeMotion = dialog.animate({height: [from + 'px', panelHeight + 'px']},
            {duration: 260, easing: 'cubic-bezier(.22,.75,.24,1)'});
    }
    reduced.addEventListener('change', () => {
        if (reduced.matches) {
            resizeMotion?.cancel();
            pageMotion?.cancel();
        }
    });
    const observer = new ResizeObserver(resizePanel);
    observer.observe(sheet);

    function dispose() {
        clearTimeout(timer);
        controller?.abort();
        graph?.destroy();
        graph = null;
        pageMotion?.cancel();
    }

    const controls = () => [...sheet.querySelectorAll('button,a,summary,select,pre')];
    function save(target = document.activeElement) {
        if (restoring || dialog.classList.contains('closing')) return;
        const snapshot = {...history.state, turn: index(), y: scrollY};
        if (dialog.open) {
            snapshot.scroll = content.scrollTop;
            snapshot.open = [...sheet.querySelectorAll('details')].flatMap((el, i) => el.open ? [i] : []);
            snapshot.graph = graph?.snapshot();
            snapshot.focus = controls().indexOf(target);
        } else {
            snapshot.trigger = target?.dataset.open || target?.id;
        }
        history.replaceState(snapshot, '');
    }
    function scheduleSave() {
        if (restoring) return;
        clearTimeout(timer);
        timer = setTimeout(save, 100);
    }
    function push(href, extra, target) {
        if (dialog.classList.contains('closing')) return;
        save(target);
        const {depth = 0, fromHome = !route()} = history.state || {};
        history.pushState({depth: depth + 1, fromHome, inside: true, turn: index(), ...extra}, '', href);
        return true;
    }
    function navigate(href, extra = {}, target) {
        // Reloading the Markdown URL itself would replace the entire app with text/plain.
        if (href.startsWith('/ai_notes/')) href = '/notes.html?' + new URLSearchParams({file: href});
        if (push(href, extra, target)) render();
    }

    // Keep the pager mounted, including its keyboard focus. Only swap the rows.
    function paginate(href, button, replaceRows) {
        if (!push(href, {}, button)) return;
        const bottomGap = content.scrollHeight - content.scrollTop - content.clientHeight;
        replaceRows();
        content.scrollTop = content.scrollHeight - content.clientHeight - bottomGap;
        button.focus({preventScroll: true});
        save(button);
    }

    async function close(state) {
        if (!dialog.open) return;
        dialog.classList.add('closing');
        const fade = dialog.getAnimations().find(a => a.transitionProperty === 'opacity');
        if (fade) await fade.finished.catch(() => {});
        if (route()) return;
        resizeMotion?.cancel();
        panelHeight = 0;
        dispose();
        delete cache.catalog;
        delete cache.graph;
        dialog.close();
        updateTitle();
        dialog.classList.remove('closing');
        sheet.replaceChildren();
        suspend();
        const trigger = state.trigger && [...document.querySelectorAll('[data-open],main button,footer button')]
            .find(el => el.dataset.open === state.trigger || el.id === state.trigger);
        (trigger || $('[data-open=list]')).focus({preventScroll: true});
        window.scrollTo(0, state.y || 0);
    }

    function back(all = false) {
        if (dialog.classList.contains('closing')) return;
        const {depth, fromHome} = history.state || {};
        save();
        if (depth && (!all || fromHome)) {
            history.go(all ? -depth : -1);
            return;
        }
        const href = !all && route() === 'reader' ? '/notes.html' + location.search : '/';
        history.replaceState({turn: index(), inside: true}, '', href);
        render();
    }

    function changeTab(tab) {
        history.replaceState({...history.state, tab, scroll: 0, focus: tab, highlight: null}, '', tab === 2 ? '/#timeline' : '/#memory');
        render(true);
    }

    async function render(tabChange = false) {
        const state = history.state || {};
        const view = route();
        if (view || !dialog.open) dispose();
        else controller?.abort();
        restoring = true;
        if (!view) {
            await close(state);
            restoring = false;
            return;
        }
        const switching = dialog.open;
        controller = new AbortController();
        const {signal} = controller;
        const context = {cache, signal, navigate, paginate, state, save: scheduleSave};
        dialog.classList.remove('closing');
        dialog.classList.toggle('map', view === 'map');
        heading.textContent = titles[view];
        const previous = state.depth > 1 || (!state.fromHome && state.depth) || (view === 'reader' && !state.depth);
        const button = $('#back');
        button.title = previous ? '返回' : '返回小屋';
        button.setAttribute('aria-label', button.title);
        button.innerHTML = symbol(previous ? 'back' : 'home');
        const loading = text('p', '正在读取…', 'note-meta');
        loading.setAttribute('role', 'status');
        sheet.replaceChildren(loading);
        if (!switching) dialog.showModal();
        suspend();
        heading.focus({preventScroll: true});
        try {
            if (view === 'list') await showNoteBrowser(sheet, context);
            if (view === 'map') graph = await showGraph(sheet, context);
            if (view === 'reader' || view === 'file') {
                const initial = initialReader;
                initialReader = null;
                await showReader(sheet, signal, initial);
            }
            if (['memory', 'observation', 'about'].includes(view)) {
                data ??= await loaded;
                signal.throwIfAborted();
                sheet.replaceChildren();
                if (view === 'memory') memory(sheet, data, state.tab ?? (location.hash === '#timeline' ? 2 : 0), changeTab);
                if (view === 'about') info(sheet);
                if (view === 'observation') showObservation(sheet, card(state.turn), navigate);
            }
        } catch {
            if (signal.aborted) return;
            delete cache.catalog;
            delete cache.graph;
            const retry = text('button', '重新读取', 'soft');
            retry.onclick = () => render();
            sheet.replaceChildren(text('p', '暂时无法读取，资料可能已移动或连接中断。'), retry);
        }
        if (signal.aborted) return;
        if (view !== 'list') sheet.querySelectorAll('details').forEach((el, i) => { el.open = state.open?.includes(i) || false; });
        resizePanel();
        if (switching && !reduced.matches) {
            const page = (tabChange && $('.tab-page')) || sheet;
            pageMotion = page.animate({opacity: [.2, 1], transform: ['translateY(5px)', 'translateY(0)']},
                {duration: 190, easing: 'ease-out'});
        }
        const focus = typeof state.focus === 'string' ? sheet.querySelector(state.focus) : controls()[state.focus];
        focus?.focus({preventScroll: true});
        content.scrollTop = state.scroll || 0;
        if (view === 'memory' && state.highlight) {
            const match = [...sheet.querySelectorAll('[data-highlight]')]
                .find(item => item.dataset.highlight === state.highlight);
            if (match) {
                match.classList.add('from-house');
                if (state.scroll == null) match.scrollIntoView({block: 'center'});
            }
        }
        updateTitle();
        restoring = false;
    }

    $('#close').onclick = () => back(true);
    $('#back').onclick = () => back();
    dialog.oncancel = event => { event.preventDefault(); back(); };
    $('#about').onclick = () => navigate('/#about');
    $('.entrances').onclick = event => {
        const button = event.target.closest('button');
        if (button) navigate({map: '/relationships.html', memory: '/#memory', list: '/notes.html'}[button.dataset.open], {}, button);
    };
    sheet.onclick = event => {
        const a = event.target.closest('a[href]');
        if (!a || a.hasAttribute('data-file') || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate(a.pathname + a.search + a.hash, {}, a);
    };
    content.addEventListener('scroll', scheduleSave, true);
    sheet.addEventListener('toggle', scheduleSave, true);
    sheet.addEventListener('focusin', scheduleSave);
    window.addEventListener('popstate', () => render());
    window.addEventListener('pagehide', event => {
        save();
        if (!event.persisted) {
            observer.disconnect();
            dispose();
        }
    });
    render();
    return navigate;
}
