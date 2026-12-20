import { breeze } from './weather.mjs';
import { paint } from './meadow.mjs';
import { worldEvents } from './echo.mjs';
import { mountPip, chooseReply, playReply } from './replies.mjs';

// One instance per visible scene. Leave the renderer's internal clock alone.
export function garden(opening, reduced, isPaused) {
  const air = breeze(document.querySelector('#air'));
  const meadow = document.querySelector('#meadow');
  const button = document.querySelector(opening ? '.arrival .spirit' : '.speech .spirit');
  const draw = mountPip(button.querySelector('canvas'));
  const night = () => document.documentElement.classList.contains('night');
  const quiet = () => document.hidden || reduced.matches || isPaused() || document.querySelector('dialog').open;
  let reacting = false,
    lastTouch = -Infinity,
    previous = '',
    cancelReply,
    idle;
  let blinks = [];

  function reset() {
    cancelReply?.();
    cancelReply = null;
    delete button.dataset.reply;
    blinks.forEach(clearTimeout);
    blinks = [];
    reacting = false;
    draw(0);
  }

  function respond(touched) {
    reset();
    reacting = true;
    previous = chooseReply(previous, touched);
    button.dataset.reply = previous;
    cancelReply = playReply(draw, previous, quiet(), reset);
  }

  function touch() {
    lastTouch = performance.now();
    respond(true);
  }
  button.onclick = touch;

  function blink() {
    if (!quiet() && !reacting) {
      if (Math.random() < 0.1) respond(false);
      else {
        draw(1);
        const twice = Math.random() < 0.18;
        if (twice)
          blinks.push(
            setTimeout(() => draw(0), 150),
            setTimeout(() => draw(1), 300),
          );
        blinks.push(setTimeout(reset, twice ? 460 : 180));
      }
    }
    idle = setTimeout(blink, 3400 + Math.random() * 2900);
  }
  idle = setTimeout(blink, 2400);

  const events = worldEvents({
    paintScene(effect, phase, starIndex) {
      const anchors = paint(meadow, night(), effect, phase, starIndex);
      if (!effect) air.update(meadow, anchors.wind, night());
      return anchors;
    },
    night,
    opening,
    blocked: () => quiet() || reacting || performance.now() - lastTouch < 5000,
  });

  function update() {
    if (quiet()) {
      reset();
      events.clear();
    }
    air.active(!quiet());
  }
  function refresh() {
    events.refresh();
    update();
  }
  function destroy() {
    clearTimeout(idle);
    reset();
    button.onclick = null;
    events.destroy();
    air.active(false);
  }
  refresh();
  return { update, refresh, destroy, touch, clear: events.clear };
}
