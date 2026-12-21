"""Verify original sprout reactions and wordmark options on the isolated preview."""
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

out = Path(__file__).resolve().parents[2] / 'screenshots/studio-dashboard'
url = 'http://127.0.0.1:8745/'
replies = ['smile', 'heart', 'wink', 'tune', 'nap', 'stars', 'board', 'gears']

with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome')
    print(browser.version)
    for width, height in [(1400, 870), (390, 844)]:
        page = browser.new_page(viewport=dict(width=width, height=height),
                                color_scheme='light', reduced_motion='reduce')
        page.set_default_timeout(5000)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(url+'spirits/pip.html')
        cards = page.locator('#replies canvas')
        expect(cards).to_have_count(8)
        poses = cards.evaluate_all('items=>items.map(c=>c.toDataURL())')
        assert len(set(poses)) == 8
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.locator('#replies').screenshot(path=out/f'pip-replies-{width}.png')
        page.click('#all')
        assert len(set(cards.evaluate_all('items=>items.map(c=>c.toDataURL())'))) == 1
        page.click('#all')
        assert cards.evaluate_all('items=>items.map(c=>c.toDataURL())') == poses
        expect(page.locator('#marks a').first).to_contain_text('已采用')
        page.locator('#marks').screenshot(path=out/f'pip-marks-{width}.png')
        page.click('#theme')
        page.locator('#marks').screenshot(path=out/f'pip-marks-night-{width}.png')
        for i, key in enumerate(['plain','glint','orbit','stray']):
            page.locator('#marks a').nth(i).click()
            expect(page.locator('#titlemark svg')).to_be_visible()
            expect(page.locator('html')).to_have_class('night')
            expect(page.locator('#titlemark .glint')).to_have_count(int(key=='glint'))
            if key == 'glint':
                assert page.locator('.glint').evaluate('el=>el.getBoundingClientRect().left>innerWidth/2')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.click('.arrival a')
            page.wait_for_selector('.world-stage canvas')
            page.click('.brand a')
            expect(page.locator(f'#letters-{key}')).to_have_count(1)
            page.click('#compare')
            expect(page.locator('#marks')).to_be_in_viewport()
        page.click('#switch')
        expect(page.locator('#replies canvas')).to_have_count(2)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.locator('#replies').screenshot(path=out/f'pip-rare-{width}.png')
        assert not errors, errors
        page.close()

    # The PCB follows the mirrored silhouette, including the stem and both
    # leaves. The doors swing beyond the chassis and then close symmetrically.
    page = browser.new_page()
    page.goto(url+'spirits/pip.html?rare')
    page.wait_for_selector('#gears canvas')
    assert page.evaluate('''async()=>{
        const {mountPip}=await import('./replies.mjs')
        const canvas=document.createElement('canvas')
        const draw=mountPip(canvas)
        const pixels=()=>canvas.getContext('2d').getImageData(0,0,canvas.width,60).data
        const idle=pixels()
        draw('board',8)
        const back=pixels()
        let copper=[0,0,0,0]
        for(let y=0;y<60;y++)for(let x=0;x<90;x++){
            const i=(y*90+x)*4
            if(back[i+3]!==idle[(y*90+89-x)*4+3])return false
            if(back[i]===255&&back[i+1]===187)copper[y>=24?3:y>=21?2:x<45?0:1]++
        }
        if(copper.some(count=>!count))return false
        const spans=[]
        for(let i=0;i<20;i++){
            draw('gears',i)
            const data=pixels()
            // Leaves occupy rows 0–20. Doors can pass in front of the stem
            // in rows 21–23 as they swing out, but cannot remove any
            // part of the original silhouette, including the outer rim.
            for(let k=0;k<idle.length;k++){
                if(k<21*90*4&&data[k]!==idle[k])return false
                if(k%4===3&&idle[k]&&!data[k])return false
            }
            let first=90,last=0
            for(let x=0;x<90;x++)if(data[4*(40*90+x)+3]){
                first=Math.min(first,x)
                last=Math.max(last,x)
            }
            if(first+last!==89)return false
            spans.push(last-first)
        }
        return spans[8]>spans[0]+24&&spans[8]>spans[5]&&spans[19]===spans[0]
    }''')
    page.close()

    # Drive both stages through the actual click handler, including a rapid
    # second click halfway through the flip. Keep random draws local to a click.
    for opening in [True, False]:
        page = browser.new_page(viewport=dict(width=390,height=844),
                                color_scheme='light',reduced_motion='no-preference')
        page.clock.install()
        page.goto(url+'sun.html'+('?welcome' if opening else ''))
        if opening:
            expect(page.locator('#letters-plain')).to_have_count(1)
        if not opening:
            page.wait_for_selector('.world-stage canvas')
        button = page.locator('.spirit:visible')
        pixels = 'el=>el.querySelector("canvas").toDataURL()'
        idle = button.evaluate(pixels)
        bounds = button.bounding_box()
        idle_canvas = button.locator('canvas').bounding_box()
        sky = page.locator('#meadow').evaluate('el=>el.toDataURL()')

        def click(probability, choice):
            return button.evaluate("""(button,values)=>{
                const normal=Math.random
                Math.random=()=>values.shift()??.4
                try{button.click()}finally{Math.random=normal}
                return button.dataset.reply
            }""", [probability, choice])

        assert click(.05, .1) == 'board'
        page.clock.run_for(730)
        assert button.evaluate(pixels) == poses[6]
        if opening:
            page.screenshot(path=out/'pip-board-phone.png')
        assert click(.001, .1) == 'smile'
        assert click(.10, 0) == 'heart'
        assert click(.099, .9) == 'gears'
        page.clock.run_for(710)
        assert button.evaluate(pixels) == poses[7]
        assert button.bounding_box() == bounds
        doors = button.locator('canvas').bounding_box()
        assert doors == idle_canvas
        assert doors['height'] == bounds['height']
        assert doors['width'] == bounds['width']*1.5
        if not opening:
            assert doors['x'] + doors['width'] + 4 <= page.locator('#line').bounding_box()['x']
            page.locator('.message').screenshot(path=out/'pip-gears-speech.png')
        page.clock.run_for(1030)
        assert button.evaluate(pixels) == idle
        assert page.get_attribute('body','data-echo') is None
        assert page.locator('#meadow').evaluate('el=>el.toDataURL()') == sky
        page.close()

    page = browser.new_page(reduced_motion='no-preference')
    page.clock.install()
    page.goto(url+'spirits/pip.html')
    page.click('#all')
    # The extended poses hold for different numbers of frames.
    samples = [set() for _ in replies]
    for _ in range(18):
        page.clock.run_for(200)
        frames = page.locator('#replies canvas').evaluate_all('items=>items.map(c=>c.toDataURL())')
        for group, pixels in zip(samples, frames):
            group.add(pixels)
    for name, group in zip(replies, samples):
        assert len(group) >= 3, name
    assert page.locator('#replies canvas').evaluate_all('items=>items.map(c=>c.toDataURL())') == poses
    assert page.evaluate("""async()=>{
        const {chooseReply,hidden}=await import('./replies.mjs')
        let previous=''
        for(let i=0;i<1000;i++){
            const key=chooseReply(previous,false)
            if(hidden.includes(key)||previous===key)return false
            previous=key
        }
        return true
    }""")
