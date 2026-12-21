"""Check the isolated punctuation study. Run preview.py in a separate terminal."""
import argparse
from pathlib import Path

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--url', required=True, help='Root of the isolated question study')
parser.add_argument('--output', type=Path, required=True)
parser.add_argument('--dashboard-url', help='Also compare the selected C against a local Dashboard')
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


def compare_selected(page, dashboard):
    page.goto(args.url + '#C')
    dashboard.goto(args.dashboard_url.rstrip('/') + '/#welcome')
    for tab in (page, dashboard):
        tab.wait_for_selector('.arrival a')
    for night in (False, True):
        if night:
            for tab in (page, dashboard):
                tab.click('#theme')
        def capture(tab):
            return tab.locator('.period canvas').evaluate("""layer => {
                const {x,y,width,height} = layer.getBoundingClientRect();
                return [x,y,width,height,layer.toDataURL()];
            }""")

        mark = dashboard.evaluate_handle("""async night => {
            const {mountQuestion} = await import('/garden/question.mjs');
            document.body.dataset.echo = 'question';
            return mountQuestion(night);
        }""", night)
        for t, offset in [(0, 0), (60, 1), (100, 2), (140, 2), (180, 1), (210, 2), (250, 0), (290, 0)]:
            page.locator('#tools input').evaluate("""(slider, t) => {
                slider.value = t;
                slider.dispatchEvent(new Event('input'));
            }""", t)
            mark.evaluate('(mark, offset) => mark.draw(offset)', offset)
            assert capture(dashboard) == capture(page), (page.viewport_size, night, t)
        mark.evaluate('mark => { mark.destroy(); delete document.body.dataset.echo; }')
        mark.dispose()


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    print(browser.version)
    for w, h in [(320, 568), (390, 844), (568, 320), (768, 1024), (1440, 900)]:
        with browser.new_context(viewport=dict(width=w, height=h), reduced_motion='reduce',
                                 color_scheme='light', device_scale_factor=2 if w == 390 else 1) as context:
            check(context.new_page(), w)
            if args.dashboard_url:
                compare_selected(context.new_page(), context.new_page())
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
