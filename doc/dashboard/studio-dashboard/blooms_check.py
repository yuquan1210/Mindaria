"""Exercise the plant concepts, shared heart display and original wordmark."""
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

out = Path(__file__).resolve().parents[2] / 'screenshots/studio-dashboard'
url = 'http://127.0.0.1:8745/'
keys = ['sol', 'chime', 'maple', 'pond']


def check_heart(canvas):
    assert canvas.evaluate("""c=>{
        const ctx=c.getContext('2d')
        const scale=c.height===60?3:1
        const pink=(x,y)=>{
            const [r,g,b]=ctx.getImageData(x*scale,y*scale,1,1).data
            return r===255&&g===145&&b===118
        }
        const rows=['.xx.xx.','xxxxxxx','.xxxxx.','..xxx..','...x...']
        for(let y=0;y<=c.height/scale-5;y++)for(let x=0;x<=c.width/scale-7;x++){
            if(rows.every((row,j)=>[...row].every((v,i)=>(v==='x')===pink(x+i,y+j))))return true
        }
        return false
    }""")


with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome')
    print(browser.version)
    for width, height in [(1400, 870), (390, 844)]:
        page = browser.new_page(viewport=dict(width=width, height=height),
                                color_scheme='light', reduced_motion='reduce')
        page.set_default_timeout(5000)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(url+'spirits/blooms.html')
        expect(page.locator('article')).to_have_count(4)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        if width == 1400:
            page.locator('main').screenshot(path=out/'blooms.png')
        else:
            page.screenshot(path=out/'blooms-phone.png', full_page=True)
        page.click('#night')
        page.click('#heart')
        for canvas in page.locator('.bot').all():
            check_heart(canvas)
        if width == 1400:
            page.locator('main').screenshot(path=out/'blooms-heart.png')
        for key in keys:
            page.click(f'#{key} a')
            expect(page.locator('html')).to_have_class('night')
            expect(page.locator('#titlemark .glint')).to_have_count(0)
            for selector in ['.arrival', '.speech']:
                if selector == '.speech':
                    page.click('.arrival a')
                    page.wait_for_selector('.world-stage canvas')
                assert 'bloom='+key in page.url
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                button = page.locator(selector+' .spirit')
                canvas = button.locator('canvas')
                assert canvas.evaluate('el=>el.width===25')
                idle = canvas.evaluate('c=>c.toDataURL()')
                button.click()
                check_heart(canvas)
                assert page.get_attribute('body','data-echo') is None
                if width == 390 and selector == '.speech':
                    page.locator('.speech').screenshot(path=out/f'bloom-{key}-speech.png')
                button.click()
                assert idle == canvas.evaluate('c=>c.toDataURL()')
            page.click('.brand a')
            page.click('#compare')
            expect(page.locator('#night')).to_have_attribute('aria-pressed','true')
        page.add_init_script('Math.random=()=>0.2')
        page.click('header a')
        page.click('.arrival .spirit')
        check_heart(page.locator('.arrival canvas'))
        if width == 1400:
            page.screenshot(path=out/'bloom-original.png')
        assert not errors, errors
        page.close()

    page = browser.new_page(reduced_motion='no-preference')
    page.clock.install()
    for key in keys:
        page.goto(url+'sun.html?welcome&bloom='+key)
        canvas = page.locator('.arrival canvas')
        idle = canvas.evaluate('c=>c.toDataURL()')
        page.click('.arrival .spirit')
        check_heart(canvas)
        page.clock.run_for(300)
        check_heart(canvas)
        page.clock.run_for(900)
        assert idle == canvas.evaluate('c=>c.toDataURL()')
        assert page.get_attribute('body','data-echo') is None
