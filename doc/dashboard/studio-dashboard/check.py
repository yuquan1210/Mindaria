from pathlib import Path
from playwright.sync_api import sync_playwright

out = Path(__file__).resolve().parents[2] / 'screenshots/studio-dashboard'
with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome')
    print(browser.version)
    for key in 'abc':
        for w,h in [(1440,900),(390,844)]:
            page = browser.new_page(viewport=dict(width=w,height=h),device_scale_factor=1)
            page.goto('http://127.0.0.1:8745/?'+key)
            def shot(suffix):
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
                page.screenshot(path=out/(key+suffix+'.png'))
            shot('' if w==1440 else '-mobile')
            page.locator(f'a[href="?{key}0"]').first.click()
            page.wait_for_selector('article')
            shot('-read' if w==1440 else '-read-mobile')
            page.locator('.related').first.click()
            assert page.locator('article h2').inner_text()=='评审前的十分钟'
            page.locator('.back').click()
            page.wait_for_url('**/?'+key)
            page.close()
