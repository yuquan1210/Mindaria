import {domainLabels, domains, fetchJson, formatNoteTitle, noteHref} from './shared.mjs';
import {showBody} from './reader.mjs';

const PAGE_SIZE = 50;

function setOptions(select, allLabel, values) {
    select.replaceChildren(new Option(allLabel, ''));
    for (const [value, label] of values) {
        select.append(new Option(label, value));
    }
}

function makeNoteRow(note, search, signal) {
    const row = document.createElement('li');
    const details = document.createElement('details');
    const heading = document.createElement('summary');
    const title = document.createElement('strong');
    title.textContent = formatNoteTitle(note);
    const meta = document.createElement('span');
    meta.className = 'note-meta';
    const category = [domainLabels[note.category], note.subcategory].filter(Boolean).join(' / ');
    meta.append(category);
    if (note.journal_date) {
        const time = document.createElement('time');
        time.dateTime = time.textContent = note.journal_date;
        meta.append(' · ', time);
    }
    heading.append(title, meta);
    if (note.summary) {
        const excerpt = document.createElement('span');
        excerpt.className = 'note-browser-excerpt';
        excerpt.textContent = note.summary;
        heading.append(excerpt);
    }

    const content = document.createElement('div');
    content.className = 'note-browser-body';
    const openNote = document.createElement('a');
    openNote.className = 'icon-button';
    openNote.dataset.icon = note.sectionUrl ? 'forward' : 'file';
    const label = note.sectionUrl ? '打开分类段落' : '打开生成笔记';
    openNote.setAttribute('aria-label', label);
    openNote.title = label;
    openNote.href = note.sectionUrl ? `${note.sectionUrl}${search}#${note.section_id}` : note.href;
    openNote.textContent = label + ' ›';
    const actions = document.createElement('div');
    actions.className = 'note-row-actions';
    actions.append(openNote);
    details.append(heading, content, actions);
    row.append(details);

    let loading = false;
    let loaded = false;
    async function expand() {
        if (!details.open || loaded || loading) return;
        loading = true;
        content.textContent = '正在读取笔记…';
        try {
            const response = await fetch(note.sectionUrl ? `${note.sectionUrl}?body=1` : note.href,
                {signal: AbortSignal.any([signal, AbortSignal.timeout(10000)])});
            if (!response.ok) throw new Error('Generated note could not be read');
            const markdown = await response.text();
            const body = note.sectionUrl ? markdown
                : markdown.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)(?:\r?\n)*/, '');
            showBody(content, body || '这篇笔记没有正文。');
            loaded = true;
        } catch {
            content.textContent = '无法读取正文。关闭并重新展开可重试。';
        } finally {
            loading = false;
        }
    }
    details.addEventListener('toggle', expand);
    return {row, restore() { details.open = true; return expand(); }};
}

function makePager(nav) {
    const [previous, next] = [['previous', '上一页'], ['next', '下一页']].map(([icon, label]) => {
        const button = document.createElement('button');
        button.className = 'icon-button';
        button.type = 'button';
        button.dataset.icon = icon;
        button.setAttribute('aria-label', label);
        button.setAttribute('aria-controls', 'note-browser-list');
        button.title = label;
        return button;
    });
    const indicator = document.createElement('span');
    indicator.className = 'note-page-indicator';
    indicator.setAttribute('aria-live', 'polite');
    nav.append(previous, indicator, next);
    return {nav, previous, next, indicator};
}

export async function showNoteBrowser(sheet, {cache, signal, navigate, paginate, state}) {
    sheet.innerHTML = `<div id="note-browser" class="page-width journal note-browser">
        <small>AI 整理 · 展开预览，打开段落查看关联。</small>
        <div id="note-filters" class="note-filters filters" hidden>
            <label>领域 <select id="note-domain"></select></label>
            <label>子类 <select id="note-subcategory"></select></label>
        </div>
        <ol id="note-browser-list" class="note-browser-list"></ol>
        <div class="note-list-toolbar">
            <p id="note-browser-status" class="note-meta" role="status">正在加载分类笔记…</p>
            <nav id="note-page-bottom" class="note-pager" aria-label="列表底部分页" hidden></nav>
        </div>
    </div>`;
    const status = document.getElementById('note-browser-status');
    const data = cache.catalog ?? await fetchJson('/note-catalog.json', {signal});
    signal.throwIfAborted();
    cache.catalog = data;
    const notes = data.notes
        .filter(note => domains.includes(note?.category))
        .map(note => {
            const sectionId = note.section_id;
            const sectionUrl = typeof sectionId === 'string' && /^section-[0-9a-f]{32}-[1-9][0-9]*$/.test(sectionId)
                ? `/note-sections/${sectionId}` : null;
            return {...note, sectionUrl, href: sectionUrl || noteHref(note.path)};
        })
        .filter(note => note.href);
    if (!notes.length) {
        status.textContent = '还没有可浏览的生成笔记。';
        return;
    }

    const domainSelect = document.getElementById('note-domain');
    const subSelect = document.getElementById('note-subcategory');
    const list = document.getElementById('note-browser-list');
    const {nav, previous, next, indicator} = makePager(document.getElementById('note-page-bottom'));
    let currentPage = 1;

    const loading = [];
    function render(requestedPage, focus, pagerButton) {
        const matching = notes.filter(note => (!domainSelect.value || domainSelect.value === note.category)
            && (!subSelect.value || subSelect.value === note.subcategory));
        const totalPages = Math.ceil(matching.length / PAGE_SIZE);
        currentPage = Math.min(Math.max(1, requestedPage), totalPages || 1);

        const params = new URLSearchParams();
        if (domainSelect.value) params.set('domain', domainSelect.value);
        if (subSelect.value) params.set('subcategory', subSelect.value);
        if (currentPage > 1) params.set('page', String(currentPage));
        const search = params.size ? `?${params}` : '';
        if (focus) {
            navigate('/notes.html' + search, {focus});
            return;
        }

        function replaceRows() {
            list.replaceChildren();
            const start = (currentPage - 1) * PAGE_SIZE;
            matching.slice(start, start + PAGE_SIZE).forEach((note, i) => {
                const {row, restore} = makeNoteRow(note, search, signal);
                list.append(row);
                if (!pagerButton && state.open?.includes(i)) loading.push(restore());
            });
            status.textContent = matching.length ? `${matching.length} 个段落` : '此分类下没有生成笔记。';
            nav.hidden = totalPages < 2;
            indicator.textContent = `第 ${currentPage} / ${totalPages} 页`;
            // Native disabled would drop focus when reaching the first or last page.
            previous.setAttribute('aria-disabled', currentPage <= 1);
            next.setAttribute('aria-disabled', currentPage >= totalPages);
        }
        if (pagerButton) paginate('/notes.html' + search, pagerButton, replaceRows);
        else replaceRows();
    }

    function updateSubcategories() {
        const available = notes.filter(note => !domainSelect.value || domainSelect.value === note.category);
        const categories = [...new Set(available.map(note => note.subcategory).filter(Boolean))].sort();
        setOptions(subSelect, '全部子类', categories.map(name => [name, name]));
        subSelect.disabled = categories.length === 0;
    }

    function restoreLocation() {
        const params = new URLSearchParams(window.location.search);
        const domain = params.get('domain');
        domainSelect.value = domains.includes(domain) ? domain : '';
        updateSubcategories();
        subSelect.value = params.get('subcategory') || '';
        if (subSelect.selectedIndex === -1) subSelect.value = '';
        const page = params.get('page');
        render(/^\d+$/.test(page) ? Number(page) : 1);
    }

    function changePage(button, step) {
        if (button.getAttribute('aria-disabled') === 'true') return;
        render(currentPage + step, null, button);
    }

    setOptions(domainSelect, '全部领域', domains.map(domain => [domain, domainLabels[domain]]));
    domainSelect.addEventListener('change', () => {
        updateSubcategories();
        render(1, '#note-domain');
    });
    subSelect.addEventListener('change', () => render(1, '#note-subcategory'));
    previous.addEventListener('click', () => changePage(previous, -1));
    next.addEventListener('click', () => changePage(next, 1));
    restoreLocation();
    document.getElementById('note-filters').hidden = false;
    await Promise.all(loading);
}
