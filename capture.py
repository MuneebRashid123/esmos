import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    pg=b.new_page(viewport={'width':390,'height':844})
    errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8802/',wait_until='networkidle')
    pg.wait_for_timeout(1500)
    d=pg.evaluate("""()=>{const pl=document.getElementById('pl'),sp=document.getElementById('sp');
      return {hidden:pl.hidden,pl:pl.innerHTML,sp:sp.innerHTML,lgn:document.getElementById('lgn').hidden,
      appDisp:document.querySelector('.app').style.display,hash:location.hash,
      bodyCls:document.body.className,htmlCls:document.documentElement.className,
      scripts:[...document.querySelectorAll('script')].length,styles:[...document.querySelectorAll('style')].length}}""")
    print({k:(v if not isinstance(v,str) or len(v)<80 else len(v)) for k,v in d.items()})
    print('errors',errs)
    json.dump(d,open('capture.json','w'))
    pg.screenshot(path='/tmp/land_m.png')
    b.close()
