# From repo root, run python -m http.server 8101 --bind 127.0.0.1, then python tests/library-xr.py
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 for w,h in [(920,600),(390,844)]:
  p=b.new_page(viewport={'width':w,'height':h},has_touch=w<400)
  errs=[]
  p.on('pageerror',lambda e:errs.append(str(e)))
  p.route('**/*',lambda r:r.continue_() if '127.0.0.1' in r.request.url else r.abort())
  p.route('**/config.js',lambda r:r.fulfill(body=''))
  p.route('**/?start=wing',lambda r:r.fulfill(body=open('index.html').read().replace('initVR();initStreet();',open('tests/library-xr.js').read()+'initVR();initStreet();'),content_type='text/html'))
  p.goto('http://127.0.0.1:8101/?start=wing')
  print(w,errs,flush=True)
  p.wait_for_function("document.body.classList.contains('f2')")
  p.wait_for_timeout(2400)

  print('wing',p.evaluate('document.body.className'),errs,flush=True)
  print(p.evaluate('exercise()'),errs,flush=True)
  assert not errs
  p.close()
