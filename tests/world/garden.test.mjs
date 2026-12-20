import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseReply, replies} from '../../dashboard/garden/replies.mjs';
import {exhibits, nextDelay} from '../../dashboard/garden/echo.mjs';
import {fragments} from '../../dashboard/garden/fragments.mjs';

test('eight reactions, two 5% rare choices only after ordinary reactions or at first touch', t => {
    assert.equal(Object.keys(replies).length, 8);
    const rare = ['board', 'gears'];
    let sample;
    t.mock.method(Math, 'random', () => sample.shift());
    for (const previous of ['', ...Object.keys(replies)]) {
        const counts = {board: 0, gears: 0};
        for (let i = 0; i < 100; i++) {
            sample = [(i + .5) / 100, (i % 2 + .5) / 2];
            const next = chooseReply(previous, true);
            assert.notEqual(next, previous);
            if (rare.includes(next)) counts[next]++;
            sample = [(i + .5) / 100];
            assert.equal(rare.includes(chooseReply(previous, false)), false);
        }
        const expected = rare.includes(previous) ? 0 : 5;
        assert.deepEqual(counts, {board: expected, gears: expected});
    }
});

test('26 anomalies, six fragments, next idle event in 15–25s', t => {
    assert.equal(Object.keys(exhibits).length, 26);
    assert.equal(Object.keys(fragments).length, 6);
    for (const name of Object.keys(fragments)) assert.ok(name in exhibits);
    const samples = [0, .5, .9999999];
    t.mock.method(Math, 'random', () => samples.shift());
    assert.deepEqual([nextDelay(), nextDelay(), nextDelay()], [15000, 20000, 25000]);
});
