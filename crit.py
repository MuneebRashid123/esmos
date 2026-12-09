import json
from playwright.sync_api import sync_playwright
JS=r"""()=>{
const sheet=[...document.styleSheets].find(s=>s.href&&/style\.css/.test(s.href));
const strip=sel=>sel.replace(/::?(before|after|first-line|first-letter|placeholder|selection|marker|-webkit-[a-z-]+|-moz-[a-z-]+)/g,'').replace(/:(hover|focus|focus-visible|focus-within|active|visited|link|target)\b/g,'');
const els=[...document.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return e.closest('#pl')?(r.top<1000&&r.height>=0&&!e.closest('svg')||e.matches('svg,svg *')&&r.top<1000):true});
const match=sel=>{try{return sel.split(',').some(p=>{p=strip(p.trim());if(!p||/^(html|body|:root|\\*)$/.test(p))return true;return els.some(e=>e.matches(p))})}catch(e){return true}};
const out=[],kf={},ff=[];
function walk(rules,acc){for(const r of rules){
 if(r.type===1){if(match(r.selectorText))acc.push(r.cssText)}
 else if(r.type===4||r.type===12){const inner=[];walk(r.cssRules,inner);if(inner.length)acc.push(r.cssText.slice(0,r.cssText.indexOf('{')+1)+inner.join('')+'}')}
 else if(r.type===5)ff.push(r.cssText)
 else if(r.type===7)kf[r.name]=r.cssText
 else acc.push(r.cssText)}}
walk(sheet.cssRules,out);
let css=ff.join('')+out.join('');
const used=Object.keys(kf).filter(n=>new RegExp('[\\s:,]'+n.replace(/[-]/g,'\\-')+'[\\s;,}]').test(css));
css+=used.map(n=>kf[n]).join('');
return css}"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844})
    pg.goto('http://localhost:8802/',wait_until='networkidle');pg.wait_for_timeout(1000)
    css=pg.evaluate(JS)
    open('critical.raw.css','w').write(css);print(len(css))
    b.close()
