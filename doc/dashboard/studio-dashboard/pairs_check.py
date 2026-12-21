"""Check the three new designs, combinations and round trips in the local prototype."""
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

out = Path(__file__).resolve().parents[2] / 'screenshots/studio-dashboard'
url = 'http://127.0.0.1:8745/spirits/pairs.html'
designs = [('honey', 'e'), ('mist', 'f'), ('courier', 'g')]

with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome')
    print(browser.version)
    for width, height in [(1400, 870), (390, 844)]:
        page = browser.new_page(viewport=dict(width=width, height=height),
                                color_scheme='light', reduced_motion='reduce')
        page.set_default_timeout(5000)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(url)
        expect(page.locator('article')).to_have_count(3)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        if width == 1400:
            page.locator('main').screenshot(path=out/'pairs.png')
        for button in page.locator('.scene button').all():
            canvas = button.locator('canvas')
            before = canvas.evaluate('c=>c.toDataURL()')
            button.click()
            assert canvas.evaluate('c=>c.toDataURL()') != before
        if width == 1400:
            page.locator('main').screenshot(path=out/'pairs-awake.png')
        for i, (bot, logo) in enumerate(designs):
            page.locator('article nav a').nth(i).click()
            expect(page.locator('#titlemark img')).to_have_attribute('src', f'logos/{logo}.svg')
            assert 'pair='+bot in page.url
            assert 'Welcome back' not in page.locator('body').inner_text()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            expect(page.locator('.arrival a')).to_be_in_viewport()
            page.screenshot(path=out/f'pair-{bot}-{width}.png')
            page.click('#theme')
            expect(page.locator('html')).to_have_class('night')
            page.click('#theme')
            name = page.get_attribute('.arrival .spirit', 'aria-label')
            page.click('.arrival a')
            page.wait_for_selector('.world-stage canvas')
            expect(page.locator('.brand img')).to_have_attribute('src', f'logos/{logo}-icon.svg')
            expect(page.locator('.speech .spirit')).to_have_attribute('aria-label', name)
            page.click('.brand a')
            page.click('#compare')
            expect(page.locator('#bot')).to_have_value(bot)
            expect(page.locator('#font')).to_have_value(logo)
        page.select_option('#bot', 'mist')
        page.select_option('#font', 'e')
        page.click('#go')
        expect(page.locator('.arrival .spirit')).to_have_attribute('aria-label', '芽点 · 水晶 · 点一下')
        expect(page.locator('#titlemark img')).to_have_attribute('src', 'logos/e.svg')
        assert not errors, errors
        page.close()
