"""Check the Mindaria shell in Chrome against isolated, deterministic vaults."""
import argparse
import re
from contextlib import contextmanager
from http.server import ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import expect, sync_playwright

from scripts.serve import make_handler
from tests.world.studio_preview import prepare


@contextmanager
def preview(scenario):
    with TemporaryDirectory() as folder:
        dashboard, vault = prepare(Path(folder), scenario)
        handler = make_handler({'notes_vault_path': str(vault)}, dashboard)
        with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
            thread = Thread(target=server.serve_forever)
            thread.start()
            try:
                yield f'http://127.0.0.1:{server.server_port}'
            finally:
                server.shutdown()
                thread.join()


def fits(page):
    assert page.evaluate("""() => document.documentElement.scrollWidth <= innerWidth &&
        ['dialog', '#content', '#sheet'].every(id => {
            const el = document.querySelector(id);
            return el.scrollWidth <= el.clientWidth;
        })""")


def check_reading(page, url, output, width):
    click = page.tap if width < 600 else page.click

    def shot(name):
        page.wait_for_timeout(360)
        fits(page)
        page.screenshot(path=output / f'studio-{name}-{width}.png')

    page.goto(url)
    expect(page.locator('#titlemark svg')).to_have_accessible_name('Mindaria')
    expect(page.locator('.welcome p[lang=en]')).to_have_text('A little world made of you.')
    shot('welcome')
    # Freeze only the decorative circuit in the isolated test page.
    for name in ('tree', 'fence', 'skyBoard', 'grassBoard'):
        page.evaluate('''async name => {
            const {paint} = await import('/garden/meadow.mjs');
            const {mountCircuit} = await import('/garden/circuits.mjs');
            const anchors = paint(document.querySelector('#meadow'), false);
            // Use two reproducible layouts in the desktop and phone references.
            const random = Math.random;
            let seed = innerWidth < 600 ? 31 : 978;
            try {
                Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
                mountCircuit(name, anchors).draw(3);
            } finally {
                Math.random = random;
            }
        }''', name)
        board = page.locator('.circuit')
        if name != 'tree':
            expect(board).to_be_in_viewport(ratio=1)
        if name in ('skyBoard', 'grassBoard'):
            assert board.evaluate("""el => {
                const r = el.getBoundingClientRect();
                if (el.height > el.width) {
                    // Count the cloud pixels covered by actual circuitry, not just its bounds.
                    const m = document.querySelector('#meadow');
                    const sky = m.getContext('2d').getImageData(0, 0, m.width, m.height).data;
                    const ink = el.getContext('2d').getImageData(0, 0, el.width, el.height).data;
                    const left = Math.round(r.x * m.width / innerWidth);
                    const top = Math.round(r.y * m.height / innerHeight);
                    let overlap = 0;
                    for (let y = 0; y < el.height; y += 3) for (let x = 0; x < el.width; x += 3) {
                        const i = ((top + y / 3) * m.width + left + x / 3) * 4;
                        if (ink[(y * el.width + x) * 4 + 3] && sky[i] === 255 && sky[i+1] === 253) overlap++;
                    }
                    if (overlap < 30) return false;
                }
                return r.x + r.width / 2 >= innerWidth / 2 &&
                    [...document.querySelectorAll('.controls,#titlemark,.welcome>p,.arrival>*')].every(btn => {
                        const b = btn.getBoundingClientRect();
                        return b.bottom < r.top || b.top > r.bottom || b.left > r.right || b.right < r.left;
                    });
            }""")
            width_px, height_px = board.evaluate('el => [el.width, el.height]')
            assert height_px > width_px if name == 'skyBoard' else width_px >= 3 * height_px
        shot(name)
        board.evaluate('el => el.remove()')
    mark = page.evaluate_handle('''async () => {
        const {mountQuestion} = await import('/garden/question.mjs');
        document.body.dataset.echo = 'question';
        const mark = mountQuestion(false);
        mark.draw(2);
        return mark;
    }''')
    shot('question')
    mark.evaluate('m => { m.destroy(); delete document.body.dataset.echo; }')
    mark.dispose()
    click('#theme')
    shot('welcome-night')
    click('#theme')
    click('.arrival a')
    page.wait_for_selector('#world-room canvas')
    page.wait_for_timeout(1800)
    expect(page.locator('#dashboard-title')).to_have_text('Mindaria')
    expect(page).to_have_title('Mindaria · 一个由你构成的小世界。')
    shot('day')
    expect(page.locator('#world-playback')).to_have_count(0)
    click('#theme')
    shot('night')
    click('#theme')
    click('[data-open=memory]')
    expect(page.locator('#profile-text')).to_be_visible()
    expect(page.locator('#heading')).to_have_text('观察室')
    expect(page.locator('#back')).to_have_accessible_name('返回小屋')
    expect(page.locator('#back svg')).to_have_count(1)
    expect(page.locator('#world-status')).to_contain_text('暂停')
    expect(page.locator('[data-pick="0"]')).to_have_text('性格侧写')
    expect(page.locator('#heading svg, dialog [data-theme-toggle]')).to_have_count(0)
    expect(page.locator('#profile-text')).to_contain_text('修台灯')
    expect(page.locator('.portrait svg')).to_have_attribute('viewBox', '0 0 20 15')
    shot('memory')
    if width == 1440:
        check_transition(page)
    click('[data-pick="1"]')
    shot('domains')
    expect(page.locator('#active-tags-list li')).to_have_count(1)
    page.evaluate("""()=>{ for(const i of [0,2,1,2,0]) document.querySelectorAll('[data-pick]')[i].click() }""")
    expect(page.locator('#profile-text')).to_be_visible()
    page.wait_for_timeout(350)
    assert page.locator('dialog').evaluate('el=>!el.getAnimations().length')
    click('#back')
    expect(page.locator('[data-open=memory]')).to_be_focused()
    click('#theme')
    click('[data-open=list]')
    shot('list')
    page.select_option('#note-domain', 'work')
    page.select_option('#note-subcategory', '活动报名')
    click('summary')
    click('details[open] a')
    reader = page.locator('.note-reader-section')
    expect(reader.locator('h1')).to_have_text('报名之后，能取消吗？')
    expect(page).to_have_title('报名之后，能取消吗？ · Mindaria')
    expect(page.locator('#sheet')).not_to_contain_text('正在读取')
    expect(page.locator('dialog [data-theme-toggle]')).to_have_count(0)
    shot('reading-night')
    click('.jump')
    shot('links')
    link = page.locator('.related-notes a')
    previous = page.locator('#content').evaluate('el=>el.scrollTop')
    link.press('Enter')
    expect(reader.locator('h1')).to_have_text('报名表的第一次试用')
    page.keyboard.press('Escape')
    expect(link).to_be_focused()
    assert abs(previous - page.locator('#content').evaluate('el=>el.scrollTop')) < 2
    click('.reader-actions [data-icon=file]')
    expect(page.locator('blockquote')).to_contain_text('参与者自行取消报名')
    expect(page.locator('#sheet')).not_to_contain_text('mindraft:')
    page.reload()
    expect(page.locator('blockquote')).to_contain_text('参与者自行取消报名')
    expect(page.locator('#sheet .source-name')).to_contain_text('raw_notes/2025-03-06.md')
    with page.expect_popup() as popup:
        click('[data-file]')
    expect(popup.value.locator('body')).to_contain_text('layout: single_file')
    popup.value.close()
    page.go_back()
    expect(reader).to_be_visible()
    click('.note-graph-link')
    expect(page.locator('#graph-detail h2')).to_have_text('2025-03-06')
    page.select_option('#graph-note-select', label='2025-03-05')
    expect(page.locator('#graph-detail')).to_contain_text('这篇笔记暂无已核验的关联')
    page.select_option('#graph-note-select', label='2025-03-06')
    click('[data-zoom=in]')
    page.locator('#content').evaluate('el=>el.scrollTop=0')
    shot('map')
    pixels = 'el=>el.toDataURL()'
    canvas = page.locator('#graph-canvas')
    view = canvas.evaluate(pixels)
    click('#graph-detail a')
    expect(reader).to_be_visible()
    click('#back')
    expect(page.locator('#graph-detail h2')).to_have_text('2025-03-06')
    page.wait_for_timeout(380)
    assert canvas.evaluate(pixels) == view
    click('.graph-related button')
    expect(page.locator('#graph-detail')).to_contain_text('同一份报名表')
    page.go_back()
    expect(reader).to_be_visible()
    click('#back')
    expect(page.locator('details[open] a')).to_be_focused()
    expect(page.locator('#note-domain')).to_have_value('work')
    expect(page.locator('#note-subcategory')).to_have_value('活动报名')
    page.reload()
    expect(page.locator('details[open] a')).to_be_focused()
    click('#close')
    expect(page.locator('dialog')).to_be_hidden()
    expect(page.locator('#world-status')).to_contain_text('循环播放中')
    page.goto(url + '/?open=123')
    expect(page.locator('.entrances')).to_be_visible()
    click('#dashboard-title')
    expect(page.locator('.arrival')).to_be_visible()
    expect(page.locator('html')).to_have_attribute('data-theme', 'dark')
    print('round trip', width, flush=True)


def check_turn(page, url, output, width):
    page.goto(url)
    page.click('.arrival a')
    page.wait_for_selector('#daily-insight-text')
    expect(page.locator('#speaker')).to_have_text('最近的你 · AI 生成 · 2025/03/06')
    expect(page.locator('#read')).to_be_hidden()
    expect(page.locator('#turn')).to_have_accessible_name('换一页')
    expect(page.locator('#turn svg')).to_have_count(1)
    expect(page.locator('#turn')).to_have_text('', use_inner_text=True)
    page.click('#turn')
    expect(page.locator('.speech .spirit[data-reply]')).to_have_count(1)
    expect(page.locator('#speaker')).to_contain_text('翻到一篇旧笔记')
    page.wait_for_timeout(310)
    summary = page.locator('#line').inner_text()
    graph = page.request.get(url + '/note-graph.json').json()
    card, = [s for n in graph['nodes'] for s in n['sections'] if s['summary'] == summary]
    assert card['title'] != summary
    page.screenshot(path=output / f'studio-old-{width}.png')
    page.click('#read')
    expect(page.locator('.note-reader-section h1')).to_have_text(card['title'])
    page.keyboard.press('Escape')
    page.wait_for_selector('dialog', state='hidden')
    page.click('#turn')
    expect(page.locator('#speaker')).to_have_text('连起来了！')
    expect(page.locator('#line')).to_have_text(graph['edges'][0]['reasons'][0]['reason'])
    page.wait_for_timeout(350)
    page.screenshot(path=output / f'studio-pair-{width}.png')
    page.click('#read')
    expect(page.locator('#sheet a.line')).to_have_count(2)
    page.wait_for_timeout(300)
    page.screenshot(path=output / f'studio-pair-links-{width}.png')
    page.locator('#sheet a.line').first.click()
    expect(page.locator('.note-reader-section')).to_be_visible()
    page.keyboard.press('Escape')
    expect(page.locator('#sheet a.line').first).to_be_focused()
    page.click('#sheet button.soft')
    expect(page.locator('#graph-detail h2')).to_have_text('关联理由')
    page.keyboard.press('Escape')
    expect(page.locator('#sheet a.line')).to_have_count(2)
    page.reload()
    expect(page.locator('#sheet a.line')).to_have_count(2)
    page.keyboard.press('Escape')
    page.wait_for_selector('dialog', state='hidden')
    expect(page.locator('#speaker')).to_have_text('连起来了！')
    page.evaluate("() => {for(let i=0;i<30;i++) document.querySelector('#turn').click()}")
    page.wait_for_timeout(380)
    assert page.locator('.speech').evaluate('el=>!el.getAnimations({subtree:true}).length')
    fits(page)
    print('summary, reply, pair, return, reload, rapid flips', width, flush=True)


def check_rediscovery(page, url, output, width):
    click = page.tap if width < 600 else page.click
    page.goto(url)
    click('.arrival a')
    expect(page.locator('#recent')).to_be_hidden()
    click('#turn')
    expect(page.locator('#speaker')).to_have_text(re.compile(r'^翻到一篇旧笔记 · [0-9/]+$'))
    expect(page.locator('#recent')).to_have_accessible_name('回到最近的你')
    expect(page.locator('#recent svg')).to_have_count(1)
    click('#recent')
    expect(page.locator('#speaker')).to_contain_text('最近的你')
    expect(page.locator('#turn')).to_be_focused()
    expect(page.locator('#recent')).to_be_hidden()
    click('#turn')
    expect(page.locator('#speaker')).to_have_text('连起来了！')
    for kind, label in [('angle', '换个角度看你'), ('quiet', '好久不见'), ('tag', '一个小发现')]:
        click('#turn')
        expect(page.locator('#speaker')).to_contain_text(label)
        page.wait_for_timeout(360)
        fits(page)
        assert page.evaluate("""()=>{
            const tag = document.querySelector('#speaker');
            const turn = document.querySelector('#turn').getBoundingClientRect();
            const recent = document.querySelector('#recent').getBoundingClientRect();
            return tag.scrollWidth === tag.clientWidth && !tag.innerText.includes('AI') &&
                turn.top === recent.top && turn.right <= recent.left && recent.width >= 44 && turn.width >= 44;
        }""")
        if kind == 'tag':
            expect(page.locator('#line')).to_contain_text('3 篇和 #散步')
        page.screenshot(path=output / f'studio-{kind}-{width}.png')
        click('#read')
        if kind == 'quiet':
            expect(page.locator('.note-reader-section h1')).to_have_text('花圃里的一小时')
        else:
            expect(page.locator('[data-pick="1"]')).to_have_attribute('aria-pressed', 'true')
            expect(page.locator('.from-house')).to_be_in_viewport()
            if kind == 'angle':
                expect(page.locator('.from-house + dd')).to_have_text(page.locator('#line').inner_text())
            else:
                expect(page.locator('.from-house')).to_contain_text('#散步')
        click('#close')
        page.wait_for_selector('dialog', state='hidden')
        expect(page.locator('#speaker')).to_contain_text(label)
    click('#recent')
    page.reload()
    expect(page.locator('#speaker')).to_contain_text('最近的你')
    print('rediscovery, domains, active tags, return', width, flush=True)


def check_boundaries(browser, url, output):
    long_title = 'AnUnbrokenTitle' * 6
    for mode in ('read', 'write'):
        page = browser.new_page(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
        if mode == 'read':
            page.add_init_script("""for(const k of ['localStorage','sessionStorage'])
                Object.defineProperty(window,k,{get(){throw new DOMException('blocked','SecurityError')}})""")
        else:
            page.add_init_script("Storage.prototype.setItem=()=>{throw new DOMException('full','QuotaExceededError')}")
        page.goto(url)
        page.click('.arrival a')
        expect(page.locator('#world-status')).to_contain_text('暂停')
        page.click('#theme')
        expect(page.locator('html')).to_have_class('night')
        page.click('#turn')
        page.click('#read')
        expect(page.locator('.note-reader-section')).to_be_visible()
        page.reload()
        expect(page.locator('.note-reader-section')).to_be_visible()
        page.keyboard.press('Escape')
        expect(page.locator('dialog')).to_be_hidden()
        page.goto(url + '/#note-browser')
        expect(page.locator('#note-browser-list li')).to_have_count(5)
        assert not page.locator('dialog').evaluate('d=>d.getAnimations().length')
        page.close()
    print('blocked storage and reduced motion', flush=True)

    page = browser.new_page(viewport=dict(width=390, height=844), reduced_motion='reduce')
    page.route('**/data/summaries.json*', lambda route: route.fulfill(json={'daily_insight': '观察'}))
    page.route('**/note-graph.json*', lambda route: route.fulfill(status=503))
    page.route('**/note-catalog.json*', lambda route: route.fulfill(status=503), times=1)
    page.goto(url)
    page.click('.arrival a')
    page.click('#turn')
    expect(page.locator('#turn')).to_have_accessible_name('加载失败，重试换页')
    expect(page.locator('#turn span')).to_be_visible()
    page.click('#turn')
    expect(page.locator('#speaker')).to_contain_text('翻到一篇旧笔记')
    assert page.locator('.speech').evaluate('el=>!el.getAnimations({subtree:true}).length')
    page.click('#read')
    expect(page.locator('.note-reader-section')).to_be_visible()
    page.close()
    print('catalog fallback and retry', flush=True)

    page = browser.new_page(color_scheme='dark')
    insight = '有一件值得记下的事。' * 17 + '回头再看看。'
    assert len(insight) == 176
    insight *= 4
    page.route('**/data/summaries.json*', lambda r: r.fulfill(json={'daily_insight': insight}))
    page.route('**/data/recent_notes.json*', lambda r: r.fulfill(json={'notes': [
        {'title': long_title, 'path': '/ai_notes/sample.md'}]}))
    page.route('**/ai_notes/sample.md', lambda r: r.fulfill(
        body='https://example.org/' + 'x' * 500 + '\n\n```html\n<script>' + 'z' * 500 + '</script>\n```'))
    nodes = [dict(id=str(i), title=long_title + str(i), sections=[]) for i in range(500)]
    nodes[0]['sections'] = [{'title': long_title, 'summary': '一段摘要。', 'href': '/ai_notes/sample.md'}]
    edges = [dict(source=str(i), target=str(i + 1), reasons=[]) for i in range(498)]
    page.route('**/note-graph.json*', lambda r: r.fulfill(json={'nodes': nodes, 'edges': edges}))
    page.goto(url)
    page.click('.arrival a')
    page.wait_for_selector('#world-room canvas')
    expect(page.locator('#world-playback')).to_have_count(0)
    for w, h in [(390, 844), (1440, 900), (320, 568), (650, 880), (651, 900), (1101, 880), (1251, 880),
                 (1340, 880), (1341, 880), (1366, 768), (1920, 1080)]:
        page.set_viewport_size(dict(width=w, height=h))
        expect(page.locator('#more')).to_be_visible()
        fits(page)
        assert page.evaluate("""()=>{
            const box=s=>document.querySelector(s).getBoundingClientRect()
            return box('.brand').right<=box('.house').left || box('.brand').bottom<=box('.house').top
        }""")
        if w not in (390, 1440, 320):
            continue
        if w != 320:
            expect(page.locator('.entrances')).to_be_in_viewport(ratio=1)
        page.screenshot(path=output / f'studio-long-{w}.png')
        page.click('#more')
        expect(page.locator('.prose')).to_have_text(insight)
        page.keyboard.press('Escape')
        expect(page.locator('dialog')).to_be_hidden()
        page.click('#turn')
        expect(page.locator('#line')).to_have_text('一段摘要。')
        fits(page)
        page.click('#read')
        page.wait_for_selector('pre')
        assert page.locator('pre').evaluate('el=>el.scrollWidth>el.clientWidth')
        assert not page.locator('#sheet script').count()
        fits(page)
        page.click('#close')
        expect(page.locator('dialog')).to_be_hidden()
        page.click('#turn')
        page.click('[data-open=map]')
        page.select_option('#graph-note-select', '301')
        expect(page.locator('#graph-detail h2')).to_have_text(long_title + '301')
        page.wait_for_timeout(400)
        fits(page)
        page.screenshot(path=output / f'studio-dense-{w}.png')
        page.click('#close')
        expect(page.locator('dialog')).to_be_hidden()
    page.close()
    print('704 characters, long title, code, 500 nodes, 11 viewports', flush=True)

    page = browser.new_page(viewport=dict(width=390, height=844))
    page.route('**/note-catalog.json*', lambda r: r.fulfill(status=503), times=1)
    page.goto(url + '/notes.html')
    page.get_by_text('重新读取').click()
    expect(page.locator('#note-browser-list li')).to_have_count(5)
    page.route('**/note-sections/*?body=1', lambda r: r.abort(), times=1)
    page.click('summary')
    expect(page.locator('details[open]')).to_contain_text('无法读取正文')
    page.click('summary')
    page.click('summary')
    expect(page.locator('details[open] .note-browser-body')).to_contain_text('反馈')
    page.close()
    print('catalog and expanded body retry', flush=True)


def check_recovery(browser, url, output):
    page = browser.new_page(viewport=dict(width=390, height=844), color_scheme='dark')
    held = []
    pattern = '**/note-graph.json*'
    page.route(pattern, lambda route: held.append(route))
    page.goto(url)
    page.click('.arrival a')
    page.wait_for_selector('#world-room canvas')
    page.click('[data-open=map]')
    page.wait_for_selector('#graph-status')
    page.wait_for_timeout(550)
    page.screenshot(path=output / 'studio-loading.png')
    held.pop().fulfill(status=503)
    retry = page.get_by_text('重新读取')
    retry.wait_for()
    page.wait_for_timeout(350)
    page.screenshot(path=output / 'studio-retry.png')
    page.unroute(pattern)
    retry.click()
    page.wait_for_selector('#graph-canvas')
    page.click('#close')
    page.wait_for_selector('dialog', state='hidden')

    page.emulate_media(reduced_motion='reduce')
    page.evaluate("""() => {
        window.charts = new Set();
        window.ResizeObserver = class extends ResizeObserver {
            observe(element, options) {
                if (element.id === 'graph-canvas') charts.add(this);
                super.observe(element, options);
            }
            disconnect() {
                charts.delete(this);
                super.disconnect();
            }
        };
    }""")
    for _ in range(20):
        page.locator('[data-open=map]').press('Enter')
        page.wait_for_selector('#graph-canvas')
        assert page.evaluate('charts.size === 1')
        page.keyboard.press('Escape')
        page.wait_for_selector('dialog', state='hidden')
        assert page.evaluate("""() => charts.size === 0 && !document.querySelector('#graph-canvas') &&
            document.querySelectorAll('#world-room canvas').length === 1""")
    page.close()
    print('delayed graph, 503, retry, 20 open/close cycles', flush=True)


def check_transition(page):
    heights = page.evaluate("""async () => {
        const d = document.querySelector('dialog'), height = () => d.getBoundingClientRect().height;
        const start = height();
        document.querySelector('[data-pick="2"]').click();
        await new Promise(requestAnimationFrame);
        const move = d.getAnimations().find(a => a.effect.getKeyframes().some(f => f.height));
        move.pause();
        move.currentTime = 130;
        const mid = height();
        move.finish();
        return [start, mid, height(), move.effect.getTiming().duration];
    }""")
    assert heights[0] > heights[1] > heights[2] and heights[3] == 260, heights


def check_garden(browser, url):
    page = browser.new_page(viewport=dict(width=1440, height=900), color_scheme='light', reduced_motion='no-preference')
    page.goto(url)
    seen = set()
    exercise = Path(__file__).with_name('garden_browser.js').read_text()
    for selector in ['.arrival', '.entrances']:
        if selector == '.entrances':
            page.click('.arrival a')
            page.wait_for_selector('#world-room canvas')
        page.wait_for_selector(selector)
        for _ in range(2):
            seen.update(page.evaluate(exercise))
            page.click('#theme')
    assert len(seen) == 26, seen
    page.close()
    print('8 replies, 26 anomalies, idle scheduling and cleanup', flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    args.output.mkdir(exist_ok=True, parents=True)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel='chrome')
        errors = []
        def record_error(error):
            errors.append(str(error))
        with preview('everyday-mixed') as url:
            for w, h in [(390, 844), (1440, 900)]:
                page = browser.new_page(viewport=dict(width=w, height=h), has_touch=w < 600, color_scheme='light')
                page.on('pageerror', record_error)
                page.set_default_timeout(6000)
                check_reading(page, url, args.output, w)
                page.close()
                page = browser.new_page(viewport=dict(width=w, height=h), has_touch=w < 600, color_scheme='light')
                page.on('pageerror', record_error)
                page.set_default_timeout(6000)
                check_turn(page, url, args.output, w)
                page.close()
            check_boundaries(browser, url, args.output)
            check_recovery(browser, url, args.output)
            check_garden(browser, url)
        with preview('rediscovery') as url:
            for w, h in [(320, 568), (390, 844), (1440, 900)]:
                page = browser.new_page(viewport=dict(width=w, height=h), has_touch=w < 600, color_scheme='light')
                page.on('pageerror', record_error)
                page.set_default_timeout(6000)
                check_rediscovery(page, url, args.output, w)
                page.close()
        for scenario in ['empty', 'seeded-history']:
            with preview(scenario) as url:
                page = browser.new_page(viewport=dict(width=390, height=844), device_scale_factor=2)
                page.on('pageerror', record_error)
                page.goto(url)
                page.click('.arrival a')
                if scenario == 'empty':
                    expect(page.locator('#empty-state')).to_contain_text('python run.py --analyze')
                    expect(page.locator('#world-source')).to_have_text('离线示例')
                    page.click('#read')
                    expect(page.locator('#sheet')).to_contain_text('可能计费')
                    page.keyboard.press('Escape')
                    page.click('[data-open=memory]')
                    expect(page.locator('#sheet')).not_to_contain_text('时间未知')
                    page.click('#close')
                else:
                    page.click('#turn')
                    expect(page.locator('#speaker')).to_contain_text('2025-W15')
                    page.set_viewport_size({'width': 320, 'height': 568})
                    expect(page.locator('#more')).to_be_visible()
                    assert page.locator('.choices').evaluate('''el =>
                        Math.max(...Array.from(el.children, b=>b.offsetHeight)) === el.offsetHeight''')
                    page.set_viewport_size({'width': 390, 'height': 844})
                    page.click('#read')
                    expect(page.locator('#roadmap-list li')).to_have_count(2)
                    expect(page.locator('#roadmap-list')).to_contain_text('记忆压缩')
                page.wait_for_timeout(420)
                fits(page)
                page.screenshot(path=args.output / f'studio-{scenario}-390.png')
                page.close()
                print(scenario, flush=True)
        assert not errors, errors
        browser.close()


if __name__ == '__main__':
    main()
