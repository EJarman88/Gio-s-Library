"""Run against an isolated local Wrangler with schema applied and localhost allowed."""
from playwright.sync_api import sync_playwright
import os
url='http://127.0.0.1:8787'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required'])
    errors=[]
    def page(width):
        p=b.new_page(viewport={'width':width,'height':940})
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('console',lambda m:print(m.text[:155]) if m.type=='error' else None)
        p.route('**/config.js',lambda route:route.fulfill(content_type='text/javascript',body='window.GIO_CONFIG={api:location.origin}'))
        token=p.request.post(url+'/api/admin/login',data={'key':os.environ['LOCAL_TEST_ADMIN']}).json()['token']
        p.add_init_script("sessionStorage.setItem('gio_token','"+token+"')")
        p.goto(url+'/lounge/')
        p.wait_for_selector('#orders button',timeout=30000)
        assert p.locator('#orders button').count()==5
        print(p.locator('#presence').inner_text(),errors)
        return p
    p=page(990)
    p.click('nav button:nth-child(5)')
    q=page(390)
    q.click('nav button:nth-child(5)')
    p.wait_for_function("document.querySelector('#presence').textContent.includes('Admin')",timeout=30000)
    p.click('#mic')
    p.wait_for_function("document.querySelector('#mic').textContent==='Mute'")
    q.wait_for_function("Array.from(document.querySelectorAll('audio')).some(a=>a.srcObject&&a.currentTime>0.1)",timeout=15000)
    print('two peers and remote audio passed')
    p.click('#mic')
    p.click('nav button:first-child')
    p.click('#orders button')
    p.wait_for_selector('#lift:enabled',timeout=12000)
    p.locator('#counter').screenshot(path='/tmp/velvet.png')
    p.click('#lift')
    for _ in range(3):
        p.click('#sip')
        p.wait_for_selector('#lift:enabled',timeout=10000)
    assert 'Empty' in p.inner_text('#message')
    p.click('#sink')
    p.wait_for_selector('#orders button:enabled')
    p.click('nav button:nth-child(5)')
    q.click('nav button:first-child')
    q.click('#switch')
    q.wait_for_selector('#orders button:nth-child(8)')
    assert q.locator('#mode').inner_text()=='ADULTS'
    p.wait_for_function("document.querySelector('#presence').textContent.includes('first')")
    print('isolation, drink, serve, sip, toss passed')
    for n in [2,3,4]:
        q.click('nav button:nth-child('+str(n)+')')
        q.click('#table canvas')
        print(q.inner_text('#score'))
    q.click('nav button:nth-child(5)')
    q.click('#jitsi')
    assert q.locator('#web').get_attribute('href').startswith('https://meet.jit.si/')
    assert q.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not errors,errors
    print('mobile layout and invitation passed')
