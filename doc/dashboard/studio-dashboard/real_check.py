"""Opt-in local check of existing single-file Dashboard output. Review masks before sharing."""
import argparse
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

# Run on a disposable page. Draw one glyph per original character rectangle
# without reflowing the text (including clipped lines and Latin characters).
MASK = r"""([selector,layer])=>{
 const canvas=document.createElement('canvas')
 canvas.width=innerWidth*devicePixelRatio; canvas.height=innerHeight*devicePixelRatio
 Object.assign(canvas.style,{position:'fixed',inset:0,width:'100vw',height:'100vh',pointerEvents:'none',zIndex:999})
 const ctx=canvas.getContext('2d')
 ctx.scale(devicePixelRatio,devicePixelRatio)
 const seen=new Set()
 for(const root of document.querySelectorAll(selector)){
   const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
   while(walker.nextNode()){
     const n=walker.currentNode
     if(seen.has(n)||!n.textContent.trim())continue
     seen.add(n)
     const p=n.parentElement,style=getComputedStyle(p)
     if(p.closest('details:not([open])')&&!p.closest('summary'))continue
     ctx.save()
     for(let a=p;a;a=a.parentElement)if(getComputedStyle(a).overflow!=='visible'){
       const r=a.getBoundingClientRect()
       ctx.beginPath();ctx.rect(r.left,r.top,r.width,r.height);ctx.clip()
     }
     ctx.fillStyle=style.color
     let offset=0
     for(const c of n.textContent){
       const range=new Range()
       range.setStart(n,offset);offset+=c.length;range.setEnd(n,offset)
       if(/\s/u.test(c))continue
       const r=range.getBoundingClientRect()
       if(r.width)ctx.fillRect(r.left+.12*r.width,r.top+.19*r.height,.76*r.width,.62*r.height)
     }
     ctx.restore()
     if(!p.dataset.masked){p.dataset.masked='true';p.dataset.css=p.style.cssText}
     p.style.webkitTextFillColor='transparent'
     p.style.textShadow='none'
   }
 }
 canvas.className='redaction';document.querySelector(layer).append(canvas)
}"""
GRAPH_MASK="""const proto=CanvasRenderingContext2D.prototype, original=proto.fillText
proto.fillText=function(t,...args){return original.call(this,this.canvas.id==='graph-canvas'?t.replace(/\\S/gu,'■'):t,...args)}"""

PRIVATE_TEXT = (
    '#note-browser-list strong,#note-browser-list .note-meta,.note-browser-excerpt,.note-browser-body,'
    '.note-reader-section .note-meta,.note-reader-section h1,.reader-body,.note-siblings li,'
    '.related-notes li,#graph-detail,.tab-page p,.tab-page .line,.tab-page small'
)


def capture(page, url, out, width):
    errors = []
    page.on('pageerror', lambda error: errors.append(error))
    page.set_default_timeout(8000)
    page.add_init_script(GRAPH_MASK)

    def shot(name):
        page.wait_for_timeout(520)
        expect(page.locator('#speaker')).not_to_contain_text('AI')
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.evaluate(MASK, ['#line,.world-bubble,#dashboard-title,#last-updated,#speaker', 'body'])
        if page.locator('dialog').is_visible():
            page.evaluate(MASK, [PRIVATE_TEXT, 'dialog'])
        page.screenshot(path=out / f'after-{name}-{width}.png')
        page.evaluate("""()=>{
            document.querySelectorAll('[data-masked]').forEach(el=>{
                el.style.cssText=el.dataset.css;
                delete el.dataset.masked;
                delete el.dataset.css;
            });
            document.querySelectorAll('.redaction').forEach(c=>c.remove());
        }""")

    page.goto(url)
    page.click('.arrival a')
    page.wait_for_selector('#world-room canvas')
    page.wait_for_selector('#daily-insight-text')
    page.wait_for_timeout(1750)
    expect(page.locator('#world-playback')).to_have_count(0)
    expect(page.locator('#read')).to_be_hidden()
    expect(page.locator('#speaker')).not_to_contain_text('AI')
    expect(page.locator('#speaker')).to_contain_text('最近的你')
    expect(page.locator('#more')).to_be_hidden()
    expect(page.locator('.entrances')).to_be_in_viewport(ratio=1)
    shot('room')
    page.click('#theme')
    page.click('[data-open=list]')
    page.wait_for_selector('#note-browser-list summary')
    expect(page.locator('#note-page-top, dialog [data-theme-toggle]')).to_have_count(0)
    page.locator('#content').evaluate('e=>e.scrollTop=e.scrollHeight')
    expect(page.locator('#note-browser-status')).to_be_in_viewport()
    shot('pagination')
    pager = page.locator('#note-page-bottom')
    if pager.is_visible():
        for direction in ['next', 'previous']:
            button = pager.locator(f'[data-icon={direction}]')
            before = button.bounding_box()['y']
            button.click()
            expect(button).to_be_focused()
            expect(button).to_be_in_viewport()
            if direction == 'next':
                shot('pagination-next')
            assert abs(button.bounding_box()['y'] - before) < 1

    page.locator('#content').evaluate('e=>e.scrollTop=0')
    page.click('summary')
    page.wait_for_function('document.querySelector(".note-browser-body")?.innerText.length>10')
    shot('list')
    page.click('details[open] a')
    page.wait_for_selector('.note-reader-section')
    shot('read')
    if page.locator('.related-notes a').count():
        page.click('.jump')
        page.locator('.related-notes a').first.click()
        page.wait_for_selector('.note-reader-section')
        page.keyboard.press('Escape')
        expect(page.locator('.related-notes a').first).to_be_focused()
    page.click('.note-graph-link')
    page.wait_for_selector('#graph-detail h2')
    page.click('[data-zoom=in]')
    page.evaluate(r"""()=>{
        const option=document.querySelector('#graph-note-select').selectedOptions[0];
        option.text=option.text.replace(/\S/gu,'■');
    }""")
    page.locator('#content').evaluate('e=>e.scrollTop=0')
    shot('graph')
    page.go_back()
    page.wait_for_selector('.note-reader-section')
    page.reload()
    page.wait_for_selector('.note-reader-section')
    page.click('#back')
    page.wait_for_selector('details[open] a')
    expect(page.locator('details[open] a')).to_be_focused()
    page.click('#close')
    page.wait_for_selector('dialog',state='hidden')
    page.click('[data-open=memory]')
    page.wait_for_selector('#profile-text')
    expect(page.locator('#heading svg, dialog [data-theme-toggle]')).to_have_count(0)
    expect(page.locator('.portrait #profile-text')).to_be_visible()
    shot('memory')
    page.locator('#recent-notes-list a').first.click()
    page.wait_for_selector('.note-reader-section')
    page.click('#close')
    page.wait_for_selector('dialog',state='hidden')
    page.click('#turn')
    expect(page.locator('#speaker')).to_contain_text('翻到一篇旧笔记')
    expect(page.locator('#speaker')).not_to_contain_text('AI')
    shot('old')
    page.click('#read')
    page.wait_for_selector('.note-reader-section')
    page.click('#back')
    page.wait_for_selector('dialog', state='hidden')
    expect(page.locator('#read')).to_be_focused()
    page.click('#recent')
    expect(page.locator('#speaker')).to_contain_text('最近的你')
    expect(page.locator('#turn')).to_be_focused()
    page.click('#turn')
    expect(page.locator('#speaker')).to_contain_text('连起来了！')
    shot('pair')
    page.click('#read')
    expect(page.locator('#sheet a.line')).to_have_count(2)
    page.click('#close')
    page.wait_for_selector('dialog', state='hidden')
    for kind, label in [('angle', '换个角度看你'), ('quiet', '好久不见'), ('tag', '一个小发现')]:
        page.click('#turn')
        expect(page.locator('#speaker')).to_contain_text(label)
        shot(kind)
        page.click('#read')
        if kind == 'quiet':
            page.wait_for_selector('.note-reader-section')
        else:
            expect(page.locator('.from-house')).to_be_in_viewport()
        page.click('#close')
        page.wait_for_selector('dialog', state='hidden')
    assert not errors
    print(f'Existing output passed at {width}px')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--url', required=True)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    if urlsplit(args.url).hostname not in ('localhost', '127.0.0.1'):
        parser.error('Use the local Dashboard server')
    args.output.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel='chrome')
        for w, h in [(390, 844), (1440, 900)]:
            page = browser.new_page(viewport=dict(width=w, height=h), color_scheme='light')
            capture(page, args.url, args.output, w)
            page.close()
        browser.close()


if __name__ == '__main__':
    main()
