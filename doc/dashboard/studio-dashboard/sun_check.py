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
        expect(page.locator('html')).to_have_class('night')
        click('#theme')
        page.wait_for_timeout(2200)
        shot('day')
        click('#play')
        click('#theme')
        shot('night')
        click('#theme')
        click('#play')
        click('#turn')
        click('#read')
        shot('memory')
        click('[data-pick="1"]')
        click('[data-pick="2"]')
        click('#close')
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
