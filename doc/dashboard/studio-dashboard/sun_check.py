"""Exercise the isolated D prototype after starting preview.py."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

out = Path(__file__).resolve().parents[2] / 'screenshots/studio-dashboard'
with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome')
    print(browser.version)
    for w,h in [(1440,900),(390,844)]:
        page = browser.new_page(viewport=dict(width=w,height=h),device_scale_factor=1,color_scheme='light')
        errors = []
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.set_default_timeout(4000)
        page.goto('http://127.0.0.1:8745/sun.html?welcome')
        click=page.click
        def shot(name):
            page.wait_for_timeout(240)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.screenshot(path=out/f'sun-{name}-{w}.png')
        expect(page.locator('#titlemark svg')).to_have_attribute('aria-label','Mindoria')
        shot('welcome')
        click('#theme')
        shot('welcome-night')
        click('.arrival a')
        page.wait_for_selector('.world-stage canvas')
        expect(page.locator('.brand h1')).to_have_text('Mindoria')
        assert not page.locator('.brand svg').count()
        expect(page.locator('html')).to_have_class('night')
        click('#theme')
        page.wait_for_timeout(2200)
        shot('day')
        click('#play')
        click('#theme')
        shot('night')
        click('#theme')
        click('#play')
        click('nav [data-open="memory"]')
        expect(page.locator('#heading')).to_have_text('观察室')
        expect(page.locator('.portrait small')).to_contain_text('AI 侧写')
        display=page.locator('nav [data-open="memory"] svg')
        expect(display).to_have_attribute('viewBox','0 0 20 15')
        for target in ('#heading svg','.portrait svg'):
            assert page.locator(target).inner_html()==display.inner_html()
        shot('memory')
        # Sample the actual rendered frame at both ends and in the middle.
        for tab in [1,2,0]:
            heights=page.evaluate('''async tab=>{
                const panel=document.querySelector('dialog')
                const height=()=>panel.getBoundingClientRect().height
                const start=height()
                document.querySelectorAll('.filters button')[tab].click()
                await new Promise(r=>requestAnimationFrame(r))
                const motion=panel.getAnimations().find(a=>a.effect.getKeyframes().some(f=>f.height))
                if(!motion)throw Error('Missing resize motion')
                motion.pause()
                motion.currentTime=motion.effect.getTiming().duration/2
                const middle=height()
                motion.finish()
                return [start,middle,height()]
            }''',tab)
            start,middle,end=heights
            assert min(start,end)<middle<max(start,end),heights
        click('#close')
        expect(page.locator('dialog')).to_be_hidden()
        expect(page.locator('nav [data-open="memory"]')).to_be_focused()
        click('#turn')
        click('[data-open="list"]')
        page.select_option('#domain',label='生活')
        click('[data-open="n0"]')
        click('#source summary')
        shot('note')
        click('#url summary')
        click('#fetch')
        page.get_by_text('重试').click()
        expect(page.locator('#summary')).to_contain_text('听众')
        click('[data-open="n1"]')
        click('#back')
        expect(page.locator('#source')).to_have_attribute('open','')
        page.keyboard.press('Escape')
        expect(page.locator('#domain')).to_have_value('生活')
        click('#back')
        click('[data-open="map"]')
        click('[data-pick="2"]')
        shot('map')
        click('#content .gold')
        click('#back')
        expect(page.locator('[data-pick="2"]')).to_have_attribute('aria-pressed','true')
        click('#close')
        assert not errors,errors
        page.close()
    page = browser.new_page(reduced_motion='reduce')
    page.goto('http://127.0.0.1:8745/sun.html')
    page.wait_for_selector('.world-stage canvas')
    expect(page.locator('#play')).to_have_attribute('title','播放房间')
    for w,h in [(320,568),(375,667),(650,880),(651,900),(800,950),(1101,880),
                (1180,780),(1250,880),(1251,880),(1340,880),(1341,880),(1280,800),(1366,768),(1920,1080)]:
        page.set_viewport_size(dict(width=w,height=h))
        assert page.evaluate("""()=>{
          const box=x=>document.querySelector(x).getBoundingClientRect()
          const a=box('.brand'),r=box('.house')
          return (r.left>=a.right||r.top>=a.bottom)&&document.documentElement.scrollWidth<=innerWidth
        }"""),w
    page.focus('#read')
    page.keyboard.press('Enter')
    page.keyboard.press('Escape')
    expect(page.locator('#read')).to_be_focused()
    assert not page.locator('dialog').evaluate('d=>d.open || d.getAnimations().length')
    page.close()

    for w,h in [(1280,820),(390,844)]:
        page=browser.new_page(viewport=dict(width=w,height=h),color_scheme='light',has_touch=w<600)
        page.set_default_timeout(6000)
        click=page.tap if w<600 else page.click
        page.goto('http://127.0.0.1:8745/sun.html?memories')
        page.wait_for_selector('#designs article')
        for theme in ['day','night']:
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.screenshot(path=out/f'observation-options-{theme}-{w}.png')
            click('#theme')
        for key in ('window','lens','pixel','pages'):
            choice=f'[data-choice="{key}"]'
            click(choice)
            expect(page.locator('#heading')).to_have_text('观察室')
            expect(page.locator('.portrait small')).to_contain_text('AI 侧写')
            assert page.locator(choice+' svg').inner_html()==page.locator('.portrait svg').inner_html()
            expect(page.locator('#heading svg')).to_be_visible()
            page.wait_for_timeout(260)
            page.evaluate('''()=>{
                const pick=i=>document.querySelectorAll('.filters button')[i].click()
                pick(1);pick(2);pick(0);pick(1)
            }''')
            expect(page.locator('.tab-page')).to_contain_text('活跃标签')
            page.wait_for_timeout(320)
            assert page.evaluate('''()=>{
                const d=document.querySelector('dialog')
                return !d.getAnimations().length && d.scrollWidth<=d.clientWidth
            }''')
            page.keyboard.press('Escape')
            expect(page.locator('dialog')).to_be_hidden()
            expect(page.locator(choice)).to_be_focused()
        click('article:nth-child(2) a')
        page.wait_for_selector('.world-stage canvas')
        expect(page.locator('nav [data-open="memory"]')).to_have_text('观察室')
        click('#turn')
        expect(page.locator('#read')).to_contain_text('观察室')
        click('#read')
        expect(page.locator('#heading')).to_have_text('观察室')
        expect(page.locator('.tab-page')).to_contain_text('周快照')
        click('#back')
        expect(page.locator('dialog')).to_be_hidden()
        page.close()
