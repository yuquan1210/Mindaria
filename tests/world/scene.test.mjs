import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {compileScene, poseAt} from '../../dashboard/world/scene.mjs';

function read(path) {
    return JSON.parse(readFileSync(new URL(path, import.meta.url)));
}

const scene = read('../../dashboard/fixtures/studio-furnished-v1.json');
const manifest = read('../../dashboard/assets/assets_manifest.json');

test('legacy studio walks, interacts, emotes, and returns to its start', () => {
    const plan = compileScene(scene, manifest);
    assert.deepEqual(plan, compileScene(scene, manifest));
    assert.ok(plan.duration < 60);
    assert.deepEqual(plan.steps.map(step => step.animation),
        ['walk', 'interact', 'walk', 'interact', 'emote', 'idle', 'walk']);
    assert.deepEqual(plan.steps.at(-1).path.at(-1), plan.start);
    let time = 0;
    for (const step of plan.steps) {
        assert.equal(poseAt(plan, time + step.seconds / 2).emote, step.animation === 'emote');
        time += step.seconds;
    }
    assert.deepEqual(poseAt(plan, plan.duration), poseAt(plan, 0));
});

test('sprite density does not affect scene geometry or playback', () => {
    const legacyManifest = {...manifest};
    delete legacyManifest.sprite_scale;
    assert.deepEqual(compileScene(scene, legacyManifest), compileScene(scene, {...manifest, sprite_scale: 2}));
    assert.deepEqual(compileScene(scene, legacyManifest), compileScene(scene, {...manifest, sprite_scale: 4}));
    assert.throws(() => compileScene(scene, {...manifest, sprite_scale: 0}), /Unsupported sprite scale/);
});

test('mounted props share existing stations and floor props use a two-dimensional footprint', () => {
    const layered = structuredClone(scene);
    const mounts = manifest.rooms[scene.room.asset_id].mounts;
    for (const [slotId, assetId] of [['desk-surface', 'desk-plant'], ['wall-left', 'wall-photo']]) {
        layered.room.slots[slotId] = {x: 0, y: 0, width: 1, height: 1, ...mounts[slotId]};
        layered.props.push({id: `prop-${slotId}`, slot_id: slotId, asset_id: assetId});
    }
    layered.room.slots['floor-13-3'] = {type: 'surface', x: 13, y: 3, width: 2, height: 1, station_id: 'at-floor-13-3'};
    layered.room.stations['at-floor-13-3'] = [13, 4];
    layered.props.push({id: 'prop-floor-13-3', slot_id: 'floor-13-3', asset_id: 'cleaning-caddy'});
    layered.script = [
        {action: 'walk_to', station_id: 'at_desk'},
        {action: 'interact', prop_id: 'prop-desk-surface', interaction: 'tend', seconds: 2},
        {action: 'walk_to', station_id: 'at-floor-13-3'},
        {action: 'interact', prop_id: 'prop-floor-13-3', interaction: 'clean', seconds: 2},
    ];
    const plan = compileScene(layered, manifest);
    assert.equal(plan.props.length, 5);
    assert.deepEqual(plan.steps.filter(step => step.animation === 'interact').map(step => step.facing), ['up', 'up']);
    assert.deepEqual(plan.steps.filter(step => step.animation === 'interact').map(step => step.point),
        [scene.room.stations.at_desk, [13, 4]]);

    const noDesk = structuredClone(layered);
    noDesk.props = noDesk.props.filter(prop => prop.id !== 'prop-desk');
    assert.throws(() => compileScene(noDesk, manifest), /Invalid tabletop host/);
    layered.room.slots['floor-13-3'].width = 1;
    assert.throws(() => compileScene(layered, manifest), /Prop does not fit slot|Prop footprint/);
});

for (const fixture of read('./invalid-fixtures.json')) {
    test(fixture.name, () => {
        const inputs = structuredClone({scene, manifest});
        const owner = fixture.path.slice(0, -1).reduce((node, key) => node[key], inputs[fixture.document]);
        owner[fixture.path.at(-1)] = fixture.value;
        assert.throws(() => compileScene(inputs.scene, inputs.manifest), new RegExp(fixture.error));
    });
}

test('new studios are empty and the wall shelf has its own reachable reading point', () => {
    const empty = read('../../dashboard/fixtures/studio-scene.json');
    const plan = compileScene(empty, manifest);
    assert.deepEqual(plan.props, []);
    assert.ok(!plan.steps.some(step => step.animation === 'interact'));
    const {station, max_width, ...slot} = manifest.rooms[empty.room.asset_id].mounts['wall-books'];
    empty.room.stations[slot.station_id] = station;
    empty.room.slots['wall-books'] = {x: 0, y: 0, width: 1, height: 1, ...slot};
    empty.props.push({id: 'prop-wall-books', slot_id: 'wall-books', asset_id: 'wall-bookshelf'});
    empty.script = [
        {action: 'walk_to', station_id: slot.station_id},
        {action: 'interact', prop_id: 'prop-wall-books', interaction: 'read', seconds: 3},
    ];
    assert.deepEqual(compileScene(empty, manifest).steps[1].point, [1, 3]);
    assert.equal(max_width, 23);
    const tooWide = structuredClone(manifest);
    tooWide.props['wall-bookshelf'].width = max_width + 1;
    assert.throws(() => compileScene(empty, tooWide), /Prop does not fit slot/);
    empty.room.stations[slot.station_id] = [2, 3];
    assert.throws(() => compileScene(empty, manifest), /Invalid mount station/);
    empty.room.stations[slot.station_id] = station;
    empty.props[0].asset_id = 'wall-map';
    assert.throws(() => compileScene(empty, manifest), /Prop does not fit slot/);
});

test('turn on the first segment after each corner and face the desk only on arrival', () => {
    const plan = compileScene(scene, manifest);
    for (const [time, facing, offset] of [
        [0, 'up', 8], [0.809, 'up', 8], [0.81, 'left', 12], [1.889, 'left', 12],
        [1.891, 'up', 8], [4, 'right', 4], [11.2, 'down', 0],
    ]) {
        const pose = poseAt(plan, time);
        assert.equal(pose.facing, facing);
        assert.equal(pose.frame - pose.frame % 4, offset);
    }
    assert.deepEqual(poseAt(plan, 0.81).point, [7, 6]);
    assert.equal(poseAt(plan, 2).frame, 11);
});

test('idle and emote retain facing across redundant walks and the loop seam', () => {
    const wait = {action: 'wait', seconds: 1};
    const walk = {action: 'walk_to', station_id: 'at_desk'};
    const plan = compileScene({...scene, script: [wait, walk, walk, wait, {action: 'emote'}]}, manifest);
    for (const t of [2.9, 3.95, 5.6]) assert.equal(poseAt(plan, t).facing, 'left');
    assert.equal(poseAt(plan, 0).facing, 'down');
    assert.equal(poseAt(plan, plan.duration - 0.01).facing, poseAt(plan, 0).facing);
    assert.equal(poseAt(compileScene({...scene, script: [wait]}, manifest), 0).facing, 'down');
});

test('stationary interactions turn toward each wall anchor at a shared station', () => {
    const room = structuredClone(scene);
    const assets = structuredClone(manifest);
    room.character.start = 'at_east_wall';
    room.script = [];
    for (const [slot, x] of [['wall-left', 60], ['wall-right', 240]]) {
        const mount = assets.rooms[room.room.asset_id].mounts[slot];
        mount.anchor = [x, 36];
        room.room.slots[slot] = {x: 0, y: 0, width: 1, height: 1, ...mount};
        room.props.push({id: slot, slot_id: slot, asset_id: 'wall-photo'});
        room.script.push({action: 'interact', prop_id: slot,
            interaction: assets.props['wall-photo'].interactions[0], seconds: 1});
    }
    const plan = compileScene(room, assets);
    assert.equal(poseAt(plan, 0).frame, 15);
    assert.equal(poseAt(plan, 1).frame, 7);
});

test('legacy single-view sheets still play and malformed directional sheets fail validation', () => {
    const assets = structuredClone(manifest);
    const actor = assets.characters.resident;
    delete actor.facing_offsets.up;
    assert.throws(() => compileScene(scene, assets), /Invalid facing offsets/);
    delete actor.facing_offsets;
    actor.frames = 4;
    const plan = compileScene(scene, assets);
    assert.equal(poseAt(plan, 0).frame, 1);
    assert.equal(poseAt(plan, 2).frame, 3);
});
