import {read, text, domainLabels, formatNoteTitle} from './shared.mjs';

// Only style a few common constructs. User and model text never becomes HTML.
function prose(value) {
    const node = text('div', '', 'prose');
    const lines = value.split('\n');
    for (const [i, line] of lines.entries()) {
        if (i) node.append('\n');
        const heading = line.match(/^#{1,6}\s+(.+)$/);
        const row = heading ? text('strong', '', 'prose-heading') : node;
        const parts = (heading?.[1] || line).split(/(\*\*[^*\n]+\*\*|<!--\s*❓.*?-->)/g);
        for (const [index, part] of parts.entries()) {
            if (!(index % 2)) row.append(part);
            else if (part.startsWith('**')) row.append(text('strong', part.slice(2, -2)));
            else row.append(text('small', 'AI 追问 · ' + part.slice(4, -3).replace(/^\s*❓\s*(待补充[：:])?\s*/, ''), 'question'));
        }
        if (heading) node.append(row);
    }
    return node;
}

export function showBody(container, body) {
    container.replaceChildren();
    const lines = body.split(/\r?\n/);
    let fence = null, block = [];
    function flush() {
        if (block.length) {
            const value = block.join('\n');
            const segment = fence ? text('pre', value, 'code') : prose(value);
            if (fence) segment.tabIndex = 0;
            container.append(segment);
        }
        block = [];
    }
    for (const line of lines) {
        const marker = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
        if (marker && !fence) {
            flush();
            fence = marker[1];
        } else if (marker && fence && marker[1].startsWith(fence) && !marker[2].trim()) {
            flush();
            fence = null;
        } else {
            block.push(line);
        }
    }
    flush();
}

export async function showReader(sheet, signal, initial) {
    const filePath = location.pathname === '/notes.html' && new URLSearchParams(location.search).get('file');
    const url = filePath || location.pathname + location.search;
    if (filePath) {
        const path = new URL(filePath, location.origin);
        if (path.origin !== location.origin || !path.pathname.startsWith('/ai_notes/') ||
            !path.pathname.endsWith('.md') || path.search || path.hash) throw Error('Invalid generated file');
        const body = await (await read(path.pathname, {signal})).text();
        signal.throwIfAborted();
        const file = text('a', '在新标签页查看生成的 Markdown', 'soft');
        file.href = path.pathname;
        file.target = '_blank';
        file.rel = 'noopener noreferrer';
        file.dataset.file = '';
        const content = text('div', '', 'generated-body');
        const summary = body.match(/^<!-- mindraft:url-summary -->\r?\n([\s\S]*?)^<!-- \/mindraft:url-summary -->/m);
        const markdown = body.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, '');
        // Hide internal section IDs and Obsidian navigation in the reading copy only.
        const visible = markdown.replace(summary?.[0] || '', '')
            .replace(/^<!-- mindraft: section-[a-f0-9]{32}-\d+ -->\r?\n## (.+)$/gm,
                (_, title) => '## ' + formatNoteTitle({title}))
            .replace(/^<!-- mindraft:obsidian section-[a-f0-9]{32}-\d+ -->\r?\n[\s\S]*?^<!-- \/mindraft:obsidian -->\s*/gm, '');
        showBody(content, visible.trim());
        if (summary) {
            const excerpt = summary[1].trim().replace(/^> ?/gm, '');
            content.prepend(text('h3', '网页摘要'), text('blockquote', excerpt, 'prose'));
        }
        const source = body.slice(0, body.length - markdown.length).match(/^source: (raw_notes\/[^/\r\n]+\.md)\r?$/m)?.[1];
        const label = source ? 'AI 生成文件 · 核对原文请在笔记库打开 ' + source : 'AI 生成文件';
        sheet.replaceChildren(text('small', label, 'source-name'), text('h3', decodeURIComponent(path.pathname.split('/').at(-1))), file, content);
        return;
    }
    let doc = initial;
    if (!doc) {
        const html = await (await read(url, {signal})).text();
        signal.throwIfAborted();
        doc = new DOMParser().parseFromString(html, 'text/html').querySelector('.note-document');
    }
    // Only import the server-rendered, escaped reader. Never evaluate returned scripts.
    const section = doc.querySelector('.note-reader-section');
    const heading = section.querySelector('h1');
    heading.textContent = formatNoteTitle({title: heading.textContent});
    const meta = section.querySelector('.note-meta');
    const source = doc.querySelector('.note-reader-toolbar .note-meta').textContent;
    const file = doc.querySelector('[data-icon=file]');
    const graph = section.querySelector('.note-graph-link');
    const category = meta.textContent.replace(/^\w+/, key => domainLabels[key] || key);
    meta.textContent = `AI 整理 · ${category}`;
    meta.append(text('span', '核对原文请在笔记库打开 raw_notes/' + source + '.md', 'source-name'));
    const body = text('div', '', 'reader-body');
    showBody(body, section.querySelector('pre').textContent);
    const actions = text('div', '', 'reader-actions');
    file.textContent = '查看整篇 AI 笔记';
    file.removeAttribute('aria-label');
    file.title = '打开生成文件，已有网页摘要位于文件开头';
    actions.append(file, graph);
    const related = section.querySelector('.related-notes');
    section.replaceChildren(meta, heading, body, actions);
    if (related) {
        const jump = text('button', `相关段落 · ${related.querySelectorAll('a').length} ↓`, 'jump');
        jump.onclick = () => {
            related.querySelector('a').focus({preventScroll: true});
            related.scrollIntoView({block: 'start'});
        };
        heading.after(jump);
    }
    sheet.replaceChildren(section);
    const siblings = doc.querySelector('.note-siblings');
    for (const group of [siblings, related]) {
        if (!group) continue;
        for (const link of group.querySelectorAll('a')) {
            link.textContent = formatNoteTitle({title: link.textContent});
        }
        sheet.append(group);
    }
}
