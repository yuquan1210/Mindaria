export const brandName = 'Mindaria';
export const domainLabels = {work: '工作', life: '生活', growth: '成长', wellbeing: '身心', identity: '自我'};
export const domains = Object.keys(domainLabels);
export const $ = selector => document.querySelector(selector);

export function text(tag, value, className) {
    const element = document.createElement(tag);
    element.textContent = value;
    if (className) element.className = className;
    return element;
}

export async function read(path, options = {}) {
    const timeout = AbortSignal.timeout(15000);
    const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout;
    const response = await fetch(path, {cache: 'no-store', ...options, signal});
    if (!response.ok) {
        const error = new Error(`HTTP ${response.status}`);
        error.status = response.status;
        throw error;
    }
    return response;
}

export async function fetchJson(path, options) {
    return (await read(path + '?t=' + Date.now(), options)).json();
}

export function formatNoteTitle(note) {
    const title = note.title || note.filename || '未命名笔记';
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)+$/.test(title) || !/[a-z]/.test(title)) return title;
    return title.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join(' ');
}

export function noteHref(path) {
    if (typeof path !== 'string') return null;
    if (/^\/note-sections\/(section-[0-9a-f]{32}-[1-9]\d*)(?:#\1)?$/.test(path)) return path;
    const parts = path.replace(/^\//, '').split('/');
    if (!path.endsWith('.md') || parts[0] !== 'ai_notes'
        || parts.slice(1).some(part => !part || part === '.' || part === '..')) return null;
    return '/' + parts.map(encodeURIComponent).join('/');
}

export function formatTime(value) {
    if (!value) return '时间未知';
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return String(value);
    return date.toLocaleString('zh-CN', {year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit'});
}
