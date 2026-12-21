import {homePages, graphPages, makeDeck, activeTags} from './memories.mjs';
import {$, text, domains, domainLabels, fetchJson, formatNoteTitle, formatTime, noteHref} from './shared.mjs';
import {icon} from './icons.mjs';

const fields = ['summaries', 'stats', 'recent_notes', 'profile', 'roadmap'];

export async function loadData() {
    const data = {failed: []};
    const load = async (key, path) => {
        try {
            const url = new URL(path, location.origin);
            if (url.origin !== location.origin) throw Error();
            data[key] = await fetchJson(url.pathname, {signal: AbortSignal.timeout(5000)});
        } catch (error) {
            if (error.status !== 404) data.failed.push(key);
        }
    };
    await load('config', '/data/config.json');
    await Promise.all(fields.map(key => load(key, data.config?.data_files?.[key] || `/data/${key}.json`)));
    const notes = data.recent_notes?.notes;
    data.notes = Array.isArray(notes) ? notes.filter(Boolean).map(note => ({...note, href: noteHref(note.path)})) : [];
    const nodes = data.roadmap?.nodes;
    data.nodes = Array.isArray(nodes) ? nodes.filter(Boolean) : [];
    data.updated = data.summaries?.generated_at || data.stats?.generated_at || data.profile?.generated_at;
    return data;
}

async function loadPages(signal) {
    try {
        return graphPages(await fetchJson('/note-graph.json', {signal}));
    } catch {
        // Legacy catalogs can still provide summaries while the graph is unavailable.
        signal.throwIfAborted();
        const {notes} = await fetchJson('/note-catalog.json', {signal});
        // Catalog rows represent sections, not distinct dated notes. Don't
        // infer dormant topics from a partial projection.
        return graphPages({nodes: notes.map(n => ({
            date: n.journal_date,
            sections: [{summary: n.summary, href: n.section_id
                ? `/note-sections/${n.section_id}#${n.section_id}` : noteHref(n.path)}],
        })), edges: []});
    }
}

export function createObservations(data, initial, navigate, save, react, reduced) {
    const local = homePages(data);
    const recent = $('#recent');
    const line = $('#line'), turn = $('#turn'), more = $('#more'), read = $('#read');
    const speech = $('.speech'), message = $('.message'), house = $('.house');
    const main = $('main'), entrances = $('.entrances');
    const controller = new AbortController();
    const {signal} = controller;
    let current = local.first, deck, loading, heightMotion, textMotion;

    // Reserve the space actually used by the house, actions and entrances.
    // A float on narrow screens lets later lines use the space beneath the sprout.
    function measure() {
        const style = getComputedStyle(main);
        const reserved = main.offsetTop + parseFloat(style.paddingTop) + entrances.offsetHeight
            + (house.hidden ? 0 : house.offsetHeight + parseFloat(getComputedStyle(house).marginBottom))
            + parseFloat(style.rowGap) * (house.hidden ? 1 : 2)
            + message.offsetHeight - speech.offsetHeight;
        const lineHeight = parseFloat(getComputedStyle(line).lineHeight);
        const lines = Math.max(2, Math.floor((innerHeight - reserved - 8) / lineHeight));
        line.style.maxHeight = Math.ceil(lines * lineHeight) + 'px';
        more.hidden = line.scrollHeight <= line.clientHeight + 1 || !!current.links;
    }

    function show(card, animate = false) {
        const from = speech.getBoundingClientRect().height;
        heightMotion?.cancel();
        textMotion?.cancel();
        current = card;
        $('#speaker').textContent = card.label;
        line.replaceChildren(text('span', card.body));
        line.firstChild.id = card.empty ? 'empty-state' : 'daily-insight-text';
        recent.hidden = card === local.first;
        turn.hidden = deck ? !deck.multiple : card.empty;
        read.hidden = !card.action;
        read.textContent = card.action ? card.action + ' ▸' : '';
        measure();
        if (!animate || reduced.matches) return;
        const to = speech.getBoundingClientRect().height;
        if (Math.abs(from - to) > 1) {
            heightMotion = speech.animate({height: [from + 'px', to + 'px']},
                {duration: 260, easing: 'cubic-bezier(.22,.75,.24,1)'});
        }
        textMotion = line.animate({opacity: [.15, 1]}, {duration: 190});
    }

    read.onclick = () => navigate(current.href, current.highlight ? {tab: current.tab, highlight: current.highlight} : {});

    function showRetry(failed) {
        const label = failed ? '加载失败，重试换页' : '换一页';
        turn.querySelector('span').hidden = !failed;
        turn.title = label;
        turn.setAttribute('aria-label', label);
    }

    async function prepare(key) {
        if (deck) return;
        if (!loading) {
            turn.setAttribute('aria-busy', 'true');
            loading = loadPages(AbortSignal.any([signal, AbortSignal.timeout(10000)]))
                .then(items => { deck = makeDeck(local, items, key); })
                .catch(() => {
                    if (signal.aborted) return;
                    if (local.weeks.length || local.angles.length || local.discoveries.length) {
                        deck = makeDeck(local, {notes: [], pairs: []}, key);
                    } else showRetry(true);
                })
                .finally(() => {
                    loading = null;
                    turn.removeAttribute('aria-busy');
                });
        }
        await loading;
    }

    turn.onclick = async () => {
        react();
        if (!deck) await prepare(current.key);
        if (!deck || signal.aborted || $('dialog').open) return;
        showRetry(false);
        show(deck.next(), true);
        save();
    };
    recent.onclick = () => {
        show(deck.home(), true);
        turn.focus({preventScroll: true});
        save();
    };
    more.onclick = () => navigate('/#observation');
    $('#last-updated').textContent = data.updated ? ' · 分析于 ' + formatTime(data.updated) : '';
    const observer = new ResizeObserver(measure);
    for (const element of [house, entrances, $('.choices'), $('.site-header')]) observer.observe(element);
    window.addEventListener('resize', measure, {signal});
    reduced.addEventListener('change', () => {
        heightMotion?.cancel();
        textMotion?.cancel();
    }, {signal});
    show(current);
    const ready = initial && initial !== 'home' ? prepare(initial).then(() => {
        if (deck && !signal.aborted) show(deck.current());
    }) : Promise.resolve();
    return {
        ready, index: () => current.key, current: key => deck?.lookup(key) ?? current,
        destroy() {
            controller.abort();
            heightMotion?.cancel();
            textMotion?.cancel();
            observer.disconnect();
        },
    };
}

export function showObservation(sheet, card, navigate) {
    sheet.append(text('small', card.label), text('p', card.body, 'prose'));
    if (!card.links) return;
    for (const section of card.links) {
        const link = text('a', formatNoteTitle(section) + ' ›', 'line');
        link.href = section.href;
        sheet.append(link);
    }
    const map = text('button', '在关系图查看', 'soft');
    map.onclick = () => navigate('/relationships.html', {graph: {edge: card.edge}});
    sheet.append(map);
}

function portrait(page, data) {
    const {profile, notes} = data;
    const card = text('div', '', 'portrait');
    card.innerHTML = icon('memory');
    const description = profile?.mbti_description?.trim() || '积累一些记忆后，这里会呈现你的性格与状态。';
    const body = text('p', description);
    body.id = 'profile-text';
    card.append(text('small', profile?.generated_at ? 'AI 侧写 · 生成于 ' + formatTime(profile.generated_at) : 'AI 侧写'), body);
    if (profile?.mbti_description && !profile.fallback) {
        const count = data.stats?.total_notes;
        const scope = Number.isInteger(count) && count > 0 ? '已处理 ' + count + ' 篇笔记。' : '';
        card.append(text('small', scope + '这是一种推测，偶尔做过的事未必是习惯。', 'inference'));
    }
    page.append(card);
    if (profile?.fallback) page.append(text('p', '侧写生成失败。检查终端提示后重新运行 python run.py --analyze。'));
    page.append(text('h3', '回看最近的笔记'), text('small', '按处理顺序列出。优先显示原笔记文件名中的日期。'));
    const list = text('div', '');
    list.id = 'recent-notes-list';
    for (const note of notes) {
        const row = text(note.href ? 'a' : 'div', '', 'line');
        const date = String(note.filename || '').match(/^(\d{4}-\d\d-\d\d)(?!\d)/)?.[1];
        const day = Date.parse(date);
        const time = Number.isFinite(day) && new Date(day).toISOString().startsWith(date)
            ? date : '处理于 ' + formatTime(note.processed_at);
        const category = domainLabels[note.category] || note.category || '';
        if (note.href) row.setAttribute('href', note.href);
        row.append(text('small', time, time === date ? 'journal-date' : ''), text('b', formatNoteTitle(note)), text('small', category), note.href ? '›' : '');
        list.append(row);
    }
    if (!notes.length) list.append(text('p', '还没有近期笔记。'));
    page.append(list);
}

function domainsPage(page, {summaries}) {
    page.append(text('small', summaries?.generated_at ? 'AI 观察 · 生成于 ' + formatTime(summaries.generated_at) : 'AI 观察'));
    if (summaries?.fallback) page.append(text('p', '观察生成失败。检查终端提示后重新运行 python run.py --analyze。'));
    const tags = text('ul', '');
    tags.id = 'active-tags-list';
    for (const [tag, info] of activeTags(summaries)) {
        const item = text('li', '#' + tag + ' ');
        item.dataset.highlight = 'tag-' + tags.childElementCount;
        item.append(text('span', info.count + ' 篇', 'tag-count'));
        tags.append(item);
    }
    if (tags.childElementCount) page.append(text('h3', '活跃标签'), tags);
    const list = text('dl', '');
    list.id = 'domain-list';
    for (const domain of domains) {
        const term = text('dt', domainLabels[domain]);
        term.dataset.highlight = 'domain-' + domain;
        list.append(term, text('dd', summaries?.domain_summaries?.[domain] || '暂时没有观察。'));
    }
    page.append(list);
}

function timeline(page, {nodes}) {
    const list = text('ol', '');
    list.id = 'roadmap-list';
    for (const node of nodes) {
        const item = text('li', '');
        const type = node.trigger === 'weekly' ? '周快照' : '记忆压缩';
        item.append(text('small', `${node.iso_week || ''} · ${type}`),
            text('p', node.description), text('small', `${formatTime(node.archived_at)} 归档 · 累计 ${node.note_count_at_time ?? '–'} 篇`));
        if (Array.isArray(node.tags) && node.tags.length) item.append(text('div', node.tags.join(' · '), 'note-meta'));
        list.append(item);
    }
    if (!nodes.length) page.append(text('p', '跨周运行或记忆压缩后，这里会留下阶段记录。'));
    page.append(list);
}

export function memory(sheet, data, tab, change) {
    const tabs = text('div', '', 'filters');
    ['性格侧写', '五域观察', '成长时间轴'].forEach((label, i) => {
        const button = text('button', label);
        button.dataset.pick = i;
        button.setAttribute('aria-pressed', tab === i);
        button.onclick = () => change(i);
        tabs.append(button);
    });
    const page = text('div', '', 'tab-page');
    sheet.append(tabs, page);
    [portrait, domainsPage, timeline][tab](page, data);
    if (data.failed.length) {
        const retry = text('button', '部分资料读取失败，重新加载', 'soft');
        retry.onclick = () => location.reload();
        sheet.append(retry);
    }
}
