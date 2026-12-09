import json,hashlib,os,shutil,subprocess,re
from PIL import Image
SRC='/home/claude/src'; OUT='/home/claude/dist'
cap=json.load(open('capture.json'))
shutil.rmtree(OUT,ignore_errors=True); os.makedirs(OUT)
# assets
for f in ['favicon.png','logo.png','logo-white.png','.nojekyll']:
    shutil.copy('/home/claude/site/'+f,OUT+'/'+f)
for f,w,q in (('bg-hero.jpg',1280,72),('bg-slide.jpg',1000,70),('bg-school.jpg',1000,70)):
    im=Image.open('/home/claude/orig/'+f).convert('RGB')
    if im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(OUT+'/'+f,quality=q,optimize=True,progressive=True)
    print(f,os.path.getsize('/home/claude/orig/'+f),'->',os.path.getsize(OUT+'/'+f))
# minify
subprocess.run(['npx','esbuild',SRC+'/style.css','--minify','--outfile='+OUT+'/style.css'],check=True,capture_output=True)
subprocess.run(['npx','esbuild',SRC+'/script.js','--minify','--legal-comments=none','--outfile='+OUT+'/script.js'],check=True,capture_output=True)
h=lambda p:hashlib.md5(open(p,'rb').read()).hexdigest()[:8]
vc,vj=h(OUT+'/style.css'),h(OUT+'/script.js')
crit=open('critical.min.css').read()+open('cv.css').read().replace('\n','').replace('</style','<\\/style')
pre=cap['pl']; sp=cap['sp']
IDLE=int(os.environ.get('IDLE','4000'))
DESC='ESMOS is a secure school management system for admissions, fees, attendance, exam results, payroll and parent communication, with admin, teacher, parent and student portals.'
TITLE='ESMOS - School Management System | Fees, Attendance, Results'
URL='https://www.esmos.site/'
ld=json.dumps({"@context":"https://schema.org","@graph":[
 {"@type":"Organization","name":"ESMOS","url":URL,"logo":URL+"logo.png"},
 {"@type":"SoftwareApplication","name":"ESMOS","applicationCategory":"EducationalApplication","operatingSystem":"Web","description":DESC,"url":URL}]},separators=(',',':'))
FONT='https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap'
html=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>{TITLE}</title>
<meta name="description" content="{DESC}"><link rel="canonical" href="{URL}"><meta name="robots" content="index, follow, max-image-preview:large">
<meta name="color-scheme" content="only light"><meta name="supported-color-schemes" content="light"><meta name="theme-color" content="#1d4ed8">
<meta property="og:type" content="website"><meta property="og:site_name" content="ESMOS"><meta property="og:title" content="{TITLE}"><meta property="og:description" content="{DESC}"><meta property="og:url" content="{URL}"><meta property="og:image" content="{URL}bg-hero.jpg"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{TITLE}"><meta name="twitter:description" content="{DESC}"><meta name="twitter:image" content="{URL}bg-hero.jpg">
<link rel="icon" type="image/png" href="favicon.png"><link rel="apple-touch-icon" href="favicon.png">
<link rel="preload" as="image" href="bg-hero.jpg" fetchpriority="high">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="{FONT}" onload="this.onload=null;this.rel='stylesheet'"><noscript><link rel="stylesheet" href="{FONT}"></noscript>
<style>{crit}</style>
<noscript><link rel="stylesheet" href="style.css?v={vc}"></noscript>
<script>(function(){{var h=location.hash,k=0;try{{k=sessionStorage.getItem('dyn_t')||sessionStorage.getItem('dyn_o')||sessionStorage.getItem('ls_ses')}}catch(e){{}}var pre=!(h&&h!='#')&&!k;window.__pre=pre;if(!pre)document.write('<link rel="stylesheet" href="style.css?v={vc}">')}})()</script>
<script type="application/ld+json">{ld}</script>
</head><body>
<div id="pl" role="main">{pre}</div><div id="lgn" hidden></div><div class="app"><aside id="sb"></aside><main><div class="top"><button class="bg" data-a="menu" aria-label="Menu"><svg class="i"><use href="#i-menu"/></svg></button><div><h1 id="ti"></h1><p id="su"></p></div><div class="dt" id="dt"></div></div><div id="v" class="fx"></div></main></div>
<div class="mo" id="md" hidden></div><div id="to"></div><div id="sp" style="display:none">{sp}</div>
<script>(function(){{var pl=document.getElementById('pl');if(window.__pre){{document.querySelector('.app').style.display='none'}}else{{pl.hidden=true;pl.innerHTML=''}}}})()</script>
<script>(function(){{var SRC="script.js?v={vj}",done=0,ready=0,hit=null,ev=['pointerdown','touchstart','keydown','wheel'];
function pathOf(e){{var p=[],pl=document.getElementById('pl');while(e&&e!==pl){{var i=0,n=e;while(n=n.previousElementSibling)i++;p.unshift(i);e=e.parentElement}}return e?p:null}}
function find(p){{var e=document.getElementById('pl');for(var i=0;e&&i<p.length;i++)e=e.children[p[i]];return e}}
function load(){{if(done)return;done=1;ev.forEach(function(n){{document.removeEventListener(n,load,true)}});
var go=function(){{var s=document.createElement('script');s.src=SRC;s.onload=function(){{ready=1;document.removeEventListener('click',clk,true);if(hit)setTimeout(function(){{var e=find(hit);if(e)e.click()}},80)}};document.body.appendChild(s)}};if(!window.__pre){{go();return}}var l=document.createElement('link');l.rel='stylesheet';l.href='style.css?v={vc}';l.onload=l.onerror=go;document.head.appendChild(l)}}
function clk(e){{if(ready)return;var p=pathOf(e.target);if(p&&e.target.closest&&e.target.closest('a,button')){{e.preventDefault();e.stopPropagation();var t=e.target.closest('a,button');hit=pathOf(t)}}load()}}
if(!window.__pre){{load();return}}
ev.forEach(function(n){{document.addEventListener(n,load,{{capture:true,passive:true,once:true}})}});document.addEventListener('click',clk,true);addEventListener('hashchange',load,{{once:true}});
addEventListener('load',function(){{setTimeout(load,{IDLE})}})}})()</script>
</body></html>'''
open(OUT+'/index.html','w').write(html)
open(OUT+'/robots.txt','w').write(f'User-agent: *\nAllow: /\nDisallow: /src/\n\nSitemap: {URL}sitemap.xml\n')
open(OUT+'/sitemap.xml','w').write(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{URL}</loc><changefreq>weekly</changefreq><priority>1.0</priority></url></urlset>\n')
open(OUT+'/_headers','w').write('/*.jpg\n  Cache-Control: public, max-age=31536000, immutable\n/*.png\n  Cache-Control: public, max-age=31536000, immutable\n/style.css\n  Cache-Control: public, max-age=31536000, immutable\n/script.js\n  Cache-Control: public, max-age=31536000, immutable\n/index.html\n  Cache-Control: no-cache\n')
print('index.html',len(html),'gz',len(__import__('gzip').compress(html.encode())))
