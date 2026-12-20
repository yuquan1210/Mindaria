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

function pages(data) {
    const pages = [];
    const {summaries, notes, nodes} = data;
    const available = notes.filter(note => note.href);
    const recent = available[0];
    if (summaries?.daily_insight || summaries?.fallback) {
        pages.push({
            label: `AI 观察 · ${formatTime(summaries.generated_at)}`,
            body: summaries.fallback ? '这次未能生成观察，可以先看看最近的笔记。' : summaries.daily_insight,
            action: recent ? '翻一篇近期笔记' : '打开观察室',
            href: recent?.href || '/#memory',
        });
    }
    const weekly = nodes.filter(node => node.trigger === 'weekly' && node.description)
        .sort((a, b) => (Date.parse(b.archived_at) || 0) - (Date.parse(a.archived_at) || 0))[0];
    if (weekly) pages.push({
        label: `AI 周快照 · ${weekly.iso_week || formatTime(weekly.archived_at)}`,
        body: weekly.description, action: '打开成长时间轴', href: '/#timeline',
    });
    const older = available.at(-1);
    if (older) pages.push({
        label: `AI 整理 · ${formatTime(older.processed_at)}`,
        body: formatNoteTitle(older), action: '阅读这篇笔记', href: older.href,
    });
    if (!pages.length) {
        const empty = !data.stats?.total_notes && !data.profile && !nodes.length && !data.summaries;
        pages.push({
            label: '小屋',
            body: data.failed.length ? '部分资料暂时无法读取，可以先浏览笔记本。' : empty
                ? '写下第一篇笔记后，运行 python run.py --analyze，让小屋认识你。'
                : '还没有每日观察，先去观察室看看吧。',
            empty, action: '打开观察室', href: '/#memory',
        });
    }
    return pages;
}

export function createObservations(data, initial, navigate, save) {
    const cards = pages(data);
    let index = initial < cards.length ? initial : 0;
    const line = $('#line');
    function measure() {
        $('#more').hidden = line.scrollHeight <= line.clientHeight + 1;
    }
    function flip() {
        const card = cards[index];
        $('#speaker').textContent = card.label;
        line.replaceChildren(text('span', card.body));
        line.firstChild.id = card.empty ? 'empty-state' : 'daily-insight-text';
        $('#turn').hidden = cards.length === 1;
        $('#read').hidden = false;
        $('#read').textContent = card.action + ' ▸';
        $('#read').onclick = () => navigate(card.href);
        measure();
    }
    $('#turn').onclick = () => {
        index = (index + 1) % cards.length;
        flip();
        save();
    };
    $('#more').onclick = () => navigate('/#observation');
    $('#last-updated').textContent = data.updated ? ' · 更新于 ' + formatTime(data.updated) : '';
    const observer = new ResizeObserver(measure);
    observer.observe(line);
    flip();
    return {index: () => index, current: () => cards[index], destroy: () => observer.disconnect()};
}

function portrait(page, data) {
    const {profile, notes} = data;
    const card = text('div', '', 'portrait');
    card.innerHTML = icon('memory');
    const copy = text('div', '');
    const description = profile?.mbti_description;
    const paragraphs = String(description || '积累一些记忆后，这里会呈现你的性格与状态。').split(/\n+/).filter(Boolean);
    // Keep the portrait compact even for a single long paragraph.
    const first = paragraphs.shift() || '暂时没有侧写。';
    const opening = first.length > 75 && first.match(/^.{1,74}?[。！？]/u)?.[0];
    if (opening) paragraphs.unshift(first.slice(opening.length));
    const intro = text('p', opening || first);
    intro.id = 'profile-text';
    copy.append(text('small', 'AI 侧写 · ' + formatTime(profile?.generated_at)), intro);
    card.append(copy);
    page.append(card);
    if (profile?.fallback) page.append(text('p', '本次侧写生成失败，仅供参考。'));
    for (const paragraph of paragraphs) page.append(text('p', paragraph));
    page.append(text('h3', '回看最近的笔记'), text('small', 'AI 整理，按处理时间列出，供你自行对照。'));
    const list = text('div', '');
    list.id = 'recent-notes-list';
    for (const note of notes) {
        const row = text(note.href ? 'a' : 'div', '', 'line');
        const time = formatTime(note.processed_at);
        const category = domainLabels[note.category] || note.category || '';
        if (note.href) row.setAttribute('href', note.href);
        row.append(text('small', time), text('b', formatNoteTitle(note)), text('small', category), note.href ? '›' : '');
        list.append(row);
    }
    if (!notes.length) list.append(text('p', '还没有近期笔记。'));
    page.append(list);
}

function domainsPage(page, {summaries}) {
    page.append(text('small', `AI 观察 · ${formatTime(summaries?.generated_at)}`));
    if (summaries?.fallback) page.append(text('p', '本次观察生成失败，仅供参考。'));
    const tags = text('ul', '');
    tags.id = 'active-tags-list';
    for (const [tag, info] of Object.entries(summaries?.tag_candidates || {})) {
        if (info?.status !== 'active') continue;
        const item = text('li', '#' + tag + ' ');
        item.append(text('span', info.count + ' 篇', 'tag-count'));
        tags.append(item);
    }
    if (tags.childElementCount) page.append(text('h3', '活跃标签'), tags);
    const list = text('dl', '');
    list.id = 'domain-list';
    for (const domain of domains) {
        list.append(text('dt', domainLabels[domain]), text('dd', summaries?.domain_summaries?.[domain] || '暂时没有观察。'));
    }
    page.append(list);
}

function timeline(page, {nodes}) {
    const list = text('ol', '');
    list.id = 'roadmap-list';
    for (const node of nodes) {
        const item = text('li', '');
        const type = node.trigger === 'weekly' ? '周快照' : '记忆压缩';
        item.append(text('small', `${node.iso_week || ''} · AI ${type}`),
            text('p', node.description), text('small', `${formatTime(node.archived_at)} 归档 · 累计 ${node.note_count_at_time ?? '–'} 篇`));
        if (Array.isArray(node.tags) && node.tags.length) item.append(text('div', node.tags.join(' · '), 'note-meta'));
        list.append(item);
    }
    if (!nodes.length) page.append(text('p', '跨周运行或记忆压缩后，这里会留下阶段记录。'));
    page.append(list);
}

export function memory(sheet, data, tab, change) {
    const tabs = text('div', '', 'filters');
    ['最近的我', '五域观察', '成长时间轴'].forEach((label, i) => {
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
