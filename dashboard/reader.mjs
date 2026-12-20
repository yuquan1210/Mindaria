import {read, text, domainLabels} from './shared.mjs';

// Keep Markdown literal (including HTML). Only fenced code has its own scroll area.
export function showBody(container, body) {
    container.replaceChildren();
    const lines = body.split(/\r?\n/);
    let fence = null, block = [];
    function flush() {
        if (block.length) {
            const segment = text(fence ? 'pre' : 'div', block.join('\n'), fence ? 'code' : 'prose');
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
        }
        block.push(line);
        if (marker && fence && block.length > 1 && marker[1].startsWith(fence) && !marker[2].trim()) {
            flush();
            fence = null;
        }
    }
    flush();
}

export async function showReader(sheet, signal, initial) {
    const url = location.pathname + location.search;
    if (url.startsWith('/ai_notes/')) {
        const body = await (await read(url, {signal})).text();
        signal.throwIfAborted();
        const file = text('a', '查看 Markdown 文件', 'soft');
        file.href = location.pathname;
        file.dataset.file = '';
        const content = text('div', '');
        const summary = body.match(/^<!-- mindraft:url-summary -->\r?\n([\s\S]*?)^<!-- \/mindraft:url-summary -->/m);
        const markdown = body.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, '');
        showBody(content, markdown.replace(summary?.[0] || '', '').trim());
        if (summary) {
            const excerpt = summary[1].trim().replace(/^> ?/gm, '');
            content.prepend(text('h3', '网页摘要 · AI'), text('blockquote', excerpt, 'prose'));
        }
        sheet.replaceChildren(text('small', 'AI 生成文件'), text('h3', decodeURIComponent(location.pathname.split('/').at(-1))), file, content);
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
    const meta = section.querySelector('.note-meta');
    const source = doc.querySelector('.note-reader-toolbar .note-meta').textContent;
    const file = doc.querySelector('[data-icon=file]');
    const graph = section.querySelector('.note-graph-link');
    const category = meta.textContent.replace(/^\w+/, key => domainLabels[key] || key);
    meta.textContent = `AI 整理 · ${category}`;
    meta.append(text('span', '来源笔记 · ' + source, 'source-name'));
    const body = text('div', '', 'reader-body');
    showBody(body, section.querySelector('pre').textContent);
    const actions = text('div', '', 'reader-actions');
    file.textContent = '查看 Markdown 文件';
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
    if (siblings) sheet.append(siblings);
    if (related) sheet.append(related);
}
