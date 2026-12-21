import {SAMPLE_FIXTURE, mountScene, readJson, showSampleFallback} from './sample.mjs';

async function mountDashboardScene(room, fixture) {
    const manifest = await readJson('/assets/assets_manifest.json');
    try {
        const scene = await readJson('/data/scene.json', {optional: true});
        if (scene !== null) {
            return {...await mountScene(room, scene, manifest), generated: true};
        }
    } catch (error) {
        console.warn('Mindraft generated scene is unavailable', error);
    }
    if (fixture !== SAMPLE_FIXTURE) throw new Error('Unknown sample fixture');
    return mountScene(room, await readJson('/' + fixture), manifest);
}

export async function showWorld(fixture) {
    const section = document.getElementById('world-section');
    const room = document.getElementById('world-room');
    const status = document.getElementById('world-status');
    const fallback = new Image(256, 192);
    fallback.alt = '示例房间的静态画面';
    fallback.src = '/assets/studio.png';
    room.appendChild(fallback);
    section.hidden = false;

    try {
        const scene = await mountDashboardScene(room, fixture);
        document.getElementById('world-source').textContent = scene.generated ? '记忆驱动' : '离线示例';
        status.classList.add('visually-hidden');
        return scene;
    } catch (error) {
        console.warn('Mindoria world preview failed', error);
        document.getElementById('world-source').textContent = '静态示例';
        showSampleFallback(room, status);
        if (room.hidden) section.hidden = true;
        fallback.addEventListener('load', () => { section.hidden = false; }, {once: true});
    }
}
