"""Validate visible changes, not just which effect was selected."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

out=Path(__file__).resolve().parents[2]/'screenshots/studio-dashboard'
url='http://127.0.0.1:8745/'
effects=['tree','fence','title','button','cloud']
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome')
    print(browser.version)
    for w,h in [(1400,870),(390,844)]:
        page=browser.new_page(viewport=dict(width=w,height=h),color_scheme='light',reduced_motion='reduce')
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.set_default_timeout(5000)
        page.goto(url+'spirits/garden.html')
        expect(page.locator('article')).to_have_count(4)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        if w==1400:
            page.locator('main').screenshot(path=out/'garden.png')
        for i,key in enumerate(['pip','pot','iris','cap']):
            page.locator('.sky').nth(i).click()
        if w==1400:
            page.locator('main').screenshot(path=out/'garden-awake.png')
        for i,key in enumerate(['pip','pot','iris','cap','pip']):
            page.locator('footer a').nth(i).click()
            expect(page.locator('body')).to_have_attribute('data-echo',effects[i])
            def sky():
                return page.locator('#meadow').evaluate('c=>c.toDataURL()')
            changed=sky()
            if i in (2,3):
                target='#titlemark' if i==2 else '.arrival .gold'
                assert page.locator(target).evaluate("""el=>{
                    const style=getComputedStyle(el,'::after')
                    return style.content!=='none' && style.clipPath==='none' && style.animationName==='none'
                }""")
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.screenshot(path=out/f'garden-{effects[i]}-{w}.png')
            page.click('.arrival .spirit')
            assert page.get_attribute('body','data-echo') is None
            assert (changed!=sky())==(i in (0,1,4))
            page.click('.arrival a')
            page.wait_for_selector('.world-stage canvas')
            assert 'spirit='+key in page.url
            page.click('.speech .spirit')
            page.click('.speech .spirit')
            page.click('#read')
            page.click('#close')
            page.click('footer a:first-child')
        assert not errors,errors
        page.close()
    page=browser.new_page(color_scheme='dark',reduced_motion='no-preference')
    page.goto(url+'sun.html?welcome&spirit=pip')
    before=page.locator('#meadow').evaluate('c=>c.toDataURL()')
    for name in effects:
        page.click('.arrival .spirit')
        page.wait_for_selector(f'body[data-echo="{name}"]')
        page.wait_for_selector('body:not([data-echo])')
        assert page.locator('#meadow').evaluate('c=>c.toDataURL()')==before
    # Drive the first spontaneous landscape response without user input.
    auto=browser.new_page(reduced_motion='no-preference')
    auto.clock.install()
    auto.add_init_script('Math.random=()=>0.15')
    auto.goto(url+'sun.html?welcome&spirit=pip')
    auto.wait_for_selector('.arrival .spirit')
    auto.clock.run_for(11700)
    expect(auto.locator('body')).to_have_attribute('data-echo','tree')
    auto.clock.run_for(1800)
    assert auto.get_attribute('body','data-echo') is None
