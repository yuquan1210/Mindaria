from pathlib import Path
from playwright.sync_api import sync_playwright

out = Path(__file__).resolve().parents[2] / 'screenshots/studio-dashboard'
with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome')
    print(browser.version)
    for key in 'abcdef':
        for w,h in [(1440,900),(390,844)]:
            page = browser.new_page(viewport=dict(width=w,height=h),device_scale_factor=1)
            page.goto('http://127.0.0.1:8745/?'+key)
            if key in 'def':
                page.wait_for_selector('canvas')
                page.wait_for_timeout(2400)
            def shot(suffix):
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
                page.screenshot(path=out/(key+suffix+'.png'))
            shot('' if w==1440 else '-mobile')
            if key in 'de':
                page.locator('summary').click()
                assert page.locator('details').get_attribute('open') is not None
                page.locator('summary').click()
            if key == 'f':
                page.get_by_text('上周快照').click()
                assert '播客' in page.locator('.focus').inner_text()
                page.get_by_text('最近观察').click()
                assert '书桌' in page.locator('.focus').inner_text()
            page.locator(f'a[href="?{key}0"]').first.click()
            page.wait_for_selector('article')
            if key in 'def':
                page.wait_for_selector('canvas')
                page.wait_for_timeout(600)
            shot('-read' if w==1440 else '-read-mobile')
            page.locator('.related').first.click()
            assert page.locator('article h2').inner_text()=='评审前的十分钟'
            page.locator('.back').click()
            page.wait_for_url('**/?'+key)
            page.close()
