import { symbol } from './icons.mjs';
import { createGraphCanvas } from './graph-canvas.mjs';
import { domainLabels, fetchJson, formatNoteTitle, text } from './shared.mjs';

export async function showGraph(sheet, {cache, signal, state, save}) {
    sheet.innerHTML = `<div id="note-graph" class="page-width journal graph-page">
        <header class="graph-heading">
            <p id="graph-status" class="note-meta" role="status">正在加载笔记关系…</p>
        </header>
        <div class="graph-workspace" hidden>
            <div class="graph-board">
                <div class="graph-legend" aria-hidden="true">
                    <span><i></i>有已核验关联</span><span><i></i>暂无关联</span>
                </div>
                <div class="graph-tools" aria-label="图形缩放" role="group">
                    <button type="button" data-zoom="out" aria-label="缩小" title="缩小">−</button>
                    <button type="button" data-zoom="in" aria-label="放大" title="放大">+</button>
                    <button type="button" data-zoom="fit" aria-label="适应画布" title="适应画布">${symbol('fit')}</button>
                </div>
                <canvas id="graph-canvas" aria-hidden="true"></canvas>
            </div>
            <aside class="graph-inspector" aria-label="笔记和关联详情">
                <div class="graph-locator">
                    <label for="graph-note-select">定位笔记</label>
                    <select id="graph-note-select"></select>
                </div>
                <div id="graph-detail"></div>
            </aside>
        </div>
    </div>`;
    const data = cache.graph ?? await fetchJson('/note-graph.json', {signal});
    signal.throwIfAborted();
    cache.graph = data;
    return start(data, state, save);
}

function noteLink(section) {
    const link = text('a', formatNoteTitle(section));
    const query = new URLSearchParams(location.search);
    const url = new URL(section.href, location.href);
    if (url.pathname.startsWith('/note-sections/')) {
        for (const key of ['domain', 'subcategory', 'page']) {
            if (query.has(key)) url.searchParams.set(key, query.get(key));
        }
    }
    if (url.origin !== location.origin || !/^\/(note-sections|ai_notes)\//.test(url.pathname)) return link;
    link.href = url.pathname + url.search + url.hash;
    return link;
}

function showNote(details, node, adjacency, nodeById, select) {
    details.append(text('h2', node.title));
    const groups = new Set(node.sections.map(section => domainLabels[section.category] || section.category));
    const metadata = [node.date === node.title ? '' : node.date, ...groups].filter(Boolean);
    if (metadata.length) details.append(text('p', metadata.join(' · '), 'note-meta'));
    if (!node.sections.length) {
        details.append(text('p', '这篇笔记尚无分析摘要。', 'graph-hint'));
        return;
    }

    const edges = adjacency.get(node.id);
    const summaries = document.createElement('ul');
    summaries.className = 'graph-detail-list';
    for (const section of node.sections) {
        const row = document.createElement('li');
        row.append(noteLink(section));
        if (section.subcategory) row.append(text('span', section.subcategory, 'note-meta graph-subcategory'));
        if (section.summary) row.append(text('p', section.summary));
        summaries.append(row);
    }

    if (edges.length) {
        details.append(text('small', '关联笔记 · 选择查看段落与理由'));
        const list = document.createElement('ul');
        list.className = 'graph-related';
        const neighbors = edges.map(edge => ({ edge, note: nodeById.get(edge.source === node.id ? edge.target : edge.source) }));
        neighbors.sort((a, b) => a.note.title.localeCompare(b.note.title));
        for (const { edge, note } of neighbors) {
            const row = document.createElement('li');
            const button = text('button', note.title);
            button.title = '查看关联理由';
            button.type = 'button';
            button.addEventListener('click', () => {
                select({ kind: 'edge', value: edge });
                details.querySelector('h2')?.focus();
            });
            row.append(button);
            list.append(row);
        }
        details.append(list);
    } else {
        details.append(text('p', '这篇笔记暂无已核验的关联。', 'graph-hint'));
    }
    details.append(text('small', 'AI 整理 · ' + node.sections.length + ' 个段落'), summaries);
}

function showEdge(details, edge, nodeById) {
    const heading = text('h2', '关联理由');
    heading.tabIndex = -1;
    details.append(heading, text('p', `${nodeById.get(edge.source).title} 与 ${nodeById.get(edge.target).title}`, 'note-meta'));
    const reasons = document.createElement('ul');
    reasons.className = 'graph-detail-list';
    for (const record of edge.reasons) {
        const row = document.createElement('li');
        row.append(noteLink(record.sections[0]), document.createTextNode(' ↔ '), noteLink(record.sections[1]),
                   text('p', record.reason));
        reasons.append(row);
    }
    details.append(reasons);
}

function start({ nodes, edges }, state, save) {
    const status = document.getElementById('graph-status');
    const workspace = document.querySelector('.graph-workspace');
    const picker = document.getElementById('graph-note-select');
    const details = document.getElementById('graph-detail');
    const query = new URLSearchParams(location.search);
    if (!nodes.length) {
        status.textContent = '暂无可显示的笔记。';
        return;
    }
    status.textContent = `${nodes.length} 篇笔记 · ${edges.length} 条已核验关联`;
    workspace.hidden = false;
    const nodeById = new Map(nodes.map(node => [node.id, node]));
    picker.append(new Option('选择笔记', ''));
    const ordered = [...nodes].sort((a, b) => (b.date || '').localeCompare(a.date || '') || a.title.localeCompare(b.title));
    for (const node of ordered) picker.append(new Option(node.title, node.id));

    let pinned;
    let hovered;
    let rendered;
    const graph = createGraphCanvas(document.getElementById('graph-canvas'), { nodes, edges }, {
        hover(item) { hovered = item; update(); },
        select: pin, changed: save,
    });

    function update() {
        const shown = hovered || pinned || null;
        if (rendered?.value === shown?.value && rendered !== undefined) return;
        rendered = shown;
        graph.setActive(shown);
        details.replaceChildren();
        if (shown?.kind === 'node') showNote(details, shown.value, graph.adjacency, nodeById, pin);
        else if (shown?.kind === 'edge') showEdge(details, shown.value, nodeById);
        else details.append(text('p', '选一篇笔记，看看和它相连的日子。点选节点或从列表定位。', 'graph-hint'));
        details.scrollTop = 0;
    }

    function pin(item) {
        hovered = null;
        pinned = item;
        picker.value = item?.kind === 'node' ? item.value.id : '';
        update();
        save();
    }

    function openNode(id) {
        const node = nodeById.get(id);
        pin(node ? { kind: 'node', value: node } : null);
        if (node) graph.locate(id);
    }

    picker.addEventListener('change', () => openNode(picker.value));
    document.querySelector('[data-zoom="in"]').addEventListener('click', () => graph.zoom(1.3));
    document.querySelector('[data-zoom="out"]').addEventListener('click', () => graph.zoom(1 / 1.3));
    document.querySelector('[data-zoom="fit"]').addEventListener('click', graph.fit);
    const saved = state.graph;
    if (saved?.edge) {
        const edge = edges.find(item => item.source === saved.edge[0] && item.target === saved.edge[1]);
        pin(edge ? {kind: 'edge', value: edge} : null);
    } else openNode(saved ? saved.node : query.get('note'));
    if (saved) {
        graph.restore(saved.view);
        details.scrollTop = saved.scroll;
    }
    return {
        destroy: graph.destroy,
        snapshot: () => ({
            view: graph.snapshot(), scroll: details.scrollTop,
            node: picker.value,
            edge: pinned?.kind === 'edge' ? [pinned.value.source, pinned.value.target] : null,
        }),
    };
}
