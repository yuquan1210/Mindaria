import test from 'node:test';
import assert from 'node:assert/strict';
import {graphPages, homePages, makeDeck} from '../../dashboard/memories.mjs';

const data = {notes: [], nodes: [], failed: [], summaries: {
    daily_insight: 'recent', generated_at: '2026-01-06T12:30:00',
}};
const href = n => '/note-sections/section-' + 'a'.repeat(32) + '-' + n;
const sections = Array.from({length: 75}, (_, i) => ({
    href: href(i + 1), title: 'title ' + i, summary: 'summary ' + i,
}));
const graph = {nodes: [{date: '2020-03-01', sections}], edges: [
    {source: 'a', target: 'b', reasons: Array.from({length: 23}, (_, i) =>
        ({reason: 'reason ' + i, sections: sections.slice(i, i + 2)}))},
]};

test('last week uses the local ISO week, including the year boundary', () => {
    const snapshot = iso_week => ({trigger: 'weekly', iso_week, description: iso_week});
    const {first, weeks} = homePages({...data, nodes: [
        snapshot('2025-W40'), snapshot('2026-W01'), {trigger: 'compression', description: 'archive'},
    ]}, new Date(2026, 0, 5));
    assert.equal(first.label, '最近的你 · AI 生成 · 2026/01/06');
    assert.equal(weeks.length, 2);
    const recent = homePages({...data, notes: [{href: href(1)}]}).first;
    assert.equal(recent.action, undefined);
    assert.equal(recent.href, undefined);
    assert.equal(weeks[0].label, '上周的记忆');
    assert.equal(weeks[0].href, '/#timeline');
    assert.match(weeks[1].label, /那周的记忆 · 2025-W40/);
});

test('each round includes all summaries and verified reasons exactly once', () => {
    const pages = graphPages(graph);
    const deck = makeDeck(homePages(data), pages);
    for (let round = 0; round < 2; round++) {
        const cards = Array.from({length: 98}, () => deck.next());
        assert.match(cards[0].body, /^summary /);
        assert.match(cards[1].body, /^reason /);
        assert.equal(new Set(cards.map(c => c.body)).size, 98);
        for (const card of cards) {
            if (card.links) assert.equal(card.links.length, 2);
            else assert.equal(card.href, sections.find(s => s.summary === card.body).href);
        }
        assert.equal(deck.next().key, 'home');
    }
});

test('empty summaries, duplicate text and unusable destinations never become cards', () => {
    const legacy = {summary: 'legacy', href: '/ai_notes/old%20notes.md'};
    const pages = graphPages({nodes: [{sections: [legacy, legacy, {title: 'title', href: href(3)},
        {summary: 'no', href: '/ai_notes/../raw_notes/private.md'}]}],
        edges: [{reasons: [{reason: 'no', sections: [legacy, {href: 'https://example.org'}]}]}]});
    assert.equal(pages.notes.length, 1);
    assert.equal(pages.notes[0].href, legacy.href);
    assert.equal(pages.pairs.length, 0);
    const deck = makeDeck(homePages(data), pages, pages.notes[0].key);
    assert.equal(deck.current().body, 'legacy');
    assert.equal(deck.next().key, 'home');
});

test('old notes keep the date, return to the first card preserves the remaining draws', () => {
    const deck = makeDeck(homePages(data), graphPages(graph));
    const note = deck.next();
    assert.equal(note.label, '翻到一篇旧笔记 · 2020/03/01');
    assert.equal(deck.home().key, 'home');
    assert.match(deck.next().body, /^reason /);
    for (let i = 0; i < 96; i++) assert.notEqual(deck.next().key, note.key);
    deck.home();
    assert.notEqual(deck.next().key, 'home');
});

test('draw the available domains and only active tag counts, skipping placeholder summaries', () => {
    const summaries = {domain_summaries: {life: '生活中的一刻', work: '  ', extra: 'ignore'},
        tag_candidates: {garden: {status: 'active', count: 4}, plan: {status: 'pending', count: 2}}};
    const local = homePages({...data, summaries});
    assert.equal(local.angles.length, 1);
    assert.equal(local.angles[0].highlight, 'domain-life');
    assert.equal(local.discoveries.length, 1);
    assert.match(local.discoveries[0].body, /4 篇.*#garden/);
    const fallback = homePages({...data, summaries: {...summaries, fallback: true}});
    assert.equal(fallback.angles.length, 0);
    assert.equal(fallback.discoveries.length, 1);
});

test('a long absence requires 90 calendar days and five later notes, not five fragments', () => {
    const now = new Date(2026, 3, 1);
    const dated = (date, subcategory, i) => ({date, sections: [{subcategory, href: href(i)}]});
    const last = dated('2026-01-01', '旧书', 1);
    const newer = Array.from({length: 5}, (_, i) => dated('2026-03-0' + (i + 1), '散步', i + 2));
    const draw = nodes => graphPages({nodes, edges: []}, now).quiet;
    const result = draw([last, ...newer]);
    assert.equal(result.length, 1);
    assert.equal(result[0].href, href(1));
    assert.match(result[0].body, /旧书.*90 天/);
    assert.deepEqual(draw([last, ...newer.slice(0, 4)]), []);
    assert.deepEqual(draw([last, {date: '2026-03-06', sections: newer.flatMap(n => n.sections)}]), []);
    for (const date of [null, 'invalid', '2026-01-02', '2026-03-01', '2026-05-01']) {
        assert.deepEqual(draw([last, ...newer, dated(date, '旧书', 10)]), []);
    }
});
