"""Check the isolated punctuation study. Run preview.py in a separate terminal."""
import argparse
from pathlib import Path

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--url', required=True, help='Root of the isolated question study')
parser.add_argument('--output', type=Path, required=True)
args = parser.parse_args()
args.output.mkdir(exist_ok=True, parents=True)


def check(page, width):
    errors = []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.set_default_timeout(5000)
    page.goto(args.url)
    page.wait_for_selector('#tools label')
    assert page.evaluate('''() => {
        const cards = document.querySelector('#cards').getBoundingClientRect();
        return document.documentElement.scrollWidth <= innerWidth && cards.top > 0 &&
               cards.bottom < document.querySelector('#tools').getBoundingClientRect().top;
    }''')
    if width in (390, 1440):
        page.screenshot(path=args.output / f'question-compare-{width}.png')
    page.click('#cards [data-view="A"]')
    assert page.evaluate('''() => {
        const slider = document.querySelector('#tools label').getBoundingClientRect();
        const sprout = document.querySelector('.arrival canvas').getBoundingClientRect();
        return slider.bottom <= sprout.top || slider.top >= sprout.bottom;
    }''')
    for theme in ('day', 'night'):
        if theme == 'night':
            page.click('#theme')
        samples = []
        for variant in 'ABC':
            page.click(f'#tools [data-view="{variant}"]')
            assert page.url.endswith('#' + variant)
            samples.append(page.evaluate('''() => {
                const q = s => document.querySelector(s);
                const slider = q('#tools input');
                const measure = () => JSON.stringify(['.period', '.welcome p', '.arrival'].map(s =>
                    q(s).getBoundingClientRect()));
                const before = measure();
                const states = [];
                for (const t of [0, 160, 290, 360]) {
                    slider.value = t;
                    slider.dispatchEvent(new Event('input'));
                    const mark = q('.period canvas');
                    if (measure() !== before || mark.hidden !== (t === 360)) throw Error('shift or visibility');
                    states.push(mark.toDataURL());
                }
                if (states[0] !== states[2] || states[0] === states[1]) throw Error('stroke recovery');
                slider.value = 160;
                slider.dispatchEvent(new Event('input'));
                return states[1];
            }'''))
            if (width, theme, variant) in ((1440, 'day', 'A'), (390, 'night', 'C')):
                page.screenshot(path=args.output / f'question-{variant}-{width}.png')
        assert len(set(samples)) == 3
    page.click('#tools [data-view="compare"]')
    assert page.locator('#cards').is_visible()
    assert not errors, errors


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    print(browser.version)
    for w, h in [(320, 568), (390, 844), (568, 320), (768, 1024), (1440, 900)]:
        page = browser.new_page(viewport=dict(width=w, height=h), reduced_motion='reduce',
                                device_scale_factor=2 if w == 390 else 1)
        check(page, w)
        page.close()
        print(w, 'themes, stationary text, three distinct variants and return OK', flush=True)
    page = browser.new_page(reduced_motion='no-preference')
    page.clock.install()
    page.goto(args.url + '#A')
    page.wait_for_selector('#tools')
    for speed in (1, 4):
        page.locator(f'[data-rate="{speed}"]').evaluate("button => button.click()")
        page.clock.run_for(320 * speed)
        assert page.is_visible('.period canvas')
        page.clock.run_for(80 * speed)
        assert not page.is_visible('.period canvas')
    browser.close()
    print('normal and slow playback OK')
