const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib');
const root=path.resolve(process.argv[2]),port=+process.argv[3]||8802;
const T={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg','.png':'image/png','.xml':'application/xml','.txt':'text/plain','.webp':'image/webp','.json':'application/json'};
http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);
if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end('nf')}
const ext=path.extname(f),h={'Content-Type':T[ext]||'application/octet-stream','Cache-Control':ext=='.html'?'no-cache':'public, max-age=31536000, immutable'};
let b=fs.readFileSync(f);if(/\.(html|css|js|xml|txt|json)$/.test(f)&&/gzip/.test(q.headers['accept-encoding']||'')){b=zlib.gzipSync(b,{level:9});h['Content-Encoding']='gzip'}
h['Content-Length']=b.length;r.writeHead(200,h);r.end(b)}).listen(port,()=>console.log('up',port));
