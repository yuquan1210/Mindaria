import {domains, domainLabels} from './shared.mjs';

// The only dates used here are the reported generation date, journal date and
// archived ISO week. In particular an old snapshot is not necessarily last week.
function withDate(label, value) {
    const date = typeof value === 'string' && value.match(/^\d{4}-\d{2}-\d{2}/)?.[0];
    return label + (date ? ' · ' + date.replaceAll('-', '/') : '');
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
    const empty = !data.stats?.total_notes && !data.profile?.mbti_description && !nodes.length
        && !summaries?.daily_insight && !summaries?.fallback && !notes.length;
    const first = {key: 'home', label: '小屋', empty};
    if (summaries?.daily_insight || summaries?.fallback) {
        first.label = withDate('最近的你 · AI 生成', summaries.generated_at);
        first.body = summaries.fallback ? '这次未能生成观察，可以先看看最近的笔记。' : summaries.daily_insight;
    } else {
        const failed = data.failed.length > 0;
        first.action = failed ? '打开笔记本' : empty ? '如何开始' : '打开观察室';
        first.href = failed ? '/notes.html' : empty ? '/#about' : '/#memory';
        first.body = failed ? '部分资料暂时无法读取，可以先浏览笔记本。' : empty
            ? '还没有分析结果。把 Markdown 笔记放进 raw_notes/，配置好模型后运行 python run.py --analyze。'
            : '还没有每日观察，先去观察室看看吧。';
    }
    const previous = lastWeek(now);
    const weeks = nodes.filter(n => n.trigger === 'weekly' && n.description?.trim())
        .sort((a, b) => (b.iso_week || '').localeCompare(a.iso_week || ''))
        .map(n => ({
            key: 'week-' + (n.iso_week || n.archived_at),
            label: n.iso_week === previous ? '上周的记忆' : '那周的记忆 · ' + (n.iso_week || '未知周'),
            body: n.description, action: '成长时间轴', href: '/#timeline',
        }));
    const angles = [];
    if (!summaries?.fallback) {
        domains.forEach(domain => {
            const body = summaries?.domain_summaries?.[domain]?.trim();
            if (body) angles.push({
                key: 'domain-' + domain, label: '换个角度看你 · ' + domainLabels[domain],
                body, action: '看五域观察', href: '/#memory', tab: 1, highlight: 'domain-' + domain,
            });
        });
    }
    const discoveries = activeTags(summaries).map(([tag, info], index) => ({
        key: 'tag-' + index, label: '一个小发现',
        body: `你的笔记里，已经有 ${info.count} 篇和 #${tag} 有关。`,
        action: '看活跃标签', href: '/#memory', tab: 1, highlight: 'tag-' + index,
    }));
    return {first, weeks, angles, discoveries};
}

export function activeTags(summaries) {
    return Object.entries(summaries?.tag_candidates || {}).filter(([tag, info]) =>
        tag.trim() && info?.status === 'active' && Number.isInteger(info.count) && info.count > 0);
}

// A quiet vault alone is not evidence that a particular interest faded.
// Index subcategories across domains, including entries without a usable link.
function dormantTopics(nodes, now) {
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const latest = new Map(), uncertain = new Set(), dates = [];
    for (const {date, sections} of nodes) {
        const day = /^\d{4}-\d{2}-\d{2}$/.test(date) ? Date.parse(date) : NaN;
        const dated = day <= today && new Date(day).toISOString().slice(0, 10) === date;
        if (dated && sections?.length) dates.push(day);
        for (const section of sections || []) {
            const topic = section.subcategory?.trim();
            if (!topic) continue;
            if (!dated) uncertain.add(topic);
            else if (!latest.has(topic) || latest.get(topic).day < day) {
                latest.set(topic, {day, date, href: safeHref(section.href)});
            }
        }
    }
    const recentNotes = 5;
    const minimumAge = 90;
    if (dates.length <= recentNotes) return [];
    const cutoff = dates.sort((a, b) => b - a)[recentNotes - 1];
    const cards = [];
    for (const [topic, {day, date, href}] of latest) {
        const age = (today - day) / 86400000;
        if (!href || uncertain.has(topic) || age < minimumAge || day >= cutoff) continue;
        cards.push({
            key: 'quiet-' + cards.length, label: withDate('好久不见', date),
            body: `还记得「${topic}」吗？这一类里最近的一篇笔记，写在 ${age} 天前。`,
            action: '重读那一段', href,
        });
    }
    return cards;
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

export function graphPages({nodes, edges}, now = new Date()) {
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
                label: '连起来了！', body,
                action: '看这两段', href: '/#observation', links, edge: [edge.source, edge.target],
            });
        }
    }
    return {notes, pairs, quiet: dormantTopics(nodes, now)};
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
export function makeDeck({first, weeks, angles, discoveries}, {notes, pairs, quiet = []}, start) {
    const all = new Map([first, ...weeks, ...notes, ...pairs, ...angles, ...quiet, ...discoveries]
        .map(card => [card.key, card]));
    let current = all.get(start) || first;
    let queue = [];
    function refill() {
        const other = card => card !== current;
        const sections = shuffle(notes.filter(other));
        const connections = shuffle(pairs.filter(other));
        const snapshots = weeks.filter(other);
        const extras = [angles, quiet, discoveries].map(group => shuffle(group.filter(other)));
        const lead = [current === first && snapshots.shift(), sections.pop(), connections.pop(),
            ...extras.map(group => group.pop())].filter(Boolean);
        queue = lead.concat(shuffle([...sections, ...connections, ...snapshots, ...extras.flat()]));
        if (current !== first || queue.length) queue.push(first);
    }
    return {
        current: () => current,
        lookup: key => all.get(key),
        multiple: all.size > 1,
        home() {
            current = first;
            if (queue[0] === first) queue.shift();
            return first;
        },
        next() {
            if (!queue.length) refill();
            current = queue.shift() || first;
            return current;
        },
    };
}
