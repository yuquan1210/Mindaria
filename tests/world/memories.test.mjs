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
    assert.equal(first.label, '最近的你 · AI · 2026/01/06');
    assert.equal(weeks.length, 2);
    assert.equal(weeks[0].label, '上周的记忆 · AI');
    assert.equal(weeks[0].href, '/#timeline');
    assert.match(weeks[1].label, /那周的记忆 · AI · 2025-W40/);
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
