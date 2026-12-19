"""Exercise the production-independent meadow, including spontaneous events."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

out = Path(__file__).resolve().parents[2] / 'screenshots/studio-dashboard'
url = 'http://127.0.0.1:8745/'
shifts = ('drop','skip','pine')
fragments = ('slide','missing','zipper','dusk','coarse','tear')
with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome')
    print(browser.version)
    for w,h in [(1400,870),(390,844)]:
        page = browser.new_page(viewport=dict(width=w,height=h),color_scheme='light',reduced_motion='reduce')
        page.set_default_timeout(5000)
        errors = []
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(url+'spirits/echoes.html')
        page.wait_for_selector('option',state='attached')
        names = page.locator('option').evaluate_all('items=>items.map(item=>item.value)')
        assert len(names)==23 and set(fragments+shifts)<=set(names)
        for name in names:
            page.select_option('select',name)
            frame=page.frames[-1]
            frame.wait_for_url('**/sun.html?*demo='+name)
            frame.wait_for_selector(f'body[data-echo="{name}"]')
            assert frame.evaluate('document.documentElement.scrollWidth<=innerWidth')
            if name in ('tree','cloud','fence')+shifts:
                if name in shifts:
                    assert frame.evaluate("document.documentElement.classList.contains('night')") == (name=='drop')
                assert frame.evaluate("""async()=>{
                    const {paint}=await import('./meadow.mjs')
                    const normal=document.createElement('canvas')
                    paint(normal,document.documentElement.classList.contains('night'))
                    return normal.toDataURL()!==document.querySelector('#meadow').toDataURL()
                }""")
            elif name in fragments:
                expect(frame.locator('.fragment canvas')).to_be_visible()
                expect(frame.locator('.fragment')).to_have_css('pointer-events','none')
                if name in ('slide','tear'):
                    expect(frame.locator('.slice svg')).to_be_visible()
                else:
                    x, y = frame.evaluate('''()=>{
                        const pixels=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data
                        const sky=document.querySelector('#meadow')
                        const a=pixels(sky),b=pixels(document.querySelector('.fragment canvas'))
                        let x=0,y=0,n=0
                        for(let i=0;i<a.length;i+=4){
                            if(a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2])continue
                            x+=(i/4)%sky.width
                            y+=Math.floor(i/4/sky.width)
                            n++
                        }
                        if(!n)throw Error('No changed pixels')
                        return [x/n/sky.width,y/n/sky.height]
                    }''')
                    if name=='missing':
                        assert x<.45 and y>.75
                    if name=='dusk':
                        assert x>.65 and y<.3
                    if name=='coarse':
                        assert x>.65 and .35<y<.7
            elif name in ('title','button'):
                target='#titlemark' if name=='title' else '.arrival .gold'
                assert frame.locator(target).evaluate("""el=>{
                    const style=getComputedStyle(el,'::after')
                    return style.content!=='none' && style.animationName==='none'
                }""")
            else:
                assert frame.locator('.leak').evaluate("""el=>{
                    const r=el.getBoundingClientRect()
                    return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight
                }""")
            if name in fragments+shifts or name in ('tree','cloud','flower','star','memory','title','button','fence'):
                page.screenshot(path=out/f'garden-{name}-{w}.png')
            # The spirit cannot cancel or replace an independently staged effect.
            frame.locator('.spirit:visible').click()
            assert frame.get_attribute('body','data-echo')==name
        assert not errors,errors
        page.close()

    # Moving slices must restore the scene and leave the entry link clickable.
    moving=browser.new_page(reduced_motion='no-preference')
    moving.clock.install()
    for name in fragments:
        moving.goto(url+'sun.html?welcome&demo='+name)
        moving.wait_for_selector('.fragment')
        moving.locator('.arrival a').click(trial=True)
        moving.clock.fast_forward(3300)
        assert moving.locator('.fragment').count()==0
        assert moving.get_attribute('body','data-echo') is None
    for name in shifts:
        moving.goto(url+'sun.html?welcome&demo='+name)
        moving.wait_for_selector('body[data-echo]')
        def terrain():
            return moving.locator('#meadow').evaluate('c=>c.toDataURL()')
        moving.clock.run_for(1500)
        displaced=terrain()
        moving.clock.run_for(2300)
        assert moving.get_attribute('body','data-echo') is None
        assert terrain()!=displaced
        assert moving.evaluate("""async()=>{
            const {paint}=await import('./meadow.mjs')
            const normal=document.createElement('canvas')
            paint(normal,document.documentElement.classList.contains('night'))
            return normal.toDataURL()===document.querySelector('#meadow').toDataURL()
        }""")
        moving.clock.run_for(1300)
        assert moving.get_attribute('body','data-echo')==name
    moving.close()

    # Instrument time and random draws without touching scene state.
    for room in [False,True]:
        page=browser.new_page(color_scheme='light',reduced_motion='no-preference')
        page.clock.install()
        page.add_init_script('Math.random=()=>0.12')
        page.goto(url+'sun.html'+('' if room else '?welcome'))
        if room:
            page.wait_for_selector('.world-stage canvas')
        button=page.locator('.spirit:visible')
        def sky():
            return page.locator('#meadow').evaluate('el=>el.toDataURL()')
        def face():
            return button.locator('canvas').evaluate('el=>el.toDataURL()')
        base=sky()
        neutral=face()
        for _ in range(3):
            button.click()
            assert face()!=neutral
            page.clock.run_for(450)
            assert sky()==base and page.get_attribute('body','data-echo') is None
            # Sample after the 2.4s idle blink on the second greeting.
            page.clock.run_for(950)
            assert face()==neutral
        if room:
            def wind_visible():
                return page.locator('#air').evaluate("""c=>c.getContext('2d')
                    .getImageData(0,0,c.width,c.height).data.some(v=>v)""")
            assert wind_visible()
            page.click('#read')
            assert not wind_visible()
            page.clock.fast_forward(60000)
            assert page.get_attribute('body','data-echo') is None
            page.click('#close')
            page.clock.run_for(250)
            assert wind_visible()
            page.click('#play')
            assert not wind_visible()
        page.close()

    # Exactly .15 misses, .1499 hits. Skip the next two checks after a hit.
    auto=browser.new_page(reduced_motion='no-preference',color_scheme='light')
    auto.clock.install()
    auto.add_init_script("Math.random=()=>.15")
    auto.goto(url+'sun.html?welcome')
    auto.wait_for_selector('.arrival .spirit')
    def snapshot(selector):
        return auto.locator(selector).evaluate('c=>c.toDataURL()')
    initial=snapshot('#meadow')
    air=snapshot('#air')
    auto.clock.run_for(2000)
    assert air!=snapshot('#air') and initial==snapshot('#meadow')
    auto.clock.run_for(4300)
    assert auto.get_attribute('body','data-echo') is None
    auto.evaluate('Math.random=()=>.1499')
    auto.clock.run_for(6000)
    assert auto.get_attribute('body','data-echo')=='cloud'
    auto.clock.run_for(2400)
    assert snapshot('#meadow')==initial
    for gap in (3600,6000):
        auto.clock.run_for(gap)
        assert auto.get_attribute('body','data-echo') is None
    auto.clock.run_for(6000)
    assert auto.get_attribute('body','data-echo')=='skip'
    auto.clock.run_for(2400)
    assert snapshot('#meadow')==initial
    auto.click('#theme')
    night=snapshot('#meadow')
    assert night!=initial
    auto.clock.run_for(15600)
    assert auto.get_attribute('body','data-echo')=='cloud'
    auto.clock.run_for(18000)
    assert auto.get_attribute('body','data-echo')=='drop'
    auto.clock.run_for(2400)
    assert snapshot('#meadow')==night
    auto.close()

    # Disallow environment events when the user has disabled motion, and during a greeting.
    for mode in ('reduce','no-preference'):
        page=browser.new_page(reduced_motion=mode)
        page.clock.install()
        page.add_init_script("Math.random=()=>.14")
        page.goto(url+'sun.html?welcome')
        page.wait_for_selector('.arrival .spirit')
        page.clock.run_for(4500)
        if mode=='no-preference':
            page.click('.arrival .spirit')
        page.clock.run_for(1900)
        assert page.get_attribute('body','data-echo') is None
        page.close()
