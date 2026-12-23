"""Optional end-to-end tests. Requires Playwright and Chromium, no external network."""
from pathlib import Path
from threading import Thread
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from shutil import which
from playwright.sync_api import sync_playwright

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

root=Path(__file__).resolve().parents[1]/'public'
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(server.server_port)
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(permissions=['clipboard-read','clipboard-write'])
    page.set_default_timeout(4000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:errors.append(r.url) if r.status>=400 or not r.url.startswith(url) else None)
    page.goto(url)
    page.wait_for_selector('#score')
    assert page.inner_text('#score')=='79'
    for width in [320,375,390,461,620,768,901,1071,1440]:
        page.set_viewport_size(dict(width=width,height=850))
        for button in page.locator('#networks button').all():
            button.click()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert page.locator('details').count()==7
            assert page.locator('#rewrites article').count()==3
            assert button.get_attribute('aria-pressed')=='true'
    page.click('#clear')
    assert page.inner_text('#score')=='–'
    text='Trying 3 new recipes on Saturday. 🍲\n\nWhich one should I cook?'
    page.fill('#draft',text)
    page.click('[data-key="facebook"]')
    assert page.input_value('#draft')==text
    page.click('#analyze')
    assert page.locator('details[open]').count()==1
    page.click('#all')
    assert page.locator('details[open]').count()==7
    page.click('#all')
    assert page.locator('details[open]').count()==0
    for key in ['emoji','lines']:
        page.click('#'+key)
        assert page.is_visible('#check')
    for tab in ['timing','tags','rewrites']:
        page.click('[data-panel="'+tab+'"]')
        assert page.is_visible('#'+tab)
    assert 'recipes' in page.text_content('#tags')
    assert 'Facebook' in page.text_content('#timing')
    page.locator('#rewrites .copy').first.click()
    assert page.evaluate('navigator.clipboard.readText()')==page.locator('#rewrites article p').first.text_content()
    page.locator('#rewrites .use').first.click()
    assert page.input_value('#draft')!=text
    page.click('#undo')
    assert page.input_value('#draft')==text
    page.click('#library')
    page.locator('#hooks .use').first.click()
    assert page.input_value('#draft').endswith(text)
    page.click('#info')
    page.click('#close')
    page.click('#premium')
    assert page.get_attribute('#plan a','href')=='https://rzp.io/rzp/qia3NDt'
    page.click('#close')
    assert page.url.rstrip('/')==url
    links=page.locator('footer a').evaluate_all('links=>links.map(a=>a.href)')
    assert len(links)==9
    titles=set()
    for link in links:
        page.goto(link)
        titles.add(page.title())
        page.wait_for_selector('#networks [aria-pressed="true"]')
        assert page.get_attribute('body','data-start')==page.get_attribute('#networks [aria-pressed="true"]','data-key')
        page.click('#example')
        assert page.inner_text('#score')!='–'
    assert len(titles)==9
    assert not errors,errors
    browser.close()
server.shutdown()
print('Browser checks passed on all platforms, 9 viewport widths and 9 search routes.')
