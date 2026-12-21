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
        assert len(names)==24 and set(fragments+shifts+('question',))<=set(names)
        for name in names:
            page.select_option('select',name)
            frame=page.frames[-1]
            frame.wait_for_url('**/sun.html?*demo='+name)
            frame.wait_for_selector(f'body[data-echo="{name}"]')
            assert frame.evaluate('document.documentElement.scrollWidth<=innerWidth')
            if name in ('tree','cloud','fence')+shifts:
                if name=='cloud':
                    frame.evaluate("""async()=>{
                        const {paint}=await import('./meadow.mjs')
                        const c=document.createElement('canvas')
                        const pixels=()=>new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer)
                        for(const night of [false,true]){
                            paint(c,night)
                            const colors=new Set(pixels())
                            for(let phase=0;phase<4;phase++){
                                paint(c,night,'cloud',phase)
                                if(pixels().some(color=>!colors.has(color)))throw Error('New cloud color')
                            }
                        }
                    }""")
                if name in shifts:
                    assert frame.evaluate("document.documentElement.classList.contains('night')") == (name=='drop')
                assert frame.evaluate("""async()=>{
                    const {paint}=await import('./meadow.mjs')
                    const normal=document.createElement('canvas')
                    paint(normal,document.documentElement.classList.contains('night'))
                    return normal.toDataURL()!==document.querySelector('#meadow').toDataURL()
                }""")
            elif name in fragments:
                canvases=frame.locator('.fragment canvas')
                expect(canvases).to_have_count(2 if name in ('slide','tear') else 1)
                for canvas in canvases.all():
                    expect(canvas).to_be_visible()
                expect(frame.locator('.fragment')).to_have_css('pointer-events','none')
                if name in ('slide','tear'):
                    expect(frame.locator('.slice svg')).to_be_visible()
                    assert frame.evaluate("""()=>{
                        const sky=document.querySelector('#meadow').toDataURL()
                        const layers=[...document.querySelectorAll('.slice')]
                        return layers.length===2 && layers.every(el=>
                            getComputedStyle(el).boxShadow==='none' &&
                            getComputedStyle(el).backgroundColor==='rgba(0, 0, 0, 0)' &&
                            el.querySelector('canvas').toDataURL()===sky)
                    }""")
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
                    if name=='zipper':
                        assert frame.evaluate("""()=>{
                            const pixels=c=>new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer)
                            const colors=new Set(pixels(document.querySelector('#meadow')))
                            return pixels(document.querySelector('.fragment canvas')).every(p=>colors.has(p))
                        }""")
                    if name=='missing':
                        assert x<.45 and y>.75
                    if name=='dusk':
                        assert x>.65 and y<.3
                    if name=='coarse':
                        assert x>.65 and .35<y<.7
            elif name=='question':
                assert frame.locator('.period').evaluate("""mark=>{
                    const line=mark.parentElement
                    const flash=getComputedStyle(mark,'::after')
                    const visible=getComputedStyle(mark).visibility==='hidden' &&
                        flash.visibility==='visible' && flash.content==='"?"'
                    const box=()=>JSON.stringify(line.getBoundingClientRect())
                    const during=box()
                    delete document.body.dataset.echo
                    const normal=box()
                    document.body.dataset.echo='question'
                    return visible && during===normal && line.textContent==='A little world made of you.'
                }""")
            elif name in ('title','button'):
                target='#titlemark' if name=='title' else '.arrival .gold'
                assert frame.locator(target).evaluate("""el=>{
                    const style=getComputedStyle(el,'::after')
                    const logo=el.querySelector('svg')
                    const read=()=>logo?getComputedStyle(logo).filter:getComputedStyle(el).boxShadow
                    const during=read(),effect=document.body.dataset.echo
                    const visible=style.content!=='none' && style.animationName==='none' && style.boxShadow==='none'
                    delete document.body.dataset.echo
                    const normal=read()
                    document.body.dataset.echo=effect
                    return visible&&during===normal
                }""")
            else:
                assert frame.locator('.leak').evaluate("""el=>{
                    const r=el.getBoundingClientRect()
                    const code=getComputedStyle(el.querySelector('code'))
                    const pin=getComputedStyle(el,'::after')
                    return code.borderLeftWidth==='0px'&&code.boxShadow==='none'&&pin.outlineStyle==='none'&&
                        r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight
                }""")
            if name in fragments+shifts or name in ('tree','cloud','flower','star','memory','title','button','fence','question'):
                page.screenshot(path=out/f'garden-{name}-{w}.png')
            # The spirit cannot cancel or replace an independently staged effect.
            frame.locator('.spirit:visible').click()
            assert frame.get_attribute('body','data-echo')==name
        assert not errors,errors
        page.close()

    # Both views must use the original palette, with visible motion outside
    # the house and text. Switch views through the actual gallery control.
    for w,h in [(1400,870),(390,844)]:
        page=browser.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce')
        page.set_default_timeout(6000)
        page.goto(url+'spirits/echoes.html#drop')
        for name in shifts:
            page.select_option('select',name)
            for room in [False,True]:
                frame=page.frames[-1]
                frame.wait_for_url('**/sun.html?'+('' if room else 'welcome&')+'demo='+name)
                frame.wait_for_selector(f'body[data-echo="{name}"]')
                if room:
                    frame.wait_for_selector('.world-stage canvas')
                info=frame.evaluate("""async name=>{
                 const {paint}=await import('./meadow.mjs')
                 const base=document.createElement('canvas'),test=document.createElement('canvas')
                 const pixels=c=>new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer)
                 const dark=name==='drop'
                 const {wind}=paint(base,dark)
                 const original=pixels(base),palette=new Set(original)
                 const {width:w,height:h}=base
                 const masks=[...document.querySelectorAll('.house,.message,nav,.controls,.brand,#titlemark,.arrival')].map(e=>e.getBoundingClientRect())
                 function visible(i){
                    const x=(i%w+.5)*innerWidth/w,y=(Math.floor(i/w)+.5)*innerHeight/h
                    return !masks.some(r=>x>r.left&&x<r.right&&y>r.top&&y<r.bottom)
                 }
                 let changed=0,extra=0
                 for(const frame of [7,12,15]){
                   paint(test,dark,name,frame)
                   const now=pixels(test)
                   let left=w,right=-1
                   for(let i=0;i<now.length;i++)if(original[i]!==now[i]){
                      if(name==='drop'){
                        left=Math.min(left,i%w)
                        right=Math.max(right,i%w)
                      }
                      if(name==='pine'){
                        const row=i-i%w
                        if(!original.subarray(row,row+w).includes(now[i]))throw Error('Vertical shift')
                      }
                      if(!palette.has(now[i]))extra++
                      if(visible(i))changed++
                   }
                   if(right-left>6)throw Error('Displacement escaped the cloud tile')
                 }
                 return {changed,extra,grass:wind.grass.length,leaves:wind.crowns.length}
                }""",name)
                assert info['changed']>50 and info['extra']==0,(name,w,room,info)
                assert info['grass'] and info['leaves']
                if room:
                    page.screenshot(path=out/f'garden-room-{name}-{w}.png')
                page.click('#scene')
        page.close()

    # Moving slices must restore the scene and leave the entry link clickable.
    moving=browser.new_page(reduced_motion='no-preference')
    moving.clock.install()
    for speed,ms in [('',360),('slow&',1440)]:
        moving.goto(url+'sun.html?welcome&'+speed+'demo=question')
        moving.wait_for_selector('body[data-echo="question"]')
        moving.clock.run_for(ms//2)
        assert moving.get_attribute('body','data-echo')=='question'
        moving.clock.run_for(ms//2+50)
        expect(moving.locator('.period')).to_be_visible()
        assert moving.get_attribute('body','data-echo') is None
    for name in fragments:
        moving.goto(url+'sun.html?welcome&demo='+name)
        moving.wait_for_selector('.fragment')
        moving.locator('.arrival a').click(trial=True)
        moving.clock.fast_forward(700)
        assert moving.locator('.fragment').count()==0
        assert moving.get_attribute('body','data-echo') is None
    for name in shifts:
        moving.goto(url+'sun.html?welcome&demo='+name)
        moving.wait_for_selector('body[data-echo]')
        def terrain():
            return moving.locator('#meadow').evaluate('c=>c.toDataURL()')
        moving.clock.run_for(250)
        displaced=terrain()
        moving.clock.run_for(420)
        assert moving.get_attribute('body','data-echo') is None
        assert terrain()!=displaced
        assert moving.evaluate("""async()=>{
            const {paint}=await import('./meadow.mjs')
            const normal=document.createElement('canvas')
            paint(normal,document.documentElement.classList.contains('night'))
            return normal.toDataURL()===document.querySelector('#meadow').toDataURL()
        }""")
        moving.clock.run_for(2150)
        assert moving.get_attribute('body','data-echo')==name
    # Successive loops must move a different single star. Slow playback
    # should still be visible when the real-time one has already cleared.
    moving.goto(url+'sun.html?welcome&slow&demo=drop')
    moving.wait_for_selector('body[data-echo]')
    def changed_columns(expect_cloud):
        return moving.evaluate("""async expectCloud=>{
            const {paint}=await import('./meadow.mjs')
            const normal=document.createElement('canvas')
            paint(normal,true)
            const {width:w,height:h}=normal
            const pixels=c=>new Uint32Array(c.getContext('2d').getImageData(0,0,w,h).data.buffer)
            const a=pixels(normal),b=pixels(document.querySelector('#meadow'))
            const xs=new Set()
            const cloudColors=new Uint32Array(new Uint8Array([
              0x79,0x6c,0x9d,255, 0x50,0x4d,0x7c,255
            ]).buffer)
            const cloud=rgba=>cloudColors.includes(rgba)
            const cuts=new Set()
            let removed=0,dragged=0
            for(let i=0;i<a.length;i++)if(a[i]!==b[i]){
              xs.add(i%w)
              if(cloud(a[i])&&!cloud(b[i])){removed++;cuts.add(i%w)}
              if(!cloud(a[i])&&cloud(b[i]))dragged++
            }
            if(expectCloud){
              if(!removed||!dragged)throw Error('Cloud edge did not move with star')
            }else if(removed||dragged)throw Error('Cloud moved before contact')
            if(expectCloud==='left'){
              const pieces=[...cuts].filter(x=>!cuts.has(x-1))
              if(pieces.length!==3)throw Error('Left cloud edge must separate into three pieces')
            }
            return [...xs]
        }""",expect_cloud)
    moving.clock.run_for(1850)
    first=changed_columns('left')
    moving.clock.run_for(3900)
    approach=changed_columns(False)
    moving.clock.run_for(1100)
    second=changed_columns('right')
    assert first and second and max(first)<min(second)
    assert len(approach)==3 and set(approach)<=set(second)
    assert max(first)-min(first)==6 and max(second)-min(second)==4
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
            # CSS fades finish on the browser's timeline, outside the mock JS clock.
            expect(page.locator('dialog')).to_be_hidden()
            page.clock.run_for(250)
            assert wind_visible()
            page.click('#play')
            assert not wind_visible()
        page.close()

    # Inject constant draws to observe the real scheduler and theme filters.
    auto=browser.new_page(reduced_motion='no-preference',color_scheme='light')
    auto.clock.install()
    auto.add_init_script("Math.random=()=>.1499")
    auto.goto(url+'sun.html?welcome')
    auto.wait_for_selector('.arrival .spirit')
    def snapshot(selector):
        return auto.locator(selector).evaluate('c=>c.toDataURL()')
    initial=snapshot('#meadow')
    air=snapshot('#air')
    auto.clock.run_for(2000)
    assert air!=snapshot('#air') and initial==snapshot('#meadow')
    # The breeze has passed by 9s. The first leaf does not fall until 10s.
    auto.clock.run_for(7000)
    assert snapshot('#air')==air
    auto.clock.run_for(1000)
    assert auto.get_attribute('body','data-echo') is None
    # .1499 maps to a 10,798 ms interval.
    auto.clock.run_for(1000)
    for i,name in enumerate(('cloud','skip','cloud','drop')):
        if i==2:
            auto.click('#theme')
            initial=snapshot('#meadow')
        if i:
            auto.clock.run_for(8398)
        assert auto.get_attribute('body','data-echo')==name
        auto.clock.run_for(2400)
        assert snapshot('#meadow')==initial
    auto.close()

    # Disallow environment events when the user has disabled motion, and during a greeting.
    for mode in ('reduce','no-preference'):
        page=browser.new_page(reduced_motion=mode)
        page.clock.install()
        page.add_init_script("Math.random=()=>.14")
        page.goto(url+'sun.html?welcome')
        page.wait_for_selector('.arrival .spirit')
        page.clock.run_for(9400)
        if mode=='no-preference':
            page.click('.arrival .spirit')
        page.clock.run_for(1900)
        assert page.get_attribute('body','data-echo') is None
        page.close()
