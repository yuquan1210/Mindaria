from pathlib import Path
from playwright.sync_api import sync_playwright, expect

out = Path(__file__).resolve().parents[2] / 'screenshots/studio-dashboard'
url = 'http://127.0.0.1:8745/'
with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome')
    print(browser.version)
    for w,h in [(1500,960),(390,844)]:
        page=browser.new_page(viewport=dict(width=w,height=h),color_scheme='light', reduced_motion='reduce')
        page.set_default_timeout(4500)
        errors=[]
        page.on('pageerror', lambda e:errors.append(str(e)))
        page.goto(url+'spirits/')
        expect(page.locator('article')).to_have_count(4)
        if w==1500:
            page.locator('main').screenshot(path=out/'spirits.png')
        for i,key in enumerate(['moth','dew','crow','fox']):
            page.locator('article nav a:last-child').nth(i).click()
            expect(page.locator('#titlemark svg')).to_be_visible()
            for selector in ['.arrival','.speech']:
                if selector=='.speech':
                    page.click('.arrival a')
                    page.wait_for_selector('.world-stage canvas')
                assert 'spirit='+key in page.url
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                button=page.locator(selector+' .spirit')
                def pixels():
                    return button.locator('canvas').evaluate('c=>c.toDataURL()')
                base=pixels()
                button.click()
                assert pixels()!=base
                button.click()
                assert pixels()==base
                if w==1500 and selector=='.arrival' or w==390 and selector=='.speech':
                    page.screenshot(path=out/f'spirit-{key}-{w}.png')
            page.click('.brand a')
            page.click('#compare')
        assert not errors,errors
        page.close()
    page=browser.new_page(color_scheme='dark',reduced_motion='no-preference')
    page.goto(url+'sun.html?welcome&spirit=crow')
    meadow=page.locator('#meadow')
    initial=meadow.evaluate('c=>c.toDataURL()')
    page.click('.arrival .spirit')
    page.wait_for_function("base=>document.querySelector('#meadow').toDataURL()!==base",arg=initial)
    page.wait_for_function("base=>document.querySelector('#meadow').toDataURL()===base",arg=initial)
    expect(page.locator('html')).to_have_class('night')
