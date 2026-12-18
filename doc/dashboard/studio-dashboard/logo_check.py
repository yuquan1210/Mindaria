from pathlib import Path
from playwright.sync_api import sync_playwright, expect

out = Path(__file__).resolve().parents[2] / 'screenshots/studio-dashboard'
with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome')
    for width,height in [(1280,900),(390,844)]:
        page = browser.new_page(viewport=dict(width=width,height=height),color_scheme='light')
        page.set_default_timeout(5000)
        page.goto('http://127.0.0.1:8745/logos.html')
        assert page.evaluate('Array.from(document.images).every(img=>img.naturalWidth>0)')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        if width == 1280:
            page.locator('main').screenshot(path=out/'logos.png')
        for i,key in enumerate('abcd'):
            page.locator('.full').nth(i).click()
            page.wait_for_selector('#titlemark img')
            for mode in ('day','night'):
                page.locator("#titlemark img").evaluate("img=>img.decode()")
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth && document.querySelector("#titlemark img").naturalWidth>0')
                page.screenshot(path=out/f'logo-{key}-{mode}-{width}.png')
                page.click('#theme')
            page.click('.arrival a')
            expect(page.locator('.brand img')).to_have_attribute('src',f'logos/{key}-icon.svg')
            page.wait_for_selector('.world-stage canvas')
            page.click('.brand a')
            page.click('#compare')
        page.close()
