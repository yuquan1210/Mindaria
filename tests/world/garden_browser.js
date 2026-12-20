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
        const events = worldEvents({
            night, opening, blocked: () => blocked,
            paintScene: (...args) => paint(canvas, night(), ...args),
        });
        events.refresh();
        const pixels = () => canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
        const anchors = paint(canvas, night());
        const baseline = pixels();
        check(!mountCircuit('grassBoard', {...anchors, ground: canvas.height}, night()), 'no room for turf');
        check(!document.querySelector('.circuit'), 'failed placement left a layer');
        air.update(canvas, anchors.wind, night());
        air.active(true);
        check(wind, 'wind stopped');
        air.active(false);
        check(!wind, 'wind not released');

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
            const board = document.querySelector('.circuit');
            const flicker = name === 'tree' || name === 'fence';
            const circuit = flicker || name === 'skyBoard' || name === 'grassBoard';
            check(!!board === circuit, 'wrong circuit layer');
            if (board) {
                check(board.getAttribute('aria-hidden') === 'true' && getComputedStyle(board).pointerEvents === 'none',
                    'decorative layer intercepts input');
                check(frames.length === 8 && frames.at(-1)[1].delay === 660, 'changed circuit timing');
                check(board.width <= 160 && board.height <= 200, 'oversized circuit');
            }
            const states = new Set();
            for (const [id] of frames) {
                if (board) {
                    const blink = flicker && states.size === 4;
                    check((board.getClientRects().length === 0) === blink, 'wrong blink on ' + name);
                    if (blink) check(frames[3][1].delay === 320 && frames[4][1].delay === 400, 'blink timing');
                    states.add(board.toDataURL());
                }
                if (timers.has(id)) run(id);
            }
            if (board) check(states.size === 8, 'signal stopped on ' + name);
            check(!document.querySelector('.fragment,.circuit,.leak,[data-echo]'), 'lingering effect ' + name);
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
