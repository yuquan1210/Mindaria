// Execute in an isolated Chrome page. Advance one scheduler callback at a time.
// No test controls or forced event selection are present in the application.
async () => {
    const {worldEvents, exhibits} = await import('/garden/echo.mjs');
    const {paint} = await import('/garden/meadow.mjs');
    const {mountCircuit} = await import('/garden/circuits.mjs');
    const {mountPip, playReply, replies} = await import('/garden/replies.mjs');
    const {breeze} = await import('/garden/weather.mjs');
    const opening = document.body.classList.contains('opening');
    const night = () => document.documentElement.classList.contains('night');
    const canvas = document.querySelector('#meadow');
    const original = {setTimeout, clearTimeout, setInterval, clearInterval};
    const random = Math.random;
    let seq = 113, wind;
    const timers = new Map(), seen = new Set();
    function check(condition, message) {
        if (!condition) throw new Error(message);
    }
    function run(id) {
        const {fn, delay} = timers.get(id);
        timers.delete(id);
        fn();
        return delay;
    }
    try {
        window.setTimeout = (fn, delay) => {
            const id = Symbol();
            timers.set(id, {fn, delay});
            return id;
        };
        window.clearTimeout = id => timers.delete(id);
        window.setInterval = fn => { wind = fn; };
        window.clearInterval = () => { wind = undefined; };
        Math.random = () => (seq = seq * 16807 % 2147483647) / 2147483647;

        const sprite = document.createElement('canvas');
        const draw = mountPip(sprite);
        const neutral = sprite.toDataURL();
        for (const name of Object.keys(replies)) {
            playReply(draw, name, false, () => draw(0));
            let changed = false, duration = 0;
            while (timers.size) {
                duration += run([...timers.keys()][0]);
                changed ||= sprite.toDataURL() !== neutral;
            }
            check(changed && sprite.toDataURL() === neutral, name);
            check(duration === (['board', 'gears'].includes(name) ? 1680 : 1150), name);
        }

        const air = breeze(document.createElement('canvas'));
        let blocked = false;
        const createEvents = () => worldEvents({
            night, opening, blocked: () => blocked,
            paintScene: (...args) => paint(canvas, night(), ...args),
        });
        const seeded = Math.random;
        if (opening) {
            // Sample the centre of each first-draw slot. Failed placements
            // cannot bias this check on the full desktop welcome screen.
            let questions = 0;
            for (let slot = 0; slot < 18; slot++) {
                Math.random = () => (slot + 0.5) / 18;
                const trial = createEvents();
                trial.refresh();
                run([...timers.keys()][0]);
                if (document.body.dataset.echo === 'question') questions++;
                trial.destroy();
                check(!timers.size && !document.querySelector('.period canvas'), 'first-draw cleanup');
            }
            check(questions === 4, 'unexpected question weight ' + questions);
            Math.random = seeded;
        }
        const events = createEvents();
        events.refresh();
        const pixels = () => canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
        const anchors = paint(canvas, night());
        const baseline = pixels();
        check(!mountCircuit('grassBoard', {...anchors, ground: canvas.height}, night()), 'no room for turf');
        check(!document.querySelector('.circuit'), 'failed placement left a layer');
        const circuits = ['tree', 'fence', 'skyBoard', 'grassBoard'];
        for (const name of circuits) {
            const layouts = new Set();
            for (const sample of [0.49, 0.5]) {
                Math.random = () => sample;
                const effect = mountCircuit(name, anchors, night());
                Math.random = seeded;
                const layer = document.querySelector('.circuit');
                let previous, fullArea;
                for (let phase = 0; phase < 8; phase++) {
                    effect.draw(phase);
                    const blink = sample < 0.5 && phase === 5;
                    check((layer.getClientRects().length === 0) === blink, 'wrong blink on ' + name);
                    if (name.endsWith('Board')) {
                        const {width, height} = layer;
                        const data = layer.getContext('2d').getImageData(0, 0, width, height).data;
                        let left = width, right = 0, top = height, bottom = 0, area = 0;
                        for (let i = 0; i < width * height; i++) {
                            if (!data[i * 4 + 3]) continue;
                            const x = i % width, y = Math.floor(i / width);
                            left = Math.min(left, x);
                            right = Math.max(right, x);
                            top = Math.min(top, y);
                            bottom = Math.max(bottom, y);
                            area++;
                        }
                        check(area > 0, name + ' empty opening');
                        if (phase <= 3) {
                            if (name === 'skyBoard') {
                                check(top === 3 && (!previous || bottom > previous.bottom), 'sky must open down');
                            } else if (!previous) {
                                check(Math.abs((left + right + 1) / 2 - width * 2 / 3) <= 6, 'grass origin');
                            } else {
                                check(left < previous.left && right > previous.right, 'grass must open both ways');
                            }
                            previous = {left, right, bottom};
                            fullArea = area;
                        } else {
                            check(Math.abs(area - fullArea) < fullArea * 0.03, name + ' retracted after opening');
                        }
                    }
                }
                if (name === 'skyBoard') check(layer.width === 30 && layer.height === 102, 'sky strip size');
                if (name === 'grassBoard') check(layer.width === 192 && layer.height === 54, 'grass strip size');
                effect.draw(3);
                const frame = layer.toDataURL();
                layouts.add(frame);
                effect.draw(5);
                effect.draw(3);
                check(layer.toDataURL() === frame, name + ' wiring changed mid-effect');
                effect.destroy();
            }
            check(layouts.size === 2, name + ' wiring did not vary between appearances');
        }
        air.update(canvas, anchors.wind, night());
        air.active(true);
        check(wind, 'wind stopped');
        air.active(false);
        check(!wind, 'wind not released');

        const tagline = () => [...document.querySelectorAll('.welcome > p, .period')]
            .map(el => JSON.stringify(el.getBoundingClientRect())).join();
        const normal = tagline();
        let last;
        const expected = Object.keys(exhibits).filter(name =>
            !(opening && exhibits[name][2] === 'room') &&
            !(!opening && ['tear', 'question'].includes(name)) &&
            !(night() ? ['bird', 'skip'] : ['drop', 'star']).includes(name));
        for (let i = 0; i < 650; i++) {
            blocked = i % 19 === 0;
            const delay = run([...timers.keys()][0]);
            check(delay >= 15000 && delay <= 25000, 'bad idle delay');
            const name = document.body.dataset.echo;
            if (blocked) {
                check(!name, 'played during pause');
                continue;
            }
            check(name && name !== last && expected.includes(name), 'unexpected ' + name);
            seen.add(name);
            last = name;
            const frames = [...timers].filter(([, t]) => t.delay < 15000).sort((a, b) => a[1].delay - b[1].delay);
            if (name === 'question') {
                const period = document.querySelector('.period');
                check(opening && normal === tagline(), 'question shifted the tagline');
                check(frames.map(([, t]) => t.delay).join() === '60,100,180,210,250,360', 'question timing');
                const mark = period.querySelector('canvas');
                check(mark.getAttribute('aria-hidden') === 'true' && getComputedStyle(mark).pointerEvents === 'none',
                    'mark intercepts input');
                const ink = [mark.toDataURL()];
                for (const [id] of frames.slice(0, -1)) {
                    run(id);
                    check(normal === tagline(), 'hook shifted the tagline');
                    ink.push(mark.toDataURL());
                }
                check(new Set(ink).size === 3 && ink[0] === ink[5] && ink[1] === ink[3] && ink[2] === ink[4],
                    'hook did not stutter and recover');
            }
            const board = document.querySelector('.circuit');
            const circuit = circuits.includes(name);
            check(!!board === circuit, 'wrong circuit layer');
            if (board) {
                check(board.getAttribute('aria-hidden') === 'true' && getComputedStyle(board).pointerEvents === 'none',
                    'decorative layer intercepts input');
                check(frames.length === 8 && frames.at(-1)[1].delay === 660, 'changed circuit timing');
                check(frames.slice(0, 7).every(([, t], i) => t.delay === (i + 1) * 80), 'blink timing');
                check(board.width <= 192 && board.height <= 200, 'oversized circuit');
            }
            const states = new Set(), hidden = [];
            for (const [id] of frames) {
                if (board) {
                    if (!board.getClientRects().length) hidden.push(states.size);
                    states.add(board.toDataURL());
                }
                if (timers.has(id)) run(id);
            }
            if (board) {
                check(states.size === 8, 'signal stopped on ' + name);
                check(['', '5'].includes(hidden.join()), 'wrong blink sequence on ' + name);
            }
            check(!document.querySelector('.fragment,.circuit,.leak,.period canvas,[data-echo]'), 'lingering effect ' + name);
            check(timers.size === 1, 'timer leak ' + name);
            if (seen.size === expected.length) break;
        }
        const after = pixels();
        check(after.every((v, i) => v === baseline[i]), 'landscape not restored ' + after.filter((v, i) => v!==baseline[i]).length + ' ' + last);
        events.destroy();
        check(!timers.size, 'scheduled after destroy');
        return [...seen];
    } finally {
        Object.assign(window, original);
        Math.random = random;
    }
}
