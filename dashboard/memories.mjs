// The only dates used here are the reported generation date, journal date and
// archived ISO week. In particular an old snapshot is not necessarily last week.
function withDate(label, value) {
    const date = typeof value === 'string' && value.match(/^\d{4}-\d{2}-\d{2}/)?.[0];
    return label + ' · AI' + (date ? ' · ' + date.replaceAll('-', '/') : '');
}

function lastWeek(now) {
    // Thursday determines the ISO year. Use calendar days even across DST.
    const day = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    day.setUTCDate(day.getUTCDate() - 7 + 4 - (day.getUTCDay() || 7));
    const year = day.getUTCFullYear();
    const week = 1 + Math.floor((day - Date.UTC(year, 0, 1)) / 604800000);
    return year + '-W' + String(week).padStart(2, '0');
}

export function homePages(data, now = new Date()) {
    const {summaries, notes, nodes} = data;
    const recent = notes.find(note => note.href);
    const empty = !data.stats?.total_notes && !data.profile && !nodes.length && !summaries && !notes.length;
    const first = {key: 'home', label: '小屋', empty, action: '打开观察室', href: '/#memory'};
    if (summaries?.daily_insight || summaries?.fallback) {
        first.label = withDate('最近的你', summaries.generated_at);
        first.body = summaries.fallback ? '这次未能生成观察，可以先看看最近的笔记。' : summaries.daily_insight;
        if (recent) {
            first.action = '翻一篇近期笔记';
            first.href = recent.href;
        }
    } else {
        first.body = data.failed.length ? '部分资料暂时无法读取，可以先浏览笔记本。' : empty
            ? '写下第一篇笔记后，运行 python run.py --analyze，让小屋认识你。'
            : '还没有每日观察，先去观察室看看吧。';
    }
    const previous = lastWeek(now);
    const weeks = nodes.filter(n => n.trigger === 'weekly' && n.description?.trim())
        .sort((a, b) => (b.iso_week || '').localeCompare(a.iso_week || ''))
        .map(n => ({
            key: 'week-' + (n.iso_week || n.archived_at),
            label: n.iso_week === previous ? '上周的记忆 · AI' : '那周的记忆 · AI · ' + (n.iso_week || '未知周'),
            body: n.description, action: '打开成长时间轴', href: '/#timeline',
        }));
    return {first, weeks};
}

function safeHref(href) {
    if (typeof href !== 'string') return;
    if (/^\/note-sections\/(section-[a-f0-9]{32}-[1-9]\d*)(?:#\1)?$/.test(href)) return href;
    // The graph already quotes legacy file paths. Do not double-encode them.
    if (/^\/ai_notes\/[^?#\\]+\.md$/.test(href)) {
        try {
            if (!decodeURIComponent(href).split('/').includes('..')) return href;
        } catch { /* Skip malformed legacy names. */ }
    }
}

export function graphPages({nodes, edges}) {
    const notes = [], pairs = [];
    const seen = new Set();
    for (const node of nodes) {
        for (const section of node.sections || []) {
            const body = section.summary?.trim();
            const href = safeHref(section.href);
            if (!body || !href || seen.has(body)) continue;
            seen.add(body);
            notes.push({
                key: 'note-' + (href.split('#')[1] || notes.length), label: withDate('翻到一篇旧笔记', node.date),
                body, action: '阅读这段笔记', href,
            });
        }
    }
    for (const edge of edges) {
        for (const record of edge.reasons || []) {
            const body = record.reason?.trim();
            const links = record.sections;
            if (!body || seen.has(body) || links?.length !== 2 || !links.every(s => safeHref(s.href))) continue;
            seen.add(body);
            pairs.push({
                key: 'pair-' + (links.every(s => s.href.includes('#'))
                    ? links.map(s => s.href.split('#')[1]).join('+') : pairs.length),
                label: '连起来了！ · AI', body,
                action: '看这两段', href: '/#observation', links, edge: [edge.source, edge.target],
            });
        }
    }
    return {notes, pairs};
}

function shuffle(items) {
    for (let i = items.length - 1; i > 0; --i) {
        const j = Math.floor(Math.random() * (i + 1));
        [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
}

// Draw without replacement. Lead with a section and a connection, then mix
// the remaining sections, connections and snapshots. No content in storage.
export function makeDeck({first, weeks}, {notes, pairs}, start) {
    const all = new Map([first, ...weeks, ...notes, ...pairs].map(card => [card.key, card]));
    let current = all.get(start) || first;
    let queue = [];
    function refill() {
        const other = card => card !== current;
        const sections = shuffle(notes.filter(other));
        const connections = shuffle(pairs.filter(other));
        const snapshots = weeks.filter(other);
        const lead = [current === first && snapshots.shift(), sections.pop(), connections.pop()].filter(Boolean);
        queue = lead.concat(shuffle([...sections, ...connections, ...snapshots]));
        if (current !== first || queue.length) queue.push(first);
    }
    return {
        current: () => current,
        lookup: key => all.get(key),
        multiple: all.size > 1,
        next() {
            if (!queue.length) refill();
            current = queue.shift() || first;
            return current;
        },
    };
}
