const SK=k=>k=='timetable'?'tt':k;

/* ===== v26: class-wise tools (admin portal) ===== */
var CF={};var FXX=false;
var CWK={students:1,fees:1,exams:1,adm:1};
function clsNum(c){const i=CL.indexOf(c);return i>=0?i:1000+(parseInt(String(c).replace(/\D/g,''),10)||99)}
function clsOfRow(k,r){if(k=='fees'||k=='exams'){const t=(S.students||[]).find(x=>x.id==r.sid);return t?t.cls:''}return r.cls||''}
function CWF(k,r){if(!TROW(k,r))return false;const v=CF[k];return!v||v=='All'||clsOfRow(k,r)==v}
function CWCHIPS(k){
 if(!CWK[k])return'';
 const cur=CF[k]||'All',n={};
 S[SK(k)].filter(r=>TROW(k,r)&&(k!='fees'||(!r.extra)==(!FXX))).forEach(r=>{const c=clsOfRow(k,r);if(c)n[c]=(n[c]||0)+1});
 const list=Object.keys(n).sort((a,b)=>clsNum(a)-clsNum(b));
 if(!list.length)return'';
 return `<div class="cf" role="group" aria-label="Filter by class"><span class="cf-t">${ic('cls')}<em>Class</em></span><div class="cf-r"><button type="button" class="cf-b ${cur=='All'?'on':''}" data-a="cwf" data-k="${k}" data-id="All">All<i>${S[SK(k)].filter(r=>TROW(k,r)).length}</i></button>${list.map(c=>`<button type="button" class="cf-b ${c==cur?'on':''}" data-a="cwf" data-k="${k}" data-id="${esc(c)}">${esc(c)}<i>${n[c]}</i></button>`).join('')}</div></div>`}

/* class-wise results + positions (examinations) */
function CLSDATA(){
 const per={};
 (S.exams||[]).forEach(e=>{const a=per[e.sid]||(per[e.sid]={m:0,t:0,n:0});a.m+=+e.marks||0;a.t+=+e.total||0;a.n++});
 const by={};
 (TAC()===null?(S.students||[]):(S.students||[]).filter(x=>TSOK(x)&&TFULLS(x))).forEach(t=>{const a=per[t.id];if(!a||!a.t)return;const p=a.m/a.t*100;(by[t.cls]=by[t.cls]||[]).push({id:t.id,name:t.name,cls:t.cls,sec:t.sec,roll:t.roll,m:a.m,t:a.t,p,g:gr(p),n:a.n})});
 Object.values(by).forEach(L=>{L.sort((a,b)=>b.p-a.p||String(a.name).localeCompare(b.name));let pos=0,last=null;L.forEach((r,i)=>{if(last===null||Math.abs(r.p-last)>1e-9){pos=i+1;last=r.p}r.pos=pos})});
 return by}
function CLSPOS(){
 const by=CLSDATA(),keys=Object.keys(by).sort((a,b)=>clsNum(a)-clsNum(b));
 const cur=CF.exams&&CF.exams!='All'&&by[CF.exams]?CF.exams:'All';
 const head=`<div class="cr-h"><span class="cr-i">${ic('exa')}</span><div><h3>Class-wise results</h3><p>Result and position of every student inside their own class</p></div></div>`;
 if(!keys.length)return`<section class="card cr">${head}<p class="em">No marks entered yet.</p></section>`;
 const chips=`<div class="cf cf-in"><div class="cf-r"><button type="button" class="cf-b ${cur=='All'?'on':''}" data-a="cwf" data-k="exams" data-id="All">All classes<i>${keys.length}</i></button>${keys.map(c=>`<button type="button" class="cf-b ${c==cur?'on':''}" data-a="cwf" data-k="exams" data-id="${esc(c)}">${esc(c)}<i>${by[c].length}</i></button>`).join('')}</div></div>`;
 const stats=L=>{const avg=L.reduce((a,r)=>a+r.p,0)/L.length,pass=L.filter(r=>r.p>=50).length;return{avg,pass,pp:Math.round(pass/L.length*100),top:L[0]}};
 let body='';
 if(cur=='All'){
  body=`<div class="cr-g">${keys.map(c=>{const L=by[c],t=stats(L);return`<button type="button" class="cr-c" data-a="cwf" data-k="exams" data-id="${esc(c)}"><div class="cr-ct"><b>${esc(c)}</b><span>${L.length} student${L.length==1?'':'s'}</span></div><div class="cr-cv"><strong>${Math.round(t.avg)}%</strong><small>class average</small></div><div class="cr-bar"><i style="width:${Math.min(100,t.avg)}%"></i></div><div class="cr-cf"><span class="cr-pass">${t.pp}% passed</span><span class="cr-top">${ic('exa')}${esc(t.top.name)}</span></div></button>`}).join('')}</div>`;
 }else{
  const L=by[cur],t=stats(L);
  const mini=`<div class="cr-m"><div><small>Students</small><b>${L.length}</b></div><div><small>Average</small><b>${Math.round(t.avg)}%</b></div><div><small>Passed</small><b>${t.pp}%</b></div><div><small>Highest</small><b>${Math.round(t.top.p)}%</b></div></div>`;
  const rows=L.map(r=>`<div class="cr-r ${r.pos<=3?'r'+r.pos:''}"><span class="cr-p">${r.pos}</span><div class="cr-n"><b>${esc(r.name)}</b><small>${r.roll?'Roll '+esc(r.roll)+' \u00b7 ':''}${esc(r.cls)}${r.sec?' - '+esc(r.sec):''}</small><div class="cr-bar"><i style="width:${Math.min(100,r.p)}%"></i></div></div><div class="cr-v"><b>${Math.round(r.p)}%</b>${badge(r.g)}<small>${r.m}/${r.t}</small></div></div>`).join('');
  body=`${mini}<h4 class="cr-s">${esc(cur)} positions</h4><div class="cr-l">${rows}</div>`;
 }
 return`<section class="card cr">${head}${chips}${body}</section>`}

/* fees by class (finance) */
/* ===== v33: class-wise everywhere (finance, accounts, payments, defaulters, homework, timetable) ===== */
function CLSLIST(){const o=new Set(CL);(S.students||[]).forEach(x=>x.cls&&o.add(x.cls));return[...o].sort((a,b)=>clsNum(a)-clsNum(b))}
function stuCls(sid){const t=(S.students||[]).find(x=>x.id==sid);return t?t.cls:''}
function payCls(p){const f=(S.fees||[]).find(x=>x.id==p.fid);return f?stuCls(f.sid):''}
function CFV(k){const v=k=='aps'?APS.c:k=='ads'?ADS.c:k=='hwc'?FL.hwc:k=='ttc'?FL.ttc:CF[k];return!v||v=='All'?'All':v}
function CFS(k,id){const v=id=='All'?'':id;if(k=='aps')APS.c=v;else if(k=='ads')ADS.c=v;else if(k=='hwc')FL.hwc=id;else if(k=='ttc')FL.ttc=id;else CF[k]=id}
function FCLS(){const v=CFV('fin');return v=='All'?'':v}
function FCHIPS(key,note){
 const cur=CFV(key),n={};
 TSTU(S.students||[]).filter(s=>s.status=='Active').forEach(s=>{n[s.cls]=(n[s.cls]||0)+1});
 const list=CLSLIST().filter(c=>n[c]||c==cur);
 if(!list.length)return'';
 const tot=Object.values(n).reduce((a,b)=>a+b,0);
 return`<div class="cf cf-fin" role="group" aria-label="Filter by class"><span class="cf-t">${ic('cls')}<em>Class</em></span><div class="cf-r"><button type="button" class="cf-b ${cur=='All'?'on':''}" data-a="cwf" data-k="${key}" data-id="All">All classes<i>${tot}</i></button>${list.map(c=>`<button type="button" class="cf-b ${c==cur?'on':''}" data-a="cwf" data-k="${key}" data-id="${esc(c)}">${esc(c)}<i>${n[c]||0}</i></button>`).join('')}</div></div>${cur!='All'&&note?`<p class="cf-n">${note}</p>`:''}`}
function FNOTE(){return'Showing fee collection and dues of this class only. Expenses and salaries belong to the whole school.'}
function FEECLS(){
 const m={};
 (S.fees||[]).forEach(f=>{const t=S.students.find(x=>x.id==f.sid),c=t?t.cls:'Other',a=m[c]||(m[c]={p:0,b:0,n:0});a.p+=+f.paid||0;a.b+=bal(f);a.n++});
 const L=Object.keys(m).sort((a,b)=>clsNum(a)-clsNum(b));
 if(!L.length)return'';
 return`<div class="card fcl"><div class="cr-h"><span class="cr-i">${ic('fee')}</span><div><h3>Fees by class</h3><p>Collected and pending, class by class</p></div></div>${L.map(c=>{const a=m[c],t=a.p+a.b,pc=t?Math.round(a.p/t*100):0;return`<div class="fcl-r"><div class="fcl-t"><b>${esc(c)}</b><span>${pc}% collected</span></div><div class="cr-bar"><i style="width:${pc}%"></i></div><div class="fcl-v"><span>Collected <b>${money(a.p)}</b></span><span>Pending <b>${money(a.b)}</b></span></div></div>`}).join('')}</div>`}
try{if(/^#owner/.test(location.hash)){sessionStorage.removeItem('dyn_t');sessionStorage.removeItem('ls_ses')}addEventListener('hashchange',()=>{if(/^#owner/.test(location.hash)&&sessionStorage.getItem('dyn_t'))location.reload()})}catch(e){}
(function(){const ok=k=>{try{const s=window[k];s.setItem('__t','1');s.removeItem('__t');return true}catch(e){return false}};if(ok('localStorage')&&ok('sessionStorage'))return;
let m={};try{m=JSON.parse(window.name)||{}}catch(e){m={}}const sv=()=>{try{window.name=JSON.stringify(m)}catch(e){}},ks=ns=>Object.keys(m).filter(x=>x.indexOf(ns)==0),
mk=ns=>({getItem:k=>m[ns+k]===undefined?null:m[ns+k],setItem:(k,v)=>{m[ns+k]=String(v);sv()},removeItem:k=>{delete m[ns+k];sv()},get length(){return ks(ns).length},key:i=>{const x=ks(ns)[i];return x===undefined?null:x.slice(ns.length)}});
try{Object.defineProperty(window,'localStorage',{value:mk('L:'),configurable:true})}catch(e){}try{Object.defineProperty(window,'sessionStorage',{value:mk('S:'),configurable:true})}catch(e){}})();
const LOGO="logo.png";const LOGOW="logo-white.png";
const SB={url:'https://giocztwfpcmvqdcwctgn.supabase.co',key:'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdpb2N6dHdmcGNtdnFkY3djdGduIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU2MjY2ODYsImV4cCI6MjExMTIwMjY4Nn0.NXzkpsRt46t1KIMsXU_Xeu0zipW7Jal3KB8UaroaRnA'},CLOUD=!!(SB.url&&SB.key);
let TOK=null;try{TOK=JSON.parse(localStorage.getItem('dyn_tok'))}catch(e){}
const setTok=t=>{if(t&&!t.expires_at)t.expires_at=Math.floor(Date.now()/1000)+(t.expires_in||3600);TOK=t;try{t?localStorage.setItem('dyn_tok',JSON.stringify(t)):localStorage.removeItem('dyn_tok')}catch(e){}};
async function sbf(path,b,noauth){if(!noauth&&TOK&&TOK.expires_at&&TOK.expires_at*1000<Date.now()+60000&&TOK.refresh_token){try{setTok(await sbf('/auth/v1/token?grant_type=refresh_token',{refresh_token:TOK.refresh_token},true))}catch(e){setTok(null)}}
const r=await fetch(SB.url+path,{method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json',Authorization:'Bearer '+((!noauth&&TOK&&TOK.access_token)||SB.key)},body:JSON.stringify(b||{})});const j=await r.json().catch(()=>null);if(!r.ok)throw new Error((j&&(j.message||j.msg||j.error_description||j.error))||'Request failed');return j}
let BASE=null;const rpc=async(n,a)=>{const j=await sbf('/rest/v1/rpc/'+n,a);if(n=='school_load'&&j&&typeof j=='object'&&!Array.isArray(j)){BASE=j._v||null;delete j._v}return j},sbAuth=async(m,email,password)=>{const j=await sbf(m=='up'?'/auth/v1/signup':'/auth/v1/token?grant_type=password',{email,password},true);if(!j||!j.access_token)throw new Error('Account created. Please confirm your email, then sign in.');setTok(j);return j};
/* ===== ESMOS on Supabase: edge function, Auth logins, image buckets, backups ===== */
const PNAME=(r,u)=>r=='parent'?String(u||'').replace(/\D/g,'').slice(-10):String(u||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,30),PMAIL=(c,r,u)=>c+'.'+r+'.'+PNAME(r,u)+'@portal.esmos.app',PWK=(r,u)=>r+':'+PNAME(r,u),LGROLE={emp:'employee',par:'parent',stu:'student'};
const lgKey=(k,o)=>PWK(LGROLE[k],k=='emp'?o.user:k=='par'?o.phone:o.adm),PWDONE={};
async function TKR(){if(TOK&&TOK.expires_at&&TOK.expires_at*1000<Date.now()+60000&&TOK.refresh_token){try{setTok(await sbf('/auth/v1/token?grant_type=refresh_token',{refresh_token:TOK.refresh_token},true))}catch(e){setTok(null)}}}
async function efn(b,noauth){if(!noauth)await TKR();const r=await fetch(SB.url+'/functions/v1/esmos-users',{method:'POST',headers:{apikey:SB.key,'Content-Type':'application/json',Authorization:'Bearer '+((!noauth&&TOK&&TOK.access_token)||SB.key)},body:JSON.stringify(b)});const j=await r.json().catch(()=>null);if(!r.ok||(j&&j.error))throw new Error((j&&j.error)||'Request failed');return j}
function SYNCUI(t,bad){if(LOC)return;let e=document.getElementById('syncb');if(!bad&&!/^Backup/.test(t)){if(e)e.style.display='none';return}if(!e){e=document.createElement('div');e.id='syncb';e.style.cssText='position:fixed;left:12px;bottom:92px;z-index:99999;padding:7px 12px;border-radius:999px;font:600 12px system-ui,sans-serif;color:#fff;box-shadow:0 2px 10px rgba(0,0,0,.25);pointer-events:none';document.body.appendChild(e)}e.style.display='';e.style.background=bad?'#dc2626':t.indexOf('Saving')==0?'#d97706':'#16a34a';e.textContent=t}
async function PWSYNC(){if(LOC||!CAN||SES().role!='admin')return;const us=[],seen={};const add=(role,user,pw,nm)=>{pw=String(pw||'');if(!user||!pw||LGDEF.indexOf(pw)>-1)return;const k=PWK(role,user);if(seen[k]||PWDONE[k]===pw)return;seen[k]=1;us.push({role,user:String(user),pass:pw,k,nm:String(nm||'')})};
(S.staff||[]).forEach(s=>add('employee',s.user,s.pass,s.name));(S.students||[]).forEach(s=>{add('student',s.adm,s.spass,s.name);add('parent',s.phone,s.ppass,s.guardian)});if(!us.length)return;
const r=await efn({action:'set_passwords',code:DT,users:us.map(x=>({role:x.role,user:x.user,pass:x.pass}))});S.pwset=S.pwset||{};let bad=0,msg='';
const okc=[];(r.results||[]).forEach((x,i)=>{if(x.ok){PWDONE[us[i].k]=us[i].pass;S.pwset[us[i].k]=1;okc.push({role:us[i].role,user:PNAME(us[i].role,us[i].user),name:us[i].nm,pass:us[i].pass})}else{bad++;msg=x.error}});if(bad)toast(bad+' password(s) not saved: '+msg);
if(okc.length){try{await rpc('cred_save',{p_code:DT,p_items:okc})}catch(e){toast('Password set, but could not be stored for viewing: '+e.message)}}}

/* ===== v27: visible logins (encrypted copy in Supabase portal_credentials, admin only) ===== */
var CRLD=0;
async function CREDLOAD(force){if(LOC||!CAN||!DT||SES().role!='admin')return;if(CRLD&&!force)return;CRLD=1;let rows;try{rows=await rpc('cred_load',{p_code:DT})}catch(e){CRLD=0;return}if(!Array.isArray(rows))return;const m={};rows.forEach(x=>{m[x.role+':'+x.user]=String(x.pass||'')});S.pwset=S.pwset||{};let n=0;
const put=(role,user,o,f)=>{const k=PWK(role,user),v=m[k];if(v&&o[f]!==v){o[f]=v;PWDONE[k]=v;S.pwset[k]=1;n++}};
(S.staff||[]).forEach(s=>put('employee',s.user,s,'pass'));(S.students||[]).forEach(s=>{put('student',s.adm,s,'spass');put('parent',s.phone,s,'ppass')});if(n){try{draw()}catch(e){}}}

async function UPIMG(d,kind){if(LOC||!TOK||!/^data:image\//.test(d))return d;await TKR();const b=await (await fetch(d)).blob(),ext=b.type=='image/png'?'png':b.type=='image/webp'?'webp':'jpg',path=DT+'/'+kind+'/'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)+'.'+ext;
const r=await fetch(SB.url+'/storage/v1/object/esmos-images/'+path,{method:'POST',headers:{apikey:SB.key,Authorization:'Bearer '+TOK.access_token,'Content-Type':b.type},body:b});if(!r.ok){const j=await r.json().catch(()=>({}));throw new Error(j.message||j.error||'Image upload failed')}return SB.url+'/storage/v1/object/public/esmos-images/'+path}
setInterval(async()=>{if(LOC||!CLOUD||!DT||!SES().role||document.hidden||save.pend||!$('#md').hidden||/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName))return;try{const o=BASE,d=await rpc('school_load',{p_code:DT});if(d&&BASE&&BASE!==o&&!save.pend){S=d;ensure();draw();LASTH=JSON.stringify(CLEAN());SYNCUI('Updated from server '+new Date().toLocaleTimeString())}else BASE=o}catch(e){}},30000);
let LASTH='';setInterval(()=>{if(LOC||!CLOUD||!DT||!CAN||save.pend||['admin','employee'].indexOf(SES().role)<0)return;let h;try{h=JSON.stringify(CLEAN())}catch(e){return}if(!LASTH){LASTH=h;return}if(h!==LASTH)save()},8000);
const CLEAN=()=>({...S,auth:undefined,staff:(S.staff||[]).map(({pass,...r})=>r),students:(S.students||[]).map(({spass,ppass,...r})=>r)});
let BKL=null,BKB=0;
async function CBKLOAD(){try{BKL=await rpc('backup_list',{p_code:DT})}catch(e){BKL=[]}try{draw()}catch(e){}}
function CBKHTML(){if(LOC)return'';if(BKL===null&&!BKB){BKB=1;CBKLOAD()}const k={auto:'Automatic',daily:'Daily',manual:'Manual',safety:'Safety (before big delete)','pre-restore':'Before restore'};
return'<p class="mu" style="margin-top:12px">Server backups (kept on Supabase: a daily copy, an automatic copy while you work, and one before any big delete). Demo data is never backed up.</p><div class="tb"><button class="bt blue" data-cbk="new" style="margin-left:0">Back up now</button><button class="bt gh" data-cbk="dl" data-id="" style="margin-left:0">Download current data (JSON)</button></div>'+(BKL&&BKL.length?'<div class="tw"><table><thead><tr><th>When</th><th>Type</th><th>Students</th><th></th></tr></thead><tbody>'+BKL.map(b=>'<tr><td>'+new Date(b.created_at).toLocaleString()+'</td><td>'+(k[b.kind]||b.kind)+'</td><td>'+b.students+'</td><td class="ac"><button class="bt sm gh" data-cbk="dl" data-id="'+b.id+'">Download</button> <button class="bt sm" data-cbk="rs" data-id="'+b.id+'">Restore</button></td></tr>').join('')+'</tbody></table></div>':'<p class="mu">'+(BKL===null?'Loading backups...':'No backups yet. Press "Back up now".')+'</p>')}
async function CBKUP(){try{SYNCUI('Saving...');await rpc('school_save',{p_code:DT,p_data:CLEAN()});const id=await rpc('backup_create',{p_code:DT});SYNCUI('Backup #'+id+' saved');toast('Backup saved on the server');CBKLOAD()}catch(e){SYNCUI('Backup failed',1);toast(e.message)}}
async function CAPW(){const n=prompt('New admin password (at least 8 characters)');if(!n)return;if(n.length<8){toast('Use at least 8 characters');return}try{await TKR();const r=await fetch(SB.url+'/auth/v1/user',{method:'PUT',headers:{apikey:SB.key,'Content-Type':'application/json',Authorization:'Bearer '+TOK.access_token},body:JSON.stringify({password:n})});const j=await r.json().catch(()=>null);if(!r.ok)throw new Error((j&&(j.msg||j.message))||'Could not change password');toast('Admin password changed')}catch(e){toast(e.message)}}
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-cbk]');if(!b||LOC)return;const a=b.dataset.cbk;
if(a=='new')return CBKUP();
if(a=='dl'){try{const d=await rpc('backup_get',{p_code:DT,p_id:b.dataset.id?+b.dataset.id:null});const x=new Blob([JSON.stringify(d,null,1)],{type:'application/json'}),l=document.createElement('a');l.href=URL.createObjectURL(x);l.download='esmos-'+DT+'-'+(b.dataset.id?'backup-'+b.dataset.id:'current')+'-'+TD()+'.json';document.body.appendChild(l);l.click();l.remove();toast('Backup downloaded')}catch(x){toast(x.message)}return}
if(a=='rs'){if(!confirm('Restore this backup? Your current data is backed up first.'))return;try{await rpc('backup_restore',{p_code:DT,p_id:+b.dataset.id});S=await rpc('school_load',{p_code:DT});ensure();toast('Backup restored');BKL=null;BKB=0;draw()}catch(x){toast(x.message)}}});
const PKEY='dynove_platform',WAN='923372489252',DMAIL='graphicdynamix.co@gmail.com',TD=()=>new Date().toISOString().slice(0,10),AD=(d,n)=>{const x=new Date(d||TD());x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
let GRACE=5;const DL=d=>d?Math.round((new Date(d+'T12:00:00')-new Date(TD()+'T12:00:00'))/864e5):null,ACC=e=>e=='Active'||e=='Due soon'||e=='Overdue';
let PLT,DT='',OTAB='schools';try{DT=sessionStorage.getItem('dyn_t')||''}catch(e){}
const LOC=!CLOUD||DT=='demo';let CAN=false,CST=null,CREADY=false;const DEMOT={code:'demo',name:'Demo School',city:'Hyderabad',person:'',phone:'',fee:0,paidUntil:'',status:'Active',demo:true,au:'admin',ap:'admin123'};
const OWQ=()=>{try{return sessionStorage.getItem('dyn_o')}catch(e){return null}},PSV=()=>{if(CLOUD)return;try{localStorage.setItem(PKEY,JSON.stringify(PLT))}catch(e){}},TNT=()=>PLT.tenants.find(t=>t.code==DT)||(DT=='demo'?DEMOT:null),EFF=t=>{if(t.status!='Active')return'Inactive';const d=DL(t.paidUntil);return d==null?'Active':d<-GRACE?'Expired':d<0?'Overdue':d<=5?'Due soon':'Active'};
function PLR(){if(CLOUD){PLT=PLT||{owner:{},tenants:[],leads:[],pays:[]};return}let p=null;try{p=JSON.parse(localStorage.getItem(PKEY))}catch(e){}PLT=p&&p.tenants?p:{owner:{u:'owner',p:'esmos123'},tenants:[],leads:[],pays:[]};PLT.pays=PLT.pays||[];PLT.proofs=PLT.proofs||[];PLT.pay=PLT.pay||{bank:'',title:'',acc:'',jazz:'',note:'',grace:5};GRACE=PLT.pay.grace!==''&&+PLT.pay.grace>=1?+PLT.pay.grace:5;if(!PLT.tenants.some(t=>t.code=='demo'))PLT.tenants.push({code:'demo',name:'Demo School',city:'Hyderabad',person:'',phone:'',fee:0,paidUntil:'',status:'Active',demo:true,au:'admin',ap:'admin123',created:TD()})}
PLR();
function SEEDT(t,blank){const k='dyn_s_'+t.code;try{if(localStorage.getItem(k))return}catch(e){}const d=seed();if(blank){for(const x in d)if(Array.isArray(d[x]))d[x]=[];d.att={};d.al={}}d.set.name=t.name;d.auth={admin:{u:t.au,p:t.ap}};try{localStorage.setItem(k,JSON.stringify(d))}catch(e){}}
function MKT(v,demo){const b=(v.code||v.name).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,20)||'school';let c=b,i=1;while(PLT.tenants.some(t=>t.code==c))c=b+'-'+(++i);
const t={code:c,name:v.name,city:v.city||'',person:v.person||'',phone:v.phone||'',fee:+v.fee||0,paidUntil:v.paidUntil||(demo?AD(TD(),7):''),status:'Active',demo:!!demo,au:v.au||'admin',ap:v.ap||'admin123',created:TD()};PLT.tenants.push(t);PSV();SEEDT(t,!demo);return t}
function ENT(c,own){const t=c=='demo'&&CLOUD?DEMOT:PLT.tenants.find(x=>x.code==c);if(!t&&!CLOUD)return;if(!own&&t&&!ACC(EFF(t))){location.hash='#blocked';return}if(t&&(!CLOUD||c=='demo'))SEEDT(t,!t.demo);try{sessionStorage.setItem('dyn_t',c);if(own)sessionStorage.setItem('ls_ses',JSON.stringify({role:'admin',name:'ESMOS Owner'}));else sessionStorage.removeItem('ls_ses')}catch(e){}location.hash=own?'#dashboard':'#login';location.reload()}
function BLANK(n){const d=seed();for(const x in d)if(Array.isArray(d[x]))d[x]=[];d.att={};d.al={};d.set.name=n;d.auth={admin:{u:'',p:''}};return d}
function CPLX(p){if(!CREADY){document.querySelector('.app').style.display='none';document.getElementById('lgn').hidden=true;p.hidden=false;p.innerHTML='<div class="ps mu" style="text-align:center">Loading...</div>';return true}
if(CST.status!='active'&&!OWQ()){try{sessionStorage.removeItem('dyn_t');sessionStorage.removeItem('ls_ses')}catch(e){}location.hash='#blocked';location.reload();return true}
p.hidden=true;return false}
function BOOTC(){rpc('school_status',{p_code:DT}).then(async st=>{CST=st||{status:'none'};if(CST.name)S.set.name=CST.name;if(SES().role=='admin'&&TOK&&(CST.status=='active'||OWQ())){try{const d=await rpc('school_load',{p_code:DT});S=d||BLANK(CST.name);CAN=true;ensure()}catch(e){setSES(null)}}else setSES(null);CREADY=true;draw()}).catch(()=>{CST={status:'none'};CREADY=true;draw()})}
const UEQ=(a,b)=>{const t=x=>String(x==null?'':x).trim().toLowerCase();if(t(a)&&t(a)==t(b))return true;const x=PNAME('employee',a);return!!x&&x==PNAME('employee',b)};
function ATTMERGE(mine,base,srv){let n=0;['att','satt','eatt','emeta','attm'].forEach(k=>{const m=(mine&&mine[k])||{},b=(base&&base[k])||{};Object.keys(m).forEach(d=>{const md=m[d]||{},bd=b[d]||{};Object.keys(md).forEach(id=>{if(JSON.stringify(md[id])!==JSON.stringify(bd[id])){srv[k]=srv[k]||{};srv[k][d]=srv[k][d]||{};srv[k][d][id]=md[id];n++}})})});const am=(mine&&mine.al)||{},ab=(base&&base.al)||{};Object.keys(am).forEach(x=>{if(!(x in ab)){srv.al=srv.al||{};if(!(x in srv.al)){srv.al[x]=am[x];n++}}});return n}
async function CLOGIN(r,u,p,up){const er=document.getElementById('er');er.textContent='Please wait...';try{let k;
if(r=='admin'){if(up)await efn({action:'admin_signup',code:DT,email:u,password:p},1);await sbAuth('in',u,p);const st=await rpc('school_claim',{p_code:DT});const d=await rpc('school_load',{p_code:DT});S=d||BLANK(st.name);CAN=true;k={role:'admin',name:'Administrator'}}
else{try{await sbAuth('in',PMAIL(DT,r,u),p)}catch(e){throw new Error('Wrong username or password. Please try again.')}const d=await rpc('school_load',{p_code:DT});if(!d)throw new Error('This school has no data yet. Please ask your school admin.');S=d;CAN=(r=='employee');ensure();const L=x=>String(x||'').toLowerCase();
if(r=='employee'){const s=(S.staff||[]).find(x=>UEQ(x.user,u));if(!s)throw new Error('Your login worked, but this username is not in the staff list. Please ask your school admin to check your username.');k={role:'employee',id:s.id,name:s.name}}
else if(r=='parent'){const s=(S.students||[]).find(x=>intl(x.phone)==intl(u))||(S.students||[])[0];if(!s)throw new Error('No student found for this login. Please ask your school admin.');k={role:'parent',g:s.guardian,name:s.guardian}}
else{const s=(S.students||[]).find(x=>UEQ(x.adm,u))||(S.students||[])[0];if(!s)throw new Error('No student found for this login. Please ask your school admin.');k={role:'student',id:s.id,name:s.name}}}
ensure();setSES(k);S.logins=S.logins||[];S.logins.unshift({r:PORT[r][0]+': '+k.name,t:new Date().toLocaleString()});S.logins=S.logins.slice(0,10);save();$('#v').classList.add('fx');location.hash='#'+nav(k)[0][0];draw();setTimeout(()=>$('#v').classList.remove('fx'),1900)}catch(e){er.textContent=e.message}}
const MAPT=r=>({id:r.id,code:r.code,name:r.name,city:r.city,person:r.person,phone:r.phone,au:r.admin_email,fee:+r.fee||0,paidUntil:r.paid_until||'',status:r.status=='active'?'Active':'Inactive',demo:r.is_demo,notice:r.notice||''});
async function OLOAD(){try{const[a,b,pp,us]=await Promise.all([rpc('owner_schools'),rpc('owner_leads'),rpc('owner_payments'),rpc('owner_usage')]);PLT.tenants=a.map(MAPT);PLT.pays=pp.map(x=>({id:x.id,school:x.school_name,amt:+x.amount,months:x.months,method:x.method,on:x.paid_on}));us.forEach(u=>{const s=PLT.tenants.find(x=>x.id==u.school_id);if(s){s.stu=u.students;s.staff=u.staff;s.upd=u.updated_at}});PLT.leads=b.map(l=>({id:l.id,n:l.name,s:l.school,p:l.phone,m:l.msg,t:new Date(l.created_at).toLocaleString()}));PLT.loaded=true;draw()}catch(e){toast(e.message);setTok(null);try{sessionStorage.removeItem('dyn_o')}catch(x){}location.hash='#owner-login';draw()}}
const OMAIL=u=>{u=String(u||'').trim().toLowerCase();return u.indexOf('@')>0?u:(u.replace(/[^a-z0-9._-]+/g,'')||'owner')+'@owner.esmos.app'};

function ACRED(v,code,em,pw){const m=document.getElementById('md');m.hidden=false;const url=location.origin+location.pathname,msg='Assalam o Alaikum, your ESMOS school software is ready.\nWebsite: '+url+'\nSchool: '+v.name+' (code: '+code+')\nLogin as: Admin\nUsername (email): '+em+'\nPassword: '+pw+'\nPlease change the password after your first login.';
m.innerHTML='<div class="mb"><h3>School admin login ready</h3><p class="mu">Give these details to the school. The password is not shown again.</p><div class="card" style="text-align:left;line-height:1.7"><b>School:</b> '+esc(v.name)+'<br><b>Code:</b> '+esc(code)+'<br><b>Role:</b> Admin<br><b>Username (email):</b> '+esc(em)+'<br><b>Password:</b> '+esc(pw)+'</div><div class="ra"><button type="button" class="bt gh" data-ac="close">Close</button><button type="button" class="bt gh" data-ac="copy">Copy</button>'+(v.phone?'<button type="button" class="bt" data-ac="wa">Send on WhatsApp</button>':'')+'</div></div>';
m.querySelector('[data-ac=close]').onclick=()=>{m.hidden=true};
m.querySelector('[data-ac=copy]').onclick=()=>{try{navigator.clipboard.writeText(msg);toast('Copied')}catch(e){toast('Copy failed')}};
const w=m.querySelector('[data-ac=wa]');if(w)w.onclick=()=>window.open('https://wa.me/'+WNUM(v.phone)+'?text='+encodeURIComponent(msg),'_blank')}
async function OLOGIN(u,p,up){const un=String(u||'').trim();u=OMAIL(u);const er=document.getElementById('oer');er.textContent='Please wait...';try{try{await sbAuth('in',u,p)}catch(e1){if(!/invalid|credentials/i.test(e1.message))throw e1;if(up){try{await sbAuth('up',u,p)}catch(e2){throw new Error('Wrong username or password.')}}else throw new Error('Wrong username or password.')}const ok=await rpc('bootstrap_owner');if(!ok){setTok(null);throw new Error(up?'An owner already exists. Ask the owner to sign in.':'This account is not the owner.')}try{sessionStorage.setItem('dyn_o','1')}catch(e){}PLT.owner={u:un.indexOf('@')>0?un:un.toLowerCase()};PLT.loaded=false;location.hash='#owner';draw()}catch(e){er.textContent=e.message}}
function PLX(){PLR();const p=document.getElementById('pl');if(DT&&!LOC)return CPLX(p);if(DT){const t=TNT();if(t&&ACC(EFF(t))){p.hidden=true;return false}try{sessionStorage.removeItem('dyn_t');sessionStorage.removeItem('ls_ses')}catch(e){}location.hash='#blocked';location.reload();return true}
document.querySelector('.app').style.display='none';document.getElementById('lgn').hidden=true;p.hidden=false;PLAT();return true}
const PTOP=(w)=>`<div class="pn"><a class="lgo" href="#" onclick="return NAVG('')"><img src="${w?LOGOW:LOGO}" width="309" height="120" alt="ESMOS"></a><nav><a class="l" href="#features" onclick="return NAVG('features')">Features</a><a class="l" href="#how" onclick="return NAVG('how')">How it works</a><a class="l" href="#contact" onclick="return NAVG('contact')">Contact</a><a class="bt o" href="#signin" onclick="return GO('signin')">Login</a><button class="bt" data-p="demo">Try live demo</button></nav></div>`;
const FT=[['students','Students and admissions','Admission forms, class lists and complete student records.',[['New admissions','24',72],['Active students','412',92],['Class lists ready','12 / 12',100]]],['attendance','Daily attendance','Mark attendance in seconds and alert parents about absences.',[['Present today','389',94],['Absent (parents alerted)','23',6],['Classes marked','12 / 12',100]]],['fees','Fee challans and dues','Monthly fees, fines, receipts and defaulter lists.',[['Collected this month','82%',82],['Pending dues','18%',18],['Receipts issued','338',82]]],['exams','Exams and results','Enter marks, get grades and share results with parents.',[['Marks entered','95%',95],['Grades generated','Auto',100],['Results shared','120',60]]],['timetable','Class timetable','Weekly timetable for every class and teacher.',[['Classes scheduled','12',100],['Teachers assigned','28',90],['Free periods','4',20]]],['payroll','Payroll and salary slips','Staff salaries with printable slips.',[['Salaries processed','35 / 38',92],['Slips printed','30',80],['Pending','3',8]]],['whatsapp','WhatsApp reminders','Fee due, absence and receipt messages in one tap.',[['Fee reminders','1 tap',100],['Absence alerts','1 tap',100],['Receipt messages','1 tap',100]]],['finance','Finance reports','Income, expenses and balances at a glance.',[['Income','78%',78],['Expenses','46%',46],['Balance','Healthy',32]]],['roles','4 separate portals','Admin, employee, parent and student each get their own login and see only their own data.',[['Admin','Full',100],['Employee','Own',70],['Parent / Student','Own child',50]]]];
const DET=[
['Recent admissions',[['Ayesha Khan','Class 5 \u00b7 Adm LS-1041','Active','g'],['Hamza Ali','Class 3 \u00b7 Adm LS-1042','Active','g'],['Zain Malik','Class 1 \u00b7 Application','Applied','b'],['Mehak Shah','Class 5 \u00b7 Documents pending','Incomplete','a']]],
['Class-wise attendance today',[['Class 1','33 of 34 present','97%','g'],['Class 2','32 of 34 present','94%','g'],['Class 3','34 of 35 present','97%','g'],['Class 4','31 of 35 present','89%','a'],['Class 5','33 of 34 present','97%','g']]],
['Pending dues (74 students)',[['Ali Raza','Class 4 \u00b7 2 months','Rs 10,000','r'],['Sara Ahmed','Class 6 \u00b7 1 month','Rs 5,500','a'],['Bilal Khan','Class 2 \u00b7 1 month','Rs 4,800','a'],['Noor Fatima','Class 7 \u00b7 3 months','Rs 18,000','r']]],
['Class 8 mid-term toppers',[['Hira Siddiqui','Overall 92%','A+','g'],['Usman Tariq','Overall 88%','A','g'],['Areeba Noor','Overall 81%','A','g'],['Fahad Mirza','Overall 74%','B','b']]],
['Today, Class 6',[['8:00 AM','Mathematics \u00b7 Ms Sara','45 min','b'],['8:45 AM','English \u00b7 Mr Imran','45 min','b'],['9:30 AM','Science \u00b7 Ms Hina','45 min','b'],['10:15 AM','Break','20 min','a'],['10:35 AM','Urdu \u00b7 Mr Kamran','45 min','b']]],
['Salary slips this month',[['Ms Sara \u00b7 Teacher','Slip printed','Rs 62,000','g'],['Mr Imran \u00b7 Teacher','Slip printed','Rs 58,000','g'],['Ms Hina \u00b7 Teacher','Pending','Rs 60,000','a'],['Mr Aslam \u00b7 Accountant','Slip printed','Rs 55,000','g']]],
['Recent messages',[['Fee due reminder','To Mr Malik','Sent','g'],['Absence alert','To Mrs Shah','Sent','g'],['Fee receipt','To Mr Raza','Queued','a'],['Result shared','To Class 8 parents','Sent','g']]],
['This month',[['Fee income','Collected so far','Rs 1,689,200','g'],['Expenses','Salaries, utilities, other','Rs 1,020,000','r'],['Balance','Income minus expenses','Rs 669,200','b']]],
['Who sees what',[['Admin','All modules and reports','Full','b'],['Employee','Own classes, attendance and salary slip','Own','g'],['Parent','Own child: fees, attendance, results','Child','g'],['Student','Own timetable and results','Own','g']]]
],GLN=[['23 absentees','Parents alerted on WhatsApp','Done','g'],['74 fee reminders','Ready to send in one tap','Pending','a'],['24 new admissions','Applications this month','New','b']],
DLI=(h,a)=>'<h5 class="mkh">'+h+'</h5><div class="mkli">'+a.map(r=>'<div class="mkit"><b>'+r[0]+'</b><em class="'+r[3]+'">'+r[2]+'</em><small>'+r[1]+'</small></div>').join('')+'</div>';
const SL=['Students','Attendance','Fees','Exams','Timetable','Payroll','WhatsApp','Finance','Portals'],IK=x=>{const n=(MOD.find(m=>m[0]==x[0])||[0,'cap'])[1];return ic(n)};
function PHONE(s){return `<div class="mkp"><i class="mb1"></i><i class="mb2"></i><i class="mb3"></i><div class="mks"><div class="mki"></div><div class="mkt"><b>9:41</b><span>&#9679;&#9679;&#9679;&#9679; &nbsp;100%</span></div>
<div class="mkv${s=='h'?' on':''}" id="mvh"><div class="mkhd"><img src="${LOGO}" width="309" height="120" alt="ESMOS"><span class="mkav">A</span></div><div class="mkgr"><small>Good morning</small><b>School Admin</b></div><div class="mkst"><div><b>412</b><small>Students</small></div><div><b>94%</b><small>Present</small></div><div><b>82%</b><small>Fees paid</small></div></div><div class="mkgd">${FT.map((x,i)=>`<button type="button" onclick="return GO('app-${i}')"><span class="ic2 c-b">${IK(x)}</span><small>${SL[i]}</small></button>`).join('')}</div>${DLI('Today at a glance',GLN)}</div>
${FT.map((x,i)=>`<div class="mkv${s===i?' on':''}" id="mv${i}"><div class="mkbar"><button type="button" onclick="document.querySelectorAll('.mkv.on').forEach(function(e){e.classList.remove('on')});document.getElementById('mvh').classList.add('on')" aria-label="Home">&#8249;</button><b>${SL[i]}</b><span></span></div><div class="mkhero"><span class="ic2">${IK(x)}</span><h4>${x[1]}</h4><p>${x[2]}</p></div><div class="mkrows">${x[3].map(r=>`<div class="amr"><span>${r[0]}</span><b>${r[1]}</b><div class="amb"><i style="width:${r[2]}%"></i></div></div>`).join('')}</div>${DLI(DET[i][0],DET[i][1])}<small class="mksm">Sample data for a 412-student school</small></div>`).join('')}
<div class="mkhi"></div></div></div>`}
const MAC=[['#3b82f6','#06b6d4'],['#10b981','#84cc16'],['#f59e0b','#f97316'],['#3b82f6','#ec4899'],['#0ea5e9','#6366f1'],['#14b8a6','#22c55e'],['#25d366','#1fbf5b'],['#f43f5e','#f59e0b'],['#6366f1','#38bdf8']],AS=i=>'--a1:'+MAC[i][0]+';--a2:'+MAC[i][1],
HL=[[['Online admission forms','Capture applicant details in one clean form'],['Class lists','Sorted lists for every class and section'],['Complete records','Guardian, documents and history in one profile'],['Quick search','Find any student by name or admission number']],
[['Mark in seconds','Tap present or absent for the whole class'],['Parent alerts','Absence messages ready for WhatsApp'],['Daily summary','Class-wise percentage at a glance'],['Low attendance','Spot students who are missing school']],
[['Monthly challans','Fee challans for every class in one go'],['Fines and discounts','Late fines and concessions in the challan'],['Receipts','A receipt for every payment received'],['Defaulter list','See who owes what and for how many months']],
[['Fast marks entry','Enter marks by class and subject'],['Automatic grades','Totals, percentages and grades calculated'],['Result cards','Printable result card for every student'],['Share with parents','Results visible in the parent portal']],
[['Weekly grid','Periods and breaks laid out for each class'],['Teacher view','Every teacher sees their own schedule'],['All classes','Every class and teacher in one weekly view'],['Student view','Students check their timetable anytime']],
[['Staff salaries','Basic pay, allowances and deductions'],['Salary slips','A printable slip for every month'],['Payment status','Track which slips are done or pending'],['Employee portal','Staff see their own slip online']],
[['Fee reminders','A ready message for each parent'],['Absence alerts','Let parents know the same day'],['Receipts','Send payment receipts in one tap'],['Result updates','Tell parents when results are out']],
[['Income tracking','Fee collection updated as payments are recorded'],['Expense tracking','Salaries, utilities and other costs'],['Live balance','Income minus expenses, always current'],['Monthly view','See this month at a glance']],
[['Admin portal','Full control of every module'],['Employee portal','Own classes, timetable, attendance and salary slip'],['Parent portal','Own child: fees, attendance and results'],['Student portal','Own timetable and results']]],
MLI=(x,i,c)=>`<a class="mkl${c?' on':''}" id="ml${i}" style="${AS(i)}" href="#app-${i}" onclick="return GO('app-${i}')"><span class="ic2 c-b">${IK(x)}</span><span><b>${x[1]}</b><small>${x[2]}</small></span><i class="mn">0${i+1}</i><i class="ar">&#8250;</i></a>`;
function APPF(){return `<div class="mkw nph"><div class="mkc"><div class="mkls rv-g" style="margin-top:22px">${FT.map((x,i)=>MLI(x,i)).join('')}</div></div></div>`}
function APPPG(p,i){const x=FT[i];if(!x){GO('features');return}
p.innerHTML=`<div class="mpg" style="${AS(i)}"><div class="mpb"><a class="lgb2" href="#features" onclick="return GO('features')">&#8249; Back</a><img src="${LOGOW||LOGO}" width="309" height="120" alt="ESMOS"><button class="bt" data-p="demo">Try live demo</button></div>
<div class="mkw mpw"><div class="mkc"><span class="mpk">${IK(x)} Module 0${i+1} of 09</span><h1>${x[1]}</h1><p class="mu">${x[2]}</p><div class="mps">${x[3].map(r=>'<div><b>'+r[1]+'</b><small>'+r[0]+'</small></div>').join('')}</div><div class="mpa"><a class="bt" href="#contact" onclick="return GO('contact')">Get this for your school</a><a class="bt o" href="#features" onclick="return GO('features')">&#8249; Back to all modules</a></div></div><div class="mpph">${PHONE(i)}</div></div>
<div class="mph"><h4>What you get with <span>${SL[i]}</span></h4><p class="mhp">${HL[i].map(h=>'<b>'+h[0]+'.</b> '+h[1]+(/[.!?]$/.test(h[1])?'':'.')).join(' ')}</p></div>
<div class="mpm"><h4>More modules</h4><div class="mkls">${FT.map((y,j)=>j==i?'':MLI(y,j)).join('')}</div></div></div>`;window.scrollTo(0,0)}
function NAVG(h){try{const pl=document.getElementById('pl');if(pl&&!pl.hidden&&document.getElementById('p-features')){const e=h?document.getElementById('p-'+h):null;if(e)e.scrollIntoView({behavior:'smooth',block:'start'});else window.scrollTo({top:0,behavior:'smooth'});try{history.replaceState(null,'',h?'#'+h:location.pathname+location.search)}catch(x){}return false}}catch(x){}return GO(h)} function GO(h){try{location.hash=h}catch(x){}setTimeout(()=>{try{const p=document.getElementById('pl');if(p&&!p.hidden&&location.hash.slice(1)!=h){PLAT(h);window.scrollTo(0,0)}}catch(x){}},80);return false}
function PLAT(ho){const p=document.getElementById('pl'),h=typeof ho=='string'?ho:location.hash.slice(1),m=/^s-(.+)$/.exec(h);
if(m){if(CLOUD&&m[1]!='demo'){rpc('school_status',{p_code:m[1]}).then(r=>{if(r&&r.status=='active')ENT(m[1]);else location.hash='#blocked'}).catch(()=>{location.hash='#blocked'});return}const t=PLT.tenants.find(x=>x.code==m[1])||(m[1]=='demo'?DEMOT:null);if(t&&ACC(EFF(t)))ENT(t.code);else location.hash='#blocked';return}
if(h=='signin'){LOGINP(p);return}
if(h.slice(0,4)=='app-'){APPPG(p,parseInt(h.slice(4)));return}
if(h=='owner'&&OWQ()){OWNR(p);return}
if(h=='owner'||h=='owner-login'){p.innerHTML=PTOP()+`<div class="ps"><form class="lf" id="ol" style="box-shadow:var(--sh)"><img class="lfl" src="${LOGO}" width="309" height="120" alt="ESMOS"><h3>ESMOS Admin Login</h3><p class="mu">Manage schools, payments and revenue.</p><label>Username<input name="u" autocomplete="username" autocapitalize="none" required></label><label>Password<input name="p" type="password" required></label><div class="er" id="oer"></div><button class="bt" style="width:100%;justify-content:center">Sign in</button></form></div>`;return}
if(h=='find'){p.innerHTML=PTOP()+`<div class="ps"><form class="lf" id="sf" style="box-shadow:var(--sh)"><h3>School login</h3><p class="mu">Enter your school code to open your portals.</p><label>School code or school name<input name="c" placeholder="e.g. al-noor-school" required></label><div class="er" id="ser"></div><button class="bt" style="width:100%;justify-content:center">Continue</button></form></div>`;return}
if(h=='blocked'){p.innerHTML=PTOP()+`<div class="ps" style="max-width:560px"><div class="card" style="text-align:center"><h2>Account suspended</h2><p class="mu">This school account is inactive, unpaid or not found. It stays suspended until payment is confirmed. Pay using the details below, then send your screenshot.</p>${PDET()}${CLOUD?'':'<div style="text-align:left"><input id="bsc" placeholder="School code or name" style="width:100%;margin:4px 0"><select id="bsm" style="width:100%;margin:4px 0"><option>Bank transfer</option><option>JazzCash</option><option>Easypaisa</option><option>Cash</option><option>Other</option></select><input id="bsa" type="number" placeholder="Amount paid (Rs)" style="width:100%;margin:4px 0"><input type="file" id="bsf" accept="image/*" style="width:100%;margin:4px 0"><input id="bsr" placeholder="Transaction ID (optional)" style="width:100%;margin:4px 0"><button class="bt" data-p="bproof" style="width:100%;justify-content:center;margin-bottom:10px">Send payment screenshot</button></div>'}<a class="bt o" target="_blank" href="https://wa.me/${WAN}">Contact ESMOS on WhatsApp</a></div></div>`;return}
LAND(p,h)}
function LOGINP(p){const I=k=>ic((MOD.find(m=>m[0]==k)||[0,'cap'])[1]);
p.innerHTML=`<div class="lgp"><a class="lgb" href="#" onclick="return GO('')">&#8249; Back to home</a><img class="lgl" src="${LOGO}" width="309" height="120" alt="ESMOS"><h1>Welcome back</h1><p class="lgs">Choose how you want to sign in</p>
<div class="lgc"><a class="lgk" href="#find" onclick="return GO('find')"><span class="lgi">${I('students')}</span><h3>School Login</h3><p>For school admins, teachers, parents and students. Enter your school code to continue.</p><span class="lgg">Continue as school &rarr;</span></a>
</div>
<p class="lgf">Just exploring? <button class="lgd" data-p="demo">Try the live demo</button></p></div>`}

/* home page news ticker */
function MARQ(){try{
const I=id=>ic((MOD.find(m=>m[0]==id)||[0,'cap'])[1]);
const A=[['dashboard','Admin portal'],['staff','Teacher portal'],['students','Parent portal'],['attendance','Student portal'],['whatsapp','Fee reminders on WhatsApp'],['exams','Result cards in one click'],['attendance','Daily attendance alerts'],['payroll','Payroll and salary slips'],['finance','Secure cloud backup'],['timetable','Setup done for you']];
const h=A.map(x=>`<span class="nma"><span class="nai">${I(x[0])}</span>${x[1]}</span>`).join('');
return `<div class="nmq" aria-label="ESMOS highlights"><div class="nmr"><div class="nmt">${h+h+h+h}</div></div></div>`}catch(e){return ''}}
const NHS=[['Contact us','Message us on WhatsApp or fill the form. Tell us your school name, number of students and what you need.','<svg class="i" viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.7 7L3 21l2-6.1A8 8 0 1 1 21 12z"/></svg>'],['We set it up','We load your school name, logo, classes, students and staff on your own web link. Nothing for you to install.','<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'],['Go live','Share logins with teachers, parents and students. Attendance, fees and results start running from day one.','<svg class="i" viewBox="0 0 24 24"><path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.9A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22 22 0 0 1-4 2z"/><path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5"/></svg>'],['Stay supported','Pay one simple monthly fee. We handle updates, backups and support so your school keeps running smoothly.','<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="M4.9 4.9l4.3 4.3M14.8 14.8l4.3 4.3M14.8 9.2l4.3-4.3M4.9 19.1l4.3-4.3"/></svg>']];
const NWV=i=>`<svg viewBox="0 0 400 200" preserveAspectRatio="none"><defs><linearGradient id="nw${i}" x1="0" x2="1"><stop offset="0" stop-color="#2f6bff"/><stop offset="1" stop-color="#27d3ff"/></linearGradient><radialGradient id="nr${i}" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#27d3ff" stop-opacity=".35"/><stop offset="1" stop-color="#27d3ff" stop-opacity="0"/></radialGradient></defs><rect width="400" height="200" fill="url(#nr${i})"/>${Array.from({length:16},(_,k)=>`<path d="M0 ${150-k*5} C100 ${40+k*6},220 ${200-k*7},400 ${50+k*4}" fill="none" stroke="url(#nw${i})" stroke-width="1.1" opacity="${(.9-k*.045).toFixed(2)}"/>`).join('')}</svg>`;
const NHD=[['Message us on WhatsApp +92 337 2489252 or use the setup form','Tell us your school name and number of students','Tell us which things you need, like fees, attendance or results','We reply and confirm your setup'],['Your school name and logo are added','Classes, students and staff are loaded for you','You get your own web link, nothing to install','Logins are ready for admin, teachers, parents and students'],['Share the logins with teachers, parents and students','Attendance, fees and results start running from day one','Fee reminders and notices can go to parents on WhatsApp'],['One simple monthly fee','Updates and backups are handled by us','Help on WhatsApp whenever your school needs it']];
const NKI=['<svg class="nk-i" viewBox="0 0 200 170" aria-hidden="true"><circle cx="100" cy="88" r="64" fill="#fff" opacity=".55"/><g transform="translate(30 100) scale(1)"><path class="nk-tw" style="animation-delay:0s" d="M0 -7 Q0 0 7 0 Q0 0 0 7 Q0 0 -7 0 Q0 0 0 -7Z" fill="#fff"/></g><g transform="translate(176 80) scale(1)"><path class="nk-tw" style="animation-delay:-1s" d="M0 -7 Q0 0 7 0 Q0 0 0 7 Q0 0 -7 0 Q0 0 0 -7Z" fill="#fff"/></g><rect x="70" y="20" width="64" height="130" rx="13" fill="#2d3b6b"/><rect x="75" y="27" width="54" height="116" rx="9" fill="#fff"/><path d="M75 36 a9 9 0 0 1 9 -9 h36 a9 9 0 0 1 9 9 v10 h-54z" fill="#22b573"/><circle cx="85" cy="37" r="5" fill="#fff" opacity=".9"/><rect x="94" y="33" width="22" height="3.5" rx="1.7" fill="#fff"/><rect x="94" y="39" width="14" height="3" rx="1.5" fill="#fff" opacity=".7"/><rect x="80" y="53" width="34" height="14" rx="7" fill="#e8eefb"/><rect x="91" y="73" width="33" height="14" rx="7" fill="#c9f2dc"/><rect x="80" y="93" width="26" height="14" rx="7" fill="#e8eefb"/><rect x="80" y="119" width="44" height="17" rx="8.5" fill="#f1f4fb"/><circle class="nk-dot" cx="94" cy="127.5" r="2.4" fill="#e8691f"/><circle class="nk-dot" style="animation-delay:.2s" cx="102" cy="127.5" r="2.4" fill="#e8691f"/><circle class="nk-dot" style="animation-delay:.4s" cx="110" cy="127.5" r="2.4" fill="#e8691f"/><g class="nk-fl"><rect x="22" y="32" width="48" height="26" rx="12" fill="#fff"/><path d="M30 56 L30 66 L40 57Z" fill="#fff"/><text x="46" y="50" text-anchor="middle" font-family="Plus Jakarta Sans,Inter,Arial,sans-serif" font-weight="800" font-size="13" fill="#e8691f">Hi!</text></g><g class="nk-fl" style="animation-delay:-1.2s"><path d="M146 44 L184 30 L170 64 L163 51Z" fill="#ff8a3d"/><path d="M163 51 L184 30" stroke="#fff" stroke-width="2" opacity=".8"/></g><g class="nk-fl" style="animation-delay:-2s"><circle cx="160" cy="116" r="13" fill="#fff"/><path d="M160 122 C152 116 150 111 150 108.5 C150 105.5 152.5 103.5 155 103.5 C157.5 103.5 159.2 105 160 106.5 C160.8 105 162.5 103.5 165 103.5 C167.5 103.5 170 105.5 170 108.5 C170 111 168 116 160 122Z" fill="#ff4d6d"/></g></svg>','<svg class="nk-i" viewBox="0 0 200 170" aria-hidden="true"><circle cx="100" cy="88" r="64" fill="#fff" opacity=".55"/><g transform="translate(176 100) scale(1)"><path class="nk-tw" style="animation-delay:-0.5s" d="M0 -7 Q0 0 7 0 Q0 0 0 7 Q0 0 -7 0 Q0 0 0 -7Z" fill="#fff"/></g><g transform="translate(24 92) scale(0.9)"><path class="nk-tw" style="animation-delay:-1.4s" d="M0 -7 Q0 0 7 0 Q0 0 0 7 Q0 0 -7 0 Q0 0 0 -7Z" fill="#fff"/></g><rect x="30" y="30" width="128" height="98" rx="12" fill="#fff"/><path d="M30 42 a12 12 0 0 1 12 -12 h104 a12 12 0 0 1 12 12 v6 h-128z" fill="#1fa97a"/><circle cx="42" cy="39" r="2.6" fill="#fff"/><circle cx="51" cy="39" r="2.6" fill="#fff" opacity=".8"/><circle cx="60" cy="39" r="2.6" fill="#fff" opacity=".6"/><rect x="42" y="56" width="22" height="22" rx="7" fill="#1fa97a"/><path d="M46 65 L53 61 L60 65 L53 69Z" fill="#fff"/><path d="M49 67.5 v4 c2.5 1.6 5.5 1.6 8 0 v-4" fill="#fff" opacity=".85"/><rect x="72" y="58" width="66" height="7" rx="3.5" fill="#d3f4e4"/><rect class="nk-bar" x="72" y="58" width="66" height="7" rx="3.5" fill="#1fa97a"/><rect x="72" y="71" width="48" height="7" rx="3.5" fill="#d3f4e4"/><rect class="nk-bar" style="animation-delay:.5s" x="72" y="71" width="48" height="7" rx="3.5" fill="#6fd6ae"/><rect x="42" y="90" width="96" height="7" rx="3.5" fill="#d3f4e4"/><rect class="nk-bar" style="animation-delay:1s" x="42" y="90" width="96" height="7" rx="3.5" fill="#1fa97a"/><rect x="42" y="104" width="60" height="7" rx="3.5" fill="#d3f4e4"/><rect class="nk-bar" style="animation-delay:1.5s" x="42" y="104" width="60" height="7" rx="3.5" fill="#6fd6ae"/><g transform="translate(146 118)"><g class="nk-spin"><circle r="15" fill="none" stroke="#159a68" stroke-width="8" stroke-dasharray="5.9 5.88"/><circle r="11" fill="#159a68"/><circle r="4.5" fill="#d3f4e4"/></g></g><path d="M104 96 L104 118 L110 113 L115 124 L119 122 L114 111 L122 111Z" fill="#2d3b6b" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><g class="nk-fl"><circle cx="170" cy="36" r="13" fill="#fff"/><path d="M163 36 l5 5 9 -10" stroke="#1fa97a" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g><g class="nk-fl" style="animation-delay:-1.6s"><rect x="14" y="136" width="62" height="22" rx="11" fill="#fff"/><circle cx="26" cy="147" r="4" fill="#1fa97a"/><rect x="35" y="144" width="34" height="6" rx="3" fill="#d3f4e4"/></g></svg>','<svg class="nk-i" viewBox="0 0 200 170" aria-hidden="true"><circle cx="100" cy="88" r="64" fill="#fff" opacity=".5"/><g transform="translate(40 50) scale(1.1)"><path class="nk-tw" style="animation-delay:0s" d="M0 -7 Q0 0 7 0 Q0 0 0 7 Q0 0 -7 0 Q0 0 0 -7Z" fill="#fff"/></g><g transform="translate(162 100) scale(1)"><path class="nk-tw" style="animation-delay:-0.9s" d="M0 -7 Q0 0 7 0 Q0 0 0 7 Q0 0 -7 0 Q0 0 0 -7Z" fill="#fff"/></g><g transform="translate(28 112) scale(0.8)"><path class="nk-tw" style="animation-delay:-1.6s" d="M0 -7 Q0 0 7 0 Q0 0 0 7 Q0 0 -7 0 Q0 0 0 -7Z" fill="#fff"/></g><g transform="translate(124 22) scale(0.8)"><path class="nk-tw" style="animation-delay:-0.4s" d="M0 -7 Q0 0 7 0 Q0 0 0 7 Q0 0 -7 0 Q0 0 0 -7Z" fill="#fff"/></g><ellipse cx="62" cy="152" rx="28" ry="10" fill="#fff" opacity=".85"/><ellipse cx="108" cy="156" rx="34" ry="10" fill="#fff" opacity=".85"/><ellipse cx="150" cy="150" rx="22" ry="8" fill="#fff" opacity=".85"/><g class="nk-fl"><g class="nk-fire"><path d="M91 108 L100 148 L109 108Z" fill="#ff9f43"/><path d="M95 108 L100 130 L105 108Z" fill="#ffd96a"/></g><path d="M88 92 L70 116 L88 108Z" fill="#8b6cf0"/><path d="M112 92 L130 116 L112 108Z" fill="#8b6cf0"/><path d="M100 16 C119 36 121 78 113 108 L87 108 C79 78 81 36 100 16Z" fill="#fff"/><path d="M100 16 C108 25 112 36 114 48 L86 48 C88 36 92 25 100 16Z" fill="#6b46d8"/><circle cx="100" cy="68" r="10" fill="#6b46d8"/><circle cx="100" cy="68" r="6" fill="#c9b8ff"/><rect x="93" y="90" width="14" height="5" rx="2.5" fill="#e6dcff"/></g><g class="nk-fl" style="animation-delay:-1.4s"><rect x="138" y="36" width="44" height="20" rx="10" fill="#fff"/><circle class="nk-pu" cx="150" cy="46" r="3.5" fill="#ff4d6d"/><text x="168" y="50" text-anchor="middle" font-family="Plus Jakarta Sans,Inter,Arial,sans-serif" font-weight="800" font-size="10.5" fill="#6b46d8">LIVE</text></g></svg>','<svg class="nk-i" viewBox="0 0 200 170" aria-hidden="true"><defs><linearGradient id="nkg4" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff86ad"/><stop offset="1" stop-color="#d8336b"/></linearGradient></defs><circle cx="100" cy="88" r="64" fill="#fff" opacity=".55"/><g transform="translate(176 92) scale(1)"><path class="nk-tw" style="animation-delay:-0.7s" d="M0 -7 Q0 0 7 0 Q0 0 0 7 Q0 0 -7 0 Q0 0 0 -7Z" fill="#fff"/></g><g transform="translate(24 128) scale(0.9)"><path class="nk-tw" style="animation-delay:-1.5s" d="M0 -7 Q0 0 7 0 Q0 0 0 7 Q0 0 -7 0 Q0 0 0 -7Z" fill="#fff"/></g><path d="M58 86 C54 42 82 22 100 22 C118 22 146 42 142 86" fill="none" stroke="#3a2a5a" stroke-width="7" stroke-linecap="round"/><rect x="49" y="72" width="15" height="30" rx="7.5" fill="#3a2a5a"/><rect x="136" y="72" width="15" height="30" rx="7.5" fill="#3a2a5a"/><path d="M143 98 C143 124 124 132 108 130" fill="none" stroke="#3a2a5a" stroke-width="4" stroke-linecap="round"/><circle cx="105" cy="130" r="5.5" fill="#ff9fbf" stroke="#3a2a5a" stroke-width="2.5"/><path d="M100 40 L130 51 V82 C130 102 116 114 100 122 C84 114 70 102 70 82 V51Z" fill="url(#nkg4)"/><path class="nk-pu" d="M85 80 l11 11 20 -22" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><g class="nk-fl"><circle cx="34" cy="46" r="13" fill="#fff"/><path d="M34 54 C26 48 24 43 24 40.5 C24 37.5 26.5 35.5 29 35.5 C31.5 35.5 33.2 37 34 38.5 C34.8 37 36.5 35.5 39 35.5 C41.5 35.5 44 37.5 44 40.5 C44 43 42 48 34 54Z" fill="#ff4d6d"/></g><g class="nk-fl" style="animation-delay:-1.3s"><rect x="146" y="134" width="44" height="28" rx="14" fill="#fff"/><circle cx="158" cy="150" r="5" fill="#ffc2d8"/><circle cx="166" cy="146" r="7" fill="#ffc2d8"/><circle cx="174" cy="150" r="5" fill="#ffc2d8"/><rect x="158" y="150" width="16" height="5" fill="#ffc2d8"/><path d="M166 153 V144 M162.5 147.5 L166 144 L169.5 147.5" stroke="#d8336b" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></svg>'];
const NKT=['--bg:#ffe5d2;--ac:#e8691f;--dk:#5a2a0e','--bg:#d3f4e4;--ac:#159a68;--dk:#0b4a37','--bg:#e6dcff;--ac:#6b46d8;--dk:#2c1b6b','--bg:#ffdbe6;--ac:#d8336b;--dk:#6b1237'];
function NHW(wm){return `<div class="nhw" id="p-how"><div class="nhw-in"><span class="ntag">How it works</span><h2 class="nh2">Live in <span>4 simple steps</span></h2><p class="nsub">ESMOS is already built. We set it up for your school.</p><div class="ncg">${NHS.map((s,i)=>`<div class="nk" style="${NKT[i]}"><div class="nk-top"><div class="nk-t"><span class="nk-n">STEP 0${i+1}</span><h3>${s[0]}</h3><p>${s[1]}</p><button type="button" class="nk-b" aria-expanded="false" aria-label="Show step details"><em></em></button></div>${NKI[i]}</div><div class="nk-d"><div class="nk-di"><div class="nk-dx"><ul>${NHD[i].map(x=>'<li>'+x+'</li>').join('')}</ul>${i==0?'<button type="button" class="nk-go" data-setup>Request setup</button>':''}</div></div></div></div>`).join('')}</div></div></div>`}
/* How it works: tap a box to open its details (added) */
document.addEventListener('click',e=>{const h=e.target.closest&&e.target.closest('.nacc .nbh');if(!h)return;const b=h.parentNode,was=b.classList.contains('open');document.querySelectorAll('.nacc .nb').forEach(x=>{x.classList.remove('open');const k=x.querySelector('.nbh');if(k)k.setAttribute('aria-expanded','false')});if(!was){b.classList.add('open');h.setAttribute('aria-expanded','true')}});

/* How it works: illustrated cards, tap to see details (added) */
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.ncg .nk-top');if(!t)return;const k=t.parentNode,was=k.classList.contains('open');document.querySelectorAll('.ncg .nk').forEach(x=>{x.classList.remove('open');const b=x.querySelector('.nk-b');if(b)b.setAttribute('aria-expanded','false')});if(!was){k.classList.add('open');const b=k.querySelector('.nk-b');if(b)b.setAttribute('aria-expanded','true')}});

(function(){const L=()=>[].slice.call(document.querySelectorAll('.nhw .nc'));
function go(i){const c=L();if(!c.length)return;c.forEach((x,k)=>{x.classList.remove('on');if(k==i){void x.offsetWidth;x.classList.add('on')}})}
const cur=()=>L().findIndex(x=>x.classList.contains('on'));
const pick=e=>{const x=e.target.closest&&e.target.closest('.nhw .nc');if(x&&+x.dataset.i!==cur())go(+x.dataset.i);if(x)NT=Date.now()+9000};
let NT=0;document.addEventListener('mouseover',pick);document.addEventListener('click',pick);
setInterval(()=>{const c=L();if(!c.length||Date.now()<NT)return;go((cur()+1)%c.length)},5000)})();
function LAND(p,h){const F=(id,t,d)=>`<div class="card"><div class="ic2 c-b">${ic((MOD.find(m=>m[0]==id)||[0,'cap'])[1])}</div><h3>${t}</h3><p class="mu">${d}</p></div>`,S3=(n,t,d)=>`<div class="card"><h2 class="sn">${n}</h2><h3>${t}</h3><p class="mu">${d}</p></div>`,wm='https://wa.me/'+WAN+'?text='+encodeURIComponent('Hello ESMOS, I want to set up the school software for my school.');
p.innerHTML=PTOP(1).replace('class="pn"','class="pn ov"')+`<div class="ph lt fl"><h1>The Smarter Way to <span class="hl">Run Your School</span></h1><p>One secure platform for admissions, fees, attendance, results, payroll and parent communication, with dedicated portals for admin, teachers, parents and students.</p><div class="phb"><button class="bt" style="background:#fff;color:var(--b)" data-p="demo">Try live demo</button><a class="bt o" target="_blank" href="${wm}" data-setup>Book your setup</a><a class="bt o" href="#signin" onclick="return GO('signin')">Login</a></div></div>
${MARQ()}${HBAR(wm)}<div class="ps" id="p-features"><h2>Run your whole school from one screen</h2>${APPF()}</div>
${NHW(wm)}

<div class="ps" id="p-contact" style="max-width:700px"><div class="gsc"><div class="gsc-t"><h2>Get your school set up</h2><p>Tell us about your school and the ESMOS team will set everything up for you.</p><button type="button" class="bt" data-setup>Get started</button></div><svg class="gsc-i" viewBox="0 0 260 240" aria-hidden="true"><style>
.gs-girl{animation:gsBr 4s ease-in-out infinite}
@keyframes gsBr{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
.gs-cap{transform-box:fill-box;transform-origin:50% 100%;animation:gsCap 5s ease-in-out infinite}
@keyframes gsCap{0%,100%{transform:rotate(0)}50%{transform:rotate(-2.2deg)}}
.gs-tas{transform-origin:182px 60px;animation:gsTas 2.8s ease-in-out infinite}
@keyframes gsTas{0%,100%{transform:rotate(8deg)}50%{transform:rotate(-8deg)}}
.gs-eye{transform-box:fill-box;transform-origin:center;animation:gsBl 4.5s infinite}
@keyframes gsBl{0%,93%,100%{transform:scaleY(1)}96.5%{transform:scaleY(.1)}}
.gs-pl{transform-origin:53px 172px;animation:gsSw 4.2s ease-in-out infinite}
@keyframes gsSw{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}
.gs-fl{animation:gsFl 3.2s ease-in-out infinite}
@keyframes gsFl{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.gs-st{opacity:0;animation:gsSt 2.6s ease-in infinite}
@keyframes gsSt{0%{transform:translateY(6px);opacity:0}30%{opacity:.9}100%{transform:translateY(-10px);opacity:0}}
.gs-cf{transform-box:fill-box;transform-origin:center;animation:gsCf 3.8s ease-in-out infinite}
@keyframes gsCf{0%{transform:translateY(-6px) rotate(0);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translateY(16px) rotate(200deg);opacity:0}}
.gs-tw{transform-box:fill-box;transform-origin:center;animation:gsTw 2.4s ease-in-out infinite}
@keyframes gsTw{0%,100%{transform:scale(.3);opacity:.3}50%{transform:scale(1);opacity:1}}
.gs-pu{transform-box:fill-box;transform-origin:center;animation:gsPu 2.2s ease-in-out infinite}
@keyframes gsPu{0%,100%{transform:scale(1)}50%{transform:scale(1.14)}}
.gs-sp{transform-origin:135px 115px;animation:gsSp 50s linear infinite}
@keyframes gsSp{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){.gs-girl,.gs-cap,.gs-tas,.gs-eye,.gs-pl,.gs-fl,.gs-st,.gs-cf,.gs-tw,.gs-pu,.gs-sp{animation:none}.gs-st{opacity:0}}
</style><defs>
<radialGradient id="gsg-bg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#b9dcf8" stop-opacity=".55"/></radialGradient>
<linearGradient id="gsg-robe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#52397a"/><stop offset="1" stop-color="#2a1d46"/></linearGradient>
<linearGradient id="gsg-stole" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd966"/><stop offset="1" stop-color="#e99a14"/></linearGradient>
<linearGradient id="gsg-skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffdcbd"/><stop offset="1" stop-color="#f2b68c"/></linearGradient>
<linearGradient id="gsg-lid" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b9cf8"/><stop offset="1" stop-color="#1d4ed8"/></linearGradient>
<linearGradient id="gsg-pot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8591"/><stop offset="1" stop-color="#d9485a"/></linearGradient>
<linearGradient id="gsg-leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5cc3b0"/><stop offset="1" stop-color="#2a7a73"/></linearGradient>
<linearGradient id="gsg-mug" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a478ee"/><stop offset="1" stop-color="#6b3fc4"/></linearGradient>
<linearGradient id="gsg-desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#cfe6fb"/></linearGradient>
</defs>
<circle cx="135" cy="115" r="92" fill="url(#gsg-bg)"/>
<g class="gs-sp"><circle cx="135" cy="115" r="106" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.6" stroke-dasharray="2 9" stroke-linecap="round"/></g>
<g transform="translate(52 70) scale(1)"><path class="gs-tw" style="animation-delay:0s" d="M0 -7 Q0 0 7 0 Q0 0 0 7 Q0 0 -7 0 Q0 0 0 -7Z" fill="#fff"/></g><g transform="translate(222 70) scale(1.2)"><path class="gs-tw" style="animation-delay:-1.1s" d="M0 -7 Q0 0 7 0 Q0 0 0 7 Q0 0 -7 0 Q0 0 0 -7Z" fill="#fff"/></g><g transform="translate(70 176) scale(0.8)"><path class="gs-tw" style="animation-delay:-0.6s" d="M0 -7 Q0 0 7 0 Q0 0 0 7 Q0 0 -7 0 Q0 0 0 -7Z" fill="#fff"/></g><g transform="translate(214 132) scale(0.9)"><path class="gs-tw" style="animation-delay:-1.7s" d="M0 -7 Q0 0 7 0 Q0 0 0 7 Q0 0 -7 0 Q0 0 0 -7Z" fill="#fff"/></g>
<rect x="8" y="200" width="244" height="11" rx="5.5" fill="url(#gsg-desk)"/>
<ellipse cx="140" cy="213" rx="96" ry="5" fill="#1d4ed8" opacity=".13"/>
<g class="gs-pl"><path d="M53 172 C29 160 22 128 34 112 C53 124 59 150 53 172Z" fill="url(#gsg-leaf)"/><path d="M53 172 C42 150 38 130 34 114" stroke="#1f5e59" stroke-opacity=".45" stroke-width="1.4" fill="none"/>
<path d="M55 172 C59 146 73 124 89 120 C93 144 77 164 55 172Z" fill="url(#gsg-leaf)"/><path d="M55 172 C62 150 74 132 87 122" stroke="#1f5e59" stroke-opacity=".45" stroke-width="1.4" fill="none"/>
<path d="M53 172 C46 148 50 132 58 120 C67 138 63 158 53 172Z" fill="#79d3bf"/></g>
<path d="M36 173 H70 L66 200 Q65 203 62 203 H44 Q41 203 40 200Z" fill="url(#gsg-pot)"/><rect x="31" y="167" width="44" height="9" rx="4.5" fill="#ff93a0"/>
<g class="gs-girl">
<path d="M96 92 C88 70 100 46 140 46 C180 46 192 70 184 92 C190 118 188 138 178 152 L102 152 C92 138 90 118 96 92Z" fill="#3b2230"/>
<path d="M82 205 L82 168 C82 146 100 136 124 133 L156 133 C180 136 198 146 198 168 L198 205Z" fill="url(#gsg-robe)"/>
<rect x="130" y="108" width="20" height="28" rx="8" fill="url(#gsg-skin)"/><path d="M130 120 Q140 130 150 120 V112 H130Z" fill="#e8a982" opacity=".55"/>
<path d="M104 142 L122 131 L143 160 L128 165Z" fill="url(#gsg-stole)"/><path d="M176 142 L158 131 L137 160 L152 165Z" fill="url(#gsg-stole)"/>
<path d="M124 129 L140 151 L156 129 L148 125 L140 135 L132 125Z" fill="#fff"/>
<circle cx="113" cy="96" r="5" fill="#f6c19b"/><circle cx="167" cy="96" r="5" fill="#f6c19b"/><circle cx="113" cy="104" r="2.2" fill="#ffd35a"/><circle cx="167" cy="104" r="2.2" fill="#ffd35a"/>
<ellipse cx="140" cy="92" rx="27" ry="30" fill="url(#gsg-skin)"/>
<path d="M112 90 C108 64 126 54 142 54 C162 54 174 68 168 90 C160 80 152 74 144 72 C134 80 122 84 112 90Z" fill="#4d2c3b"/>
<path d="M122 86 Q129 82 135 86 M145 86 Q151 82 158 86" stroke="#4d2c3b" stroke-width="2" fill="none" stroke-linecap="round"/>
<ellipse class="gs-eye" cx="129" cy="96" rx="3.1" ry="3.8" fill="#2b1b2e"/><ellipse class="gs-eye" cx="151" cy="96" rx="3.1" ry="3.8" fill="#2b1b2e"/>
<circle cx="130" cy="94.6" r="1.1" fill="#fff"/><circle cx="152" cy="94.6" r="1.1" fill="#fff"/>
<ellipse cx="121" cy="105" rx="5.5" ry="3.2" fill="#ff8fa0" opacity=".6"/><ellipse cx="159" cy="105" rx="5.5" ry="3.2" fill="#ff8fa0" opacity=".6"/>
<path d="M133 106 Q140 113 147 106" stroke="#c0485a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
<g class="gs-cap"><path d="M118 62 L118 75 C128 83 152 83 162 75 L162 62Z" fill="#352c5a"/><path d="M92 58 L140 36 L188 58 L140 80Z" fill="#2b2350"/><path d="M92 58 L140 36 L140 80Z" fill="#3b3070"/><circle cx="140" cy="57" r="3.2" fill="#ffd35a"/><path d="M140 57 L182 60" stroke="#ffd35a" stroke-width="2" stroke-linecap="round"/>
<g class="gs-tas"><path d="M182 60 V88" stroke="#ffd35a" stroke-width="2"/><path d="M178 86 h8 l2.5 14 h-13z" fill="#f0b429"/></g></g>
</g>
<ellipse cx="106" cy="152" rx="8" ry="5.5" fill="#f6c19b"/><ellipse cx="174" cy="152" rx="8" ry="5.5" fill="#f6c19b"/>
<path d="M92 157 Q92 150 99 150 L181 150 Q188 150 188 157 L192 200 L88 200Z" fill="url(#gsg-lid)"/>
<path d="M99 154 H181" stroke="#b5d5fd" stroke-width="1.6" stroke-linecap="round" opacity=".75"/>
<circle class="gs-pu" cx="140" cy="177" r="12" fill="#fff" opacity=".95"/>
<path d="M131 175 L140 170 L149 175 L140 180Z" fill="#1d4ed8"/><path d="M135 178 v4.5 c3 2 7 2 10 0 v-4.5" fill="#1d4ed8" opacity=".85"/>
<path d="M84 200 H196 L200 208 Q200 211 196 211 H84 Q80 211 80 208Z" fill="#9cc4ee"/><path d="M84 200 H196 L197.5 203 H82.5Z" fill="#cfe5fb"/>
<rect x="206" y="172" width="27" height="28" rx="6.5" fill="url(#gsg-mug)"/><path d="M233 180 h3 a8 8 0 0 1 0 16 h-3" stroke="#6b3fc4" stroke-width="4" fill="none"/><rect x="210" y="176" width="4" height="19" rx="2" fill="#fff" opacity=".28"/>
<path class="gs-st" d="M214 166 q-4 -7 0 -13 q4 -6 0 -12" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/><path class="gs-st" style="animation-delay:1.3s" d="M224 166 q-4 -7 0 -13 q4 -6 0 -12" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>
<g class="gs-fl"><rect x="22" y="39" width="46" height="29" rx="10" fill="#1d4ed8" opacity=".14"/><rect x="22" y="35" width="46" height="29" rx="10" fill="#fff"/><text x="45" y="55" text-anchor="middle" font-family="Plus Jakarta Sans,Inter,Arial,sans-serif" font-weight="800" font-size="16" fill="#16a34a">A+</text></g>
<g transform="translate(222 54)"><g class="gs-fl" style="animation-delay:-1.4s"><circle r="15" fill="#fff"/><polygon points="0,-9 2.1,-2.9 8.6,-2.8 3.4,1.1 5.3,7.3 0,3.6 -5.3,7.3 -3.4,1.1 -8.6,-2.8 -2.1,-2.9" fill="#ffc83d"/></g></g>
<g transform="translate(92 30) rotate(30)"><g class="gs-cf" style="animation-delay:-0.2s"><rect x="-3.5" y="-1.8" width="7" height="3.6" rx="1" fill="#ff7a85"/></g></g><g transform="translate(188 36) rotate(-30)"><g class="gs-cf" style="animation-delay:-1.4s"><rect x="-3.5" y="-1.8" width="7" height="3.6" rx="1" fill="#ffd35a"/></g></g><g transform="translate(62 96) rotate(0)"><g class="gs-cf" style="animation-delay:-2.2s"><circle r="2.4" fill="#7a8cf0"/></g></g><g transform="translate(226 104) rotate(60)"><g class="gs-cf" style="animation-delay:-0.8s"><rect x="-3.5" y="-1.8" width="7" height="3.6" rx="1" fill="#4fd1a5"/></g></g><g transform="translate(204 16) rotate(0)"><g class="gs-cf" style="animation-delay:-2.8s"><circle r="2.4" fill="#ffffff"/></g></g><g transform="translate(120 20) rotate(10)"><g class="gs-cf" style="animation-delay:-1.9s"><path d="M0 -3.4 L3.4 2.6 L-3.4 2.6Z" fill="#ffd35a"/></g></g><g transform="translate(238 146) rotate(0)"><g class="gs-cf" style="animation-delay:-0.5s"><circle r="2.4" fill="#ff7a85"/></g></g><g transform="translate(152 14) rotate(-20)"><g class="gs-cf" style="animation-delay:-3.1s"><rect x="-3.5" y="-1.8" width="7" height="3.6" rx="1" fill="#7a8cf0"/></g></g>
</svg></div></div>
${typeof HUBS_SEC=='function'?HUBS_SEC():''}
<footer class="ftx"><div class="ftw">
<div class="fgr">
<div class="fcol fbr rv"><img src="${LOGOW}" width="309" height="120" alt="ESMOS"><p>The complete school management platform for fees, attendance, exams, payroll and WhatsApp reminders, with separate logins for admin, teachers, parents and students.</p>
<div class="fso"><a class="fwa" target="_blank" rel="noopener" href="${wm}" aria-label="WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg></a><a href="mailto:Info.esmos@gmail.com" aria-label="Email"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg></a><a href="tel:+923372489252" aria-label="Call"><svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8.1 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg></a></div></div>
<div class="fcol rv" style="--d:.1s"><h3>Quick links</h3><a href="#" onclick="return GO('')">Home</a><a href="#features" onclick="return GO('features')">Features</a><a href="#how" onclick="return GO('how')">How it works</a><a href="#contact" onclick="return GO('contact')">Contact</a><a href="#signin" onclick="return GO('signin')">Login</a><a href="#" data-p="demo">Live demo</a></div>
<div class="fcol rv fmod" style="--d:.2s"><h3>Modules</h3><div>${FT.map((x,i)=>`<a href="#app-${i}" onclick="return GO('app-${i}')">${SL[i]}</a>`).join('')}</div></div>
<div class="fcol rv" style="--d:.3s"><h3>Get in touch</h3><a target="_blank" rel="noopener" href="${wm}">WhatsApp +92 337 2489252</a><a href="mailto:Info.esmos@gmail.com">Info.esmos@gmail.com</a><a href="#owner-login" onclick="return GO('owner-login')">ESMOS Admin login</a><a href="#find" onclick="return GO('find')">School login</a></div>
</div>
<div class="fbt"><span>&copy; ${new Date().getFullYear()} ESMOS &middot; School Management Platform &middot; a product of <b>Graphic Dynamix.co</b></span><a class="ftop" href="#" onclick="window.scrollTo({top:0,behavior:'smooth'});return false">Back to top &uarr;</a></div>
</div></footer>`;
REV(p);const e=h&&document.getElementById('p-'+h);if(e)e.scrollIntoView();else window.scrollTo(0,0)}
/* scroll reveal */
function REV(p){const els=[].slice.call(p.querySelectorAll('.rv,.rv-g>*'));els.forEach((e,i)=>{if(e.parentNode.classList.contains('rv-g'))e.style.setProperty('--d',(i%9)*.06+'s');e.classList.add('rv')});
if(!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('in'));return}
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.15});els.forEach(e=>io.observe(e))}
/* back button on every opened page */
(function(){const _P=PLAT;PLAT=function(ho){const r=_P.apply(this,arguments);try{const p=document.getElementById('pl'),h=typeof ho=='string'?ho:location.hash.slice(1);
if(p&&!p.hidden&&(h=='find'||h=='owner-login'||h=='owner'||h=='blocked')&&!p.querySelector('.bkb')){const b=document.createElement('a');b.className='bkb';b.href='#';b.innerHTML='&#8249; Back';b.onclick=function(){return GO(h=='find'?'signin':'')};const nb=p.querySelector('.pn');if(nb)nb.after(b);else p.insertBefore(b,p.firstChild)}}catch(e){}return r}})();
const LUS=t=>{try{const d=JSON.parse(localStorage.getItem('dyn_s_'+t.code));return{stu:d.students.length,staff:d.staff.length}}catch(e){return{stu:0,staff:0}}},
WNUM=p=>{let n=String(p||'').replace(/\D/g,'');if(n.startsWith('0'))n='92'+n.slice(1);return n},
REM=t=>'https://wa.me/'+WNUM(t.phone)+'?text='+encodeURIComponent('Assalam o Alaikum, this is ESMOS. The monthly fee of '+money(t.fee)+' for '+t.name+' is due on '+(t.paidUntil||'-')+'. Please pay to keep your school portal active. Thank you.'),
SUM=a=>a.reduce((s,x)=>s+(+x.amt||0),0);
let PPD=false;
function REVD(){const P=PLT.pays||[],live=PLT.tenants.filter(t=>!t.demo),mo=TD().slice(0,7),ms=[];for(let i=5;i>=0;i--){const d=new Date();d.setHours(12);d.setDate(1);d.setMonth(d.getMonth()-i);ms.push(d.toISOString().slice(0,7))}
return{P,live,ms,vals:ms.map(m=>SUM(P.filter(x=>String(x.on).startsWith(m)))),month:SUM(P.filter(x=>String(x.on).startsWith(mo))),total:SUM(P),mrr:live.filter(t=>ACC(EFF(t))).reduce((s,t)=>s+(+t.fee||0),0),out:live.filter(t=>['Overdue','Expired'].includes(EFF(t))).reduce((s,t)=>s+(+t.fee||0),0)}}
const PDET=()=>{const p=(PLT&&PLT.pay)||{},r=[['Bank',p.bank],['Account title',p.title],['Account / IBAN',p.acc],['JazzCash / Easypaisa',p.jazz],['Note',p.note]].filter(x=>x[1]);return r.length?`<div style="text-align:left;margin:12px 0;padding:12px;border:1px dashed var(--r);border-radius:12px"><b>How to pay</b>${r.map(x=>`<div class="cb"><span class="mu">${x[0]}</span><b style="margin-left:auto">${esc(x[1])}</b></div>`).join('')}</div>`:''},
IMG=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.7))};im.onerror=()=>no(new Error('Please choose an image file.'));im.src=r.result};r.onerror=no;r.readAsDataURL(f)});
async function SENDP(code,name,f,ref,amt,x){PLR();if(!f)throw new Error('Choose a screenshot first.');const img=await IMG(f),id=Date.now();PLT.proofs.unshift({id,code,school:name,amt:+amt||0,method:(x&&x.method)||'',months:Math.max(1,+(x&&x.months)||1),ref:ref||'',img,on:new Date().toLocaleString(),st:'Pending'});PSV();try{if(!JSON.parse(localStorage.getItem(PKEY)).proofs.some(x=>x.id==id))throw 0}catch(e){PLT.proofs.shift();throw new Error('Storage is full. Try a smaller screenshot.')}}
function PAYPOP(){if(!DT||SES().role!='admin')return;PLR();const i=LOC?TNT():(CST?{name:CST.name,fee:CST.fee,paidUntil:CST.paid_until,notice:CST.notice,demo:CST.demo}:null);if(!i||i.demo)return;const d=DL(i.paidUntil),ns=i.notice,late=d!=null&&d<0,own=!!OWQ();if(!(ns||(d!=null&&d<=5))){const e=document.getElementById('pp');e&&!own&&e.remove();return}if(document.getElementById('pp')||(own&&PPD))return;PPD=true;
const msg=late?'Your monthly payment of '+money(i.fee)+' is overdue by '+(-d)+' day'+(d==-1?'':'s')+'. Your portal will be suspended in '+Math.max(0,GRACE+d)+' day(s) if payment is not received.':(d!=null&&d<=5?'Your monthly payment of '+money(i.fee)+' is due '+(d==0?'today':'in '+d+' day'+(d==1?'':'s'))+' ('+i.paidUntil+').':''),pend=!CLOUD&&(PLT.proofs||[]).some(x=>x.code==i.code&&x.st=='Pending');
const o=document.createElement('div');o.id='pp';o.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.7);display:grid;place-items:center;padding:20px';
if(!document.getElementById('ppcss')){const st=document.createElement('style');st.id='ppcss';st.textContent=`#pp{background:rgba(15,29,58,.55)!important;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);animation:ppf .2s ease}@keyframes ppf{from{opacity:0}to{opacity:1}}@keyframes ppu{from{opacity:0;transform:translateY(14px) scale(.98)}to{opacity:1;transform:none}}.ppc{width:100%;max-width:400px;max-height:92vh;overflow:auto;background:#fff;border-radius:26px;padding:26px 20px 18px;text-align:center;box-shadow:0 24px 60px rgba(8,20,55,.35);animation:ppu .28s cubic-bezier(.2,.8,.2,1)}.ppc-ic{width:68px;height:68px;border-radius:22px;margin:0 auto 14px;display:grid;place-items:center;background:linear-gradient(145deg,#fff4d6,#ffe3a3);color:#d97706;box-shadow:0 8px 20px rgba(217,119,6,.22)}.ppc.late .ppc-ic{background:linear-gradient(145deg,#ffe4ea,#ffc2cf);color:#e11d48;box-shadow:0 8px 20px rgba(225,29,72,.22)}.ppc-ic svg{width:32px;height:32px}.ppc h2{font:800 22px/1.2 'Plus Jakarta Sans',Inter,sans-serif;margin:0 0 10px;color:#0f1d3a}.ppc.late h2{color:#e11d48}.ppc-m{background:#f4f8ff;border:1px solid #dbe5f7;border-radius:16px;padding:13px 14px;margin:0 0 12px;font-size:14.5px;line-height:1.55;color:#33415f}.ppc.late .ppc-m{background:#fff5f7;border-color:#ffd0da}.ppc-m p{margin:0}.ppc-m p+p{margin-top:8px}.ppc-t{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 12px}.ppc-t div{background:#fff;border:1px solid #dbe5f7;border-radius:14px;padding:9px 8px}.ppc-t small{display:block;font-size:11px;color:#5a6b8c;text-transform:uppercase;letter-spacing:.04em;margin-bottom:2px}.ppc-t b{font-size:15px;color:#0f1d3a}.ppc-pay{text-align:left;background:#fff;border:1px dashed #b9c9ea;border-radius:16px;padding:12px 14px;margin:0 0 12px}.ppc-pay>b{display:block;margin-bottom:6px;font-size:14px}.ppc-pay div{display:flex;gap:10px;justify-content:space-between;font-size:13.5px;padding:5px 0;border-top:1px solid #eef2fb}.ppc-pay div:first-of-type{border-top:0}.ppc-pay span{color:#5a6b8c}.ppc-pay div b{text-align:right;word-break:break-all}.ppc-up{text-align:left;margin:0 0 12px}.ppc-up>b{display:block;margin-bottom:6px}.ppc-b{display:flex;flex-direction:column;gap:8px;margin-top:4px}.ppc-wa,.ppc-x{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;box-sizing:border-box;padding:13px 16px;border-radius:14px;font:700 15px Inter,system-ui,sans-serif;text-decoration:none;cursor:pointer;border:0}.ppc-wa{background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;box-shadow:0 8px 18px rgba(22,163,74,.3)}.ppc-x{background:#fff;color:#1d4ed8;border:1.5px solid #cdd9f3}.ppc-wa svg{width:20px;height:20px}.ppc-bk{display:inline-block;margin-top:12px;font-size:13px;color:#5a6b8c}`;document.head.appendChild(st)}
const PT=late?'Payment overdue':(ns&&!msg?'Notice from ESMOS':'Payment reminder'),PIC=late?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/></svg>',WAI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 20.5l1.6-5.4A8.4 8.4 0 1 1 21 11.5z"/></svg>',
PPD2=(()=>{const p=(PLT&&PLT.pay)||{},r=[['Bank',p.bank],['Account title',p.title],['Account / IBAN',p.acc],['JazzCash / Easypaisa',p.jazz],['Note',p.note]].filter(x=>x[1]);return r.length?`<div class="ppc-pay"><b>How to pay</b>${r.map(x=>`<div><span>${x[0]}</span><b>${esc(x[1])}</b></div>`).join('')}</div>`:''})();
o.innerHTML=`<div class="ppc${late?' late':''}"><div class="ppc-ic">${PIC}</div><h2>${PT}</h2><div class="ppc-m">${msg?`<p>${esc(msg)}</p>`:''}${ns?`<p>${esc(ns)}</p>`:''}${late?'<p><b>This message stays until your payment is confirmed. After the grace days the whole school portal is suspended.</b></p>':''}</div>${(+i.fee||i.paidUntil)?`<div class="ppc-t"><div><small>Monthly fee</small><b>${+i.fee?money(i.fee):'-'}</b></div><div><small>${late?'Due since':'Due date'}</small><b>${esc(i.paidUntil||'-')}</b></div></div>`:''}${PPD2}${CLOUD||own?'':(pend?`<p class="mu"><b>Your payment screenshot was sent. Waiting for ESMOS to confirm.</b></p><p><a class="ppc-wa" target="_blank" href="https://wa.me/${WAN}?text=${encodeURIComponent('Hello ESMOS, I have paid for '+i.name+' ('+money(i.fee)+'). Sending my payment screenshot.')}">Also send screenshot on WhatsApp</a></p>`:'<div class="ppc-up"><b>Already paid? Send your payment details</b><span class="mu">How did you pay?</span><select id="ppm" style="width:100%;margin:4px 0"><option>Bank transfer</option><option>JazzCash</option><option>Easypaisa</option><option>Cash</option><option>Other</option></select><span class="mu">Amount paid (Rs)</span><input id="ppa" type="number" value="'+(i.fee||'')+'" style="width:100%;margin:4px 0"><span class="mu">Months paid</span><input id="ppn" type="number" min="1" value="1" style="width:100%;margin:4px 0"><span class="mu">Payment screenshot</span><input type="file" id="ppf" accept="image/*" style="width:100%;margin:6px 0"><input id="ppr" placeholder="Transaction ID (optional)" style="width:100%;margin:6px 0"><div class="er" id="pper"></div><button class="ppc-wa" id="ppu">Send payment screenshot</button></div>')}<div class="ppc-b"><a class="ppc-wa" target="_blank" href="https://wa.me/${WAN}?text=${encodeURIComponent('Hello ESMOS, regarding the payment for '+i.name)}">${WAI}WhatsApp ESMOS</a>${own?'<button class="ppc-x" id="ppx">Close (owner preview)</button>':late?'<button class="ppc-x" id="ppq">Refresh status</button>':'<button class="ppc-x" id="ppx">Remind me later</button>'}</div><a href="#" id="ppb" class="ppc-bk">Back to ESMOS website</a></div>`;
document.body.appendChild(o);const q=x=>o.querySelector(x);q('#ppx')&&(q('#ppx').onclick=()=>o.remove());q('#ppq')&&(q('#ppq').onclick=()=>location.reload());q('#ppb')&&(q('#ppb').onclick=e=>{e.preventDefault();H.exit()});
q('#ppu')&&(q('#ppu').onclick=async()=>{const e=q('#pper');try{e.textContent='Sending...';await SENDP(i.code,i.name,q('#ppf').files[0],q('#ppr').value,q('#ppa').value||i.fee,{method:q('#ppm').value,months:q('#ppn').value});o.remove();PPD=false;PAYPOP();toast('Screenshot sent to ESMOS')}catch(x){e.textContent=x.message||'Could not send.'}})}
setInterval(()=>{try{PAYPOP()}catch(e){}},5000);
setInterval(()=>{try{if(!CLOUD||LOC||!DT||document.hidden||SES().role!='admin'||OWQ())return;rpc('school_status',{p_code:DT}).then(st=>{if(st&&st.name){CST=st;PAYPOP()}}).catch(()=>{})}catch(e){}},30000);
let PNQ=0;addEventListener('storage',e=>{if(e.key!='dynove_platform')return;try{PLR();const n=(PLT.proofs||[]).filter(x=>x.st=='Pending').length;if(location.hash=='#owner'&&n>PNQ)toast('New payment screenshot received');PNQ=n;const m=$('#md');if(!m||m.hidden)draw()}catch(x){}});
const OADVK='esmos_owner_adv',OADV=()=>{try{return JSON.parse(localStorage.getItem(OADVK))||{}}catch(e){return{}}},OADVS=o=>{try{localStorage.setItem(OADVK,JSON.stringify(o))}catch(e){}};
const OSTRONG=n=>OADV().strong&&!(String(n).length>=8&&/[A-Za-z]/.test(n)&&/\d/.test(n))?'Use at least 8 characters with letters and numbers (strong password is turned on in Advanced options).':'';
const OPWSET=()=>{const o=OADV();o.pwAt=new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});OADVS(o)};
let OIT;function OIDLE(){clearTimeout(OIT);const m=+OADV().idle||0;if(!m||!OWQ())return;OIT=setTimeout(()=>{if(!OWQ())return;const f=(CLOUD&&CPH.out)||PH.out;f();toast('Signed out after '+m+' minutes of inactivity')},m*60000)}
['click','keydown','touchstart','scroll'].forEach(ev=>document.addEventListener(ev,OIDLE,{passive:true}));
document.addEventListener('change',e=>{const x=e.target,k=x.dataset&&x.dataset.oadv;if(!k)return;const o=OADV();if(k=='strong'){o.strong=x.checked?1:0;toast(x.checked?'Strong passwords required':'Strong password rule off')}else if(k=='idle'){o.idle=+x.value||0;toast(o.idle?'Auto sign-out: '+o.idle+' minutes':'Auto sign-out is off')}OADVS(o);OIDLE()});
function OSETC(){const a=OADV(),op=(v,l)=>`<option value=\"${v}\"${(+a.idle||0)==v?' selected':''}>${l}</option>`;
return `<div class=\"card\"><h3>My account</h3><div class=\"cb\"><span>Username</span><b style=\"margin-left:auto\">${esc(PLT.owner.u)}</b></div><div class=\"cb\"><span>Password</span><b style=\"margin-left:auto;letter-spacing:2px\">\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022</b></div>${a.pwAt?`<div class=\"cb\"><span>Last changed</span><b style=\"margin-left:auto\">${esc(a.pwAt)}</b></div>`:''}<div class=\"tb\" style=\"margin-top:12px\"><button class=\"bt\" data-p=\"acct\" style=\"margin-left:0\">${ic('lock')}Change password</button></div>
<details class=\"oadv\"><summary><span>${ic('set')}Advanced options</span></summary><div class=\"oadv-b\"><label class=\"sw\"><input type=\"checkbox\" data-oadv=\"strong\" ${a.strong?'checked':''}><span></span>Require a strong password (8+ characters, letters and numbers)</label><label class=\"oadv-l\">Auto sign-out when idle<select data-oadv=\"idle\">${op(0,'Off')}${op(5,'After 5 minutes')}${op(15,'After 15 minutes')}${op(30,'After 30 minutes')}${op(60,'After 1 hour')}</select></label><p class=\"mu\" style=\"margin:0 0 12px\">These options are saved on this device. In the password window you can also show the passwords and generate a strong one.</p><button class=\"bt gh\" data-p=\"out\" style=\"margin-left:0\">Sign out of this device</button></div></details></div>`}
function OWNR(p){if(CLOUD&&!PLT.loaded){p.innerHTML=PTOP()+'<div class="ps mu" style="text-align:center">Loading...</div>';if(!PLT.loading){PLT.loading=1;OLOAD().finally(()=>{PLT.loading=0})}return}
const T=PLT.tenants,L=PLT.leads,R=REVD(),live=R.live,tab=(k,l)=>`<button class="bt ${OTAB==k?'':'o'}" data-p="tab" data-k="${k}">${l}</button>`,b=(t,a,l)=>`<button class="bt sm" data-p="${a}" data-c="${t.code}">${l}</button>`,rm=t=>t.phone&&!t.demo?`<a class="bt sm" target="_blank" href="${REM(t)}">Remind</a>`:'';let body='';
if(OTAB=='schools')body=`<div class="card scw"><div class="tb"><h3>Schools <span class="ct">${T.length}</span></h3><div class="oact"><button class="bt" data-p="add">+ Add school</button> <button class="bt o" data-p="mkdemo">+ Create demo</button> <button class="bt o" data-p="rmdemos">Remove all demos</button> <button class="bt o" data-p="noticeall">Notice to all</button> <button class="bt o" data-p="clearall">Clear notices</button></div></div><div class="tw"><table><thead><tr><th>School</th><th>Contact</th><th>Fee</th><th>Paid until</th><th>Students / Staff</th><th>Status</th><th></th></tr></thead><tbody>${T.map(t=>{const e=EFF(t),u=t.stu!=null?t:LUS(t),d=DL(t.paidUntil);return`<tr><td><b>${esc(t.name)}</b>${t.demo?' '+badge('Demo'):''}<div class="mu">${esc(t.code)} - ${esc(t.city)}</div></td><td>${esc(t.person)}<div class="mu">${esc(t.phone)}</div><div class="mu">${esc(t.au||'')}</div></td><td>${t.fee?money(t.fee)+'/mo':'-'}</td><td>${+String(t.paidUntil||'').slice(0,4)>2100?'<span style="color:#be123c">Wrong date</span><div class="mu">Edit and fix the date</div>':esc(t.paidUntil||'No limit')+(d!=null&&!t.demo?`<div class="mu">${d>=0?d+' days left':(-d)+' days overdue'}</div>`:'')}</td><td>${u.stu} / ${u.staff}${t.upd?`<div class="mu">Active ${new Date(t.upd).toLocaleDateString()}</div>`:''}</td><td>${badge(e)}</td><td class="ac">${b(t,'tog',t.status=='Active'?'Deactivate':'Activate')} ${b(t,'pay','Payment')} ${t.demo?'':b(t,'notice','Notice')} ${rm(t)} ${b(t,'open','Open')} ${b(t,'link','Link')} ${b(t,'edit','Edit')}${b(t,'look','Look')} ${b(t,'del',t.demo?'Remove':'Delete')}</td></tr>`}).join('')}</tbody></table></div><div class="sl">${T.map(t=>{const e=EFF(t),u=t.stu!=null?t:LUS(t),d=DL(t.paidUntil),ct=[t.person,t.phone].filter(Boolean).map(esc).join(' - ');return`<div class="sc"><div class="sh"><span class="av">${esc((t.name||'S').trim().charAt(0).toUpperCase())}</span><div class="si"><b>${esc(t.name)}${t.demo?' '+badge('Demo'):''}</b><div class="mu">${esc(t.code)} - ${esc(t.city)}</div></div>${badge(e)}</div><div class="sg"><div><span>Fee</span><b>${t.fee?money(t.fee):'-'}</b>${t.fee?'<small>per month</small>':''}</div><div><span>Paid until</span>${+String(t.paidUntil||'').slice(0,4)>2100?'<b style="color:#be123c">Wrong date</b><small>Edit and fix the date</small>':'<b>'+esc(t.paidUntil||'No limit')+'</b>'+(d!=null&&!t.demo?`<small>${d>=0?d+' days left':(-d)+' days overdue'}</small>`:'')}</div><div><span>Students / staff</span><b>${u.stu} / ${u.staff}</b></div></div>${ct?`<div class="sk">${ct}</div>`:''}<div class="sa1"><button class="bt" data-p="pay" data-c="${t.code}">Payment</button><button class="bt o" data-p="open" data-c="${t.code}" style="color:var(--b)">Open</button></div><div class="sa2">${b(t,'tog',t.status=='Active'?'Deactivate':'Activate')}${t.demo?'':b(t,'notice','Notice')}${rm(t)}${b(t,'link','Link')}${b(t,'edit','Edit')}${b(t,'look','Look')}<button class="bt sm dg" data-p="del" data-c="${t.code}">${t.demo?'Remove':'Delete'}</button></div></div>`}).join('')}</div></div>`;
else if(OTAB=='rev'){const mx=Math.max(1,...R.vals),due=live.filter(t=>['Due soon','Overdue','Expired'].includes(EFF(t)));body=`<div class="two"><div class="card"><h3>Revenue, last 6 months</h3>${revFlow(R.ms,R.vals)}</div><div class="card"><h3>Payments due</h3>${due.map(t=>`<div class="cb" style="flex-wrap:wrap;gap:8px"><span><b>${esc(t.name)}</b><div class="mu">${money(t.fee)} - due ${esc(t.paidUntil)}</div></span><span style="margin-left:auto">${badge(EFF(t))} ${rm(t)} ${b(t,'notice','Notice')} ${b(t,'pay','Payment')}</span></div>`).join('')||'<p class="em">All schools are paid up.</p>'}</div><div class="card"><h3>Top schools by revenue</h3>${Object.entries(R.P.reduce((o,x)=>(o[x.school]=(o[x.school]||0)+(+x.amt||0),o),{})).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([n,v])=>`<div class="cb"><span>${esc(n)}</span><b style="margin-left:auto">${money(v)}</b></div>`).join('')||'<p class="em">No payments yet.</p>'}</div></div>`}
else if(OTAB=='pays')body=`<div class="card"><div class="tb"><h3>Payments received</h3><button class="bt o" data-p="csv">Export CSV</button></div><div class="tw cv"><table><thead><tr><th>Date</th><th>School</th><th>Amount</th><th>Months</th><th>Method</th><th></th></tr></thead><tbody>${R.P.map(x=>`<tr><td data-l="Date">${esc(x.on)}</td><td class="ttl">${esc(x.school)}</td><td data-l="Amount">${money(x.amt)}</td><td data-l="Months">${x.months}</td><td data-l="Method">${esc(x.method)}</td><td><button class="bt sm" data-p="receipt" data-i="${x.id}">Receipt</button></td></tr>`).join('')||'<tr><td colspan="6" class="em">No payments yet.</td></tr>'}</tbody></table></div></div>`;
else if(OTAB=='proofs')body=`<div class="card"><h3>Payment screenshots</h3><p class="mu">Screenshots appear here automatically when the school sends them from this same browser. Schools on other devices need the Supabase version, or they can send the screenshot on WhatsApp.</p><div class="tw cv"><table><thead><tr><th>Date</th><th>School</th><th>Method</th><th>Amount / months</th><th>Txn ID</th><th>Screenshot</th><th>Status</th><th></th></tr></thead><tbody>${(PLT.proofs||[]).map(x=>`<tr><td data-l="Date">${esc(x.on)}</td><td class="ttl">${esc(x.school)}</td><td data-l="Method">${esc(x.method||'-')}</td><td data-l="Amount">${x.amt?money(x.amt):'-'}${x.months?' / '+x.months+' mo':''}</td><td data-l="Txn ID">${esc(x.ref||'-')}</td><td><img src="${x.img}" alt="proof" style="height:46px;border-radius:6px;cursor:pointer" data-p="pview" data-i="${x.id}"></td><td data-l="Status">${esc(x.st)}</td><td class="ac">${x.st=='Pending'?`<button class="bt sm" data-p="papp" data-c="${x.code}" data-i="${x.id}">Approve</button> <button class="bt sm" data-p="prej" data-c="${x.code}" data-i="${x.id}">Reject</button>`:''}</td></tr>`).join('')||'<tr><td colspan="8" class="em">No screenshots yet.</td></tr>'}</tbody></table></div></div>`;
else if(OTAB=='leads')body=`<div class="card"><h3>Website requests</h3>${L.map(l=>`<div class="cb" style="flex-wrap:wrap;gap:8px"><span><b>${esc(l.s)}</b> - ${esc(l.n)}<div class="mu">${esc(l.p)} - ${esc(l.t)} ${esc(l.m)}</div></span><span style="margin-left:auto"><a class="bt sm" target="_blank" href="https://wa.me/${WNUM(l.p)}">WhatsApp</a> <button class="bt sm" data-p="ldemo" data-i="${l.id}">Create demo</button> <button class="bt sm" data-p="ldel" data-i="${l.id}">Delete</button></span></div>`).join('')||'<p class="em">No requests yet.</p>'}</div>`;
else body=`${OSETC()}${CLOUD?'':'<div class="card" style="margin-top:14px"><h3>Payment details (shown to schools)</h3>'+PDET()+'<p class="mu">Auto-suspend after '+GRACE+' grace day(s) past the paid-until date.</p><div class="obt"><button class="bt" data-p="paydet">Edit payment details and grace days</button></div></div><div class="card" style="margin-top:14px"><h3>Backup</h3><p class="mu">All schools, students, fees and payments are saved in this browser and are never deleted by payment status or suspension. Download a backup regularly.</p><div class="obt"><button class="bt" data-p="bkall">Download backup</button><button class="bt o" data-p="rstall">Restore from backup file</button></div></div>'}`;
const late=live.filter(t=>['Overdue','Expired'].includes(EFF(t))).length;
p.innerHTML=`<div class="pn ob"><span class="lgo"><img src="${LOGOW}" width="309" height="120" alt="ESMOS"></span><span class="mu">Admin</span><nav><a class="bt o" href="#">Website</a><button class="bt" data-p="out">Logout</button></nav></div><div class="pw ow">${OHERO(R)}<div class="g4">${stat('stu','Monthly recurring',money(R.mrr),live.filter(t=>ACC(EFF(t))).length+' paying schools','c-b')}${stat('set','Outstanding',money(R.out),late+' overdue','c-r')}${stat('par','Schools',live.length,T.filter(t=>t.demo).length+' demos','c-b')}</div>${CLOUD||!(PLT.proofs||[]).some(x=>x.st=='Pending')?'':'<div class="card" style="margin-top:18px;border-left:4px solid var(--r)"><b>'+(PLT.proofs||[]).filter(x=>x.st=='Pending').length+' school payment(s) waiting for your confirmation</b> <button class="bt sm" data-p="tab" data-k="proofs" style="margin-left:10px">Review</button></div>'}<div class="ot" style="display:flex;gap:8px;margin:18px 0;flex-wrap:wrap">${tab('schools','Schools')}${tab('rev','Revenue')}${tab('pays','Payments')}${CLOUD?'':tab('proofs','Proofs ('+(PLT.proofs||[]).filter(x=>x.st=='Pending').length+')')}${tab('leads','Requests ('+L.length+')')}${tab('acct','Settings')}</div>${body}<nav class="bn" aria-label="Admin sections">${[['schools','cap','Schools',0],['rev','fin','Revenue',0],['pays','pay','Payments',0],...(CLOUD?[]:[['proofs','chk','Proofs',(PLT.proofs||[]).filter(x=>x.st=='Pending').length]]),['leads','send','Requests',L.length],['acct','set','Settings',0]].map(([k,i,l,n])=>`<button class="${OTAB==k?'on':''}" data-p="tab" data-k="${k}">${ic(i)}<span>${l}</span>${n?`<i class="bd">${n}</i>`:''}</button>`).join('')}</nav></div>`}

function OMARQ(){const f=d=>{const x=new Date(String(d||'')+'T12:00:00');return isNaN(x)?'':x.toLocaleDateString('en-GB',{day:'numeric',month:'short'})},
 a=PLT.tenants.map((t,i)=>({t,i})).filter(o=>!o.t.demo).sort((x,y)=>String(y.t.created||'').localeCompare(String(x.t.created||''))||y.i-x.i).map(o=>o.t);
 const tag='<span class="om-k">'+ic('cap')+'New schools</span>';
 if(!a.length)return '<div class="om">'+tag+'<div class="om-v"><span class="om-e">No new schools yet</span></div></div>';
 const one=a.map(t=>'<span class="om-i"><b>'+esc(t.name)+'</b>'+(t.city?'<em>'+esc(t.city)+'</em>':'')+(f(t.created)?'<small>Added '+f(t.created)+'</small>':'')+'</span>').join(''),
 k=a.length<=2?8:a.length<=5?4:2,g='<span class="om-g">'+one+'</span>';
 return '<div class="om">'+tag+'<div class="om-v"><div class="om-t" style="--d:'+Math.max(14,a.length*7)+'s">'+g.repeat(k)+'</div></div></div>'}
function OHERO(R){const N=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],vs=R.vals||[],ms=R.ms||[],mx=Math.max(1,...vs),m=String(money(R.month)).replace(/^Rs\s*/,''),h=new Date().getHours(),g=h<12?'Good morning':h<18?'Good afternoon':'Good evening',qa=[['add','cap','Add school'],['mkdemo','stu','New demo'],['noticeall','send','Notice all'],['tab','pay','Payments']];
return `<div class="og"><div class="og-w"><span class="og-a">E</span><div><small>${g} \u{1F44B}</small><h2>ESMOS Admin</h2><p>${new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p></div></div><div class="og-q">${qa.map(([p,i,l])=>`<button class="oq" data-p="${p}"${p=='tab'?' data-k="pays"':''}><span>${ic(i)}</span>${l}</button>`).join('')}</div></div><div class="oh"><div class="oh-l"><span class="oh-k">${ic('pay')} Revenue this month</span><div class="oh-n"><small>Rs</small>${m}<em>.00</em></div><span class="oh-b">Total ${money(R.total)} collected</span></div><div class="oh-r"><div class="oh-s">${vs.map((v,i)=>`<i style="--h:${Math.max(8,Math.round(v/mx*100))}%" title="${money(v)}"><b>${N[+String(ms[i]).slice(5)-1]||''}</b></i>`).join('')}</div></div>${OMARQ()}</div>`}
const PH={demo(){ENT('demo')},out(){try{sessionStorage.removeItem('dyn_o')}catch(e){}location.hash='';draw()},tab(t,b){OTAB=b.dataset.k;draw()},
add(){form('Add school',[['name','School name'],['city','City'],['person','Contact person'],['phone','WhatsApp number'],['fee','Monthly fee (Rs)','number'],['paidUntil','Paid until','date'],['au','Admin username'],['ap','Admin password']],{fee:0,paidUntil:AD(TD(),30),au:'admin',ap:'admin123'},v=>{const t=MKT(v,false);toast('School added. Code: '+t.code)})},
mkdemo(){const t=MKT({name:'Demo School '+(PLT.tenants.filter(x=>x.demo).length+1),city:'Demo'},true);toast('Demo created: '+t.code);draw()},
rmdemos(){form('Remove all demos?',[],{},()=>{PLT.tenants.filter(t=>t.demo&&t.code!='demo').forEach(t=>{try{localStorage.removeItem('dyn_s_'+t.code)}catch(e){}});PLT.tenants=PLT.tenants.filter(t=>!t.demo||t.code=='demo');PSV();toast('Demos removed')},'Remove')},
tog(t){t.status=t.status=='Active'?'Inactive':'Active';PSV();toast(t.name+': '+t.status);draw()},
pay(t){form('Record payment - '+t.name,[['amt','Amount received (Rs)','number'],['months','Months paid','number'],['method','Method (Cash / Bank / JazzCash)']],{amt:t.fee||0,months:1,method:'Cash'},v=>{const m=Math.max(1,+v.months||1);PLT.pays.unshift({id:Date.now(),code:t.code,school:t.name,amt:+v.amt,months:m,method:v.method,on:TD()});t.paidUntil=AD(t.paidUntil&&t.paidUntil>TD()?t.paidUntil:TD(),30*m);t.status='Active';t.notice='';PSV();toast('Payment recorded. Active until '+t.paidUntil)})},
notice(t){form('Notice popup for '+t.name,[['notice','Message the school admin will see','area']],{notice:t.notice||'Your monthly payment is due. Please pay to avoid suspension of your portal.'},v=>{t.notice=v.notice;PSV();toast('Notice sent')})},
noticeall(){form('Notice to all schools',[['notice','Message every school admin will see','area']],{notice:''},v=>{PLT.tenants.filter(t=>!t.demo).forEach(t=>{t.notice=v.notice});PSV();toast('Notice sent to all schools')})},clearall(){PLT.tenants.forEach(t=>{t.notice=''});PSV();toast('Notices cleared');draw()},receipt(t,b){const x=(PLT.pays||[]).find(p=>String(p.id)==b.dataset.i);if(!x)return;const w=window.open('','_blank');if(!w){toast('Allow pop-ups to print the receipt');return}w.document.write('<title>Receipt</title><body style="font-family:Arial;max-width:420px;margin:40px auto"><h2>ESMOS</h2><h3>Payment Receipt</h3><p>School: <b>'+esc(x.school)+'</b></p><p>Date: '+esc(x.on)+'</p><p>Amount: <b>'+money(x.amt)+'</b></p><p>Period: '+x.months+' month(s)</p><p>Method: '+esc(x.method)+'</p><p>Receipt no: '+x.id+'</p><hr><p>Thank you. Graphic Dynamix.co</p></body>');w.document.close();setTimeout(()=>w.print(),300)},csv(){const rows=[['Date','School','Amount','Months','Method']].concat((PLT.pays||[]).map(x=>[x.on,x.school,x.amt,x.months,x.method]));const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n')],{type:'text/csv'}));a.download='esmos-payments.csv';a.click()},
open(t){ENT(t.code,true)},link(t){const u=location.href.split('#')[0]+'#s-'+t.code;try{navigator.clipboard.writeText(u)}catch(e){}toast('Link copied: '+u)},
look(t){SEEDT(t,!t.demo);const k='dyn_s_'+t.code;let d=null;try{d=JSON.parse(localStorage.getItem(k))}catch(e){}if(!d||!d.set){toast('Use Open > Setup > Customize for this school');return}BRANDUI(d.set,x=>{try{localStorage.setItem(k,JSON.stringify(d))}catch(e){}toast(x=='reset'?'Default look restored for '+t.name:'Look saved for '+t.name)})}, edit(t){SEEDT(t,!t.demo);let cur={};try{cur=JSON.parse(localStorage.getItem('dyn_s_'+t.code)).auth.admin}catch(e){}form('Edit school',[['name','School name'],['city','City'],['person','Contact person'],['phone','WhatsApp number'],['fee','Monthly fee (Rs)','number'],['paidUntil','Paid until','date'],['au','School admin username'],['ap','School admin password']],{...t,au:cur.u||t.au,ap:cur.p||t.ap},v=>{Object.assign(t,v);PSV();try{const k='dyn_s_'+t.code,d=JSON.parse(localStorage.getItem(k));d.set.name=t.name;d.auth=d.auth||{};d.auth.admin={u:v.au,p:v.ap};localStorage.setItem(k,JSON.stringify(d))}catch(e){}toast('Saved. School data was not changed.')})},
del(t){form(t.demo?'Remove this demo?':'Delete '+t.name+' and all its data?',[],{},()=>{try{localStorage.removeItem('dyn_s_'+t.code)}catch(e){}PLT.tenants=PLT.tenants.filter(x=>x!=t);PSV();toast('Removed')},'Remove')},
ldemo(t,b){const l=PLT.leads.find(x=>x.id==b.dataset.i);if(!l)return;const s=MKT({name:l.s,person:l.n,phone:l.p},true);toast('Demo created: '+s.code);draw()},
ldel(t,b){PLT.leads=PLT.leads.filter(x=>x.id!=b.dataset.i);PSV();draw()},
bkall(){PLR();const o={v:1,platform:PLT,schools:{}};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('dyn_s_'))o.schools[k]=localStorage.getItem(k)}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:'application/json'}));a.download='esmos-backup-'+TD()+'.json';a.click()},
rstall(){const i=document.createElement('input');i.type='file';i.accept='.json';i.onchange=()=>{const r=new FileReader();r.onload=()=>{try{const o=JSON.parse(r.result);if(!o.platform||!o.schools)throw 0;localStorage.setItem(PKEY,JSON.stringify(o.platform));for(const k in o.schools)localStorage.setItem(k,o.schools[k]);toast('Backup restored');setTimeout(()=>location.reload(),600)}catch(e){toast('This is not a ESMOS backup file')}};r.readAsText(i.files[0])};i.click()},
paydet(){PLR();form('Payment details shown to schools',[['bank','Bank name','text','opt'],['title','Account title','text','opt'],['acc','Account number / IBAN','text','opt'],['jazz','JazzCash / Easypaisa number','text','opt'],['grace','Grace days before auto-suspend (minimum 1)','number','opt'],['note','Extra instructions','area']],PLT.pay,v=>{PLT.pay={...v};GRACE=v.grace!==''&&+v.grace>=1?+v.grace:5;PSV();toast('Payment details saved');draw()})},
pview(t,b){const x=(PLT.proofs||[]).find(p=>p.id==b.dataset.i);x&&form('Payment screenshot - '+x.school,[],{},()=>{},'Close','<p class="mu">'+esc(x.method||'-')+' | '+money(x.amt)+' | '+(x.months||1)+' month(s) | Txn: '+esc(x.ref||'-')+'</p><img src="'+x.img+'" style="max-width:100%;border-radius:10px">')},
papp(t,b){const x=PLT.proofs.find(p=>p.id==b.dataset.i);if(!x||!t)return;form('Approve payment - '+t.name,[['amt','Amount received (Rs)','number'],['months','Months paid','number']],{amt:x.amt||t.fee||0,months:x.months||1},v=>{const m=Math.max(1,+v.months||1);PLT.pays.unshift({id:Date.now(),code:t.code,school:t.name,amt:+v.amt,months:m,method:(x.method||'Bank')+' (screenshot)',on:TD()});t.paidUntil=AD(t.paidUntil&&t.paidUntil>TD()?t.paidUntil:TD(),30*m);t.status='Active';t.notice='';x.st='Approved';PSV();toast('Approved. Active until '+t.paidUntil);draw()})},
prej(t,b){const x=PLT.proofs.find(p=>p.id==b.dataset.i);if(!x)return;x.st='Rejected';if(t)t.notice='Your payment screenshot could not be verified. Please send a clear proof or contact ESMOS.';PSV();toast('Rejected');draw()},
async bproof(){PLR();const c=String($('#bsc').value).trim().toLowerCase(),t=PLT.tenants.find(x=>x.code==c||x.name.toLowerCase()==c);if(!t)return toast('School not found. Check the school code.');try{await SENDP(t.code,t.name,$('#bsf').files[0],$('#bsr').value,$('#bsa').value||t.fee,{method:$('#bsm').value,months:1});toast('Screenshot sent. ESMOS will confirm soon.')}catch(e){toast(e.message)}},
acct(){PWMODAL({title:'Change owner password',info:'<p class="mu" style="margin:0 0 4px">You can also change your owner username here.</p>',user:PLT.owner.u,gen:1,run:(c,n,u)=>{if(c!=PLT.owner.p)return 'Current password is wrong.';const bad=OSTRONG(n);if(bad)return bad;PLT.owner={u,p:n};PSV();OPWSET();draw()}})}};
const SVT=(t,p)=>rpc('owner_save_school',{p_id:t.id||null,p_name:p.name,p_city:p.city||'',p_person:p.person||'',p_phone:p.phone||'',p_email:p.au||'',p_fee:+p.fee||0,p_paid:p.paidUntil||null,p_status:p.status||null,p_demo:!!p.demo}),CRUN=async f=>{try{await f();await OLOAD()}catch(e){toast(e.message)}},
CDEMO=async(n,extra)=>{const r=await SVT({},{name:n,city:'Demo',paidUntil:AD(TD(),7),status:'active',demo:true,...extra});toast('Demo school created: '+r.code+' (demo data is never saved)')};
const CPH={
add(){form('Add school',[['name','School name'],['city','City'],['person','Contact person'],['phone','WhatsApp number'],['au','School admin email (this is the login username)'],['ap','Admin password (min 8 characters, you give it to the school)','password'],['fee','Monthly fee (Rs)','number'],['paidUntil','Paid until','date']],{fee:0,paidUntil:AD(TD(),30)},v=>{CRUN(async()=>{const em=String(v.au||'').trim().toLowerCase(),pw=String(v.ap||'');if(pw&&!em)throw new Error('Enter the admin email too');if(pw&&pw.length<8)throw new Error('Admin password must be at least 8 characters');const r=await SVT({},{...v,au:em,status:'active'});if(em&&pw){try{await efn({action:'admin_signup',code:r.code,email:em,password:pw},1)}catch(e){throw new Error('School added, but the admin login was not created: '+e.message)}ACRED(v,r.code,em,pw)}})})},
mkdemo(){CRUN(()=>CDEMO('Demo School '+(PLT.tenants.filter(x=>x.demo).length+1),{}))},
rmdemos(){form('Remove all demos?',[],{},()=>{CRUN(async()=>{for(const t of PLT.tenants.filter(x=>x.demo))await rpc('owner_delete',{p_id:t.id});toast('Demos removed')})},'Remove')},
tog(t){CRUN(()=>rpc('owner_set_status',{p_id:t.id,p_status:t.status=='Active'?'inactive':'active'}))},
pay(t){form('Record payment - '+t.name,[['amt','Amount received (Rs)','number'],['months','Months paid (1 to 60)','number'],['method','Method (Cash / Bank / JazzCash)']],{amt:t.fee||0,months:1,method:'Cash'},v=>{if(!(+v.months>=1&&+v.months<=60)||!(+v.amt>=0)){toast('Months paid must be between 1 and 60.');return}CRUN(async()=>{await rpc('owner_record_payment',{p_id:t.id,p_amount:+v.amt,p_months:Math.max(1,+v.months||1),p_method:v.method});await rpc('owner_set_notice',{p_id:t.id,p_text:''});toast('Payment recorded. Notice cleared.')})})},
notice(t){form('Notice popup for '+t.name,[['notice','Message the school admin will see','area']],{notice:t.notice||'Your monthly payment is due. Please pay to avoid suspension of your portal.'},v=>{CRUN(()=>rpc('owner_set_notice',{p_id:t.id,p_text:v.notice}))})},
noticeall(){form('Notice to all schools',[['notice','Message every school admin will see','area']],{notice:''},v=>{CRUN(async()=>{for(const t of PLT.tenants.filter(x=>!x.demo))await rpc('owner_set_notice',{p_id:t.id,p_text:v.notice});toast('Notice sent to all schools')})})},
clearall(){CRUN(async()=>{for(const t of PLT.tenants)if(t.notice)await rpc('owner_set_notice',{p_id:t.id,p_text:''});toast('Notices cleared')})},
edit(t){form('Edit school',[['name','School name'],['city','City'],['person','Contact person'],['phone','WhatsApp number'],['au','School admin email'],['fee','Monthly fee (Rs)','number'],['paidUntil','Paid until','date']],t,v=>{CRUN(()=>SVT(t,{...v}))})},
del(t){form(t.demo?'Remove this demo?':'Delete '+t.name+' and all its data?',[],{},()=>{CRUN(()=>rpc('owner_delete',{p_id:t.id}))},'Remove')},
ldemo(t,b){const l=PLT.leads.find(x=>x.id==b.dataset.i);if(l)CRUN(()=>CDEMO(l.s,{person:l.n,phone:l.p}))},
ldel(t,b){CRUN(()=>rpc('owner_lead_delete',{p_id:+b.dataset.i}))},
osignup(){const f=document.getElementById('ol');if(f.reportValidity())OLOGIN(f.elements.u.value.trim(),f.elements.p.value,true)},
acct(){PWMODAL({title:'Change owner password',gen:1,run:async(c,n)=>{const bad=OSTRONG(n);if(bad)return bad;try{await sbAuth('in',OMAIL(PLT.owner.u),c)}catch(e){return 'Current password is wrong.'}const r=await fetch(SB.url+'/auth/v1/user',{method:'PUT',headers:{apikey:SB.key,'Content-Type':'application/json',Authorization:'Bearer '+TOK.access_token},body:JSON.stringify({password:n})});const j=await r.json().catch(()=>null);if(!r.ok)return (j&&(j.msg||j.message||j.error_description))||'Could not change password.';OPWSET();draw()}})},
out(){setTok(null);try{sessionStorage.removeItem('dyn_o')}catch(e){}PLT.loaded=false;location.hash='';draw()}};
(function(){document.addEventListener('change',e=>{const x=e.target,f=x.dataset&&x.dataset.rs;if(!f)return;rsCfg();FL.rs[f]=f=='total'?(+x.value||100):x.value;draw()});document.addEventListener('input',e=>{const x=e.target;if(!x.dataset||!x.dataset.rsq)return;const q=x.value.toLowerCase().trim();document.querySelectorAll('.rsr').forEach(r=>{r.style.display=!q||r.dataset.s.indexOf(q)>-1?'':'none'})})})();
(function(){let T;document.addEventListener('input',e=>{const x=e.target;if(!x.dataset||x.dataset.lf!='lgq')return;clearTimeout(T);T=setTimeout(()=>{FL.lgq=x.value;FL.lgp=1;draw();const i=document.getElementById('lgq');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},350)});document.addEventListener('change',e=>{const x=e.target;if(!x.dataset||!x.dataset.lf||x.dataset.lf=='lgq')return;FL[x.dataset.lf]=x.dataset.lf=='lgn'?Math.max(1,+x.value||50):x.value;FL.lgp=1;draw()})})();
document.addEventListener('click',e=>{if(e.target.id=='upb'){const f=document.getElementById('lf');if(f.reportValidity())CLOGIN('admin',f.elements.u.value.trim(),f.elements.p.value,true)}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;PLR();const f=(CLOUD&&CPH[b.dataset.p])||PH[b.dataset.p];f&&f(PLT.tenants.find(x=>x.code==b.dataset.c),b)});
document.addEventListener('submit',e=>{const f=e.target,id=f.id;if(id=='ol'){e.preventDefault();if(CLOUD){const q=new FormData(f);OLOGIN(String(q.get('u')).trim(),String(q.get('p')),false);return}const d=new FormData(f);if(d.get('u')==PLT.owner.u&&d.get('p')==PLT.owner.p){try{sessionStorage.setItem('dyn_o','1')}catch(x){}location.hash='#owner';draw()}else document.getElementById('oer').textContent='Wrong username or password.'}
else if(id=='sf'){e.preventDefault();const c=String(new FormData(f).get('c')).trim().toLowerCase(),sl=c.replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,''),t=PLT.tenants.find(x=>x.code==c||x.code==sl||x.name.toLowerCase()==c)||(sl=='demo'?DEMOT:null);if(CLOUD&&sl!='demo'){rpc('school_status',{p_code:sl}).then(r=>{if(r&&r.status=='active')ENT(sl);else document.getElementById('ser').textContent=r?'This school account is inactive. Please contact ESMOS.':'School code not found.'}).catch(()=>{document.getElementById('ser').textContent='Could not connect. Please try again.'});return}if(t&&ACC(EFF(t)))ENT(t.code);else document.getElementById('ser').textContent=t?'This school account is inactive. Please contact ESMOS.':'School code not found. Use the code shown under the school name in the Owner Console, or the school name.'}
else if(id=='lead'){e.preventDefault();const d=Object.fromEntries(new FormData(f));if(CLOUD)rpc('submit_lead',{p_name:d.n,p_school:d.s,p_phone:d.p,p_msg:d.m||''}).catch(()=>0);else{PLR();PLT.leads.unshift({id:Date.now(),n:d.n,s:d.s,p:d.p,m:d.m||'',t:new Date().toLocaleString()});PSV()}f.reset();toast('Thanks! We will contact you soon.');window.open('https://wa.me/'+WAN+'?text='+encodeURIComponent('Hello ESMOS, I am '+d.n+' from '+d.s+' ('+d.p+'). '+(d.m||'I want to set up the school software.')),'_blank')}});

const IC={hwk:'<path d="M4 4h10a3 3 0 013 3v13H7a3 3 0 01-3-3z"/><path d="M8 8h5M8 12h4"/><path d="M18 9l3 3-6 6-3.5.5.5-3.5z"/>',dsh:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h3M13 14h3M8 17.5h3"/>',res:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 2.5h6v3H9zM9 14l2 2 4-4.5"/>',dots:'<circle cx="12" cy="5" r="2.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="2.3" fill="currentColor" stroke="none"/><circle cx="12" cy="19" r="2.3" fill="currentColor" stroke="none"/>',ann:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',cmp:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',home:'<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',stu:'<circle cx="9" cy="7" r="4"/><path d="M2 21v-1a6 6 0 0 1 12 0v1M16 3.5a4 4 0 0 1 0 7M22 21v-1a5 5 0 0 0-4-4.9"/>',fee:'<rect x="2" y="6" width="20" height="14" rx="2"/><path d="M2 10h20M16 15h2"/>',wa:'<path fill="#25D366" stroke="none" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>',wao:'<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/><path transform="translate(6.6 6.6) scale(.45)" stroke-width="3.8" d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',att:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/>',tea:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',rep:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',exa:'<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8"/>',tim:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',fin:'<path d="M3 3v18h18M7 15l4-4 3 3 5-6"/>',pay:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',adm:'<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13l3.5 7v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z"/>',par:'<circle cx="9" cy="7" r="3"/><circle cx="17" cy="9" r="2"/><path d="M3 20a6 6 0 0 1 12 0M15 20a4 4 0 0 1 6 0"/>',rol:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',set:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',plus:'<path d="M12 5v14M5 12h14"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',del:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',srch:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',cap:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 3 9 3 12 0v-5"/>',send:'<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',chk:'<path d="M5 12l5 5 9-10"/>',wai:'<path fill="#25D366" stroke="none" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>'};
IC.aup='<path d="M12 19V5M6 11l6-6 6 6"/>';IC.adn='<path d="M12 5v14M6 13l6 6 6-6"/>';
IC.dn='<path d="M3 7l6 6 4-4 8 8"/><path d="M15 17h6v-6"/>';IC.up='<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>';IC.lo='<path d="M9 4H5a1 1 0 00-1 1v14a1 1 0 001 1h4"/><path d="M16 8l4 4-4 4M20 12H9"/>';IC.cls='<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8M12 18v3"/>';
IC.lock='<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/><path d="M12 15v2"/>'; document.getElementById('sp').innerHTML='<svg>'+Object.entries(IC).map(([k,v])=>`<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('')+'</svg>';
const MOD=[['dashboard','home','Dashboard','Your school at a glance'],['students','stu','Students','Registration, profiles and class assignment'],['fees','fee','Fee Management','Challans, payments, fines and defaulters'],['xfees','fee','Extra Fees','Security, stationery, uniform and other one-time fees'],['whatsapp','wai','WhatsApp Automation','Reminders, alerts and notices for parents'],['attendance','att','Attendance','Mark, correct and review'],['staff','tea','Teachers & Staff','Profiles, assignments and salary structure'],['reports','rep','Staff Weekly Reports','Submit, review and approve'],['exams','exa','Examinations & Results','Marks, grades and positions'],['homework','hwk','Homework & Assignments','Give homework by student name'],['approvals','chk','Approvals','Approve report cards before students and parents see them'],['timetable','tim','Timetable','Classes, periods and substitutes'],['finance','fin','Finance','Revenue, expenses and net profit'],['payroll','pay','Payroll','Salary slips and payments'],['admissions','adm','Admissions','From application to enrollment'],['parents','par','Parent Portal','What parents see'],['roles','rol','Roles & Permissions','Access control and activity'],['setup','set','Settings & Security','Configuration and backup']];
const $=s=>document.querySelector(s),K='dyn_s_'+(DT||'x'),CL=['Class 1','Class 2','Class 3','Class 4','Class 5','Class 6','Class 7','Class 8','Class 9','Class 10'],DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const CL0=CL.slice();
const MN=['January','February','March','April','May','June','July','August','September','October','November','December'],repFill=r=>{if(!r.month||!r.wk){const d=String(r.week||r.date||today()).slice(0,10),y=d.slice(0,4),m=+d.slice(5,7)||1,dy=+d.slice(8,10)||1;r.month=MN[m-1]+' '+y;r.wk='Week '+Math.min(5,Math.ceil(dy/7))}return r},repLbl=r=>{repFill(r);const mt=String(r.month).split(' '),mi=MN.indexOf(mt[0]),y=+mt[1],wn=+String(r.wk).replace(/\D/g,'')||1,st=1+(wn-1)*7,dim=new Date(y,mi+1,0).getDate(),en=Math.min(st+6,dim),sh=MN[mi].slice(0,3);return`<span>${esc(r.wk)} &middot; ${esc(r.month)}<br><small style="font-weight:500;color:#6b7a99">${st}${st==en?'':' - '+en} ${sh}</small></span>`},repMonths=()=>{const y=+today().slice(0,4),o=[];for(let a=y-1;a<=y;a++)MN.forEach(m=>o.push(m+' '+a));return o},repWeeks=['Week 1','Week 2','Week 3','Week 4','Week 5'],repWeekDate=o=>{const t=String(o.month||'').split(' '),mi=MN.indexOf(t[0]);if(mi<0)return o.week;const wn=+String(o.wk).replace(/\D/g,'')||1;return t[1]+'-'+String(mi+1).padStart(2,'0')+'-'+String(1+(wn-1)*7).padStart(2,'0')},fmtD=d=>{if(!d)return'-';try{const x=new Date(String(d).slice(0,10)+'T00:00:00');return isNaN(x)?esc(d):x.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}catch(e){return esc(d)}},dAge=d=>{try{return Math.floor((new Date(today()+'T00:00:00')-new Date(String(d).slice(0,10)+'T00:00:00'))/864e5)}catch(e){return 9999}},today=()=>new Date().toISOString().slice(0,10),mm=()=>today().slice(0,7),yy=()=>today().slice(0,4),mon=()=>new Date().toLocaleString('en',{month:'short',year:'numeric'});
const money=n=>{n=Math.round(n||0);return(n<0?'-':'')+'Rs '+Math.abs(n).toLocaleString('en')},esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),ic=n=>`<svg class="i${n=='wai'?' f':''}"><use href="#i-${n}"/></svg>`;const WAI=ic('wai');
const uid=()=>Date.now()*10+Math.floor(Math.random()*10),sum=(a,f)=>a.reduce((x,y)=>x+f(y),0);
const BC={Queued:'a',Sent:'g','Invalid number':'r',Paid:'g',Active:'g',Approved:'g',Delivered:'g','A+':'g',A:'g',Read:'b',Partial:'a',Unpaid:'a',Overdue:'r',Failed:'r',Passed:'g',Rejected:'r',Inactive:'r',Expired:'r','Due soon':'a',Resigned:'r',F:'r',Applied:'b',Waiting:'a',Transferred:'a',Pending:'a','Manager Reviewed':'a',C:'a',D:'a'};
const badge=v=>`<span class="tg ${BC[v]||'b'}">${esc(v)}</span>`;
let S,A={d:today(),c:CL[0]},Q={},FL={timetable:'Class 1'},W={tpl:'fee',aud:'def'},P={};
function seed(){const N=['Ayesha Khan','Hamza Ali','Sara Noor','Bilal Raza','Zainab Shah','Usman Tariq','Mariam Fatima','Ahmed Siddiqui','Hira Malik','Daniyal Iqbal'],G=['Imran Khan','Tariq Ali','Noor Ahmed','Raza Hussain','Shah Nawaz','Tariq Mehmood','Farooq Ahmed','Saleem Siddiqui','Asif Malik','Iqbal Hussain'];
const struct={'Class 1':5500,'Class 2':6000,'Class 3':6300,'Class 4':6600,'Class 5':7000,'Class 6':7500,'Class 7':8000,'Class 8':8500,'Class 9':9500,'Class 10':10000},t=today();
const students=N.map((n,i)=>({id:i+1,adm:'LS-'+(1001+i),name:n,cls:['Class 1','Class 2','Class 5','Class 6','Class 7','Class 9'][i%6],sec:i<6?'A':'B',guardian:G[i],phone:'03'+(21+i)+'1234'+(560+i),status:'Active'}));
const fees=[],pays=[];students.forEach((s,i)=>{const a=struct[s.cls],f={id:i+1,sid:s.id,month:mon(),due:t.slice(0,8)+'10',amount:a,paid:i%3==0?a:i==1?a/2:0};fees.push(f);if(f.paid)pays.push({fid:f.id,amt:f.paid,date:i%2?t.slice(0,8)+'05':t,mode:'Cash'})});
const att={};for(let k=0;k<5;k++){const d=new Date(Date.now()-k*864e5).toISOString().slice(0,10);att[d]={};students.forEach((s,i)=>att[d][s.id]=(i*3+k)%9==0?'A':(i+k)%11==0?'T':'P')}
const mp=(...a)=>a;return{students,fees,pays,att,struct,msgs:[],al:{},
staff:[{id:1,name:'Ms. Hina Farooq',role:'Teacher',subject:'Mathematics',cls:'Class 5',csec:'A',salary:55000,allow:3000,ded:0,status:'Active'},{id:2,name:'Mr. Saad Qureshi',role:'Teacher',subject:'Science',cls:'Class 6',salary:48000,allow:2000,ded:3500,status:'Active'},{id:3,name:'Mrs. Rabia Anwar',role:'Teacher',subject:'English',cls:'Class 7',csec:'A',salary:50000,allow:2500,ded:0,status:'Active'},{id:4,name:'Mr. Kamran Javed',role:'Accountant',subject:'Accounts',salary:60000,allow:4000,ded:0,status:'Active'},{id:5,name:'Dr. Nadia Rehman',role:'Principal',subject:'Administration',salary:120000,allow:10000,ded:0,status:'Active'},{id:6,name:'Mr. Faisal Mir',role:'Support staff',subject:'Maintenance',salary:32000,allow:0,ded:0,status:'Active'}],
reports:[{id:1,staff:1,date:t,week:t,month:MN[+t.slice(5,7)-1]+' '+t.slice(0,4),wk:'Week '+Math.min(5,Math.ceil(+t.slice(8,10)/7)),done:'Completed Chapter 5 and unit test',pending:'Check notebooks',goals:'Start Chapter 6',status:'Submitted'},{id:2,staff:2,date:t,week:t,month:MN[+t.slice(5,7)-1]+' '+t.slice(0,4),wk:'Week '+Math.min(5,Math.ceil(+t.slice(8,10)/7)),done:'Science lab session for Class 8',pending:'Lab report grading',goals:'Prepare midterm paper',status:'Approved',rating:5}],
exams:[1,2,3,4,5,6].flatMap((sid,i)=>[['Mathematics',78+i*3],['English',70+i*4],['Science',65+i*5]].map((x,j)=>({id:sid*10+j,sid,subject:x[0],test:'Monthly test',marks:Math.min(100,x[1]),total:100}))),
tt:CL.flatMap((c,ci)=>DAYS.flatMap((d,di)=>[1,2,3,4,5,6].map(p=>{const s=(ci+di+p*2)%7;return{id:ci*1000+di*10+p,day:d,period:p,cls:c,subject:['Mathematics','English','Science','Urdu','Islamiat','Computer','Social Studies'][s],teacher:['Ms. Hina Farooq','Mrs. Rabia Anwar','Mr. Saad Qureshi'][s%3]}}))),
exp:[{id:1,date:t,cat:'Bills',desc:'Electricity bill',amount:68000},{id:2,date:t,cat:'Rent',desc:'Building rent',amount:150000},{id:3,date:t,cat:'Maintenance',desc:'Classroom repairs',amount:22000},{id:4,date:t,cat:'Stationery',desc:'Registers and markers',amount:9500}],
payroll:[],adm:[{id:1,name:'Zain Malik',cls:'Class 1',guardian:'Adeel Malik',phone:'03451234567',docs:'Complete',status:'Applied'},{id:2,name:'Mehak Shah',cls:'Class 5',guardian:'Wajid Shah',phone:'03331234500',docs:'Incomplete',status:'Applied'}],
rules:{due:1,abs:1,rcpt:1},set:{name:'Leadership School',session:'2026-2027',dueDay:10,fine:200,api:'',tfa:0},log:[],logins:[],
roles:{'Super Admin':MOD.map(m=>m[0]),Owner:MOD.map(m=>m[0]),Principal:MOD.map(m=>m[0]).filter(x=>x!='roles'&&x!='setup'),Accountant:['dashboard','fees','finance','payroll','admissions','whatsapp'],Teacher:['dashboard','students','attendance','exams','timetable','reports'],Receptionist:['dashboard','students','admissions','whatsapp','fees'],Parent:['parents']}}}
try{S=JSON.parse(localStorage.getItem(K))}catch(e){}
if(!S||!S.students)S=seed(); CLSYNC(); try{const _t=TNT();if(_t&&_t.demo&&S.set&&S.set.name!=_t.name)S.set.name=_t.name}catch(e){}
const save=()=>{if(!DT)return;try{ensure()}catch(e){}try{(S.fees||[]).forEach(f=>{if(!f.iss)f.iss=today()})}catch(e){}if(!LOC){if(CAN){clearTimeout(save.t);SYNCUI('Saving...');save.pend=1;save.t=setTimeout(async()=>{try{await PWSYNC()}catch(e){toast('Passwords not saved: '+e.message)}try{const P=CLEAN(),PS=JSON.stringify(P);save.mine=P;const v=await rpc('school_save',{p_code:DT,p_data:P,p_base:BASE});save.pend=0;save.rt=0;if(String(v).slice(-1)=='!'){S=await rpc('school_load',{p_code:DT});ensure();draw();LASTH=JSON.stringify(CLEAN())}else{BASE=v;LASTH=PS};SYNCUI('Saved to Supabase '+new Date().toLocaleTimeString())}catch(e){save.pend=0;if(/CONFLICT/.test(e.message)){try{const mine=save.mine,bs=LASTH;S=await rpc('school_load',{p_code:DT});ensure();LASTH=JSON.stringify(CLEAN());let kept=0;if(bs&&mine&&(save.rt=(save.rt||0)+1)<=3){try{kept=ATTMERGE(mine,JSON.parse(bs),S)}catch(x){kept=0}}if(kept){draw();SYNCUI('Saving...');save();return}save.rt=0;draw();SYNCUI('Reloaded latest data',1);toast('Someone else changed the data at the same time. The latest data is loaded - please repeat your last change.')}catch(x){toast(x.message)}}else{SYNCUI('NOT saved',1);toast('Not saved: '+e.message)}}},700)}return}try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const toast=t=>{const e=$('#to');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2300)};
const lg=t=>{S.log.unshift({t,time:new Date().toLocaleString()});S.log=S.log.slice(0,30)};
const sn=id=>(S.students.find(s=>s.id==id)||{}).name||'Unknown',stn=id=>(S.staff.find(s=>s.id==id)||{}).name||'Unknown';
const bal=r=>r.amount-r.paid,fst=r=>r.paid>=r.amount?'Paid':r.due<today()?'Overdue':r.paid>0?'Partial':'Unpaid',owed=sid=>sum(S.fees.filter(f=>f.sid==sid),bal);
const gr=p=>p>=90?'A+':p>=80?'A':p>=70?'B':p>=60?'C':p>=50?'D':'F',PN=s=>s.salary+(s.allow||0)-(s.ded||0);
const nextAdm=()=>'LS-'+(Math.max(1000,...S.students.map(s=>parseInt(s.adm.slice(3))||0))+1);
const scl=s=>s.cls+(s.sec?' - '+String(s.sec).trim().toUpperCase():''),nextRoll=(cls,id,sec)=>String(Math.max(0,...S.students.filter(s=>s.cls==cls&&String(s.sec||'')==String(sec||'')&&s.id!=id).map(s=>parseInt(s.roll)||0))+1),rollTaken=(cls,roll,id,sec)=>S.students.some(s=>s.cls==cls&&String(s.sec||'')==String(sec||'')&&s.id!=id&&String(s.roll||'').trim().toLowerCase()==String(roll).trim().toLowerCase());
const TPL={fee:['Fee reminder','Assalam o Alaikum {g}, fee of {amt} for {name} is pending. Please pay to avoid late fine. - '+(S.set.name||'School')],abs:['Absent alert','Dear {g}, {name} was absent from school today.'],ann:['Announcement','Dear {g}, '],hol:['Holiday notice','Dear {g}, school will remain closed on '],exm:['Exam date notice','Dear {g}, exams for {name} will start on '],res:['Result notification','Dear {g}, the result of {name} is now available in the Parent Portal.']};
W.text=TPL.fee[1];
const fill=(t,s)=>t.split('{g}').join(s.guardian).split('{name}').join(s.name).split('{amt}').join(money(owed(s.id)));
const intl=p=>{let d=String(p||'').replace(/\D/g,'');if(d.startsWith('00'))d=d.slice(2);else if(d.startsWith('0'))d='92'+d.slice(1);return d};
const waLink=m=>'https://wa.me/'+intl(m.phone)+'?text='+encodeURIComponent(m.text);
const waBtn=m=>/^\d{11,15}$/.test(intl(m.phone))?`<a class="wab" target="_blank" rel="noopener" href="${waLink(m)}" data-a="wsent" data-id="${m.id}">${WAI}${m.st=='Sent'?'Send again':'Send'}</a>`:'<span class="mu">Check number</span>';
const openWa=m=>{m.st='Sent';try{window.open(waLink(m),'_blank','noopener')}catch(e){}};
function sendMsg(sid,tpl,text){const s=S.students.find(x=>x.id==sid);if(!s)return;S.msgs.unshift({id:uid(),sid:s.id,to:s.guardian,phone:s.phone,tpl,text,time:new Date().toLocaleString(),st:/^\d{11,15}$/.test(intl(s.phone))?'Queued':'Invalid number'});S.msgs=S.msgs.slice(0,3000)}
const rcp=(r,s)=>`Payment received: ${money(r.paid)} for ${s.name} (${r.month}). Balance: ${money(bal(r))}. Thank you - ${S.set.name}`;
function form(title,fields,o,cb,btn,info){const m=$('#md');m.hidden=false;
m.innerHTML=`<form class="mb"><h3>${title}</h3>${info||''}${fields.map(([k,l,t,op])=>{const v=o[k]??'';let x;if(t=='sel'){const L=typeof op=='function'?op():op;x=`<select name="${k}">${L.map(z=>{const [a,b]=Array.isArray(z)?z:[z,z];return`<option value="${esc(a)}"${a==v?' selected':''}>${esc(b)}</option>`}).join('')}</select>`}else if(t=='area')x=`<textarea name="${k}" rows="3">${esc(v)}</textarea>`;else x=`<input name="${k}" type="${t||'text'}" value="${esc(v)}" ${t=='number'?'step="any"':''} ${t=='password'||op=='opt'?'':'required'}>`;return`<label>${l}${x}</label>`}).join('')}<div class="ra"><button type="button" class="bt gh" data-a="close">Cancel</button><button class="bt">${btn||'Save'}</button></div></form>`;
m.querySelector('form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),r={};fields.forEach(([k,,t])=>{const v=f.get(k);r[k]=t=='number'?+v:v});m.hidden=true;cb(r);save();draw()}}
function PWMODAL(o){const m=document.getElementById('md');m.hidden=false;
m.innerHTML=`<form class="mb pwf" autocomplete="off"><h3>${o.title}</h3>${o.info||''}${o.user!=null?`<label>${o.userLabel||'Username'}<input name="u" type="text" value="${esc(o.user)}" required autocomplete="username"></label>`:''}<label>Current password<input name="c" type="password" required autocomplete="current-password"></label><label>New password (at least 8 characters)<input name="n" type="password" required minlength="8" autocomplete="new-password"></label><label>Confirm new password<input name="n2" type="password" required minlength="8" autocomplete="new-password"></label>${o.gen?'<div class="pwx"><label class="pwx-s"><input type="checkbox" data-x="show">Show passwords</label><button type="button" class="bt gh" data-x="gen">Suggest a strong password</button></div>':''}<p class="pwer" role="alert"></p><div class="ra"><button type="button" class="bt gh" data-x="c">Cancel</button><button class="bt">Update password</button></div></form>`;
const f=m.querySelector('form'),er=f.querySelector('.pwer');
f.querySelector('[data-x=c]').onclick=()=>{m.hidden=true};
const sh=f.querySelector('[data-x=show]'),gn=f.querySelector('[data-x=gen]'),pwi=()=>['c','n','n2'].map(k=>f.querySelector('[name='+k+']'));
if(sh)sh.onchange=()=>pwi().forEach(i=>i.type=sh.checked?'text':'password');
if(gn)gn.onclick=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#$%',r=new Uint32Array(14);let p='';do{crypto.getRandomValues(r);p=Array.from(r,v=>A[v%A.length]).join('')}while(!/[A-Za-z]/.test(p)||!/\d/.test(p));const [,a,b]=pwi();a.value=b.value=p;if(sh&&!sh.checked){sh.checked=true;pwi().forEach(i=>i.type='text')}er.textContent=''};
f.onsubmit=async e=>{e.preventDefault();const q=new FormData(f),c=String(q.get('c')),n=String(q.get('n')),n2=String(q.get('n2')),u=o.user!=null?String(q.get('u')).trim():null;er.textContent='';
if(!u&&o.user!=null){er.textContent='Username cannot be empty.';return}
if(n.length<8){er.textContent='New password must be at least 8 characters.';return}
if(n!=n2){er.textContent='New passwords do not match.';return}
if(n==c&&(u==null||u==o.user)){er.textContent='New password must be different from the current one.';return}
const b=f.querySelector('button:not([type])');b.disabled=true;
try{const bad=await o.run(c,n,u);if(bad){er.textContent=bad;b.disabled=false;return}m.hidden=true;toast('Password changed. Use the new password next time you sign in.')}catch(x){er.textContent=x.message||'Could not change password.';b.disabled=false}};
const i=f.querySelector('input');if(i)i.focus()}
const GPW=()=>{const a=new Uint8Array(10);crypto.getRandomValues(a);return Array.from(a,x=>'abcdefghjkmnpqrstuvwxyz23456789'[x%31]).join('')},stuOpts=()=>TSTU(S.students).map(s=>[s.id,s.name+' ('+s.cls+')']),stfOpts=()=>S.staff.map(s=>[s.id,s.name]);
const C={
students:{add:'Add student',cols:[['adm','Adm No'],['roll','Roll No'],['name','Name'],['cls','Class',(v,r)=>esc(v+(r.sec?' - '+r.sec:''))],['guardian','Guardian'],['phone','WhatsApp'],['status','Status',badge]],f:[['name','Full name'],['cls','Class','sel',CL],['sec','Section (A, B, C... leave empty if no sections)','text','opt'],['roll','Roll no in that section (leave empty = auto-assigned)','text','opt'],['guardian','Father / guardian'],['phone','WhatsApp number (11 digits)'],['mfee','Custom monthly fee (Rs) - leave 0 to use class fee','number','opt'],['ppass','Parent portal password (empty = auto-generate)','text','opt'],['spass','Student portal password (empty = auto-generate)','text','opt'],['status','Status','sel',['Active','Inactive','Transferred']]],pre:o=>{o.sec=String(o.sec||'').trim().toUpperCase();o.adm=o.adm||nextAdm();o.roll=String(o.roll||'').trim();if(!o.roll||rollTaken(o.cls,o.roll,o.id,o.sec))o.roll=nextRoll(o.cls,o.id,o.sec);o.ppass=o.ppass||GPW();o.spass=o.spass||GPW()},x:[['Promote','promo',r=>r.status=='Active'&&r.cls!=CL[CL.length-1]&&(SES().role||'admin')=='admin']]},
fees:{add:'New challan',cols:[['sid','Student',v=>esc(sn(v))],['month','Fee',(v,r)=>esc(v)+(r.disc?`<br><small style="color:#16a34a;font-weight:600">Discount ${money(r.disc)}${r.dwhy?' - '+esc(r.dwhy):''}</small>`:'')],['due','Due date'],['amount','Amount',money],['paid','Paid',money],['_b','Balance',(v,r)=>money(bal(r))],['_s','Status',(v,r)=>badge(fst(r))]],f:[['sid','Student','sel',stuOpts],['month','Fee type / month'],['amount','Amount (Rs)','number'],['due','Due date','date']],def:()=>({month:mon(),due:today().slice(0,8)+String(S.set.dueDay).padStart(2,'0')}),pre:o=>{o.sid=+o.sid;o.paid=o.paid||0},flt:{All:()=>1,Defaulters:r=>fst(r)=='Overdue',Paid:r=>fst(r)=='Paid'},x:[['Collect','col',r=>bal(r)>0],['Discount','dsc',r=>bal(r)>0||r.disc>0],['Receipt','rec',r=>r.paid>0],['Challan','chl',r=>1],['Send','chsend',r=>bal(r)>0]],
before:()=>`<div class="card" style="margin-bottom:18px"><div class="tb"><h3>Quick actions</h3><button class="bt blue" data-a="gen" style="margin-left:auto">${ic('plus')}Generate monthly challans</button><button class="bt gh" data-a="struct" style="margin-left:0">Class-wise fee structure</button><button class="bt gh" data-a="chsall" style="margin-left:0">Send challans to parents</button></div><div class="mu">Pending dues: <b>${money(sum(S.fees,bal))}</b> across ${S.fees.filter(f=>bal(f)>0).length} challans. Late fine of ${money(S.set.fine)} is added automatically on overdue payments.</div></div>`},
msgs:{ro:1,flt:{All:()=>1,Queued:r=>r.st=='Queued',Sent:r=>r.st=='Sent'},x:[['Edit','emsg',r=>r.st=='Queued']],cols:[['time','Time'],['to','Parent'],['sid','Student',v=>v?esc(sn(v)):'-'],['tpl','Template'],['text','Message',v=>esc(v.length>60?v.slice(0,60)+'...':v)],['st','Status',badge],['_w','WhatsApp',(v,r)=>waBtn(r)]]},
staff:{add:'Add staff',cols:[['name','Name'],['role','Role'],['subject','Subject / duty'],['cls','Class teacher of',(v,r)=>v&&v!='None'?esc(v+(r.csec?' - '+r.csec:'')):'-'],['salary','Basic salary',money],['status','Status',badge]],f:[['name','Full name'],['role','Role','sel',['Teacher','Principal','Accountant','Receptionist','Support staff']],['subject','Subject (e.g. Mathematics)'],['cls','Class teacher of (makes the complete report card and sends it to admin)','sel',['None'].concat(CL)],['csec','Section of that class (A, B... empty if none)','text','opt'],['salary','Basic salary (Rs)','number'],['allow','Allowances (Rs)','number'],['ded','Deductions / advance (Rs)','number'],['user','Portal username (empty = auto-create)','text','opt'],['pass','Portal password (empty = auto-generate)','text','opt'],['status','Status','sel',['Active','Resigned']]],pre:o=>{const b=String(o.name||'staff').split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g,'')||'staff';let u=o.user||b,n=1;while(S.staff.some(x=>x!==o&&String(x.user).toLowerCase()==u.toLowerCase()))u=b+(++n);o.user=u;o.pass=o.pass||GPW()}},
reports:{add:'Submit report',cols:[['staff','Staff',v=>esc(stn(v))],['date','Date',(v,r)=>fmtD(v||r.week)],['week','Week of',(v,r)=>repLbl(r)],['done','Completed'],['pending','Pending'],['goals','Next goals',v=>v?esc(v):'-'],['status','Status',badge],['rating','Rating',v=>v?v+' / 5':'-']],sort:(a,b)=>String(b.date||b.week||'').localeCompare(String(a.date||a.week||''))||(b.id-a.id),f:[['staff','Staff member','sel',stfOpts],['date','Report date','date'],['month','Month','sel',repMonths()],['wk','Week of the month','sel',repWeeks],['done','Completed tasks','area'],['pending','Pending tasks','area'],['goals','Next week goals','area']],def:()=>{const d=today(),dy=+d.slice(8,10);return{date:d,week:d,month:MN[+d.slice(5,7)-1]+' '+d.slice(0,4),wk:'Week '+Math.min(5,Math.ceil(dy/7))}},pre:o=>{o.staff=+o.staff;o.status=o.status||'Submitted';o.date=o.date||today();if(o.month&&o.wk)o.week=repWeekDate(o)},x:[['Review','rv',r=>r.status=='Submitted'],['Approve','ap',r=>r.status=='Manager Reviewed']]},
exams:{before:()=>CLSPOS()+rcPage(),add:'Add single mark',cols:[['sid','Student',v=>esc(sn(v))],['subject','Subject'],['test','Test'],['marks','Marks',(v,r)=>v+' / '+r.total],['_p','Percent',(v,r)=>Math.round(r.marks/r.total*100)+'%'],['_g','Grade',(v,r)=>badge(gr(r.marks/r.total*100))]],f:[['sid','Student','sel',stuOpts],['subject','Subject'],['test','Test','sel',['Monthly test','Midterm','Final']],['marks','Marks obtained','number'],['total','Total marks','number']],def:()=>({total:100}),pre:o=>{o.sid=+o.sid},
after:()=>''},
timetable:{add:'Add period',cols:[['day','Day'],['period','Period'],['cls','Class'],['subject','Subject'],['teacher','Teacher',(v,r)=>esc(v)+(r.subst?' '+badge('Substitute'):'')]],f:[['day','Day','sel',DAYS],['period','Period (1-8)','number'],['cls','Class','sel',CL],['subject','Subject'],['teacher','Teacher','sel',()=>S.staff.filter(s=>s.status=='Active'&&s.role=='Teacher').map(s=>s.name)]],flt:Object.fromEntries([['All',()=>1],...CL.map(c=>[c,r=>r.cls==c])]),sort:(a,b)=>DAYS.indexOf(a.day)-DAYS.indexOf(b.day)||a.period-b.period,x:[['Substitute','sub']]},
exp:{add:'Add expense',cols:[['date','Date',v=>fmtD(v)],['cat','Category'],['desc','Details'],['amount','Amount',money]],sort:(a,b)=>String(b.date||'').localeCompare(String(a.date||''))||(b.id-a.id),f:[['date','Date','date'],['cat','Category','sel',['Bills','Rent','Maintenance','Stationery','Other']],['desc','Details'],['amount','Amount (Rs)','number']],def:()=>({date:today()}),
before:()=>{const F=fin(),cc=FCLS(),cats={};S.exp.filter(e=>e.date.slice(0,7)==mm()).forEach(e=>cats[e.cat]=(cats[e.cat]||0)+e.amount);cats.Salaries=sum(S.payroll.filter(p=>p.month==mm()),p=>p.net);const mx=Math.max(1,...Object.values(cats)),st=(i,l,v,s,c)=>`<div class="card st"><div class="ic2 ${c}">${ic(i)}</div><div><div class="l">${l}</div><div class="n">${v}</div><div class="s">${s}</div></div></div>`;
const chips=FCHIPS('fin',FNOTE());
if(cc){const F2=S.fees.filter(f=>stuCls(f.sid)==cc),bl=sum(F2,f=>+f.amount||0),pd=sum(F2,f=>+f.paid||0),pc=bl?Math.round(pd/bl*100):0,ks=S.students.filter(x=>x.cls==cc&&x.status=='Active').length,rp=S.pays.filter(p=>payCls(p)==cc).slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6);
return chips+`<div class="g4">${st('fin','Revenue this month',money(F.revM),esc(cc)+' - collected fees','c-g')}${st('fee','Revenue this year',money(F.revY),esc(cc),'c-g')}${st('adm','Pending fees',money(F.pend),'Not counted as revenue','c-r')}${st('stu','Active students',ks,esc(cc),'c-b')}${st('up','Collection rate',pc+'%',money(pd)+' of '+money(bl),'c-b')}</div><div class="card" style="margin-bottom:18px"><h3>Recent payments - ${esc(cc)}</h3>${rp.map(payLine).join('')||'<p class="em">No payments for this class yet.</p>'}</div>${FEECLS()}`}
return chips+`<div class="g4">${st('fin','Revenue this month',money(F.revM),'Collected fees only','c-g')}${st('pay','Expenses this month',money(F.eM),'Bills, rent, salaries','c-r')}${st(F.revM-F.eM<0?'dn':'up',F.revM-F.eM<0?'Net loss':'Net profit',money(F.revM-F.eM),'This month',F.revM-F.eM<0?'c-r':'c-g')}${st('fee','Revenue this year',money(F.revY),'Net '+money(F.revY-F.eY),'c-g')}${st('adm','Pending fees',money(F.pend),'Not counted as revenue','c-r')}</div><div class="card" style="margin-bottom:18px"><h3>Expenses by category (this month)</h3>${Object.entries(cats).map(([k,v])=>`<div class="mu" style="margin:0">${k}: <b>${money(v)}</b></div><div class="pb"><div style="width:${v/mx*100}%"></div></div>`).join('')}</div>${FEECLS()}`}},
adm:{add:'New application',cols:[['name','Applicant'],['cls','Class'],['guardian','Guardian'],['phone','WhatsApp'],['docs','Documents',badge],['status','Status',badge]],f:[['name','Applicant name'],['cls','Applying for','sel',CL],['guardian','Guardian'],['phone','WhatsApp number'],['docs','Documents','sel',['Complete','Incomplete']]],pre:o=>{o.status=o.status||'Applied'},x:[['Approve','apv',r=>r.status!='Approved'],['Waiting list','wl',r=>r.status=='Applied'],['Reject','rj',r=>r.status=='Applied'||r.status=='Waiting']]}};
const ALIAS={finance:'exp',admissions:'adm'};
const NAME={students:'student',fees:'challan',staff:'staff record',reports:'report',exams:'mark',timetable:'period',exp:'expense',adm:'application'};
function fin(){const c=FCLS(),pf=p=>!c||payCls(p)==c,ff=f=>!c||stuCls(f.sid)==c,rm=p=>p.date.slice(0,7)==mm(),ry=p=>p.date.slice(0,4)==yy();return{revM:sum(S.pays.filter(p=>rm(p)&&pf(p)),p=>p.amt),revY:sum(S.pays.filter(p=>ry(p)&&pf(p)),p=>p.amt),eM:sum(S.exp.filter(rm),e=>e.amount)+sum(S.payroll.filter(p=>p.month==mm()),p=>p.net),eY:sum(S.exp.filter(ry),e=>e.amount)+sum(S.payroll.filter(p=>p.month.slice(0,4)==yy()),p=>p.net),pend:sum(S.fees.filter(ff),bal)}}
function rowsHtml(k){const c=C[k],q=(Q[k]||'').toLowerCase(),fl=FL[k]||'All';let rows=S[SK(k)].filter(r=>(!c.flt||c.flt[fl](r))&&CWF(k,r)&&(!q||(JSON.stringify(r)+(r.sid?sn(r.sid):'')+(r.staff?stn(r.staff):'')).toLowerCase().includes(q)));if(c.sort)rows=rows.slice().sort(c.sort);
if(!rows.length)return`<tr><td colspan="${c.cols.length+1}" class="em">${TAC()!==null&&TAC().length==0&&CWK[k]?'No class is assigned to you yet. Please ask the admin to give you class access.':'Nothing here yet.'}</td></tr>`;
return rows.map(r=>`<tr>${c.cols.map(([key,l,fm])=>`<td data-l="${esc(l)}"${key=='name'?' class="ttl"':''}>${fm?fm(r[key],r):esc(r[key])}</td>`).join('')}<td class="ac">${(()=>{const xs=(c.x||[]).filter(x=>!x[2]||x[2](r));return xs.length?`<span class="acx" style="--n:${Math.min(xs.length,3)}">${xs.map(x=>`<button class="bt sm" data-a="${x[1]}" data-k="${k}" data-id="${r.id}">${x[0]}</button>`).join('')}</span>`:''})()}${c.ro?'':`<span class="aci"><button class="ib" title="Edit" aria-label="Edit" data-a="edit" data-k="${k}" data-id="${r.id}">${ic('edit')}<em>Edit</em></button><button class="ib" title="Delete" aria-label="Delete" data-a="del" data-k="${k}" data-id="${r.id}">${ic('del')}<em>Delete</em></button></span>`}</td></tr>`).join('')}
function crud(k){const c=C[k],fl=FL[k]||'All';return`${c.before?c.before():''}<div class="card"><div class="tb"><div class="se">${ic('srch')}<input id="q" data-c="q" data-k="${k}" placeholder="Search..." value="${esc(Q[k]||'')}"></div>${c.flt?`<div class="ch">${Object.keys(c.flt).map(n=>`<button class="cp ${n==fl?'on':''}" data-a="flt" data-k="${k}" data-id="${n}">${n}</button>`).join('')}</div>`:''}${c.ro?'':`<button class="bt" data-a="add" data-k="${k}">${ic('plus')}${c.add}</button>`}</div>${CWCHIPS(k)}<div class="tw"><table><thead><tr>${c.cols.map(x=>`<th>${x[1]}</th>`).join('')}<th></th></tr></thead><tbody id="tb">${rowsHtml(k)}</tbody></table></div></div>${c.after?c.after():''}`}
let CID=0;const grid=[1,2,3].map(i=>`<line x1="0" x2="300" y1="${128-i*32}" y2="${128-i*32}" stroke="var(--ln)" stroke-dasharray="3 4"/>`).join('');
const attChart=d=>{if(!d.length)return'<div class="mu">No attendance data yet</div>';const v=d.map(x=>+x[1]||0),n=d.length,avg=Math.round(sum(v,x=>x)/n),hi=v.indexOf(Math.max(...v)),lo=v.indexOf(Math.min(...v)),tn=x=>x>=90?'g':x>=75?'a':'r';return`<div class="ac"><div class="ac-ch"><div class="ac-c"><i>Average</i><b class="cnt pc" style="--n:${avg}"></b></div><div class="ac-c t-g"><i>Top class</i><b>${esc(d[hi][0])} <u class="cnt pc" style="--n:${v[hi]}"></u></b></div><div class="ac-c t-r"><i>Needs attention</i><b>${esc(d[lo][0])} <u class="cnt pc" style="--n:${v[lo]}"></u></b></div></div><div class="ac-sc"><div class="ac-w" style="min-width:${n*54+44}px"><div class="ac-area"><div class="ac-y">${[100,75,50,25,0].map(t=>`<span style="bottom:${t}%">${t}</span>`).join('')}</div><div class="ac-gl">${[0,25,50,75,100].map(t=>`<s style="bottom:${t}%"></s>`).join('')}</div><div class="ac-avg" style="bottom:${avg}%"><em>Avg ${avg}%</em></div><div class="ac-bars">${d.map((x,i)=>`<div class="ac-col ${tn(v[i])}" style="--h:${v[i]}%;--i:${i}" tabindex="0"><div class="ac-tip">${esc(x[0])}: ${v[i]}%</div><div class="ac-val cnt pc" style="--n:${v[i]}"></div><div class="ac-bar"><span></span></div></div>`).join('')}</div></div><div class="ac-lbs">${d.map(x=>`<span>${esc(x[0])}</span>`).join('')}</div></div></div><div class="ac-lg"><span><i class="g"></i>90%+ Excellent</span><span><i class="a"></i>75-89% Good</span><span><i class="r"></i>Below 75% Needs attention</span></div></div>`};
const monChart=F=>{const rev=F.revM||0,ex=F.eM||0,pe=F.pend||0,net=rev-ex,K=x=>Math.round(Math.abs(x)/1000),mx=Math.max(1,rev,ex,pe,Math.abs(net)),cr=Math.round(rev/Math.max(1,rev+pe)*100),d=[['Revenue',rev,'g',rev],['Expenses',ex,'r',ex],[net<0?'Loss':'Net',Math.abs(net),net<0?'l':'b',net],['Pending',pe,'a',pe]];return`<div class="ac mc"><div class="ac-ch"><div class="ac-c cg"><i>Revenue</i><b class="cnt rk" style="--n:${K(rev)}"></b></div><div class="ac-c cl"><i>Expenses</i><b class="cnt rk" style="--n:${K(ex)}"></b></div><div class="ac-c ${net<0?'cr':'cb2'}"><i>${net<0?'&#9660; Loss':'&#9650; Profit'}</i><b class="cnt rk${net<0?' ng':''}" style="--n:${K(net)}"></b></div></div><div class="ac-sc"><div class="ac-w" style="min-width:300px"><div class="ac-area"><div class="ac-y">${[100,75,50,25,0].map(t=>`<span style="bottom:${t}%">${Math.round(mx*t/100000)}K</span>`).join('')}</div><div class="ac-gl">${[0,25,50,75,100].map(t=>`<s style="bottom:${t}%"></s>`).join('')}</div><div class="ac-bars">${d.map((x,i)=>`<div class="ac-col ${x[2]}" style="--h:${Math.max(3,x[1]/mx*100)}%;--i:${i}" tabindex="0"><div class="ac-tip">${x[0]}: ${x[3]<0?'-':''}${money(Math.abs(x[3]))}</div><div class="ac-val cnt k" style="--n:${K(x[1])}"></div><div class="ac-bar"><span></span></div></div>`).join('')}</div></div><div class="ac-lbs">${d.map(x=>`<span>${x[0]}</span>`).join('')}</div></div></div><div class="ac-pr"><div class="ac-ph"><span>Fee collection rate</span><b class="cnt pc" style="--n:${cr}"></b></div><div class="ac-pt"><i style="--w:${cr}%"></i></div></div><div class="ac-lg"><span><i class="g"></i>Revenue</span><span><i class="r"></i>Expenses</span><span><i class="b"></i>Net</span><span><i class="a"></i>Pending (Rs thousand)</span></div></div>`};
const RV={m:'month',mo:'',d:'',f:'',t:''};
const revSel=()=>{const cc=FCLS(),P=cc?S.pays.filter(p=>payCls(p)==cc):S.pays,iso=x=>new Date(x).toISOString().slice(0,10),ad=(s,n)=>iso(Date.parse(s)+n*864e5),rg=(a,b)=>P.filter(p=>p.date>=a&&p.date<=b),N=(a,b)=>sum(rg(a,b),p=>p.amt),fm=s=>new Date(s+'T00:00:00Z').toLocaleDateString('en',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});let a,b,pa,pb,lb;
if(RV.m=='month'){const mo=RV.mo||mm(),y=+mo.slice(0,4),m=+mo.slice(5);a=mo+'-01';b=mo+'-'+String(new Date(Date.UTC(y,m,0)).getUTCDate()).padStart(2,'0');pa=iso(Date.UTC(y,m-2,1));pb=ad(a,-1);lb=new Date(Date.UTC(y,m-1,1)).toLocaleDateString('en',{month:'long',year:'numeric',timeZone:'UTC'})}
else if(RV.m=='day'){const d=RV.d||today();a=b=d;pa=pb=ad(d,-1);lb=fm(d)}
else{let f=RV.f||mm()+'-01',t=RV.t||today();if(f>t)[f,t]=[t,f];a=f;b=t;const n=Math.round((Date.parse(b)-Date.parse(a))/864e5)+1;pb=ad(a,-1);pa=ad(pb,-(n-1));lb=fm(a)+' - '+fm(b)}
const y=a.slice(0,4);const eom=m=>m+'-'+String(new Date(Date.UTC(+m.slice(0,4),+m.slice(5),0)).getUTCDate()).padStart(2,'0');
const ex=sum(S.exp.filter(e=>e.date>=a&&e.date<=b),e=>e.amount)+(RV.m=='day'?0:sum(S.payroll.filter(p=>p.month+'-01'>=a&&eom(p.month)<=b),p=>p.net));
const cur=N(a,b),cnt=rg(a,b).length;
return{cur,prev:N(pa,pb),cnt,lb,y,yr:N(y+'-01-01',y+'-12-31'),ex,net:cur-ex,avg:cnt?cur/cnt:0,cls:cc,pend:sum(cc?S.fees.filter(f=>stuCls(f.sid)==cc):S.fees,bal)}};
const IN=n=>(n<0?'-':'')+Math.round(Math.abs(n)).toLocaleString('en-IN')+'.00';
const clsCard=()=>{if(FCLS()){const c=FCLS(),L=S.students.filter(x=>x.cls==c).sort((a,b)=>(parseInt(a.roll)||999)-(parseInt(b.roll)||999)),td=S.att[today()]||{};return`<div class="card cls"><div class="rc-h"><h3>${esc(c)} - students</h3><a href="#students">View all</a></div><div class="cls-s"><b>${L.filter(x=>x.status=='Active').length}</b> active students</div>${L.map(x=>`<div class="cb"><span><b>${esc(x.name)}</b> <span class="mu">Roll ${esc(x.roll||'-')}${x.sec?' - '+esc(x.sec):''}</span></span><span style="margin-left:auto">${td[x.id]?badge(td[x.id]=='P'?'Present':td[x.id]=='A'?'Absent':td[x.id]=='T'?'Late':'Leave'):badge(x.status)}</span></div>`).join('')||'<p class="em">No students in this class.</p>'}</div>`}const ac=S.students.filter(s=>s.status=='Active'),ex=[...new Set(ac.map(s=>s.cls).filter(c=>c&&!CL.includes(c)))],ls=CL.concat(ex),rows=ls.map(c=>[c,ac.filter(s=>s.cls==c).length]),mx=Math.max(1,...rows.map(r=>r[1])),used=rows.filter(r=>r[1]).length;return`<div class="card cls"><div class="rc-h"><h3>Students by class</h3><a href="#students">View all</a></div><div class="cls-s"><b>${ac.length}</b> active students &middot; ${used} of ${ls.length} classes have students</div><div class="cls-g">${rows.map(r=>`<div class="cls-r${r[1]?'':' z'}"><span class="cls-n">${esc(r[0])}</span><span class="cls-b"><i style="width:${Math.round(r[1]/mx*100)}%"></i></span><b class="cls-c">${r[1]}</b></div>`).join('')}</div></div>`};
const revHero=()=>{const r=revSel(),ch=r.prev>0?(r.cur-r.prev)/r.prev*100:null,pill=ch==null?(r.cur>0?'No revenue in previous period':'No revenue yet'):(ch>=0?'+':'')+ch.toFixed(2)+'% vs previous period (PKR '+IN(r.prev)+')',mo=RV.mo||mm(),d=RV.d||today(),o=(v,t)=>`<option value="${v}"${RV.m==v?' selected':''}>${t}</option>`,
tl=(l,v,c='')=>`<div class="rvh-t ${c}"><i>${l}</i><b>${/^PKR /.test(String(v))?'<small>PKR</small><span>'+String(v).slice(4).replace(/^(.*?)(\.\d+)$/,'$1<em>$2</em>')+'</span>':v}</b></div>`;
return`<div class="card rvh"><div class="rvh-top"><div><div class="rvh-l">Revenue &middot; ${r.lb}${r.cls?' &middot; '+esc(r.cls):''} &middot; PKR</div><div class="rvh-n">PKR ${IN(r.cur)}</div></div><span class="rvh-p${ch!=null&&ch<0?' rvh-down':''}">${pill}</span></div>
<div class="rvh-g">${tl('Payments',r.cnt)}${tl('Average per payment','PKR '+IN(r.avg))}${r.cls?(()=>{const F2=S.fees.filter(f=>stuCls(f.sid)==r.cls),b=sum(F2,f=>+f.amount||0),pd=sum(F2,f=>+f.paid||0);return tl('Students',S.students.filter(x=>x.cls==r.cls&&x.status=='Active').length)+tl('Collection rate',(b?Math.round(pd/b*100):0)+'%')})():tl('Expenses (incl. salaries)','PKR '+IN(r.ex))+tl(r.net<0?'Net loss':'Net profit','PKR '+IN(r.net),r.net<0?'rvh-neg':'')}${tl('Pending fees (all time)','PKR '+IN(r.pend))}${tl('Year '+r.y+' revenue','PKR '+IN(r.yr))}</div>
<div class="rvh-ft"><span>Revenue = fee payments received in the selected period</span><div class="rvh-c"><select data-c="rvhm" aria-label="Revenue period">${o('month','Month')}${o('day','Single date')}${o('range','Date range')}</select>${RV.m=='month'?`<input type="month" data-c="rvh" data-k="mo" value="${mo}">`:RV.m=='day'?`<input type="date" data-c="rvh" data-k="d" value="${d}">`:`<input type="date" data-c="rvh" data-k="f" value="${RV.f||mo+'-01'}"><input type="date" data-c="rvh" data-k="t" value="${RV.t||today()}">`}</div></div></div>`};
const colw=(d,k,f=x=>x)=>{const n=d.length,mx=Math.max(1,...d.map(x=>x[1])),nm=mx<=4?4:Math.ceil(mx/4)*4;return`<div class="ac ${k}"><div class="ac-sc"><div class="ac-w" style="min-width:${n*50+44}px"><div class="ac-area"><div class="ac-y">${[100,75,50,25,0].map(t=>`<span style="bottom:${t}%">${f(Math.round(nm*t/100))}</span>`).join('')}</div><div class="ac-gl">${[0,25,50,75,100].map(t=>`<s style="bottom:${t}%"></s>`).join('')}</div><div class="ac-bars">${d.map((x,i)=>`<div class="ac-col ${x[2]||'g'}" style="--h:${Math.max(3,x[1]/nm*100)}%;--i:${i}" tabindex="0"><div class="ac-tip">${esc(x[3]||x[0]+': '+x[1])}</div><div class="ac-val">${f(x[1])}</div><div class="ac-bar"></div></div>`).join('')}</div></div><div class="ac-lbs">${d.map(x=>`<span>${esc(x[0])}</span>`).join('')}</div></div></div></div>`};
const bars=d=>d.length?colw(d,'sb'):'<p class="em">No data yet</p>';
const KF=x=>x>=1000?(x/1000).toFixed(x>=10000?0:1).replace('.0','')+'K':''+x;
const revFlow=(ms,vs)=>{const N=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],t=sum(vs,x=>x),b=vs.indexOf(Math.max(...vs)),nm=m=>N[+m.slice(5)-1];return`<div class="ac"><div class="ac-ch"><div class="ac-c cg"><i>6-month total</i><b>${money(t)}</b></div><div class="ac-c"><i>Monthly average</i><b>${money(t/vs.length)}</b></div><div class="ac-c cl"><i>Best month</i><b>${vs[b]?nm(ms[b]):'-'}</b></div></div>${colw(ms.map((m,i)=>[nm(m)+" '"+m.slice(2,4),vs[i],i==ms.length-1?'g':'a',nm(m)+': '+money(vs[i])]),'rf',KF)}</div>`};
const donut=p=>{const T=sum(p,x=>x[0]),t=Math.max(1,T),g=p.filter(x=>x[0]>0).length>1?5:0;let a=0;return`<div class="dn dn2"><svg viewBox="0 0 42 42" width="170"><circle cx="21" cy="21" r="15.9155" fill="none" stroke="var(--ln)" stroke-width="4"/>${p.map(x=>{if(!x[0])return'';const v=x[0]/t*100,L=Math.max(.1,v-g),s=`<circle class="bar" cx="21" cy="21" r="15.9155" fill="none" stroke="${x[1]}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${L} ${100-L}" stroke-dashoffset="${25-a-g/2}"><title>${x[2]}: ${x[0]}</title></circle>`;a+=v;return s}).join('')}<text class="dn-n" x="21" y="22.5" text-anchor="middle">${T}</text><text class="dn-s" x="21" y="27" text-anchor="middle">Total</text></svg><ul>${p.map(x=>`<li><i style="background:${x[1]}"></i>${x[2]}<b>${x[0]}</b></li>`).join('')}</ul></div>`};
const line=d=>{const id='l'+(CID++),n=d.length,m=Math.max(100,...d.map(x=>x[1])),p=d.map((x,i)=>[20+i*(260/Math.max(1,n-1)),128-x[1]/m*105]),pt=p.map(x=>x[0]+','+x[1]).join(' L');return`<svg viewBox="0 0 300 165" width="100%"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2563eb" stop-opacity=".3"/><stop offset="1" stop-color="#1d4ed8" stop-opacity="0"/></linearGradient></defs>${grid}<path class="ar" d="M${pt} L${p[n-1][0]},128 L${p[0][0]},128Z" fill="url(#${id})"/><path class="ln2" pathLength="1" d="M${pt}" fill="none" stroke="#2563eb" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${p.map((q,i)=>`<g class="dot"><circle cx="${q[0]}" cy="${q[1]}" r="5.5" fill="var(--cd)" stroke="#2563eb" stroke-width="3"><title>${d[i][0]}: ${d[i][1]}%</title></circle><text class="v dv" x="${q[0]}" y="${q[1]-12}" text-anchor="middle">${d[i][1]}%</text><text x="${q[0]}" y="150" text-anchor="middle">${d[i][0]}</text></g>`).join('')}</svg>`};
const stat=(i,l,v,s,c)=>{const vs=String(v),mm=vs.match(/^Rs (-?[\d,]+)$/),big=mm?`<small>Rs</small>${mm[1]}<em>.00</em>`:vs,pc=vs.match(/^(\d+(?:\.\d+)?)%$/),viz=pc?`<span class="kp-r" style="--p:${Math.min(100,+pc[1])}"></span>`:'';return`<div class="card kp"><div class="kp-h"><span class="kp-i">${ic(i)}</span><span class="kp-l">${l}</span></div><div class="kp-m"><div class="kp-n">${big}</div>${viz}</div><span class="kp-b ${c}" title="${esc(String(s))}">${s}</span></div>`};
const act=()=>S.students.filter(s=>s.status=='Active');
function dash(){const td=S.att[today()]||{},a=act().filter(s=>!FCLS()||s.cls==FCLS()),pr=a.filter(s=>td[s.id]=='P'||td[s.id]=='T').length,ab=a.filter(s=>td[s.id]=='A').length,marked=Object.keys(td).length>0,F=fin(),col=sum(S.pays.filter(p=>p.date==today()&&(!FCLS()||payCls(p)==FCLS())),p=>p.amt);
const days=[4,3,2,1,0].map(k=>{const d=new Date(Date.now()-k*864e5).toISOString().slice(0,10),v=Object.entries(S.att[d]||{}).filter(e=>!FCLS()||stuCls(e[0])==FCLS()).map(e=>e[1]);return[new Date(d).toLocaleDateString('en',{weekday:'short',timeZone:'UTC'}),v.length?Math.round(v.filter(x=>x=='P'||x=='T').length/v.length*100):0]});
const fs=S.fees.filter(f=>!FCLS()||stuCls(f.sid)==FCLS()).map(fst),sc=CL.map(c=>[c.replace('Class ','C'),S.students.filter(s=>s.cls==c&&s.status=='Active').length]);
const ini=n=>String(n||'?').trim().split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase(),dl=d=>d==today()?'Today':new Date(d).toLocaleDateString('en',{day:'numeric',month:'short',timeZone:'UTC'}),hr=new Date().getHours(),gr=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening',me0=(typeof SES=='function'&&SES())||{},
rp=S.pays.filter(p=>!FCLS()||payCls(p)==FCLS()).map((p,i)=>[p,i]).sort((x,y)=>x[0].date<y[0].date?1:x[0].date>y[0].date?-1:y[1]-x[1]).slice(0,5).map(x=>x[0]),
rpH=rp.map((p,i)=>{const f=S.fees.find(f=>f.id==p.fid),st=f&&S.students.find(s=>s.id==f.sid),nm=st?st.name:'Fee payment';return`<a class="rc-i" href="#fees"><span class="rc-a av${i%4}">${esc(ini(nm))}</span><span class="rc-t"><b>${esc(nm)}</b><small>${esc([st&&st.cls,p.mode,dl(p.date)].filter(Boolean).join(' \u00b7 '))}</small></span><span class="rc-v">+${money(p.amt)}</span></a>`}).join('')||'<p class="em">No payments yet.</p>',
nsH=S.students.filter(x=>!FCLS()||x.cls==FCLS()).slice(-5).reverse().map((s,i)=>`<a class="rc-i" href="#students"><span class="rc-a av${(i+2)%4}">${esc(ini(s.name))}</span><span class="rc-t"><b>${esc(s.name)}</b><small>${esc([s.cls,s.adm?'Adm '+s.adm:''].filter(Boolean).join(' \u00b7 '))}</small></span><span class="rc-s ${s.status=='Active'?'on':''}">${esc(s.status||'')}</span></a>`).join('')||'<p class="em">No students yet.</p>',
qa=[['#attendance','att','Attendance','qa0'],['#fees','fee','Collect fee','qa1'],['#logins','rol','Logins','qa2'],['#whatsapp','wai','Reminders','qa3']].map(x=>`<a class="qa-i ${x[3]}" href="${x[0]}"><span>${ic(x[1])}</span><b>${x[2]}</b></a>`).join('');
return`<div class="dsh"><div class="hm"><div class="hm-t"><span class="hm-av">${esc(ini(me0.name||S.set.name))}</span><div><small>${gr} \ud83d\udc4b</small><h2>${esc(me0.name||'Admin')}</h2><p>${esc(S.set.name)} \u00b7 Session ${esc(S.set.session)}</p></div></div><div class="qa">${qa}</div></div>
${FCHIPS('fin',FNOTE())}${revHero()}<div class="g4">${stat('stu','Total students',S.students.filter(x=>!FCLS()||x.cls==FCLS()).length,a.length+' active','c-b')}${stat('tea','Total teachers',S.staff.filter(s=>s.role=='Teacher'&&s.status=='Active').length,'Active teachers','c-b')}${FCLS()?stat('cap','Class',esc(FCLS()),a.length+' active students','c-b'):stat('cap','Total classes',CL.length,CL.filter(c=>S.students.some(s=>s.cls==c&&s.status=='Active')).length+' with students','c-b')}${stat('att','Present today',marked?pr:'-',marked?'Absent: '+ab:'Not marked yet','c-g')}${stat('fee','Collected today',money(col),'Pending '+money(F.pend),'c-b')}</div>
${clsCard()}
<div class="two rcw"><div class="card rc"><div class="rc-h"><h3>Recent payments</h3><a href="#fees">View all</a></div>${rpH}</div><div class="card rc"><div class="rc-h"><h3>New students</h3><a href="#students">View all</a></div>${nsH}</div></div>
<div class="two"><div class="card"><h3>Fee status</h3>${donut([[fs.filter(x=>x=='Paid').length,'#2563eb','Paid'],[fs.filter(x=>x=='Partial'||x=='Unpaid').length,'#93c5fd','Unpaid / partial'],[fs.filter(x=>x=='Overdue').length,'#fb7185','Overdue']])}</div><div class="card"><h3>Attendance, last 5 days (%)</h3>${line(days)}</div></div></div>`}
const tg=a=>a=='def'?act().filter(s=>S.fees.some(f=>f.sid==s.id&&fst(f)=='Overdue')):a=='abs'?act().filter(s=>(S.att[today()]||{})[s.id]=='A'):act();
function wa(){const L=(k,t)=>`<label class="sw"><input type="checkbox" data-c="rule" data-r="${k}" ${S.rules[k]?'checked':''}><span></span>${t}</label>`;
return`<div class="two"><div class="card"><h3>Automatic rules</h3>${L('due','Remind the day after the due date if fee is unpaid')}${L('abs','Alert parents when a student is marked absent')}${L('rcpt','Send a receipt when a payment is recorded')}<p class="mu">Reminders stop on their own once a fee is fully paid.</p><button class="bt blue" data-a="wrun">${ic('send')}Run reminders now</button></div>
<div class="card"><h3>Send a message</h3><label>Send to<select id="wa-aud">${[['def','Parents with overdue fees'],['abs','Parents of students absent today'],['all','All active parents'],['num','Any other WhatsApp number']].map(x=>`<option value="${x[0]}"${W.aud==x[0]?' selected':''}>${x[1]}</option>`).join('')}</select></label><label>Other number (used when you choose "Any other WhatsApp number")<input id="wa-no" placeholder="03xx xxxxxxx or 923xx xxxxxxx" value="${esc(W.no||'')}"></label><label>Template<select data-c="wt">${Object.entries(TPL).map(([k,v])=>`<option value="${k}"${W.tpl==k?' selected':''}>${v[0]}</option>`).join('')}</select></label><label>Message<textarea id="wa-tx" rows="4">${esc(W.text)}</textarea></label><p class="mu">Use {g} for guardian, {name} for student, {amt} for amount due. Every message opens in WhatsApp with the number and text ready: press Send inside WhatsApp. Fully automatic sending needs the WhatsApp Business API on a server.</p><button class="bt wa" data-a="wsend">${WAI}Send on WhatsApp</button></div></div>`+crud('msgs')}
function att(){const d=A.d,day=S.att[d]||{},L=S.students.filter(s=>s.cls==A.c&&s.status=='Active'),n=x=>L.filter(s=>day[s.id]==x).length,mk=(s,x,l)=>`<button class="ap ${day[s.id]==x?'on '+x:''}" data-a="mk" data-k="${s.id}" data-id="${x}">${l}</button>`;
const rep=CL.map(c=>{let p=0,t=0;Object.keys(S.att).filter(x=>x.slice(0,7)==mm()).forEach(x=>S.students.filter(s=>s.cls==c).forEach(s=>{const m=S.att[x][s.id];if(m){t++;if(m=='P'||m=='T')p++}}));return[c,t?Math.round(p/t*100):0]});
return`<div class="g4">${stat('chk','Present',n('P'),'In '+A.c,'c-g')}${stat('del','Absent',n('A'),'Parents alerted on save','c-r')}${stat('tim','Late',n('T'),'Marked late','c-b')}${stat('rep','On leave',n('L'),'Approved leave','c-b')}</div>
<div class="card" style="margin-bottom:18px"><div class="tb"><label style="margin:0">Date<input type="date" value="${d}" data-c="ad"></label><label style="margin:0">Class<select data-c="ac">${CL.map(c=>`<option${c==A.c?' selected':''}>${c}</option>`).join('')}</select></label><button class="bt gh" data-a="allp" style="margin-left:auto">Mark all present</button><button class="bt" data-a="savea" style="margin-left:0">${ic('send')}Save and alert parents</button></div><div class="tw"><table><thead><tr><th>Adm No</th><th>Student</th><th>Mark</th></tr></thead><tbody>${L.map(s=>`<tr><td>${s.adm}</td><td>${esc(s.name)}</td><td>${mk(s,'P','Present')}${mk(s,'A','Absent')}${mk(s,'L','Leave')}${mk(s,'T','Late')}</td></tr>`).join('')||'<tr><td colspan="3" class="em">No active students in this class.</td></tr>'}</tbody></table></div></div>
<div class="card"><h3>Class-wise attendance this month (%)</h3>${attChart(rep.map(x=>[x[0].replace('Class ','C'),x[1]]))}</div>`}
function payr(){const mo=window.PMO||mm(),L=S.staff.filter(s=>s.status=='Active'),pd=s=>S.payroll.some(p=>p.sid==s.id&&p.month==mo);
return`<div class="card" style="margin-bottom:18px"><div class="tb"><h3>Salaries for ${mo}</h3><label style="margin:0 0 0 auto;display:flex;align-items:center;gap:6px;font-weight:600">Month<input type="month" data-pm="1" value="${mo}" style="width:auto;margin:0"></label><button class="bt" data-a="payall">Pay all pending</button></div><div class="tw"><table><thead><tr><th>Employee</th><th>Role</th><th>Basic</th><th>Allowances</th><th>Deductions</th><th>Net pay</th><th>Status</th><th></th></tr></thead><tbody>${L.map(s=>`<tr><td>${esc(s.name)}</td><td>${esc(s.role)}</td><td>${money(s.salary)}</td><td>${money(s.allow)}</td><td>${money(s.ded)}</td><td><b>${money(PN(s))}</b></td><td>${badge(pd(s)?'Paid':'Pending')}</td><td class="ac"><button class="bt sm blue" data-a="slip" data-id="${s.id}">Salary slip</button>${pd(s)?'':`<button class="bt sm" data-a="payone" data-id="${s.id}">Pay</button>`}</td></tr>`).join('')}</tbody></table></div><p class="mu">Edit allowances, advance and deductions in Teachers and Staff.</p></div>
<div class="card"><h3>Payment history <span class="mu" style="font-weight:500">for ${mo}</span> <button class="bt sm o" data-pm="all" type="button" style="margin-left:8px">${window.PMALL?'Show selected month':'Show all months'}</button></h3>${S.payroll.filter(p=>window.PMALL||p.month==mo).slice().reverse().map(p=>`<div class="cb"><span>${esc(stn(p.sid))}</span><span class="mu" style="margin:0 0 0 auto">${p.month}</span><b>${money(p.net)}</b></div>`).join('')||'<p class="em">No salaries paid yet.</p>'}</div>`}
function par(){const gs=[...new Set(S.students.map(s=>s.guardian))];if(!gs.length)return'<div class="card em">No students yet.</div>';if(SES().role=='parent')P.g=SES().g;else if(!gs.includes(P.g))P.g=gs[0];const kids=S.students.filter(s=>s.guardian==P.g);
return(SES().role=='parent'?`<div class="hero"><div><h2>Welcome, ${esc(P.g)}</h2><p>Fees, attendance, results and timetable of your child</p></div></div>`:`<div class="card" style="margin-bottom:18px"><label style="margin:0">Previewing parent portal as<select data-c="pg">${gs.map(g=>`<option${g==P.g?' selected':''}>${esc(g)}</option>`).join('')}</select></label></div>`)+kids.map(s=>{let p=0,t=0;Object.values(S.att).forEach(d=>{if(d[s.id]){t++;if(d[s.id]=='P'||d[s.id]=='T')p++}});const ex=rcPub(s);
return`<div class="two"><div class="card"><h3>${esc(s.name)} (${s.cls})</h3><p class="mu">Attendance</p><div class="pb"><div style="width:${t?p/t*100:0}%"></div></div><b>${t?Math.round(p/t*100):0}%</b> over ${t} days<h3 style="margin-top:16px">Fees</h3>${S.fees.filter(f=>f.sid==s.id).map(f=>`<div class="cb frw"><div class="fr-m"><b>${esc(f.month)}</b><small>${money(bal(f))} due</small></div><div class="fr-a">${badge(fst(f))}<button class="bt sm blue" data-a="chl" data-id="${f.id}">Challan</button></div></div>`).join('')||'<p class="em">No fees.</p>'}</div>
<div class="card"><h3>Results</h3>${ex.map(e=>`<div class="cb"><span>${esc(e.subject)} (${esc(e.test)})</span><span class="mu" style="margin:0 0 0 auto">${e.marks}/${e.total}</span>${badge(gr(e.marks/e.total*100))}</div>`).join('')||'<p class="em">No results yet.</p>'}</div></div>${ttGrid(s.cls,1)}`}).join('')+`<div class="card"><h3>Announcements and messages</h3>${annTop()}${S.msgs.filter(m=>m.to==P.g).slice(0,5).map(m=>`<div class="cb">${ic('wa')}<div>${esc(m.text)}<div class="mu" style="margin:0">${m.time}</div></div></div>`).join('')||'<p class="em">No messages yet.</p>'}</div>`}

const TPM=MOD.filter(m=>!['parents','roles','setup'].includes(m[0])),TPDEF=(t,m)=>(S.roles[t.role]||[]).includes(m)||(m=='homework'&&['Teacher','Principal'].includes(t.role)),TPEFF=(t,m)=>Array.isArray(t.perms)?t.perms.includes(m):TPDEF(t,m),tpIsCT=t=>t.cls&&t.cls!='None';
function TPX(){const T=(S.staff||[]).filter(x=>x.role=='Teacher'&&x.status=='Active');
const rows=CL.map(c=>{const ct=T.filter(t=>t.cls==c),subs=[...new Set(S.tt.filter(x=>x.cls==c).map(x=>x.subject+'|'+x.teacher))].map(z=>z.split('|'));return`<tr><td class="ttl">${c}</td><td class="wd">${ct.length?ct.map(t=>`<b>${esc(t.name)}</b>${t.csec?' ('+esc(t.csec)+')':''}`).join(', '):'<span class="mu">Not assigned</span>'}</td><td class="wd">${subs.length?subs.map(z=>`<div style="font-weight:500">${esc(z[0])}: <b>${esc(z[1])}</b></div>`).join(''):'<span class="mu">No subject teachers in timetable</span>'}</td></tr>`}).join('');
return`<div class="card" style="margin-bottom:18px"><h3>Teacher assignment</h3><p class="mu">Class Teacher aur har subject ka teacher yahan nazar aata hai. Class Teacher / Subject set karne ke liye Teachers &amp; Staff mein edit karein.</p><div class="tw"><table><thead><tr><th>Class</th><th>Class Teacher</th><th>Subject teachers</th></tr></thead><tbody>${rows}</tbody></table></div></div>
<div class="card" style="margin-bottom:18px"><h3>Individual teacher permissions</h3><p class="mu">Admin har teacher ke liye apni marzi se options enable ya disable kar sakta hai. Jo tick hoga wohi teacher ke portal ke menu mein dikhega.</p>${T.length?T.map(t=>`<div class="ptm-c"><div class="ptm-h"><div class="ptm-t"><b>${esc(t.name)}</b><span class="mu">${tpIsCT(t)?'Class Teacher - '+esc(t.cls+(t.csec?' - '+t.csec:'')):'Subject Teacher'+(t.subject?' - '+esc(t.subject):'')}${Array.isArray(t.perms)?' &middot; (custom)':' &middot; (role default)'}</span></div><button class="bt sm" data-a="tpreset" data-id="${t.id}">Reset to default</button></div><div class="ptm-g">${TPM.map(m=>`<label class="ptm-l"><input type="checkbox" style="accent-color:var(--r)" data-c="tperm" data-id="${t.id}" data-m="${m[0]}" ${TPEFF(t,m[0])?'checked':''}>${m[2]}</label>`).join('')}</div></div>`).join(''):'<p class="em">Koi active teacher nahi hai.</p>'}</div>`}
function rol(){return TPX()+rol0()}
function rol0(){const R=Object.keys(S.roles);return`<div class="card" style="margin-bottom:18px"><h3>Module permissions</h3><div class="tw perm"><table><thead><tr><th>Module</th>${R.map(r=>`<th>${r}</th>`).join('')}</tr></thead><tbody>${MOD.filter(m=>m[0]!='xfees').map(m=>`<tr><td class="ttl">${m[2]}</td>${R.map(r=>`<td><input type="checkbox" style="accent-color:var(--r)" data-c="perm" data-r="${r}" data-m="${m[0]}" ${S.roles[r].includes(m[0])?'checked':''} ${r=='Super Admin'?'disabled':''}></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
<div class="two"><div class="card"><h3>Activity log</h3>${S.log.slice(0,8).map(l=>`<div class="cb"><span>${esc(l.t)}</span><span class="mu" style="margin:0 0 0 auto">${l.time}</span></div>`).join('')||'<p class="em">No activity yet.</p>'}</div><div class="card"><h3>Login history</h3>${S.logins.slice(0,6).map(l=>`<div class="cb"><span>${esc(l.r||"Admin")}</span><span class="mu" style="margin:0 0 0 auto">${l.t||l}</span></div>`).join('')}</div></div>`}
const FONTS=[['Inter','Inter + Plus Jakarta Sans (default)'],['Nunito','Nunito'],['Montserrat','Montserrat'],['Lato','Lato'],['Roboto','Roboto'],['Playfair Display','Playfair Display (classic)'],['Merriweather','Merriweather (serif)']],
THM=[['Ocean Blue','#1d4ed8','#0b2a6b'],['Emerald','#059669','#064e3b'],['Royal Purple','#2563eb','#3b0764'],['Maroon','#be123c','#4c0519'],['Orange','#ea580c','#7c2d12'],['Teal','#0d9488','#134e4a'],['Black Gold','#b45309','#1c1917']],
HXA=(h,a)=>{h=String(h||'#000000').replace('#','');return'rgba('+parseInt(h.slice(0,2),16)+','+parseInt(h.slice(2,4),16)+','+parseInt(h.slice(4,6),16)+','+a+')'},
FNTL=f=>{if(!f||f=='Poppins'||f=='Inter')return;let l=document.getElementById('thf');if(!l){l=document.createElement('link');l.id='thf';l.rel='stylesheet';document.head.appendChild(l)}l.href='https://fonts.googleapis.com/css2?family='+encodeURIComponent(f).replace(/%20/g,'+')+':wght@400;500;600;700&display=swap'},
IMGRS=(file,w,cb,ty)=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,w/im.width),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);UPIMG(c.toDataURL(ty||'image/jpeg',.72),'brand').then(cb).catch(e=>toast('Image upload failed: '+e.message))};im.src=r.result};r.readAsDataURL(file)};
function BRANDUI(set,after){const m=$('#md');m.hidden=false;const t=Object.assign({c1:'#1d4ed8',c2:'#0b2a6b',font:'Inter',bg:'',logo:'',dim:60,blur:1},set.theme||{});
m.innerHTML=`<form class="mb"><h3>Customize school look</h3><p class="mu">Pick a ready theme or choose your own colours, font and login background.</p>
<div style="display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 12px">${THM.map(p=>`<button type="button" class="bt gh sm" data-th="${p[1]},${p[2]}"><i style="width:14px;height:14px;border-radius:50%;background:linear-gradient(135deg,${p[1]},${p[2]})"></i>${p[0]}</button>`).join('')}</div>
<div style="display:flex;gap:12px"><label style="flex:1">Main colour<input type="color" name="c1" value="${t.c1}" style="height:42px;padding:3px"></label><label style="flex:1">Dark colour<input type="color" name="c2" value="${t.c2}" style="height:42px;padding:3px"></label></div>
<label>Font<select name="font">${FONTS.map(x=>`<option value="${x[0]}"${x[0]==t.font?' selected':''}>${x[1]}</option>`).join('')}</select></label>
<label>School logo (square, PNG or JPG)<input type="file" name="logof" accept="image/*"></label><div style="margin:-4px 0 8px"><button type="button" class="bt gh sm" id="thx">Remove logo</button></div><label>Background image (optional) - use a wide, bright photo of your school<input type="file" name="bgf" accept="image/*"></label><label>Image darkness<input type="range" name="dim" min="20" max="85" value="${t.dim==null?60:t.dim}" style="padding:0"></label><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="soft" ${t.blur==null||t.blur?'checked':''} style="width:auto">Soften image with a light blur (recommended)</label>
<div id="thv" style="margin:12px 0;border-radius:16px;padding:22px 16px;color:#fff;text-align:center"><img id="thl" alt="" style="display:none;width:54px;height:54px;object-fit:contain;background:#fff;border-radius:14px;padding:5px;margin:0 auto 8px"><b style="font-size:18px" id="thn"></b><div style="font-size:13px;opacity:.9;margin-top:4px">Preview of your portal look</div></div>
<div class="ra"><button type="button" class="bt gh" data-a="close">Cancel</button><button type="button" class="bt gh" id="thr">Reset</button><button class="bt">Save</button></div></form>`;
const fm=m.querySelector('form'),pv=()=>{t.c1=fm.c1.value;t.c2=fm.c2.value;t.font=fm.font.value;t.dim=+fm.dim.value;t.blur=fm.soft.checked?1:0;FNTL(t.font);const v=$('#thv');v.style.background=(t.bg?'linear-gradient(180deg,'+HXA(t.c2,Math.min(.95,t.dim/100+.1))+','+HXA(t.c2,t.dim/100*.8)+'),url('+t.bg+') center/cover':'linear-gradient(135deg,'+t.c1+','+t.c2+')');v.style.fontFamily='"'+t.font+'",sans-serif';$('#thn').textContent=set.name;const li=$('#thl');li.style.display=t.logo?'block':'none';if(t.logo)li.src=t.logo};pv();
fm.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{const a=b.dataset.th.split(',');fm.c1.value=a[0];fm.c2.value=a[1];pv()});
['c1','c2','font','dim','soft'].forEach(k=>fm[k].oninput=pv);
fm.logof.onchange=()=>{const x=fm.logof.files[0];if(x)IMGRS(x,256,d=>{t.logo=d;pv()},'image/png')};$('#thx').onclick=()=>{t.logo='';fm.logof.value='';pv()};fm.bgf.onchange=()=>{const x=fm.bgf.files[0];if(x)IMGRS(x,1600,d=>{t.bg=d;pv()})};
$('#thr').onclick=()=>{delete set.theme;m.hidden=true;after('reset')};
fm.onsubmit=e=>{e.preventDefault();pv();set.theme={c1:t.c1,c2:t.c2,font:t.font,bg:t.bg||'',logo:t.logo||'',dim:t.dim,blur:t.blur};m.hidden=true;after('save')}}
function BGCSS(t,c1,c2){const d=(t.dim==null?60:t.dim)/100,bl=(t.blur==null||t.blur)?4:0,u='url('+t.bg+')';
return '#lgn{background:'+c2+'!important}'
+'#lgn::before{content:"";position:fixed;inset:-20px;z-index:-1;background:'+u+' center/cover no-repeat;filter:blur('+bl+'px) saturate(1.1);transform:scale(1.04)}'
+'#lgn::after{content:"";position:fixed;inset:0;z-index:-1;background:radial-gradient(120% 90% at 50% 0%,'+HXA(c1,d*.55)+',transparent 60%),linear-gradient(180deg,'+HXA(c2,Math.min(.95,d+.1))+','+HXA(c2,d*.8)+' 50%,'+HXA(c2,Math.min(.95,d+.15))+')}'
+'#lgn .lf{background:rgba(255,255,255,.93)!important;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:0 30px 80px rgba(0,0,0,.4)!important;border:1px solid rgba(255,255,255,.6)}'
+'#lgn .pc{background:rgba(255,255,255,.13)!important;color:#fff!important;border:1px solid rgba(255,255,255,.3);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 18px 40px rgba(0,0,0,.28)!important}#lgn .pc b{color:#fff!important}#lgn .pc span{color:rgba(255,255,255,.82)!important}'
+'#lgn .lw h1{text-shadow:0 4px 24px rgba(0,0,0,.45)}'
+'.app .hero{background:linear-gradient(110deg,'+HXA(c2,.92)+','+HXA(c1,.62)+'),'+u+' center/cover no-repeat!important}'}
function THEME(){let st=document.getElementById('thm');const t=(typeof S!='undefined'&&S&&S.set&&S.set.theme)||null;if(!t){if(st)st.remove();return}
if(!st){st=document.createElement('style');st.id='thm';document.head.appendChild(st)}
const c1=t.c1||'#1d4ed8',c2=t.c2||'#0b2a6b',f=t.font||'Inter';FNTL(f);
st.textContent='.app,#lgn,#md{--b:'+c1+';--b2:'+c2+'}'
+((f&&f!='Poppins'&&f!='Inter')?'.app,.app *,#lgn,#lgn *,#md,#md *{font-family:"'+f+'",system-ui,sans-serif!important}':'')
+'.app main .bt:not(.gh):not(.o):not(.wa),#lgn .bt:not(.gh):not(.o):not(.wa),#md .bt:not(.gh):not(.o):not(.wa){background:linear-gradient(135deg,'+c1+','+c2+')}'
+'.app .hero .bt,.app aside .bt,.app .lo .bt,.app .lo button{background:#fff!important;color:'+c2+'!important;box-shadow:none!important;text-shadow:none!important;opacity:1!important}'
+(t.logo?'.app .lg i,#lgn .lg i{background:#fff url('+t.logo+') center/76% no-repeat!important}.app .lg i svg,#lgn .lg i svg{opacity:0!important}':'')
+(t.bg?BGCSS(t,c1,c2):'#lgn{background:linear-gradient(160deg,'+c2+','+c1+')!important}')}
function setup(){const s=S.set,th=s.theme||{c1:"#1d4ed8",c2:"#0b2a6b",font:"Inter"};return`<div class="card" style="margin-bottom:18px"><div class="tb"><h3>School look and branding</h3><button class="bt" data-a="ebrand">${ic("edit")}Customize</button></div><div class="cb"><span>Colours</span><b style="margin-left:auto;display:flex;gap:6px"><i style="width:22px;height:22px;border-radius:50%;background:${th.c1}"></i><i style="width:22px;height:22px;border-radius:50%;background:${th.c2}"></i></b></div><div class="cb"><span>Font</span><b style="margin-left:auto">${esc(th.font||"Inter")}</b></div><div class="cb"><span>School logo</span><b style="margin-left:auto">${th.logo?"Uploaded":"Default"}</b></div><div class="cb"><span>Login background</span><b style="margin-left:auto">${th.bg?"Custom image":"Default"}</b></div><div class="mu" style="margin-top:8px">Your colours, font and background apply to the admin, employee, parent and student portals.</div></div><div class="two"><div class="card"><div class="tb"><h3>School profile</h3><button class="bt" data-a="eset">${ic('edit')}Edit</button></div><div class="cb"><span>School name</span><b style="margin-left:auto">${esc(s.name)}</b></div><div class="cb"><span>Academic session</span><b style="margin-left:auto">${esc(s.session)}</b></div><div class="cb"><span>Fee due day of month</span><b style="margin-left:auto">${s.dueDay}</b></div><div class="cb"><span>Late fine</span><b style="margin-left:auto">${money(s.fine)}</b></div><div class="cb"><span>WhatsApp API key</span><b style="margin-left:auto">${s.api?'Configured':'Not set'}</b></div></div>
<div class="card"><h3>Security</h3><label class="sw"><input type="checkbox" data-c="tfa" ${s.tfa?'checked':''}><span></span>Require two-factor authentication at login</label><div class="tb" style="margin-top:12px"><button type="button" class="bt blue" data-a="mypw" style="margin-left:0">${ic('lock')}Change password</button></div><p class="mu">Login, passwords and 2FA are enforced once this system is connected to your server.</p></div></div>
<div class="card"><h3>Backup and restore</h3><div class="tb"><button class="bt blue" data-a="bkup" style="margin-left:0">Create backup</button><button class="bt gh" data-a="rest" style="margin-left:0">Restore from text</button><button class="bt gh" data-a="rst" style="margin-left:0">Reset demo data</button></div><textarea id="bk" rows="5" placeholder="Backup text appears here. Paste a backup here to restore."></textarea>${CBKHTML()}</div>`}
function ttGrid(cls,ro){const per=Math.max(6,...S.tt.map(x=>+x.period||0));return(cls?[cls]:CL).map(c=>`<div class="card" style="margin-bottom:18px"><h3>${esc(c)} timetable</h3><div class="tw"><table class="tt"><thead><tr><th>Period</th>${DAYS.map(d=>`<th>${d.slice(0,3)}</th>`).join('')}</tr></thead><tbody>${Array.from({length:per},(_,i)=>`<tr><td><b>${i+1}</b></td>${DAYS.map(d=>{const x=S.tt.find(t=>t.cls==c&&t.day==d&&t.period==i+1);return x?`<td class="slot on"${ro?'':` data-a="edit" data-k="timetable" data-id="${x.id}" title="Click to edit"`}><b>${esc(x.subject)}</b><small>${esc(x.teacher)}${x.subst?' (sub)':''}</small></td>`:`<td class="slot"${ro?'':` data-a="addslot" data-k="${c}|${d}|${i+1}" title="Add period"`}><span>${ro?'-':'+'}</span></td>`}).join('')}</tr>${i==2?'<tr class="brk"><td colspan="7">BREAK</td></tr>':''}`).join('')}</tbody></table></div></div>`).join('')}
function ensure(){S.auth=S.auth||{admin:{u:'admin',p:'admin123'}};(S.staff||[]).forEach(s=>{s.user=s.user||'EMP-'+(s.id<1000?100+s.id:String(s.id).slice(-4));if(LOC)s.pass=s.pass||'emp123'});(S.students||[]).forEach(s=>{if(LOC){s.spass=s.spass||'stud123';s.ppass=s.ppass||'parent123'}if(!String(s.roll||'').trim())s.roll=nextRoll(s.cls,s.id,s.sec)})}
let MS=null;const SES=()=>{try{const v=JSON.parse(sessionStorage.getItem('ls_ses'));if(v)return v}catch(e){}return MS||{}},setSES=v=>{MS=v;try{v?sessionStorage.setItem('ls_ses',JSON.stringify(v)):sessionStorage.removeItem('ls_ses')}catch(e){}};
const HINT=!!(TNT()||{}).demo,PORT={admin:['Admin Portal','set','Full control of the school','Username'],employee:['Employee Portal','tea','Teachers and staff','Username'],parent:['Parent Portal','par','Fees, attendance and results','Username'],student:['Student Portal','cap','Attendance, results and timetable','Username']};
const EX=[['me','tea','My Profile','Your details, salary and reports'],['student','stu','My Portal','Attendance, fees and results'],['announce','ann','Announcements','Notices and updates from the school'],['complaints','cmp','Complaints','Complaints, replies and follow-up'],['logins','rol','Portal Logins','Usernames and passwords for every portal']];
function nav(u){if(u.role=='admin')return[MOD[0]].concat(EX.filter(x=>x[0]=='announce'||x[0]=='complaints'),MOD.slice(1),EX.filter(x=>x[0]=='logins'));if(u.role=='parent'||u.role=='student'){const T=[['pfee','fee','Fees','Challans and payments'],['patt','att','Attendance','Attendance record'],['pres','res','Results','Marks and grades'],['phw','hwk','Homework','Homework and assignments'],['ptt','tim','Timetable','Weekly class timetable']];return[u.role=='parent'?['parents','home','Parent Portal','Fees, attendance, results and timetable']:['student','home','My Portal','Attendance, fees and results']].concat(EX.filter(x=>x[0]=='announce'||(u.role=='parent'&&x[0]=='complaints')),T)}if(u.role=='employee'){const s=S.staff.find(x=>x.id==u.id);if(!s)return[];const r=s.role,cp=Array.isArray(s.perms)?s.perms:null,ok=m=>cp?(cp.includes(m[0]=='xfees'?'fees':m[0])&&!['parents','roles','setup'].includes(m[0])):((S.roles[r]||[]).includes(m[0]=='xfees'?'fees':m[0])||(m[0]=='homework'&&['Teacher','Principal'].includes(r))||(m[0]=='approvals'&&r=='Principal'))&&!['parents','roles','setup'].includes(m[0])&&!(m[0]=='dashboard'&&!['Principal','Accountant'].includes(r))&&!(m[0]=='reports'&&r!='Principal');if(r=='Accountant')return ACN.concat(EXE(r),MOD.filter(m=>ok(m)&&m[0]!='dashboard'));return EXE(r).concat(MOD.filter(ok))}return[]}
function auth(r,u,p){const L=x=>String(x||'').toLowerCase();if(r=='admin')return S.auth.admin.u==u&&S.auth.admin.p==p?{role:'admin',name:'Administrator'}:null;
if(r=='employee'){const s=S.staff.find(x=>UEQ(x.user,u)&&x.pass==p&&x.status=='Active');return s?{role:'employee',id:s.id,name:s.name}:null}
if(r=='parent'){const s=S.students.find(x=>intl(x.phone)==intl(u)&&x.ppass==p&&x.status=='Active');return s?{role:'parent',g:s.guardian,ph:s.phone,name:s.guardian}:null}
const s=S.students.find(x=>UEQ(x.adm,u)&&x.spass==p&&x.status=='Active');return s?{role:'student',id:s.id,name:s.name}:null}
const PQD=[['admin','Admin','Full school control, roll nos & logins','<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>'],['employee','Teachers','Update students with their roll no','<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>'],['parent','Parents','Follow every child\'s progress live','<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>'],['student','Students','Results, attendance & notices','<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>']];
const PCN={admin:['Admin Portal','Full control of the school','<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'],employee:['Employee Portal','Teachers and staff','<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>'],parent:['Parent Portal','Fees, attendance and results','<circle cx="9" cy="7" r="3.2"/><path d="M3 21v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1"/><circle cx="17.5" cy="8.5" r="2.2"/><path d="M17 14.2a4 4 0 0 1 4 3.8v1"/>'],student:['Student Portal','Attendance, results and timetable','<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>']};
function lgin(){try{THEME()}catch(e){}const d=$('#lgn'),m=/^(admin|employee|parent|student)-login$/.exec(location.hash.slice(1)),r=m&&m[1];d.hidden=false;document.querySelector('.app').style.display='none';
if(!r){d.innerHTML=`<div class="lw"><div class="lg" style="justify-content:center"><i>${ic('cap')}</i></div><h1>${esc(S.set.name)}</h1><p>Choose your portal to sign in</p><div class="pqg">${PQD.map(x=>`<a class="pq pq-${x[0]}" href="#${x[0]}-login"><span class="pq-a" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span><span class="pq-i"><svg viewBox="0 0 24 24" aria-hidden="true">${x[3]}</svg></span><b>${x[1]}</b><span class="pq-s">Sign in <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span><span class="pq-w" aria-hidden="true"><svg viewBox="0 0 24 24">${x[3]}</svg></span></a>`).join('')}</div><p style="margin-top:22px"><button class="bt o" style="color:#fff" data-a="exit">Back to ESMOS</button></p></div>`;return}
const p=PORT[r],dm={admin:S.auth.admin.u+' / '+S.auth.admin.p,employee:((S.staff[0]||{}).user||'')+' / emp123',parent:((S.students[0]||{}).phone||'')+' / parent123',student:((S.students[0]||{}).adm||'')+' / stud123'}[r];
d.innerHTML=`<form class="lf" id="lf" data-r="${r}"><div class="lg" style="color:var(--tx)"><i style="background:var(--bg)">${ic('cap')}</i><div>${esc(S.set.name)}<small>${p[0]}</small></div></div><h3>${p[0]} login</h3><label>${!LOC&&r=='admin'?'Email':p[3]}<input name="u" autocomplete="username" value="${HINT?esc(dm.split(' / ')[0]):''}" required></label><label>Password<input name="p" type="${HINT?'text':'password'}" autocomplete="current-password" value="${HINT?esc(dm.split(' / ')[1]||''):''}" required></label><div class="er" id="er"></div><button class="bt" style="width:100%;justify-content:center">Sign in</button>${!LOC&&r=='admin'?'<button type="button" id="upb" class="bt o" style="width:100%;justify-content:center;margin-top:8px">First time? Create my password</button>':''}${HINT&&r=='employee'?'<div style="margin-top:14px;padding-top:12px;border-top:1px dashed #cbd5e1;text-align:center"><div class="mu" style="margin-bottom:8px">Demo quick login</div>'+['Teacher','Accountant','Principal'].map(x=>{const t=S.staff.find(y=>y.role==x);return t?'<button type="button" class="bt sm" style="margin:2px" data-dl="'+esc(t.user)+'|'+esc(t.pass)+'">'+x+'</button>':''}).join('')+'</div>':''}<p class="mu" style="text-align:center"><a href="#login">All portals</a></p></form>`}
function me(){const s=S.staff.find(x=>x.id==SES().id);if(!s)return'<div class="card em">Account not found.</div>';const R=S.reports.filter(r=>r.staff==s.id),pay=S.payroll.filter(p=>p.sid==s.id).slice(-4).reverse(),cls=[...new Set(S.tt.filter(t=>t.teacher==s.name).map(t=>t.cls))];
return`<div class="hero"><div class="hv"><span class="hv-a">${esc(String(s.name).replace(/^(ms|mr|mrs|miss|dr|sir)\.?\s+/i,'').split(/\s+/).map(w=>w[0]||'').slice(0,2).join('').toUpperCase())}</span><div><small class="hv-k">Teacher portal</small><h2>Welcome, ${esc(s.name)}</h2><p>${esc(s.role)} - ${esc(s.subject)}</p></div></div><div class="hv-b"><button class="bt" data-a="myrep">${ic('rep')}Submit weekly report</button><button class="bt" data-a="slip" data-id="${s.id}">${ic('pay')}Salary slip</button></div></div><div class="g4">${stat('pay','Net monthly pay',money(PN(s)),'Basic + allowances - deductions','c-g')}${stat('tea','Classes taught',cls.length,cls.join(', ')||'No periods assigned','c-b')}${stat('rep','My reports',R.length,R.filter(r=>r.status=='Approved').length+' approved','c-r')}</div>
<div class="two"><div class="card"><h3>My salary payments</h3>${pay.map(p=>`<div class="cb"><span>${p.month}</span><b style="margin-left:auto">${money(p.net)}</b></div>`).join('')||'<p class="em">No salary paid yet.</p>'}</div><div class="card"><h3>My weekly reports</h3>${R.map(r=>`<div class="cb"><span>${esc(repFill(r).wk)}, ${esc(r.month)}: ${esc(r.done)}</span><span style="margin-left:auto">${badge(r.status)}</span></div>`).join('')||'<p class="em">No reports yet.</p>'}</div></div>`}
function stu(){const s=S.students.find(x=>x.id==SES().id);if(!s)return'<div class="card em">Account not found.</div>';let p=0,t=0;Object.values(S.att).forEach(d=>{if(d[s.id]){t++;if(d[s.id]=='P'||d[s.id]=='T')p++}});const ex=rcPub(s);
return`<div class="hero"><div><h2>Hello, ${esc(s.name)}</h2><p>${esc(s.cls)} - Admission no ${esc(s.adm)}</p></div></div><div class="two"><div class="card"><h3>Attendance</h3><div class="pb"><div style="width:${t?p/t*100:0}%"></div></div><b>${t?Math.round(p/t*100):0}%</b> over ${t} days<h3 style="margin-top:16px">Fees</h3>${S.fees.filter(f=>f.sid==s.id).map(f=>`<div class="cb"><span>${esc(f.month)}</span><span class="mu" style="margin:0 0 0 auto">${money(bal(f))} due</span>${badge(fst(f))}</div>`).join('')||'<p class="em">No fees.</p>'}</div><div class="card"><h3>Results</h3>${ex.map(e=>`<div class="cb"><span>${esc(e.subject)} (${esc(e.test)})</span><span class="mu" style="margin:0 0 0 auto">${e.marks}/${e.total}</span>${badge(gr(e.marks/e.total*100))}</div>`).join('')||'<p class="em">No results yet.</p>'}</div></div>${ttGrid(s.cls,1)}`}
function LBASE(){return location.href.split('#')[0]+(DT?'#s-'+DT:'')}
function rsCfg(){FL.rs=FL.rs||{cls:'',subject:'',test:'Monthly test',total:100};if(!FL.rs.cls)FL.rs.cls=(S.students[0]||{}).cls||CL[0];return FL.rs}
function rsKey(e){return e.sid+'|'+String(e.subject||'').trim().toLowerCase()+'|'+e.test}
function resEntry(){let rch=0;S.students.forEach(s=>{if(!String(s.roll||'').trim()){s.roll=nextRoll(s.cls,s.id);rch=1}});if(rch)try{save()}catch(e){}const c=rsCfg(),cls=TCLX([...new Set(CL.concat(S.students.map(s=>s.cls)))]),subs=[...new Set(S.exams.map(e=>e.subject))],
kids=S.students.filter(s=>s.cls==c.cls&&s.status=='Active').sort((a,b)=>(parseInt(a.roll)||9999)-(parseInt(b.roll)||9999)||String(a.name).localeCompare(b.name)),
old={};S.exams.forEach(e=>{old[rsKey(e)]=e});
return`<div class="card" style="margin-bottom:14px"><h3>Enter results class by class</h3><p class="mu">Roll numbers are given by admin when a student is added. Pick the class, subject and test, then type a roll no in the box and press Enter, type the marks and press Enter again. When you press Save, each child's marks go only to that child's own Student portal and Parent portal, and the parent gets a result message. Nobody sees another child's result.</p>
<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><select data-rs="cls">${cls.map(x=>`<option${c.cls==x?' selected':''}>${esc(x)}</option>`).join('')}</select><input data-rs="subject" list="rsub" placeholder="Subject (e.g. Mathematics)" value="${esc(c.subject)}" style="min-width:170px"><datalist id="rsub">${subs.map(x=>`<option value="${esc(x)}">`).join('')}</datalist><select data-rs="test">${['Monthly test','Midterm','Final'].map(x=>`<option${c.test==x?' selected':''}>${x}</option>`).join('')}</select><label class="mu" style="margin:0">Total marks <input data-rs="total" type="number" min="1" value="${c.total}" style="width:80px"></label><input id="rsq" data-rsq="1" placeholder="Type roll no + Enter" style="min-width:160px"></div>
${c.subject.trim()?`<div class="tw cv"><table><thead><tr><th>Roll no</th><th>Name</th><th>Adm no</th><th>Marks (out of ${c.total})</th></tr></thead><tbody>${kids.map(s=>{const o=old[rsKey({sid:s.id,subject:c.subject,test:c.test})];return`<tr class="rsr" data-id="${s.id}" data-s="${esc((s.roll||'')+' '+s.name+' '+s.adm).toLowerCase()}"><td data-l="Roll no"><b>${esc(s.roll||'')}</b><input class="rr" type="hidden" value="${esc(s.roll||'')}"></td><td class="ttl">${esc(s.name)}</td><td data-l="Adm no">${esc(s.adm)}</td><td data-l="Marks"><input class="rm" type="number" min="0" step="0.5" value="${o?o.marks:''}" style="width:90px"></td></tr>`}).join('')||'<tr><td colspan="4" class="em">No active students in this class.</td></tr>'}</tbody></table></div><div style="margin-top:12px"><button class="bt" data-a="rsave">Save results for ${esc(c.cls)}</button></div>`:'<p class="em">Type the subject name to load the class list.</p>'}</div>`}
const LGF={stu:'spass',par:'ppass',emp:'pass'},LGDEF=['','stud123','parent123','emp123'];
function lgNeed(k,o){const w=String(o[LGF[k]]||'');if(!LOC){if(w&&LGDEF.indexOf(w)<0)return false;return !(S.pwset&&S.pwset[lgKey(k,o)])}return LGDEF.indexOf(w)>-1}
function lgRows(k){let a;if(k=='emp')a=S.staff.map(s=>({id:s.id,o:s,name:s.name,sub:s.role||'',cls:s.role||'',user:s.user,pw:s.pass}));
else if(k=='par'){const seen={};a=[];S.students.forEach(s=>{const key=intl(s.phone)||('id'+s.id);if(seen[key]){seen[key].kids.push(s);return}const r={id:s.id,o:s,name:s.guardian,sub:'Parent of '+s.name,cls:s.cls,user:s.phone,pw:s.ppass,kids:[s]};seen[key]=r;a.push(r)});a.forEach(r=>{if(r.kids.length>1)r.sub='Parent of '+r.kids.map(x=>x.name).join(', ')})}
else a=S.students.map(s=>({id:s.id,o:s,name:s.name,sub:s.cls,cls:s.cls,user:s.adm,pw:s.spass}));
a.forEach(r=>{r.need=lgNeed(k,r.o);r.sent=!!(S.lgsent&&S.lgsent[k+r.id])});return a}
function lgFilt(k){const q=String(FL.lgq||'').toLowerCase().trim(),c=FL.lgc||'',st=FL.lgs||'';return lgRows(k).sort((a,b)=>clsNum(a.cls)-clsNum(b.cls)||String(a.name||'').localeCompare(String(b.name||''))).filter(r=>(!c||r.cls==c)&&(!q||(r.name+' '+r.sub+' '+r.user).toLowerCase().indexOf(q)>-1)&&(!st||(st=='need'&&r.need)||(st=='done'&&!r.need)||(st=='unsent'&&!r.need&&!r.sent)||(st=='sent'&&r.sent)))}
function lgGen(k){const used={};lgRows(k).forEach(r=>{if(!r.need)used[r.pw]=1});const al='abcdefghjkmnpqrstuvwxyz23456789';let p;do{p='';const b=new Uint32Array(6);(window.crypto||{getRandomValues:a=>a.forEach((_,i)=>a[i]=Math.random()*4e9)}).getRandomValues(b);b.forEach(x=>p+=al[x%al.length])}while(used[p]);return p}
function lgSetPw(k,r,p){if(k=='par')(r.kids||[r.o]).forEach(s=>s.ppass=p);else r.o[LGF[k]]=p;if(S.lgsent)delete S.lgsent[k+r.id]}
function lgPP(o){return (lgNeed('par',o)&&!LOC)?'(not set)':(o.ppass||'(hidden)')}
const LGI={
user:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>',
key:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="M10.8 12.2 20 3m-4 4 3 3m-5-1 2 2"/></svg>',
shield:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4.5 6v5.5c0 4.5 3.1 8.3 7.5 9.5 4.4-1.2 7.5-5 7.5-9.5V6z"/><path d="m9 12 2.2 2.2L15.5 10"/></svg>',
save:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
gen:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>',
wa:'<svg viewBox="0 0 24 24" aria-hidden="true" class="f"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.8h-.01a9.9 9.9 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.89 9.89-9.89a9.83 9.83 0 0 1 6.99 2.9 9.82 9.82 0 0 1 2.89 7c0 5.45-4.44 9.88-9.88 9.88M20.46 3.49A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.69 1.45c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.17-3.48-8.41"/></svg>',
copy:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="3"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>',
csv:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0-5-5m5 5 5-5M4 20h16"/></svg>',
prn:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z"/></svg>',
cls:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg>',
search:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/></svg>',
bolt:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/></svg>',
eye:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
empty:'<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="30" cy="30" r="14" fill="none" stroke="currentColor" stroke-width="4"/><path d="m41 41 14 14" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M24 30h12" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>'};
const LGG=['#3b82f6,#1d4ed8','#8b5cf6,#6d28d9','#10b981,#047857','#f59e0b,#d97706','#ec4899,#be185d','#06b6d4,#0e7490'];
function lgns(){S.lgsent=S.lgsent||{};if(!LOC&&!CRLD)CREDLOAD();const t=FL.lg||'stu',tabs=[['stu','Students'],['par','Parents'],['emp','Teachers']],all=lgRows(t),list=lgFilt(t),PS=25,pages=Math.max(1,Math.ceil(list.length/PS)),pg=Math.min(Math.max(1,+FL.lgp||1),pages),show=list.slice((pg-1)*PS,pg*PS),
need=all.filter(r=>r.need).length,sentN=all.filter(r=>r.sent).length,today=new Date().toLocaleDateString(),todayN=all.filter(r=>S.lgsent[t+r.id]==today).length,
classes=[...new Set(all.map(r=>r.cls).filter(Boolean))].sort(),bn=+FL.lgn||50,done=all.length-need,pct=all.length?Math.round(done/all.length*100):0,hid=(!LOC)?all.filter(r=>!r.need&&!r.pw).length:0,
ini=n=>String(n||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]||'').join('').toUpperCase()||'?',
stt=r=>(r.need&&!LOC)?['nd','Needs password']:r.sent?['sn','Sent']:(!r.pw&&!r.need)?['hd','Hidden']:['rd','Ready'],
adm=LOC?esc(S.auth.admin.u):'Signed in with email';
return`<div class="xlw">
<section class="xlh"><div class="xlh-r" style="--p:${pct}"><div class="xlh-n"><b>${pct}<i>%</i></b><span>set</span></div></div>
<div class="xlh-t"><small>Portal logins</small><h2>${done} of ${all.length} ready</h2><p>${sentN} sent on WhatsApp${todayN?` · ${todayN} today`:''}</p></div>
<div class="xlh-s"><div><b>${all.length}</b><span>Total</span></div><div><b>${done}</b><span>Ready</span></div><div class="${need?'w':''}"><b>${need}</b><span>Need one</span></div><div><b>${todayN}</b><span>Sent today</span></div></div></section>
<div class="xla"><span class="xla-i">${LGI.shield}</span><div class="xla-t"><small>Admin account</small><b>${adm}</b></div><button class="xlb s" data-a="cpw" data-k="admin" data-id="0">Change</button></div>
<nav class="xltb" role="tablist">${tabs.map(x=>`<button class="${t==x[0]?'on':''}" data-a="lflt" data-k="lg" data-id="${x[0]}"><span>${x[1]}</span><em>${lgRows(x[0]).length}</em></button>`).join('')}</nav>
<section class="xlk"><div class="xlk-h"><span class="xlk-i">${LGI.bolt}</span><b>Bulk passwords</b><label class="xlk-n">Batch<input id="lgbn" data-lf="lgn" type="number" inputmode="numeric" min="1" max="500" value="${bn}"></label></div>
<button class="xlb p xlk-g" data-a="lbulk" data-k="${t}">${LGI.gen}<span>Generate for next ${bn}</span></button>
<div class="xlk-x"><button class="xlx" data-a="lcsv" data-k="${t}">${LGI.csv}<span>CSV</span></button><button class="xlx" data-a="lprn" data-k="${t}">${LGI.prn}<span>Print</span></button><button class="xlx" data-a="lcls" data-k="${t}">${LGI.cls}<span>Class sheet</span></button></div>
${hid?`<button class="xlb w" data-a="lhid" data-k="${t}">${LGI.eye}<span>Show hidden: new password for ${hid}</span></button>`:''}</section>
<div class="xlf"><label class="xlf-s">${LGI.search}<input id="lgq" data-lf="lgq" placeholder="Search name or username" value="${esc(FL.lgq||'')}" autocomplete="off"></label>
<div class="xlf-g${t=='emp'?' one':''}">${t=='emp'?'':`<select data-lf="lgc"><option value="">All classes</option>${classes.map(c=>`<option${FL.lgc==c?' selected':''}>${esc(c)}</option>`).join('')}</select>`}<select data-lf="lgs">${[['','All status'],['need','Needs password'],['done','Password set'],['unsent','Set, not sent'],['sent','Already sent']].map(o=>`<option value="${o[0]}"${(FL.lgs||'')==o[0]?' selected':''}>${o[1]}</option>`).join('')}</select></div></div>
<div class="xll">${show.map(r=>{const s=stt(r),g=LGG[(parseInt(String(r.cls||'').replace(/\D/g,''))||0)%LGG.length];return`<article class="xlc ${s[0]}"><div class="xlc-h"><span class="xlc-av" style="--g:${g}">${esc(ini(r.name))}</span><div class="xlc-t"><b>${esc(r.name)}</b><span>${esc(r.sub)}</span></div><span class="xlc-s">${s[1]}</span></div>
<div class="xlc-b"><div class="xlc-f"><label>${LGI.user}Username</label><input class="xin lun" value="${esc(r.user)}" autocomplete="off" spellcheck="false" autocapitalize="off" aria-label="Username"></div><div class="xlc-f"><label>${LGI.key}Password</label><input class="lpw" value="${(r.need&&!LOC)?'':esc(r.pw)}" placeholder="${r.need?'Not set':(r.pw?'':'Press Generate')}" autocomplete="off" spellcheck="false"></div></div>
${t=='stu'?`<div class="xlc-p"><div class="xlc-pt">${LGI.shield}<span>Parent login</span>${r.o.guardian?`<small>${esc(r.o.guardian)}</small>`:''}</div><div class="xlc-pg"><div class="xlc-f"><label>Username</label><input class="xin lpu" value="${esc(r.o.phone)}" inputmode="tel" autocomplete="off" spellcheck="false" aria-label="Parent username"></div><div class="xlc-f"><label>Password</label><input class="xin lpp" value="${(lgNeed('par',r.o)&&!LOC)?'':esc(r.o.ppass||'')}" placeholder="${(lgNeed('par',r.o)&&!LOC)?'Not set':'Hidden'}" autocomplete="off" spellcheck="false" aria-label="Parent password"></div></div></div>`:''}
<div class="xlc-a"><button class="xlb p" data-a="lsv" data-k="${t}" data-id="${r.id}">${LGI.save}<span>Save</span></button><button class="xlb s" data-a="lone" data-k="${t}" data-id="${r.id}" title="Generate password" aria-label="Generate password">${LGI.gen}<span>Generate</span></button><button class="xlb g" data-a="shl" data-k="${t}" data-id="${r.id}">${LGI.wa}<span>WhatsApp</span></button><button class="xlb n" data-a="cpy" data-k="${t}" data-id="${r.id}" title="Copy login" aria-label="Copy login">${LGI.copy}<span>Copy</span></button></div></article>`}).join('')||`<div class="xle">${LGI.empty}<b>Nobody found</b><span>Try a different search or filter.</span></div>`}</div>
<div class="xlpg"><button class="xlb s" data-a="lpg" data-id="${pg-1}"${pg<=1?' disabled':''}>Previous</button><span><b>Page ${pg} of ${pages}</b><small>${list.length} people</small></span><button class="xlb s" data-a="lpg" data-id="${pg+1}"${pg>=pages?' disabled':''}>Next</button></div></div>`}
function lgnsOld(){const T=(h,rows)=>`<div class="card" style="margin-bottom:18px"><h3>${h}</h3><div class="tw"><table><thead><tr><th>Name</th><th>Username</th><th>Password</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></div>`,r=(a,b,c,k,id)=>`<tr><td>${a}</td><td>${esc(b)}</td><td>${esc(c)}</td><td class="ac"><button class="bt sm" data-a="cpw" data-k="${k}" data-id="${id}">Change</button></td></tr>`;
return`<div class="card" style="margin-bottom:18px"><div class="tb"><h3>Admin account</h3><button class="bt" data-a="cpw" data-k="admin" data-id="0">Change</button></div><div class="cb"><span>Username</span><b style="margin-left:auto">${esc(S.auth.admin.u)}</b></div></div>`+T('Employee logins',S.staff.map(s=>r(esc(s.name)+' ('+esc(s.role)+')',s.user,s.pass,'emp',s.id)).join(''))+T('Parent logins (username = WhatsApp number)',S.students.map(s=>r(esc(s.guardian)+' (parent of '+esc(s.name)+')',s.phone,s.ppass,'par',s.id)).join(''))+T('Student logins (username = admission no)',S.students.map(s=>r(esc(s.name)+' ('+esc(s.cls)+')',s.adm,s.spass,'stu',s.id)).join(''))+'<p class="mu">Share these with each person. Everyone can open only their own portal.</p>'}
const attOf=s=>{let p=0,t=0;Object.values(S.att).forEach(d=>{if(d[s.id]){t++;if(d[s.id]=='P'||d[s.id]=='T')p++}});return{t,pc:t?Math.round(p/t*100):0}},
PKIDS=()=>{const u=SES();if(u.role=='parent'){P.g=u.g;return S.students.filter(s=>s.guardian==P.g&&(!u.ph||intl(s.phone)==intl(u.ph)))}return S.students.filter(s=>s.id==u.id)},
PSEC={fee:s=>{const par=SES().role=='parent',L0=S.fees.filter(f=>f.sid==s.id),fy=f=>{const d=String(f.due||'');if(/^\d{4}/.test(d))return d.slice(0,4);const m=String(f.month||'').match(/20\d\d/);return m?m[0]:'Other'},yrs=[...new Set(L0.map(fy))].sort().reverse(),V=window.FEEV=window.FEEV||{mode:'month',year:'all',mon:'all',date:''};if(V.year!='all'&&!yrs.includes(V.year))V.year='all';V.mon=V.mon==null?'all':V.mon;V.date=V.date||'';const fmi=f=>{const d=String(f.due||'');if(/^\d{4}-\d\d/.test(d))return +d.slice(5,7)-1;const t=String(f.month||'').slice(0,3).toLowerCase();return MN.findIndex(m=>m.slice(0,3).toLowerCase()==t)},fpd=f=>(S.pays||[]).filter(x=>x.fid==f.id).map(x=>String(x.date).slice(0,10)),L=L0.filter(f=>(V.year=='all'||fy(f)==V.year)&&(V.mon=='all'||fmi(f)==+V.mon)&&(!V.date||String(f.due||'').slice(0,10)==V.date||fpd(f).includes(V.date))),P=L.filter(f=>fst(f)=='Paid'),U=L.filter(f=>fst(f)!='Paid'),mo=n=>n+' month'+(n==1?'':'s'),ord=L.slice().sort((a,b)=>String(b.due||'').localeCompare(String(a.due||''))),seg=`<div class="fv-seg"><button type="button" data-fv="mode" data-v="month" class="${V.mode=='month'?'on':''}">Monthly</button><button type="button" data-fv="mode" data-v="year" class="${V.mode=='year'?'on':''}">Yearly</button></div>`,chips=V.mode=='month'?`<div class="fv-f"><label>Month<select data-fv="mon"><option value="all">All months</option>${MN.map((m,i)=>`<option value="${i}"${V.mon==i&&V.mon!='all'?' selected':''}>${m}</option>`).join('')}</select></label><label>Year<select data-fv="year"><option value="all">All years</option>${yrs.map(y=>`<option value="${y}"${V.year==y?' selected':''}>${y}</option>`).join('')}</select></label><label class="w">Date (due or paid)<input type="date" data-fv="date" value="${esc(V.date)}"></label><div class="fv-n"><span>${L.length} record${L.length==1?'':'s'}</span>${V.year!='all'||V.mon!='all'||V.date?'<button type="button" data-fv="reset">Reset</button>':''}</div></div>`:'',head=`<div class="fee-h"><span class="fee-av">${esc((s.name||'?').trim().charAt(0).toUpperCase())}</span><div><b>${esc(s.name)}</b><small>Fees${V.mode=='month'&&(V.year!='all'||V.mon!='all')?' - '+(V.mon!='all'?MN[+V.mon]+' ':'')+(V.year!='all'?V.year:''):''}</small></div></div>${GCP(s,L0,fy,yrs)}${seg}${chips}`;let body;if(V.mode=='year'){body=yrs.map(y=>{const R=L0.filter(f=>fy(f)==y),bl=sum(R,f=>+f.amount||0),pd=sum(R,f=>+f.paid||0),du=sum(R,bal),pc=bl?Math.min(100,Math.round(pd/bl*100)):0;return`<div class="fy-row"><div class="fy-t"><b>${y}</b><span>${mo(R.length)}</span><i class="fy-p${du>0?' d':''}">${pc}% paid</i></div><div class="fy-g"><div><small>Billed</small><b>${money(bl)}</b></div><div class="g"><small>Paid</small><b>${money(pd)}</b></div><div class="r"><small>Unpaid</small><b>${money(du)}</b></div></div><div class="fy-b"><span style="width:${pc}%"></span></div></div>`}).join('')||'<p class="em">No fees.</p>';const tb=sum(L0,f=>+f.amount||0),tp=sum(L0,f=>+f.paid||0),tu=sum(L0,bal);body=`<div class="fee-sum"><div class="fs p"><span>Total paid</span><b>${money(tp)}</b><small>of ${money(tb)} billed</small></div><div class="fs u"><span>Total unpaid</span><b>${money(tu)}</b><small>${mo(L0.filter(f=>fst(f)!='Paid').length)}</small></div></div>`+body}else{body=`<div class="fee-sum"><div class="fs p"><span>Paid</span><b>${money(sum(L,f=>f.paid))}</b><small>${mo(P.length)}</small></div><div class="fs u"><span>Unpaid</span><b>${money(sum(U,bal))}</b><small>${mo(U.length)}</small></div></div>`+(ord.map(f=>`<div class="fee-row ${fst(f)=='Paid'?'ok':'no'}"><div class="fr-m"><b>${esc(f.month)}</b><small>${money(bal(f))} due</small></div><div class="fr-a">${badge(fst(f))}<button class="bt sm blue" data-a="chl" data-id="${f.id}">Challan</button></div></div>`).join('')||'<p class="em">No fees.</p>')}return`<div class="card fee" style="margin-bottom:12px">${head}${body}</div>`},
att:s=>ATTP(s),
res:s=>rcPortal(s),hw:s=>hwPortal(s),
tt:s=>ttGrid(s.cls,1)},
PSX=k=>()=>{const L=PKIDS();return L.length?L.map(PSEC[k]).join(''):'<div class="card em">No records found.</div>'},
pHome=()=>{const L=PKIDS(),u=SES(),pr=u.role=='parent';if(!L.length)return'<div class="card em">No records found.</div>';return`<div class="hero"><div><h2>${pr?'Welcome, '+esc(u.g):'Hello, '+esc(L[0].name)}</h2><p>${pr?'Here is how your child is doing today.':esc(L[0].cls)+' - Admission no '+esc(L[0].adm)}</p></div></div>`+L.map(s=>{const a=attOf(s),fs=S.fees.filter(f=>f.sid==s.id),due=fs.reduce((x,f)=>x+Math.max(0,bal(f)),0),ex=rcPub(s);return`<h3 style="margin:6px 2px 10px">${esc(s.name)} (${esc(s.cls)})</h3><div class="g4">${stat('att','Attendance',a.pc+'%','Over '+a.t+' days','c-g')}${stat('fee','Fees due',money(due),fs.length+' challans','c-r')}${stat('exa','Results',ex.length,'Tests recorded','c-b')}</div>${rtHomeCard(s)}`}).join('')+(pr?`<div class="card"><h3>Announcements and messages</h3>${annTop()}${S.msgs.filter(m=>m.to==P.g).slice(0,5).map(m=>`<div class="cb">${ic('wa')}<div>${esc(m.text)}<div class="mu" style="margin:0">${m.time}</div></div></div>`).join('')||'<p class="em">No messages yet.</p>'}</div>`:'')};

/* ===== Announcements (admin to everyone) and Complaints (parent to admin / teacher) ===== */
Object.assign(BC,{Open:'a',Replied:'b',Resolved:'g',Urgent:'r'});
function EXE(r){return EX.filter(x=>x[0]=='me'||x[0]=='announce'||(x[0]=='complaints'&&(r=='Teacher'||r=='Principal')))}
const ANAUD={all:'Everyone',parents:'Parents',students:'Students',staff:'Teachers and staff'};
function anNow(){return new Date().toLocaleString()}
function anMyCls(u){return(u.role=='parent'||u.role=='student')?PKIDS().map(s=>s.cls):[]}
function anVisible(a,u){if(u.role=='admin')return true;if(u.role=='employee')return a.aud=='all'||a.aud=='staff';const ok=a.aud=='all'||(u.role=='parent'&&a.aud=='parents')||(u.role=='student'&&a.aud=='students');if(!ok)return false;return!a.cls||a.cls=='All'||anMyCls(u).includes(a.cls)}
function anItem(a,adm){return`<div class="card" style="margin-bottom:12px"><div class="cb">${ic('ann')}<b>${esc(a.title)}</b>&nbsp;${a.pri=='Urgent'?badge('Urgent'):''}<span class="mu" style="margin:0 0 0 auto">${esc(a.on)}</span></div><p style="white-space:pre-wrap">${esc(a.text)}</p><p class="mu">${adm?'To: '+esc(ANAUD[a.aud]||a.aud)+(a.cls&&a.cls!='All'?' ('+esc(a.cls)+')':'')+' &middot; ':''}By ${esc(a.by||'Admin')}</p>${adm?`<div style="display:flex;gap:8px"><button class="bt gh sm" data-an="del" data-id="${a.id}">Delete</button></div>`:''}</div>`}
function annTop(){const u=SES();S.ann=S.ann||[];return S.ann.filter(a=>anVisible(a,u)).sort((a,b)=>b.id-a.id).slice(0,3).map(a=>`<div class="cb">${ic('ann')}<div>${a.pri=='Urgent'?badge('Urgent')+' ':''}<b>${esc(a.title)}</b><div style="white-space:pre-wrap">${esc(a.text)}</div><div class="mu" style="margin:0">${esc(a.on)}</div></div></div>`).join('')}
function anPage(){S.ann=S.ann||[];const u=SES(),adm=u.role=='admin',L=S.ann.filter(a=>anVisible(a,u)).sort((a,b)=>b.id-a.id);return(adm?`<div class="card" style="margin-bottom:14px"><h3>Send an announcement</h3><p class="mu">Write it once and it shows in the portal of everyone you choose: parents, students, teachers and staff. Parents can also get it on WhatsApp.</p><button class="bt" data-an="add">+ New announcement</button></div>`:'')+(L.map(a=>anItem(a,adm)).join('')||'<div class="card em">No announcements yet.</div>')}
function anModal(){const m=$('#md'),cls=TCLX([...new Set(CL.concat(S.students.map(s=>s.cls)))]);m.hidden=false;m.innerHTML=`<form class="mb" id="anf"><h3>New announcement</h3><label>Send to<select id="ana">${Object.keys(ANAUD).map(k=>`<option value="${k}">${ANAUD[k]}</option>`).join('')}</select></label><label>Class (for parents and students)<select id="anc"><option value="All">Whole school</option>${cls.map(x=>`<option>${esc(x)}</option>`).join('')}</select></label><label>Priority<select id="anp"><option>Normal</option><option>Urgent</option></select></label><label>Title<input id="ant" autocomplete="off" placeholder="e.g. School closed on Monday"></label><label>Message<textarea id="anm" rows="4" placeholder="Write the update here"></textarea></label><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="anw" style="width:auto;margin:0"> Also queue a WhatsApp message to parents</label><div class="ra"><button type="button" class="bt gh" data-a="close">Cancel</button><button type="button" class="bt" data-an="save">Send</button></div></form>`;$('#anf').onsubmit=e=>{e.preventDefault();anSave()}}
function anSave(){const t=$('#ant').value.trim(),x=$('#anm').value.trim();if(!t){toast('Write a title');return}if(!x){toast('Write the message');return}const a={id:uid(),title:t,text:x,aud:$('#ana').value,cls:$('#anc').value,pri:$('#anp').value,on:anNow(),by:'Admin'};S.ann=S.ann||[];S.ann.push(a);let n=0;if($('#anw').checked&&(a.aud=='all'||a.aud=='parents')){const seen={};S.students.filter(s=>s.status=='Active'&&(a.cls=='All'||s.cls==a.cls)).forEach(s=>{const k=intl(s.phone);if(seen[k])return;seen[k]=1;sendMsg(s.id,'Announcement','Dear '+s.guardian+', '+t+': '+x);n++})}lg('Announcement sent: '+t);try{save()}catch(e){}$('#md').hidden=true;toast('Announcement sent'+(n?' and '+n+' WhatsApp messages queued':''));draw()}
function cmTo(c){return c.to=='admin'?'Admin':c.to=='teacher'?'Teacher: '+esc(c.tname||''):'Admin and '+esc(c.tname||'teacher')}
function cmTeachers(){return S.staff.filter(t=>t.status!='Resigned'&&(t.role=='Teacher'||t.role=='Principal'))}
function cmSee(c,u){if(u.role=='admin')return true;if(u.role=='parent')return c.g==u.g&&(!u.ph||intl(c.ph)==intl(u.ph));if(u.role=='employee'){const s=S.staff.find(x=>x.id==u.id)||{};if(s.role=='Principal')return true;return(c.to=='teacher'||c.to=='both')&&(c.tid==u.id||TCTOF(s,c))}return false}
function cmWho(u){if(u.role=='admin')return{n:'Admin',r:'Admin'};if(u.role=='parent')return{n:u.g||u.name,r:'Parent'};const s=S.staff.find(x=>x.id==u.id)||{};return{n:s.name||u.name,r:s.role=='Principal'?'Principal':'Teacher'}}
function cmItem(c,u){const stf=u.role!='parent',adm=u.role=='admin';return`<div class="card" style="margin-bottom:14px"><div class="cb"><b>${esc(c.subject)}</b>&nbsp;${badge(c.st)}<span class="mu" style="margin:0 0 0 auto">${esc(c.on)}</span></div><p class="mu">${esc(c.kid)} (${esc(c.cls)}) &middot; From: ${esc(c.g)} &middot; To: ${cmTo(c)}</p><p style="white-space:pre-wrap">${esc(c.text)}</p>${(c.rep||[]).map(r=>`<div class="cb"><div><b>${esc(r.by)}</b> <span class="mu" style="margin:0">${esc(r.role)} &middot; ${esc(r.on)}</span><div style="white-space:pre-wrap">${esc(r.text)}</div></div></div>`).join('')}<textarea id="cmr-${c.id}" rows="2" style="width:100%;margin-top:8px" placeholder="Write a reply"></textarea><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="bt sm" data-cm="reply" data-id="${c.id}">Send reply</button>${stf&&c.st!='Resolved'?`<button class="bt gh sm" data-cm="done" data-id="${c.id}">Mark resolved</button>`:''}${adm?`<button class="bt gh sm" data-cm="del" data-id="${c.id}">Delete</button>`:''}</div></div>`}
function cmPage(){S.cmp=S.cmp||[];const u=SES(),pr=u.role=='parent',L=S.cmp.filter(c=>cmSee(c,u)).sort((a,b)=>((a.st=='Resolved')-(b.st=='Resolved'))||b.id-a.id),o=L.filter(c=>c.st!='Resolved').length;return(pr?`<div class="card" style="margin-bottom:14px"><h3>Complaints</h3><p class="mu">Send a complaint directly to the school admin, to a teacher, or to both. You will see their replies here.</p><button class="bt" data-cm="add">+ New complaint</button></div>`:`<div class="card" style="margin-bottom:14px"><h3>Complaints from parents</h3><p class="mu">${o} open, ${L.length} in total. Reply to the parent or mark a complaint resolved.</p></div>`)+(L.map(c=>cmItem(c,u)).join('')||'<div class="card em">No complaints yet.</div>')}
function cmFill(){const k=+$('#cmk').value,kid=S.students.find(s=>s.id==k)||{},ct=S.staff.filter(t=>t.role=='Teacher'&&t.status!='Resigned'&&rcStaffLbl(t)==kid.cls).map(t=>t.id),L=cmTeachers().sort((a,b)=>(ct.includes(b.id)-ct.includes(a.id))||String(a.name).localeCompare(b.name));$('#cmt').innerHTML=L.map(t=>`<option value="${t.id}">${esc(t.name)}${ct.includes(t.id)?' (class teacher)':''}</option>`).join('')||'<option value="">No teachers added</option>';$('#cmtw').style.display=$('#cmto').value=='admin'?'none':''}
function cmModal(){const kids=PKIDS();if(!kids.length){toast('No student found');return}const m=$('#md');m.hidden=false;m.innerHTML=`<form class="mb" id="cmf"><h3>New complaint</h3><label>Child<select id="cmk">${kids.map(s=>`<option value="${s.id}">${esc(s.name)} (${esc(s.cls)})</option>`).join('')}</select></label><label>Send to<select id="cmto"><option value="admin">Admin</option><option value="teacher">A teacher</option><option value="both">Admin and a teacher</option></select></label><label id="cmtw" style="display:none">Teacher<select id="cmt"></select></label><label>Subject<input id="cms" autocomplete="off" placeholder="e.g. Homework is too much"></label><label>Details<textarea id="cmd" rows="4" placeholder="Explain the problem"></textarea></label><div class="ra"><button type="button" class="bt gh" data-a="close">Cancel</button><button type="button" class="bt" data-cm="save">Send</button></div></form>`;cmFill();$('#cmf').onsubmit=e=>{e.preventDefault();cmSave()}}
function CPOST(k,d){if(LOC||CAN)return Promise.resolve();return rpc('portal_post',{p_code:DT,p_kind:k,p_data:d})}
function cmSave(){const u=SES(),to=$('#cmto').value,sb=$('#cms').value.trim(),tx=$('#cmd').value.trim(),kid=S.students.find(s=>s.id==+$('#cmk').value);if(!kid)return;if(!sb){toast('Write the subject');return}if(!tx){toast('Write the details');return}let tid=null,tn='';if(to!='admin'){const t=S.staff.find(x=>x.id==$('#cmt').value);if(!t){toast('Choose a teacher');return}tid=t.id;tn=t.name}const c={id:uid(),sid:kid.id,g:u.g||kid.guardian,ph:u.ph||kid.phone,kid:kid.name,cls:kid.cls,to,tid,tname:tn,subject:sb,text:tx,st:'Open',on:anNow(),rep:[]};CPOST('complaint',c).then(()=>{S.cmp=S.cmp||[];S.cmp.push(c);try{save()}catch(e){}$('#md').hidden=true;toast('Complaint sent');draw()}).catch(e=>toast('Could not send: '+e.message))}
function cmReply(id){const u=SES(),c=(S.cmp||[]).find(x=>x.id==id),ta=document.getElementById('cmr-'+id),t=ta?ta.value.trim():'';if(!c)return;if(!t){toast('Write a reply first');return}const w=cmWho(u),r={by:w.n,role:w.r,on:anNow(),text:t};CPOST('reply',{id,rep:r,st:u.role=='parent'?'Open':'Replied'}).then(()=>{c.rep=c.rep||[];c.rep.push(r);c.st=u.role=='parent'?'Open':'Replied';if(u.role=='admin')sendMsg(c.sid,'Complaint update','Dear '+c.g+', the school replied to your complaint "'+c.subject+'". Please open the Parent Portal to read it.');try{save()}catch(e){}toast('Reply sent');draw()}).catch(e=>toast('Could not send: '+e.message))}
document.addEventListener('click',e=>{const b=e.target.closest('[data-an],[data-cm]');if(!b)return;const a=b.dataset.an,c=b.dataset.cm;if(a=='add')anModal();else if(a=='save')anSave();else if(a=='del'){if(!b.dataset.armed){b.dataset.armed=1;b.textContent='Tap again to delete';return}S.ann=(S.ann||[]).filter(x=>x.id!=b.dataset.id);try{save()}catch(x){}toast('Deleted');draw()}else if(c=='add')cmModal();else if(c=='save')cmSave();else if(c=='reply')cmReply(b.dataset.id);else if(c=='done'){const k=(S.cmp||[]).find(x=>x.id==b.dataset.id);if(!k)return;CPOST('status',{id:k.id,st:'Resolved'}).then(()=>{k.st='Resolved';try{save()}catch(x){}toast('Marked resolved');draw()}).catch(x=>toast('Could not update: '+x.message))}else if(c=='del'){if(!b.dataset.armed){b.dataset.armed=1;b.textContent='Tap again to delete';return}S.cmp=(S.cmp||[]).filter(x=>x.id!=b.dataset.id);try{save()}catch(x){}toast('Deleted');draw()}});
document.addEventListener('change',e=>{const x=e.target;if(x&&(x.id=='cmk'||x.id=='cmto'))cmFill()});
function ATTP(s){const V=window.ATTV=window.ATTV||{mode:'day',year:'all',mon:'all',date:''},LB={P:'Present',A:'Absent',T:'Late',L:'Leave'},
E=Object.entries(S.att||{}).filter(([k,v])=>v&&v[s.id]).map(([k,v])=>({d:k,c:v[s.id]})).sort((a,b)=>b.d.localeCompare(a.d)),
yrs=[...new Set(E.map(e=>e.d.slice(0,4)))].sort().reverse();if(V.year!='all'&&!yrs.includes(V.year))V.year='all';
const tl=R=>{const o={P:0,A:0,T:0,L:0};R.forEach(e=>{if(o[e.c]!=null)o[e.c]++});const t=R.length;return{P:o.P,A:o.A,T:o.T,L:o.L,t,pc:t?Math.round((o.P+o.T)/t*100):0}},
seg=`<div class="fv-seg s3"><button type="button" data-av="mode" data-v="day" class="${V.mode=='day'?'on':''}">Daily</button><button type="button" data-av="mode" data-v="month" class="${V.mode=='month'?'on':''}">Monthly</button><button type="button" data-av="mode" data-v="year" class="${V.mode=='year'?'on':''}">Yearly</button></div>`,
ysel=`<label>Year<select data-av="year"><option value="all">${V.mode=='month'?'Latest':'All years'}</option>${yrs.map(y=>`<option value="${y}"${V.year==y?' selected':''}>${y}</option>`).join('')}</select></label>`,
head=`<div class="fee-h"><span class="fee-av">${esc((s.name||'?').trim().charAt(0).toUpperCase())}</span><div><b>${esc(s.name)}</b><small>Attendance</small></div></div>${seg}`;let body,filt='';
if(V.mode=='year'){body=yrs.map(y=>{const R=E.filter(e=>e.d.slice(0,4)==y),t=tl(R);return`<div class="fy-row"><div class="fy-t"><b>${y}</b><span>${t.t} day${t.t==1?'':'s'}</span><i class="fy-p${t.pc<75?' d':''}">${t.pc}% present</i></div><div class="fy-g"><div class="g"><small>Present</small><b>${t.P}</b></div><div class="r"><small>Absent</small><b>${t.A}</b></div><div><small>Late / Leave</small><b>${t.T} / ${t.L}</b></div></div><div class="fy-b"><span style="width:${t.pc}%"></span></div></div>`}).join('')||'<p class="em">No attendance yet.</p>';const a=tl(E);body=`<div class="fee-sum"><div class="fs p"><span>Overall</span><b>${a.pc}%</b><small>over ${a.t} days</small></div><div class="fs u"><span>Absent</span><b>${a.A}</b><small>${a.L} leave, ${a.T} late</small></div></div>`+body}
else if(V.mode=='month'){const y=V.year!='all'?V.year:(yrs[0]||'');filt=`<div class="fv-f">${ysel}</div>`;body=MN.map((m,i)=>{const R=E.filter(e=>e.d.slice(0,4)==y&&+e.d.slice(5,7)==i+1);if(!R.length)return'';const t=tl(R);return`<div class="fy-row"><div class="fy-t"><b>${m} ${y}</b><span>${t.t} day${t.t==1?'':'s'}</span><i class="fy-p${t.pc<75?' d':''}">${t.pc}% present</i></div><div class="fy-g"><div class="g"><small>Present</small><b>${t.P}</b></div><div class="r"><small>Absent</small><b>${t.A}</b></div><div><small>Late / Leave</small><b>${t.T} / ${t.L}</b></div></div><div class="fy-b"><span style="width:${t.pc}%"></span></div></div>`}).reverse().join('')||'<p class="em">No attendance for this year.</p>'}
else{const R=E.filter(e=>(V.year=='all'||e.d.slice(0,4)==V.year)&&(V.mon=='all'||+e.d.slice(5,7)-1==+V.mon)&&(!V.date||e.d.slice(0,10)==V.date)),t=tl(R);
filt=`<div class="fv-f"><label>Month<select data-av="mon"><option value="all">All months</option>${MN.map((m,i)=>`<option value="${i}"${V.mon!='all'&&V.mon==i?' selected':''}>${m}</option>`).join('')}</select></label>${ysel}<label class="w">Date<input type="date" data-av="date" value="${esc(V.date)}"></label><div class="fv-n"><span>${R.length} day${R.length==1?'':'s'}</span>${V.year!='all'||V.mon!='all'||V.date?'<button type="button" data-av="reset">Reset</button>':''}</div></div>`;
body=`<div class="fee-sum"><div class="fs p"><span>Present</span><b>${t.P+t.T}</b><small>${t.pc}% of ${t.t} days</small></div><div class="fs u"><span>Absent</span><b>${t.A}</b><small>${t.L} leave, ${t.T} late</small></div></div>`+(R.slice(0,400).map(e=>`<div class="cb"><span>${e.d}</span><span style="margin-left:auto">${badge(LB[e.c]||e.c)}</span></div>`).join('')||'<p class="em">No attendance found.</p>')}
return`<div class="card fee" style="margin-bottom:12px">${head}${filt}${body}</div>`}
(function(){const V=()=>window.ATTV=window.ATTV||{mode:'day',year:'all',mon:'all',date:''};
document.addEventListener('click',e=>{const b=e.target.closest('button[data-av]');if(!b)return;e.preventDefault();const v=V(),k=b.dataset.av;if(k=='mode')v.mode=b.dataset.v;else if(k=='reset'){v.year='all';v.mon='all';v.date=''}try{draw()}catch(x){}});
document.addEventListener('change',e=>{const x=e.target;if(!x.dataset||!x.dataset.av||x.tagName=='BUTTON')return;V()[x.dataset.av]=x.value;try{draw()}catch(y){}})})();
const PG={announce:anPage,complaints:cmPage,me,student:pHome,pfee:PSX('fee'),patt:PSX('att'),pres:PSX('res'),phw:PSX('hw'),homework:()=>hwPage(),approvals:()=>apvPage(),ptt:PSX('tt'),logins:lgns,dashboard:dash,whatsapp:wa,timetable:()=>ttGrid()+crud('timetable'),attendance:att,payroll:payr,parents:()=>SES().role=='parent'?pHome():par(),roles:rol,setup};
/* ===== Student Rating & Performance ===== */
const RTC=[['study','Study','#2563eb'],['beh','Behaviour','#7c3aed'],['clean','Cleanliness','#0891b2'],['disc','Discipline','#ea580c'],['part','Class Participation','#db2777'],['hw','Homework','#16a34a']];
function RT(){const r=S.rt=S.rt||{};r.cats=r.cats||{};r.tc=r.tc||{};r.rows=r.rows||[];return r}
const RTon=()=>RTC.filter(c=>RT().cats[c[0]]!==0),RTtc=id=>{const a=RT().tc[id];return RTon().filter(c=>!Array.isArray(a)||a.includes(c[0]))},
rtAdd=(d,n)=>{const x=new Date(d+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)},
rtRng=p=>{const t=today();return p=='week'?[rtAdd(t,-6),t]:p=='month'?[t.slice(0,7)+'-01',t]:['0000-00-00','9999-99-99']},
rtSt=(sid,a,b)=>{const R=RT().rows.filter(r=>r.sid==sid&&r.d>=a&&r.d<=b),c={};RTon().forEach(k=>{const v=R.map(r=>+(r.c||{})[k[0]]).filter(x=>x>0);if(v.length)c[k[0]]=v.reduce((x,y)=>x+y,0)/v.length});const ks=Object.keys(c),ov=ks.length?ks.reduce((x,k)=>x+c[k],0)/ks.length:0;return{c,ov,pct:Math.round(ov*20),n:R.length,R}},
rtStars=v=>`<span class="rt-st" style="--v:${Math.max(0,Math.min(100,v*20))}%">★★★★★</span>`,
rtGr=p=>p>=90?['Excellent','#16a34a']:p>=75?['Very Good','#2563eb']:p>=60?['Good','#0891b2']:p>0?['Needs Focus','#ea580c']:['Not rated','#64748b'],
rtRing=p=>`<svg class="rt-ring" viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="8"/><circle cx="40" cy="40" r="34" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-dasharray="${(p*2.136).toFixed(1)} 214" transform="rotate(-90 40 40)"/><text x="40" y="46" text-anchor="middle" fill="#fff" font-size="19" font-weight="800">${p}%</text></svg>`,
rtIn=n=>esc(String(n||'?').trim().charAt(0).toUpperCase());
function rtSeed(){const r=RT();if(r.seeded||DT!='demo'||r.rows.length)return;r.seeded=1;const T=(S.staff||[]).find(x=>x.role=='Teacher'),t=today(),F=['Participates actively and is improving steadily.','Needs more focus on homework this week.','Very well behaved and polite in class.','Good effort, keep it up!'];act().forEach((s,i)=>{for(let w=0;w<6;w++)for(let q=0;q<2;q++){const c={};RTC.forEach((k,j)=>{c[k[0]]=Math.max(2,Math.min(5,3+((i*7+j*3+w*5+q)%4)-(((i+j)%5==0)?1:0)))});r.rows.push({id:uid()+w*3+q+i,sid:s.id,d:rtAdd(t,-w*7-q*3-(i%3)),by:T?T.id:0,bn:T?T.name:'Teacher',c,n:q?'':F[(i+w)%4]})}});try{save()}catch(e){}}
function rtScope(){const u=SES();if(u.role=='admin')return{all:1,sts:act(),cats:RTon,who:'Admin',id:0};const s=S.staff.find(x=>x.id==u.id)||{};if(s.role=='Principal')return{all:1,sts:act(),who:s.name,id:u.id};let lb=[],ct='';try{lb=TEFF(s);ct=TCT(s)}catch(e){}return{all:0,sts:act().filter(k=>lb.includes(scl(k))||lb.includes(k.cls)),ct,who:s.name,id:u.id}}
function rtKid(k,per){const[a,b]=rtRng(per),st=rtSt(k.id,a,b),on=RTon(),g=rtGr(st.pct),t=today();let prev=null;if(per=='week')prev=rtSt(k.id,rtAdd(t,-13),rtAdd(t,-7));else if(per=='month'){const d=new Date(t.slice(0,7)+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()-1);const p=d.toISOString().slice(0,7);prev=rtSt(k.id,p+'-01',p+'-31')}
const dl=prev&&prev.n&&st.n?st.pct-prev.pct:null,cl=act().filter(x=>scl(x)==scl(k)).map(x=>({id:x.id,s:rtSt(x.id,a,b)})).filter(x=>x.s.n).sort((x,y)=>y.s.pct-x.s.pct),rk=cl.findIndex(x=>x.id==k.id)+1,
cats=on.map(c=>{const v=st.c[c[0]];return`<div class="rt-cat" style="--c:${c[2]}"><b>${c[1]}</b>${v?rtStars(v):'<span class="rt-na">No rating</span>'}<div class="rt-pb"><i style="width:${v?v*20:0}%"></i></div><small>${v?v.toFixed(1)+' / 5':'-'}</small></div>`}).join(''),bk=[];
for(let i=5;i>=0;i--){if(per=='week'){const e=rtAdd(t,-7*i);bk.push([e.slice(8)+'/'+e.slice(5,7),rtSt(k.id,rtAdd(e,-6),e)])}else{const d=new Date(t.slice(0,7)+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()-i);const m=d.toISOString().slice(0,7);bk.push([MN[+m.slice(5,7)-1].slice(0,3),rtSt(k.id,m+'-01',m+'-31')])}}
const fb=RT().rows.filter(r=>r.sid==k.id&&r.n).sort((x,y)=>y.d.localeCompare(x.d)).slice(0,5),e=Object.entries(st.c).sort((x,y)=>y[1]-x[1]),nm=z=>(RTC.find(c=>c[0]==z)||[])[1],pn=per=='week'?'This week':per=='month'?'This month':'Overall',
sm=st.n?`${pn}: ${st.pct}% (${g[0]}).${dl==null?'':dl==0?' Same as the previous '+per+'.':dl>0?' Up '+dl+'% from the previous '+per+'.':' Down '+(-dl)+'% from the previous '+per+'.'}${e.length?' Strongest: '+nm(e[0][0])+' ('+e[0][1].toFixed(1)+').':''}${e.length>1?' Needs focus: '+nm(e[e.length-1][0])+' ('+e[e.length-1][1].toFixed(1)+').':''}`:'No ratings yet for this period.';
return`<div class="rt-hero" style="--c:${g[1]}"><div class="rt-hh"><span class="rt-av w">${rtIn(k.name)}</span><div><b>${esc(k.name)}</b><small>${esc(scl(k))}</small></div></div><div class="rt-hb">${rtRing(st.pct)}<div><div class="rt-gr">${g[0]}</div><div class="rt-hs">${rtStars(st.ov)}<small>${st.n?st.ov.toFixed(1)+' / 5 overall':''}</small></div>${rk?`<div class="rt-pill">Class rank ${rk} of ${cl.length}</div>`:''}${dl!=null?`<div class="rt-pill ${dl>0?'up':dl<0?'dn':''}">${dl>0?'▲ +'+dl+'%':dl<0?'▼ '+dl+'%':'● Same'} vs previous ${per}</div>`:''}</div></div></div>
<div class="card rt-c"><h3>Ratings</h3><div class="rt-cg">${cats}</div></div>
<div class="card rt-c"><h3>Progress ${per=='week'?'(last 6 weeks)':'(last 6 months)'}</h3><div class="rt-ch">${bk.map(x=>`<div><em>${x[1].n?x[1].pct+'%':''}</em><span><i style="height:${x[1].pct}%"></i></span><small>${x[0]}</small></div>`).join('')}</div></div>
<div class="card rt-c"><h3>${per=='week'?'Weekly':per=='month'?'Monthly':'Overall'} progress report</h3><p class="rt-sm">${sm}</p></div>
<div class="card rt-c"><h3>Teacher feedback</h3>${fb.map(r=>{const v=Object.values(r.c||{}).map(Number).filter(x=>x>0),av=v.length?v.reduce((x,y)=>x+y,0)/v.length:0;return`<div class="rt-fb"><div><b>${esc(r.bn||'Teacher')}</b><small>${fmtD(r.d)}</small></div>${av?rtStars(av):''}<p>${esc(r.n)}</p></div>`}).join('')||'<p class="em">No feedback yet.</p>'}</div>`}
function rtParent(){rtSeed();const V=window.RTP=window.RTP||{per:'week'};return`<div class="rt-seg">${[['week','Weekly'],['month','Monthly'],['all','Overall']].map(x=>`<button type="button" data-rt="per" data-v="${x[0]}" class="${V.per==x[0]?'on':''}">${x[1]}</button>`).join('')}</div>`+(PKIDS().map(k=>rtKid(k,V.per)).join('')||'<div class="card em">No student found.</div>')}
function rtTeacher(){rtSeed();const sc=rtScope(),T=window.RTT=window.RTT||{cls:'',date:''},D=window.RTD=window.RTD||{};T.date=T.date||today();const cls=[...new Set(sc.sts.map(scl))].sort();if(!cls.includes(T.cls))T.cls=cls[0]||'';
if(!cls.length)return'<div class="card em">No class is assigned to you yet. Ask the admin to give you class access.</div>';const cs=RTtc(sc.id),L=sc.sts.filter(k=>scl(k)==T.cls),isCT=sc.ct&&sc.ct==T.cls,[ma,mb]=rtRng('month');
let top='';if(isCT){const R=L.map(k=>({k,s:rtSt(k.id,ma,mb)})).filter(x=>x.s.n).sort((x,y)=>y.s.pct-x.s.pct).slice(0,3);top=`<div class="card rt-c"><h3>Class standing (this month)</h3>${R.map((x,i)=>`<div class="rt-lr"><span class="rt-rk r${i+1}">${i+1}</span><b>${esc(x.k.name)}</b><div class="rt-pb"><i style="width:${x.s.pct}%"></i></div><small>${x.s.pct}%</small></div>`).join('')||'<p class="em">No ratings yet.</p>'}</div>`}
return`<div class="card rt-c"><div class="rt-tf"><label>Class<select data-rt="tcls">${cls.map(c=>`<option${c==T.cls?' selected':''}>${esc(c)}</option>`).join('')}</select></label><label>Date<input type="date" data-rt="tdate" value="${esc(T.date)}"></label></div>${isCT?'<span class="rt-pill dk">You are the Class Teacher: full class access</span>':''}</div>${top}`+(cs.length?L.map(k=>{const key=k.id+'|'+T.date,my=RT().rows.find(r=>r.sid==k.id&&r.d==T.date&&r.by==sc.id),dr=D[key]=D[key]||{c:{...(my?my.c:{})},n:my?my.n:''},st=rtSt(k.id,ma,mb);
return`<div class="card rt-sc"><div class="rt-sh"><span class="rt-av">${rtIn(k.name)}</span><div><b>${esc(k.name)}</b><small>${st.n?st.pct+'% this month':'No rating yet'}</small></div>${rtStars(st.ov)}</div>${cs.map(c=>`<div class="rt-row"><span style="--c:${c[2]}">${c[1]}</span><div>${[1,2,3,4,5].map(v=>`<button type="button" data-rt="star" data-sid="${k.id}" data-k="${c[0]}" data-v="${v}" class="${v<=(dr.c[c[0]]||0)?'on':''}">★</button>`).join('')}</div></div>`).join('')}<textarea data-rt="note" data-sid="${k.id}" placeholder="Feedback for parents (optional)">${esc(dr.n)}</textarea><button type="button" class="bt" data-rt="save" data-sid="${k.id}">${my?'Update rating':'Save rating'}</button></div>`}).join('')||'<div class="card em">No students in this class.</div>':'<div class="card em">The admin has not enabled any rating option for you.</div>')}
function rtSet(){const T=(S.staff||[]).filter(s=>s.role=='Teacher'&&s.status!='Resigned');return`<div class="card rt-c"><h3>Rating options</h3><p class="mu">Switch an option off to hide it from every teacher, parent and ranking.</p>${RTC.map(c=>`<label class="rt-sw"><span style="--c:${c[2]}">${c[1]}</span><input type="checkbox" data-rt="cat" data-k="${c[0]}" ${RT().cats[c[0]]!==0?'checked':''}><i></i></label>`).join('')}</div><div class="card rt-c"><h3>Teacher permissions</h3><p class="mu">Choose which options each teacher can give.</p>${T.map(t=>{const a=RT().tc[t.id];return`<div class="rt-tp"><b>${esc(t.name)}</b><small>${esc(rcStaffLbl(t)||'Subject teacher')}</small><div>${RTon().map(c=>`<button type="button" data-rt="tcat" data-t="${t.id}" data-k="${c[0]}" class="${!Array.isArray(a)||a.includes(c[0])?'on':''}" style="--c:${c[2]}">${c[1]}</button>`).join('')}</div></div>`}).join('')||'<p class="em">No teachers added.</p>'}</div>`}
function rtAdmin(){rtSeed();const isA=SES().role=='admin',V=window.RTV=window.RTV||{tab:'rank',cls:'',per:'month',m:'ov'};if(!isA)V.tab='rank';const cls=[...new Set(act().map(scl))].sort();if(!cls.includes(V.cls))V.cls=cls[0]||'';
const tabs=isA?`<div class="rt-seg">${[['rank','Rankings'],['set','Settings']].map(x=>`<button type="button" data-rt="tab" data-v="${x[0]}" class="${V.tab==x[0]?'on':''}">${x[1]}</button>`).join('')}</div>`:'';if(V.tab=='set')return tabs+rtSet();
const[a,b]=rtRng(V.per),M=[['ov','Overall','#1d4ed8']].concat(RTon());if(!M.some(x=>x[0]==V.m))V.m='ov';const val=(s,m)=>m=='ov'?s.ov:(s.c[m]||0),
sum=cls.map(c=>{const Z=act().filter(x=>scl(x)==c).map(x=>rtSt(x.id,a,b)).filter(x=>x.n),p=Z.length?Math.round(Z.reduce((x,y)=>x+y.pct,0)/Z.length):0;return`<button type="button" class="rt-cs ${c==V.cls?'on':''}" data-rt="cls" data-v="${esc(c)}"><b>${esc(c)}</b><span><i style="width:${p}%"></i></span><small>${p?p+'%':'-'}</small></button>`}).join(''),
R=act().filter(x=>scl(x)==V.cls).map(x=>({k:x,s:rtSt(x.id,a,b)})),rated=R.filter(x=>x.s.n),
champ=M.filter(m=>['ov','study','beh','clean'].includes(m[0])).map(m=>{const w=rated.filter(x=>val(x.s,m[0])>0).sort((x,y)=>val(y.s,m[0])-val(x.s,m[0]))[0];return`<div class="rt-ch2" style="--c:${m[2]}"><small>${m[0]=='ov'?'Best overall':m[0]=='study'?'Top in studies':m[0]=='beh'?'Best behaviour':'Best cleanliness'}</small>${w?`<b>${esc(w.k.name)}</b>${rtStars(val(w.s,m[0]))}<em>${val(w.s,m[0]).toFixed(1)} / 5</em>`:'<b>-</b>'}</div>`}).join(''),
lb=rated.slice().sort((x,y)=>val(y.s,V.m)-val(x.s,V.m));
return tabs+`<div class="rt-seg">${[['week','This week'],['month','This month'],['all','All time']].map(x=>`<button type="button" data-rt="aper" data-v="${x[0]}" class="${V.per==x[0]?'on':''}">${x[1]}</button>`).join('')}</div><div class="card rt-c"><h3>Class performance</h3><div class="rt-csg">${sum}</div></div><div class="rt-chs">${champ}</div><div class="card rt-c"><h3>${esc(V.cls)} ranking</h3><div class="rt-chip">${M.map(m=>`<button type="button" data-rt="m" data-v="${m[0]}" class="${V.m==m[0]?'on':''}" style="--c:${m[2]}">${m[1]}</button>`).join('')}</div>${lb.map((x,i)=>{const v=val(x.s,V.m);return`<div class="rt-lr"><span class="rt-rk r${i+1}">${i+1}</span><div class="rt-ln"><b>${esc(x.k.name)}</b>${rtStars(v)}</div><div class="rt-pb"><i style="width:${v*20}%"></i></div><small>${V.m=='ov'?x.s.pct+'%':v.toFixed(1)}</small></div>`}).join('')||'<p class="em">No ratings in this period.</p>'}${R.length>rated.length?`<p class="mu" style="margin-top:10px">Not rated yet: ${R.filter(x=>!x.s.n).map(x=>esc(x.k.name)).join(', ')}</p>`:''}</div>`}
function rtHomeCard(s){rtSeed();const st=rtSt(s.id,...rtRng('month')),g=rtGr(st.pct);return`<a href="#prate" class="rt-go" style="--c:${g[1]}">${rtRing(st.pct)}<div><b>Rating &amp; Performance</b><small>${st.n?g[0]+' this month':'No ratings yet'}</small>${st.n?rtStars(st.ov):''}</div><span>View &rsaquo;</span></a>`}
PG.rating=()=>{const u=SES();return(u.role=='admin'||(S.staff.find(x=>x.id==u.id)||{}).role=='Principal')?rtAdmin():rtTeacher()};PG.prate=rtParent;
{const _N=nav;nav=function(u){const L=_N(u);if(!L.length)return L;let it=null;if(u.role=='admin')it=['rating','res','Ratings & Rankings','Class rankings, stars and rating settings'];else if(u.role=='parent'||u.role=='student')it=['prate','res','Performance','Ratings, score and progress'];else if(u.role=='employee'){const r=(S.staff.find(x=>x.id==u.id)||{}).role;if(r=='Teacher')it=['rating','res','Ratings & Feedback','Rate your students'];else if(r=='Principal')it=['rating','res','Ratings & Rankings','Class rankings and performance']}if(it)L.splice(Math.min(2,L.length),0,it);return L}}
(function(){const V=()=>window.RTV=window.RTV||{tab:'rank',cls:'',per:'month',m:'ov'},T=()=>window.RTT=window.RTT||{cls:'',date:''},D=()=>window.RTD=window.RTD||{};
document.addEventListener('click',e=>{const b=e.target.closest('[data-rt]');if(!b||/^(INPUT|TEXTAREA|SELECT)$/.test(b.tagName))return;const a=b.dataset.rt,R=RT(),v=b.dataset.v;
if(a=='star'){const key=b.dataset.sid+'|'+(T().date||today()),dr=D()[key]=D()[key]||{c:{},n:''},k=b.dataset.k,n=+v;if(dr.c[k]==n)delete dr.c[k];else dr.c[k]=n;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',+x.dataset.v<=(dr.c[k]||0)));return}
if(a=='save'){const sid=+b.dataset.sid,d=T().date||today(),dr=D()[sid+'|'+d],sc=rtScope();if(!sc.all&&!sc.sts.some(x=>x.id==sid))return;if(!dr||(!Object.keys(dr.c).length&&!String(dr.n).trim())){toast('Give at least one star or a feedback note');return}const al=(sc.all&&!sc.id?RTon():RTtc(sc.id)).map(c=>c[0]),c={};Object.keys(dr.c).forEach(k=>{if(al.includes(k))c[k]=dr.c[k]});const i=R.rows.findIndex(r=>r.sid==sid&&r.d==d&&r.by==sc.id),row={id:i>-1?R.rows[i].id:uid(),sid,d,by:sc.id,bn:sc.who,c,n:String(dr.n).trim()};if(i>-1)R.rows[i]=row;else R.rows.push(row);try{save()}catch(x){}toast('Rating saved');draw();return}
if(a=='per')(window.RTP=window.RTP||{}).per=v;else if(a=='aper')V().per=v;else if(a=='tab')V().tab=v;else if(a=='cls')V().cls=v;else if(a=='m')V().m=v;
else if(a=='tcat'){const t=b.dataset.t,k=b.dataset.k;let x=R.tc[t];if(!Array.isArray(x))x=R.tc[t]=RTon().map(c=>c[0]);const i=x.indexOf(k);if(i>-1)x.splice(i,1);else x.push(k);try{save()}catch(y){}}else return;draw()});
document.addEventListener('change',e=>{const x=e.target,a=x.dataset&&x.dataset.rt;if(a=='cat'){RT().cats[x.dataset.k]=x.checked?1:0;try{save()}catch(y){}draw()}else if(a=='tcls'){T().cls=x.value;draw()}else if(a=='tdate'){T().date=x.value||today();draw()}});
document.addEventListener('input',e=>{const x=e.target;if(x.dataset&&x.dataset.rt=='note'){const key=x.dataset.sid+'|'+(T().date||today()),dr=D()[key]=D()[key]||{c:{},n:''};dr.n=x.value}})})();
function draw(){if(PLX())return;try{THEME()}catch(e){}PAYPOP();const u=SES(),L=u.role?nav(u):[];if(!L.length){lgin();return}$('#lgn').hidden=true;document.querySelector('.app').style.display='';const id=location.hash.slice(1),m=L.find(x=>x[0]==id)||L[0],k=ALIAS[m[0]]||m[0];
$('#sb').innerHTML=`<div class="lg"><i>${ic('cap')}</i><div>${esc(S.set.name)}<small>${PORT[u.role][0]}</small></div></div>`+'<nav class="sbn">'+L.map(x=>`<a href="#${x[0]}" class="${x[0]==m[0]?'on':''}">${ic(x[1])}${x[2]}</a>`).join('')+'</nav>'+`<div class="lo"><div class="lou"><span class="lav">${esc(String(u.name||'A').trim().charAt(0).toUpperCase())}</span><div>${esc(u.name)}<small>${PORT[u.role][0]}</small></div></div><button type="button" class="bt lob" data-a="logout">${ic('lo')}Logout</button></div>`;
$('#ti').textContent=m[2];$('#su').textContent=m[3];$('#dt').textContent=new Date().toLocaleDateString('en',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
$('#v').innerHTML=PG[m[0]]?PG[m[0]]():crud(k);if($('#v').classList.contains('fx'))countUp();try{ABN(L,m)}catch(e){}}
function ABN(L,m){let n=document.getElementById('abn');if(!n){n=document.createElement('nav');n.id='abn';n.className='abn';document.querySelector('.app').appendChild(n);document.addEventListener('click',e=>{const b=$('#sb');if(b&&b.classList.contains('open')&&!e.target.closest('#sb')&&!e.target.closest('[data-a=menu]'))b.classList.remove('open')})}
const sb=$('#sb');sb&&sb.classList.remove('open');const k=L.length>5?4:L.length,v=L.slice(0,k),lb=x=>x[0]=='announce'?'Notices':(x[0]=='dashboard'||x[0]=='me'||x[0]=='student'||(x[0]=='parents'&&SES().role=='parent'))?'Home':x[0]=='mytt'?'Timetable':((w)=>w[0]=='My'&&w[1]?w[1]:w[0])(x[2].split(/[ &,]/).filter(Boolean));
n.innerHTML='<div class="abp">'+v.map(x=>`<a href="#${x[0]}" class="${x[0]==m[0]?'on':''}">${ic(x[1])}<span>${lb(x)}</span></a>`).join('')+'</div>'+(L.length>5?`<button type="button" data-a="menu" aria-label="More" class="${v.some(x=>x[0]==m[0])?'':'on'}">${ic('dots')}<span>More</span></button>`:'')}
function countUp0(){document.querySelectorAll('.st .n').forEach(e=>{const m=e.textContent.match(/^(Rs )?([\d,]+)$/);if(!m)return;const v=+m[2].replace(/,/g,''),p=m[1]||'',s=performance.now();(function f(t){const k=Math.min(1,(t-s)/900);e.textContent=p+Math.round(v*(1-Math.pow(1-k,3))).toLocaleString('en');if(k<1)requestAnimationFrame(f)})(s)})}
function countUp(){countUp0();try{ANIMN()}catch(e){}}
/* animated count-up for dashboard + revenue numbers */
function ANIMN(){if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const sel='.kp-n,.rvh-n,.rvh-t b,.dn-n,.dn2 li b,.sn,.stt b,.hero h2 b,.card .big,.g4 b';let k=0;
document.querySelectorAll(sel).forEach(el=>{const loc=el.closest('.rvh')?'en-IN':'en',delay=(k++)*70,tn=[];
const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;
while(n=w.nextNode()){if(n.parentNode.closest&&n.parentNode.closest('small,em'))continue;const m=/(-?)(\d[\d,]*)(\.\d+)?/.exec(n.nodeValue);if(!m)continue;const v=parseInt(m[2].replace(/,/g,''),10);if(!(v>0))continue;tn.push({n,t:n.nodeValue,pre:n.nodeValue.slice(0,m.index),sg:m[1],v,dc:m[3]||'',po:n.nodeValue.slice(m.index+m[0].length)})}
if(!tn.length)return;tn.forEach(o=>{o.n.nodeValue=o.pre+o.sg+'0'+o.dc+o.po});
const s0=performance.now()+delay,D=1200;(function f(t){const p=Math.max(0,Math.min(1,(t-s0)/D)),e=1-Math.pow(1-p,4);tn.forEach(o=>{o.n.nodeValue=p>=1?o.t:o.pre+o.sg+Math.round(o.v*e).toLocaleString(loc)+o.dc+o.po});if(p<1)requestAnimationFrame(f)})(performance.now())})}
function LGO(k,id){const o=k=='emp'?S.staff.find(x=>x.id==id):S.students.find(x=>x.id==id),u=k=='emp'?o.user:k=='par'?o.phone:o.adm,p=k=='emp'?o.pass:k=='par'?o.ppass:o.spass,role=k=='emp'?'employee':k=='par'?'parent':'student',nm=k=='par'?o.guardian:o.name;return{o,u,p,role,msg:'Assalam o Alaikum '+nm+',\nYour '+role+' portal login for '+S.set.name+':\nLink: '+LBASE()+'#'+role+'-login\nUsername: '+u+'\nPassword: '+p}}
const H={exit(){try{sessionStorage.removeItem('dyn_t');sessionStorage.removeItem('ls_ses')}catch(e){}location.hash=OWQ()?'#owner':'';location.reload()},logout(){try{const pp=document.getElementById('pp');pp&&pp.remove();const md=document.getElementById('md');md&&(md.hidden=true);const sb=document.getElementById('sb');sb&&sb.classList.remove('open')}catch(e){}setSES(null);PPD=false;if(CLOUD&&!LOC&&!OWQ()){setTok(null);CAN=false}location.hash='#login';draw()},
gpw(k,id){const o=k=='emp'?S.staff.find(x=>x.id==id):S.students.find(x=>x.id==id),f=k=='emp'?'pass':k=='par'?'ppass':'spass';o[f]=GPW();lg('Password generated');try{save()}catch(e){}toast('New password: '+o[f]);draw()},
shl(k,id){const g=LGO(k,id);if(LGDEF.indexOf(String(g.p||''))>-1){toast('Set a personal password first');return}S.lgsent=S.lgsent||{};S.lgsent[k+id]=new Date().toLocaleDateString();try{save()}catch(e){}setTimeout(draw,400);window.open('https://wa.me/'+WNUM(g.o.phone)+'?text='+encodeURIComponent(g.msg),'_blank')},
cpy(k,id){const g=LGO(k,id);try{navigator.clipboard.writeText(g.msg).then(()=>toast('Login copied'),()=>toast('Copy not allowed here'))}catch(e){toast('Copy not allowed here')}},
mypw(){if(!LOC&&SES().role=='admin'){CAPW();return}const u=SES();if(u.role!='admin'){toast('Please ask your school admin to change your password.');return}if(!LOC&&!CAN){toast('Please ask your school admin to change your password.');return}
const key=u.role=='admin'?'p':u.role=='employee'?'pass':u.role=='parent'?'ppass':'spass';
const recs=()=>u.role=='admin'?[S.auth.admin]:u.role=='employee'?S.staff.filter(x=>x.id==u.id):u.role=='student'?S.students.filter(x=>x.id==u.id):S.students.filter(x=>intl(x.phone)==intl(u.ph));
PWMODAL({title:'Change my password',info:'<p class="mu" style="margin:0 0 4px">'+(u.role=='admin'?'This is the school admin password. Your username stays the same.':'Your username stays the same. Only you will know the new password.')+'</p>',run:(c,n)=>{const r=recs();if(!r.length||!r.some(x=>x[key]==c))return 'Current password is wrong.';r.forEach(x=>{x[key]=n});lg('Password changed ('+PORT[u.role][0]+')');save();draw()}})},
cpw(k,id){if(!LOC&&k=='admin'){CAPW();return}const o=k=='admin'?S.auth.admin:k=='emp'?S.staff.find(x=>x.id==id):S.students.find(x=>x.id==id),f=k=='admin'?['u','p']:k=='emp'?['user','pass']:[k=='par'?'ppass':'spass'];form('Change login',f.map(x=>[x,x=='u'||x=='user'?'Username':'Password','text']),o,v=>{Object.assign(o,v);lg('Login changed');toast('Login updated')})},
myrep(){form('Submit weekly report',[['date','Report date','date'],['month','Month','sel',repMonths()],['wk','Week of the month','sel',repWeeks],['done','Completed tasks','area'],['pending','Pending tasks','area'],['goals','Next week goals','area']],{date:today(),month:MN[+today().slice(5,7)-1]+' '+today().slice(0,4),wk:'Week '+Math.min(5,Math.ceil(+today().slice(8,10)/7))},r=>{r.date=r.date||today();r.week=repWeekDate(r);r.id=uid();r.staff=SES().id;r.status='Submitted';S.reports.push(r);lg('Report submitted');toast('Report submitted')})},
close(){$('#md').hidden=true},menu(){$('#sb').classList.toggle('open')},
add(k){const c=C[k];form(c.add,c.f,c.def?c.def():{},r=>{c.pre&&c.pre(r);r.id=uid();S[SK(k)].push(r);lg('Added '+NAME[k]);toast('Saved')})},
edit(k,id){const c=C[k],r=S[SK(k)].find(x=>x.id==id);form('Edit '+NAME[k],c.f,r,v=>{Object.assign(r,v);c.pre&&c.pre(r);lg('Edited '+NAME[k]);toast('Updated')})},
del(k,id){form('Delete this '+NAME[k]+'?',[],{},()=>{S[SK(k)]=S[SK(k)].filter(x=>x.id!=id);if(k=='students'){S.fees=S.fees.filter(f=>f.sid!=id);S.exams=S.exams.filter(e=>e.sid!=id)}lg('Deleted '+NAME[k]);toast('Deleted')},'Delete')},
lflt(k,id){FL[k]=id;FL.lgp=1;FL.lgq='';FL.lgc='';FL.lgs='';draw()},
lpg(k,id){FL.lgp=+id;draw()},
lsv(k,id,b){const r=lgRows(k).find(x=>x.id==id);if(!r)return;const c=b.closest('tr,.xlc'),g=q=>{const e=c.querySelector(q);return e?String(e.value||'').trim():null},nu=g('.lun'),v=g('.lpw'),pu=g('.lpu'),pp=g('.lpp'),o=r.o,oldKey=lgKey(k,o);
if(nu!==null){if(!nu){toast('Type a username first');return}if(/\s/.test(nu)){toast('Username cannot have spaces');return}if(lgRows(k).some(x=>x.id!=r.id&&String(x.user||'').toLowerCase()==nu.toLowerCase())){toast('This username is already used. Choose a different one.');return}}
if(v===''&&(r.need||!r.pw)){toast('Type a password first');return}
if(v){if(LGDEF.indexOf(v)>-1){toast('Choose a different password (not a default one)');return}if(lgRows(k).some(x=>x.id!=r.id&&!x.need&&x.pw==v)){toast('Another person already has this password. Use a different one.');return}}
let parOld=null;if(k=='stu'&&pu!==null){if(!pu){toast('Type the parent username first');return}if(/\s/.test(pu)){toast('Parent username cannot have spaces');return}parOld=intl(o.phone);if(intl(pu)!=parOld&&S.students.some(x=>intl(x.phone)==intl(pu)&&intl(x.phone)!=parOld&&x.guardian!=o.guardian)){toast('This parent username is already used by another family.');return}}
if(k=='stu'&&pp&&LGDEF.indexOf(pp)>-1){toast('Choose a different parent password (not a default one)');return}
let uc=0;if(nu!==null&&nu!=String(r.user||'')){uc=1;if(k=='stu')o.adm=nu;else if(k=='emp')o.user=nu;else(r.kids||[o]).forEach(s=>s.phone=nu)}
if(v){lgSetPw(k,r,v)}
if(k=='stu'&&parOld!==null){const fam=S.students.filter(x=>intl(x.phone)==parOld);if(pu!=String(o.phone||'')){fam.forEach(x=>x.phone=pu);uc=1}if(pp&&pp!=String(o.ppass||'')){fam.forEach(x=>x.ppass=pp);uc=1}}
if(uc){S.pwset=S.pwset||{};const nk=lgKey(k,o);if(S.pwset[oldKey]&&nk!=oldKey)S.pwset[nk]=1;if(S.lgsent)delete S.lgsent[k+r.id]}
lg('Login changed');try{save()}catch(e){}toast('Saved');draw()},
lcls(k){const all=lgRows(k).sort((a,b)=>clsNum(a.cls)-clsNum(b.cls)||String(a.name||'').localeCompare(String(b.name||''))),role=k=='emp'?'employee':k=='par'?'parent':'student',g={};all.forEach(r=>{const c=r.cls||'No class';(g[c]=g[c]||[]).push(r)});const w=window.open('','_blank');if(!w){toast('Allow pop-ups to print');return}
w.document.write('<title>Class-wise logins</title><style>body{font:13px Arial;margin:14px}h2{margin:18px 0 6px;border-bottom:2px solid #1d4ed8;padding-bottom:3px;page-break-after:avoid}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:5px 8px;text-align:left}th{background:#eef3ff}.c{page-break-inside:avoid}</style><h1>'+esc(S.set.name)+' - '+role+' logins (class-wise)</h1><p>Link: '+esc(LBASE())+'#'+role+'-login</p>'+Object.keys(g).map(c=>'<div class="c"><h2>'+esc(c)+' ('+g[c].length+')</h2><table><tr><th>#</th><th>Name</th><th>'+'Username'+'</th><th>Password</th>'+(k=='stu'?'<th>Parent username</th><th>Parent password</th>':'')+'</tr>'+g[c].map((r,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(r.name)+'<br><small>'+esc(r.sub)+'</small></td><td><b>'+esc(r.user)+'</b></td><td><b>'+((r.need&&!LOC)?'(not set)':r.pw?esc(r.pw):'(hidden)')+'</b></td>'+(k=='stu'?'<td><b>'+esc(r.o.phone)+'</b><br><small>'+esc(r.o.guardian||'')+'</small></td><td><b>'+esc(lgPP(r.o))+'</b></td>':'')+'</tr>').join('')+'</table></div>').join('')+'<script>setTimeout(function(){print()},300)<\/script>');w.document.close()},
lhid(k){const todo=lgRows(k).filter(r=>!r.need&&!r.pw);if(!todo.length){toast('Nothing hidden');return}if(!confirm('Make '+todo.length+' hidden password(s) visible?\n\nEach of these people gets a NEW password, and their old password stops working. Send them the new one.'))return;todo.forEach(r=>lgSetPw(k,r,lgGen(k)));lg('Hidden passwords regenerated: '+todo.length);try{save()}catch(e){}toast(todo.length+' new passwords created');FL.lgs='unsent';FL.lgp=1;draw()},
lone(k,id){const r=lgRows(k).find(x=>x.id==id);if(!r)return;const p=lgGen(k);lgSetPw(k,r,p);lg('Password generated');try{save()}catch(e){}toast('New password: '+p);draw()},
lbulk(k){const n=Math.max(1,Math.min(500,+(document.getElementById('lgbn')||{}).value||+FL.lgn||50)),todo=lgFilt(k).filter(r=>r.need).slice(0,n);if(!todo.length){toast('Everyone here already has a password');return}todo.forEach(r=>lgSetPw(k,r,lgGen(k)));lg('Bulk passwords: '+todo.length);try{save()}catch(e){}toast(todo.length+' passwords created');FL.lgs='unsent';FL.lgp=1;draw()},
lcsv(k){const rows=lgFilt(k),q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"',csv=['Class,Name,Detail,Username,Password'+(k=='stu'?',Parent name,Parent username,Parent password':'')].concat(rows.map(r=>[r.cls,r.name,r.sub,r.user,(r.need&&!LOC)?'':r.pw].concat(k=='stu'?[r.o.guardian,r.o.phone,(lgNeed('par',r.o)&&!LOC)?'':r.o.ppass]:[]).map(q).join(','))).join('\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='portal-logins-'+k+'.csv';document.body.appendChild(a);a.click();a.remove()},
lprn(k){const rows=lgFilt(k).filter(r=>!r.need||LOC),role=k=='emp'?'employee':k=='par'?'parent':'student',w=window.open('','_blank');if(!w){toast('Allow pop-ups to print');return}w.document.write('<title>Login slips</title><style>body{font:14px Arial;margin:14px}.s{display:inline-block;width:46%;border:1px dashed #666;padding:10px;margin:6px;vertical-align:top;page-break-inside:avoid}</style><h3>'+esc(S.set.name)+' - '+role+' logins</h3>'+rows.map(r=>'<div class="s"><b>'+esc(r.name)+'</b><br>'+esc(r.sub)+'<br>Link: '+esc(LBASE())+'#'+role+'-login<br>Username: <b>'+esc(r.user)+'</b><br>Password: <b>'+esc(r.pw)+'</b>'+(k=='stu'?'<hr>Parent: '+esc(r.o.guardian||'')+'<br>Parent username: <b>'+esc(r.o.phone)+'</b><br>Parent password: <b>'+esc(lgPP(r.o))+'</b>':'')+'</div>').join('')+'<script>setTimeout(function(){print()},300)<\/script>');w.document.close()},
rsave(){const c=rsCfg(),sub=String(c.subject||'').trim(),tot=+c.total;if(!sub){toast('Type the subject');return}if(!(tot>0)){toast('Total marks must be more than 0');return}
const rows=[...document.querySelectorAll('.rsr')];let bad='';
const seen={};rows.forEach(r=>{const v=r.querySelector('.rr').value.trim().toLowerCase();if(!v)return;if(seen[v])bad=v;seen[v]=1});S.students.filter(x=>x.cls==c.cls&&x.roll&&!rows.some(r=>+r.dataset.id==x.id)).forEach(x=>{if(seen[String(x.roll).trim().toLowerCase()])bad=x.roll});
if(bad){toast('Roll no '+bad+' is used twice in this class. Give each child a different roll no.');return}
let n=0,sk=0;const chg=[];const by=(S.staff.find(x=>x.id==SES().id)||{}).name||'Admin',on=new Date().toLocaleDateString();
for(const r of rows){const sid=+r.dataset.id,st=S.students.find(x=>x.id==sid),mv=r.querySelector('.rm').value.trim(),rv=r.querySelector('.rr').value.trim();if(st)st.roll=rv;if(mv==='')continue;const m=+mv;if(isNaN(m)||m<0||m>tot){toast('Marks of '+st.name+' must be between 0 and '+tot);return}
}
for(const r of rows){const sid=+r.dataset.id,mv=r.querySelector('.rm').value.trim();if(mv==='')continue;const m=+mv,key=rsKey({sid,subject:sub,test:c.test}),ex=S.exams.find(e=>rsKey(e)==key);if(!ex||ex.marks!=m)chg.push({sid,m});if(ex){ex.marks=m;ex.total=tot;ex.by=by;ex.on=on}else S.exams.push({id:Math.max(0,...S.exams.map(e=>e.id))+1,sid,subject:sub,test:c.test,marks:m,total:tot,by,on});n++}
chg.forEach(q=>{const s=S.students.find(x=>x.id==q.sid);if(s)sendMsg(s.id,'Result notification','Dear '+s.guardian+', '+s.name+(s.roll?' (Roll no '+s.roll+')':'')+' scored '+q.m+'/'+tot+' in '+sub+' ('+c.test+'). Full result is in the Parent Portal.')});lg('Results saved: '+c.cls+' '+sub+' ('+n+')');try{save()}catch(e){}toast(n+' results saved and sent to student portal and parents.');draw()},
flt(k,id){FL[k]=id;draw()},
promo(k,id){if((SES().role||'admin')!='admin'){toast('Only the admin can promote students');return}const r=S.students.find(x=>x.id==id);const nx=CL[CL.indexOf(r.cls)+1];if(!nx){r.status='Passed out';lg('Passed out '+r.name);save();toast(r.name+' marked as passed out');draw();return}r.cls=nx;r.roll=nextRoll(r.cls,r.id);lg('Promoted '+r.name);save();toast(r.name+' promoted to '+r.cls);draw()},
col(k,id){const r=S.fees.find(f=>f.id==id),late=fst(r)=='Overdue'&&!r.fa,fn=+S.set.fine||0;form('Collect payment - '+esc(sn(r.sid)),[['amt','Amount received (Rs)','number'],['mode','Payment mode','sel',['Cash','Bank','Online']]],{amt:bal(r)+(late?fn:0),mode:'Cash'},v=>{if(late){r.amount+=fn;r.fa=1}const a=Math.max(0,Math.min(v.amt,bal(r)));r.paid+=a;S.pays.push({fid:r.id,amt:a,date:today(),mode:v.mode,rn:'RC-'+(1001+S.pays.length),by:(S.staff.find(x=>x.id==SES().id)||{}).name||'Admin'});const s=S.students.find(x=>x.id==r.sid);if(S.rules.rcpt&&s)sendMsg(s.id,'Payment receipt',rcp(r,s));lg('Payment '+money(a)+' from '+sn(r.sid));toast('Payment recorded')},'Record payment',late?`<p class="mu">A late fine of ${money(fn)} will be added.</p>`:'')},
dsc(k,id){const r=S.fees.find(f=>f.id==id),g=(+r.amount||0)+(+r.disc||0);form('Discount - '+esc(sn(r.sid)),[['typ','Discount type','sel',['Amount (Rs)','Percent (%)']],['val','Discount value','number'],['why','Reason (optional)','text','opt']],{typ:'Amount (Rs)',val:r.disc||0,why:r.dwhy||''},v=>{let d=v.typ=='Percent (%)'?Math.round(g*(+v.val||0)/100):Math.round(+v.val||0);d=Math.max(0,Math.min(d,g));if(g-d<(+r.paid||0))d=g-(+r.paid||0);r.amount=g-d;r.disc=d;r.dwhy=d?String(v.why||'').trim():'';lg((d?'Discount '+money(d):'Discount removed')+' for '+sn(r.sid));toast(d?'Discount applied':'Discount removed')},'Apply discount',`<div class="cb"><span>Fee</span><b style="margin-left:auto">${esc(r.month)}</b></div><div class="cb"><span>Original amount</span><b style="margin-left:auto">${money(g)}</b></div><div class="cb"><span>Already paid</span><b style="margin-left:auto">${money(r.paid)}</b></div><p class="mu">Enter 0 to remove the discount.</p>`)},
rec(k,id){const r=S.fees.find(f=>f.id==id),s=S.students.find(x=>x.id==r.sid);if(!s)return;form('Receipt',[],{},()=>{sendMsg(s.id,'Payment receipt',rcp(r,s));openWa(S.msgs[0]);toast('Opening WhatsApp')},'Send on WhatsApp',`<div class="cb"><span>Student</span><b style="margin-left:auto">${esc(s.name)}</b></div><div class="cb"><span>Fee</span><b style="margin-left:auto">${esc(r.month)}</b></div><div class="cb"><span>Paid</span><b style="margin-left:auto">${money(r.paid)}</b></div><div class="cb"><span>Balance</span><b style="margin-left:auto">${money(bal(r))}</b></div>`)},
chl(k,id){if(window.ESMOS_CHALLAN&&ESMOS_CHALLAN.view){ESMOS_CHALLAN.view(id);return}const r=S.fees.find(f=>f.id==id);form('Fee challan',[],{},()=>{},'Close',`<div class="cb"><span>Student</span><b style="margin-left:auto">${esc(sn(r.sid))}</b></div><div class="cb"><span>Fee</span><b style="margin-left:auto">${esc(r.month)}</b></div>${r.disc?`<div class="cb"><span>Fee</span><b style="margin-left:auto">${money(r.amount+r.disc)}</b></div><div class="cb"><span>Discount${r.dwhy?' ('+esc(r.dwhy)+')':''}</span><b style="margin-left:auto;color:#16a34a">- ${money(r.disc)}</b></div>`:''}<div class="cb"><span>Amount</span><b style="margin-left:auto">${money(r.amount)}</b></div><div class="cb"><span>Due date</span><b style="margin-left:auto">${r.due}</b></div><div class="cb"><span>Status</span>${badge(fst(r))}</div>`)},
gen(){let n=0;act().forEach(s=>{if(!S.fees.some(f=>f.sid==s.id&&f.month==mon())){S.fees.push({id:uid(),sid:s.id,month:mon(),due:today().slice(0,8)+String(S.set.dueDay).padStart(2,'0'),amount:feeOf(s),paid:0});n++}});save();toast(n+' challans generated for '+mon());draw()},
struct(){form('Class-wise fee structure',CL.map(c=>[c,c+' monthly fee (Rs)','number']),S.struct,v=>{Object.assign(S.struct,v);toast('Fee structure saved')})},
rv(k,id){S.reports.find(x=>x.id==id).status='Manager Reviewed';lg('Report reviewed');save();draw()},
ap(k,id){const r=S.reports.find(x=>x.id==id);form('Principal approval',[['rating','Performance rating (1-5)','number']],{rating:4},v=>{r.status='Approved';r.rating=Math.min(5,Math.max(1,v.rating));lg('Report approved')},'Approve')},
sub(k,id){const r=S.tt.find(x=>x.id==id);form('Substitute teacher',[['teacher','Teacher','sel',()=>S.staff.filter(s=>s.status=='Active'&&s.role=='Teacher').map(s=>s.name)]],r,v=>{r.teacher=v.teacher;r.subst=1;lg('Substitute assigned');toast('Substitute assigned')})},
apv(k,id){const r=S.adm.find(x=>x.id==id),cf=+S.struct[r.cls]||0;form('Approve admission - '+esc(r.name),[['afee','Admission fee (Rs) - enter 0 for no admission fee','number'],['mfee','Monthly fee for this child (Rs)','number'],['adue','Admission fee due date','date']],{afee:15000,mfee:cf,adue:today()},v=>{const s={id:uid(),adm:nextAdm(),name:r.name,cls:r.cls,guardian:r.guardian,phone:r.phone,status:'Active'};if(v.mfee>0&&v.mfee!=cf)s.mfee=v.mfee;S.students.push(s);if(v.afee>0)S.fees.push({id:uid(),sid:s.id,month:'Admission fee',due:v.adue||today(),amount:v.afee,paid:0,extra:1,xt:'Admission Fee'});r.status='Approved';sendMsg(s.id,'Admission confirmation','Dear '+s.guardian+', admission of '+s.name+' to '+s.cls+' is confirmed. Admission no: '+s.adm+'. Welcome to '+S.set.name+'.');lg('Admission approved: '+r.name);toast(r.name+' enrolled as '+s.adm)},'Approve & enrol','<p class="mu">Class monthly fee is '+money(cf)+'. Change the monthly fee below if this child should pay a different amount. You can change it later from the student\'s Edit form.</p>')},
wl(k,id){S.adm.find(x=>x.id==id).status='Waiting';save();draw()},rj(k,id){S.adm.find(x=>x.id==id).status='Rejected';save();draw()},
mk(k,id){S.att[A.d]=S.att[A.d]||{};S.att[A.d][k]=id;save();draw()},
allp(){S.att[A.d]=S.att[A.d]||{};S.students.filter(s=>s.cls==A.c&&s.status=='Active').forEach(s=>S.att[A.d][s.id]='P');save();draw()},
savea(){const d=S.att[A.d]||{};let n=0;if(S.rules.abs)S.students.filter(s=>s.cls==A.c&&d[s.id]=='A'&&!S.al[A.d+'_'+s.id]).forEach(s=>{sendMsg(s.id,'Absent alert',fill(TPL.abs[1],s));S.al[A.d+'_'+s.id]=1;n++});lg('Attendance saved: '+A.c);save();toast('Saved. '+n+' absent alerts ready in WhatsApp page');draw()},
wsend(){W.aud=$('#wa-aud').value;const x=$('#wa-tx').value;if(W.aud=='num'){W.no=$('#wa-no').value;if(!/^\d{11,15}$/.test(intl(W.no)))return toast('Enter a valid WhatsApp number');const m={id:uid(),sid:0,to:'Other number',phone:W.no,tpl:TPL[W.tpl][0],text:x.split('{g}').join('Parent').split('{name}').join('your child').split('{amt}').join(''),time:new Date().toLocaleString(),st:'Queued'};S.msgs.unshift(m);openWa(m);lg('Message to other number');save();toast('Opening WhatsApp');draw();return}const t=tg(W.aud);if(!t.length)return toast('No parents match this group');t.forEach(s=>sendMsg(s.id,TPL[W.tpl][0],fill(x,s)));lg('Queued '+t.length+' messages');save();toast(t.length+' messages ready. Tap Send on each row below');draw()},
wsent(k,id){const m=S.msgs.find(x=>x.id==id);if(m){m.st='Sent';save();setTimeout(draw,500)}},
emsg(k,id){const m=S.msgs.find(x=>x.id==id);form('Edit message',[['text','Message','area']],m,v=>{m.text=v.text;toast('Message updated')})},
addslot(k){const [c,d,p]=k.split('|');form('Add period',C.timetable.f,{cls:c,day:d,period:+p},r=>{r.id=uid();S.tt.push(r);lg('Added period');toast('Saved')})},
wrun(){if(!S.rules.due)return toast('Turn on the reminder rule first');let n=0;S.fees.forEach(f=>{if(fst(f)=='Overdue'&&f.lr!=today()){const s=S.students.find(x=>x.id==f.sid);if(s){sendMsg(s.id,'Fee reminder',fill(TPL.fee[1],s));f.lr=today();n++}}});save();toast(n+' reminders ready. Tap Send on each row below');draw()},
payone(k,id){const s=S.staff.find(x=>x.id==id);S.payroll.push({sid:s.id,month:window.PMO||mm(),net:PN(s),date:today()});lg('Salary paid: '+s.name);save();toast('Salary paid to '+s.name);draw()},
payall(){let n=0;S.staff.filter(s=>s.status=='Active'&&!S.payroll.some(p=>p.sid==s.id&&p.month==(window.PMO||mm()))).forEach(s=>{S.payroll.push({sid:s.id,month:(window.PMO||mm()),net:PN(s),date:today()});n++});save();toast(n+' salaries paid');draw()},
slip(k,id){const s=S.staff.find(x=>x.id==id),r=(a,b)=>`<div class="cb"><span>${a}</span><b style="margin-left:auto">${b}</b></div>`;form('Salary slip - '+(window.PMO||mm()),[],{},()=>{},'Close',r('Employee',esc(s.name))+r('Basic salary',money(s.salary))+r('Allowances',money(s.allow))+r('Deductions and advance',money(s.ded))+r('Net pay',money(PN(s))))},
ebrand(){BRANDUI(S.set,k=>{lg(k=='reset'?'Branding reset':'Branding changed');toast(k=='reset'?'Default look restored':'School look saved');save();THEME();draw()})},
eset(){form('School settings',[['name','School name'],['session','Academic session'],['dueDay','Fee due day (1-28)','number'],['fine','Late fine (Rs)','number'],['api','WhatsApp API key','password']],S.set,v=>{Object.assign(S.set,v);lg('Settings changed');toast('Settings saved')})},
bkup(){if(!LOC){CBKUP();return}$('#bk').value=JSON.stringify(S);toast('Backup created. Copy the text and keep it safe')},
rest(){try{const o=JSON.parse($('#bk').value);if(!o.students)throw 0;S=o;save();toast('Backup restored');draw()}catch(e){toast('That backup text is not valid')}},
rst(){if(!LOC){toast('Demo data is never loaded into a real school.');return}form('Reset all data to demo data?',[],{},()=>{S=seed();toast('Demo data restored')},'Reset')}};
const CH={rvhm(v){RV.m=v;draw()},rvh(v,t){RV[t.dataset.k]=v;draw()},rule(v,t){S.rules[t.dataset.r]=t.checked;save()},tfa(v,t){S.set.tfa=t.checked?1:0;save()},ad(v){A.d=v||today();draw()},ac(v){A.c=v;draw()},pg(v){P.g=v;draw()},wt(v){W.aud=$('#wa-aud').value;W.no=$('#wa-no').value;W.tpl=v;W.text=TPL[v][1];draw()},tperm(v,t){const x=S.staff.find(z=>z.id==t.dataset.id);if(!x)return;if(!Array.isArray(x.perms))x.perms=TPM.map(m=>m[0]).filter(m=>TPDEF(x,m));const m=t.dataset.m,i=x.perms.indexOf(m);if(t.checked&&i<0)x.perms.push(m);if(!t.checked&&i>=0)x.perms.splice(i,1);lg('Teacher permission changed: '+x.name);save();draw()},
perm(v,t){const a=S.roles[t.dataset.r],m=t.dataset.m,i=a.indexOf(m);if(t.checked&&i<0)a.push(m);if(!t.checked&&i>=0)a.splice(i,1);lg('Permission changed: '+t.dataset.r);save()}};
/* ===== Teacher: enter marks by roll no (roll nos are given by admin) ===== */
H.rmodal=function(){const c=rsCfg(),cls=TCLX([...new Set(CL.concat(S.students.map(s=>s.cls)))]),subs=[...new Set(S.exams.map(e=>e.subject))],m=$('#md');m.hidden=false;
m.innerHTML=`<form class="mb" id="rmf"><h3>Enter marks by roll no</h3><p class="mu">Roll numbers are given by the admin. Choose the class, type the roll no and the marks. Marks go only to that child's Student and Parent portal.</p><label>Class<select name="cls">${cls.map(x=>`<option${c.cls==x?' selected':''}>${esc(x)}</option>`).join('')}</select></label><label>Roll no<input name="roll" autocomplete="off" inputmode="numeric" required placeholder="e.g. 7"></label><div id="rmw" class="mu" style="margin:-4px 0 12px;min-height:20px"></div><label>Subject<input name="subject" list="rsub2" required value="${esc(c.subject)}" placeholder="e.g. Mathematics"><datalist id="rsub2">${subs.map(x=>`<option value="${esc(x)}">`).join('')}</datalist></label><label>Test<select name="test">${['Monthly test','Midterm','Final'].map(x=>`<option${c.test==x?' selected':''}>${x}</option>`).join('')}</select></label><label>Marks obtained<input name="marks" type="number" min="0" step="0.5" required></label><label>Total marks<input name="total" type="number" min="1" step="any" required value="${c.total}"></label><div class="ra"><button type="button" class="bt gh" data-a="close">Cancel</button><button type="button" class="bt gh" id="rmn">Save &amp; next</button><button class="bt">Save</button></div></form>`;
const f=m.querySelector('form'),E=f.elements,W=m.querySelector('#rmw');
const find=()=>{const r=E.roll.value.trim().toLowerCase();return r?S.students.find(s=>s.cls==E.cls.value&&s.status=='Active'&&String(s.roll||'').trim().toLowerCase()==r):null};
const look=()=>{const s=find(),r=E.roll.value.trim();if(!r){W.innerHTML='';return}if(!s){W.innerHTML='<span style="color:#dc2626">No active student with roll no '+esc(r)+' in '+esc(E.cls.value)+'</span>';return}const ex=S.exams.find(e=>rsKey(e)==rsKey({sid:s.id,subject:E.subject.value,test:E.test.value}));W.innerHTML='<b>'+esc(s.name)+'</b> &middot; Adm '+esc(s.adm)+(ex?' &middot; current marks '+ex.marks+'/'+ex.total+' (will be updated)':'')};
const go=next=>{if(!f.reportValidity())return;const s=find();if(!s){toast('Roll no not found in this class');return}if(!TSUBOK(s,E.subject.value)){toast('In '+s.cls+' you can enter marks only for: '+(TSUBSFOR(s.cls).join(', ')||'no subject set'));return}const sub=E.subject.value.trim(),tot=+E.total.value,mk=+E.marks.value,test=E.test.value;if(!(tot>0)||isNaN(mk)||mk<0||mk>tot){toast('Marks must be between 0 and '+tot);return}
const key=rsKey({sid:s.id,subject:sub,test}),ex=S.exams.find(e=>rsKey(e)==key),by=(S.staff.find(x=>x.id==SES().id)||{}).name||'Admin',on=new Date().toLocaleDateString(),chg=!ex||ex.marks!=mk;
if(ex){ex.marks=mk;ex.total=tot;ex.by=by;ex.on=on}else S.exams.push({id:Math.max(0,...S.exams.map(e=>e.id))+1,sid:s.id,subject:sub,test,marks:mk,total:tot,by,on});
if(chg)sendMsg(s.id,'Result notification','Dear '+s.guardian+', '+s.name+(s.roll?' (Roll no '+s.roll+')':'')+' scored '+mk+'/'+tot+' in '+sub+' ('+test+'). Full result is in the Parent Portal.');
Object.assign(rsCfg(),{cls:E.cls.value,subject:sub,test,total:tot});lg('Marks saved: '+s.name+' '+sub);try{save()}catch(e){}toast(s.name+' (Roll '+s.roll+'): '+mk+'/'+tot+' saved');
if(next){E.roll.value='';E.marks.value='';W.innerHTML='';E.roll.focus();draw()}else{m.hidden=true;draw()}};
f.onsubmit=e=>{e.preventDefault();go(false)};m.querySelector('#rmn').onclick=()=>go(true);
['input','change'].forEach(ev=>f.addEventListener(ev,look));
E.roll.addEventListener('keydown',e=>{if(e.key=='Enter'){e.preventDefault();E.marks.focus()}});
E.marks.addEventListener('keydown',e=>{if(e.key=='Enter'){e.preventDefault();go(true)}});
setTimeout(()=>E.roll.focus(),50)};
{const _a=H.add;H.add=function(k){if(k=='exams')return H.rmodal();return _a.apply(this,arguments)}}

/* ===== Accountant portal ===== */
const ACN=[['adash','home','Accounts Dashboard','Collections, dues and expenses at a glance'],['acollect','fee','Collect Fee','Find a student by roll no, admission no or name'],['apays','fin','Payments & Daily Report','Every payment received, by date and mode'],['adef','par','Defaulters','Overdue fees and parent reminders']];
const ACS={q:'',c:''},APS={from:'',to:'',mode:''},ADS={c:''};
const pfe=p=>S.fees.find(f=>f.id==p.fid),pst=p=>{const f=pfe(p);return f?S.students.find(s=>s.id==f.sid):null},
byMode=L=>{const m={};L.forEach(p=>m[p.mode]=(m[p.mode]||0)+p.amt);return m},
modeBars=L=>{const m=byMode(L),t=sum(L,p=>p.amt);return Object.entries(m).map(([k,v])=>`<div class="mu" style="margin:0">${esc(k)}: <b>${money(v)}</b></div><div class="pb"><div style="width:${t?v/t*100:0}%"></div></div>`).join('')||'<p class="em">No payments in this period.</p>'},
payLine=p=>{const s=pst(p);return`<div class="cb pl-r"><span>${esc(s?s.name:'Unknown')}</span><span class="mu" style="margin:0 0 0 auto">${esc(p.date)} &middot; ${esc(p.mode)}</span><b>${money(p.amt)}</b></div>`};
function adash(){const F=fin(),td=today(),P=FCLS()?S.pays.filter(p=>payCls(p)==FCLS()):S.pays,tp=P.filter(p=>p.date==td),col=sum(tp,p=>p.amt),pm=P.filter(p=>p.date.slice(0,7)==mm()),u=S.staff.find(x=>x.id==SES().id)||{name:'Accountant'},
dl=act().filter(s=>!FCLS()||s.cls==FCLS()).map(s=>({s,b:sum(S.fees.filter(f=>f.sid==s.id&&fst(f)=='Overdue'),bal)})).filter(x=>x.b>0).sort((a,b)=>b.b-a.b).slice(0,6),
cp=CL.filter(c=>!FCLS()||c==FCLS()).map(c=>[c,sum(S.students.filter(s=>s.cls==c),s=>owed(s.id))]),mx=Math.max(1,...cp.map(x=>x[1]));
return`<div class="hero"><div><h2>Welcome, ${esc(u.name)}</h2><p>Accounts - ${esc(S.set.name)}. Collections, dues and expenses in one place.</p></div><div><a class="bt" href="#acollect">Collect fee</a><a class="bt" href="#adef">Defaulters</a><a class="bt" href="#finance">Add expense</a><a class="bt" href="#payroll">Payroll</a></div></div>
${FCHIPS('fin',FNOTE())}<div class="g4">${stat('fee','Collected today',money(col),tp.length+' payments today','c-g')}${stat('fin','Collected this month',money(F.revM),'Net '+money(F.revM-F.eM),'c-b')}${stat('adm','Pending fees',money(F.pend),S.fees.filter(f=>bal(f)>0).length+' open challans','c-r')}${stat('pay','Expenses this month',money(F.eM),'Bills, rent and salaries','c-r')}</div>
<div class="two"><div class="card"><div class="tb"><h3>Recent payments</h3><a class="bt sm gh" href="#apays" style="margin-left:auto">All payments</a></div>${P.slice(-8).reverse().map(payLine).join('')||'<p class="em">No payments yet.</p>'}</div><div class="card"><div class="tb"><h3>Overdue - highest balance</h3><a class="bt sm gh" href="#adef" style="margin-left:auto">See all</a></div>${dl.map(x=>`<div class="cb"><span>${esc(x.s.name)} <span class="mu">${esc(x.s.cls)}</span></span><b style="margin-left:auto">${money(x.b)}</b><button class="bt sm" data-a="rem" data-id="${x.s.id}">Remind</button></div>`).join('')||'<p class="em">No overdue fees.</p>'}</div></div>
<div class="two"><div class="card"><h3>Collection by payment mode (this month)</h3>${modeBars(pm)}</div><div class="card"><h3>Pending fees by class</h3>${cp.map(x=>`<div class="mu" style="margin:0">${esc(x[0])}: <b>${money(x[1])}</b></div><div class="pb"><div style="width:${x[1]/mx*100}%"></div></div>`).join('')}</div></div>`}
function acRes(){const q=ACS.q.trim().toLowerCase(),c=ACS.c;if(!q&&!c)return'<p class="em">Type a roll no, admission no, name or phone - or pick a class.</p>';
let L=S.students.filter(s=>s.status=='Active'&&(!c||s.cls==c)&&(!q||[s.roll,s.adm,s.name,s.guardian,s.phone].join(' ').toLowerCase().indexOf(q)>-1)).sort((a,b)=>(parseInt(a.roll)||9999)-(parseInt(b.roll)||9999)||String(a.name).localeCompare(b.name));const tot=L.length;L=L.slice(0,25);if(!L.length)return'<p class="em">No student found.</p>';
return L.map(s=>{const fs=S.fees.filter(f=>f.sid==s.id).slice().reverse();return`<div class="card" style="margin-bottom:12px"><div class="tb"><h3>${esc(s.name)} <span class="mu">Roll ${esc(s.roll||'-')} &middot; ${esc(s.cls)} &middot; ${esc(s.adm)}</span></h3><button class="bt sm blue" data-a="acnew" data-id="${s.id}" style="margin-left:auto">New challan</button></div><div class="mu">Guardian: ${esc(s.guardian)} &middot; ${esc(s.phone)} &middot; Total due: <b>${money(owed(s.id))}</b></div>${fs.map(f=>`<div class="cb"><span>${esc(f.month)}</span><span class="mu" style="margin:0 0 0 auto">Due ${esc(f.due)} &middot; Paid ${money(f.paid)} of ${money(f.amount)}</span>${badge(fst(f))}${bal(f)>0?`<button class="bt sm" data-a="col" data-k="fees" data-id="${f.id}">Collect</button>`:''}${f.paid>0?`<button class="bt sm gh" data-a="rec" data-k="fees" data-id="${f.id}">Receipt</button>`:''}</div>`).join('')||'<p class="em">No challans yet.</p>'}</div>`}).join('')+(tot>25?`<p class="mu">Showing 25 of ${tot}. Type more to narrow down.</p>`:'')}
function acollect(){return`<div class="card" style="margin-bottom:14px"><h3>Find student</h3><div style="display:flex;gap:8px;flex-wrap:wrap"><select data-acc="1"><option value="">All classes</option>${CL.map(c=>`<option${ACS.c==c?' selected':''}>${c}</option>`).join('')}</select><input id="acq" data-acq="1" placeholder="Roll no / adm no / name / phone" value="${esc(ACS.q)}" style="min-width:250px"></div></div><div id="acr">${acRes()}</div>`}
function apRange(){const f=APS.from||today().slice(0,8)+'01',t=APS.to||today();return{f,t,L:S.pays.filter(p=>p.date>=f&&p.date<=t&&(!APS.mode||p.mode==APS.mode)&&(!APS.c||payCls(p)==APS.c)).slice().sort((a,b)=>b.date.localeCompare(a.date))}}
function apRows(L){return L.map(p=>{const s=pst(p),f=pfe(p);return[p.date,p.rn||'-',s?s.name:'Unknown',s?(s.roll||''):'',s?s.cls:'',f?f.month:'',p.mode,p.by||'',p.amt]})}
function apays(){const r=apRange(),tot=sum(r.L,p=>p.amt),bm=byMode(r.L);
return FCHIPS('aps')+`<div class="card" style="margin-bottom:14px"><div class="tb" style="flex-wrap:wrap;gap:10px"><label style="margin:0">From<input type="date" data-ap="from" value="${r.f}"></label><label style="margin:0">To<input type="date" data-ap="to" value="${r.t}"></label><label style="margin:0">Mode<select data-ap="mode"><option value="">All</option>${['Cash','Bank','Online'].map(m=>`<option${APS.mode==m?' selected':''}>${m}</option>`).join('')}</select></label><button class="bt blue" data-a="apprn" style="margin-left:auto">Print report</button><button class="bt gh" data-a="apcsv">Download CSV</button></div></div>
<div class="g4">${stat('fin','Total received',money(tot),r.L.length+' payments','c-g')}${stat('fee','Cash',money(bm.Cash||0),'Selected period','c-b')}${stat('pay','Bank',money(bm.Bank||0),'Selected period','c-b')}${stat('adm','Online',money(bm.Online||0),'Selected period','c-b')}</div>
<div class="card" style="margin-top:18px"><h3>Payments</h3><div class="tw"><table><thead><tr><th>Date</th><th>Receipt</th><th>Student</th><th>Roll</th><th>Class</th><th>Fee</th><th>Mode</th><th>Received by</th><th>Amount</th></tr></thead><tbody>${apRows(r.L).map(x=>`<tr><td>${esc(x[0])}</td><td>${esc(x[1])}</td><td>${esc(x[2])}</td><td>${esc(x[3])}</td><td>${esc(x[4])}</td><td>${esc(x[5])}</td><td>${esc(x[6])}</td><td>${esc(x[7])}</td><td><b>${money(x[8])}</b></td></tr>`).join('')||'<tr><td colspan="9" class="em">No payments in this period.</td></tr>'}</tbody></table></div></div>`}
function adef(){const c=ADS.c,L=act().filter(s=>!c||s.cls==c).map(s=>{const o=S.fees.filter(f=>f.sid==s.id&&fst(f)=='Overdue');return{s,o,b:sum(o,bal),d:o.length?Math.max(...o.map(f=>Math.floor((Date.now()-Date.parse(f.due))/864e5))):0}}).filter(x=>x.o.length).sort((a,b)=>b.b-a.b);
return FCHIPS('ads')+`<div class="card" style="margin-bottom:14px"><div class="tb" style="flex-wrap:wrap;gap:10px"><span class="mu" style="margin:0">${L.length} students &middot; overdue <b>${money(sum(L,x=>x.b))}</b></span><button class="bt" data-a="wrun" style="margin-left:auto">Queue reminders for all</button></div><p class="mu">Queued reminders appear on the WhatsApp page, where each one is sent with one tap.</p></div>
<div class="card"><div class="tw"><table><thead><tr><th>Roll</th><th>Student</th><th>Class</th><th>Guardian</th><th>WhatsApp</th><th>Challans</th><th>Days late</th><th>Overdue</th><th></th></tr></thead><tbody>${L.map(x=>`<tr><td>${esc(x.s.roll||'')}</td><td>${esc(x.s.name)}</td><td>${esc(x.s.cls)}</td><td>${esc(x.s.guardian)}</td><td>${esc(x.s.phone)}</td><td>${x.o.length}</td><td>${x.d}</td><td><b>${money(x.b)}</b></td><td class="ac"><button class="bt sm" data-a="col" data-k="fees" data-id="${x.o[0].id}">Collect</button><button class="bt sm blue" data-a="rem" data-id="${x.s.id}">Remind</button></td></tr>`).join('')||'<tr><td colspan="9" class="em">No overdue fees. Well done!</td></tr>'}</tbody></table></div></div>`}
Object.assign(PG,{adash,acollect,apays,adef});
Object.assign(H,{tpreset(k,id){const x=S.staff.find(z=>z.id==id);if(!x)return;delete x.perms;lg('Teacher permissions reset: '+x.name);save();draw();toast('Default permissions restored')},rem(k,id){const s=S.students.find(x=>x.id==id);if(!s)return;sendMsg(s.id,'Fee reminder',fill(TPL.fee[1],s));const m=S.msgs[0];if(m.st=='Invalid number'){toast('Check the parent WhatsApp number');save();draw();return}openWa(m);lg('Fee reminder: '+s.name);save();toast('Opening WhatsApp');draw()},
acnew(k,id){const s=S.students.find(x=>x.id==id);if(!s)return;form('New challan - '+esc(s.name),[['month','Fee type / month'],['amount','Amount (Rs)','number'],['due','Due date','date']],{month:mon(),amount:feeOf(s),due:today().slice(0,8)+String(S.set.dueDay).padStart(2,'0')},v=>{S.fees.push({id:uid(),sid:s.id,month:v.month,due:v.due,amount:v.amount,paid:0});lg('Challan created: '+s.name);toast('Challan created')})},
apcsv(){const r=apRange(),q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"',csv=['Date,Receipt,Student,Roll,Class,Fee,Mode,Received by,Amount'].concat(apRows(r.L).map(x=>x.map(q).join(','))).join('\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='payments-'+r.f+'-to-'+r.t+'.csv';document.body.appendChild(a);a.click();a.remove()},
apprn(){const r=apRange(),w=window.open('','_blank');if(!w){toast('Allow pop-ups to print');return}const bm=byMode(r.L);w.document.write('<title>Payment report</title><style>body{font:13px Arial;margin:18px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:5px;text-align:left}</style><h2>'+esc(S.set.name)+' - Payment report</h2><p>'+esc(r.f)+' to '+esc(r.t)+(APS.mode?' ('+esc(APS.mode)+')':'')+'<br>Total received: <b>'+money(sum(r.L,p=>p.amt))+'</b> &middot; '+Object.entries(bm).map(e=>e[0]+' '+money(e[1])).join(' &middot; ')+'</p><table><tr><th>Date</th><th>Receipt</th><th>Student</th><th>Roll</th><th>Class</th><th>Fee</th><th>Mode</th><th>By</th><th>Amount</th></tr>'+apRows(r.L).map(x=>'<tr>'+x.map((v,i)=>'<td>'+(i==8?money(v):esc(v))+'</td>').join('')+'</tr>').join('')+'</table><script>setTimeout(function(){print()},300)<\/script>');w.document.close()}});
document.addEventListener('input',e=>{const x=e.target;if(!x.dataset||!x.dataset.acq)return;ACS.q=x.value;const r=document.getElementById('acr');if(r)r.innerHTML=acRes()});
document.addEventListener('change',e=>{const x=e.target,d=x.dataset||{};if(d.ap){APS[d.ap]=x.value;draw()}else if(d.acc){ACS.c=x.value;draw()}else if(d.adc){ADS.c=x.value;draw()}});
document.addEventListener('click',e=>{if(e.target.id=='md'){H.close();return}const b=e.target.closest('[data-a]');if(!b||!H[b.dataset.a])return;H[b.dataset.a](b.dataset.k,b.dataset.id,b)});
document.addEventListener('submit',e=>{if(e.target.id!='lf')return;e.preventDefault();const f=new FormData(e.target),r=e.target.dataset.r,u=String(f.get('u')).trim(),pw=String(f.get('p'));if(!LOC){CLOGIN(r,u,pw,false);return}const k=auth(r,u,pw);if(!k){$('#er').textContent='Wrong username or password. Please try again.';return}
setSES(k);S.logins.unshift({r:PORT[r][0]+': '+k.name,t:new Date().toLocaleString()});S.logins=S.logins.slice(0,10);save();$('#v').classList.add('fx');location.hash='#'+nav(k)[0][0];draw();setTimeout(()=>$('#v').classList.remove('fx'),1900)});
document.addEventListener('change',e=>{const t=e.target,c=t.dataset.c;if(c&&CH[c])CH[c](t.value,t)});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.c=='q'){Q[t.dataset.k]=t.value;$('#tb').innerHTML=rowsHtml(t.dataset.k)}});
addEventListener('hashchange',()=>{$('#sb').classList.remove('open');$('#v').classList.add('fx');draw();scrollTo(0,0);clearTimeout(window.ft);window.ft=setTimeout(()=>$('#v').classList.remove('fx'),1900)});

/* ===== ESMOS timetable v2: dates, period timings, add/edit, send to teachers/students/parents ===== */
const TTS=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),
TTD=s=>new Date(s+'T00:00:00'),
TTA=(s,n)=>{const x=TTD(s);x.setDate(x.getDate()+n);return TTS(x)},
TTM=s=>{const x=TTD(s);x.setDate(x.getDate()-(x.getDay()+6)%7);return TTS(x)},
TTF=s=>TTD(s).toLocaleDateString('en',{day:'numeric',month:'short'}),
TTY=s=>TTD(s).toLocaleDateString('en',{weekday:'long',day:'numeric',month:'long',year:'numeric'}),
TT12=t=>{const a=String(t||'08:00').split(':'),h=+a[0],m=a[1]||'00';return (h%12||12)+':'+m+' '+(h>=12?'PM':'AM')},
TTW=()=>{if(!FL.ttw){const n=new Date();if(n.getDay()==0)n.setDate(n.getDate()+1);FL.ttw=TTM(TTS(n))}return FL.ttw},
TTP=()=>S.ttp||(S.ttp=[['08:00','08:40'],['08:40','09:20'],['09:20','10:00'],['10:30','11:10'],['11:10','11:50'],['11:50','12:30'],['12:30','13:10'],['13:10','13:50']]),
TTB=()=>S.ttb||(S.ttb=['10:00','10:30']),
TTAUD={staff:'Teachers',students:'Students',parents:'Parents'};
function ttBar(ro){const W=TTW(),u=SES(),p=S.ttpub,vis=p&&((u.role=='employee'&&(p.aud||[]).includes('staff'))||((u.role=='student'||u.role=='parent')&&(p.cls=='All'||anMyCls(u).includes(p.cls))));
return`<div class="card ttbar"><div class="tb"><button class="bt gh sm" data-a="ttprev">&lsaquo; Prev</button><input type="date" data-c="ttw" value="${W}"><button class="bt gh sm" data-a="ttnext">Next &rsaquo;</button><button class="bt sm" data-a="tttoday">This week</button><span class="mu" style="margin:0 0 0 auto">Week: ${TTF(W)} - ${TTF(TTA(W,5))}</span></div>${vis?`<div class="ttpb">${ic('ann')}<div><b>Timetable updated</b> on ${esc(p.on)}. Effective from <b>${TTF(p.from)}</b>.${p.note?'<br>'+esc(p.note):''}</div></div>`:''}</div>`}
function ttHead(){const p=S.ttpub;return FCHIPS('ttc')+`<div class="card ttbar"><div class="tb" style="flex-wrap:wrap;gap:8px"><button class="bt gh sm" data-a="ttprev">&lsaquo; Prev</button><input type="date" data-c="ttw" value="${TTW()}"><button class="bt gh sm" data-a="ttnext">Next &rsaquo;</button><button class="bt gh sm" data-a="tttoday">This week</button></div><div class="tb" style="flex-wrap:wrap;gap:8px;margin-top:10px"><button class="bt" data-a="ttadd">+ Add period</button><button class="bt blue" data-a="ttsend">Send timetable</button><button class="bt gh" data-a="ttper">Period timings</button><button class="bt gh" data-a="ttprn">Print</button></div><p class="mu" style="margin:10px 0 0">Week of ${TTY(TTW())}. ${p?'Last sent '+esc(p.on)+' (effective '+TTF(p.from)+').':'Not sent to teachers and students yet.'}</p></div>`}
ttGrid=function(cls,ro){const W=TTW(),td=TTS(new Date()),P=TTP(),B=TTB(),L=cls?[cls]:(FL.ttc&&FL.ttc!='All'?(TFULLC(FL.ttc)?[FL.ttc]:[]):TFCLX(CL));
return(ro?ttBar(1):'')+L.map(c=>`<div class="card ttcard" style="margin-bottom:18px"><div class="tb"><h3>${esc(c)} timetable</h3><span class="mu" style="margin:0 0 0 auto">${TTF(W)} - ${TTF(TTA(W,5))}</span></div><div class="tw"><table class="tt"><thead><tr><th>Period</th>${DAYS.map((d,i)=>{const t=TTA(W,i);return`<th class="${t==td?'tdy':''}">${d.slice(0,3)}<small>${TTF(t)}</small></th>`}).join('')}</tr></thead><tbody>${P.map((p,i)=>`<tr><td class="ptm"><b>${i+1}</b><small>${TT12(p[0])}<br>${TT12(p[1])}</small></td>${DAYS.map((d,j)=>{const t=TTA(W,j),x=S.tt.find(z=>z.cls==c&&z.day==d&&z.period==i+1),k=t==td?' tdy':'';return x?`<td class="slot on${k}"${ro?'':` data-a="edit" data-k="timetable" data-id="${x.id}" title="Click to edit"`}><b>${esc(x.subject)}</b><small>${esc(x.teacher)}${x.subst?' (sub)':''}</small>${x.room?`<small>Room ${esc(x.room)}</small>`:''}</td>`:`<td class="slot${k}"${ro?'':` data-a="addslot" data-k="${c}|${d}|${i+1}" title="Add period"`}><span>${ro?'-':'+'}</span></td>`}).join('')}</tr>${i==2?`<tr class="brk"><td colspan="7">BREAK ${TT12(B[0])} - ${TT12(B[1])}</td></tr>`:''}`).join('')}</tbody></table></div></div>`).join('')};
PG.timetable=()=>ttHead()+ttGrid()+crud('timetable');
PG.mytt=function(){const s=S.staff.find(x=>x.id==SES().id);if(!s)return'<div class="card em">Account not found.</div>';const W=TTW(),td=TTS(new Date()),P=TTP(),B=TTB(),mine=S.tt.filter(t=>t.teacher==s.name),dn=DAYS[(new Date().getDay()+6)%7],tl=mine.filter(t=>t.day==dn).sort((a,b)=>a.period-b.period);
return ttBar(1)+`<div class="card" style="margin-bottom:18px"><h3>Today: ${dn}, ${TTF(td)}</h3>${tl.map(t=>`<div class="cb"><b>P${t.period}</b><span>${esc(t.cls)} - ${esc(t.subject)}${t.room?' (Room '+esc(t.room)+')':''}</span><span class="mu" style="margin:0 0 0 auto">${TT12(P[t.period-1][0])} - ${TT12(P[t.period-1][1])}</span></div>`).join('')||'<p class="em">No periods today.</p>'}</div><div class="card ttcard"><div class="tb"><h3>My weekly timetable</h3><button class="bt gh sm" data-a="ttprn" style="margin-left:auto">Print</button></div><div class="tw"><table class="tt"><thead><tr><th>Period</th>${DAYS.map((d,i)=>{const t=TTA(W,i);return`<th class="${t==td?'tdy':''}">${d.slice(0,3)}<small>${TTF(t)}</small></th>`}).join('')}</tr></thead><tbody>${P.map((p,i)=>`<tr><td class="ptm"><b>${i+1}</b><small>${TT12(p[0])}<br>${TT12(p[1])}</small></td>${DAYS.map((d,j)=>{const x=mine.find(z=>z.day==d&&z.period==i+1),k=TTA(W,j)==td?' tdy':'';return x?`<td class="slot on${k}"><b>${esc(x.cls)}</b><small>${esc(x.subject)}</small>${x.room?`<small>Room ${esc(x.room)}</small>`:''}</td>`:`<td class="slot${k}"><span>-</span></td>`}).join('')}</tr>${i==2?`<tr class="brk"><td colspan="7">BREAK ${TT12(B[0])} - ${TT12(B[1])}</td></tr>`:''}`).join('')}</tbody></table></div></div>`};
{const _E=EXE;EXE=function(r){const a=_E(r);if(r=='Teacher'||r=='Principal')a.splice(1,0,['mytt','tim','My Timetable','Your weekly schedule with dates and times']);return a}}
function ttModal(id,pre){const r=id?S.tt.find(x=>x.id==id):Object.assign({day:DAYS[0],period:1,cls:FL.ttc&&FL.ttc!='All'?FL.ttc:CL[0],subject:'',teacher:'',room:''},pre||{});if(!r)return;
const tch=S.staff.filter(s=>s.status=='Active'&&s.role=='Teacher').map(s=>s.name);if(r.teacher&&!tch.includes(r.teacher))tch.push(r.teacher);const subs=[...new Set(S.tt.map(x=>x.subject))],P=TTP(),m=$('#md'),op=(a,v)=>a.map(z=>`<option${z==v?' selected':''}>${esc(z)}</option>`).join('');m.hidden=false;
m.innerHTML=`<form class="mb" id="ttf"><h3>${id?'Edit period':'Add period'}</h3><label>Class<select name="cls">${op(CL,r.cls)}</select></label><label>Day<select name="day">${op(DAYS,r.day)}</select></label><label>Period and time<select name="period">${P.map((p,i)=>`<option value="${i+1}"${i+1==r.period?' selected':''}>Period ${i+1} (${TT12(p[0])} - ${TT12(p[1])})</option>`).join('')}</select></label><label>Subject<input name="subject" list="ttsub" required value="${esc(r.subject)}"><datalist id="ttsub">${subs.map(x=>`<option value="${esc(x)}">`).join('')}</datalist></label><label>Teacher<select name="teacher">${op(tch,r.teacher)}</select></label><label>Room (optional)<input name="room" value="${esc(r.room||'')}"></label><div class="ra"><button type="button" class="bt gh" data-a="close">Cancel</button>${id?`<button type="button" class="bt gh" data-a="del" data-k="timetable" data-id="${id}">Delete</button>`:''}<button class="bt">Save</button></div></form>`;
$('#ttf').onsubmit=e=>{e.preventDefault();const f=e.target.elements,v={cls:f.cls.value,day:f.day.value,period:+f.period.value,subject:f.subject.value.trim(),teacher:f.teacher.value,room:f.room.value.trim()};if(!v.subject){toast('Write the subject');return}
const o=S.tt.find(x=>x.id!=id&&x.cls==v.cls&&x.day==v.day&&x.period==v.period);if(o){toast(v.cls+' already has '+o.subject+' at this time. Edit that period instead.');return}
const b=S.tt.find(x=>x.id!=id&&x.teacher==v.teacher&&x.day==v.day&&x.period==v.period);if(b){toast(v.teacher+' is already teaching '+b.cls+' at this time.');return}
if(id)Object.assign(r,v);else{v.id=uid();S.tt.push(v)}lg((id?'Edited':'Added')+' period');try{save()}catch(x){}m.hidden=true;toast('Period saved');draw()}}
function ttPerModal(){const P=TTP(),B=TTB(),m=$('#md');m.hidden=false;m.innerHTML=`<form class="mb" id="ttp"><h3>Period timings</h3><p class="mu">These times show in every timetable.</p>${P.map((p,i)=>`<div style="display:flex;gap:10px;align-items:end"><label style="flex:1">Period ${i+1} starts<input type="time" name="s${i}" value="${p[0]}" required></label><label style="flex:1">Ends<input type="time" name="e${i}" value="${p[1]}" required></label></div>`).join('')}<div style="display:flex;gap:10px"><label style="flex:1">Break starts<input type="time" name="bs" value="${B[0]}" required></label><label style="flex:1">Break ends<input type="time" name="be" value="${B[1]}" required></label></div><div class="ra"><button type="button" class="bt gh" data-a="close">Cancel</button><button class="bt">Save</button></div></form>`;
$('#ttp').onsubmit=e=>{e.preventDefault();const f=e.target.elements;S.ttp=P.map((p,i)=>[f['s'+i].value,f['e'+i].value]);S.ttb=[f.bs.value,f.be.value];lg('Period timings changed');try{save()}catch(x){}m.hidden=true;toast('Timings saved');draw()}}
function ttSendModal(){const m=$('#md');m.hidden=false;m.innerHTML=`<form class="mb" id="tts"><h3>Send timetable</h3><p class="mu">Teachers, students and parents will see the new timetable in their portal and in Announcements.</p><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="staff" checked style="width:auto;margin:0"> Teachers</label><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="students" checked style="width:auto;margin:0"> Students</label><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="parents" checked style="width:auto;margin:0"> Parents</label><label>Class<select name="cls"><option value="All">All classes</option>${CL.map(c=>`<option>${c}</option>`).join('')}</select></label><label>Effective from<input type="date" name="from" value="${TTW()}" required></label><label>Message (optional)<textarea name="note" rows="2" placeholder="e.g. New session timetable. Please check your periods."></textarea></label><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="wa" checked style="width:auto;margin:0"> Also queue a WhatsApp message to parents</label><div class="ra"><button type="button" class="bt gh" data-a="close">Cancel</button><button class="bt">Send</button></div></form>`;
$('#tts').onsubmit=e=>{e.preventDefault();const f=e.target.elements,aud=['staff','students','parents'].filter(k=>f[k].checked);if(!aud.length){toast('Choose who gets it');return}const cls=f.cls.value,from=f.from.value,note=f.note.value.trim(),ttl='New timetable'+(cls=='All'?'':' - '+cls),txt='The school timetable is updated and starts on '+TTY(from)+'. Open Timetable in your portal to see your periods with dates and times.'+(note?'\n'+note:'');S.ann=S.ann||[];aud.forEach(k=>S.ann.push({id:uid(),title:ttl,text:txt,aud:k,cls:k=='staff'?'All':cls,pri:'Normal',on:anNow(),by:'Admin'}));let n=0;
if(f.wa.checked&&aud.includes('parents')){const seen={};S.students.filter(s=>s.status=='Active'&&(cls=='All'||s.cls==cls)).forEach(s=>{const k=intl(s.phone);if(seen[k])return;seen[k]=1;sendMsg(s.id,'Timetable','Dear '+s.guardian+', '+ttl+': starts '+TTF(from)+'. Please open the Parent Portal > Timetable to see the weekly periods.'+(note?' '+note:''));n++})}
S.ttpub={on:anNow(),from,cls,aud,note,by:'Admin'};lg('Timetable sent: '+aud.join(', '));try{save()}catch(x){}m.hidden=true;toast('Timetable sent to '+aud.map(k=>TTAUD[k]).join(', ')+(n?' ('+n+' WhatsApp queued)':''));draw()}}
Object.assign(H,{ttprev(){FL.ttw=TTA(TTW(),-7);draw()},ttnext(){FL.ttw=TTA(TTW(),7);draw()},tttoday(){FL.ttw=null;draw()},ttadd(){ttModal()},ttper(){ttPerModal()},ttsend(){ttSendModal()},
addslot(k){const a=k.split('|');ttModal(null,{cls:a[0],day:a[1],period:+a[2]})},
ttprn(){const w=window.open('','_blank');if(!w){toast('Allow pop-ups to print');return}w.document.write('<title>Timetable</title><style>body{font:13px Arial;margin:16px}table{border-collapse:collapse;width:100%;margin-bottom:22px}td,th{border:1px solid #888;padding:6px;text-align:center}small{display:block;color:#555}.tb{display:flex}.mu{margin-left:auto}</style><h2>'+esc(S.set.name)+' - Timetable</h2>'+[...document.querySelectorAll('#v .ttcard')].map(x=>x.outerHTML).join('')+'<script>setTimeout(function(){print()},300)<\/script>');w.document.close()}});
{const _ed=H.edit,_ad=H.add;H.edit=function(k,id){return k=='timetable'?ttModal(id):_ed.apply(this,arguments)};H.add=function(k){return k=='timetable'?ttModal():_ad.apply(this,arguments)}}
Object.assign(CH,{ttw(v){if(v){FL.ttw=TTM(v);draw()}},ttc(v){FL.ttc=v;draw()}});


/* ===== Home page: app-style quick access + timetable preview ===== */
function HOMEX(){const t=new Date(),td=TTS(t),W=TTM(td),Q=[['students','Admissions'],['fees','Fees'],['attendance','Attendance'],['exams','Results'],['timetable','Timetable'],['payroll','Payroll']],I=id=>ic((MOD.find(m=>m[0]==id)||[0,'cap'])[1]),
R=[['8:00 AM','Mathematics','Ms. Hina Farooq'],['8:40 AM','English','Mr. Saad Qureshi'],['9:20 AM','Science','Ms. Hina Farooq']];
return`<div class="ps hx" id="p-app"><div class="hxq">${Q.map(q=>`<a class="hxi" href="#features" onclick="return NAVG('features')"><span class="hxo">${I(q[0])}</span><b>${q[1]}</b></a>`).join('')}</div><div class="hxc"><div class="hxt"><h2>One timetable for the whole school</h2><p>Admin builds the weekly timetable once, then sends it to teachers, students and parents with dates, days and period times.</p></div><div class="hxp"><div class="hxd">${DAYS.map((d,i)=>{const x=TTA(W,i);return`<span class="${x==td?'on':''}"><small>${d.slice(0,3)}</small><b>${TTD(x).getDate()}</b></span>`}).join('')}</div>${R.map((r,i)=>`<div class="hxr"><em>${r[0]}</em><div><b>${r[1]}</b><small>${r[2]}</small></div><i>P${i+1}</i></div>`).join('')}</div></div></div>`}


/* ===== Home: app-style bottom bar ===== */
function HBAR(wm){const B=[['Home','home',"return NAVG('')",''],['Features','cap',"return NAVG('features')",''],['Demo','exa','','data-p="demo"'],['Login','par',"return GO('signin')",''],['Hubs','<svg class=\"i\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3.5\" y=\"3.5\" width=\"7\" height=\"7\" rx=\"2\"/><rect x=\"13.5\" y=\"3.5\" width=\"7\" height=\"7\" rx=\"2\"/><rect x=\"3.5\" y=\"13.5\" width=\"7\" height=\"7\" rx=\"2\"/><rect x=\"13.5\" y=\"13.5\" width=\"7\" height=\"7\" rx=\"2\"/></svg>',"return GO('hubs')",'']];
return`<nav class="hbar" aria-label="Quick menu">${B.map((b,i)=>`<a href="#" ${b[3]} onclick="${b[2]||'return false'}" class=""><span>${b[1][0]=='<'?b[1]:ic(b[1])}</span><b>${b[0]}</b></a>`).join('')}</nav>`}
S.logins=S.logins||[];ensure();save();if(DT&&!LOC)BOOTC();draw();setTimeout(()=>$('#v').classList.remove('fx'),1900);
(function(){
var IMG2="url(bg-slide.jpg)";
var SL=[null,{h:'Manage your whole school from <span class="hl">one dashboard</span>',p:'Admissions, fees, attendance, exams and staff in one secure school management system, built for principals and administrators.',img:IMG2}];
var idx=0,last=Date.now(),first=null,busy=false;
function ph(){return document.querySelector('.ph')}
function apply(el,i){var h=el.querySelector('h1'),p=el.querySelector('p');if(!first)return;var s=i?SL[i]:first;h.innerHTML=s.h;p.textContent=s.p;el.style.setProperty('--himg',s.img);el.classList.add('lt');el.classList.toggle('fl',i==0);el.querySelectorAll('.phd button').forEach(function(b,k){b.classList.toggle('on',k==i)})}
function go(i){var el=ph();if(!el||busy||i==idx)return;busy=true;last=Date.now();el.classList.add('phout');
setTimeout(function(){var old=document.createElement('div');old.className=el.className.replace(/\bphout\b/g,'').trim()+' phx';
old.style.cssText='position:absolute;inset:0;z-index:-1;margin:0;padding:0;min-height:0;pointer-events:none;opacity:1;transition:opacity 1.1s ease;animation:none';
old.style.setProperty('--himg',getComputedStyle(el).getPropertyValue('--himg'));el.insertBefore(old,el.firstChild);
idx=i;apply(el,i);el.classList.remove('phout');
requestAnimationFrame(function(){requestAnimationFrame(function(){old.style.opacity='0'})});
setTimeout(function(){if(old.parentNode)old.parentNode.removeChild(old);busy=false},1250)},300)}
function ensure(){var el=ph();if(!el||el.querySelector('.phd'))return el;var h=el.querySelector('h1'),p=el.querySelector('p');if(!h||!p)return null;el.classList.add('phr');
first={h:h.innerHTML,p:p.textContent,img:getComputedStyle(el).getPropertyValue('--himg')};idx=0;last=Date.now();
var d=document.createElement('div');d.className='phd';d.setAttribute('aria-label','Hero slides');for(var k=0;k<2;k++){(function(k){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Slide '+(k+1));if(!k)b.className='on';b.onclick=function(){go(k)};d.appendChild(b)})(k)}
el.appendChild(d);return el}
setInterval(function(){var el=ensure();if(!el||document.hidden||!el.offsetParent)return;if(Date.now()-last>6500)go(idx?0:1)},600);
})();

document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const x=e.target;if(!x||!x.classList)return;
if(x.dataset&&x.dataset.rsq){e.preventDefault();const q=x.value.trim().toLowerCase(),all=[...document.querySelectorAll('.rsr')],t=all.find(r=>r.dataset.s.split(' ')[0]==q)||all.filter(r=>r.style.display!='none').length==1&&all.find(r=>r.style.display!='none');if(!t){toast('Roll no not found in this class');return}const m=t.querySelector('.rm');toast('Roll '+t.dataset.s.split(' ')[0]+': '+t.querySelector('.ttl').textContent);m.focus();m.select()}
else if(x.classList.contains('rm')){e.preventDefault();const b=document.getElementById('rsq');if(b){b.value='';b.dispatchEvent(new Event('input',{bubbles:true}));b.focus()}}});

document.addEventListener('click',e=>{const b=e.target.closest('[data-dl]');if(!b)return;const f=document.getElementById('lf'),v=b.dataset.dl.split('|');f.elements.u.value=v[0];f.elements.p.value=v[1];f.requestSubmit?f.requestSubmit():f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))});

/* ===== Report cards: each teacher fills own subject column for every child ===== */
function rcCfg(){FL.rc=FL.rc||{cls:'',test:'Monthly test'};if(!FL.rc.cls){const u=SES(),t=u.role=='employee'?S.staff.find(x=>x.id==u.id):null;FL.rc.cls=(t?rcStaffLbl(t):'')||(S.students[0]?rcLbl(S.students[0]):CL[0])}return FL.rc}
function rcSubs(){const m={};(S.subjects||[]).forEach(o=>{const v=String(o.name||'').trim();if(v&&!m[v.toLowerCase()])m[v.toLowerCase()]=v});S.staff.filter(x=>x.role=='Teacher').forEach(x=>String(x.subject||'').split(/[,&]/).forEach(v=>{v=v.trim();if(v&&!m[v.toLowerCase()])m[v.toLowerCase()]=v}));S.exams.forEach(e=>{const v=String(e.subject||'').trim();if(v&&!m[v.toLowerCase()])m[v.toLowerCase()]=v});return Object.values(m)}
function rcMine(lb){const u=SES();if(u.role!='employee')return null;if(lb&&rcCT(lb).some(t=>t.id==u.id))return null;const me=S.staff.find(x=>x.id==u.id)||{};return String(me.subject||'').split(/[,&]/).map(v=>v.trim().toLowerCase()).filter(Boolean)}
function rcFind(sid,sub,test){const k=String(sub).toLowerCase();return S.exams.find(e=>e.sid==sid&&String(e.subject||'').trim().toLowerCase()==k&&e.test==test)}
function rcBuild(s,test){const rows=[];rcSubs().forEach(sb=>{const e=rcFind(s.id,sb,test);if(e)rows.push(e)});const g=rows.reduce((a,e)=>a+e.marks,0),t=rows.reduce((a,e)=>a+e.total,0),pc=t?Math.round(g/t*100):0;return{rows,g,t,pc,gd:gr(pc)}}
function rcCard(s,test){const r=rcBuild(s,test),a=attOf(s),rem=(S.rcrem||{})[s.id+'|'+test]||'';
return`<div class="card" style="margin-bottom:12px"><h3>${esc(s.name)} - Report Card (${esc(test)})</h3><p class="mu">${esc(s.cls)} &middot; Roll no ${esc(s.roll||'-')} &middot; Adm no ${esc(s.adm)}</p>${r.rows.length?`<div class="tw cv"><table><thead><tr><th>Subject</th><th>Marks</th><th>%</th><th>Grade</th><th>Teacher</th></tr></thead><tbody>${r.rows.map(e=>`<tr><td class="ttl">${esc(e.subject)}</td><td data-l="Marks">${e.marks} / ${e.total}</td><td data-l="%">${Math.round(e.marks/e.total*100)}%</td><td data-l="Grade">${badge(gr(e.marks/e.total*100))}</td><td data-l="Teacher">${esc(e.by||'')}</td></tr>`).join('')}<tr><td><b>Total</b></td><td><b>${r.g} / ${r.t}</b></td><td><b>${r.pc}%</b></td><td>${badge(r.gd)}</td><td></td></tr></tbody></table></div>`:'<p class="em">No marks entered yet.</p>'}<p class="mu" style="margin-top:10px">Attendance: <b>${a.pc}%</b> over ${a.t} days</p>${rem?`<p><b>Remarks:</b> ${esc(rem)}</p>`:''}</div>`}
function rcPage(){const c=rcCfg(),cls=rcLabels(),subs=rcSubs(),mine=rcMine(c.cls),st=rcAp(c.cls,c.test),lock=(st.st=='Pending'||st.st=='Approved')&&!rcIsAdm(),ok=sb=>!lock&&(!mine||mine.indexOf(sb.toLowerCase())>-1||rcOwn(sb)),
kids=S.students.filter(s=>rcLbl(s)==c.cls&&s.status=='Active').sort((a,b)=>String(a.sec||'').localeCompare(String(b.sec||''))||(parseInt(a.roll)||9999)-(parseInt(b.roll)||9999)||String(a.name).localeCompare(b.name)),
tt=sb=>{const e=S.exams.find(x=>String(x.subject||'').trim().toLowerCase()==sb.toLowerCase()&&x.test==c.test&&kids.some(k=>k.id==x.sid));return e?e.total:100};
return`${rcPendList()}<div class="card" style="margin-bottom:14px"><h3>Report cards</h3><p class="mu">Every teacher fills only their own subject column for each child. Marks go straight into that child's report card in the Student and Parent portal. ${mine?'You can edit: <b>'+esc(mine.join(', ')||'no subject assigned')+'</b>.':rcIsAdm()?'Admin can edit every subject.':'You are the class teacher of this section: fill every subject to make the complete report card, then send it to admin.'}</p>
<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="bt gh" data-rc="subadd">+ Add subject</button><select data-rcf="cls">${cls.map(x=>`<option${c.cls==x?' selected':''}>${esc(x)}</option>`).join('')}</select><select data-rcf="test">${['Monthly test','Midterm','Final'].map(x=>`<option${c.test==x?' selected':''}>${x}</option>`).join('')}</select></div></div>
${rcApBar(c,st)}<div class="card"><div class="tw cv rcpg"><table><thead><tr><th>Roll</th><th>Student</th>${subs.map(sb=>`<th>${esc(sb)}${ok(sb)?` <button class="bt gh" data-rc="subedit" data-sub="${esc(sb)}" title="Edit subject" style="padding:2px 7px">&#9998;</button>`:''}<br><span class="mu" style="margin:0">out of <input class="rct" data-sub="${esc(sb)}" type="number" min="1" value="${tt(sb)}" style="width:60px"${ok(sb)?'':' disabled'}></span></th>`).join('')}<th>Total</th><th>%</th><th>Grade</th><th></th></tr></thead><tbody>${kids.map(s=>{const r=rcBuild(s,c.test);return`<tr><td><b>${esc(s.roll||'')}</b>${s.sec?' <span class="mu">('+esc(s.sec)+')</span>':''}</td><td class="ttl">${esc(s.name)}</td>${subs.map(sb=>{const e=rcFind(s.id,sb,c.test);return`<td data-l="${esc(sb)}"><input class="rcm" type="number" min="0" step="0.5" data-sid="${s.id}" data-sub="${esc(sb)}" value="${e?e.marks:''}" style="width:70px"${ok(sb)?'':' disabled'}></td>`}).join('')}<td>${r.rows.length?r.g+'/'+r.t:'-'}</td><td>${r.rows.length?r.pc+'%':'-'}</td><td>${r.rows.length?badge(r.gd):''}</td><td><button class="bt gh" data-rc="view" data-sid="${s.id}">Report card</button></td></tr>`}).join('')||`<tr><td colspan="${subs.length+5}" class="em">No active students in this class.</td></tr>`}</tbody></table></div><div style="margin-top:12px"><button class="bt" data-rc="save">Save ${mine?'my subject':'all'} marks</button></div></div>`}
function rcSave(){const c=rcCfg(),by=(S.staff.find(x=>x.id==SES().id&&SES().role=='employee')||{}).name||'Admin',on=new Date().toLocaleDateString(),tot={};document.querySelectorAll('.rct:not(:disabled)').forEach(i=>tot[i.dataset.sub]=+i.value);const chg={};let n=0;
for(const i of document.querySelectorAll('.rcm:not(:disabled)')){const v=i.value.trim();if(v==='')continue;const m=+v,t=tot[i.dataset.sub];if(!(t>0)){toast('Set total marks for '+i.dataset.sub);return}if(isNaN(m)||m<0||m>t){const st=S.students.find(x=>x.id==i.dataset.sid);toast('Marks of '+(st?st.name:'student')+' in '+i.dataset.sub+' must be between 0 and '+t);return}}
document.querySelectorAll('.rcm:not(:disabled)').forEach(i=>{const v=i.value.trim();if(v==='')return;const m=+v,t=tot[i.dataset.sub],sid=+i.dataset.sid,ex=rcFind(sid,i.dataset.sub,c.test);if(!ex||ex.marks!=m||ex.total!=t)(chg[sid]=chg[sid]||[]).push(i.dataset.sub+' '+m+'/'+t);if(ex){ex.marks=m;ex.total=t;ex.by=by;ex.on=on}else S.exams.push({id:Math.max(0,...S.exams.map(e=>e.id))+1,sid,subject:i.dataset.sub,test:c.test,marks:m,total:t,by,on});n++});

lg('Report card marks saved: '+c.cls+' '+c.test+' ('+n+')');try{save()}catch(e){}toast(n+' marks saved to report cards.');draw()}
function rcView(sid){const s=S.students.find(x=>x.id==sid),c=rcCfg(),m=$('#md');if(!s)return;m.hidden=false;m.innerHTML=`<div class="mb">${rcCard(s,c.test)}<label>Teacher remarks<textarea id="rcrem" rows="2" style="width:100%">${esc((S.rcrem||{})[s.id+'|'+c.test]||'')}</textarea></label><div class="ra"><button type="button" class="bt gh" data-a="close">Close</button><button type="button" class="bt gh" data-rc="print" data-sid="${s.id}">Print</button><button type="button" class="bt" data-rc="rem" data-sid="${s.id}">Save remarks</button></div></div>`}
function rcPrint(sid){const s=S.students.find(x=>x.id==sid),c=rcCfg();if(!s)return;const w=window.open('','_blank');if(!w){toast('Allow pop-ups to print');return}w.document.write('<title>Report card</title><style>body{font:14px Arial;margin:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #666;padding:6px;text-align:left}</style><h2>'+esc(S.set.name)+'</h2>'+rcCard(s,c.test)+'<script>setTimeout(function(){print()},300)<\/script>');w.document.close()}
function rcPortal(s){const t=['Monthly test','Midterm','Final'].filter(x=>rcAp(rcLbl(s),x).st=='Approved'&&rcBuild(s,x).rows.length);return t.length?t.map(x=>rcCard(s,x)).join(''):`<div class="card" style="margin-bottom:12px"><h3>${esc(s.name)}: Report Card</h3><p class="em">No report card yet. It appears here after the school approves it.</p></div>`}
document.addEventListener('change',e=>{const x=e.target;if(x&&x.dataset&&x.dataset.rcf){rcCfg()[x.dataset.rcf]=x.value;draw()}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-rc]');if(!b)return;const a=b.dataset.rc;if(a=='save')rcSave();else if(a=='view')rcView(+b.dataset.sid);else if(a=='print')rcPrint(+b.dataset.sid);else if(a=='rem'){S.rcrem=S.rcrem||{};S.rcrem[b.dataset.sid+'|'+rcCfg().test]=$('#rcrem').value.trim();try{save()}catch(x){}toast('Remarks saved');rcView(+b.dataset.sid);draw()}});

/* ===== Report card: add / edit / delete subjects (write any subject name) ===== */
function rcOwn(sb){const u=SES();if(u.role!='employee')return false;return(S.subjects||[]).some(o=>String(o.name).trim().toLowerCase()==String(sb).toLowerCase()&&o.by==u.id)}
function rcSubModal(old){const m=$('#md');m.hidden=false;m.innerHTML=`<form class="mb" id="rcsf"><h3>${old?'Edit subject':'Add subject'}</h3><p class="mu">Write the subject name in your own words (for example Islamiat, Computer, Drawing).</p><label>Subject name<input id="rcsn" value="${esc(old||'')}" autocomplete="off" placeholder="e.g. Islamiat"></label><div class="ra"><button type="button" class="bt gh" data-a="close">Cancel</button>${old?`<button type="button" class="bt gh" data-rc="subdel" data-old="${esc(old)}">Delete</button>`:''}<button type="button" class="bt" data-rc="subsave" data-old="${esc(old||'')}">Save</button></div></form>`;const i=$('#rcsn');if(i)i.focus();$('#rcsf').onsubmit=e=>{e.preventDefault();rcSubSave(old||'')}}
function rcSubSave(old){const n=($('#rcsn').value||'').trim();if(!n){toast('Write the subject name');return}const k=n.toLowerCase(),ok0=old.toLowerCase();if(k!=ok0&&rcSubs().some(x=>x.toLowerCase()==k)){toast(n+' already exists');return}S.subjects=S.subjects||[];
if(!old){const u=SES();S.subjects.push({name:n,by:u.role=='employee'?u.id:'admin'})}
else{S.subjects.forEach(o=>{if(String(o.name).trim().toLowerCase()==ok0)o.name=n});S.exams.forEach(e=>{if(String(e.subject||'').trim().toLowerCase()==ok0)e.subject=n});S.staff.forEach(t=>{if(t.role=='Teacher'&&t.subject)t.subject=String(t.subject).split(/([,&])/).map(v=>v.trim().toLowerCase()==ok0?n:v).join('')});}
lg('Subject '+(old?'renamed to ':'added: ')+n);try{save()}catch(e){}$('#md').hidden=true;toast('Subject saved: '+n);draw()}
function rcSubDel(old){const k=old.toLowerCase();S.subjects=(S.subjects||[]).filter(o=>String(o.name).trim().toLowerCase()!=k);S.exams=S.exams.filter(e=>String(e.subject||'').trim().toLowerCase()!=k);const st=S.staff.some(t=>t.role=='Teacher'&&String(t.subject||'').split(/[,&]/).some(v=>v.trim().toLowerCase()==k));lg('Subject deleted: '+old);try{save()}catch(e){}$('#md').hidden=true;toast(st?old+' is still in a teacher\'s Staff subject, remove it there too.':'Subject deleted: '+old);draw()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-rc]');if(!b)return;const a=b.dataset.rc;if(a=='subadd')rcSubModal('');else if(a=='subedit')rcSubModal(b.dataset.sub);else if(a=='subsave')rcSubSave(b.dataset.old||'');else if(a=='subdel'){if(!b.dataset.armed){b.dataset.armed=1;b.textContent='Tap again - marks of this subject will be deleted';return}rcSubDel(b.dataset.old)}});

/* ===== Homework & Assignments: teacher gives to selected students by name, shown in Parent/Student portal ===== */
function hwToday(){const n=new Date();return n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0')}
function hwMe(){const u=SES();return u.role=='employee'?{id:u.id,name:(S.staff.find(x=>x.id==u.id)||{}).name||'Teacher'}:{id:'admin',name:'Admin'}}
function hwCan(h){const u=SES();if(u.role=='admin')return true;if(u.role=='employee'){const t=S.staff.find(x=>x.id==u.id)||{};return t.role=='Principal'||h.byId==u.id}return false}
function hwNames(h){const L=S.students.filter(s=>h.sids.includes(s.id)),cl=S.students.filter(s=>s.cls==h.cls&&s.status=='Active');return L.length&&L.length==cl.length&&cl.every(s=>h.sids.includes(s.id))?'Whole '+h.cls+' ('+L.length+')':L.map(s=>s.name).join(', ')}
function hwDue(h){return h.due?new Date(h.due+'T00:00:00').toLocaleDateString('en',{day:'numeric',month:'short',year:'numeric'}):''}
function hwItem(h,staff){return`<div class="card" style="margin-bottom:12px"><div class="cb"><b>${esc(h.title)}</b>&nbsp;${badge(h.type)}${h.due&&h.due<hwToday()?badge('Overdue'):''}<span class="mu" style="margin:0 0 0 auto">${esc(h.subject||'')}</span></div>${h.desc?`<p style="white-space:pre-wrap">${esc(h.desc)}</p>`:''}<p class="mu">${staff?esc(h.cls)+' &middot; To: '+esc(hwNames(h))+' &middot; ':''}${h.due?'Due '+hwDue(h)+' &middot; ':''}By ${esc(h.by)}</p>${staff&&hwCan(h)?`<div style="display:flex;gap:8px"><button class="bt gh sm" data-hw="edit" data-id="${h.id}">Edit</button><button class="bt gh sm" data-hw="del" data-id="${h.id}">Delete</button></div>`:''}</div>`}
function hwPage(){S.hw=S.hw||[];const u=SES(),f=FL.hwc||'All',cls=TCLX([...new Set(CL.concat(S.students.map(s=>s.cls)))]);let L=S.hw.slice().sort((a,b)=>b.id-a.id);
if(u.role=='employee'){const t=S.staff.find(x=>x.id==u.id)||{};if(t.role!='Principal')L=L.filter(h=>h.byId==u.id)}if(f!='All')L=L.filter(h=>h.cls==f);
return FCHIPS('hwc')+`<div class="card" style="margin-bottom:14px"><h3>Homework &amp; Assignments</h3><p class="mu">Give homework or an assignment to selected students by name, or to the whole class. It shows in their Parent and Student portal and a WhatsApp message is queued for the parent.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="bt" data-hw="add">+ Give homework / assignment</button></div></div>`+(L.map(h=>hwItem(h,1)).join('')||'<div class="card em">Nothing given yet.</div>')}
function hwPortal(s){S.hw=S.hw||[];const V=window.HWV=window.HWV||{year:'all',mon:'all'},A=S.hw.filter(h=>h.sids.includes(s.id)),dk=h=>String(h.due||h.date||''),yrs=[...new Set(A.map(h=>dk(h).slice(0,4)).filter(y=>/^\d{4}$/.test(y)))].sort().reverse();if(V.year!='all'&&!yrs.includes(V.year))V.year='all';const L=A.filter(h=>(V.year=='all'||dk(h).slice(0,4)==V.year)&&(V.mon=='all'||+dk(h).slice(5,7)-1==+V.mon)).sort((a,b)=>(b.due||'').localeCompare(a.due||'')||b.id-a.id);return`<div class="card" style="margin-bottom:12px"><h3>${esc(s.name)}: Homework &amp; Assignments</h3><div class="fv-f"><label>Month<select data-hv="mon"><option value="all">All months</option>${MN.map((m,i)=>`<option value="${i}"${V.mon!='all'&&V.mon==i?' selected':''}>${m}</option>`).join('')}</select></label><label>Year<select data-hv="year"><option value="all">All years</option>${yrs.map(y=>`<option value="${y}"${V.year==y?' selected':''}>${y}</option>`).join('')}</select></label><div class="fv-n"><span>${L.length} item${L.length==1?'':'s'}</span></div></div>${L.length?'':'<p class="em">No homework found.</p>'}</div>`+L.map(h=>hwItem(h,0)).join('')}
document.addEventListener('change',e=>{const x=e.target;if(!x.dataset||!x.dataset.hv)return;(window.HWV=window.HWV||{year:'all',mon:'all'})[x.dataset.hv]=x.value;try{draw()}catch(y){}});
function hwFill(sel){const c=$('#hwc').value,L=TSTU(S.students).filter(s=>s.cls==c&&s.status=='Active').sort((a,b)=>(parseInt(a.roll)||9999)-(parseInt(b.roll)||9999)||String(a.name).localeCompare(b.name));$('#hwl').innerHTML=L.length?`<label style="display:flex;gap:8px;align-items:center;padding:4px 0"><input type="checkbox" id="hwall" style="width:auto;margin:0"> <b>Select all (${L.length})</b></label>`+L.map(s=>`<label style="display:flex;gap:8px;align-items:center;padding:4px 0"><input type="checkbox" class="hwk" value="${s.id}" style="width:auto;margin:0"${sel.includes(s.id)?' checked':''}> ${esc(s.roll||'')} - ${esc(s.name)}</label>`).join(''):'<p class="em">No active students in this class.</p>'}
function hwModal(id){S.hw=S.hw||[];const h=id?S.hw.find(x=>x.id==id):null,u=SES(),cls=TCLX([...new Set(CL.concat(S.students.map(s=>s.cls)))]),me=u.role=='employee'?String((S.staff.find(x=>x.id==u.id)||{}).subject||'').split(/[,&]/)[0].trim():'',m=$('#md');if(id&&!h)return;m.hidden=false;
const c=h?h.cls:(FL.hwc&&FL.hwc!='All'?FL.hwc:cls[0]);
m.innerHTML=`<form class="mb" id="hwf" data-id="${h?h.id:''}"><h3>${h?'Edit':'Give'} homework / assignment</h3><label>Type<select id="hwt">${['Homework','Assignment'].map(x=>`<option${h&&h.type==x?' selected':''}>${x}</option>`).join('')}</select></label><label>Class<select id="hwc">${cls.map(x=>`<option${c==x?' selected':''}>${esc(x)}</option>`).join('')}</select></label><div class="mu" style="margin:0 0 4px">Students (tick the names)</div><div id="hwl" style="max-height:190px;overflow:auto;border:1px solid #d5d9e4;border-radius:10px;padding:8px 10px;margin-bottom:12px"></div><label>Subject<input id="hws" list="hwsl" autocomplete="off" value="${esc(h?h.subject:me)}" placeholder="e.g. Mathematics"><datalist id="hwsl">${rcSubs().map(x=>`<option value="${esc(x)}">`).join('')}</datalist></label><label>Title<input id="hwti" autocomplete="off" value="${esc(h?h.title:'')}" placeholder="e.g. Exercise 4.2 questions 1 to 10"></label><label>Details<textarea id="hwd" rows="3" placeholder="What the student has to do">${esc(h?h.desc:'')}</textarea></label><label>Due date<input id="hwdu" type="date" value="${esc(h?h.due:'')}"></label><div class="ra"><button type="button" class="bt gh" data-a="close">Cancel</button><button type="button" class="bt" data-hw="save">Save</button></div></form>`;hwFill(h?h.sids:[]);$('#hwf').onsubmit=e=>{e.preventDefault();hwSave()}}
function hwSave(){const f=$('#hwf'),id=f.dataset.id,sids=[...document.querySelectorAll('.hwk:checked')].map(x=>+x.value),t=$('#hwti').value.trim(),sb=$('#hws').value.trim();if(!sids.length){toast('Tick at least one student');return}if(!sb){toast('Write the subject');return}if(sids.some(k=>{const x=S.students.find(z=>z.id==k);return x&&!TSUBOK(x,sb)})){toast('You can give homework only in your subject of that class: '+(TSUBSFOR($('#hwc').value).join(', ')||'no subject set'));return}if(!t){toast('Write the homework title');return}
const me=hwMe(),o={type:$('#hwt').value,cls:$('#hwc').value,sids,subject:sb,title:t,desc:$('#hwd').value.trim(),due:$('#hwdu').value};S.hw=S.hw||[];
if(id){const h=S.hw.find(x=>x.id==id);if(!h)return;Object.assign(h,o)}else{S.hw.push(Object.assign({id:uid(),by:me.name,byId:me.id,on:hwToday()},o));sids.forEach(k=>{const s=S.students.find(x=>x.id==k);if(s)sendMsg(s.id,'Homework notice','Dear '+s.guardian+', new '+o.type.toLowerCase()+' for '+s.name+' in '+sb+': '+t+(o.due?'. Due '+hwDue(o):'')+'. Details are in the Parent Portal.')})}
lg(o.type+' saved: '+o.cls+' '+sb);try{save()}catch(e){}$('#md').hidden=true;toast(o.type+' saved for '+sids.length+' student'+(sids.length>1?'s':''));draw()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-hw]');if(!b)return;const a=b.dataset.hw;if(a=='add')hwModal();else if(a=='edit')hwModal(b.dataset.id);else if(a=='save')hwSave();else if(a=='del'){if(!b.dataset.armed){b.dataset.armed=1;b.textContent='Tap again to delete';return}S.hw=(S.hw||[]).filter(h=>h.id!=b.dataset.id);try{save()}catch(x){}toast('Deleted');draw()}});
document.addEventListener('change',e=>{const x=e.target;if(!x)return;if(x.dataset&&x.dataset.hwf){FL.hwc=x.value;draw()}else if(x.id=='hwc')hwFill([]);else if(x.id=='hwall')document.querySelectorAll('.hwk').forEach(i=>i.checked=x.checked)});

/* ===== Report card approval: teacher sends, admin approves, then it shows in Student/Parent portal ===== */
function rcApKey(c,t){return c+'|'+t}
function rcAp(c,t){S.rcap=S.rcap||{};return S.rcap[rcApKey(c,t)]||{st:'Draft'}}
function rcPub(s){return S.exams.filter(e=>e.sid==s.id&&rcAp(rcLbl(s),e.test).st=='Approved')}
function rcIsAdm(){const u=SES();return u.role=='admin'||(u.role=='employee'&&(S.staff.find(x=>x.id==u.id)||{}).role=='Principal')}
function rcApBar(c,st){const a=st.st,adm=rcIsAdm();let t,b='',ct=rcCT(c.cls).map(x=>x.name).join(', ')||'not assigned';
if(a=='Approved'){t='Published to the Student and Parent portal'+(st.appBy?' (approved by '+esc(st.appBy)+' on '+esc(st.appOn||'')+')':'')+'.';if(adm)b='<button class="bt gh" data-rc="ap-reopen">Unpublish / reopen</button>'}
else if(a=='Pending'){t='Sent for approval by '+esc(st.by||'teacher')+' on '+esc(st.on||'')+'. Students and parents cannot see it yet.';if(adm)b='<button class="bt" data-rc="ap-ok">Approve &amp; publish</button><button class="bt gh" data-rc="ap-no">Send back</button>'}
else{t=(a=='Rejected'?'Sent back by admin'+(st.note?': '+esc(st.note):'')+'. Fix the marks and send again. ':'')+'Not published. Students and parents cannot see this report card yet.';if(rcCanSend(c.cls))b='<button class="bt" data-rc="ap-send">'+ic('send')+'Send class to admin for approval</button>';else t+=' Only the class teacher ('+esc(ct)+') can send it to admin.'}
return`<div class="card rap" style="margin-bottom:14px"><div class="rap-h"><div class="rap-t"><b>${esc(c.cls)}</b><small>${esc(c.test)}</small></div>${badge(a=='Draft'?'Not sent':a)}</div><div class="rap-i"><span>Class teacher</span><b>${esc(ct)}</b></div><p class="rap-n">${t}</p>${b?`<div class="rap-b">${b}</div>`:''}</div>`}
function rcPendList(){if(!rcIsAdm())return'';const L=Object.entries(S.rcap||{}).filter(([k,v])=>v.st=='Pending');if(!L.length)return'';return`<div class="card" style="margin-bottom:14px"><h3>Waiting for approval (${L.length})</h3>${L.map(([k,v])=>{const p=k.split('|');return`<div class="cb"><span>${esc(p[0])} - ${esc(p[1])} <span class="mu">sent by ${esc(v.by||'')}</span></span><button class="bt gh sm" style="margin-left:auto" data-rc="ap-open" data-k="${esc(k)}">Open</button></div>`}).join('')}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-rc]');if(!b)return;const a=b.dataset.rc;if(a.slice(0,3)!='ap-')return;const c=rcCfg();S.rcap=S.rcap||{};const k=rcApKey(c.cls,c.test),done=m=>{try{save()}catch(x){}toast(m);draw()};
if(a=='ap-open'){const p=b.dataset.k.split('|');c.cls=p[0];c.test=p[1];draw();rcReview(b.dataset.k);return}
if(a=='ap-send'){if(!rcCanSend(c.cls)){toast('Only the class teacher of '+c.cls+' can send this report card to admin');return}if(!S.students.some(s=>rcLbl(s)==c.cls&&s.status=='Active'&&rcBuild(s,c.test).rows.length)){toast('Enter some marks first');return}S.rcap[k]={st:'Pending',by:hwMe().name,on:hwToday()};lg('Report card sent for approval: '+k);done('Sent to admin for approval');return}
if(!rcIsAdm())return;
if(a=='ap-ok'){const me=hwMe();S.rcap[k]={st:'Approved',by:(S.rcap[k]||{}).by,on:(S.rcap[k]||{}).on,appBy:me.name,appOn:hwToday()};S.students.filter(s=>rcLbl(s)==c.cls&&s.status=='Active'&&rcBuild(s,c.test).rows.length).forEach(s=>sendMsg(s.id,'Result notification','Dear '+s.guardian+', the '+c.test+' report card of '+s.name+(s.roll?' (Roll no '+s.roll+')':'')+' is ready in the Parent Portal.'));lg('Report card approved: '+k);done('Approved. Report card is now visible to students and parents of '+c.cls);return}
if(a=='ap-no'){const m=$('#md');m.hidden=false;m.innerHTML='<form class="mb" onsubmit="return false"><h3>Send back to teacher</h3><label>Reason (optional)<textarea id="rcnote" rows="3" placeholder="What should the teacher correct?"></textarea></label><div class="ra"><button type="button" class="bt gh" data-a="close">Cancel</button><button type="button" class="bt" data-rc="ap-nosave">Send back</button></div></form>';return}
if(a=='ap-nosave'){const o=S.rcap[k]||{};S.rcap[k]={st:'Rejected',by:o.by,on:o.on,note:($('#rcnote').value||'').trim()};$('#md').hidden=true;lg('Report card sent back: '+k);done('Sent back to the teacher');return}
if(a=='ap-reopen'){S.rcap[k]={st:'Draft'};lg('Report card unpublished: '+k);done('Unpublished. Students and parents can no longer see it');return}});

/* ===== Approvals menu: admin approves report cards sent by teachers ===== */
function apvRows(){S.rcap=S.rcap||{};return Object.entries(S.rcap).map(([k,v])=>{const p=k.split('|');return Object.assign({k,cls:p[0],test:p[1]},v)})}
function apvStat(r){const kids=S.students.filter(s=>rcLbl(s)==r.cls&&s.status=='Active'),b=kids.map(s=>rcBuild(s,r.test)).filter(x=>x.rows.length),sb=new Set();b.forEach(x=>x.rows.forEach(e=>sb.add(e.subject)));return{n:b.length,all:kids.length,avg:b.length?Math.round(b.reduce((a,x)=>a+x.pc,0)/b.length):0,subs:[...sb]}}
function apvRes(cls,test){const kids=S.students.filter(s=>rcLbl(s)==cls&&s.status=='Active'),L=kids.map(s=>Object.assign({s},rcBuild(s,test))).filter(x=>x.rows.length).sort((a,b)=>b.pc-a.pc),ps=L.filter(x=>x.gd!='F');let pos=0,last=-1;L.forEach((x,i)=>{if(x.pc!=last){pos=i+1;last=x.pc}x.pos=pos});return{L,pass:ps.length,fail:L.length-ps.length,top:L[0]}}
function apvResult(k){const p=String(k).split('|'),R=apvRes(p[0],p[1]),st=(S.rcap||{})[k]||{st:'Draft'},m=$('#md');m.hidden=false;m.innerHTML=`<div class="mb rp-mb"><div class="rp-mh"><div><h3>${esc(p[0])} &middot; ${esc(p[1])} - Results</h3><p class="mu" style="margin:2px 0 0">Position-wise result of the class</p></div>${badge(st.st=='Draft'?'Not sent':st.st)}</div><div class="rp-kp"><div><b>${R.L.length}</b><small>Students</small></div><div><b style="color:#15803d">${R.pass}</b><small>Passed</small></div><div><b style="color:#be123c">${R.fail}</b><small>Failed</small></div></div>${R.top?`<p class="mu" style="margin:8px 0">Topper: <b>${esc(R.top.s.name)}</b> (${R.top.pc}%)</p>`:''}<div class="ar-list">${R.L.map(x=>`<div class="ar-r"><span class="ar-p">${x.pos}</span><div class="ar-n"><b>${esc(x.s.name)}</b><small>${x.s.roll?'Roll '+esc(x.s.roll)+' &middot; ':''}${x.g}/${x.t}</small></div><div class="ar-s"><b>${x.pc}%</b><span>${badge(x.gd)} ${x.gd=='F'?badge('Failed'):badge('Passed')}</span></div></div>`).join('')||'<p class="em">No marks entered yet.</p>'}</div><div class="ra rp-ra"><button type="button" class="bt gh" data-a="close">Close</button></div></div>`}
function apvCard(r){const t=apvStat(r),k=esc(r.k),R=apvRes(r.cls,r.test);return`<div class="card" style="margin-bottom:12px"><div class="cb"><b>${esc(r.cls)} - ${esc(r.test)}</b>&nbsp;${badge(r.st)}<span class="mu" style="margin:0 0 0 auto">${t.n} of ${t.all} students &middot; class average ${t.avg}%</span></div><p class="mu">Class teacher: ${esc(rcCT(r.cls).map(x=>x.name).join(', ')||'not assigned')}<br>Subjects: ${esc(t.subs.join(', ')||'none')}<br>${r.st=='Approved'?'Approved by '+esc(r.appBy||'')+' on '+esc(r.appOn||''):'Sent by '+esc(r.by||'')+' on '+esc(r.on||'')}${r.note?'<br>Reason: '+esc(r.note):''}</p><div class="apr"><div><b>${R.pass}</b><small>Passed</small></div><div><b>${R.fail}</b><small>Failed</small></div><div><b>${R.top?R.top.pc+'%':'-'}</b><small>${R.top?esc(R.top.s.name):'Topper'}</small></div></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="bt sm" data-ap="result" data-k="${k}">View results</button><button class="bt gh sm" data-ap="view" data-k="${k}">View marks</button>${r.st=='Pending'?`<button class="bt sm" data-ap="ok" data-k="${k}">Approve &amp; publish</button><button class="bt gh sm" data-ap="no" data-k="${k}">Send back</button>`:''}${r.st=='Approved'?`<button class="bt gh sm" data-ap="reopen" data-k="${k}">Unpublish</button>`:''}</div></div>`}
function apvPage(){const R=apvRows().filter(r=>r.st!='Draft'),g=x=>R.filter(r=>r.st==x),sec=(t,L)=>L.length?`<h3 style="margin:16px 2px 10px">${t} (${L.length})</h3>`+L.map(apvCard).join(''):'';
return`<div class="g4">${stat('tim','Waiting for approval',g('Pending').length,'Report cards from teachers','c-b')}${stat('chk','Published',g('Approved').length,'Visible to students and parents','c-g')}${stat('del','Sent back',g('Rejected').length,'Teacher must correct','c-r')}</div>`+apvCTCard()+(R.length?sec('Waiting for approval',g('Pending'))+sec('Sent back to teacher',g('Rejected'))+sec('Published',g('Approved')):'<div class="card em" style="margin-top:14px">No report cards have been sent for approval yet. Teachers send them from the Examinations page.</div>')+apvTeacherSec()}
function apvView(k){const p=k.split('|'),kids=S.students.filter(s=>rcLbl(s)==p[0]&&s.status=='Active').sort((a,b)=>(parseInt(a.roll)||9999)-(parseInt(b.roll)||9999)||String(a.name).localeCompare(b.name)),subs=rcSubs().filter(sb=>kids.some(s=>rcFind(s.id,sb,p[1]))),m=$('#md');m.hidden=false;
m.innerHTML=`<div class="mb"><h3>${esc(p[0])} - ${esc(p[1])}: marks</h3><div class="tw cv"><table><thead><tr><th>Roll</th><th>Student</th>${subs.map(x=>`<th>${esc(x)}</th>`).join('')}<th>Total</th><th>%</th><th>Grade</th></tr></thead><tbody>${kids.map(s=>{const r=rcBuild(s,p[1]);return`<tr><td>${esc(s.roll||'')}</td><td class="ttl">${esc(s.name)}</td>${subs.map(x=>{const e=rcFind(s.id,x,p[1]);return`<td>${e?e.marks+'/'+e.total:'-'}</td>`}).join('')}<td>${r.rows.length?r.g+'/'+r.t:'-'}</td><td>${r.rows.length?r.pc+'%':'-'}</td><td>${r.rows.length?badge(r.gd):''}</td></tr>`}).join('')||'<tr><td class="em">No students.</td></tr>'}</tbody></table></div><div class="ra"><button type="button" class="bt gh" data-a="close">Close</button></div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ap]');if(!b)return;const a=b.dataset.ap,k=b.dataset.k;if(a=='view'){rcReview(k);return}if(a=='result'){apvResult(k);return}if(a=='tview'){apvTView(k,b.dataset.t);return}if(!rcIsAdm())return;S.rcap=S.rcap||{};const o=S.rcap[k]||{},p=(k||'').split('|'),done=m=>{try{save()}catch(x){}toast(m);draw()};
if(a=='ok'){S.rcap[k]={st:'Approved',by:o.by,on:o.on,appBy:hwMe().name,appOn:hwToday()};S.students.filter(s=>rcLbl(s)==p[0]&&s.status=='Active'&&rcBuild(s,p[1]).rows.length).forEach(s=>sendMsg(s.id,'Result notification','Dear '+s.guardian+', the '+p[1]+' report card of '+s.name+(s.roll?' (Roll no '+s.roll+')':'')+' is ready in the Parent Portal.'));lg('Report card approved: '+k);done('Approved. '+p[0]+' students and parents can now see it');return}
if(a=='no'){const m=$('#md');m.hidden=false;m.innerHTML=`<form class="mb" onsubmit="return false"><h3>Send back to teacher</h3><label>Reason (optional)<textarea id="apnote" rows="3" placeholder="What should the teacher correct?"></textarea></label><div class="ra"><button type="button" class="bt gh" data-a="close">Cancel</button><button type="button" class="bt" data-ap="nosave" data-k="${esc(k)}">Send back</button></div></form>`;return}
if(a=='nosave'){S.rcap[k]={st:'Rejected',by:o.by,on:o.on,note:($('#apnote').value||'').trim()};$('#md').hidden=true;lg('Report card sent back: '+k);done('Sent back to the teacher');return}
if(a=='reopen'){S.rcap[k]={st:'Draft'};lg('Report card unpublished: '+k);done('Unpublished. Students and parents can no longer see it')}});

/* ===== Approvals: marks shown teacher by teacher ===== */
function apvTeach(e){return e.by||((S.staff.find(t=>t.role=='Teacher'&&String(t.subject||'').split(/[,&]/).some(v=>v.trim().toLowerCase()==String(e.subject||'').trim().toLowerCase()))||{}).name)||'Not assigned'}
function apvTG(){const T={};S.exams.forEach(e=>{const s=S.students.find(x=>x.id==e.sid);if(!s)return;const t=apvTeach(e),k=rcLbl(s)+'|'+e.test+'|'+String(e.subject||'').trim();((T[t]=T[t]||{})[k]=T[t][k]||[]).push(e)});return T}
function apvTeacherSec(){const T=apvTG(),names=Object.keys(T).sort();if(!names.length)return'';return`<h3 style="margin:18px 2px 10px">Teacher-wise marks (${names.length})</h3>`+names.map(n=>{const rows=Object.keys(T[n]).sort().map(k=>{const p=k.split('|'),L=T[n][k],all=S.students.filter(s=>rcLbl(s)==p[0]&&s.status=='Active').length,avg=Math.round(L.reduce((a,e)=>a+e.marks/e.total*100,0)/L.length),st=rcAp(p[0],p[1]).st;return`<tr><td>${esc(p[0])}</td><td>${esc(p[1])}</td><td>${esc(p[2])}</td><td>${L.length} of ${all}</td><td>${avg}%</td><td>${badge(st=='Draft'?'Not sent':st)}</td><td><button class="bt gh sm" data-ap="tview" data-k="${esc(k)}" data-t="${esc(n)}">View</button></td></tr>`}).join('');return`<div class="card" style="margin-bottom:12px"><h3>${esc(n)}</h3><div class="tw cv"><table><thead><tr><th>Class</th><th>Test</th><th>Subject</th><th>Marks entered</th><th>Average</th><th>Status</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></div>`}).join('')}
function apvTView(k,t){const p=k.split('|'),kids=S.students.filter(s=>rcLbl(s)==p[0]&&s.status=='Active').sort((a,b)=>(parseInt(a.roll)||9999)-(parseInt(b.roll)||9999)||String(a.name).localeCompare(b.name)),m=$('#md');m.hidden=false;
m.innerHTML=`<div class="mb"><h3>${esc(t)}</h3><p class="mu">${esc(p[2])} &middot; ${esc(p[0])} &middot; ${esc(p[1])}</p><div class="tw cv"><table><thead><tr><th>Roll</th><th>Student</th><th>Marks</th><th>%</th><th>Grade</th></tr></thead><tbody>${kids.map(s=>{const e=rcFind(s.id,p[2],p[1]),ok=e&&apvTeach(e)==t;return`<tr><td>${esc(s.roll||'')}</td><td class="ttl">${esc(s.name)}</td>${ok?`<td>${e.marks} / ${e.total}</td><td>${Math.round(e.marks/e.total*100)}%</td><td>${badge(gr(e.marks/e.total*100))}</td>`:'<td>-</td><td>-</td><td></td>'}</tr>`}).join('')||'<tr><td class="em">No students.</td></tr>'}</tbody></table></div><div class="ra"><button type="button" class="bt gh" data-a="close">Close</button></div></div>`}

/* ===== Class teacher sends the whole class report card to admin ===== */
function rcCT(cls){return S.staff.filter(t=>t.role=='Teacher'&&t.status!='Resigned'&&rcStaffLbl(t)==cls)}
function rcCanSend(cls){const u=SES();if(rcIsAdm())return true;if(u.role!='employee')return false;const L=rcCT(cls);return!L.length||L.some(t=>t.id==u.id)}

function rcStaffLbl(t){return t.cls&&t.cls!='None'?t.cls+(t.csec?' - '+String(t.csec).trim().toUpperCase():''):''}
function rcLabels(){const set=new Set();S.students.forEach(s=>set.add(rcLbl(s)));CL.forEach(c=>{if(!S.students.some(s=>s.cls==c))set.add(c)});S.staff.forEach(t=>{const l=rcStaffLbl(t);if(l)set.add(l)});return[...set].sort((x,y)=>{const i=CL.indexOf(x.split(' - ')[0]),j=CL.indexOf(y.split(' - ')[0]);return(i<0?99:i)-(j<0?99:j)||x.localeCompare(y)})}

function rcLbl(s){return S.staff.some(t=>t.role=='Teacher'&&t.status!='Resigned'&&rcStaffLbl(t)==s.cls)?s.cls:scl(s)}

/* ===== Approvals: which teacher is class teacher of which class/section, and report card status ===== */
function apvCTCard(){const L=rcLabels();return`<div class="card" style="margin:14px 0"><h3>Class teachers</h3><p class="mu">Each class teacher makes the complete report card of her class and sends it to admin. Set a teacher's class in Teachers &amp; Staff (Class teacher of).</p><div class="tw cv"><table><thead><tr><th>Class</th><th>Class teacher</th><th>Students</th>${['Monthly test','Midterm','Final'].map(t=>`<th>${t}</th>`).join('')}</tr></thead><tbody>${L.map(l=>{const ct=rcCT(l).map(t=>t.name).join(', ');return`<tr><td class="ttl">${esc(l)}</td><td>${ct?esc(ct):'<span class="mu">Not assigned</span>'}</td><td>${S.students.filter(s=>scl(s)==l&&s.status=='Active').length}</td>${['Monthly test','Midterm','Final'].map(t=>{const st=rcAp(l,t).st;return`<td>${badge(st=='Draft'?'Not sent':st)}</td>`}).join('')}</tr>`}).join('')}</tbody></table></div></div>`}

/* ===== mobile: turn every table into labelled cards + one-screen dashboard flag ===== */
(function(){
var TT=/^(name|student|teacher|staff|employee|title|category|class|subject|item|description)$/i;
function fix(){
try{
document.body.classList.toggle('on-dash',!!document.querySelector('#v>.dsh'));
document.querySelectorAll('.app table:not(.fm-t)').forEach(function(t){
var hs=[].map.call(t.querySelectorAll('thead th'),function(h){return h.textContent.trim()});
if(!hs.length)return;
t.classList.add('rt');
var ti=-1;hs.forEach(function(h,i){if(ti<0&&TT.test(h))ti=i});if(ti<0)ti=0;
t.querySelectorAll('tbody>tr').forEach(function(tr){
var c=[].slice.call(tr.children);
if(c.length==1||(c[0]&&c[0].hasAttribute('colspan'))){tr.classList.add('emr');return}
var hasT=tr.querySelector('td.ttl');
c.forEach(function(td,i){
var l=hs[i]||'';
if(l&&!td.dataset.l)td.dataset.l=l;
if(!l&&i==c.length-1)td.classList.add('ac');
if(/^status$/i.test(l))td.classList.add('stt');
if(!hasT&&i==ti&&!td.classList.contains('stt')&&!td.classList.contains('ac'))td.classList.add('ttl');
if(td.querySelector('input,select,textarea')&&!td.classList.contains('ttl'))td.classList.add('wd');
});
});
});
}catch(e){}
}
var q=0;function sch(){if(q)return;q=requestAnimationFrame(function(){q=0;fix()})}
function init(){new MutationObserver(sch).observe(document.body,{childList:true,subtree:true});window.addEventListener('hashchange',sch);fix()}
if(document.readyState=='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

/* ===================== ESMOS Hubs screen (added) ===================== */
(function(){
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SV=(p,x)=>'<svg viewBox="0 0 24 24" aria-hidden="true"'+(x||'')+'>'+p+'</svg>';
const P={
apps:'<rect x="3.5" y="3.5" width="7.5" height="7.5" rx="2.2" class="w"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="2.2" class="s"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="2.2" class="s"/><rect x="13" y="13" width="7.5" height="7.5" rx="2.2" class="w"/>',
help:'<path d="M4 6.2A3.2 3.2 0 0 1 7.2 3h9.6A3.2 3.2 0 0 1 20 6.2v7.6a3.2 3.2 0 0 1-3.2 3.2h-5.4L7 21v-4h0.2A3.2 3.2 0 0 1 4 13.8z" class="w"/><path d="M9.7 8.9a2.3 2.3 0 1 1 3.5 2c-.8.5-1.2 1-1.2 1.7" class="k"/><circle cx="12" cy="14.6" r="1" class="kd"/>',
sec:'<path d="M12 2.8l7.7 2.9v5.8c0 4.7-3.2 8.3-7.7 9.7-4.5-1.4-7.7-5-7.7-9.7V5.7z" class="w"/><path d="M12 2.8v18.4c-4.5-1.4-7.7-5-7.7-9.7V5.7z" class="s"/><path d="M8.5 12l2.5 2.5 4.6-4.9" class="k"/>',
guide:'<path d="M12 6.4C10.2 4.9 7.7 4.3 3.8 4.3v13.4c3.9 0 6.4.6 8.2 2.1z" class="w"/><path d="M12 6.4c1.8-1.5 4.3-2.1 8.2-2.1v13.4c-3.9 0-6.4.6-8.2 2.1z" class="s"/><path d="M6.3 8.8h3M6.3 11.8h3" class="k"/>',
about:'<circle cx="12" cy="12" r="9.2" class="w"/><path d="M12 11v5.4" class="k"/><circle cx="12" cy="7.9" r="1.1" class="kd"/>',
wa:'<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" class="w"/>',
call:'<path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" class="w"/>',
mail:'<path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" class="w"/>',
web:'<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" class="w"/>'
};
const CH='<svg class="hb-ch" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
const BK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const PH='+92 337 2489252',WA='923372489252',ML='graphicdynamix.co@gmail.com',EM='Info.esmos@gmail.com',WB='https://graphicdynamix.co';
const HUBS=[
['apps','Mini Apps','All ESMOS mini apps and shortcuts'],
['help','Help Center','Support, FAQs and assistance'],
['sec','Security & Privacy','Privacy policy and data protection'],
['guide','User Guide','Tutorials for using ESMOS features'],
['about','About ESMOS','Company, app info and contact']];
const FAQ=[
['How do I mark attendance?','Open <b>Attendance</b> from Mini Apps, choose the class and date, mark each student and save. You can correct a mark later from the same screen.'],
['Why is Pending fees not counted as revenue?','Finance counts only fees that have been collected. Fees that are due but unpaid stay under Pending fees until a payment is recorded.'],
['When do parents and students see results?','Results become visible after the admin approves the report cards in <b>Approvals</b>.'],
['Where do I find portal usernames and passwords?','Admins can see every portal login under <b>Portal Logins</b>.'],
['How do I send reminders to parents?','Use <b>WhatsApp Automation</b> to send fee reminders, alerts and notices to parents.']];
const SECU=[
['Role-based access','Every user signs in with their own login. Admins decide what each role can open in <b>Roles & Permissions</b>.'],
['Activity tracking','Roles & Permissions also shows account activity, so admins can review who did what.'],
['Approval before publishing','Report cards are checked by the admin in Approvals before students and parents can see them.'],
['Backup and settings','Configuration and backup options are managed in <b>Settings & Security</b>.'],
['Privacy questions','For privacy or data protection questions, contact ESMOS support at <b>'+EM+'</b>.']];
const GUIDE=[
['Getting started',['Open Settings & Security and enter your school details.','Add classes, then register students in Students.','Add teachers and staff, and set their roles.']],
['Collecting fees',['Open Fee Management and create challans for a class or month.','Record each payment when a parent pays.','Check Pending fees and defaulters from Finance.']],
['Taking attendance',['Open Attendance and pick the class and date.','Mark each student present or absent.','Save, then review or correct the record any time.']],
['Exams and results',['Enter marks in Examinations & Results.','Send report cards for approval.','After approval, students and parents can view results.']],
['Timetable',['Open Timetable and choose a class.','Add periods with subject and teacher.','Share it with teachers, students and parents.']]];
let V='home';
const sess=()=>{try{return typeof SES=='function'?SES():{}}catch(e){return{}}};
const apps=()=>{try{const a=sess().role&&typeof nav=='function'?nav(sess()):(typeof MOD!='undefined'?MOD:[]);return a.filter(x=>x[0]!='hubs')}catch(e){return[]}};
const ico=k=>'<span class="hb-ic">'+SV(P[k])+'</span>';
const top=(t,s)=>'<div class="hb-top"><button class="hb-bk" data-hb="home" aria-label="Back to Hubs">'+BK+'</button><div><h2>'+E(t)+'</h2><p>'+E(s)+'</p></div></div>';
const det=(q,a)=>'<details class="hb-r"><summary>'+E(q)+'</summary><div>'+a+'</div></details>';
const crd=(k,t,d,wide,n)=>'<button class="hb-c'+(wide?' wide':'')+'" data-hb="'+k+'">'+ico(k)+'<span class="hb-t"><b>'+E(t)+'</b><span>'+E(d)+'</span></span>'+(n?'<span class="hb-n">'+n+'</span>':'')+CH+'</button>';
function contact(w){const c=(h,i,l,v,x,f)=>'<a data-ct="'+i+'"'+(f?' class="full"':'')+' href="'+h+'"'+(x?' target="_blank" rel="noopener"':'')+'>'+ico(i)+'<span><small>'+l+'</small><b>'+v+'</b></span></a>';return'<div class="hb-ct">'+(w?c(WB,'web','Website','graphicdynamix.co',1,1):'')+c('https://wa.me/'+WA,'wa','WhatsApp',PH,1)+c('tel:+'+WA,'call','Call us',PH)+c('mailto:'+EM,'mail','ESMOS support email',EM,0,1)+'</div>'}
function html(){
if(V=='apps'){const L=apps();return'<div class="hb">'+top('Mini Apps',L.length+' apps available for you')+'<div class="hb-ap">'+L.map(x=>'<a class="hb-c" data-m="'+E(x[0])+'" href="#'+(sess().role?E(x[0]):'signin')+'"><span class="hb-ic">'+(x[1]=='wai'&&typeof IC!='undefined'?'<svg class="i f" viewBox="0 0 24 24">'+IC.wa.replace(/#25D366/i,'currentColor')+'</svg>':'<svg class="i" viewBox="0 0 24 24"><use href="#i-'+E(x[1])+'"/></svg>')+'</span><span class="hb-t"><b>'+E(x[2])+'</b><span>'+E(x[3])+'</span></span>'+CH+'</a>').join('')+'</div></div>'}
if(V=='help')return'<div class="hb">'+top('Help Center','Support, FAQs and assistance')+'<div class="hb-sh">Contact support</div>'+contact()+'<div class="hb-sh">Frequently asked questions</div><div class="hb-l">'+FAQ.map(x=>det(x[0],x[1])).join('')+'</div></div>';
if(V=='sec')return'<div class="hb">'+top('Security & Privacy','How ESMOS protects your school data')+'<div class="hb-l">'+SECU.map(x=>det(x[0],x[1])).join('')+'</div></div>';
if(V=='guide')return'<div class="hb">'+top('User Guide','Step-by-step help for ESMOS features')+'<div class="hb-l">'+GUIDE.map(g=>det(g[0],'<ol>'+g[1].map(s=>'<li>'+E(s)+'</li>').join('')+'</ol>')).join('')+'</div></div>';
if(V=='about')return'<div class="hb">'+top('About ESMOS','Education School Management Operating System')+'<div class="hb-ab"><h3>ESMOS</h3><p>ESMOS runs the daily work of a school in one place: admissions, fees, attendance, exams and results, timetable, payroll, finance, parent portal and WhatsApp reminders. ESMOS is a product of Graphic Dynamix.</p></div><div class="hb-sh">Contact</div>'+contact(1)+'</div>';
return'<div class="hb"><div class="hb-g">'+HUBS.map((h,i)=>crd(h[0],h[1],h[2],i==0,i==0?apps().length+' apps':'')).join('')+'</div></div>'}
function mount(el){el=el||document.getElementById('v');if(!el)return;el.innerHTML=html();const t=document.getElementById('ti'),s=document.getElementById('su');if(t&&V=='home')t.textContent='Hubs';if(s&&V=='home')s.textContent='Apps, help and information'}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-hb]');if(!b)return;const k=b.getAttribute('data-hb');V=k;if(document.querySelector('.hb')){mount(document.querySelector('.hb').parentNode);window.scrollTo({top:0})}});
window.HUBS_MOUNT=function(el){V='home';mount(el)};
const boot=()=>{try{fix();if(location.hash=='#hubs'&&!sess().role&&!document.getElementById('hbh')&&typeof PLAT=='function')PLAT('hubs')}catch(e){}};setTimeout(boot,0);setTimeout(boot,700);
window.HUBS_HTML=html;
let NX=null,NXT=0;window.HUBS_OPEN=function(k){NX=k;NXT=Date.now();return typeof GO=='function'?GO('hubs'):true};
window.HUBS_SEC=function(){return'<div class="ps" id="p-hubs" style="max-width:700px"><h2>Hubs</h2><div class="hb"><div class="hb-g">'+HUBS.map((h,i)=>'<a class="hb-c'+(i==0?' wide':'')+'" href="#hubs" onclick="return HUBS_OPEN(\''+h[0]+'\')">'+ico(h[0])+'<span class="hb-t"><b>'+E(h[1])+'</b><span>'+E(h[2])+'</span></span>'+(i==0?'<span class="hb-n">'+apps().length+' apps</span>':'')+CH+'</a>').join('')+'</div></div></div>'};
/* route: #hubs inside the signed-in app */
function side(){const sb=document.getElementById('sb');if(!sb||!sess().role)return;const on=location.hash=='#hubs';let a=sb.querySelector('a[href="#hubs"]');if(!a){a=document.createElement('a');a.href='#hubs';a.innerHTML=SV(P.apps,' class="i" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"')+'Hubs';const lo=sb.querySelector('.lo'),nv=sb.querySelector('.sbn');nv?nv.appendChild(a):(lo?sb.insertBefore(a,lo):sb.appendChild(a))}if(!sb.querySelector('.hbs')&&a.parentNode){const d=document.createElement('div');d.className='hbs';d.innerHTML=HUBS.map(h=>'<a href="#hubs" data-hbs="'+h[0]+'"><i class="hbd"></i>'+E(h[1])+'</a>').join('');a.parentNode.insertBefore(d,a.nextSibling);d.addEventListener('click',ev=>{const l=ev.target.closest&&ev.target.closest('a[data-hbs]');if(!l)return;ev.preventDefault();window.HUBS_OPEN(l.dataset.hbs);if(location.hash=='#hubs'&&typeof draw=='function')draw()})}if(on)sb.querySelectorAll('a.on').forEach(x=>x.classList.remove('on'));a.classList.toggle('on',on)}
function fix(){try{const c=document.getElementById('p-contact');if(c&&!document.getElementById('p-hubs'))c.insertAdjacentHTML('afterend',window.HUBS_SEC())}catch(e){}}
if(typeof PLAT=='function'){const _p=PLAT;PLAT=function(ho){const h=typeof ho=='string'?ho:location.hash.slice(1);if(h=='hubs'&&!sess().role){const p=document.getElementById('pl');if(p){p.hidden=false;p.innerHTML='<div style="padding:22px 16px 0;font-family:Inter,system-ui,sans-serif;color:#0f1d3a"><div class="hb-top" style="margin-bottom:0"><div><h2 style="font-size:24px">Hubs</h2><p>Apps, help and information</p></div></div></div><div id="hbh" style="padding:12px 16px 0"></div>'+(typeof HBAR=='function'?HBAR():'');V=NX||'home';NX=null;mount(document.getElementById('hbh'));window.scrollTo(0,0);return}}const r=_p.apply(this,arguments);fix();return r}}
if(typeof draw=='function'){const _d=draw;draw=function(){const r=_d.apply(this,arguments);try{if(sess().role){side();if(location.hash=='#hubs'&&document.getElementById('v')){V=(NX&&Date.now()-NXT<900)?NX:'home';mount()}}}catch(e){}return r}}
})();

/* =====================================================================
   ESMOS update: Setup popup, report-card pipeline, professional timetable
   ===================================================================== */

/* ---------- 1. Setup button opens the "Get your school set up" form ---------- */
(function(){
const md=()=>document.getElementById('md');
function close(){const m=md();if(m){m.hidden=true;m.innerHTML=''}document.body.classList.remove('stp-open')}
function openSetup(){
 const m=md();if(!m)return;
 const wa='https://wa.me/'+WAN+'?text='+encodeURIComponent('Hello ESMOS, I want to set up the school software for my school.');
 m.hidden=false;document.body.classList.add('stp-open');
 m.innerHTML=`<div class="mb stp" role="dialog" aria-modal="true" aria-label="Get your school set up">
 <button type="button" class="stp-x" data-stpx aria-label="Close">&times;</button>
 <div class="stp-h"><span class="stp-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3"/><circle cx="4" cy="12" r="2"/><circle cx="12" cy="10" r="2"/><circle cx="20" cy="14" r="2"/></svg></span><div><h3>Get your school set up</h3><p>Share your details and the ESMOS team will contact you on WhatsApp.</p></div></div>
 <form id="lead" class="stp-f" autocomplete="on">
  <label>Your name<input name="n" required autocomplete="name" placeholder="e.g. Ahmed Khan"></label>
  <label>School name<input name="s" required placeholder="e.g. Al-Noor School"></label>
  <label>WhatsApp number<input name="p" required type="tel" inputmode="tel" autocomplete="tel" placeholder="+92 3xx xxxxxxx"></label>
  <label>Message <span class="stp-o">(optional)</span><textarea name="m" rows="3" placeholder="Number of students, classes, anything we should know"></textarea></label>
  <button class="bt stp-go">Request setup</button>
 </form>
 <p class="stp-alt">Or WhatsApp <a target="_blank" rel="noopener" href="${wa}">+92 337 2489252</a> &middot; ${DMAIL}</p></div>`;
 setTimeout(()=>{const i=m.querySelector('input[name=n]');if(i&&matchMedia('(min-width:700px)').matches)i.focus()},50)
}
window.SETUP_OPEN=openSetup;
document.addEventListener('click',e=>{
 const b=e.target.closest&&e.target.closest('[data-setup]');
 if(b){e.preventDefault();openSetup();return}
 const x=e.target.closest&&e.target.closest('[data-stpx]');
 if(x){close();return}
 const m=md();if(m&&e.target===m&&m.querySelector('.stp'))close()
});
document.addEventListener('keydown',e=>{if(e.key=='Escape'){const m=md();if(m&&!m.hidden&&m.querySelector('.stp'))close()}});
document.addEventListener('submit',e=>{const f=e.target,m=md();if(f&&f.id=='lead'&&m&&m.contains(f))setTimeout(close,0)});
})();

/* ---------- 2. Report cards: teacher -> class teacher -> admin pipeline ---------- */
function rcKids(cls){return S.students.filter(s=>rcLbl(s)==cls&&s.status=='Active').sort((a,b)=>(parseInt(a.roll)||9999)-(parseInt(b.roll)||9999)||String(a.name).localeCompare(b.name))}
function rcSubInfo(cls,test){const kids=rcKids(cls);return rcSubs().map(sb=>{const es=kids.map(k=>rcFind(k.id,sb,test)).filter(Boolean);return{sb,n:es.length,all:kids.length,by:(es.find(e=>e.by)||{}).by||(es[0]?apvTeach(es[0]):((S.staff.find(t=>t.role=='Teacher'&&String(t.subject||'').split(/[,&]/).some(v=>v.trim().toLowerCase()==sb.toLowerCase()))||{}).name||''))}}).filter(x=>x.n||x.by)}
function rcStepper(st){const s=st.st,i=s=='Approved'?4:s=='Pending'?2:0,L=['Marks entry','Sent to admin','Admin review','Published'];
 return`<ol class="rp-st">${L.map((t,k)=>`<li class="${k<i?'done':k==i?'on':''}${s=='Rejected'&&k==0?' bad':''}"><i>${k<i?'&#10003;':k+1}</i><span>${t}</span></li>`).join('')}</ol>`}
function rcPipeCard(c){const k=rcApKey(c.cls,c.test),st=rcAp(c.cls,c.test),adm=rcIsAdm(),info=rcSubInfo(c.cls,c.test);
 return`<div class="card rp-pipe"><div class="rp-ph"><h3>Report card pipeline</h3>${adm&&st.st=='Pending'?`<button class="bt sm" data-rc="ap-open" data-k="${esc(k)}">Open review</button>`:''}</div>${rcStepper(st)}${info.length?`<div class="rp-subs">${info.map(x=>`<div class="rp-sub ${x.n&&x.n>=x.all?'ok':x.n?'part':'none'}"><b>${esc(x.sb)}</b><small>${esc(x.by||'No teacher')}</small><i>${x.n}/${x.all}</i></div>`).join('')}</div>`:'<p class="mu" style="margin:8px 0 0">No marks entered yet. Subject teachers enter marks, then the class teacher sends the class to admin.</p>'}</div>`}
{const _ab=rcApBar;rcApBar=function(c,st){return rcPipeCard(c)+_ab.apply(this,arguments)}}
rcPendList=function(){if(!rcIsAdm())return'';const L=Object.entries(S.rcap||{}).filter(([k,v])=>v.st=='Pending'),rf=(CLOUD&&!LOC&&CAN)?'<button class="bt gh sm" data-rc="ap-refresh">Refresh</button>':'';
 if(!L.length)return rf?`<div class="card rp-pend"><div class="rp-ph"><h3>Waiting for approval</h3>${rf}</div><p class="mu" style="margin:6px 0 0">No report cards are waiting right now.</p></div>`:'';
 return`<div class="card rp-pend"><div class="rp-ph"><h3>Waiting for approval <span class="ct">${L.length}</span></h3>${rf}</div>${L.map(([k,v])=>{const p=k.split('|'),t=apvStat({cls:p[0],test:p[1]});return`<div class="rp-pi"><div class="rp-pt"><b>${esc(p[0])} &middot; ${esc(p[1])}</b><small>Sent by ${esc(v.by||'teacher')}${v.on?' on '+esc(v.on):''} &middot; ${t.n} of ${t.all} students &middot; avg ${t.avg}%</small></div><button class="bt sm" data-rc="ap-open" data-k="${esc(k)}">Open</button></div>`}).join('')}</div>`}
function rcReview(k){const p=String(k).split('|'),cls=p[0],test=p[1],st=(S.rcap||{})[k]||{st:'Draft'},adm=rcIsAdm(),kids=rcKids(cls),subs=rcSubs(),t=apvStat({cls,test}),info=rcSubInfo(cls,test),m=$('#md');if(!m)return;m.hidden=false;
 const acts=adm?(st.st=='Pending'?`<button type="button" class="bt" data-ap="ok" data-k="${esc(k)}">Approve &amp; publish</button><button type="button" class="bt gh" data-ap="no" data-k="${esc(k)}">Send back</button>`:st.st=='Approved'?`<button type="button" class="bt gh" data-ap="reopen" data-k="${esc(k)}">Unpublish</button>`:''):'';
 m.innerHTML=`<div class="mb rp-mb"><div class="rp-mh"><div><h3>${esc(cls)} &middot; ${esc(test)}</h3><p class="mu" style="margin:2px 0 0">${st.st=='Approved'?'Approved by '+esc(st.appBy||'')+' on '+esc(st.appOn||''):st.st=='Pending'?'Sent by '+esc(st.by||'teacher')+' on '+esc(st.on||''):st.st=='Rejected'?'Sent back'+(st.note?': '+esc(st.note):''):'Not sent yet'}</p></div>${badge(st.st=='Draft'?'Not sent':st.st)}</div>
 ${rcStepper(st)}
 <div class="rp-kp"><div><b>${t.n}/${t.all}</b><small>Students with marks</small></div><div><b>${t.avg}%</b><small>Class average</small></div><div><b>${subs.length}</b><small>Subjects</small></div></div>
 ${info.length?`<div class="rp-subs">${info.map(x=>`<div class="rp-sub ${x.n&&x.n>=x.all?'ok':x.n?'part':'none'}"><b>${esc(x.sb)}</b><small>${esc(x.by||'No teacher')}</small><i>${x.n}/${x.all}</i></div>`).join('')}</div>`:''}
 <div class="tw cv rp-tw"><table><thead><tr><th>Roll</th><th>Student</th>${subs.map(x=>`<th>${esc(x)}</th>`).join('')}<th>Total</th><th>%</th><th>Grade</th></tr></thead><tbody>${kids.map(s=>{const r=rcBuild(s,test);return`<tr><td data-l="Roll">${esc(s.roll||'')}</td><td class="ttl">${esc(s.name)}</td>${subs.map(x=>{const e=rcFind(s.id,x,test);const pp=e&&e.total?Math.round(e.marks/e.total*100):0;return`<td class="sj" data-l="${esc(x)}" data-x="${e?pp+'% · '+gr(pp):'Not entered'}">${e?e.marks+'/'+e.total:'-'}</td>`}).join('')}<td data-l="Total">${r.rows.length?r.g+'/'+r.t:'-'}</td><td data-l="%">${r.rows.length?r.pc+'%':'-'}</td><td data-l="Grade">${r.rows.length?badge(r.gd):''}</td></tr>`}).join('')||'<tr><td class="em" colspan="9">No active students in this class.</td></tr>'}</tbody></table></div>
 <div class="ra rp-ra"><button type="button" class="bt gh" data-a="close">Close</button>${acts}</div></div>`}
window.rcReview=rcReview;
document.addEventListener('click',e=>{const b=e.target.closest('[data-ap]');if(b&&b.closest('#md')&&(b.dataset.ap=='ok'||b.dataset.ap=='reopen')&&rcIsAdm()){const m=$('#md');setTimeout(()=>{m.hidden=true},0)}
 const r=e.target.closest('[data-rc="ap-refresh"]');if(r&&CLOUD&&!LOC&&CAN){rpc('school_load',{p_code:DT}).then(d=>{if(d){S=d;ensure();draw();toast('Report cards refreshed')}}).catch(x=>toast('Could not refresh: '+x.message));return}
 /* teachers working on the cloud: push marks and "send to admin" to the server */
 const q=e.target.closest('[data-rc]');if(!q||!CLOUD||LOC||CAN)return;const a=q.dataset.rc;
 if(a=='save'){const c=rcCfg(),ids=new Set(rcKids(c.cls).map(s=>s.id));setTimeout(()=>{CPOST('rcmarks',{cls:c.cls,test:c.test,rows:S.exams.filter(x=>x.test==c.test&&ids.has(x.sid))}).catch(()=>toast('Marks saved on this device. Server update needed so admin can see them.'))},60)}
 if(a=='ap-send'){const c=rcCfg(),k=rcApKey(c.cls,c.test);setTimeout(()=>{const v=(S.rcap||{})[k];if(v&&v.st=='Pending')CPOST('rcap',{k,v}).catch(()=>toast('Sent on this device only. Server update needed so admin receives it.'))},60)}
});
/* admin: a clear "waiting for approval" banner on the dashboard */
{const _dh=PG.dashboard;PG.dashboard=function(){let h=_dh.apply(this,arguments);try{if(rcIsAdm()){const L=Object.entries(S.rcap||{}).filter(([k,v])=>v.st=='Pending');if(L.length){const [k,v]=L[0],p=k.split('|');h=`<div class="rp-ban"><span class="rp-bi">${ic('exa')}</span><div class="rp-bt"><b>${L.length} report card${L.length>1?'s':''} waiting for approval</b><small>${esc(p[0])} &middot; ${esc(p[1])} sent by ${esc(v.by||'teacher')}${L.length>1?' and '+(L.length-1)+' more':''}</small></div><button class="bt sm" data-rc="ap-open" data-k="${esc(k)}">Review</button></div>`+h}}}catch(e){}return h}}

/* ---------- 3. Professional weekly timetable (day view + week view, teacher names) ---------- */
(function(){
const COL=['#2563eb','#0d9488','#7c3aed','#d97706','#db2777','#0891b2','#65a30d','#dc2626'],
col=s=>{let h=0;String(s||'').toLowerCase().split('').forEach(c=>h=(h*31+c.charCodeAt(0))>>>0);return COL[h%COL.length]},
ini=n=>String(n||'?').replace(/^(mr|mrs|ms|miss|sir|dr|madam)\.?\s+/i,'').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()||'T',
mins=t=>{const a=String(t||'0:0').split(':');return +a[0]*60+(+a[1]||0)},
nowP=P=>{const n=new Date(),m=n.getHours()*60+n.getMinutes();return P.findIndex(p=>m>=mins(p[0])&&m<mins(p[1]))},
dayI=()=>{if(FL.ttd==null){const d=(new Date().getDay()+6)%7;FL.ttd=d>5?0:d}return FL.ttd},
ed=(x,ro,c,d,i)=>ro?'':x?` data-a="edit" data-k="timetable" data-id="${x.id}" title="Tap to edit"`:` data-a="addslot" data-k="${c}|${d}|${i+1}" title="Add period"`,
bar=()=>{const v=FL.ttv||'day',W=TTW(),td=TTS(new Date()),sel=dayI();
 return`<div class="tp-bar"><div class="tp-seg" role="group" aria-label="Timetable view"><button type="button" class="${v=='day'?'on':''}" data-tpv="day">Day</button><button type="button" class="${v=='week'?'on':''}" data-tpv="week">Week</button></div>${v=='day'?`<div class="tp-days">${DAYS.map((d,i)=>{const t=TTA(W,i);return`<button type="button" class="tp-d${i==sel?' on':''}${t==td?' td':''}" data-tpd="${i}"><small>${d.slice(0,3)}</small><b>${+String(t).slice(8,10)}</b></button>`}).join('')}</div>`:''}</div>`},
chip=(x,mode)=>mode=='teacher'?`<span class="tp-who"><span class="tp-av tp-cl">${esc(String(x.cls).replace(/\D+/g,'')||'C')}</span>${esc(x.cls)}</span>`:`<span class="tp-who"><span class="tp-av">${esc(ini(x.teacher))}</span>${esc(x.teacher||'No teacher')}${x.subst?' <em class="tp-sub">Substitute</em>':''}</span>`,
card=(title,sub,slots,o)=>{const W=TTW(),td=TTS(new Date()),P=TTP(),B=TTB(),v=FL.ttv||'day',di=dayI(),ro=o.ro,mode=o.mode;let body;
 const brk=`<div class="tp-brk"><span>Break</span><b>${TT12(B[0])} &ndash; ${TT12(B[1])}</b></div>`;
 if(v=='day'){const d=DAYS[di],dt=TTA(W,di),now=dt==td?nowP(P):-1,n=slots.filter(z=>z.day==d).length;
  body=`<div class="tp-sum"><span><b>${n}</b> period${n==1?'':'s'}</span><span>${d}, ${TTF(dt)}</span></div><div class="tp-list">${P.map((p,i)=>{const x=slots.find(z=>z.day==d&&z.period==i+1),t=`<div class="tp-t"><b>${TT12(p[0])}</b><small>${TT12(p[1])}</small><em>P${i+1}</em></div>`;
   return(x?`<div class="tp-r${now==i?' now':''}"${ed(x,ro,o.cls,d,i)}>${t}<div class="tp-c" style="--ac:${col(x.subject)}"><div class="tp-s"><b>${esc(x.subject)}</b>${now==i?'<em class="tp-nw">Now</em>':''}</div><div class="tp-m">${chip(x,mode)}${x.room?`<span class="tp-rm">Room ${esc(x.room)}</span>`:''}</div></div></div>`:`<div class="tp-r free"${ed(null,ro,o.cls,d,i)}>${t}<div class="tp-c empty">${ro?'Free period':'+ Add period'}</div></div>`)+(i==2?brk:'')}).join('')}</div>`}
 else{body=`<div class="tp-wk"><div class="tp-g"><div class="tp-gh c">Period</div>${DAYS.map((d,i)=>{const t=TTA(W,i);return`<div class="tp-gh${t==td?' td':''}">${d.slice(0,3)}<small>${TTF(t)}</small></div>`}).join('')}${P.map((p,i)=>`<div class="tp-gp"><b>${i+1}</b><small>${TT12(p[0])}</small></div>${DAYS.map(d=>{const x=slots.find(z=>z.day==d&&z.period==i+1);return x?`<div class="tp-cell on" style="--ac:${col(x.subject)}"${ed(x,ro,o.cls,d,i)}><b>${esc(x.subject)}</b><span>${esc(mode=='teacher'?x.cls:(x.teacher||'-'))}</span>${x.room?`<small>Room ${esc(x.room)}</small>`:''}</div>`:`<div class="tp-cell"${ed(null,ro,o.cls,d,i)}><i>${ro?'&ndash;':'+'}</i></div>`}).join('')}${i==2?`<div class="tp-gb">Break &middot; ${TT12(B[0])} &ndash; ${TT12(B[1])}</div>`:''}`).join('')}</div></div>`}
 return`<div class="card ttcard tp-card" data-tpc="${esc(o.cls||'')}" data-tpt="${esc(o.teacher||'')}"><div class="tp-hd"><div class="tp-ti"><span class="tp-ic">${ic('tim')}</span><div><h3>${esc(title)}</h3><p>${sub}</p></div></div><span class="tp-wl">${TTF(W)} &ndash; ${TTF(TTA(W,5))}</span></div>${body}</div>`};
ttGrid=function(cls,ro){const L=cls?[cls]:(FL.ttc&&FL.ttc!='All'?(TFULLC(FL.ttc)?[FL.ttc]:[]):TFCLX(CL));
 return(ro?ttBar(1):'')+bar()+L.map(c=>{const s=S.tt.filter(z=>z.cls==c),T=new Set(s.map(z=>z.teacher).filter(Boolean));return card(c+' timetable',`${s.length} periods a week &middot; ${T.size} teacher${T.size==1?'':'s'}`,s,{ro:!!ro,cls:c,mode:'class'})}).join('')};
PG.mytt=function(){const s=S.staff.find(x=>x.id==SES().id);if(!s)return'<div class="card em">Account not found.</div>';const mine=S.tt.filter(t=>t.teacher==s.name),C=new Set(mine.map(z=>z.cls));
 return ttBar(1)+bar()+card(s.name,`${esc(s.subject||s.role||'Teacher')} &middot; ${mine.length} periods a week &middot; ${C.size} class${C.size==1?'':'es'}`,mine,{ro:true,teacher:s.name,mode:'teacher'})};
document.addEventListener('click',e=>{const d=e.target.closest('[data-tpd]'),v=e.target.closest('[data-tpv]');if(!d&&!v)return;const y=window.scrollY;if(d)FL.ttd=+d.dataset.tpd;else FL.ttv=v.dataset.tpv;draw();try{window.scrollTo(0,y)}catch(x){}});
H.ttprn=function(){const cs=[...document.querySelectorAll('#v .tp-card')];if(!cs.length){toast('Nothing to print');return}const w=window.open('','_blank');if(!w){toast('Allow pop-ups to print');return}const P=TTP(),W=TTW();
 const tb=c=>{const cl=c.dataset.tpc,tn=c.dataset.tpt,s=S.tt.filter(z=>cl?z.cls==cl:z.teacher==tn);return`<h3>${esc(cl?cl+' timetable':tn+' - weekly timetable')}</h3><table><thead><tr><th>Period</th>${DAYS.map((d,i)=>`<th>${d.slice(0,3)}<small>${TTF(TTA(W,i))}</small></th>`).join('')}</tr></thead><tbody>${P.map((p,i)=>`<tr><th>${i+1}<small>${TT12(p[0])}<br>${TT12(p[1])}</small></th>${DAYS.map(d=>{const x=s.find(z=>z.day==d&&z.period==i+1);return x?`<td><b>${esc(x.subject)}</b><small>${esc(cl?(x.teacher||''):x.cls)}</small>${x.room?`<small>Room ${esc(x.room)}</small>`:''}</td>`:'<td></td>'}).join('')}</tr>${i==2?`<tr class="b"><td colspan="7">BREAK ${TT12(TTB()[0])} - ${TT12(TTB()[1])}</td></tr>`:''}`).join('')}</tbody></table>`};
 w.document.write('<title>Timetable</title><style>body{font:12px Inter,Arial,sans-serif;margin:18px;color:#0f1d3a}h2{margin:0 0 4px}h3{margin:18px 0 8px}p{margin:0 0 6px;color:#555}table{border-collapse:collapse;width:100%;page-break-inside:avoid}td,th{border:1px solid #9aa7c2;padding:6px;text-align:center;vertical-align:middle}th{background:#eef3ff}small{display:block;color:#555;font-size:10px;font-weight:400}tr.b td{background:#fff7e6;font-weight:700;letter-spacing:.06em}</style><h2>'+esc(S.set.name)+' - Timetable</h2><p>Week of '+TTY(W)+'</p>'+cs.map(tb).join('')+'<script>setTimeout(function(){print()},300)<\/script>');w.document.close()};
})();
try{if(SES().role)draw()}catch(e){}

/* WhatsApp feature icon: same gradient tile + white glyph as the other feature icons */
(function(){
function sym(){var sp=document.querySelector('#sp svg');if(!sp)return false;if(document.getElementById('i-waw'))return true;var w=document.getElementById('i-wai');if(!w)return false;sp.insertAdjacentHTML('beforeend','<symbol id="i-waw" viewBox="0 0 24 24">'+w.innerHTML.replace(/fill="#25D366"/i,'fill="currentColor"')+'</symbol>');return true}
function fix(){try{if(!sym())return;document.querySelectorAll('.mkl .ic2 use,.mkv .ic2 use,.mkgd .ic2 use').forEach(function(u){if(u.getAttribute('href')==='#i-wai')u.setAttribute('href','#i-waw')})}catch(e){}}
var t=0;function sched(){if(t)return;t=requestAnimationFrame(function(){t=0;fix()})}
if(document.body){new MutationObserver(sched).observe(document.body,{childList:true,subtree:true});fix()}
})();

/* Phone mockup screens scroll by themselves (down, pause, back up). Pauses while the visitor touches or hovers the phone. */
(function(){
if(window.__mkAuto)return;window.__mkAuto=1;
var SPEED=34,HOLD=1300,st=new WeakMap(),now=function(){return performance.now()};
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
function pause(e,ms){var el=e.target&&e.target.closest&&e.target.closest('.mkv');if(!el)return;var s=st.get(el);if(s){s.user=now()+ms;s.sync=1}}
['wheel','touchstart','touchmove','pointerdown','keydown'].forEach(function(n){document.addEventListener(n,function(e){pause(e,4500)},{passive:true,capture:true})});
document.addEventListener('pointerover',function(e){if(e.pointerType==='mouse')pause(e,1200)},{passive:true,capture:true});
document.addEventListener('pointermove',function(e){if(e.pointerType==='mouse')pause(e,1200)},{passive:true,capture:true});
function tick(ts){
  try{
    document.querySelectorAll('.mkv.on').forEach(function(el){
      var max=el.scrollHeight-el.clientHeight;if(max<8)return;
      var s=st.get(el);
      if(!s){s={y:0,dir:1,wait:HOLD,last:ts,seen:ts,user:0,sync:0};st.set(el,s)}
      if(ts-s.seen>250){s.y=0;s.dir=1;s.wait=HOLD;el.scrollTop=0;s.sync=0}
      s.seen=ts;var dt=Math.min(64,ts-s.last);s.last=ts;
      if(now()<s.user)return;
      if(s.sync){s.y=el.scrollTop;s.sync=0;s.wait=Math.max(s.wait,600)}
      if(s.wait>0){s.wait-=dt;return}
      s.y+=s.dir*SPEED*dt/1000;
      if(s.y>=max){s.y=max;s.dir=-1;s.wait=HOLD}else if(s.y<=0){s.y=0;s.dir=1;s.wait=HOLD}
      el.scrollTop=s.y;
    });
  }catch(x){}
  requestAnimationFrame(tick);
}
if(!reduce)requestAnimationFrame(tick);
})();

/* ===================== Back buttons everywhere (added) ===================== */
(function(){
if(window.__BACKFIX)return;window.__BACKFIX=1;
const BKI='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const sess=()=>{try{return typeof SES=='function'?SES():{}}catch(e){return{}}};
const navL=()=>{try{const u=sess();return u.role?nav(u):[]}catch(e){return[]}};
const home=()=>{const L=navL();return L.length?L[0][0]:''};
let PREV='',CUR=location.hash;
addEventListener('hashchange',()=>{PREV=CUR;CUR=location.hash});

/* 1) Signed-in app: back button in the top bar on every page except the home page */
function appBack(){
  const top=document.querySelector('main>.top');if(!top||!sess().role)return;
  let b=document.getElementById('appbk');
  if(!b){
    b=document.createElement('button');b.id='appbk';b.type='button';b.className='hb-bk';
    b.setAttribute('aria-label','Back');b.innerHTML=BKI;top.insertBefore(b,top.firstChild);
    b.addEventListener('click',()=>{
      const id=PREV.slice(1),ok=id&&id!=location.hash.slice(1)&&(id=='hubs'||navL().some(x=>x[0]==id));
      location.hash='#'+(ok?id:home());
    });
  }
  const cur=location.hash.slice(1)||home();
  const inHubSub=!!document.querySelector('#v .hb-top');
  b.style.display=(cur==home()||inHubSub)?'none':'';
}
if(typeof draw=='function'){const _d=draw;draw=function(){const r=_d.apply(this,arguments);try{appBack()}catch(e){}return r}}

/* 2) Public Hubs screen: back to Home */
function hubsBack(){
  const hd=document.querySelector('#pl > div > .hb-top');if(!hd||sess().role)return;
  let b=document.getElementById('hbhb');
  if(!b){
    b=document.createElement('button');b.id='hbhb';b.type='button';b.className='hb-bk';
    b.setAttribute('aria-label','Back to Home');b.innerHTML=BKI;
    b.addEventListener('click',()=>{GO('')});
    hd.insertBefore(b,hd.firstChild);
  }
  b.style.display=document.querySelector('#hbh .hb-top')?'none':'';
}
if(typeof PLAT=='function'){const _p=PLAT;PLAT=function(ho){const r=_p.apply(this,arguments);try{if((typeof ho=='string'?ho:location.hash.slice(1))=='hubs')hubsBack()}catch(e){}return r}}

/* keep both buttons in sync when moving between Hubs sections */
document.addEventListener('click',e=>{
  if(!(e.target.closest&&e.target.closest('[data-hb]')))return;
  try{hubsBack();appBack()}catch(x){}
});

/* 3) Role login form (admin / employee / parent / student): back to all portals */
if(typeof lgin=='function'){const _l=lgin;lgin=function(){const r=_l.apply(this,arguments);try{
  const d=document.getElementById('lgn');
  if(d&&document.getElementById('lf')&&!document.getElementById('lgbk')){
    const a=document.createElement('a');a.id='lgbk';a.className='lgb';a.href='#login';a.innerHTML='&#8249; Back';
    d.insertBefore(a,d.firstChild);
  }
}catch(e){}return r}}
})();

;(function(){let q=0;const run=()=>{q=0;try{document.querySelectorAll('td.ac').forEach(td=>{const n=td.querySelectorAll(':scope>.bt').length,ib=!!td.querySelector(':scope>.ib');td.classList.toggle('ac4',n>=4&&!ib)});document.querySelectorAll('[data-a="lpg"]').forEach(b=>{const p=b.parentNode;if(p&&!p.classList.contains('pgr'))p.classList.add('pgr')})}catch(e){}};new MutationObserver(()=>{if(!q)q=requestAnimationFrame(run)}).observe(document.documentElement,{childList:true,subtree:true});run()})();
;
/* ESMOS table export: CSV, Excel (.xlsx) and Print buttons for every data table */
;(function(root){
'use strict';

/* ---------- pure helpers (testable in node) ---------- */
var enc=function(s){return new TextEncoder().encode(s)};

var CRC=(function(){var t=new Uint32Array(256);for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(u8){var c=0xFFFFFFFF;for(var i=0;i<u8.length;i++)c=CRC[(c^u8[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}

function zipStore(files){ // files: [{name, data:Uint8Array}] -> Uint8Array (no compression)
  var parts=[],cd=[],off=0,now=new Date();
  var dt=((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate();
  var tm=(now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1);
  files.forEach(function(f){
    var nm=enc(f.name),crc=crc32(f.data),sz=f.data.length;
    var lh=new DataView(new ArrayBuffer(30));
    lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(8,0,true);
    lh.setUint16(10,tm,true);lh.setUint16(12,dt,true);lh.setUint32(14,crc,true);lh.setUint32(18,sz,true);lh.setUint32(22,sz,true);
    lh.setUint16(26,nm.length,true);lh.setUint16(28,0,true);
    parts.push(new Uint8Array(lh.buffer),nm,f.data);
    var ch=new DataView(new ArrayBuffer(46));
    ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint16(10,0,true);
    ch.setUint16(12,tm,true);ch.setUint16(14,dt,true);ch.setUint32(16,crc,true);ch.setUint32(20,sz,true);ch.setUint32(24,sz,true);
    ch.setUint16(28,nm.length,true);ch.setUint16(30,0,true);ch.setUint16(32,0,true);ch.setUint16(34,0,true);ch.setUint16(36,0,true);
    ch.setUint32(38,0,true);ch.setUint32(42,off,true);
    cd.push(new Uint8Array(ch.buffer),nm);
    off+=30+nm.length+sz;
  });
  var cdSize=0;cd.forEach(function(p){cdSize+=p.length});
  var e=new DataView(new ArrayBuffer(22));
  e.setUint32(0,0x06054b50,true);e.setUint16(4,0,true);e.setUint16(6,0,true);
  e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cdSize,true);e.setUint32(16,off,true);e.setUint16(20,0,true);
  var all=parts.concat(cd,[new Uint8Array(e.buffer)]),len=0;all.forEach(function(p){len+=p.length});
  var out=new Uint8Array(len),pos=0;all.forEach(function(p){out.set(p,pos);pos+=p.length});
  return out;
}

function xmlEsc(s){return String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function colName(i){var s='';i++;while(i>0){var m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s}

/* decide whether a displayed value is safely a number (so Excel can sum it); otherwise keep text exactly as shown */
function typed(v){
  var m=/^(-\s*)?(?:Rs\.?\s*)?(-\s*)?(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?\s*(%)?$/i.exec(v);
  if(!m)return{t:'s',v:v};
  var neg=!!(m[1]||m[2]),intp=m[3],dec=m[4]||'',pct=!!m[5],hasComma=intp.indexOf(',')>-1,hasRs=/^(-\s*)?Rs/i.test(v);
  var digits=intp.replace(/,/g,'');
  if(!dec&&!hasComma&&!hasRs&&!pct){ if(digits.length>1&&digits[0]==='0')return{t:'s',v:v}; if(digits.length>=11)return{t:'s',v:v}; }
  if(dec&&digits.length>1&&digits[0]==='0')return{t:'s',v:v};
  if(digits.length>15)return{t:'s',v:v};
  var n=parseFloat(digits+dec);if(!isFinite(n))return{t:'s',v:v};
  if(neg)n=-n;
  if(pct)return{t:'n',v:n/100,s:dec?3:2};
  if(hasComma||hasRs)return{t:'n',v:n,s:dec?5:4};
  return{t:'n',v:n,s:0};
}

function toCSV(rows){ // rows[0] = headers
  var q=function(v){return'"'+String(v==null?'':v).replace(/"/g,'""')+'"'};
  return'\uFEFF'+rows.map(function(r){return r.map(q).join(',')}).join('\r\n')+'\r\n';
}

function sheetName(s){var n=String(s||'Data').replace(/[\[\]:*?\/\\]/g,' ').replace(/\s+/g,' ').trim().slice(0,31);return n||'Data'}

function toXLSX(rows,name){ // returns Uint8Array
  var ncol=0;rows.forEach(function(r){if(r.length>ncol)ncol=r.length});
  var widths=[];for(var c=0;c<ncol;c++){var w=8;rows.forEach(function(r){var l=String(r[c]==null?'':r[c]).length;if(l>w)w=l});widths.push(Math.min(50,w+2))}
  var sd=rows.map(function(r,ri){
    var cells='';
    for(var c=0;c<ncol;c++){
      var v=r[c]==null?'':String(r[c]),ref=colName(c)+(ri+1);
      if(v==='')continue;
      if(ri===0){cells+='<c r="'+ref+'" t="inlineStr" s="1"><is><t xml:space="preserve">'+xmlEsc(v)+'</t></is></c>';continue}
      var t=typed(v);
      if(t.t==='n')cells+='<c r="'+ref+'"'+(t.s?' s="'+t.s+'"':'')+'><v>'+t.v+'</v></c>';
      else cells+='<c r="'+ref+'" t="inlineStr"><is><t xml:space="preserve">'+xmlEsc(v)+'</t></is></c>';
    }
    return'<row r="'+(ri+1)+'">'+cells+'</row>';
  }).join('');
  var last=colName(Math.max(ncol,1)-1)+Math.max(rows.length,1);
  var X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  var sheet=X+'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><dimension ref="A1:'+last+'"/>'+
    '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'+
    '<sheetFormatPr defaultRowHeight="15"/><cols>'+widths.map(function(w,i){return'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>'}).join('')+'</cols>'+
    '<sheetData>'+sd+'</sheetData><autoFilter ref="A1:'+last+'"/></worksheet>';
  var styles=X+'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'+
    '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>'+
    '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE8EEF9"/><bgColor indexed="64"/></patternFill></fill></fills>'+
    '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FF9AA8C4"/></bottom><diagonal/></border></borders>'+
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'+
    '<cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'+
    '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>'+
    '<xf numFmtId="9" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>'+
    '<xf numFmtId="10" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>'+
    '<xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>'+
    '<xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs>'+
    '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  var wb=X+'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="'+xmlEsc(sheetName(name))+'" sheetId="1" r:id="rId1"/></sheets></workbook>';
  var wbRels=X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';
  var rels=X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>';
  var ct=X+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+
    '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+
    '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'+
    '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>';
  return zipStore([
    {name:'[Content_Types].xml',data:enc(ct)},
    {name:'_rels/.rels',data:enc(rels)},
    {name:'xl/workbook.xml',data:enc(wb)},
    {name:'xl/_rels/workbook.xml.rels',data:enc(wbRels)},
    {name:'xl/styles.xml',data:enc(styles)},
    {name:'xl/worksheets/sheet1.xml',data:enc(sheet)}
  ]);
}

var U={toCSV:toCSV,toXLSX:toXLSX,typed:typed,crc32:crc32,sheetName:sheetName};
if(typeof module!=='undefined'&&module.exports)module.exports=U;
if(typeof document==='undefined')return;

/* ---------- browser part ---------- */
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var say=function(m){try{if(typeof toast==='function'){toast(m);return}}catch(e){}alert(m)};
var norm=function(s){return String(s).replace(/\s+/g,' ').trim()};

function cellText(td){
  var c=td.cloneNode(true);
  var oi=td.querySelectorAll('input,select,textarea'),ci=c.querySelectorAll('input,select,textarea');
  for(var i=0;i<ci.length;i++){
    var o=oi[i],e=ci[i],v='',tp=(o.type||'').toLowerCase();
    if(o.tagName==='SELECT')v=o.selectedIndex>=0?o.options[o.selectedIndex].text:'';
    else if(tp==='checkbox'||tp==='radio')v=o.checked?'Yes':'No';
    else if(tp==='hidden'||tp==='button'||tp==='submit')v='';
    else v=o.value;
    e.parentNode.replaceChild(document.createTextNode(' '+v+' '),e);
  }
  var ob=td.querySelectorAll('button'),cb=c.querySelectorAll('button');
  for(var j=0;j<cb.length;j++){
    var b=ob[j],on=/(^|\s)(on|act|active|sel|selected|chk|checked)(\s|$)/.test(b.className)||b.getAttribute('aria-pressed')==='true';
    if(on&&b.textContent.trim()&&!b.classList.contains('ib'))cb[j].parentNode.replaceChild(document.createTextNode(' '+b.textContent+' '),cb[j]);
    else cb[j].parentNode.removeChild(cb[j]);
  }
  c.querySelectorAll('svg,img,style,script,.xp-skip').forEach(function(n){n.parentNode.removeChild(n)});
  c.querySelectorAll('br,div,p,li,small,h1,h2,h3,h4,h5,h6').forEach(function(n){n.parentNode.insertBefore(document.createTextNode(' '),n);if(n.nextSibling)n.parentNode.insertBefore(document.createTextNode(' '),n.nextSibling);else n.parentNode.appendChild(document.createTextNode(' '))});
  return norm(c.textContent);
}

function rowCells(tr){
  var out=[];
  Array.prototype.forEach.call(tr.children,function(c){
    if(c.tagName!=='TD'&&c.tagName!=='TH')return;
    var span=Math.max(1,parseInt(c.getAttribute('colspan')||'1',10)||1),t=cellText(c);
    out.push(t);for(var k=1;k<span;k++)out.push('');
  });
  return out;
}

function visible(tr){try{return getComputedStyle(tr).display!=='none'}catch(e){return true}}

function getData(table){
  var hr=table.tHead&&table.tHead.rows.length?table.tHead.rows[table.tHead.rows.length-1]:table.rows[0];
  if(!hr)return null;
  var head=rowCells(hr),keep=[];
  head.forEach(function(h,i){if(h!=='')keep.push(i)});
  if(!keep.length)return null;
  var body=[];
  if(table.tHead&&table.tHead.rows.length){
    Array.prototype.forEach.call(table.tBodies,function(b){Array.prototype.forEach.call(b.rows,function(r){body.push(r)})});
    if(table.tFoot)Array.prototype.forEach.call(table.tFoot.rows,function(r){body.push(r)});
  }else{Array.prototype.forEach.call(table.rows,function(r,i){if(i>0)body.push(r)})}
  var rows=[];
  body.forEach(function(tr){
    if(!visible(tr))return;
    var cells=rowCells(tr);
    if(tr.children.length===1&&/(^|\s)em(\s|$)/.test(tr.children[0].className||''))return;
    if(tr.children.length===1&&/^(nothing here|no data|no records|no .* yet|nothing to show)/i.test(cells[0]||''))return;
    var line=keep.map(function(i){return cells[i]==null?'':cells[i]});
    if(line.every(function(x){return x===''}))return;
    rows.push(line);
  });
  return{rows:[keep.map(function(i){return head[i]})].concat(rows),count:rows.length};
}

function schoolName(){
  try{var d=document.querySelector('#sb .lg > div');if(d&&d.firstChild&&d.firstChild.nodeType===3&&d.firstChild.textContent.trim())return d.firstChild.textContent.trim()}catch(e){}
  return'';
}
function tableTitle(table){
  var card=table.closest('.card,.mb'),h=card&&card.querySelector('h3'),t=h?norm(h.textContent):'';
  if(!t){var ti=document.getElementById('ti');t=ti?norm(ti.textContent):''}
  return t||'Data';
}
function pad(n){return n<10?'0'+n:''+n}
function stamp(){var d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function fileBase(table){
  var s=(schoolName()+' '+tableTitle(table)).trim().replace(/&/g,' and ').replace(/[\\\/:*?"<>|]+/g,' ').replace(/\s+/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'').slice(0,90);
  return(s||'export')+'-'+stamp();
}

function download(name,blob){
  var a=document.createElement('a'),u=URL.createObjectURL(blob);
  a.href=u;a.download=name;a.style.display='none';document.body.appendChild(a);a.click();
  setTimeout(function(){URL.revokeObjectURL(u);a.remove()},1500);
}

function printRows(table,data){
  var title=tableTitle(table),school=schoolName(),r=data.rows,wide=r[0].length>8;
  var html='<!DOCTYPE html><html><head><meta charset="utf-8"><title>'+esc((school?school+' - ':'')+title)+'</title><style>'+
    '@page{size:'+(wide?'landscape':'portrait')+';margin:12mm}*{box-sizing:border-box}body{font:12px/1.4 Arial,Helvetica,sans-serif;color:#111;margin:0}'+
    'h2{margin:0 0 2px;font-size:18px}h3{margin:0 0 4px;font-size:14px;font-weight:600}p{margin:0 0 10px;color:#555}'+
    'table{border-collapse:collapse;width:100%}th,td{border:1px solid #888;padding:5px 7px;text-align:left;vertical-align:top;word-break:break-word}'+
    'th{background:#e8eef9;font-weight:700}thead{display:table-header-group}tr{page-break-inside:avoid}</style></head><body>'+
    (school?'<h2>'+esc(school)+'</h2><h3>'+esc(title)+'</h3>':'<h2>'+esc(title)+'</h2>')+
    '<p>Printed on '+esc(new Date().toLocaleString('en',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'}))+' &middot; '+data.count+' record'+(data.count==1?'':'s')+'</p>'+
    '<table><thead><tr>'+r[0].map(function(h){return'<th>'+esc(h)+'</th>'}).join('')+'</tr></thead><tbody>'+
    r.slice(1).map(function(row){return'<tr>'+row.map(function(v){return'<td>'+esc(v)+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></body></html>';
  var f=document.createElement('iframe');
  f.setAttribute('aria-hidden','true');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
  document.body.appendChild(f);
  var d=f.contentWindow.document;d.open();d.write(html);d.close();
  var done=false,go=function(){if(done)return;done=true;try{f.contentWindow.focus();f.contentWindow.print()}catch(e){say('Print could not start in this browser')}setTimeout(function(){f.remove()},60000)};
  f.onload=function(){setTimeout(go,150)};setTimeout(go,700);
}

function run(kind,table){
  var data=getData(table);
  if(!data||!data.count){say('No data to export');return}
  var base=fileBase(table);
  try{
    if(kind==='csv')download(base+'.csv',new Blob([toCSV(data.rows)],{type:'text/csv;charset=utf-8'}));
    else if(kind==='xlsx')download(base+'.xlsx',new Blob([toXLSX(data.rows,tableTitle(table))],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
    else if(kind==='print')printRows(table,data);
    if(kind!=='print')say(data.count+' row'+(data.count==1?'':'s')+' exported');
  }catch(e){say('Export failed: '+(e&&e.message||e))}
}

var css='.xpb{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;align-items:center;margin:0 0 8px}'+
  '.xpb .xpl{font-size:12px;opacity:.65;margin-right:2px}.xpb .bt{margin:0}@media print{.xpb{display:none!important}}';
var st=document.createElement('style');st.textContent=css;st.textContent+='#chv{position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,.6);display:flex;align-items:flex-end;justify-content:center}.cvw{background:#fff;width:100%;max-width:640px;max-height:96vh;display:flex;flex-direction:column;border-radius:22px 22px 0 0;overflow:hidden}.cvh{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid #e2e8f0}.cvh>div{flex:1}.cvh b{display:block;font-size:17px;color:#0f1f4d}.cvh small{color:#64748b}.cvp{border:0;border-radius:12px;background:linear-gradient(135deg,#3b82f6,#1d4ed8);color:#fff;font:700 14px Inter,system-ui,sans-serif;padding:11px 16px;cursor:pointer}.cvx{border:0;background:#eef2f7;border-radius:12px;width:42px;height:42px;font-size:24px;line-height:1;cursor:pointer;color:#334155}.cvb{overflow:auto;padding:10px;background:#eef2f7;display:flex;justify-content:center}.cvs{flex:none;box-shadow:0 6px 22px rgba(0,0,0,.18);background:#fff}.cvs iframe{border:0;background:#fff;transform-origin:top left;display:block}';document.head.appendChild(st);

function skip(t){
  if(t.classList.contains('tt'))return true;               // timetable grids have their own print
  var card=t.closest('.card');
  if(card&&card.querySelector('[data-a="savea"]'))return true; // attendance marking form
  if(t.closest('[data-noxp]'))return true;
  return false;
}
function scan(){
  document.querySelectorAll('table').forEach(function(t){
    if(skip(t))return;
    var w=t.closest('.tw')||t;
    if(!w.parentNode)return;
    var p=w.previousElementSibling;
    if(p&&p.classList&&p.classList.contains('xpb'))return;
    var bar=document.createElement('div');bar.className='xpb';
    bar.innerHTML='<span class="xpl">Export</span>'+
      '<button type="button" class="bt o sm" data-xp="csv" title="Download as CSV">CSV</button>'+
      '<button type="button" class="bt o sm" data-xp="xlsx" title="Download as Excel">Excel</button>'+
      '<button type="button" class="bt o sm" data-xp="print" title="Print this table">Print</button>';
    w.parentNode.insertBefore(bar,w);
  });
}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-xp]');
  if(!b||!b.parentNode.classList.contains('xpb'))return;
  e.preventDefault();e.stopPropagation();
  var w=b.parentNode.nextElementSibling;if(!w)return;
  var t=w.tagName==='TABLE'?w:w.querySelector('table');
  if(t)run(b.dataset.xp,t);
},true);
var q=0;
new MutationObserver(function(){if(!q)q=requestAnimationFrame(function(){q=0;try{scan()}catch(e){}})}).observe(document.documentElement,{childList:true,subtree:true});
try{scan()}catch(e){}
})(typeof window!=='undefined'?window:this);
;
/* ESMOS: who marked the student attendance (saved in S.attm, goes to Supabase with the school data) */
function ATXBY(id){try{const u=SES()||{},ad=(u.role||'admin')=='admin';let n='Admin',r='Admin';if(!ad){const t=(S.staff||[]).find(x=>x.id==u.id);n=(t&&t.name)||u.name||'Teacher';r=(t&&t.role)||'Teacher'}S.attm=S.attm||{};S.attm[A.d]=S.attm[A.d]||{};S.attm[A.d][id]={n:n,r:r,t:new Date().toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit'})}}catch(e){}}
function ATXWHO(id){return((S.attm||{})[A.d]||{})[id]||null}
function ATXCHIP(id,short){const w=ATXWHO(id);if(!w)return'';return'<span class="at-by'+(w.r=='Admin'?' ad':'')+'" title="'+esc(w.n+' at '+w.t)+'"><i>'+esc(String(w.n).trim().charAt(0).toUpperCase()||'?')+'</i>'+esc(w.n)+(short?'':' &middot; '+esc(w.t))+'</span>'}
function ATXTAKEN(L){const day=(S.att||{})[A.d]||{},g={};let un=0;L.forEach(s=>{if(!day[s.id])return;const w=ATXWHO(s.id);if(!w){un++;return}const k=w.n+'|'+w.r;(g[k]=g[k]||{n:w.n,r:w.r,c:0,t:w.t}).c++;g[k].t=w.t});const a=Object.keys(g).map(k=>g[k]);if(!a.length&&!un)return'<div class="at-tk none"><b>Not taken yet</b><small>Nobody has marked attendance for this class on this date.</small></div>';return'<div class="at-tk"><div class="at-tkh">Attendance taken by</div>'+a.map(x=>'<div class="at-tkc"><span class="at-tka'+(x.r=='Admin'?' ad':'')+'">'+esc(String(x.n).trim().charAt(0).toUpperCase()||'?')+'</span><div><b>'+esc(x.n)+'</b><small>'+esc(x.r)+' &middot; '+x.c+' student'+(x.c==1?'':'s')+' &middot; '+esc(x.t)+'</small></div></div>').join('')+(un?'<div class="at-tkc"><span class="at-tka old">?</span><div><b>Earlier records</b><small>'+un+' student'+(un==1?'':'s')+' &middot; taker not recorded</small></div></div>':'')+'</div>'}
function ATXCLSBY(c){const day=(S.att||{})[A.d]||{},nm={};(S.students||[]).filter(s=>s.cls==c&&s.status=='Active'&&day[s.id]).forEach(s=>{const w=ATXWHO(s.id);if(w)nm[w.n]=w.r});const k=Object.keys(nm);return k.length?k.map(n=>'<span class="at-by'+(nm[n]=='Admin'?' ad':'')+'"><i>'+esc(String(n).trim().charAt(0).toUpperCase()||'?')+'</i>'+esc(n)+'</span>').join(' '):'<span class="mu">-</span>'}
/* ESMOS: Employee attendance (self check-in with automatic date/time, admin review, edit and filters) */
(function(){
if(window.__ESMOS_EATT)return;window.__ESMOS_EATT=1;
var LB={P:'Present',A:'Absent',L:'Leave',T:'Late'},TC={P:'g',A:'r',L:'a',T:'b'},
MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
var pad=function(n){return String(n).padStart(2,'0')};
var tag=function(v){return v?'<span class="tg '+(TC[v]||'b')+'" style="display:inline-block;margin:0">'+(LB[v]||esc(v))+'</span>':'<span class="mu">-</span>'};
var wk=function(d){try{return new Date(d+'T00:00:00').toLocaleDateString('en',{weekday:'short'})}catch(e){return''}};
function ld(){var d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function lt(){return new Date().toLocaleTimeString('en',{hour:'2-digit',minute:'2-digit'})}
function isDemo(){try{return !DT||!!(TNT()||{}).demo}catch(e){return false}}
function EA(){
  if(!S.eatt){
    S.eatt={};S.emeta=S.emeta||{};
    if(isDemo()&&S.staff&&S.staff.length&&S.att&&Object.keys(S.att).length){
      for(var k=0;k<5;k++){
        var d=new Date(Date.now()-k*864e5);d=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
        S.eatt[d]={};S.emeta[d]={};
        S.staff.forEach(function(s,i){
          var x=(i*3+k)%9,v=x==0?'A':x==4?'L':(i+k)%5==0?'T':'P';S.eatt[d][s.id]=v;
          if(v=='P'||v=='T')S.emeta[d][s.id]={t:pad(7+(v=='T'?1:0))+':'+pad(5+((i*7+k*11)%45))+' AM',by:'self'};
        });
      }
    }
  }
  S.emeta=S.emeta||{};
  return S.eatt;
}
function EM(){EA();return S.emeta}
function meta(d,id){return(EM()[d]||{})[id]||{}}
function setMark(d,id,v,by){
  var E=EA(),M=EM();E[d]=E[d]||{};M[d]=M[d]||{};
  if(v){E[d][id]=v;M[d][id]={by:by||'admin'}}else{delete E[d][id];delete M[d][id]}
}
function staffList(){return(S.staff||[]).filter(function(s){return s.status=='Active'})}
function staffBy(id){return(S.staff||[]).find(function(x){return x.id==id})}
function years(){
  var y={};y[String(new Date().getFullYear())]=1;y[String(new Date().getFullYear()-1)]=1;
  Object.keys(EA()).forEach(function(d){y[d.slice(0,4)]=1});
  return Object.keys(y).sort().reverse();
}
function prefix(y,m){return y+(m?'-'+m:'')}
function cnt(id,pre){
  var E=EA(),r={P:0,A:0,L:0,T:0,t:0,pc:0};
  Object.keys(E).forEach(function(d){
    if(pre&&d.indexOf(pre)!=0)return;
    var v=E[d][id];if(v&&r[v]!==undefined&&!meta(d,id).pend){r[v]++;r.t++}
  });
  r.pc=r.t?Math.round((r.P+r.T)/r.t*100):0;
  return r;
}
function opts(list,sel){return list.map(function(x){return'<option value="'+esc(x[0])+'"'+(String(x[0])==String(sel)?' selected':'')+'>'+esc(x[1])+'</option>'}).join('')}
function yOpts(sel){return opts(years().map(function(y){return[y,y]}),sel)}
function mOpts(sel,all){return opts((all?[['','All months']]:[]).concat(MN.map(function(n,i){return[pad(i+1),n]})),sel)}
function src(m){if(m&&m.pend)return'<span class="tg a" style="display:inline-block;margin:0">Waiting approval</span>';return m.by=='self'?'<span class="tg g" style="display:inline-block;margin:0">Self</span>':m.by=='admin'?'<span class="tg a" style="display:inline-block;margin:0">Admin</span>':'<span class="mu">-</span>'}
function periodLabel(y,m){return m?MN[+m-1]+' '+y:'Year '+y}

function pendList(){var E=EA(),o=[];Object.keys(E).sort().reverse().forEach(function(dt){Object.keys(E[dt]||{}).forEach(function(id){var m=meta(dt,id);if(m.pend){var s=staffBy(id);if(s)o.push({d:dt,s:s,v:E[dt][id],m:m})}})});return o}
function empPanel(d,L){
  var P=pendList(),day=EA()[d]||{},miss=L.filter(function(s){return !day[s.id]&&!(((S.satt||{})[d])||{})[s.id]});
  var h='<div class="card" style="margin-bottom:18px"><h3>Waiting for your approval <span class="mu" style="font-weight:400">('+P.length+')</span></h3>';
  if(!P.length)h+='<p class="mu" style="margin:6px 0 0">Nothing is waiting. When a teacher marks attendance it shows here and counts only after you approve it.</p>';
  else h+='<div>'+P.slice(0,60).map(function(r){return'<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:11px 0;border-top:1px solid #e3ebfa"><div style="flex:1;min-width:150px"><b>'+esc(r.s.name)+'</b><div class="mu" style="font-size:13px;margin-top:2px">'+r.d+' '+wk(r.d)+(r.m.t?' &middot; '+esc(r.m.t):'')+'</div></div>'+tag(r.v)+'<span style="white-space:nowrap"><button class="bt sm" data-a="eapp" data-k="'+r.s.id+'" data-id="'+r.d+'">Approve</button> <button class="bt gh sm" data-a="erej" data-k="'+r.s.id+'" data-id="'+r.d+'">Reject</button></span></div>'}).join('')+'</div><div class="tb" style="margin-top:10px"><button class="bt" data-a="eappall">Approve all ('+P.length+')</button></div>';
  h+='</div><div class="card" style="margin-bottom:18px"><h3>Not checked in on '+d+' <span class="mu" style="font-weight:400">('+miss.length+' of '+L.length+')</span></h3>'+(miss.length?'<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">'+miss.map(function(s){return'<span class="tg r" style="display:inline-block;margin:0">'+esc(s.name)+'</span>'}).join('')+'</div>':'<p class="mu" style="margin:6px 0 0">Everyone has checked in.</p>')+'</div>';
  return h}
window.__empPanel=function(d){return empPanel(d,staffList())};window.__empPend=function(){var n=pendList().length;return n?' ('+n+' waiting)':''};
/* ---------- Admin: Attendance page gets Students / Employees tabs ---------- */
function adminEmp(){
  var d=A.d,day=EA()[d]||{},L=staffList(),
  y=FL.efy||String(new Date().getFullYear()),m=FL.efm===undefined?pad(new Date().getMonth()+1):FL.efm,e=FL.efe||'',fd=FL.efd||'',
  pre=prefix(y,m),
  n=function(x){return L.filter(function(s){return day[s.id]==x&&!meta(d,s.id).pend}).length},
  mk=function(s,x,l){return'<button class="ap '+(day[s.id]==x?'on '+x:'')+'" data-a="emk" data-k="'+s.id+'" data-id="'+x+'">'+l+'</button>'};
  var recs=[];
  Object.keys(EA()).forEach(function(dt){
    if(fd?dt!=fd:dt.indexOf(pre)!=0)return;
    Object.keys(S.eatt[dt]).forEach(function(id){
      var s=staffBy(id);if(!s||(e&&String(s.id)!=String(e)))return;
      recs.push({d:dt,s:s,v:S.eatt[dt][id],m:meta(dt,id)});
    });
  });
  recs.sort(function(a,b){return b.d.localeCompare(a.d)||String(a.s.name).localeCompare(b.s.name)});
  var shown=recs.slice(0,200),editMo=fd?fd.slice(0,7):(m?pre:(y+'-'+(d.slice(0,4)==y?d.slice(5,7):'01'))),
  sumList=e?L.filter(function(s){return String(s.id)==String(e)}):L,
  label=fd?'Date '+fd:periodLabel(y,m);
  return empPanel(d,L)+'<div class="g4">'+stat('chk','Present',n('P'),'Staff present on '+d,'c-g')+stat('del','Absent',n('A'),'Marked absent','c-r')+stat('tim','Late',n('T'),'Marked late','c-b')+stat('rep','On leave',n('L'),'Approved leave','c-b')+'</div>'+
  '<div class="card" style="margin-bottom:18px"><div class="tb"><label style="margin:0">Date<input type="date" value="'+d+'" data-c="ad"></label>'+
  '<button class="bt gh" data-a="eallp" style="margin-left:auto">Mark remaining present</button><button class="bt" data-a="esavea" style="margin-left:0">'+ic('send')+'Save employee attendance</button></div>'+
  '<div class="tw"><table><thead><tr><th>Employee ID</th><th>Employee</th><th>Role</th><th>Mark</th><th>Time</th><th>Marked by</th></tr></thead><tbody>'+
  (L.map(function(s){var mt=meta(d,s.id);return'<tr><td>'+esc(s.user||'')+'</td><td>'+esc(s.name)+'</td><td>'+esc(s.role||'')+'</td><td>'+mk(s,'P','Present')+mk(s,'A','Absent')+mk(s,'L','Leave')+mk(s,'T','Late')+'</td><td>'+(mt.t?'<b>'+esc(mt.t)+'</b>':'<span class="mu">-</span>')+'</td><td>'+(day[s.id]?src(mt):'<span class="mu">-</span>')+'</td></tr>'}).join('')||'<tr><td colspan="6" class="em">No active employees. Add staff from Teachers &amp; Staff.</td></tr>')+
  '</tbody></table></div><p class="mu" style="margin-top:10px">Employees mark their own attendance from the Employee portal. The time is recorded automatically and they cannot change it. You can correct any record here: tap a mark to change it, tap it again to clear it.</p></div>'+
  '<div class="card" style="margin-bottom:18px"><h3>Attendance records</h3><div class="tb" style="gap:10px;flex-wrap:wrap">'+
  '<label style="margin:0">Year<select data-c="efy">'+yOpts(y)+'</select></label>'+
  '<label style="margin:0">Month<select data-c="efm">'+mOpts(m,true)+'</select></label>'+
  '<label style="margin:0">Employee<select data-c="efe">'+opts([['','All employees']].concat(L.map(function(s){return[s.id,s.name]})),e)+'</select></label>'+
  '<label style="margin:0">Exact date (optional)<input type="date" value="'+fd+'" data-c="efd"></label></div>'+
  '<h3 style="margin-top:16px">Summary: '+esc(label)+'</h3><div class="tw"><table><thead><tr><th>Employee</th><th>Role</th><th>Present</th><th>Absent</th><th>Leave</th><th>Late</th><th>Attendance</th><th></th></tr></thead><tbody>'+
  (sumList.map(function(s){var c=cnt(s.id,fd||pre);return'<tr><td>'+esc(s.name)+'</td><td>'+esc(s.role||'')+'</td><td>'+c.P+'</td><td>'+c.A+'</td><td>'+c.L+'</td><td>'+c.T+'</td><td><b>'+c.pc+'%</b> <span class="mu">of '+c.t+' days</span></td><td><button class="bt gh sm" data-a="eedit" data-k="'+s.id+'" data-id="'+editMo+'">Edit</button></td></tr>'}).join('')||'<tr><td colspan="8" class="em">No employees yet.</td></tr>')+
  '</tbody></table></div>'+
  '<h3 style="margin-top:16px">Records: '+esc(label)+' <span class="mu" style="font-weight:400">('+recs.length+')</span></h3><div class="tw"><table><thead><tr><th>Date</th><th>Day</th><th>Employee</th><th>Mark</th><th>Time</th><th>Marked by</th><th></th></tr></thead><tbody>'+
  (shown.map(function(r){return'<tr><td>'+r.d+'</td><td>'+wk(r.d)+'</td><td>'+esc(r.s.name)+'</td><td>'+tag(r.v)+'</td><td>'+(r.m.t?'<b>'+esc(r.m.t)+'</b>':'<span class="mu">-</span>')+'</td><td>'+src(r.m)+'</td><td><button class="bt gh sm" data-a="eedit" data-k="'+r.s.id+'" data-id="'+r.d.slice(0,7)+'">Edit</button></td></tr>'}).join('')||'<tr><td colspan="7" class="em">No attendance records for this selection.</td></tr>')+
  '</tbody></table></div>'+(recs.length>shown.length?'<p class="mu" style="margin-top:8px">Showing the latest 200 records. Narrow the filters to see more.</p>':'')+'</div>';
}
var _attP=PG.attendance;
function cwData(c,mo){
  var ds=Object.keys(S.att||{}).filter(function(x){return x.slice(0,7)==mo});
  return S.students.filter(function(s){return s.cls==c&&s.status=='Active'}).map(function(s){
    var r={s:s,P:0,A:0,L:0,T:0};
    ds.forEach(function(d){var m=(S.att[d]||{})[s.id];if(m&&r[m]!==undefined)r[m]++});
    r.t=r.P+r.A+r.L+r.T;r.pc=r.t?Math.round((r.P+r.T)/r.t*100):0;
    r.td=((S.att[A.d]||{})[s.id])||'';return r});
}
function cwTag(v){var m={P:['g','Present'],A:['r','Absent'],L:['b','Leave'],T:['a','Late']}[v];return m?'<span class="tg '+m[0]+'">'+m[1]+'</span>':'<span class="mu">Not marked</span>'}
function cwBar(p){return'<div style="display:flex;align-items:center;gap:8px"><div class="pb" style="flex:1;min-width:70px"><div style="width:'+p+'%"></div></div><b>'+p+'%</b></div>'}
function adminCW(){
  var mo=FL.cwm||mm(),sel=FL.cwc||'',
  sum=CL.map(function(c){var R=cwData(c,mo),t={n:R.length,P:0,A:0,L:0,T:0,td:{P:0,A:0}};
    R.forEach(function(r){t.P+=r.P;t.A+=r.A;t.L+=r.L;t.T+=r.T;if(r.td=='P'||r.td=='T')t.td.P++;if(r.td=='A')t.td.A++});
    t.all=t.P+t.A+t.L+t.T;t.pc=t.all?Math.round((t.P+t.T)/t.all*100):0;return{c:c,t:t,by:ATXCLSBY(c)}}),
  rows=sum.map(function(x){var t=x.t;return'<tr style="cursor:pointer" data-a="cwpick" data-k="'+x.c+'"><td><b>'+x.c+'</b></td><td>'+t.n+'</td><td>'+t.td.P+'</td><td>'+t.td.A+'</td><td'+(/class="at-by/.test(x.by)?'':' class="cw-nb"')+'>'+x.by+'</td><td>'+t.P+'</td><td>'+t.A+'</td><td>'+t.L+'</td><td>'+t.T+'</td><td style="min-width:150px">'+(t.all?cwBar(t.pc):'<span class="mu">No data</span>')+'</td><td class="ac"><button class="bt sm blue" data-a="cwpick" data-k="'+x.c+'">View students</button></td></tr>'}).join(''),
  top='<div class="card cwa" style="margin-bottom:18px"><div class="cwa-h"><h3>Class-wise attendance</h3><div class="cwa-f"><label>Month<input type="month" value="'+mo+'" data-c="cwm"></label><label>Class<select data-c="cwc"><option value="">All classes</option>'+CL.map(function(c){return'<option'+(c==sel?' selected':'')+'>'+c+'</option>'}).join('')+'</select></label></div></div>'+
  '<div class="tw"><table><thead><tr><th>Class</th><th>Students</th><th>Present today</th><th>Absent today</th><th>Taken by</th><th>Present (month)</th><th>Absent</th><th>Leave</th><th>Late</th><th>Attendance %</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div><p class="mu" style="margin-top:8px">Tap a class to see every student. Month figures are for '+mo+'. "Today" means '+A.d+'.</p></div>';
  if(!sel)return top;
  var R=cwData(sel,mo).sort(function(a,b){return a.pc-b.pc||String(a.s.name).localeCompare(b.s.name)}),
  low=R.filter(function(r){return r.t&&r.pc<75}).length;
  return top+'<div class="card cwa cwa-s"><div class="tb"><h3>'+esc(sel)+' - students ('+mo+')</h3><button type="button" class="bt sm gh" data-a="cwpick" data-k="" style="margin-left:auto">&larr; All classes</button><span class="mu" style="margin-left:8px">'+low+' below 75%</span></div><div class="tw"><table><thead><tr><th>Adm No</th><th>Student</th><th>Today</th><th>Marked by</th><th>Present</th><th>Absent</th><th>Leave</th><th>Late</th><th>Attendance %</th></tr></thead><tbody>'+
  (R.map(function(r){return'<tr><td>'+esc(r.s.adm)+'</td><td>'+esc(r.s.name)+'</td><td>'+cwTag(r.td)+'</td><td'+(ATXCHIP(r.s.id)?'':' class="cw-nb"')+'>'+(ATXCHIP(r.s.id)||'<span class="mu">-</span>')+'</td><td>'+r.P+'</td><td>'+r.A+'</td><td>'+r.L+'</td><td>'+r.T+'</td><td style="min-width:150px">'+(r.t?cwBar(r.pc):'<span class="mu">No data</span>')+'</td></tr>'}).join('')||'<tr><td colspan="9" class="em">No active students in this class.</td></tr>')+'</tbody></table></div></div>';
}
PG.attendance=function(){
  var u=SES();
  if(u.role!='admin')return _attP();
  FL.atab=FL.atab||'stu';
  var tb=function(k,l){return'<button class="bt'+(FL.atab==k?'':' gh')+'" data-a="atab" data-k="'+k+'">'+l+'</button>'},
  tabs='<div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap">'+tb('stu','Students')+tb('cw','Class-wise')+tb('emp','Employees'+(pendList().length?' ('+pendList().length+' waiting)':''))+'</div>';
  return tabs+(FL.atab=='emp'?adminEmp():FL.atab=='cw'?adminCW():_attP());
};
window.adminCW=adminCW;
function cwGo(){setTimeout(function(){try{var e=document.querySelector('.cwa-s')||document.querySelector('.cwa');if(e){e.style.scrollMarginTop='84px';e.scrollIntoView({behavior:'smooth',block:'start'})}}catch(x){}},60)}
H.cwpick=function(k){FL.cwc=k;draw();cwGo()};
CH.cwm=function(v){FL.cwm=v||mm();draw()};
CH.cwc=function(v){FL.cwc=v;draw();cwGo()};
H.atab=function(k){FL.atab=k;draw()};
H.emk=function(k,id){
  var cur=(EA()[A.d]||{})[k];
  setMark(A.d,k,cur==id?'':id,'admin');
  save();draw();
};
function mirror(d,id){var v=(EA()[d]||{})[id];if(v){S.satt=S.satt||{};S.satt[d]=S.satt[d]||{};S.satt[d][id]=v}}
H.eapp=function(k,id){var m=(EM()[id]||{})[k];if(m){delete m.pend;m.ok=1;m.at=lt();mirror(id,k)}lg('Attendance approved: '+((staffBy(k)||{}).name||k)+' '+id);save();draw();toast('Attendance approved')};
H.eappall=function(){var n=0;pendList().forEach(function(r){var m=(EM()[r.d]||{})[r.s.id];if(m){delete m.pend;m.ok=1;m.at=lt();mirror(r.d,r.s.id);n++}});lg('Attendance approved for '+n+' record(s)');save();draw();toast(n+' approved')};
H.erej=function(k,id){if(!confirm('Reject this attendance? The teacher can mark it again.'))return;setMark(id,k,'','admin');save();draw();toast('Rejected. The teacher can mark again.')};
H.eallp=function(){
  var E=EA();E[A.d]=E[A.d]||{};
  staffList().forEach(function(s){if(!E[A.d][s.id])setMark(A.d,s.id,'P','admin')});
  save();draw();
};
H.esavea=function(){
  lg('Employee attendance saved: '+A.d);save();toast('Employee attendance saved');draw();
};
CH.efy=function(v){FL.efy=v;draw()};
CH.efm=function(v){FL.efm=v;draw()};
CH.efe=function(v){FL.efe=v;draw()};
CH.efd=function(v){FL.efd=v;draw()};

/* Edit any day of a month for one employee */
H.eedit=function(k,mo){
  var s=staffBy(k);if(!s)return;
  mo=/^\d{4}-\d{2}$/.test(mo||'')?mo:A.d.slice(0,7);
  var Y=+mo.slice(0,4),M=+mo.slice(5,7),nd=new Date(Y,M,0).getDate(),E=EA(),rows='';
  for(var i=1;i<=nd;i++){
    var ds=mo+'-'+pad(i),v=(E[ds]||{})[s.id]||'',mt=meta(ds,s.id);
    rows+='<div class="cb" style="gap:8px;flex-wrap:wrap"><span style="min-width:104px"><b>'+ds+'</b> <span class="mu">'+wk(ds)+'</span></span><select name="d'+ds+'" style="flex:1;min-width:120px"><option value="">Not marked</option>'+
    ['P','A','L','T'].map(function(x){return'<option value="'+x+'"'+(v==x?' selected':'')+'>'+LB[x]+'</option>'}).join('')+'</select><span class="mu" style="min-width:68px;text-align:right">'+(mt.t?esc(mt.t):'')+'</span></div>';
  }
  var m=$('#md');m.hidden=false;
  m.innerHTML='<form class="mb"><h3>Edit attendance: '+esc(s.name)+'</h3><p class="mu">'+esc(s.role||'')+' &middot; change any day, then save. Changed days lose the self-marked time and show as Admin.</p>'+
  '<label>Month<input type="month" name="mo" value="'+mo+'"></label>'+
  '<div style="max-height:50vh;overflow:auto;margin:8px 0">'+rows+'</div>'+
  '<div class="ra"><button type="button" class="bt gh" data-a="close">Cancel</button><button class="bt">Save changes</button></div></form>';
  var f=m.querySelector('form');
  f.querySelector('[name=mo]').onchange=function(e){if(e.target.value)H.eedit(k,e.target.value)};
  f.onsubmit=function(e){
    e.preventDefault();
    var fd=new FormData(f),E2=EA(),ch=0;
    for(var i=1;i<=nd;i++){
      var ds=mo+'-'+pad(i),v=fd.get('d'+ds)||'',old=(E2[ds]||{})[s.id]||'';
      if(v==old)continue;ch++;setMark(ds,s.id,v,'admin');
    }
    m.hidden=true;
    if(ch){lg('Employee attendance edited: '+s.name);save()}
    toast(ch?'Attendance updated ('+ch+' day'+(ch>1?'s':'')+')':'No changes');draw();
  };
};

/* ---------- Employee portal: mark own attendance (date and time are automatic) ---------- */
function mine(){var u=SES();return(S.staff||[]).find(function(x){return x.id==u.id})||null}
H.eself=function(){
  var s=mine();if(!s)return;
  var d=ld(),E=EA();
  if(E[d]&&E[d][s.id]){toast('Today\'s attendance is already marked');draw();return}
  var t=lt();setMark(d,s.id,'P','self');EM()[d][s.id].t=t;EM()[d][s.id].pend=1;
  lg('Attendance marked by '+s.name+' at '+t);save();toast('Attendance sent at '+t+'. Waiting for admin approval.');draw();
};
function myCard(s,pre,label){
  var all=cnt(s.id,pre);
  return'<div class="card"><h3>Attendance</h3><div class="pb"><div style="width:'+all.pc+'%"></div></div><b>'+all.pc+'%</b> over '+all.t+' days'+
  '<p class="mu" style="margin-top:8px">'+esc(label)+': '+all.P+' present, '+all.A+' absent, '+all.L+' leave, '+all.T+' late</p></div>';
}
CH.efmy=function(v){FL.emy=v;draw()};
CH.efmm=function(v){FL.emm=v;draw()};
PG.myatt=function(){
  var s=mine();if(!s)return'<div class="card em">Account not found.</div>';
  var E=EA(),td=ld(),now=E[td]&&E[td][s.id],mt=meta(td,s.id),
  y=FL.emy||td.slice(0,4),m=FL.emm===undefined?td.slice(5,7):FL.emm,pre=prefix(y,m),c=cnt(s.id,pre),
  recs=Object.keys(E).filter(function(d){return d.indexOf(pre)==0&&E[d][s.id]}).sort().reverse().slice(0,200),
  dl=new Date().toLocaleDateString('en',{weekday:'long',day:'numeric',month:'long',year:'numeric'}),
  tdh=now?'<p style="margin:8px 0">Today: '+tag(now)+(mt.t?' at <b>'+esc(mt.t)+'</b>':'')+'</p><p class="mu">'+(mt.pend?'Waiting for admin approval. It counts after the admin approves it.':'Approved.')+'</p>':
  '<p class="mu" style="margin:6px 0 12px">The date and time are set automatically when you press the button. You cannot change them. Your record goes to the admin.</p><button class="bt" data-a="eself">'+ic('chk')+'Mark my attendance now</button>';
  return'<div class="hero"><div><h2>My attendance</h2><p>'+esc(s.name)+' - '+esc(s.role||'')+'</p></div></div>'+
  '<div class="card" style="margin-bottom:14px"><h3>Mark today\'s attendance</h3><p style="margin-top:4px"><b>'+esc(dl)+'</b> &middot; <b id="eclk">'+lt()+'</b></p>'+tdh+'</div>'+
  '<div class="g4">'+stat('chk','Present',c.P,periodLabel(y,m),'c-g')+stat('del','Absent',c.A,periodLabel(y,m),'c-r')+stat('tim','Late',c.T,periodLabel(y,m),'c-b')+stat('rep','On leave',c.L,periodLabel(y,m),'c-b')+'</div>'+
  '<div class="two">'+myCard(s,pre,periodLabel(y,m))+'<div class="card"><h3>My records</h3><div class="tb" style="gap:10px;flex-wrap:wrap;margin-bottom:8px"><label style="margin:0">Year<select data-c="efmy">'+yOpts(y)+'</select></label><label style="margin:0">Month<select data-c="efmm">'+mOpts(m,true)+'</select></label></div>'+
  (recs.map(function(d){var q=meta(d,s.id);return'<div class="cb"><span>'+d+' <span class="mu">'+wk(d)+'</span>'+(q.t?' <span class="mu">&middot; '+esc(q.t)+'</span>':'')+'</span><span style="margin-left:auto">'+tag(E[d][s.id])+'</span></div>'}).join('')||'<p class="em">No attendance records for this selection.</p>')+
  '</div></div>';
};
setInterval(function(){var c=document.getElementById('eclk');if(c)c.textContent=lt()},15000);
var _me=PG.me;
PG.me=function(){
  var h=_me(),s=mine();
  if(!s||typeof h!='string')return h;
  var td=ld(),now=(EA()[td]||{})[s.id];
  return h+'<div style="margin-top:12px">'+myCard(s,td.slice(0,7),'This month')+(now?'':'<div style="margin-top:12px"><a class="bt" href="#myatt">Mark my attendance</a></div>')+'</div>';
};
var _E=EXE;
EXE=function(r){
  var a=_E(r);
  if(!a.some(function(x){return x[0]=='myatt'}))a.splice(1,0,['myatt','att','My Attendance','Mark and view your attendance']);
  return a;
};
try{if(SES()&&SES().role)draw()}catch(e){}
})();

/* ===== Report card v2: session, editable marks, auto Pass/Fail, remarks, 5-star rating, printable final card ===== */
function rcX(sid,test){S.rcx=S.rcx||{};return S.rcx[sid+'|'+test]||{}}
function rcSess(o){return(o&&o.session)||(S.set&&S.set.session)||''}
function rcPassPc(o){return o&&+o.pass>0?+o.pass:50}
function rcResult(r,o){if(!r.rows.length)return'';const p=rcPassPc(o);return r.pc>=p&&r.rows.every(e=>e.total>0&&e.marks/e.total*100>=p)?'Pass':'Fail'}
function rcPerf(pc){return pc>=90?'Outstanding':pc>=80?'Excellent':pc>=70?'Very good':pc>=60?'Good':pc>=50?'Satisfactory':'Needs improvement'}
function rcComm(s,test,o){return(o.comments!=null&&o.comments!=='')?o.comments:((S.rcrem||{})[s.id+'|'+test]||'')}
function rcStarHtml(n){let h='';for(let i=1;i<=5;i++)h+='<span class="st'+(i<=n?' on':'')+'">&#9733;</span>';return'<span class="rc-stars" aria-label="'+n+' of 5 stars">'+h+'</span>'}
function rcOk(sb,cls,test){const st=rcAp(cls,test),lock=(st.st=='Pending'||st.st=='Approved')&&!rcIsAdm(),mine=rcMine(cls);return!lock&&(!mine||mine.indexOf(sb.toLowerCase())>-1||rcOwn(sb))}
function rcDefTot(cls,test,sb){const k=rcKids(cls),e=S.exams.find(x=>String(x.subject||'').trim().toLowerCase()==sb.toLowerCase()&&x.test==test&&k.some(q=>q.id==x.sid));return e?e.total:100}

rcCard=function(s,test){
const r=rcBuild(s,test),a=attOf(s),o=rcX(s.id,test),res=rcResult(r,o),perf=o.perf||(r.rows.length?rcPerf(r.pc):''),cm=rcComm(s,test,o);
const rows=r.rows.map(e=>{const p=e.total?Math.round(e.marks/e.total*100):0;return'<div class="rcg-r"><span class="rcg-s">'+esc(e.subject)+'</span><span>'+e.total+'</span><b>'+e.marks+'</b><span>'+p+'%</span><span>'+badge(gr(p))+'</span></div>'}).join('');
return`<div class="card rcd" style="margin-bottom:12px"><div class="rcd-h"><div><h3>${esc(s.name)}</h3><p class="mu">Report Card &middot; ${esc(test)}</p></div>${res?`<span class="rcd-res ${res=='Pass'?'p':'f'}">${res}</span>`:''}</div>
<div class="rcd-i"><div><span>Roll no</span><b>${esc(s.roll||'-')}</b></div><div><span>Class / Grade</span><b>${esc(s.cls)}</b></div><div><span>Session</span><b>${esc(rcSess(o)||'-')}</b></div><div><span>Adm no</span><b>${esc(s.adm||'-')}</b></div></div>
${r.rows.length?`<div class="rcg"><div class="rcg-r rcg-h"><span class="rcg-s">Subject</span><span>Total</span><span>Got</span><span>%</span><span>Grade</span></div>${rows}</div><div class="rcd-sum"><div><span>Total marks</span><b>${r.t}</b></div><div><span>Obtained</span><b>${r.g}</b></div><div><span>Percentage</span><b>${r.pc}%</b></div><div><span>Grade</span><b>${esc(r.gd)}</b></div></div>`:'<p class="em">No marks entered yet.</p>'}
<div class="rcd-pf"><div><span>Overall performance</span><b>${esc(perf||'-')}</b></div><div><span>Rating</span>${rcStarHtml(+o.stars||0)}</div></div>
<p class="mu" style="margin:10px 0 0">Attendance: <b>${a.pc}%</b> over ${a.t} days</p>${o.remarks?`<div class="rcd-n"><span>Performance remarks</span><p>${esc(o.remarks)}</p></div>`:''}${cm?`<div class="rcd-n"><span>Teacher's comments</span><p>${esc(cm)}</p></div>`:''}</div>`};

rcView=function(sid){
const s=S.students.find(x=>x.id==sid),c=rcCfg(),m=$('#md');if(!s)return;
const o=rcX(s.id,c.test),cls=rcLbl(s),stv=+o.stars||0;
const rows=rcSubs().map(sb=>{const e=rcFind(s.id,sb,c.test),dis=rcOk(sb,cls,c.test)?'':' disabled';return`<div class="rce-r"><b class="rce-s">${esc(sb)}</b><label><span>Total</span><input class="rce-t" type="number" min="1" step="1" data-sub="${esc(sb)}" value="${e?e.total:rcDefTot(cls,c.test,sb)}"${dis}></label><label><span>Obtained</span><input class="rce-o" type="number" min="0" step="0.5" data-sub="${esc(sb)}" value="${e?e.marks:''}"${dis}></label><span class="rce-p">-</span></div>`}).join('');
m.hidden=false;
m.innerHTML=`<div class="mb rce"><div class="rce-hd"><h3>Report Card</h3><p class="mu">${esc(c.test)}</p></div>
<div class="rcd-i"><div><span>Student</span><b>${esc(s.name)}</b></div><div><span>Roll no</span><b>${esc(s.roll||'-')}</b></div><div><span>Class / Grade</span><b>${esc(s.cls)}</b></div><label class="rce-f"><span>Academic session</span><input id="rce-ses" value="${esc(rcSess(o))}" placeholder="2026-2027"></label></div>
<h4 class="rce-h4">Subject-wise marks</h4><div class="rce-rows">${rows||'<p class="em">No subjects added yet.</p>'}</div>
<div class="rcd-sum" id="rce-sum"></div><div class="rce-res" id="rce-res"></div>
<label class="rce-f"><span>Pass mark % (each subject and overall)</span><input id="rce-pass" type="number" min="1" max="100" value="${rcPassPc(o)}"></label>
<h4 class="rce-h4">Performance and remarks</h4>
<label class="rce-f"><span>Student performance remarks</span><textarea id="rce-rem" rows="2">${esc(o.remarks||'')}</textarea></label>
<label class="rce-f"><span>Teacher's comments</span><textarea id="rce-com" rows="2">${esc(rcComm(s,c.test,o))}</textarea></label>
<label class="rce-f"><span>Overall academic performance</span><select id="rce-perf"><option value="">Auto (from percentage)</option>${['Outstanding','Excellent','Very good','Good','Satisfactory','Needs improvement'].map(x=>`<option${o.perf==x?' selected':''}>${x}</option>`).join('')}</select></label>
<div class="rce-f"><span>Rating (tap a star, tap again to clear)</span><div class="rce-st" id="rce-st" data-v="${stv}">${[1,2,3,4,5].map(i=>`<button type="button" class="rce-s1${i<=stv?' on':''}" data-rc="star" data-n="${i}" aria-label="${i} star">&#9733;</button>`).join('')}</div></div>
<div class="ra"><button type="button" class="bt gh" data-a="close">Close</button><button type="button" class="bt gh" data-rc="print" data-sid="${s.id}">Print</button><button type="button" class="bt" data-rc="rcsave" data-sid="${s.id}">Save report card</button></div></div>`;
rcLive()};

function rcLive(){
const root=document.querySelector('.rce');if(!root)return;
let g=0,t=0,n=0,all=true;const pp=rcPassPc({pass:+(root.querySelector('#rce-pass')||{}).value});
root.querySelectorAll('.rce-r').forEach(r=>{const ti=r.querySelector('.rce-t'),oi=r.querySelector('.rce-o'),pe=r.querySelector('.rce-p'),tv=+ti.value,ov=oi.value.trim();
if(ov===''||!(tv>0)){pe.textContent='-';pe.className='rce-p';return}
const mv=+ov;if(isNaN(mv)||mv<0||mv>tv){pe.textContent='Check';pe.className='rce-p bad';return}
const p=Math.round(mv/tv*100);g+=mv;t+=tv;n++;if(p<pp)all=false;pe.textContent=gr(p);pe.className='rce-p '+(p<pp?'bad':'ok')});
const pc=t?Math.round(g/t*100):0,res=n?(pc>=pp&&all?'Pass':'Fail'):'';
root.querySelector('#rce-sum').innerHTML='<div><span>Total marks</span><b>'+t+'</b></div><div><span>Obtained</span><b>'+g+'</b></div><div><span>Percentage</span><b>'+(n?pc+'%':'-')+'</b></div><div><span>Grade</span><b>'+(n?gr(pc):'-')+'</b></div>';
const re=root.querySelector('#rce-res');re.className='rce-res'+(res=='Pass'?' p':res=='Fail'?' f':'');
re.textContent=res?('Result: '+res+' \u00b7 Overall performance: '+rcPerf(pc)):'Enter marks to see the result'}

function rcSaveCard(sid){
const s=S.students.find(x=>x.id==sid),c=rcCfg(),root=document.querySelector('.rce');if(!s||!root)return;
const cls=rcLbl(s),by=(S.staff.find(x=>x.id==SES().id&&SES().role=='employee')||{}).name||'Admin',on=new Date().toLocaleDateString();
const pass=+root.querySelector('#rce-pass').value;if(!(pass>0&&pass<=100)){toast('Pass mark must be between 1 and 100');return}
const upd=[];
for(const r of root.querySelectorAll('.rce-r')){const ti=r.querySelector('.rce-t'),oi=r.querySelector('.rce-o');if(ti.disabled)continue;const tv=+ti.value,ov=oi.value.trim(),sb=ti.dataset.sub;
if(ov===''){upd.push({sb,del:1});continue}
const mv=+ov;if(!(tv>0)){toast('Set total marks for '+sb);return}
if(isNaN(mv)||mv<0||mv>tv){toast('Obtained marks in '+sb+' must be between 0 and '+tv);return}
upd.push({sb,mv,tv})}
upd.forEach(u=>{const ex=rcFind(s.id,u.sb,c.test);
if(u.del){if(ex)S.exams=S.exams.filter(x=>x!==ex);return}
if(ex){if(ex.marks!=u.mv||ex.total!=u.tv){ex.marks=u.mv;ex.total=u.tv;ex.by=by;ex.on=on}}
else S.exams.push({id:Math.max(0,...S.exams.map(e=>e.id))+1,sid:s.id,subject:u.sb,test:c.test,marks:u.mv,total:u.tv,by,on})});
const com=root.querySelector('#rce-com').value.trim();
S.rcx=S.rcx||{};S.rcx[s.id+'|'+c.test]={session:root.querySelector('#rce-ses').value.trim(),pass,remarks:root.querySelector('#rce-rem').value.trim(),comments:com,perf:root.querySelector('#rce-perf').value,stars:+root.querySelector('#rce-st').dataset.v||0};
S.rcrem=S.rcrem||{};S.rcrem[s.id+'|'+c.test]=com;
lg('Report card saved: '+s.name+' ('+c.test+')');try{save()}catch(e){}
try{if(CLOUD&&!LOC&&CAN){const ids=new Set(rcKids(cls).map(k=>k.id));CPOST('rcmarks',{cls,test:c.test,rows:S.exams.filter(x=>x.test==c.test&&ids.has(x.sid))}).catch(()=>{})}}catch(e){}
toast('Report card saved');$('#md').hidden=true;draw()}

rcPrint=function(sid){
const s=S.students.find(x=>x.id==sid),c=rcCfg();if(!s)return;
const r=rcBuild(s,c.test),o=rcX(s.id,c.test),res=rcResult(r,o),perf=o.perf||(r.rows.length?rcPerf(r.pc):''),cm=rcComm(s,c.test,o),a=attOf(s),n=+o.stars||0;
const w=window.open('','_blank');if(!w){toast('Allow pop-ups to print');return}
const rows=r.rows.map((e,i)=>{const p=e.total?Math.round(e.marks/e.total*100):0;return'<tr><td>'+(i+1)+'</td><td class="l">'+esc(e.subject)+'</td><td>'+e.total+'</td><td>'+e.marks+'</td><td>'+p+'%</td><td>'+gr(p)+'</td></tr>'}).join('');
const css='@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font:14px/1.45 Arial,sans-serif;color:#111;margin:0}.rp{border:2px solid #14336f;padding:18px 20px;border-radius:6px}h1{margin:0;text-align:center;font-size:22px;color:#14336f}.t{text-align:center;margin:4px 0 14px;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#555}.i{display:grid;grid-template-columns:1fr 1fr;gap:6px 24px;margin-bottom:14px}.i div{border-bottom:1px solid #bbb;padding:3px 0}.i span{color:#666;font-size:12px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #666;padding:6px 8px;text-align:center}th{background:#eef3ff}.l{text-align:left}.s{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:14px 0}.s div{border:1px solid #666;padding:8px;text-align:center}.s span{display:block;font-size:11px;color:#666;text-transform:uppercase}.s b{font-size:17px}.p{color:#137536}.f{color:#be123c}.n{margin-top:10px}.n b{display:block;font-size:12px;color:#666;text-transform:uppercase}.st{font-size:20px;color:#bbb;letter-spacing:2px}.st i{font-style:normal;color:#f59e0b}.sg{display:grid;grid-template-columns:repeat(3,1fr);gap:30px;margin-top:46px;text-align:center;font-size:12px}.sg div{border-top:1px solid #333;padding-top:4px}';
let stars='';for(let i=1;i<=5;i++)stars+=i<=n?'<i>\u2605</i>':'\u2605';
const body='<div class="rp"><h1>'+esc(S.set.name)+'</h1><div class="t">Student Report Card</div><div class="i"><div><span>Student name</span><br><b>'+esc(s.name)+'</b></div><div><span>Roll number</span><br><b>'+esc(s.roll||'-')+'</b></div><div><span>Class / Grade</span><br><b>'+esc(s.cls)+'</b></div><div><span>Academic session</span><br><b>'+esc(rcSess(o)||'-')+'</b></div><div><span>Exam</span><br><b>'+esc(c.test)+'</b></div><div><span>Admission no</span><br><b>'+esc(s.adm||'-')+'</b></div></div>'
+(r.rows.length?'<table><thead><tr><th>#</th><th class="l">Subject</th><th>Total marks</th><th>Obtained</th><th>%</th><th>Grade</th></tr></thead><tbody>'+rows+'</tbody></table><div class="s"><div><span>Total marks</span><b>'+r.t+'</b></div><div><span>Obtained</span><b>'+r.g+'</b></div><div><span>Percentage</span><b>'+r.pc+'%</b></div><div><span>Grade</span><b>'+esc(r.gd)+'</b></div><div><span>Result</span><b class="'+(res=='Pass'?'p':'f')+'">'+res+'</b></div></div>':'<p>No marks entered yet.</p>')
+'<div class="n"><b>Overall academic performance</b>'+esc(perf||'-')+'</div><div class="n"><b>Rating</b><span class="st">'+stars+'</span></div><div class="n"><b>Attendance</b>'+a.pc+'% over '+a.t+' days</div>'
+(o.remarks?'<div class="n"><b>Performance remarks</b>'+esc(o.remarks)+'</div>':'')+(cm?'<div class="n"><b>Teacher\u2019s comments</b>'+esc(cm)+'</div>':'')
+'<div class="sg"><div>Class teacher</div><div>Principal</div><div>Parent / Guardian</div></div></div>';
w.document.write('<!doctype html><meta charset="utf-8"><title>Report card - '+esc(s.name)+'</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style>'+body+'<script>setTimeout(function(){print()},300)<\/script>');w.document.close()};

document.addEventListener('input',e=>{if(e.target.closest&&e.target.closest('.rce'))rcLive()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-rc]');if(!b)return;const a=b.dataset.rc;
if(a=='star'){const w=b.closest('#rce-st'),v=+w.dataset.v==+b.dataset.n?0:+b.dataset.n;w.dataset.v=v;w.querySelectorAll('.rce-s1').forEach((x,i)=>x.classList.toggle('on',i<v))}
else if(a=='rcsave')rcSaveCard(+b.dataset.sid)});
;
/* ===== ESMOS Datesheet & Lesson Scheme: Test / Mid Term / Final Term, editable, print, class-wise send, teacher + parent + student view ===== */
(function(){
if(window.__dsh)return;window.__dsh=1;
const NM=['Test','Mid Term','Final Term'],KD={ds:'Datesheet',sc:'Lesson Scheme'},AUDL={staff:'Teachers',students:'Students',parents:'Parents'},TITLE='Datesheet & Scheme';
let D=null,EID=null,UC=0;
const U=()=>uid()+(UC++),
dD=s=>new Date(s+'T00:00:00'),
dF=s=>s?dD(s).toLocaleDateString('en',{day:'numeric',month:'short',year:'numeric'}):'',
dW=s=>s?dD(s).toLocaleDateString('en',{weekday:'long'}):'',
dS=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),
t12=t=>t?TT12(t):'',
nIdx=n=>{const i=NM.indexOf(n);return i<0?9:i},
cIdx=c=>{const i=CL.indexOf(c);return i<0?99:i},
nm=d=>d.name+' '+KD[d.kind];
function seedDemo(){const b=new Date();b.setDate(b.getDate()+7);const out=[];let d=new Date(b);['Mathematics','English','Science','Urdu','Islamiat','Computer'].forEach(s=>{if(d.getDay()==0)d.setDate(d.getDate()+1);out.push({date:dS(d),subject:s,start:'09:00',end:'11:00',room:'',inv:''});d.setDate(d.getDate()+1)});
S.dsh.push({id:U(),kind:'ds',name:'Mid Term',cls:'Class 5',session:(S.set&&S.set.session)||'',note:'Reach school 15 minutes early. Bring your own pencil box and geometry box.',rows:out});
S.dsh.push({id:U(),kind:'sc',name:'Mid Term',cls:'Class 5',session:(S.set&&S.set.session)||'',note:'Revise all chapters listed below.',rows:[{subject:'Mathematics',topics:'Chapter 1 Numbers, Chapter 2 Fractions, Chapter 3 Decimals',teacher:'Ms. Hina Farooq',from:'',to:''},{subject:'English',topics:'Units 1 to 4, Grammar: tenses and nouns, Letter writing',teacher:'Mrs. Rabia Anwar',from:'',to:''},{subject:'Science',topics:'Plants, Animals, Water cycle',teacher:'Mr. Saad Qureshi',from:'',to:''}]})}
const R=()=>{if(S.dsh===undefined){S.dsh=[];try{if((TNT()||{}).demo)seedDemo()}catch(e){}}return S.dsh},
all=k=>R().filter(d=>d.kind==k).sort((a,b)=>nIdx(a.name)-nIdx(b.name)||a.name.localeCompare(b.name)||cIdx(a.cls)-cIdx(b.cls)),
staffNames=()=>(S.staff||[]).filter(s=>s.status=='Active'&&(s.role=='Teacher'||s.role=='Principal')).map(s=>s.name),
rowsOf=d=>d.kind=='ds'?[...d.rows].sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.start||'').localeCompare(b.start||'')):d.rows,
sum=d=>{if(d.kind=='ds'){const x=d.rows.map(r=>r.date).filter(Boolean).sort();return x.length?d.name+' exams are from '+dF(x[0])+' to '+dF(x[x.length-1])+'.':d.name+' datesheet is ready.'}return d.name+' lesson scheme is ready ('+d.rows.length+' subjects).'};
function tbl(d){const rs=rowsOf(d);
if(d.kind=='ds'){const rm=rs.some(r=>r.room),iv=rs.some(r=>r.inv);
return`<table class="dst"><thead><tr><th>#</th><th>Date</th><th>Day</th><th>Subject</th><th>Time</th>${rm?'<th>Room</th>':''}${iv?'<th>Invigilator</th>':''}</tr></thead><tbody>${rs.map((r,i)=>`<tr><td>${i+1}</td><td>${dF(r.date)}</td><td>${dW(r.date)}</td><td><b>${esc(r.subject)}</b></td><td>${t12(r.start)}${r.end?' - '+t12(r.end):''}</td>${rm?`<td>${esc(r.room||'')}</td>`:''}${iv?`<td>${esc(r.inv||'')}</td>`:''}</tr>`).join('')||'<tr><td colspan="5">No papers added yet.</td></tr>'}</tbody></table>`}
const tc=rs.some(r=>r.teacher),du=rs.some(r=>r.from||r.to);
return`<table class="dst"><thead><tr><th>#</th><th>Subject</th><th>Topics / chapters</th>${tc?'<th>Teacher</th>':''}${du?'<th>Duration</th>':''}</tr></thead><tbody>${rs.map((r,i)=>`<tr><td>${i+1}</td><td><b>${esc(r.subject)}</b></td><td style="white-space:pre-wrap">${esc(r.topics||'')}</td>${tc?`<td>${esc(r.teacher||'')}</td>`:''}${du?`<td>${r.from?dF(r.from):''}${r.to?' - '+dF(r.to):''}</td>`:''}</tr>`).join('')||'<tr><td colspan="3">No subjects added yet.</td></tr>'}</tbody></table>`}
function card(d,mode){const p=d.pub,adm=mode=='admin';
return`<div class="card dscard" style="margin-bottom:18px"><div class="tb" style="flex-wrap:wrap;gap:8px"><h3>${esc(nm(d))} - ${esc(d.cls)}</h3>${adm?(p?(d.dirty?'<span class="tg a">Edited, send again</span>':badge('Sent')):'<span class="tg b">Not sent</span>'):''}<span class="mu" style="margin:0 0 0 auto">${esc(d.session||'')}</span></div>${d.note?`<p class="mu" style="white-space:pre-wrap">${esc(d.note)}</p>`:''}<div class="tw">${tbl(d)}</div>${adm&&p?`<p class="mu" style="margin:8px 0 0">Sent ${esc(p.on)} to ${(p.aud||[]).map(k=>AUDL[k]).join(', ')}.</p>`:''}<div class="tb" style="flex-wrap:wrap;gap:8px;margin-top:12px">${adm?`<button class="bt sm" data-a="dsedit" data-id="${d.id}">Edit</button><button class="bt blue sm" data-a="dssend" data-id="${d.id}">Send</button><button class="bt gh sm" data-a="dsdup" data-id="${d.id}">Copy to other classes</button>`:''}<button class="bt gh sm" data-a="dsprn" data-id="${d.id}">Print</button>${adm?`<button class="bt gh sm" data-a="dsdel" data-id="${d.id}">${FL.dsdel==d.id?'Tap again to delete':'Delete'}</button>`:''}</div></div>`}
function shown(){const k=FL.dsk||'ds',fn=FL.dsn||'All',fc=FL.dsc||'All';return all(k).filter(d=>(fn=='All'||d.name==fn)&&(fc=='All'||d.cls==fc))}
function bar(adm,pool){const k=FL.dsk||'ds',fn=FL.dsn||'All',fc=FL.dsc||'All',names=[...new Set(NM.concat(pool.map(d=>d.name)))],list=shown().filter(d=>adm||pool.includes(d));
return`<div class="card" style="margin-bottom:18px"><div class="tb" style="flex-wrap:wrap;gap:8px"><div class="ch">${['ds','sc'].map(x=>`<button class="cp ${x==k?'on':''}" data-a="dstab" data-k="${x}">${KD[x]}</button>`).join('')}</div></div><div class="tb" style="flex-wrap:wrap;gap:8px;margin-top:10px"><select data-c="dsfn"><option value="All">All exams</option>${names.map(n=>`<option${fn==n?' selected':''}>${esc(n)}</option>`).join('')}</select><select data-c="dsfc"><option value="All">All classes</option>${CL.map(c=>`<option${fc==c?' selected':''}>${c}</option>`).join('')}</select></div>${adm?`<div class="tb" style="flex-wrap:wrap;gap:8px;margin-top:10px"><button class="bt" data-a="dsnew">+ New ${KD[k].toLowerCase()}</button>${list.length?`<button class="bt blue" data-a="dssall">Send all shown (${list.length})</button>`:''}${list.length?'<button class="bt gh" data-a="dsprnall">Print all shown</button>':''}</div><p class="mu" style="margin:10px 0 0">Make it for Test, Mid Term, Final Term or your own name. Edit any time, print it and send it class-wise. Teachers, students and parents see it in their portal.</p>`:`<div class="tb" style="margin-top:10px">${list.length?'<button class="bt gh" data-a="dsprnall">Print all shown</button>':''}</div>`}</div>`}
function admin(){const k=FL.dsk||'ds',list=shown();return bar(1,all(k))+(list.map(d=>card(d,'admin')).join('')||`<div class="card em">No ${KD[k].toLowerCase()} here yet. Tap "+ New ${KD[k].toLowerCase()}" to create one.</div>`)}
function emp(){const u=SES(),s=(S.staff||[]).find(x=>x.id==u.id),me=s?s.name:'',pub=R().filter(d=>d.pub&&(d.pub.aud||[]).includes('staff')),k=FL.dsk||'ds',pool=pub.filter(d=>d.kind==k),list=shown().filter(d=>pool.includes(d));
let duty='';const du=[],sc=[];pub.forEach(d=>d.rows.forEach(r=>{if(d.kind=='ds'&&r.inv==me)du.push([d,r]);if(d.kind=='sc'&&r.teacher==me)sc.push([d,r])}));
if(du.length)duty+=`<div class="card" style="margin-bottom:18px"><h3>My exam duty</h3><div class="tw"><table><thead><tr><th>Date</th><th>Exam</th><th>Class</th><th>Subject</th><th>Time</th><th>Room</th></tr></thead><tbody>${du.sort((a,b)=>(a[1].date||'').localeCompare(b[1].date||'')).map(x=>`<tr><td>${dF(x[1].date)}<small style="display:block" class="mu">${dW(x[1].date)}</small></td><td>${esc(x[0].name)}</td><td>${esc(x[0].cls)}</td><td>${esc(x[1].subject)}</td><td>${t12(x[1].start)} - ${t12(x[1].end)}</td><td>${esc(x[1].room||'')}</td></tr>`).join('')}</tbody></table></div></div>`;
if(sc.length)duty+=`<div class="card" style="margin-bottom:18px"><h3>My lesson scheme</h3><div class="tw"><table><thead><tr><th>Exam</th><th>Class</th><th>Subject</th><th>Topics / chapters</th></tr></thead><tbody>${sc.map(x=>`<tr><td>${esc(x[0].name)}</td><td>${esc(x[0].cls)}</td><td><b>${esc(x[1].subject)}</b></td><td style="white-space:pre-wrap">${esc(x[1].topics||'')}</td></tr>`).join('')}</tbody></table></div></div>`;
return duty+bar(0,pool)+(list.map(d=>card(d,'view')).join('')||`<div class="card em">No ${KD[k].toLowerCase()} has been sent to teachers yet.</div>`)}
function par(){const kids=PKIDS();if(!kids.length)return'<div class="card em">No records found.</div>';const ak=SES().role=='parent'?'parents':'students';
return kids.map(s=>{const L=R().filter(d=>d.cls==s.cls&&d.pub&&(d.pub.aud||[]).includes(ak)).sort((a,b)=>(a.kind==b.kind?0:a.kind=='ds'?-1:1)||nIdx(a.name)-nIdx(b.name));
return(kids.length>1?`<div class="card" style="margin-bottom:14px"><div class="cb"><b>${esc(s.name)}</b><span class="mu" style="margin:0 0 0 auto">${esc(s.cls)}</span></div></div>`:'')+(L.map(d=>card(d,'view')).join('')||`<div class="card em">No datesheet or lesson scheme has been sent for ${esc(s.cls)} yet.</div>`)}).join('')}
/* ---------- editor ---------- */
function rowH(r,i){const tch=staffNames(),op=(a,v)=>'<option value=""></option>'+a.map(z=>`<option${z==v?' selected':''}>${esc(z)}</option>`).join('');
const x=`<button type="button" class="bt gh sm dsx" data-a="dsrm" data-id="${i}" title="Remove this row">&times;</button>`;
if(D.kind=='ds')return`<div class="dsr" data-i="${i}"><label>Date<span class="dsd">${r.date?' - '+dW(r.date):''}</span><input type="date" data-f="date" value="${esc(r.date||'')}"></label><label>Subject<input data-f="subject" list="dssub" value="${esc(r.subject||'')}"></label><label>Start<input type="time" data-f="start" value="${esc(r.start||'09:00')}"></label><label>End<input type="time" data-f="end" value="${esc(r.end||'11:00')}"></label><label class="wm">Room (optional)<input data-f="room" value="${esc(r.room||'')}"></label><label class="w2">Invigilator (optional)<select data-f="inv">${op(tch,r.inv)}</select></label>${x}</div>`;
return`<div class="dsr" data-i="${i}"><label>Subject<input data-f="subject" list="dssub" value="${esc(r.subject||'')}"></label><label class="w2">Topics / chapters<textarea data-f="topics" rows="2">${esc(r.topics||'')}</textarea></label><label>Teacher<select data-f="teacher">${op(tch,r.teacher)}</select></label><label>From (optional)<input type="date" data-f="from" value="${esc(r.from||'')}"></label><label>To (optional)<input type="date" data-f="to" value="${esc(r.to||'')}"></label>${x}</div>`}
function edr(){const m=$('#md'),std=NM.includes(D.name),subs=[...new Set((S.tt||[]).map(x=>x.subject))];m.hidden=false;
m.innerHTML=`<form class="mb dsw" id="dsf"><h3>${EID?'Edit':'New'} ${KD[D.kind].toLowerCase()}</h3><div class="dsfh"><label>Name<select data-h="sel">${NM.map(n=>`<option${D.name==n?' selected':''}>${n}</option>`).join('')}<option value="__o"${std?'':' selected'}>Other (write name)</option></select></label><label id="dsol" style="display:${std?'none':''}">Your name<input data-h="oth" value="${std?'':esc(D.name)}" placeholder="e.g. Unit Test 1"></label><label>Class<select data-h="cls">${CL.map(c=>`<option${D.cls==c?' selected':''}>${c}</option>`).join('')}</select></label><label>Session<input data-h="session" value="${esc(D.session||'')}"></label></div><label>Note for students and parents (optional)<textarea data-h="note" rows="2" placeholder="e.g. Reach school 15 minutes early.">${esc(D.note||'')}</textarea></label><div class="tb" style="gap:8px;flex-wrap:wrap"><b>${D.kind=='ds'?'Exam papers':'Subjects and topics'}</b><button type="button" class="bt gh sm" data-a="dsauto" style="margin-left:auto">Fill subjects from timetable</button></div><datalist id="dssub">${subs.map(x=>`<option value="${esc(x)}">`).join('')}</datalist><div id="dsrows">${D.rows.map(rowH).join('')||'<p class="mu">No rows yet. Tap "+ Add row" or "Fill subjects from timetable".</p>'}</div><div class="ra" style="justify-content:flex-start"><button type="button" class="bt gh" data-a="dsaddr">+ Add row</button></div><div class="ra"><button type="button" class="bt gh" data-a="close">Cancel</button><button class="bt">Save</button></div></form>`;
const f=$('#dsf');const sync=e=>{const t=e.target,h=t.dataset.h;if(h){if(h=='sel'){const o=t.value=='__o';$('#dsol').style.display=o?'':'none';D.name=o?(f.querySelector('[data-h=oth]').value||'').trim():t.value}else if(h=='oth')D.name=t.value.trim();else D[h]=t.value;return}
if(t.dataset.f){const row=t.closest('.dsr'),i=+row.dataset.i;if(!D.rows[i])return;D.rows[i][t.dataset.f]=t.value;if(t.dataset.f=='date'){const s=row.querySelector('.dsd');if(s)s.textContent=t.value?' - '+dW(t.value):''}}};
f.addEventListener('input',sync);f.addEventListener('change',sync);
f.onsubmit=e=>{e.preventDefault();const name=(D.name||'').trim();if(!name){toast('Write the exam name');return}
const rows=D.rows.filter(r=>String(r.subject||'').trim());if(!rows.length){toast('Add at least one subject');return}
if(D.kind=='ds'){const b=rows.find(r=>!r.date);if(b){toast('Choose a date for '+b.subject);return}const c=rows.find(r=>r.start&&r.end&&r.end<=r.start);if(c){toast('End time must be after start time for '+c.subject);return}}
const ex=R().find(x=>x.id!=EID&&x.kind==D.kind&&x.cls==D.cls&&x.name.toLowerCase()==name.toLowerCase());if(ex){toast(name+' '+KD[D.kind].toLowerCase()+' for '+D.cls+' already exists. Edit that one.');return}
const doc={id:EID||U(),kind:D.kind,name,cls:D.cls,session:D.session||'',note:(D.note||'').trim(),rows:rows.map(r=>Object.assign({},r,{subject:String(r.subject).trim()}))};
const old=EID&&R().find(x=>x.id==EID);if(old){doc.pub=old.pub;doc.dirty=!!old.pub;R()[R().indexOf(old)]=doc}else R().push(doc);
let warn='';if(D.kind=='ds')rows.forEach(r=>{if(!r.inv||warn)return;R().forEach(o=>{if(o.id==doc.id||o.kind!='ds'||o.name!=doc.name)return;o.rows.forEach(q=>{if(!warn&&q.inv==r.inv&&q.date==r.date&&q.start<r.end&&r.start<q.end)warn=r.inv+' also has duty in '+o.cls+' at that time'})})});
FL.dsk=D.kind;lg((old?'Edited ':'Created ')+nm(doc)+' '+doc.cls);try{save()}catch(x){}m.hidden=true;toast(warn?'Saved. Note: '+warn:'Saved');draw()}}
function openEd(id,kind){EID=id||null;if(id){const d=R().find(x=>x.id==id);if(!d)return;D=JSON.parse(JSON.stringify(d))}else D={kind:kind||FL.dsk||'ds',name:FL.dsn&&FL.dsn!='All'?FL.dsn:'Mid Term',cls:FL.dsc&&FL.dsc!='All'?FL.dsc:CL[0],session:(S.set&&S.set.session)||'',note:'',rows:[]};edr()}
function newRow(){if(D.kind=='ds'){const last=D.rows.map(r=>r.date).filter(Boolean).sort().pop();let d=last?dD(last):new Date();d.setDate(d.getDate()+1);if(d.getDay()==0)d.setDate(d.getDate()+1);return{date:dS(d),subject:'',start:'09:00',end:'11:00',room:'',inv:''}}return{subject:'',topics:'',teacher:'',from:'',to:''}}
/* ---------- send ---------- */
function sendM(ids){const docs=ids.map(id=>R().find(d=>d.id==id)).filter(Boolean);if(!docs.length)return;const m=$('#md'),ck=(n,l)=>`<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="${n}" checked style="width:auto;margin:0"> ${l}</label>`;m.hidden=false;
m.innerHTML=`<form class="mb" id="dss"><h3>Send ${docs.length>1?docs.length+' sheets':esc(nm(docs[0]))}</h3><p class="mu">${esc(docs.map(d=>nm(d)+' ('+d.cls+')').join(', '))}. Students and parents get only their own class sheet. Teachers can see all of them.</p>${ck('staff','Teachers and staff')}${ck('students','Students')}${ck('parents','Parents')}<label>Message (optional)<textarea name="note" rows="2" placeholder="e.g. Please read the instructions carefully."></textarea></label>${ck('wa','Also queue a WhatsApp message to parents')}<div class="ra"><button type="button" class="bt gh" data-a="close">Cancel</button><button class="bt">Send</button></div></form>`;
$('#dss').onsubmit=e=>{e.preventDefault();const f=e.target.elements,aud=['staff','students','parents'].filter(k=>f[k].checked);if(!aud.length){toast('Choose who gets it');return}
const note=f.note.value.trim(),wa=f.wa.checked,on=anNow();let n=0;S.ann=S.ann||[];
docs.forEach(d=>{const ttl=nm(d)+' - '+d.cls,txt=sum(d)+' Open '+TITLE+' in your portal to see all details.'+(note?'\n'+note:'');['students','parents'].forEach(k=>{if(aud.includes(k))S.ann.push({id:U(),title:ttl,text:txt,aud:k,cls:d.cls,pri:'Normal',on,by:'Admin'})});d.pub={on,aud,note,by:'Admin'};d.dirty=false;
if(wa&&aud.includes('parents')){const seen={};S.students.filter(s=>s.status=='Active'&&s.cls==d.cls).forEach(s=>{const kk=intl(s.phone);if(seen[kk])return;seen[kk]=1;sendMsg(s.id,KD[d.kind],'Dear '+s.guardian+', '+ttl+': '+sum(d)+' Please open Parent Portal > '+TITLE+' for details.'+(note?' '+note:''));n++})}});
if(aud.includes('staff'))S.ann.push({id:U(),title:docs.length>1?docs.length+' new sheets published':nm(docs[0])+' - '+docs[0].cls,text:docs.map(d=>nm(d)+' ('+d.cls+')').join(', ')+' published. Open '+TITLE+' in your portal.'+(note?'\n'+note:''),aud:'staff',cls:'All',pri:'Normal',on,by:'Admin'});
lg('Sent '+docs.length+' datesheet/scheme to '+aud.join(', '));try{save()}catch(x){}m.hidden=true;toast('Sent to '+aud.map(k=>AUDL[k]).join(', ')+(n?' ('+n+' WhatsApp queued)':''));draw()}}
function dupM(id){const d=R().find(x=>x.id==id);if(!d)return;const m=$('#md'),has=c=>R().some(x=>x.kind==d.kind&&x.name==d.name&&x.cls==c);m.hidden=false;
m.innerHTML=`<form class="mb" id="dsd2"><h3>Copy to other classes</h3><p class="mu">${esc(nm(d))} (${esc(d.cls)}) will be copied. Open each copy afterwards to change dates, teachers or topics.</p>${CL.filter(c=>c!=d.cls).map(c=>`<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="c" value="${c}"${has(c)?' disabled':''} style="width:auto;margin:0"> ${c}${has(c)?' (already exists)':''}</label>`).join('')}<div class="ra"><button type="button" class="bt gh" data-a="close">Cancel</button><button class="bt">Copy</button></div></form>`;
$('#dsd2').onsubmit=e=>{e.preventDefault();const cs=[...e.target.querySelectorAll('input[name=c]:checked')].map(x=>x.value);if(!cs.length){toast('Choose at least one class');return}cs.forEach(c=>{const x=JSON.parse(JSON.stringify(d));x.id=U();x.cls=c;x.pub=null;x.dirty=false;R().push(x)});lg('Copied '+nm(d)+' to '+cs.length+' classes');try{save()}catch(x){}m.hidden=true;toast('Copied to '+cs.length+' class'+(cs.length>1?'es':''));draw()}}
/* ---------- print ---------- */
function prn(list){if(!list.length)return;const w=window.open('','_blank');if(!w){toast('Allow pop-ups to print');return}
const css='body{font:13px Inter,Arial,sans-serif;margin:22px;color:#0f1d3a}h1{font-size:21px;margin:0;text-align:center}h2{font-size:16px;margin:6px 0 2px;text-align:center}.sub{text-align:center;color:#555;margin-bottom:10px}table{border-collapse:collapse;width:100%;margin:10px 0}td,th{border:1px solid #666;padding:7px 8px;text-align:left;vertical-align:top}th{background:#eef2ff}.note{margin:8px 0;font-size:12px;white-space:pre-wrap}.sg{display:flex;justify-content:space-between;margin-top:50px}.sg div{border-top:1px solid #333;padding-top:4px;width:28%;text-align:center;font-size:12px}.pg{page-break-after:always}.pg:last-child{page-break-after:auto}';
w.document.write('<!doctype html><meta charset="utf-8"><title>'+esc(list.length>1?'Datesheet and Lesson Scheme':nm(list[0])+' - '+list[0].cls)+'</title><style>'+css+'</style>'+list.map(d=>`<div class="pg"><h1>${esc(S.set.name)}</h1><h2>${esc(nm(d))}</h2><div class="sub">${esc(d.cls)}${d.session?' &middot; Session '+esc(d.session):''}</div>${tbl(d)}${d.note?`<div class="note"><b>Note:</b> ${esc(d.note)}</div>`:''}<div class="sg"><div>Class Teacher</div><div>Exam Controller</div><div>Principal</div></div></div>`).join('')+'<script>setTimeout(function(){print()},300)<\/script>');w.document.close()}
/* ---------- wiring ---------- */
try{MOD.some(m=>m[0]=='datesheet')||MOD.splice(Math.max(0,MOD.findIndex(m=>m[0]=='timetable'))+1,0,['datesheet','dsh',TITLE,'Test, Mid and Final datesheets and lesson scheme'])}catch(e){}
PG.datesheet=admin;PG.mydsh=emp;PG.pdsh=par;
{const _n=nav;nav=function(u){const L=_n(u);try{if(u.role=='parent'||u.role=='student'){if(!L.some(x=>x[0]=='pdsh')){const i=L.findIndex(x=>x[0]=='ptt');L.splice(i<0?L.length:i+1,0,['pdsh','dsh',TITLE,'Exam dates and lesson scheme'])}}}catch(e){}return L}}
{const _x=EXE;EXE=function(r){const a=_x(r);if(!a.some(x=>x[0]=='mydsh')){const i=a.findIndex(x=>x[0]=='mytt');a.splice(i<0?a.length:i+1,0,['mydsh','dsh',TITLE,'Exam dates and lesson scheme'])}return a}}
Object.assign(CH,{dsfn(v){FL.dsn=v;draw()},dsfc(v){FL.dsc=v;draw()}});
Object.assign(H,{dstab(k){FL.dsk=k;draw()},dsnew(){openEd(null,FL.dsk||'ds')},dsedit(k,id){openEd(id)},dssend(k,id){sendM([id])},dssall(){sendM(shown().map(d=>d.id))},dsdup(k,id){dupM(id)},
dsprn(k,id){const d=R().find(x=>x.id==id);if(d)prn([d])},dsprnall(){const u=SES(),L=shown().filter(d=>u.role=='admin'||(u.role=='employee'?d.pub&&(d.pub.aud||[]).includes('staff'):false));prn(L)},
dsauto(){const subs=[...new Set((S.tt||[]).filter(x=>x.cls==D.cls).map(x=>x.subject))],base=subs.length?subs:['Mathematics','English','Science','Urdu','Islamiat','Computer','Social Studies'],have=D.rows.map(r=>String(r.subject||'').trim());
base.filter(s=>!have.includes(s)).forEach(s=>{if(D.kind=='ds'){const r=newRow();r.subject=s;D.rows.push(r)}else{const t=(S.tt||[]).find(x=>x.cls==D.cls&&x.subject==s);D.rows.push({subject:s,topics:'',teacher:t?t.teacher:'',from:'',to:''})}});edr()},
dsaddr(){D.rows.push(newRow());edr();const c=$('#dsrows');if(c)c.scrollTop=c.scrollHeight},dsrm(k,id){D.rows.splice(+id,1);edr()},
dsdel(k,id){if(FL.dsdel!=id){FL.dsdel=id;draw();setTimeout(()=>{if(FL.dsdel==id){FL.dsdel=null;draw()}},4000);return}const i=R().findIndex(d=>d.id==id);if(i>-1){const d=R()[i];R().splice(i,1);lg('Deleted '+nm(d)+' '+d.cls);try{save()}catch(e){}toast('Deleted')}FL.dsdel=null;draw()}});
try{if(SES()&&SES().role)draw()}catch(e){}
})();

/* 3D tilt on portal cards (mouse devices only) */
(function(){if(window.__pqt)return;window.__pqt=1;
if(!window.matchMedia||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
document.addEventListener('mousemove',e=>{const c=e.target.closest&&e.target.closest('#lgn .pq');if(!c)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform='perspective(800px) rotateX('+(-y*9).toFixed(2)+'deg) rotateY('+(x*11).toFixed(2)+'deg) translateY(-6px)'},{passive:true});
document.addEventListener('mouseout',e=>{const c=e.target.closest&&e.target.closest('#lgn .pq');if(c&&!c.contains(e.relatedTarget))c.style.transform=''},{passive:true});
})();

/* back-to-top button for long mobile pages */
(function(){if(window.__btop)return;window.__btop=1;
const b=document.createElement('button');b.id='btop';b.type='button';b.setAttribute('aria-label','Back to top');b.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';document.body.appendChild(b);
let src=null;const top=t=>t===document||t===document.documentElement||t===document.body?(window.scrollY||document.documentElement.scrollTop||0):t.scrollTop;
document.addEventListener('scroll',e=>{const t=e.target,y=top(t);if(y>500){src=t;b.classList.add('on')}else if(t===src){b.classList.remove('on')}},true);
b.addEventListener('click',()=>{const t=src||document;if(t===document||t===document.documentElement||t===document.body)window.scrollTo({top:0,behavior:'smooth'});else t.scrollTo({top:0,behavior:'smooth'});b.classList.remove('on')});
window.addEventListener('hashchange',()=>b.classList.remove('on'));
})();

/* ===== ESMOS Admin console extras ===== */
(function(){if(window.__owx)return;window.__owx=1;
let QF='All',QQ='';
const dl=t=>DL(t.paidUntil),
due=t=>{const d=dl(t);return d==null?'No due date':d<0?(-d)+' day'+(d==-1?'':'s')+' overdue':d==0?'Due today':'Due in '+d+' day'+(d==1?'':'s')};
function applyF(scw){const rows=[...scw.querySelectorAll('tbody tr, .sl .sc')];let n=0;const q=QQ.trim().toLowerCase();
rows.forEach(r=>{if(r.matches('tr')&&r.querySelector('td.em,.em'))return;const t=r.textContent.toLowerCase(),b=[...r.querySelectorAll('.bd,.tg')].map(x=>x.textContent.trim().toLowerCase());const set=QF=='Overdue'?['overdue','expired']:[QF.toLowerCase()];const okF=QF=='All'||b.some(x=>set.includes(x));const ok=okF&&(!q||t.includes(q));r.style.display=ok?'':'none';if(ok)n++});
let e=scw.querySelector('#oxe');if(!n&&rows.length){if(!e){e=document.createElement('div');e.id='oxe';e.className='oxe';scw.appendChild(e)}e.textContent='No school matches this search.'}else if(e)e.remove()}
function panel(w){const R=REVD(),live=R.live,L=PLT.leads||[],pend=(PLT.proofs||[]).filter(x=>x.st=='Pending').length;
const att=live.filter(t=>['Overdue','Expired','Due soon'].includes(EFF(t))).sort((a,b)=>(dl(a)==null?999:dl(a))-(dl(b)==null?999:dl(b)));
const up=live.filter(t=>EFF(t)=='Active'&&dl(t)!=null&&dl(t)>=0&&dl(t)<=30).sort((a,b)=>dl(a)-dl(b));
const n7=live.filter(t=>ACC(EFF(t))&&dl(t)!=null&&dl(t)>=0&&dl(t)<=7),late=live.filter(t=>['Overdue','Expired'].includes(EFF(t)));
const pct=R.mrr?Math.min(100,Math.round(R.month/R.mrr*100)):0,fee=a=>a.reduce((s,t)=>s+(+t.fee||0),0);
const el=document.createElement('div');el.id='oxp';el.className='oxp';
if(!live.length){el.innerHTML='<div class="card oxc"><h3>Get started</h3><p class="mu" style="margin:4px 0 0">Your console fills up as you add paying schools. Three steps:</p><div class="oxw"><div><b>1. Add a school</b>Enter the school name, fee and admin login.</div><div><b>2. Share the login link</b>Use "Link" in the Schools list to send it on WhatsApp.</div><div><b>3. Record payments</b>Mark each monthly payment and send the receipt.</div></div><div style="margin-top:14px"><button class="bt" data-p="add">+ Add first school</button></div></div>';return el}
el.innerHTML=`<div class="oxk"><div class="oxt g"><small>Collection this month</small><b>${pct}%</b><div class="oxb"><i style="width:${pct}%"></i></div><span>${money(R.month)} of ${money(R.mrr)}</span></div><div class="oxt o"><small>Renewals in 7 days</small><b>${n7.length}</b><span>${money(fee(n7))} expected</span></div><div class="oxt r"><small>Overdue</small><b>${late.length}</b><span>${money(R.out)} pending</span></div><div class="oxt v"><small>Waiting for you</small><b>${pend+L.length}</b><span>${pend} proof${pend==1?'':'s'}, ${L.length} request${L.length==1?'':'s'}</span></div></div>
<div class="card oxc"><div class="tb"><h3>Needs attention <span class="ct">${att.length}</span></h3></div>${att.length?att.map(t=>`<div class="oxr"><span class="oxd ${['Overdue','Expired'].includes(EFF(t))?'r':''}"></span><div class="oxm"><b>${esc(t.name)}</b><small>${due(t)} - ${money(t.fee)}</small></div><div class="oxa">${t.phone?`<a class="bt sm o" target="_blank" href="${REM(t)}">Remind</a>`:''}<button class="bt sm" data-p="pay" data-c="${t.code}">Payment</button></div></div>`).join(''):'<p class="em" style="padding:14px 0 6px">All schools are paid up. Nothing needs your attention.</p>'}${up.length?`<h4>Renewals in the next 30 days</h4><div class="oxch">${up.map(t=>`<span>${esc(t.name)} <em>${dl(t)}d</em></span>`).join('')}</div>`:''}</div>`;return el}
const _O=OWNR;OWNR=function(p){_O(p);try{const w=p.querySelector('.pw.ow'),ot=w&&w.querySelector('.ot');if(!w||!ot||w.querySelector('#oxp'))return;
if(OTAB=='schools')ot.before(panel(w));
if(OTAB=='schools'){const scw=w.querySelector('.scw'),tb=scw&&scw.querySelector('.tb');if(scw&&tb){const bar=document.createElement('div');bar.className='oxs';bar.innerHTML=`<label class="se">${ic('srch')}<input id="oxq" placeholder="Search school, city or phone..." value="${esc(QQ)}"></label><div class="ch">${['All','Active','Due soon','Overdue','Demo'].map(f=>`<button class="cp ${f==QF?'on':''}" data-ox="${f}">${f}</button>`).join('')}</div>`;tb.after(bar);applyF(scw)}}}catch(e){}};
document.addEventListener('input',e=>{if(e.target.id=='oxq'){QQ=e.target.value;const s=document.querySelector('.scw');s&&applyF(s)}});
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('[data-ox]');if(!c)return;QF=c.dataset.ox;c.parentNode.querySelectorAll('[data-ox]').forEach(x=>x.classList.toggle('on',x===c));const s=document.querySelector('.scw');s&&applyF(s)});
try{if(location.hash=='#owner'&&sessionStorage.getItem('dyn_o'))draw()}catch(e){}
})();

/* ===== Students: class-wise sections (each class / section in its own collapsible card) ===== */
try{C.students.flt={All:()=>true};CL.forEach(n=>{C.students.flt[n]=r=>r.cls==n})}catch(e){}
function stuRows(){const c=C.students,q=(Q.students||'').toLowerCase(),fl=FL.students||'All';return S.students.filter(r=>(!c.flt||!c.flt[fl]||c.flt[fl](r))&&(!q||JSON.stringify(r).toLowerCase().includes(q)))}
function stuCard(r){
const c=C.students,nm=String(r.name||'?').trim(),pal=['#3b82f6','#10b981','#f59e0b','#8b5cf6','#ec4899','#06b6d4'],col=pal[(parseInt(r.id)||0)%6],ph=String(r.phone||'').replace(/[^\d+]/g,'');
const xs=(c.x||[]).filter(x=>!x[2]||x[2](r)).map(x=>`<button type="button" class="bt sm" data-a="${x[1]}" data-k="students" data-id="${r.id}">${x[0]}</button>`).join('');
return`<div class="cw-card"><div class="cw-top"><span class="cw-av" style="background:${col}">${esc(nm.charAt(0).toUpperCase())}</span><div class="cw-m"><b class="cw-n">${esc(nm)}</b><span class="cw-sub"><em>Roll ${esc(r.roll||'-')}</em><em>Adm ${esc(r.adm||'-')}</em></span></div>${badge(r.status)}</div><div class="cw-gd"><div class="cw-g"><small>Guardian</small><span>${esc(r.guardian||'-')}</span></div>${ph?`<a class="cw-ph" href="tel:${esc(ph)}"><svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>${esc(r.phone)}</a>`:''}</div><div class="cw-a">${xs}<button class="ib" title="Edit" data-a="edit" data-k="students" data-id="${r.id}">${ic('edit')}</button><button class="ib" title="Delete" data-a="del" data-k="students" data-id="${r.id}">${ic('del')}</button></div></div>`}
function stuGroups(){
const rows=stuRows();if(!rows.length)return'<p class="em cw-em">No students found.</p>';
const g={};rows.forEach(r=>{const k=scl(r);(g[k]=g[k]||[]).push(r)});
const ord=k=>{const i=CL.indexOf(k.split(' - ')[0]);return i<0?99:i},keys=Object.keys(g).sort((a,b)=>ord(a)-ord(b)||a.localeCompare(b));
const mob=!!(window.matchMedia&&matchMedia('(max-width:820px)').matches),q=(Q.students||'').trim(),fl=FL.students||'All',sgo=FL.sgo=FL.sgo||{},auto=!mob||!!q||fl!='All'||keys.length==1;
return keys.map((k,i)=>{
const L=g[k].slice().sort((a,b)=>(parseInt(a.roll)||9999)-(parseInt(b.roll)||9999)||String(a.name).localeCompare(b.name)),act=L.filter(s=>s.status=='Active').length,open=k in sgo?sgo[k]:(auto||i==0),p=k.split(' - '),num=CLAB(p[0]),sec=p[1]||'';
return`<section class="cw-sec${open?' open':''}"><button type="button" class="cw-h" data-sgt="${esc(k)}" aria-expanded="${open}"><span class="cw-ic"><i>${esc(num)}</i>${sec?`<em>${esc(sec)}</em>`:''}</span><span class="cw-t"><b>${esc(k)}</b><small>${L.length} student${L.length==1?'':'s'} &middot; ${act} active</small></span><svg class="cw-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button><div class="cw-b"><div class="cw-grid">${L.map(stuCard).join('')}</div></div></section>`}).join('')}
function stuPage(){
const c=C.students,all=S.students,act=all.filter(s=>s.status=='Active').length,nc=new Set(all.map(s=>scl(s))).size,chips=['All'].concat(CL.filter(n=>all.some(s=>s.cls==n)));
if(!chips.includes(FL.students||'All'))FL.students='All';const cur=FL.students||'All';
return`<div class="card cw"><div class="cw-kp"><div><b>${all.length}</b><span>Students</span></div><div><b>${act}</b><span>Active</span></div><div><b>${nc}</b><span>Class lists</span></div></div>
<div class="tb"><div class="se">${ic('srch')}<input id="q" data-c="q" data-k="students" placeholder="Search name, roll, guardian..." value="${esc(Q.students||'')}"></div><button class="bt" data-a="add" data-k="students">${ic('plus')}${c.add}</button></div>
<div class="ch cw-ch">${chips.map(n=>`<button class="cp ${n==cur?'on':''}" data-a="flt" data-k="students" data-id="${esc(n)}">${esc(n)}</button>`).join('')}${CLCAN()?`<button type="button" class="cp cw-mc" data-a="clsmgr">+ Manage classes</button>`:''}</div>
<div class="tw cw-x" style="display:none"><table><thead><tr>${c.cols.map(x=>`<th>${x[1]}</th>`).join('')}<th></th></tr></thead><tbody id="tb">${rowsHtml('students')}</tbody></table></div>
<div class="cw-bar"><b>Class-wise list</b><span><button type="button" data-sgall="1">Expand all</button><button type="button" data-sgall="0">Collapse all</button></span></div>
<div id="stg" class="cw-list">${stuGroups()}</div></div>`}
crud=(function(_c){return function(k){return k=='students'?stuPage():_c.apply(this,arguments)}})(crud);
rowsHtml=(function(_r){return function(k){const h=_r.apply(this,arguments);if(k=='students'){try{const g=document.getElementById('stg');if(g)g.innerHTML=stuGroups()}catch(e){}}return h}})(rowsHtml);
document.addEventListener('click',e=>{
const h=e.target.closest&&e.target.closest('[data-sgt]');
if(h){const s=h.closest('.cw-sec'),o=!s.classList.contains('open');s.classList.toggle('open',o);h.setAttribute('aria-expanded',o);FL.sgo=FL.sgo||{};FL.sgo[h.dataset.sgt]=o;return}
const a=e.target.closest&&e.target.closest('[data-sgall]');
if(a){const o=a.dataset.sgall=='1';FL.sgo=FL.sgo||{};document.querySelectorAll('#stg .cw-sec').forEach(s=>{s.classList.toggle('open',o);const b=s.querySelector('[data-sgt]');b.setAttribute('aria-expanded',o);FL.sgo[b.dataset.sgt]=o})}});

/* ===== WhatsApp reminders: chat-style message feed (app view) ===== */
function wmRows(){const c=C.msgs,q=(Q.msgs||'').toLowerCase(),fl=FL.msgs||'All';return S.msgs.filter(r=>(!c.flt||!c.flt[fl]||c.flt[fl](r))&&(!q||(JSON.stringify(r)+(r.sid?sn(r.sid):'')).toLowerCase().includes(q)))}
function wmTime(t){const m=String(t||'').match(/^(.+?),?\s+(\d{1,2}:\d{2})(?::\d{2})?\s*([AaPp][Mm])?/);return m?{d:m[1],t:m[2]+(m[3]?' '+m[3].toUpperCase():'')}:{d:String(t||'-'),t:''}}
function wmCard(r){
const nm=r.sid?sn(r.sid):'',title=nm&&nm!='-'?nm:(r.to||r.phone||'WhatsApp message'),tm=wmTime(r.time),st=r.st||'Queued',cls=st=='Sent'?'ok':st=='Queued'?'q':'bad',long=String(r.text||'').length>110;
return`<div class="wm-card ${cls}"><div class="wm-top"><span class="wm-av">${esc(String(title).trim().charAt(0).toUpperCase()||'W')}</span><div class="wm-m"><b class="wm-n">${esc(title)}</b><small>To ${esc(r.to||'parent')}</small></div>${badge(st)}</div><div class="wm-meta"><span class="wm-chip wm-t"><i></i>${esc(tm.d)}${tm.t?' &middot; '+esc(tm.t):''}</span><span class="wm-chip wm-p">${esc(r.tpl||'Message')}</span></div><div class="wm-bub${long?' wm-more':''}"${long?' data-wmb="1" title="Tap to read more"':''}>${esc(r.text||'')}</div><div class="wm-act">${waBtn(r)}${st=='Queued'?`<button type="button" class="wm-ed" data-a="emsg" data-k="msgs" data-id="${r.id}">${ic('edit')}Edit</button>`:''}</div></div>`}
function wmFeed(){const L=wmRows();return L.length?L.map(wmCard).join(''):`<div class="wm-em"><b>No messages here yet</b><span>Messages you queue or send will show up in this list.</span></div>`}
function msgsPage(){
const c=C.msgs,all=S.msgs,n=f=>all.filter(f).length,fl=FL.msgs||'All',cnt={All:all.length,Queued:n(r=>r.st=='Queued'),Sent:n(r=>r.st=='Sent')};
return`<div class="card wm"><div class="wm-kp"><div><b>${cnt.All}</b><span>Messages</span></div><div class="q"><b>${cnt.Queued}</b><span>Queued</span></div><div class="ok"><b>${cnt.Sent}</b><span>Sent</span></div></div>
<div class="tb"><div class="se">${ic('srch')}<input id="q" data-c="q" data-k="msgs" placeholder="Search parent, student, message..." value="${esc(Q.msgs||'')}"></div></div>
<div class="ch wm-ch">${Object.keys(c.flt).map(x=>`<button class="cp ${x==fl?'on':''}" data-a="flt" data-k="msgs" data-id="${x}">${x} <em>${cnt[x]!=null?cnt[x]:''}</em></button>`).join('')}</div>
<div class="tw wm-x" style="display:none"><table><thead><tr>${c.cols.map(x=>`<th>${x[1]}</th>`).join('')}<th></th></tr></thead><tbody id="tb">${rowsHtml('msgs')}</tbody></table></div>
<div id="mfd" class="wm-list">${wmFeed()}</div></div>`}
crud=(function(_c){return function(k){return k=='msgs'?msgsPage():_c.apply(this,arguments)}})(crud);
rowsHtml=(function(_r){return function(k){const h=_r.apply(this,arguments);if(k=='msgs'){try{const g=document.getElementById('mfd');if(g)g.innerHTML=wmFeed()}catch(e){}}return h}})(rowsHtml);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-wmb]');if(b)b.classList.toggle('open')});

/* ===== Fee Management: class-wise fee records (collapsible class cards, app view) ===== */
function feeRows(){const c=C.fees,q=(Q.fees||'').toLowerCase(),fl=FL.fees||'All';return S.fees.filter(r=>(!c.flt||!c.flt[fl]||c.flt[fl](r))&&(!q||(JSON.stringify(r)+(r.sid?sn(r.sid):'')).toLowerCase().includes(q)))}
function feeDate(d){const t=new Date(String(d||'')+'T00:00:00');return isNaN(t)?esc(d||'-'):t.toLocaleDateString('en',{day:'numeric',month:'short'})}
function feeCard(r){
const c=C.fees,s=S.students.find(x=>x.id==r.sid),nm=s?s.name:(r.sid?sn(r.sid):'Student'),st=fst(r),cls=st=='Paid'?'fq-ok':st=='Overdue'?'fq-bad':st=='Partial'?'fq-pt':'fq-un',pct=r.amount?Math.min(100,Math.round(r.paid/r.amount*100)):0,pal=['#3b82f6','#10b981','#f59e0b','#8b5cf6','#ec4899','#06b6d4'],col=pal[(parseInt(r.sid)||0)%6];
const xs=(c.x||[]).filter(x=>!x[2]||x[2](r)).map(x=>`<button type="button" class="bt sm${x[1]=='col'?' blue':' gh'}" data-a="${x[1]}" data-k="fees" data-id="${r.id}">${x[0]}</button>`).join('');
return`<div class="fq-card ${cls}"><div class="fq-top"><span class="fq-av" style="background:${col}">${esc(String(nm).trim().charAt(0).toUpperCase()||'S')}</span><div class="fq-m"><b class="fq-n">${esc(nm)}</b><span class="fq-sub">${s?'<em>Roll '+esc(s.roll||'-')+'</em>':''}<em>${esc(r.month)}</em><em>Due ${feeDate(r.due)}</em></span></div>${badge(st)}</div><div class="fq-amt"><div><span>Amount</span><b>${money(r.amount)}</b></div><div><span>Paid</span><b class="fq-gn">${money(r.paid)}</b></div><div><span>Balance</span><b class="${bal(r)>0?'fq-rd':'fq-gn'}">${money(bal(r))}</b></div></div><div class="fq-pb"><i style="width:${pct}%"></i></div><div class="fq-act">${xs}<button class="ib" title="Edit" data-a="edit" data-k="fees" data-id="${r.id}">${ic('edit')}</button><button class="ib" title="Delete" data-a="del" data-k="fees" data-id="${r.id}">${ic('del')}</button></div></div>`}
function feeGroups(){
const rows=feeRows();if(!rows.length)return'<p class="em fq-em">No fee records found.</p>';
const g={};rows.forEach(r=>{const s=S.students.find(x=>x.id==r.sid),k=s?scl(s):'Other';(g[k]=g[k]||[]).push(r)});
const ord=k=>{const i=CL.indexOf(k.split(' - ')[0]);return i<0?99:i},keys=Object.keys(g).sort((a,b)=>ord(a)-ord(b)||a.localeCompare(b));
const mob=!!(window.matchMedia&&matchMedia('(max-width:820px)').matches),q=(Q.fees||'').trim(),fl=FL.fees||'All',fgo=FL.fgo=FL.fgo||{},auto=!mob||!!q||fl!='All'||keys.length==1;
const rn=r=>{const s=S.students.find(x=>x.id==r.sid);return s?(parseInt(s.roll)||9999):9999};
return keys.map((k,i)=>{
const L=g[k].slice().sort((a,b)=>rn(a)-rn(b)||String(a.due).localeCompare(String(b.due))),tot=sum(L,r=>r.amount),pd=sum(L,r=>r.paid),pen=sum(L,bal),pc=tot?Math.round(pd/tot*100):0,ns=new Set(L.map(r=>r.sid)).size,open=k in fgo?fgo[k]:(auto||i==0),p=k.split(' - '),num=CLAB(p[0]),sec=p[1]||'';
return`<section class="fq-sec${open?' open':''}"><button type="button" class="fq-h" data-fgt="${esc(k)}" aria-expanded="${open}"><span class="fq-ic"><i>${esc(num)}</i>${sec?`<em>${esc(sec)}</em>`:''}</span><span class="fq-t"><b>${esc(k)}</b><small>${ns} student${ns==1?'':'s'} &middot; ${L.length} challan${L.length==1?'':'s'}</small></span><svg class="fq-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg><span class="fq-s"><b class="fq-pen${pen>0?'':' fq-paid'}">${pen>0?money(pen)+' pending':'All paid'}</b><small>${pc}% collected</small></span></button><div class="fq-pb fq-hp"><i style="width:${pc}%"></i></div><div class="fq-b"><div class="fq-cp"><span>Fee challans of this class</span><button type="button" data-fcp="1" data-c="${esc((S.students.find(x=>x.id==L[0].sid)||{}).cls||'')}" data-s="${esc((S.students.find(x=>x.id==L[0].sid)||{}).sec||'')}">Print challans</button></div><div class="fq-grid">${L.map(feeCard).join('')}</div></div></section>`}).join('')}
function feesPage(){
const c=C.fees,all=S.fees,tot=sum(all,r=>r.amount),pd=sum(all,r=>r.paid),pen=sum(all,bal),pc=tot?Math.round(pd/tot*100):0,fl=FL.fees||'All',n=f=>all.filter(f).length,cnt={All:all.length,Defaulters:n(r=>fst(r)=='Overdue'),Paid:n(r=>fst(r)=='Paid')};
return`<div class="card fq"><div class="fq-kp"><div class="fq-ok"><span>Collected</span><b>${money(pd)}</b></div><div class="${pen>0?'fq-bad':'fq-ok'}"><span>Pending</span><b>${money(pen)}</b></div></div>
<div class="fq-ov"><div class="fq-pb"><i style="width:${pc}%"></i></div><small>Billed ${money(tot)} &middot; ${pc}% collected</small></div>
<div class="fq-ac"><button class="bt blue" data-a="gen">${ic('plus')}Generate monthly challans</button><button class="bt gh" data-a="add" data-k="fees">${ic('plus')}New challan</button><button class="bt gh" data-a="struct">Fee structure</button><button class="bt gh" data-fcp="1" style="grid-column:1/-1">Print class-wise challans</button></div>
<p class="mu fq-note">Late fine of ${money(S.set.fine)} is added automatically on overdue payments.</p>
<div class="tb"><div class="se">${ic('srch')}<input id="q" data-c="q" data-k="fees" placeholder="Search student, fee, month..." value="${esc(Q.fees||'')}"></div></div>
<div class="ch fq-ch">${Object.keys(c.flt).map(x=>`<button class="cp ${x==fl?'on':''}" data-a="flt" data-k="fees" data-id="${x}">${x} <em>${cnt[x]!=null?cnt[x]:''}</em></button>`).join('')}</div>
<div class="tw fq-x" style="display:none"><table><thead><tr>${c.cols.map(x=>`<th>${x[1]}</th>`).join('')}<th></th></tr></thead><tbody id="tb">${rowsHtml('fees')}</tbody></table></div>
<div class="fq-bar"><b>Class-wise fee records</b><span><button type="button" data-fgall="1">Expand all</button><button type="button" data-fgall="0">Collapse all</button></span></div>
<div id="ffd" class="fq-list">${feeGroups()}</div></div>`}
crud=(function(_c){return function(k){return k=='fees'?feesPage():_c.apply(this,arguments)}})(crud);

/* ===== Admissions: app-style application cards (status chips, one clean card per applicant) ===== */
try{C.adm.flt={All:()=>true,Applied:r=>r.status=='Applied',Waiting:r=>r.status=='Waiting',Approved:r=>r.status=='Approved',Rejected:r=>r.status=='Rejected'}}catch(e){}
function adRows(){const c=C.adm,q=(Q.adm||'').toLowerCase(),fl=FL.adm||'All';return S.adm.filter(r=>(!c.flt||!c.flt[fl]||c.flt[fl](r))&&(!q||JSON.stringify(r).toLowerCase().includes(q)))}
function adCard(r){
const nm=String(r.name||'?').trim(),pal=['#3b82f6','#10b981','#f59e0b','#8b5cf6','#ec4899','#06b6d4'],col=pal[(parseInt(r.id)||0)%6],ph=String(r.phone||'').replace(/[^\d+]/g,''),ok=r.docs=='Complete',
at=a=>`data-a="${a}" data-k="adm" data-id="${r.id}"`,
xs=(C.adm.x||[]).filter(x=>!x[2]||x[2](r)).map(x=>`<button type="button" class="ad-b ${x[1]=='apv'?'pri':x[1]=='wl'?'wl':'rj'}" ${at(x[1])}>${x[0]}</button>`).join('');
return`<div class="ad-card"><div class="ad-top"><span class="ad-av" style="background:${col}">${esc(nm.charAt(0).toUpperCase())}</span><div class="ad-m"><b class="ad-n">${esc(nm)}</b><span class="ad-sub">Applying for ${esc(r.cls||'-')}</span></div>${badge(r.status||'Applied')}</div><div class="ad-info"><div class="ad-g"><small>Guardian</small><span>${esc(r.guardian||'-')}</span></div><div class="ad-g"><small>Documents</small><span class="ad-doc ${ok?'ok':'no'}">${ok?'Complete':'Incomplete'}</span></div></div><div class="ad-bar">${ph?`<a class="ad-ph" href="tel:${esc(ph)}"><svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>${esc(r.phone)}</a>`:'<span></span>'}<span class="ad-ic"><button type="button" class="ad-ib" title="Edit" ${at('edit')}>${ic('edit')}</button><button type="button" class="ad-ib dl" title="Delete" ${at('del')}>${ic('del')}</button></span></div>${xs?`<div class="ad-acts">${xs}</div>`:''}</div>`}
function adList(){const rk={Applied:0,Waiting:1,Approved:2,Rejected:3},L=adRows().map((r,i)=>[r,i]).sort((a,b)=>(rk[a[0].status]!=null?rk[a[0].status]:9)-(rk[b[0].status]!=null?rk[b[0].status]:9)||a[1]-b[1]).map(x=>x[0]);return L.length?L.map(adCard).join(''):'<p class="em ad-em">No applications found.</p>'}
function admPage(){
const c=C.adm,all=S.adm,n=f=>all.filter(f).length,cnt={All:all.length,Applied:n(r=>r.status=='Applied'),Waiting:n(r=>r.status=='Waiting'),Approved:n(r=>r.status=='Approved'),Rejected:n(r=>r.status=='Rejected')};
if(!c.flt[FL.adm||'All'])FL.adm='All';const cur=FL.adm||'All';
return`<div class="card ad"><div class="ad-kp"><div><b>${cnt.All}</b><span>Total</span></div><div class="w"><b>${cnt.Applied+cnt.Waiting}</b><span>Pending</span></div><div class="g"><b>${cnt.Approved}</b><span>Approved</span></div></div>
<div class="tb"><div class="se">${ic('srch')}<input id="q" data-c="q" data-k="adm" placeholder="Search name, guardian, class..." value="${esc(Q.adm||'')}"></div><button class="bt" data-a="add" data-k="adm">${ic('plus')}${c.add}</button></div>
<div class="ch ad-ch">${Object.keys(c.flt).map(x=>`<button class="cp ${x==cur?'on':''}" data-a="flt" data-k="adm" data-id="${x}">${x}<i>${cnt[x]}</i></button>`).join('')}</div>
<div class="tw ad-x" style="display:none"><table><thead><tr>${c.cols.map(x=>`<th>${x[1]}</th>`).join('')}<th></th></tr></thead><tbody id="tb">${rowsHtml('adm')}</tbody></table></div>
<div id="adl" class="ad-list">${adList()}</div></div>`}
crud=(function(_c){return function(k){return k=='adm'?admPage():_c.apply(this,arguments)}})(crud);
rowsHtml=(function(_r){return function(k){const h=_r.apply(this,arguments);if(k=='adm'){try{const g=document.getElementById('adl');if(g)g.innerHTML=adList()}catch(e){}}return h}})(rowsHtml);

rowsHtml=(function(_r){return function(k){const h=_r.apply(this,arguments);if(k=='fees'){try{const g=document.getElementById('ffd');if(g)g.innerHTML=feeGroups()}catch(e){}}return h}})(rowsHtml);
document.addEventListener('click',e=>{
const h=e.target.closest&&e.target.closest('[data-fgt]');
if(h){const s=h.closest('.fq-sec'),o=!s.classList.contains('open');s.classList.toggle('open',o);h.setAttribute('aria-expanded',o);FL.fgo=FL.fgo||{};FL.fgo[h.dataset.fgt]=o;return}
const a=e.target.closest&&e.target.closest('[data-fgall]');
if(a){const o=a.dataset.fgall=='1';FL.fgo=FL.fgo||{};document.querySelectorAll('#ffd .fq-sec').forEach(s=>{s.classList.toggle('open',o);const b=s.querySelector('[data-fgt]');b.setAttribute('aria-expanded',o);FL.fgo[b.dataset.fgt]=o})}});
;
(function(){
const MO='jan feb mar apr may jun jul aug sep oct nov dec'.split(' '),ST={};let busy=0,tm=0;
function pd(t){t=(t||'').replace(/\s+/g,' ').trim();let m;
if(m=t.match(/(\d{4})-(\d{1,2})-(\d{1,2})/))return[+m[1],+m[2],+m[3]];
if(m=t.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/))return[+m[3],+m[2],+m[1]];
if(m=t.match(/(\d{1,2})(?:st|nd|rd|th)?,? ([A-Za-z]{3})[a-z]*\.?,? (\d{4})/)){const i=MO.indexOf(m[2].toLowerCase());if(i>=0)return[+m[3],i+1,+m[1]]}
if(m=t.match(/([A-Za-z]{3})[a-z]*\.? (\d{1,2})(?:st|nd|rd|th)?,? (\d{4})/)){const i=MO.indexOf(m[1].toLowerCase());if(i>=0)return[+m[3],i+1,+m[2]]}
return null}
const key=a=>a[0]*10000+a[1]*100+a[2];
function dcol(tb){const ths=[...tb.querySelectorAll('thead th')],rows=[...tb.querySelectorAll('tbody tr')];if(!rows.length||!ths.length)return -1;
const ok=c=>{let n=0,d=0;rows.forEach(r=>{const x=r.children[c];if(x&&x.textContent.trim()){n++;if(pd(x.textContent))d++}});return n&&d>=n*.7};
for(let c=0;c<ths.length;c++)if(/\b(date|paid on|joined|created|received|submitted|admission)\b|^on$|^when$/i.test(ths[c].textContent.trim())&&ok(c))return c;
for(let c=0;c<ths.length;c++)if(ok(c))return c;return -1}
function apply(tb,bar,c,st){const rows=[...tb.querySelectorAll('tbody tr')];let sh=0;
const[a,b]=st.m=='day'&&st.d?[st.d,st.d]:st.m=='month'&&st.mo?[st.mo+'-01',st.mo+'-31']:st.m=='year'&&st.y?[st.y+'-01-01',st.y+'-12-31']:st.m=='range'?[st.f||'0000-00-00',st.t||'9999-99-99']:[null,null];
rows.forEach(r=>{const x=r.children[c],p=x&&pd(x.textContent);let v=1;if(a){v=0;if(p){const k=p[0]+'-'+String(p[1]).padStart(2,'0')+'-'+String(p[2]).padStart(2,'0');v=k>=a&&k<=b}}
r.dataset.cf=v?'':'1';if(v)sh++});
bar.querySelector('.cfn').textContent=a?sh+' of '+rows.length+' records':rows.length+' records'}
function build(tb,c,id){const st=ST[id]||(ST[id]={m:'all'}),rows=[...tb.querySelectorAll('tbody tr')],yrs=new Set([new Date().getFullYear()]);
rows.forEach(r=>{const p=pd(r.children[c]&&r.children[c].textContent);if(p)yrs.add(p[0])});
const bar=document.createElement('div');bar.className='cfb';bar.dataset.cfb='1';
bar.innerHTML='<span>Filter by date:</span><button type="button" data-k="q" data-v="all">All</button><button type="button" data-k="q" data-v="today">Today</button><button type="button" data-k="q" data-v="tm">This month</button><button type="button" data-k="q" data-v="lm">Last month</button><button type="button" data-k="q" data-v="ty">This year</button><select data-k="m"><option value="all">Or choose...</option><option value="day">Pick a day</option><option value="month">Pick a month</option><option value="year">Pick a year</option><option value="range">Between two dates</option></select>'+
'<span class="cfi" data-s="day"><input type="date" data-k="d"></span><span class="cfi" data-s="month"><input type="month" data-k="mo"></span>'+
'<span class="cfi" data-s="year"><select data-k="y">'+[...yrs].sort((x,y)=>y-x).map(y=>'<option>'+y+'</option>').join('')+'</select></span>'+
'<span class="cfi" data-s="range"><input type="date" data-k="f"> to <input type="date" data-k="t"></span><button type="button" data-k="x">Reset</button><span class="cfn"></span>';
const sync=()=>{bar.querySelectorAll('[data-k]').forEach(e=>{const k=e.dataset.k;if(k!='x'&&st[k]!=null)e.value=st[k]});if(!st.y)st.y=bar.querySelector('[data-k=y]').value;bar.querySelectorAll('[data-s]').forEach(e=>e.style.display=e.dataset.s==st.m?'inline-flex':'none')};
bar.addEventListener('input',e=>{const k=e.target.dataset.k;if(!k||k=='x')return;st[k]=e.target.value;sync();apply(tb,bar,c,st)});
bar.addEventListener('click',e=>{const q=e.target.dataset.k=='q'&&e.target.dataset.v;if(q){const n=new Date(),z=v=>String(v).padStart(2,'0'),ym=(y,m)=>y+'-'+z(m),Y=n.getFullYear(),M=n.getMonth()+1;Object.assign(st,{m:'all',d:'',mo:'',f:'',t:''});if(q=='today'){st.m='day';st.d=ym(Y,M)+'-'+z(n.getDate())}else if(q=='tm'){st.m='month';st.mo=ym(Y,M)}else if(q=='lm'){st.m='month';st.mo=M==1?ym(Y-1,12):ym(Y,M-1)}else if(q=='ty'){st.m='year';st.y=String(Y)}sync();apply(tb,bar,c,st);return}if(e.target.dataset.k=='x'){ST[id]=Object.assign(st,{m:'all',d:'',mo:'',f:'',t:''});sync();apply(tb,bar,c,st)}});
sync();{const w=tb.closest('.tw')||tb,x=w.previousElementSibling;(x&&x.classList&&x.classList.contains('xpb')?x:w).before(bar)}apply(tb,bar,c,st)}
function run(){tm=0;busy=1;try{document.querySelectorAll('table').forEach((tb,i)=>{if(tb.closest('.cfb'))return;const w=tb.closest('.tw')||tb;let pv=w.previousElementSibling;if(pv&&pv.classList&&pv.classList.contains('xpb'))pv=pv.previousElementSibling;
const c=dcol(tb);if(c<0){if(pv&&pv.dataset&&pv.dataset.cfb)pv.remove();return}
const h=[...tb.querySelectorAll('thead th')].map(x=>x.textContent.trim()).join('|')+'@'+(tb.closest('[id]')||{}).id;
if(pv&&pv.dataset&&pv.dataset.cfb){if(pv.dataset.cid==h){apply(tb,pv,c,ST[h]);return}pv.remove()}
build(tb,c,h);let b=w.previousElementSibling;if(b&&b.classList&&b.classList.contains('xpb'))b=b.previousElementSibling;if(b&&b.dataset)b.dataset.cid=h})}catch(e){console.warn('cal',e)}busy=0}
new MutationObserver(()=>{if(busy||tm)return;tm=setTimeout(run,250)}).observe(document.body,{childList:true,subtree:true});
setTimeout(run,500)})();
;
document.addEventListener('change',e=>{const x=e.target;if(x&&x.dataset&&x.dataset.pm=='1'&&x.value){window.PMO=x.value;window.PMALL=0;draw()}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pm="all"]');if(b){window.PMALL=!window.PMALL;b.textContent=window.PMALL?'Show selected month':'Show all months';draw()}});
;
(function(){
let tm=0;
function ok(){try{return typeof SES==='function'&&SES()&&SES().role==='admin'&&S&&S.set&&!(S.set.theme&&S.set.theme.logo)&&!S.set.logoAsk}catch(e){return false}}
function LOGOSET(u){S.set.theme=Object.assign({c1:'#1d4ed8',c2:'#0b2a6b',font:'Inter'},S.set.theme||{},{logo:u});S.set.logoAsk=1;try{lg('Branding changed')}catch(e){}save();try{THEME()}catch(e){}draw();toast('Logo added')}
function put(img){try{const c=document.createElement('canvas'),m=256,r=Math.min(1,m/Math.max(img.width,img.height));c.width=Math.max(1,Math.round(img.width*r));c.height=Math.max(1,Math.round(img.height*r));c.getContext('2d').drawImage(img,0,0,c.width,c.height);const u=c.toDataURL('image/png');if(!LOC&&TOK&&!put.x){put.x=1;UPIMG(u,'logo').then(x=>{put.x=0;LOGOSET(x)}).catch(e=>{put.x=0;toast('Logo upload failed: '+e.message)});return}
S.set.theme=Object.assign({c1:'#1d4ed8',c2:'#0b2a6b',font:'Inter'},S.set.theme||{},{logo:u});S.set.logoAsk=1;try{lg('Branding changed')}catch(e){}save();try{THEME()}catch(e){}draw();toast('Logo added')}catch(e){toast('Could not use this image')}}
function show(){tm=0;return;try{const v=document.querySelector('.app #v');if(!v||!ok()||document.querySelector('.app').style.display==='none'){return}
if(v.querySelector('.lgb'))return;
const d=document.createElement('div');d.className='lgb';
d.innerHTML='<span class="lgb-i"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.8"/><path d="M21 15l-5-5L5 21"/></svg></span><div class="lgb-t"><b>Add your school logo</b>It shows at the top for admin, teachers, parents and students.</div><div class="lgb-b"><button type="button" class="bt" data-lg="up">Upload logo</button><button type="button" class="bt o" data-lg="later">Later</button><input type="file" accept="image/*" hidden data-lg="file"></div>';
v.prepend(d)}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lg]');if(!b)return;const k=b.dataset.lg;
if(k=='up'){const f=b.parentNode.querySelector('[data-lg=file]');f&&f.click()}
else if(k=='later'){try{S.set.logoAsk=1;save()}catch(x){}const x=b.closest('.lgb');x&&x.remove()}});
document.addEventListener('change',e=>{const f=e.target;if(!f||!f.dataset||f.dataset.lg!='file'||!f.files||!f.files[0])return;const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>put(im);im.onerror=()=>toast('Could not use this image');im.src=fr.result};fr.readAsDataURL(f.files[0])});
new MutationObserver(()=>{if(!tm)tm=setTimeout(show,300)}).observe(document.body,{childList:true,subtree:true});
setTimeout(show,800)})();
;
/* ===== Attendance v2: class-wise steps, student + teacher tabs, search, app view ===== */
let ATX={tab:'stu',q:''};
const ATXS=[['P','Present'],['A','Absent'],['L','Leave'],['T','Late']];
function atxAdmin(){try{return SES().role=='admin'}catch(e){return false}}
function atxDay(){S.att[A.d]=S.att[A.d]||{};return S.att[A.d]}
function atxTDay(){S.satt=S.satt||{};S.satt[A.d]=S.satt[A.d]||{};return S.satt[A.d]}
function atxStu(){return TASTU(S.students).filter(s=>s.status=='Active')}
function atxSteps(){const a=atxStu(),L=CL.filter(c=>a.some(s=>s.cls==c));return L.length?L:(TAC()!==null?[]:CL.slice())}
function atxSort(a,b){return String(a.sec||'').localeCompare(String(b.sec||''))||((parseInt(a.roll)||9999)-(parseInt(b.roll)||9999))||String(a.name).localeCompare(String(b.name))}
function atxRow(kind,id,name,sub,st){
const pal=['#3b82f6','#10b981','#f59e0b','#8b5cf6','#ec4899','#06b6d4'],col=pal[(parseInt(id)||0)%6];
return`<div class="at-row${st?' s'+st:''}"><span class="at-av" style="background:${col}">${esc(String(name).trim().charAt(0).toUpperCase()||'?')}</span><div class="at-m"><b>${esc(name)}</b><small>${sub}</small>${kind=='s'&&st?ATXCHIP(id,1):''}</div><div class="at-seg">${ATXS.map(x=>`<button type="button" class="b${x[0]}${st==x[0]?' on':''}" data-atm="${kind}|${id}|${x[0]}" aria-label="${x[1]}" aria-pressed="${st==x[0]}">${x[0]}</button>`).join('')}</div></div>`}
function atxTiles(L,day){const n=x=>L.filter(s=>day[s.id]==x).length;return`<div class="at-kp"><div class="kP"><b>${n('P')}</b><span>Present</span></div><div class="kA"><b>${n('A')}</b><span>Absent</span></div><div class="kT"><b>${n('T')}</b><span>Late</span></div><div class="kL"><b>${n('L')}</b><span>Leave</span></div></div>`}
function atxLegend(){return'<div class="at-lg"><span class="lP">P Present</span><span class="lA">A Absent</span><span class="lL">L Leave</span><span class="lT">T Late</span></div>'}
function atxStuHtml(){
const q=ATX.q.trim().toLowerCase(),day=atxDay(),all=atxStu(),steps=atxSteps();
if(!steps.length)return TNONE('Attendance');
if(!steps.includes(A.c))A.c=steps[0];
if(q){
const R=all.filter(s=>[s.name,s.roll,s.adm,scl(s),s.guardian].join(' ').toLowerCase().includes(q)).sort((a,b)=>(CL.indexOf(a.cls)-CL.indexOf(b.cls))||atxSort(a,b));
return`<div class="at-res"><b>${R.length} result${R.length==1?'':'s'}</b><small>in all classes for &ldquo;${esc(ATX.q.trim())}&rdquo;. Marks save as you tap.</small></div>${atxLegend()}${R.length?`<div class="at-list">${R.map(s=>atxRow('s',s.id,s.name,esc(scl(s))+' &middot; Roll '+esc(s.roll||'-'),day[s.id])).join('')}</div>`:'<p class="em at-em">No student found.</p>'}`}
const L=all.filter(s=>s.cls==A.c).sort(atxSort),idx=steps.indexOf(A.c),marked=L.filter(s=>day[s.id]).length,pct=L.length?Math.round(marked/L.length*100):0,secs=[...new Set(L.map(s=>String(s.sec||'')))];
const chips=steps.map(c=>{const Lc=all.filter(s=>s.cls==c),m=Lc.filter(s=>day[s.id]).length,k=Lc.length&&m==Lc.length?' done':m?' part':'';return`<button type="button" class="at-chip${k}${c==A.c?' on':''}" data-atcls="${esc(c)}"><b>${esc(c)}</b><small>${m}/${Lc.length}</small></button>`}).join('');
let rows='';secs.forEach(sc=>{const part=L.filter(s=>String(s.sec||'')==sc);if(secs.length>1)rows+=`<div class="at-sh">${sc?'Section '+esc(sc):'No section'}</div>`;rows+=part.map(s=>atxRow('s',s.id,s.name,'Roll '+esc(s.roll||'-')+' &middot; Adm '+esc(s.adm||'-'),day[s.id])).join('')});
return`<div class="at-chips">${chips}</div><div class="at-nav"><button type="button" class="bt sm gh" data-atnav="-1"${idx<=0?' disabled':''}>&larr; Previous</button><span>Step ${idx+1} of ${steps.length}</span><button type="button" class="bt sm gh" data-atnav="1"${idx>=steps.length-1?' disabled':''}>Next &rarr;</button></div>
<div class="at-hd"><span class="at-ic">${esc(CLAB(A.c))}</span><div class="at-t"><b>${esc(A.c)}</b><small>${L.length} student${L.length==1?'':'s'} &middot; ${marked} marked</small></div><button type="button" class="bt sm gh" data-atall="1"${L.length?'':' disabled'}>Mark all present</button></div>
<div class="at-pb"><i style="width:${pct}%"></i></div>${atxTiles(L,day)}${ATXTAKEN(L)}${atxLegend()}
${L.length?`<div class="at-list">${rows}</div><div class="at-act"><button type="button" class="bt" data-atsave="s">${ic('send')}Save and alert parents</button>${idx<steps.length-1?'<button type="button" class="bt gh" data-atnav="1">Next class &rarr;</button>':''}</div>`:`<p class="em at-em">No active students in ${esc(A.c)}.</p>`}`}
function atxMonthPct(id){const mo=A.d.slice(0,7);let p=0,t=0;Object.keys(S.satt||{}).filter(d=>d.slice(0,7)==mo).forEach(d=>{const v=S.satt[d][id];if(v){t++;if(v=='P'||v=='T')p++}});return t?Math.round(p/t*100)+'%':'-'}
function atxTeaHtml(){
const q=ATX.q.trim().toLowerCase(),day=atxTDay(),all=S.staff.filter(s=>s.status=='Active'),L=all.filter(s=>!q||[s.name,s.role,s.subject].join(' ').toLowerCase().includes(q)),marked=all.filter(s=>day[s.id]).length;
return(window.__empPanel?window.__empPanel(A.d):'')+`<div class="at-hd"><span class="at-ic at-ti">T</span><div class="at-t"><b>Teachers and staff</b><small>${all.length} active &middot; ${marked} marked</small></div><button type="button" class="bt sm gh" data-atall="1"${L.length?'':' disabled'}>Mark all present</button></div>
<div class="at-pb"><i style="width:${all.length?Math.round(marked/all.length*100):0}%"></i></div>${atxTiles(all,day)}${atxLegend()}
${L.length?`<div class="at-list">${L.map(s=>atxRow('t',s.id,s.name,esc(s.role)+(s.subject?' &middot; '+esc(s.subject):'')+' &middot; Month '+atxMonthPct(s.id),day[s.id])).join('')}</div><div class="at-act"><button type="button" class="bt" data-atsave="t">${ic('send')}Save attendance</button></div>`:'<p class="em at-em">No teacher found.</p>'}`}
function atxChart(){const rep=TCLX(CL).map(c=>{let p=0,t=0;Object.keys(S.att).filter(x=>x.slice(0,7)==mm()).forEach(x=>TASTU(S.students).filter(s=>s.cls==c).forEach(s=>{const m=S.att[x][s.id];if(m){t++;if(m=='P'||m=='T')p++}}));return[c,t?Math.round(p/t*100):0]});return`<div class="card" style="margin-top:14px"><h3>Class-wise attendance this month (%)</h3>${attChart(rep.map(x=>[x[0].replace('Class ','C'),x[1]]))}</div>`}
function atxBody(){
const adm=atxAdmin();if(!adm)ATX.tab='stu';const stu=ATX.tab=='stu';
return`<div class="card at"><div class="at-top">${adm?`<div class="at-tabs"><button type="button" class="${stu?'on':''}" data-attab="stu">Students</button><button type="button" class="${ATX.tab=='cw'?'on':''}" data-attab="cw">Class-wise</button><button type="button" class="${ATX.tab=='tea'?'on':''}" data-attab="tea">Teachers${window.__empPend?window.__empPend():''}</button></div>`:''}<div class="at-dt"><input type="date" id="atd" value="${esc(A.d)}"><button type="button" class="bt sm gh" data-attoday="1">Today</button></div></div>
<div class="at-sr"${ATX.tab=='cw'?' style="display:none"':''}><div class="se">${ic('srch')}<input id="atq" autocomplete="off" placeholder="${stu?'Search student, roll or adm no...':'Search teacher or staff...'}" value="${esc(ATX.q)}"></div></div>
<div id="atc">${ATX.tab=='cw'?adminCW():stu?atxStuHtml():atxTeaHtml()}</div></div>${stu?atxChart():''}`}
function atxCenter(){const c=document.querySelector('.at-chips'),o=c&&c.querySelector('.on');if(c&&o)c.scrollLeft=o.offsetLeft-(c.clientWidth-o.offsetWidth)/2}
function atxUpd(keep){const el=document.getElementById('atc');if(!el)return;const old=el.querySelector('.at-chips'),sl=old?old.scrollLeft:0;el.innerHTML=ATX.tab=='cw'?adminCW():ATX.tab=='stu'?atxStuHtml():atxTeaHtml();const nw=el.querySelector('.at-chips');if(nw){if(keep)nw.scrollLeft=sl;else atxCenter()}}
function atxRender(){const w=document.getElementById('atw');if(!w)return;w.innerHTML=atxBody();atxCenter()}
function atxSaveS(){const d=S.att[A.d]||{};let n=0;if(S.rules.abs)TASTU(S.students).filter(s=>s.cls==A.c&&d[s.id]=='A'&&!S.al[A.d+'_'+s.id]).forEach(s=>{sendMsg(s.id,'Absent alert',fill(TPL.abs[1],s));S.al[A.d+'_'+s.id]=1;n++});lg('Attendance saved: '+A.c);save();toast('Saved. '+n+' absent alerts ready in WhatsApp page')}
PG.attendance=function(){setTimeout(atxCenter,30);return'<div id="atw">'+atxBody()+'</div>'};
document.addEventListener('click',e=>{
const t=e.target.closest&&e.target.closest('[data-atm],[data-attab],[data-atcls],[data-atnav],[data-atall],[data-atsave],[data-attoday]');if(!t||!document.getElementById('atw'))return;
const d=t.dataset;
if(d.atm){const p=d.atm.split('|');(p[0]=='t'?atxTDay():atxDay())[p[1]]=p[2];if(p[0]!='t')ATXBY(p[1]);save();atxUpd(true);return}
if(d.attab){ATX.tab=d.attab;ATX.q='';atxRender();return}
if(d.atcls){A.c=d.atcls;atxUpd(false);return}
if(d.atnav){const s=atxSteps(),i=s.indexOf(A.c)+(+d.atnav);if(i>=0&&i<s.length){A.c=s[i];atxUpd(false);window.scrollTo&&scrollTo({top:Math.max(0,(document.querySelector('.at')||document.body).getBoundingClientRect().top+scrollY-12),behavior:'smooth'})}return}
if(d.atall){if(ATX.tab=='stu'){const day=atxDay();atxStu().filter(s=>s.cls==A.c).forEach(s=>{day[s.id]='P';ATXBY(s.id)})}else{const day=atxTDay(),q=ATX.q.trim().toLowerCase();S.staff.filter(s=>s.status=='Active'&&(!q||[s.name,s.role,s.subject].join(' ').toLowerCase().includes(q))).forEach(s=>day[s.id]='P')}save();atxUpd(true);return}
if(d.atsave){if(d.atsave=='s')atxSaveS();else{lg('Teacher attendance saved');save();toast('Teacher attendance saved')}return}
if(d.attoday){A.d=today();atxRender()}});
document.addEventListener('input',e=>{if(e.target.id=='atq'){ATX.q=e.target.value;atxUpd(false)}});
document.addEventListener('change',e=>{if(e.target.id=='atd'){A.d=e.target.value||today();atxRender()}});

/* v26: class filter chips */
H.cwf=function(k,id){CFS(k,id);draw();CFSCR()};
function CFSCR(){try{document.querySelectorAll('.cf-r').forEach(r=>{const b=r.querySelector('.cf-b.on');if(b&&r.scrollWidth>r.clientWidth)r.scrollLeft=Math.max(0,b.offsetLeft-(r.clientWidth-b.offsetWidth)/2)})}catch(e){}}

/* fees: monthly / yearly view switch + month/year/date filter */
(function(){function V(){return window.FEEV=window.FEEV||{mode:'month',year:'all',mon:'all',date:''}}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button[data-fv]');if(!b)return;e.preventDefault();var v=V(),k=b.dataset.fv;if(k=='mode')v.mode=b.dataset.v;else if(k=='reset'){v.year='all';v.mon='all';v.date=''}else if(b.dataset.v!=null)v[k]=b.dataset.v;try{draw()}catch(x){}});
document.addEventListener('change',function(e){var t=e.target;if(!t||!t.dataset||!t.dataset.fv||t.tagName=='BUTTON')return;V()[t.dataset.fv]=t.value;try{draw()}catch(x){}});})();

/* ===== Logins: Generate / Save keep the card where it is (no page jump) ===== */
;(function(){['lone','lsv'].forEach(n=>{const o=H[n];if(typeof o!='function')return;H[n]=function(k,id,b){
  const sel='[data-a="'+n+'"][data-k="'+k+'"][data-id="'+id+'"]',el=document.querySelector(sel),top=el?el.getBoundingClientRect().top:null,sy=window.scrollY,
  de=document.documentElement,bd=document.body;bd.style.minHeight=de.scrollHeight+'px';
  const r=o.apply(this,arguments);
  de.style.overflowAnchor='none';bd.style.overflowAnchor='none';const back=()=>{try{window.scrollTo({top:sy,behavior:'instant'})}catch(x){}};setTimeout(back,300);setTimeout(back,700);setTimeout(()=>{back();bd.style.minHeight='';bd.style.overflowAnchor='';de.style.overflowAnchor=''},1200);
  return r}})})();


/* ===== v34: Teacher class access (admin assigns classes; teacher sees only those) ===== */
function TENT(){try{const u=SES();if(!u||u.role!='employee')return null;const t=(S.staff||[]).find(x=>x.id==u.id);return t&&t.role=='Teacher'?t:null}catch(e){return null}}
function TEFF(t){const a=Array.isArray(t.acc)?t.acc.slice():[];(S.tt||[]).forEach(x=>{if(x.teacher==t.name&&x.cls&&a.indexOf(x.cls)<0)a.push(x.cls)});try{const l=rcStaffLbl(t);if(l&&a.indexOf(l)<0)a.push(l)}catch(e){}return a}
function TAC(){const t=TENT();return t?TEFF(t):null}
function TCOK(c){const a=TAC();return a===null||a.some(e=>e==c||String(e).indexOf(c+' - ')==0)}
function TSOK(s){const a=TAC();if(a===null)return true;const l=s.cls+(s.sec?' - '+String(s.sec).trim().toUpperCase():'');return a.some(e=>e==s.cls||e==l)}
function TSTU(l){return TAC()===null?l:l.filter(TSOK)}
function TCLX(l){return TAC()===null?l:l.filter(TCOK)}
function TROW(k,r){if(TAC()===null)return true;if(k=='students')return TSOK(r);if(k=='exams'||k=='fees'){const t=(S.students||[]).find(x=>x.id==r.sid);return!!t&&TSOK(t)&&(k=='fees'||TFULLS(t)||TSUBOK(t,r.subject))}if(k=='adm')return TCOK(r.cls);if(k=='timetable')return TCOK(r.cls)&&(TFULLC(r.cls)||String(r.teacher)==String((TENT()||{}).name));return true}
function TNONE(w){return`<div class="card em" style="margin-top:14px"><h3>${esc(w||'Classes')}</h3><p class="mu">No class is assigned to you yet. Please ask the admin to give you class access.</p></div>`}
function TLBLOK(l){const a=TAC();return a===null||a.some(e=>e==l||String(l).indexOf(e+' - ')==0)}

/* class pickers inside forms: teacher only gets own classes */
{const _f=form;form=function(){const r=_f.apply(this,arguments);try{if(TAC()!==null){const m=$('#md');m.querySelectorAll('select[name="cls"]').forEach(sel=>{[...sel.options].forEach(o=>{if(!TCOK(o.value))o.remove()})})}}catch(e){}return r}}
/* class list for fee/homework/timetable chips */
{const _c=CLSLIST;CLSLIST=function(){return TCLX(_c.apply(this,arguments))}}
/* report cards */
{const _l=rcLabels;rcLabels=function(){return TAC()===null?_l.apply(this,arguments):_l.apply(this,arguments).filter(TLBLOK)}}
{const _g=rcCfg;rcCfg=function(){const c=_g.apply(this,arguments);if(TAC()!==null){const L=rcLabels();if(L.length&&L.indexOf(c.cls)<0)c.cls=L[0]}return c}}
{const _p=rcPage;rcPage=function(){if(TAC()!==null&&!rcLabels().length)return TNONE('Report cards');return _p.apply(this,arguments)}}
/* admin: give classes to a teacher */
H.tacc=function(k,id){const t=S.staff.find(x=>x.id==id);if(!t)return;const m=$('#md');m.hidden=false;
const cls=CLSLIST(),sec={};S.students.forEach(x=>{if(x.sec){const z=String(x.sec).trim().toUpperCase();(sec[x.cls]=sec[x.cls]||new Set()).add(z)}});
const acc=Array.isArray(t.acc)?t.acc:[],ct=(function(){try{return rcStaffLbl(t)}catch(e){return''}})();
m.innerHTML=`<form class="mb"><h3>Class access: ${esc(t.name)}</h3><p class="mu">Tick the classes this teacher can use. The teacher will see only these classes in Students, Attendance, Marks, Homework, Report cards and Timetable.${ct?' <b>'+esc(ct)+'</b> is always included because this teacher is its class teacher.':''}</p><div style="display:flex;flex-direction:column;gap:6px;max-height:55vh;overflow:auto;margin:8px 0 14px">${cls.map(c=>{const on=acc.indexOf(c)>-1,ss=[...(sec[c]||[])].sort();return`<div style="border:1px solid var(--ln);border-radius:10px;padding:8px 10px"><label style="display:flex;gap:8px;align-items:center;margin:0"><input type="checkbox" class="tc-c" value="${esc(c)}" style="width:auto;margin:0"${on?' checked':''}> <b>${esc(c)}</b> <span class="mu">all sections</span></label>${ss.length?`<div style="display:flex;gap:12px;flex-wrap:wrap;margin:6px 0 0 26px">${ss.map(z=>{const v=c+' - '+z;return`<label style="display:flex;gap:6px;align-items:center;margin:0"><input type="checkbox" class="tc-s" data-c="${esc(c)}" value="${esc(v)}" style="width:auto;margin:0"${on||acc.indexOf(v)>-1?' checked':''}${on?' disabled':''}> Section ${esc(z)}</label>`}).join('')}</div>`:''}</div>`}).join('')||'<p class="em">No classes yet.</p>'}</div><div class="ra"><button type="button" class="bt gh" data-a="close">Cancel</button><button class="bt">Save access</button></div></form>`;
const f=m.querySelector('form');
f.addEventListener('change',e=>{const x=e.target;if(x.classList.contains('tc-c')){f.querySelectorAll('.tc-s').forEach(b=>{if(b.dataset.c==x.value){b.checked=x.checked;b.disabled=x.checked}})}});
f.onsubmit=e=>{e.preventDefault();const out=[];f.querySelectorAll('.tc-c:checked').forEach(b=>out.push(b.value));f.querySelectorAll('.tc-s:checked').forEach(b=>{if(out.indexOf(b.dataset.c)<0)out.push(b.value)});t.acc=out;m.hidden=true;lg('Class access set: '+t.name+' ('+(out.join(', ')||'none')+')');try{save()}catch(x){}toast('Class access saved for '+t.name);draw()}};
/* staff table: show access + button */
{const c=C.staff,i=c.cols.findIndex(x=>x[0]=='cls');c.cols.splice(i+1,0,['acc','Class access',(v,r)=>{if(r.role!='Teacher')return'-';const a=TEFF(r);return a.length?esc(a.join(', ')):'<span class="mu">None</span>'}]);c.x=(c.x||[]).concat([['Class access','tacc',r=>r.role=='Teacher']])}
/* timetable list: class filter chips limited to the teacher's classes */
{const _cr=crud;crud=function(k){if(k=='timetable'){const c=C.timetable;if(!c._f0)c._f0=c.flt;if(TAC()!==null){const ks=Object.keys(c._f0).filter(n=>n=='All'||TCOK(n));c.flt=Object.fromEntries(ks.map(n=>[n,c._f0[n]]));if(!c.flt[FL.timetable]||FL.timetable=='All')FL.timetable=ks.filter(n=>n!='All')[0]||'All'}else c.flt=c._f0}return _cr.apply(this,arguments)}}


/* ===== v35: class teacher = whole class; other classes = own subjects only; attendance only where admin allows ===== */
function TCT(t){try{return rcStaffLbl(t)}catch(e){return''}}
function TFULLS(s){const t=TENT();if(!t)return true;const ct=TCT(t);return!!ct&&(ct==s.cls||ct==scl(s)||(!String(s.sec||'').trim()&&ct.indexOf(s.cls+' - ')==0))}
function TFULLC(c){const t=TENT();if(!t)return true;const ct=TCT(t);return!!ct&&(ct==c||ct.indexOf(c+' - ')==0)}
function TFCLX(l){return TENT()?l.filter(TFULLC):l}
function TMINE(){const t=TENT();return t?String(t.subject||'').split(/[,&]/).map(v=>v.trim()).filter(Boolean):null}
function TPER(t,c){return[...new Set((S.tt||[]).filter(x=>x.cls==c&&x.teacher==t.name&&x.subject).map(x=>x.subject))]}
function TSUBSFOR(c){const t=TENT();if(!t)return[];const p=TPER(t,c);return p.length?p:TMINE()}
function TSUBOK(s,sub){const t=TENT();if(!t||TFULLS(s))return true;return TSUBSFOR(s.cls).map(v=>v.toLowerCase()).indexOf(String(sub||'').trim().toLowerCase())>-1}
function TATT(s){const t=TENT();if(!t||TFULLS(s))return true;if(!TSOK(s))return false;return(Array.isArray(t.attc)?t.attc:[]).some(e=>e==s.cls||e==scl(s))}
function TASTU(l){return TENT()?l.filter(TATT):l}
/* admin window: classes, attendance right per class; subjects come from the teacher's Subject field */
H.tacc=function(k,id){const t=S.staff.find(x=>x.id==id);if(!t)return;const m=$('#md');m.hidden=false;
const cls=CLSLIST(),sec={};S.students.forEach(x=>{if(x.sec){const z=String(x.sec).trim().toUpperCase();(sec[x.cls]=sec[x.cls]||new Set()).add(z)}});
const acc=Array.isArray(t.acc)?t.acc:[],att=Array.isArray(t.attc)?t.attc:[],ct=TCT(t),subs=String(t.subject||'').split(/[,&]/).map(v=>v.trim()).filter(Boolean);
const row=(v,lab,cl,on,at,dis,ind)=>`<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;${ind?'margin:6px 0 0 26px':''}"><label style="display:flex;gap:8px;align-items:center;margin:0;flex:1;min-width:150px"><input type="checkbox" class="${cl}" data-v="${esc(v)}" style="width:auto;margin:0"${on?' checked':''}${dis?' disabled':''}> ${lab}</label><label style="display:flex;gap:6px;align-items:center;margin:0" class="mu"><input type="checkbox" class="${cl=='tc-c'?'ta-c':'ta-s'}" data-v="${esc(v)}" style="width:auto;margin:0"${at?' checked':''}${dis&&cl=='tc-s'?' disabled':''}> Attendance</label></div>`;
m.innerHTML=`<form class="mb"><h3>Teacher access: ${esc(t.name)}</h3><p class="mu"><b>Subjects:</b> ${subs.length?esc(subs.join(', ')):'none set (add them in Edit staff &rarr; Subject)'}<br>${ct?'<b>Class teacher of '+esc(ct)+'</b>: manages that whole class (students, attendance, all subjects, report card).<br>':''}In the other classes you tick, she sees only her own subjects. She takes attendance there only if you tick Attendance.</p><div style="display:flex;flex-direction:column;gap:6px;max-height:50vh;overflow:auto;margin:8px 0 14px">${cls.map(c=>{const full=ct==c,on=full||acc.indexOf(c)>-1,ss=[...(sec[c]||[])].sort();return`<div style="border:1px solid var(--ln);border-radius:10px;padding:8px 10px">${row(c,'<b>'+esc(c)+'</b> <span class="mu">all sections'+(full?' &middot; class teacher':'')+'</span>','tc-c',on,full||att.indexOf(c)>-1,false,false)}${ss.map(z=>{const v=c+' - '+z,fs=ct==v;return row(v,'Section '+esc(z)+(fs?' <span class="mu">&middot; class teacher</span>':''),'tc-s',on||fs||acc.indexOf(v)>-1,fs||on&&att.indexOf(c)>-1||att.indexOf(v)>-1,on||fs,true)}).join('')}</div>`}).join('')||'<p class="em">No classes yet.</p>'}</div><div class="ra"><button type="button" class="bt gh" data-a="close">Cancel</button><button class="bt">Save access</button></div></form>`;
const f=m.querySelector('form');
f.addEventListener('change',e=>{const x=e.target;if(x.classList.contains('tc-c')){f.querySelectorAll('.tc-s').forEach(b=>{if(b.dataset.v.indexOf(x.dataset.v+' - ')==0){b.checked=x.checked;b.disabled=x.checked}});if(!x.checked){const a=f.querySelector('.ta-c[data-v="'+x.dataset.v+'"]');if(a)a.checked=false}}if(x.classList.contains('ta-c')){f.querySelectorAll('.ta-s').forEach(b=>{if(b.dataset.v.indexOf(x.dataset.v+' - ')==0){b.checked=x.checked}})}});
f.onsubmit=e=>{e.preventDefault();const acc2=[],att2=[];f.querySelectorAll('.tc-c:checked').forEach(b=>acc2.push(b.dataset.v));f.querySelectorAll('.tc-s:checked').forEach(b=>{const c=b.dataset.v.split(' - ')[0];if(acc2.indexOf(c)<0)acc2.push(b.dataset.v)});
f.querySelectorAll('.ta-c:checked').forEach(b=>{if(acc2.indexOf(b.dataset.v)>-1)att2.push(b.dataset.v)});f.querySelectorAll('.ta-s:checked').forEach(b=>{const c=b.dataset.v.split(' - ')[0];if(acc2.indexOf(b.dataset.v)>-1&&att2.indexOf(c)<0)att2.push(b.dataset.v)});
t.acc=acc2;t.attc=att2;m.hidden=true;lg('Teacher access set: '+t.name);try{save()}catch(x){}toast('Access saved for '+t.name);draw()}};
/* staff table column */
{const c=C.staff,i=c.cols.findIndex(x=>x[0]=='acc');if(i>-1)c.cols[i]=['acc','Class access',(v,r)=>{if(r.role!='Teacher')return'-';const ct=TCT(r),a=(Array.isArray(r.acc)?r.acc:[]).filter(e=>e!=ct),att=Array.isArray(r.attc)?r.attc:[];const parts=[];if(ct)parts.push('<b>'+esc(ct)+'</b> (class teacher)');a.forEach(e=>parts.push(esc(e)+(att.indexOf(e)>-1?' +att':'')));return parts.length?parts.join('<br>'):'<span class="mu">None</span>'}]}
/* hide Attendance menu if the teacher has no attendance right */
{const _nv=nav;nav=function(u){const L=_nv.apply(this,arguments);try{if(TAC()!==null&&!S.students.some(TATT))return L.filter(x=>x[0]!='attendance')}catch(e){}return L}}
/* teacher portal: my classes and subjects */
{const _pm=PG.me;PG.me=function(){let h=_pm.apply(this,arguments);const t=TENT();if(!t||typeof h!='string')return h;const ct=TCT(t),subs=TMINE(),att=Array.isArray(t.attc)?t.attc:[],a=TEFF(t);
const rows=a.map(e=>{const full=e==ct;return`<div class="cb cb2"><b class="cb-n">${esc(e)}</b><div class="cb-c">${full?'<em class="cb-ct">Class teacher &middot; whole class</em>':(subs.length?subs.map(x=>'<em>'+esc(x)+'</em>').join(''):'<em class="cb-no">No subject</em>')+(att.indexOf(e)>-1||att.indexOf(String(e).split(' - ')[0])>-1?'<em class="cb-at">Attendance</em>':'')}</div></div>`}).join('')||'<p class="em">No class is assigned to you yet. Please ask the admin to give you class access.</p>';
return h+`<div class="card" style="margin-top:12px"><h3>My classes and subjects</h3>${subs.length?'<p class="mu" style="margin:4px 0 8px">Subjects: '+esc(subs.join(', '))+'</p>':''}${rows}</div>`}}


/* ===== v36: classes/subjects come from the timetable periods; complaints go to teachers of the child's class ===== */
function TCTOF(t,c){const ct=TCT(t),k=(S.students||[]).find(x=>x.id==c.sid);return!!(ct&&k&&(ct==k.cls||ct==scl(k)))}
cmFill=function(){const k=+$('#cmk').value,kid=S.students.find(s=>s.id==k)||{},lbl=kid.cls?scl(kid):'';
const inf=t=>{const ct=TCT(t),isCT=!!ct&&(ct==kid.cls||ct==lbl),subs=TPER(t,kid.cls);return{isCT,subs,rel:isCT||subs.length>0}};
let L=cmTeachers().map(t=>({t,i:inf(t)}));const rel=L.filter(x=>x.i.rel);if(rel.length)L=rel;
L.sort((a,b)=>(b.i.isCT-a.i.isCT)||String(a.t.name).localeCompare(b.t.name));
$('#cmt').innerHTML=L.map(x=>`<option value="${x.t.id}">${esc(x.t.name)}${x.i.isCT?' (class teacher)':x.i.subs.length?' ('+esc(x.i.subs.join(', '))+')':''}</option>`).join('')||'<option value="">No teachers added</option>';$('#cmtw').style.display=$('#cmto').value=='admin'?'none':''};
/* my classes card: subjects per class */
{const _pm=PG.me;PG.me=function(){let h=_pm.apply(this,arguments);const t=TENT();if(!t||typeof h!='string')return h;if(h.indexOf('My classes and subjects')<0)return h;
const ct=TCT(t),all=[...new Set((TMINE()||[]).concat((S.tt||[]).filter(x=>x.teacher==t.name).map(x=>x.subject)).filter(Boolean))],att=Array.isArray(t.attc)?t.attc:[];
const rows=TEFF(t).map(e=>{const base=String(e).split(' - ')[0],full=e==ct;return`<div class="cb cb2"><b class="cb-n">${esc(e)}</b><div class="cb-c">${full?'<em class="cb-ct">Class teacher &middot; whole class</em>':(TSUBSFOR(base).length?TSUBSFOR(base).map(x=>'<em>'+esc(x)+'</em>').join(''):'<em class="cb-no">No subject</em>')+(att.indexOf(e)>-1||att.indexOf(base)>-1?'<em class="cb-at">Attendance</em>':'')}</div></div>`}).join('')||'<p class="em">No class is assigned to you yet. Please ask the admin to give you class access.</p>';
return h.replace(/<div class="card" style="margin-top:12px"><h3>My classes and subjects<\/h3>[\s\S]*$/,`<div class="card" style="margin-top:12px"><h3>My classes and subjects</h3>${all.length?'<p class="mu" style="margin:4px 0 8px">Subjects: '+esc(all.join(', '))+'</p>':''}${rows}<p class="mu" style="margin:8px 0 0">Classes where you have periods in the timetable are added automatically.</p></div>`)}}
/* admin window: show classes that come from timetable periods */
{const _t=H.tacc;H.tacc=function(k,id){_t.apply(this,arguments);try{const t=S.staff.find(x=>x.id==id),m=$('#md');if(!t||m.hidden)return;m.querySelectorAll('.tc-c').forEach(b=>{const p=TPER(t,b.dataset.v);if(p.length){b.checked=true;b.disabled=true;m.querySelectorAll('.tc-s').forEach(z=>{if(z.dataset.v.indexOf(b.dataset.v+' - ')==0){z.checked=true;z.disabled=true}});const l=b.closest('label');if(l)l.insertAdjacentHTML('beforeend',' <span class="mu">&middot; periods: '+esc(p.join(', '))+'</span>')}});const pp=m.querySelector('p.mu');if(pp)pp.insertAdjacentHTML('beforeend','<br>Classes where she has periods in the Timetable are added automatically, with the subject of those periods.')}catch(e){}}}

/* ===== v40: Fee Management dashboard (student-wise, automatic status, filters, history) ===== */
(function(){
const FX={q:'',st:'All',m:'',y:'',pd:'',dd:'',lim:60};
const MS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const stuOf=id=>(S.students||[]).find(x=>x.id==id)||null;
const amt=r=>+r.amount||0, pdd=r=>+r.paid||0, rem=r=>Math.max(0,amt(r)-pdd(r));
const valid=r=>amt(r)>0||pdd(r)>0||(+r.disc||0)>0;
/* status is always calculated from the record, so it can never go out of date */
const st3=r=>(pdd(r)>0||(+r.disc||0)>0)&&pdd(r)>=amt(r)?'Paid':pdd(r)>0?'Partial':'Unpaid';
const ymOf=r=>{const d=String(r.due||'');if(/^\d{4}-\d{2}/.test(d))return d.slice(0,7);const t=String(r.month||''),m=t.match(/([A-Za-z]{3})[a-z]*\.?\s*(20\d\d)/);if(m){const i=MS.findIndex(x=>x.toLowerCase()==m[1].toLowerCase());if(i>=0)return m[2]+'-'+String(i+1).padStart(2,'0')}const y=t.match(/20\d\d/);return y?y[0]+'-01':''};
const planOf=r=>r.plan||(/year|annual|session|^\s*20\d\d\s*-\s*\d{2,4}\s*$/i.test(String(r.month||''))?'Yearly':'Monthly');
const paysOf=r=>(S.pays||[]).filter(p=>p.fid==r.id);
const lastPay=r=>{const L=paysOf(r).map(p=>String(p.date||'')).filter(Boolean).sort();return L.length?L[L.length-1]:''};
const isLate=r=>rem(r)>0&&r.due&&String(r.due)<today();
const tag=s=>`<span class="fm-tg ${s=='Paid'?'p':s=='Partial'?'o':'u'}">${s}</span>`;
const inits=n=>String(n||'?').trim().split(/\s+/).slice(0,2).map(x=>x.charAt(0).toUpperCase()).join('');
const plural=(n,w)=>n+' '+w+(n==1?'':'s');

function baseRows(){
  const q=FX.q.trim().toLowerCase();
  return (S.fees||[]).filter(r=>{
    if(!valid(r)||!CWF('fees',r))return false;
    if(FXX?!r.extra:!!r.extra)return false;
    const ym=ymOf(r);
    if(FX.y&&ym.slice(0,4)!=FX.y)return false;
    if(FX.m&&ym.slice(5,7)!=FX.m)return false;
    if(FX.dd&&String(r.due||'').slice(0,10)!=FX.dd)return false;
    if(FX.pd&&!paysOf(r).some(p=>String(p.date||'').slice(0,10)==FX.pd))return false;
    if(q){const s=stuOf(r.sid)||{};const hay=[s.name,s.adm,s.roll,s.guardian,s.cls,r.month,planOf(r)].join(' ').toLowerCase();if(!hay.includes(q))return false}
    return true;
  });
}
function agg(rows,st){
  const L=rows.filter(r=>st3(r)==st),ids=new Set(L.map(r=>r.sid));
  return{n:L.length,stu:ids.size,paid:sum(L,pdd),bal:sum(L,rem),tot:sum(L,amt)};
}
function yearsList(){
  const y=new Set([today().slice(0,4)]);
  (S.fees||[]).forEach(r=>{const v=ymOf(r).slice(0,4);if(v)y.add(v)});
  if(FX.y)y.add(FX.y);
  return [...y].sort().reverse();
}
const ICO={Paid:'fee',Partial:'fin',Unpaid:'adm'};
function cards(rows){
  const defs=[['Paid','Total Paid Amount','p'],['Partial','Total Partially Paid Amount','o'],['Unpaid','Total Unpaid Amount','u']];
  const out=defs.map(([s,t,c])=>{
    const a=agg(rows,s);if(!a.n)return'';
    const v=s=='Paid'?a.paid:s=='Partial'?a.paid:a.bal;
    const sub=s=='Partial'?`Remaining ${money(a.bal)}`:s=='Unpaid'?`${plural(a.n,'pending fee')}`:`${plural(a.n,'fee record')}`;
    return`<button type="button" class="fm-k ${c}${FX.st==s?' fm-on':''}" data-a="fxst" data-id="${s}"><span class="fm-ki">${ic(ICO[s])}</span><span class="fm-kt">${t}</span><b class="fm-kn">${money(v)}</b><span class="fm-ks"><u>${plural(a.stu,'student')}</u><em>${sub}</em></span></button>`}).join('');
  return out?`<div class="fm-kg">${out}</div>`:'';
}
function strip(rows){
  const b=sum(rows,amt),c=sum(rows,pdd),p=sum(rows,rem),pc=b?Math.round(Math.min(c,b)/b*100):0;
  return`<div class="card fm-sm"><div class="fm-sm3"><div><span>Total billed</span><b>${money(b)}</b></div><div><span>Collected</span><b class="fm-g">${money(c)}</b></div><div><span>Pending</span><b class="fm-r">${money(p)}</b></div></div><div class="fm-bar" title="${pc}% collected"><i style="width:${pc}%"></i></div><small>${pc}% of billed fees collected${FX.y||FX.m||FX.pd||FX.dd||FX.q?' in this view':''}</small></div>`;
}
function unpaidPanel(rows){
  const by={};
  rows.filter(r=>st3(r)=='Unpaid').forEach(r=>{(by[r.sid]=by[r.sid]||[]).push(r)});
  const L=Object.keys(by).map(id=>{const rs=by[id].slice().sort((a,b)=>String(a.due||'').localeCompare(String(b.due||'')));return{s:stuOf(id),rs,b:sum(rs,rem),first:rs[0],late:rs.some(isLate)}}).sort((a,b)=>b.b-a.b);
  if(!L.length)return`<div class="fm-ok"><span>${ic('fee')}</span><div><b>No Unpaid Fees</b><small>Every fee in this view has at least a payment on it.</small></div></div>`;
  return`<div class="card fm-up"><div class="fm-uph"><h3>Unpaid students</h3><span class="fm-cnt">${L.length}</span><button type="button" class="fm-lk" data-a="fxst" data-id="Unpaid">View all</button></div><div class="fm-ul">${L.slice(0,6).map(x=>`<div class="fm-ur"><span class="fm-av">${esc(inits(x.s&&x.s.name))}</span><div class="fm-un"><button type="button" class="fm-nm" data-a="fhist" data-id="${x.first.sid}">${esc(x.s?x.s.name:'Unknown')}</button><small>${esc(x.s?x.s.cls:'')} &middot; ${plural(x.rs.length,'pending fee')}${x.late?' &middot; <em class="fm-od">Overdue</em>':''}</small></div><b class="fm-ub">${money(x.b)}</b><button type="button" class="fm-b pri" data-a="col" data-k="fees" data-id="${x.first.id}">Collect</button></div>`).join('')}</div>${L.length>6?`<p class="fm-more">+ ${L.length-6} more unpaid students. Use "View all".</p>`:''}</div>`;
}
function acts(r){
  return`<button type="button" class="fm-b hist" data-a="fhist" data-id="${r.sid}">History</button>${rem(r)>0?`<button type="button" class="fm-b pri" data-a="col" data-k="fees" data-id="${r.id}">Collect</button>`:''}${rem(r)>0||(+r.disc||0)>0?`<button type="button" class="fm-b" data-a="dsc" data-k="fees" data-id="${r.id}">Discount</button>`:''}${pdd(r)>0?`<button type="button" class="fm-b" data-a="rec" data-k="fees" data-id="${r.id}">Receipt</button>`:''}<button type="button" class="fm-b" data-ch="one" data-id="${r.id}">Challan</button>${rem(r)>0?`<button type="button" class="fm-b" data-a="chsend" data-id="${r.id}">Send</button>`:''}${r.extra?`<button type="button" class="fm-b" data-a="xprint" data-id="${r.sid}">Print list</button>`:''}<button type="button" class="fm-b" data-a="edit" data-k="fees" data-id="${r.id}">Edit</button><button type="button" class="fm-b dng" data-a="del" data-k="fees" data-id="${r.id}">Delete</button>`;
}
function table(rows){
  const L=rows.slice().sort((a,b)=>String(b.due||'').localeCompare(String(a.due||''))||sn(a.sid).localeCompare(sn(b.sid)));
  if(!L.length)return`<div class="card fm-em">No fee records match this selection.</div>`;
  const V=L.slice(0,FX.lim),s=sum(L,amt),p=sum(L,pdd),b=sum(L,rem);
  const trs=V.map(r=>{const t=stuOf(r.sid)||{},sx=st3(r),lp=lastPay(r);
    return`<tr><td class="fm-s"><button type="button" class="fm-nm" data-a="fhist" data-id="${r.sid}">${esc(t.name||'Unknown')}</button><small>${esc(t.cls||'')}${t.roll?' &middot; Roll '+esc(t.roll):''}</small></td><td>${esc(r.month)}<small>${r.extra?esc(r.xt&&r.xt!=r.month?r.xt:'One-time fee'):planOf(r)+' plan'}</small>${(+r.disc||0)>0?`<small style="color:#16a34a;font-weight:600">Discount ${money(r.disc)}${r.dwhy?' - '+esc(r.dwhy):''}</small>`:''}</td><td class="fm-n">${money(amt(r))}</td><td class="fm-n fm-g">${money(pdd(r))}</td><td class="fm-n ${rem(r)?'fm-r':''}">${money(rem(r))}</td><td>${lp?fmtD(lp):'-'}</td><td>${r.due?fmtD(r.due):'-'}${isLate(r)?'<small class="fm-od">Overdue</small>':''}</td><td>${tag(sx)}</td><td class="fm-ac">${acts(r)}</td></tr>`}).join('');
  const cds=V.map(r=>{const t=stuOf(r.sid)||{},sx=st3(r),lp=lastPay(r);
    return`<div class="fm-c ${sx=='Paid'?'p':sx=='Partial'?'o':'u'}"><div class="fm-ch"><div><button type="button" class="fm-nm" data-a="fhist" data-id="${r.sid}">${esc(t.name||'Unknown')}</button><small>${esc(t.cls||'')}${t.roll?' &middot; Roll '+esc(t.roll):''}</small></div>${tag(sx)}</div><div class="fm-kv"><div><span>${r.extra?'Fee':'Fee month'}</span><b>${esc(r.month)}</b></div><div><span>${r.extra?'Type':'Plan'}</span><b>${r.extra?esc(r.xt&&r.xt!=r.month?r.xt:'One-time fee'):planOf(r)}</b></div>${(+r.disc||0)>0?`<div class="fm-w"><span>Discount</span><b class="fm-g">${money(r.disc)}</b></div>`:''}<div><span>Total fee</span><b>${money(amt(r))}</b></div><div><span>Paid</span><b class="fm-g">${money(pdd(r))}</b></div><div><span>Remaining</span><b class="${rem(r)?'fm-r':''}">${money(rem(r))}</b></div><div><span>Payment date</span><b>${lp?fmtD(lp):'-'}</b></div><div class="fm-w"><span>Due date</span><b>${r.due?fmtD(r.due):'-'}${isLate(r)?' <em class="fm-od">Overdue</em>':''}</b></div></div><div class="fm-ca">${acts(r)}</div></div>`}).join('');
  return`<div class="card fm-tc"><div class="fm-th"><h3>Student fee records</h3><span class="fm-cnt">${L.length}</span><small>Total ${money(s)} &middot; Paid ${money(p)} &middot; Remaining ${money(b)}</small></div><div class="fm-tw"><table class="fm-t"><thead><tr><th>Student</th><th>${FXX?'Fee':'Fee month'}</th><th class="fm-n">Total fee</th><th class="fm-n">Paid</th><th class="fm-n">Remaining</th><th>Payment date</th><th>Due date</th><th>Status</th><th></th></tr></thead><tbody>${trs}</tbody></table></div><div class="fm-cl">${cds}</div>${L.length>V.length?`<div class="fm-mw"><button type="button" class="fm-b pri" data-a="fxmore">Show more (${L.length-V.length} left)</button></div>`:''}</div>`;
}
function body(){
  const rows=baseRows();
  const chips=['All','Paid','Unpaid','Partial'].map(s=>{const n=s=='All'?rows.length:rows.filter(r=>st3(r)==s).length;return`<button type="button" class="fm-ch2 ${s==FX.st?'fm-on':''} ${s=='Paid'?'p':s=='Unpaid'?'u':s=='Partial'?'o':''}" data-a="fxst" data-id="${s}">${s}<i>${n}</i></button>`}).join('');
  if(!rows.length)return`<div class="fm-chips">${chips}</div><div class="card fm-em">No fee records found${(FX.q||FX.m||FX.y||FX.pd||FX.dd)?' for this selection. Try clearing the filters.':' yet. '+(FXX?'Use "Add extra fees" to start.':'Use "Generate monthly challans" or "New fee" to start.')}</div>`;
  const shown=FX.st=='All'?rows:rows.filter(r=>st3(r)==FX.st);
  return strip(rows)+cards(rows)+unpaidPanel(rows)+`<div class="fm-chips">${chips}</div>`+table(shown);
}
function page(){
  const yrs=yearsList();
  const opt=(v,l,c)=>`<option value="${v}"${v==c?' selected':''}>${l}</option>`;
  const any=FX.q||FX.m||FX.y||FX.pd||FX.dd||FX.st!='All';
  return`<div class="fm"><div class="card fm-hd"><div><h3>Fee collection</h3><p>Student-wise fees with automatic Paid, Unpaid and Partial status. Late fine of ${money(S.set.fine)} is added automatically on overdue payments.</p></div><div class="fm-ha"><button type="button" class="bt blue" data-a="gen">${ic('plus')}Generate monthly challans</button><button type="button" class="bt o" data-a="geny"><i class="fmi"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg></i>Generate yearly challans</button><button type="button" class="bt o" data-a="chsall"><i class="fmi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg></i>Send challans to parents</button><button type="button" class="bt o" data-a="struct"><i class="fmi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg></i>Class-wise fee structure</button><button type="button" class="bt o" data-a="add" data-k="fees">${ic('plus')}<i class="fmi"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg></i>New fee</button><button type="button" class="bt o" data-ch="setup"><i class="fmi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="9" rx="2"/><path d="M7 15h10v6H7z"/></svg></i>Challan setup</button><button type="button" class="bt o" data-a="chrec" data-id=""><i class="fmi"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg></i>Challan records</button><button type="button" class="bt o" data-fcp="1"><i class="fmi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="9" rx="2"/><path d="M7 15h10v6H7z"/></svg></i>Print challans</button></div></div>${CWCHIPS('fees')}<div class="card fm-fl"><div class="se fm-se">${ic('srch')}<input type="search" data-fxq="1" placeholder="Search student name, roll no, class..." value="${esc(FX.q)}" autocomplete="off"></div><label class="fm-f"><span>Month</span><select data-fx="m">${opt('','All months',FX.m)}${MN.map((n,i)=>opt(String(i+1).padStart(2,'0'),n,FX.m)).join('')}</select></label><label class="fm-f"><span>Year</span><select data-fx="y">${opt('','All years',FX.y)}${yrs.map(y=>opt(y,y,FX.y)).join('')}</select></label><label class="fm-f"><span>Payment date</span><input type="date" data-fx="pd" value="${esc(FX.pd)}"></label><label class="fm-f"><span>Due date</span><input type="date" data-fx="dd" value="${esc(FX.dd)}"></label>${any?`<button type="button" class="fm-b clr" data-a="fxclr">Clear filters</button>`:''}</div><div id="fxres">${body()}</div></div>`;
}
PG.fees=function(){FXX=false;return page()};
PG.xfees=function(){FXX=true;let h=page();
h=h.replace(/<h3>Fee collection<\/h3><p>[\s\S]*?<\/p>/,'<h3>Extra fees</h3><p>Security, stationery, uniform, books and other one-time fees. These are kept separate from the monthly fees.</p>');
h=h.replace(/<div class="fm-ha">[\s\S]*?<\/div>/,'<div class="fm-ha"><button type="button" class="bt blue" data-a="xadd">'+ic('plus')+'Add extra fees</button><button type="button" class="bt o" data-a="xprint"><i class="fmi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="9" rx="2"/><path d="M7 15h10v6H7z"/></svg></i>Print fee list</button><button type="button" class="bt o" data-fcp="1"><i class="fmi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="9" rx="2"/><path d="M7 15h10v6H7z"/></svg></i>Print challans</button></div>');
h=h.replace('<div class="fm">','<div class="fm fm-x">');
return h};

/* ---- Extra fees: printable fee list with school logo ---- */
function xDoc(groups){
  const th=S.set.theme||{},logo=th.logo||'',sch=esc(S.set.name||'School');
  const css='@page{size:A4;margin:12mm}*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#111;font-size:11pt;margin:0}.pg{page-break-after:always}.pg:last-child{page-break-after:auto}.hd{display:flex;align-items:center;gap:14px;border-bottom:2px solid #111;padding-bottom:10px;margin-bottom:12px}.hd img{height:20mm;max-width:40mm;object-fit:contain}.hd h1{margin:0;font-size:18pt}.hd p{margin:3px 0 0;font-size:11pt;letter-spacing:1px;font-weight:700}table{width:100%;border-collapse:collapse;margin-top:10px}th,td{border:1px solid #444;padding:6px 8px;text-align:left}th{background:#eee}.n{text-align:right}table.m td{border:0;padding:3px 6px}.tt td{font-weight:700;background:#f3f3f3}.sg{display:flex;justify-content:space-between;margin-top:50px}.sg div{border-top:1px solid #111;width:40%;text-align:center;padding-top:4px;font-size:10pt}.nt{margin-top:14px;font-size:9.5pt;color:#444}';
  const pages=groups.map(g=>{
    const s=g.s||{},rs=g.rs,hasD=rs.some(r=>(+r.disc||0)>0);
    const gross=r=>amt(r)+(+r.disc||0);
    const trs=rs.map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r.month)}</td><td>${r.due?esc(fmtD(r.due)):'-'}</td><td class="n">${money(gross(r))}</td>${hasD?`<td class="n">${money(+r.disc||0)}</td>`:''}<td class="n">${money(amt(r))}</td><td class="n">${money(pdd(r))}</td><td class="n">${money(rem(r))}</td></tr>`).join('');
    const tot=`<tr class="tt"><td colspan="3">Total</td><td class="n">${money(sum(rs,gross))}</td>${hasD?`<td class="n">${money(sum(rs,r=>+r.disc||0))}</td>`:''}<td class="n">${money(sum(rs,amt))}</td><td class="n">${money(sum(rs,pdd))}</td><td class="n">${money(sum(rs,rem))}</td></tr>`;
    return `<div class="pg"><div class="hd">${logo?`<img src="${logo}" alt="">`:''}<div><h1>${sch}</h1><p>EXTRA FEES LIST</p></div></div>
<table class="m"><tr><td><b>Student</b></td><td>${esc(s.name||'')}</td><td><b>Adm No</b></td><td>${esc(s.adm||'-')}</td></tr><tr><td><b>Class</b></td><td>${esc((s.cls||'')+(s.sec?' - '+s.sec:''))}</td><td><b>Father / Guardian</b></td><td>${esc(s.guardian||'-')}</td></tr><tr><td><b>Date</b></td><td>${esc(fmtD(today()))}</td><td></td><td></td></tr></table>
<table><thead><tr><th>#</th><th>Fee</th><th>Due date</th><th class="n">Fee</th>${hasD?'<th class="n">Discount</th>':''}<th class="n">Payable</th><th class="n">Paid</th><th class="n">Balance</th></tr></thead><tbody>${trs}${tot}</tbody></table>
<p class="nt">Please pay the balance by the due date. This list shows only the extra fees (security, stationery, uniform and similar). Monthly fees are billed separately.</p>
<div class="sg"><div>Accountant</div><div>Parent / Guardian</div></div></div>`}).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>Extra fees list</title><style>${css}</style></head><body>${pages}</body></html>`;
}
function xPrint(html){
  const old=document.getElementById('xpv');if(old)old.remove();
  const ov=document.createElement('div');ov.id='xpv';
  ov.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,.62);display:flex;flex-direction:column;padding:10px;gap:8px';
  const bar=document.createElement('div');
  bar.style.cssText='display:flex;gap:8px;align-items:center;flex-wrap:wrap;background:#fff;border-radius:14px;padding:10px 12px;box-shadow:0 8px 24px rgba(0,0,0,.25)';
  bar.innerHTML='<b style="flex:1 1 140px;font-size:15px">Extra fees list</b><button type="button" class="bt" data-xp="print">Print / Save PDF</button><button type="button" class="bt gh" data-xp="tab">Open in new tab</button><button type="button" class="bt gh" data-xp="close">Close</button>';
  const box=document.createElement('div');
  box.style.cssText='flex:1;min-height:0;overflow:auto;background:#e8edf7;border-radius:14px;padding:8px';
  const fr=document.createElement('iframe');
  fr.style.cssText='border:0;background:#fff;width:794px;transform-origin:0 0;display:block;border-radius:6px;box-shadow:0 4px 18px rgba(0,0,0,.18)';
  fr.srcdoc=html;
  box.appendChild(fr);ov.appendChild(bar);ov.appendChild(box);document.body.appendChild(ov);
  const fit=()=>{const w=box.clientWidth-16,sc=Math.min(1,w/794);fr.style.transform='scale('+sc+')';fr.style.height=Math.max(600,(box.clientHeight-16)/sc)+'px';fr.parentNode.style.paddingBottom='8px'};
  fit();window.addEventListener('resize',fit);
  const fixH=()=>{try{const d=fr.contentDocument,h=d.documentElement.scrollHeight;const sc=Math.min(1,(box.clientWidth-16)/794);fr.style.height=h+'px';box.firstChild.style.marginBottom=(h*sc-h)+'px'}catch(e){}};
  fr.onload=fixH;
  ov.addEventListener('click',e=>{const b=e.target.closest('[data-xp]');if(!b){if(e.target===ov)ov.remove();return}
    const a=b.dataset.xp;
    if(a=='close'){ov.remove();window.removeEventListener('resize',fit)}
    else if(a=='print'){try{fr.contentWindow.focus();fr.contentWindow.print()}catch(x){toast('Printing is blocked here. Use Open in new tab, then print from the browser menu.')}}
    else if(a=='tab'){try{const u=URL.createObjectURL(new Blob([html],{type:'text/html'}));const w=window.open(u,'_blank');if(!w)toast('Please allow pop-ups to open the list in a new tab.')}catch(x){toast('Could not open a new tab.')}}
  });
}
H.xprint=function(k,id){
  let rows;
  if(id)rows=(S.fees||[]).filter(r=>r.extra&&r.sid==id&&valid(r));
  else rows=baseRows().filter(r=>FX.st=='All'||st3(r)==FX.st);
  if(!rows.length){toast('No extra fees to print');return}
  const by={};rows.forEach(r=>{(by[r.sid]=by[r.sid]||[]).push(r)});
  const groups=Object.keys(by).map(i=>({s:stuOf(i),rs:by[i].slice().sort((a,b)=>String(a.due||'').localeCompare(String(b.due||'')))})).sort((a,b)=>String((a.s||{}).cls||'').localeCompare(String((b.s||{}).cls||''))||String((a.s||{}).name||'').localeCompare(String((b.s||{}).name||'')));
  xPrint(xDoc(groups));
};

/* ---- payment history popup ---- */
function hist(sid){
  const s=stuOf(sid);if(!s)return;
  const recs=(S.fees||[]).filter(f=>f.sid==sid&&valid(f)).sort((a,b)=>String(b.due||'').localeCompare(String(a.due||'')));
  const tot=sum(recs,amt),pd=sum(recs,pdd),bl=sum(recs,rem);
  const blocks=recs.map(r=>{
    const ps=(S.pays||[]).map((p,i)=>[p,i]).filter(x=>x[0].fid==r.id).sort((a,b)=>String(a[0].date||'').localeCompare(String(b[0].date||'')));
    const old=pdd(r)-sum(ps,x=>+x[0].amt||0);
    const lines=ps.map(([p,i])=>`<div class="fm-pl"><span>${fmtD(p.date)}</span><span>${esc(p.mode||'Cash')}${p.rn?' &middot; '+esc(p.rn):''}</span><b>${money(p.amt)}</b><button type="button" class="fm-b" data-a="fpedit" data-id="${i}">Edit</button></div>`).join('')+(old>0.5?`<div class="fm-pl"><span>-</span><span>Earlier payment</span><b>${money(old)}</b><i></i></div>`:'');
    return`<div class="fm-hb"><div class="fm-hbh"><div><b>${esc(r.month)}</b><small>${planOf(r)} plan &middot; Due ${r.due?fmtD(r.due):'-'}</small></div>${tag(st3(r))}</div><div class="fm-hn"><span>Total <b>${money(amt(r))}</b></span><span>Paid <b class="fm-g">${money(pdd(r))}</b></span><span>Remaining <b class="${rem(r)?'fm-r':''}">${money(rem(r))}</b></span></div>${lines||'<p class="fm-np">No payment received yet.</p>'}</div>`}).join('');
  const m=document.getElementById('md');m.hidden=false;
  m.innerHTML=`<div class="mb fm-hm"><h3>${esc(s.name)}</h3><p class="fm-hs">${esc(s.cls||'')}${s.roll?' &middot; Roll '+esc(s.roll):''}${s.adm?' &middot; '+esc(s.adm):''}${s.guardian?' &middot; '+esc(s.guardian):''}</p><div class="fm-hsum"><div><span>Total fee</span><b>${money(tot)}</b></div><div><span>Paid</span><b class="fm-g">${money(pd)}</b></div><div><span>Pending balance</span><b class="${bl?'fm-r':'fm-g'}">${money(bl)}</b></div></div>${blocks||'<p class="fm-np">No fee records for this student yet.</p>'}<div class="ra"><button type="button" class="bt gh" data-a="close">Close</button></div></div>`;
}

Object.assign(H,{
  fxst(k,id){FX.st=id;FX.lim=60;draw()},
  fxclr(){FX.q='';FX.st='All';FX.m=FX.y=FX.pd=FX.dd='';FX.lim=60;draw()},
  fxmore(){FX.lim+=60;const e=document.getElementById('fxres');if(e)e.innerHTML=body()},
  fhist(k,id){hist(id)},
  col(k,id){
    const r=S.fees.find(f=>f.id==id);if(!r)return;
    const late=fst(r)=='Overdue'&&!r.fa,fn=+S.set.fine||0;
    form('Collect payment - '+esc(sn(r.sid)),[['amt','Amount received (Rs)','number'],['date','Payment date','date'],['mode','Payment mode','sel',['Cash','Bank','Online']]],{amt:bal(r)+(late?fn:0),date:today(),mode:'Cash'},v=>{
      if(!(v.amt>0)){toast('Enter an amount above 0');return}
      if(late){r.amount+=fn;r.fa=1}
      const a=Math.max(0,Math.min(v.amt,bal(r)));
      if(a<=0){toast('This fee is already fully paid');return}
      r.paid=(+r.paid||0)+a;
      S.pays.push({fid:r.id,amt:a,date:v.date||today(),mode:v.mode,rn:'RC-'+(1001+S.pays.length),by:(S.staff.find(x=>x.id==SES().id)||{}).name||'Admin'});
      const s=S.students.find(x=>x.id==r.sid);if(S.rules.rcpt&&s)sendMsg(s.id,'Payment receipt',rcp(r,s));
      lg('Payment '+money(a)+' from '+sn(r.sid));
      toast(rem(r)>0?'Partial payment recorded. Remaining '+money(rem(r)):'Payment recorded. Fee is fully paid');
    },'Record payment',late?`<p class="mu">A late fine of ${money(fn)} will be added to this fee.</p>`:`<p class="mu">Remaining balance: <b>${money(bal(r))}</b>. You can enter a smaller amount for a partial payment.</p>`)
  },
  fpedit(k,id){
    const p=S.pays[+id];if(!p)return;const r=S.fees.find(f=>f.id==p.fid);if(!r)return;
    form('Edit payment - '+esc(sn(r.sid)),[['amt','Amount (Rs)','number'],['date','Payment date','date'],['mode','Payment mode','sel',['Cash','Bank','Online']]],{amt:p.amt,date:String(p.date||today()).slice(0,10),mode:p.mode||'Cash'},v=>{
      if(!(v.amt>0)){toast('Enter an amount above 0');return}
      const mx=(+p.amt||0)+rem(r),a=Math.min(v.amt,mx);
      r.paid=Math.max(0,pdd(r)-(+p.amt||0)+a);p.amt=a;p.date=v.date||p.date;p.mode=v.mode;
      lg('Payment edited for '+sn(r.sid));toast('Payment updated. Status recalculated')
    },'Save payment')
  },
  gen(){
    let n=0,sk=0;
    act().forEach(s=>{
      if(S.fees.some(f=>f.sid==s.id&&f.month==mon()&&planOf(f)=='Monthly'))return;
      const a=feeOf(s);if(a<=0){sk++;return}
      S.fees.push({id:uid(),sid:s.id,month:mon(),plan:'Monthly',due:today().slice(0,8)+String(S.set.dueDay).padStart(2,'0'),amount:a,paid:0});n++
    });
    save();toast(n?n+' monthly challans generated for '+mon()+(sk?' ('+sk+' skipped: no fee set for class)':''):(sk?'No fee is set for the class. Use Class-wise fee structure':'Challans for '+mon()+' already exist'));draw()
  },
  geny(){
    let n=0,sk=0;const lb='Annual '+yy();
    act().forEach(s=>{
      if(S.fees.some(f=>f.sid==s.id&&f.month==lb))return;
      const a=feeOf(s)*12;if(a<=0){sk++;return}
      S.fees.push({id:uid(),sid:s.id,month:lb,plan:'Yearly',due:today().slice(0,8)+String(S.set.dueDay).padStart(2,'0'),amount:a,paid:0});n++
    });
    save();toast(n?n+' yearly challans generated for '+yy()+(sk?' ('+sk+' skipped: no fee set for class)':''):(sk?'No fee is set for the class. Use Class-wise fee structure':'Yearly challans for '+yy()+' already exist'));draw()
  }
});

/* new / edit fee form now has Plan (Monthly / Yearly) */
Object.assign(C.fees,{
  add:'New fee',
  f:[['sid','Student','sel',stuOpts],['plan','Fee plan','sel',['Monthly','Yearly']],['month','Fee month or year (e.g. Nov 2026 or Annual 2026)'],['amount','Total fee (Rs)','number'],['due','Due date','date']],
  def:()=>({plan:'Monthly',month:mon(),due:today().slice(0,8)+String(S.set.dueDay).padStart(2,'0')}),
  pre:o=>{o.sid=+o.sid;o.paid=o.paid||0;o.plan=o.plan||'Monthly'}
});

document.addEventListener('input',e=>{
  const t=e.target;if(!t||!t.dataset||!t.dataset.fxq)return;
  FX.q=t.value;FX.lim=60;const r=document.getElementById('fxres');if(r)r.innerHTML=body();
});
document.addEventListener('change',e=>{
  const t=e.target;if(!t||!t.dataset||!t.dataset.fx)return;
  FX[t.dataset.fx]=t.value;FX.lim=60;draw()
});
window.FEEX=FX;
})();

/* ===== ESMOS: Challan setup (editable details, logo, custom fields, paper sizes) and printing ===== */
(function(){
const PX=3.7795,SRC=[['cno','Challan no'],['name','Student name'],['father','Father name'],['adm','Adm no'],['roll','Roll no'],['cls','Class'],['sec','Section'],['phone','Phone / WhatsApp'],['session','Session'],['month','Fee month'],['issue','Issue date'],['due','Due date'],['amount','Fee amount'],['paid','Paid so far'],['fine','Late fine'],['total','Payable amount'],['arrears','Previous dues'],['grand','Total with all dues'],['status','Status'],['text','Fixed text (you type it)'],['blank','Blank line (fill by hand)']],
PRE=[['a4p','A4 Portrait',210,297],['a4l','A4 Landscape (3 copies side by side)',297,210],['a5p','A5 Portrait',148,210],['a5l','A5 Landscape',210,148],['a6','A6',105,148],['let','Letter',216,279],['leg','Legal',216,356],['th','Thermal 80 mm',80,200]];
const C=()=>{const d={title:'FEE CHALLAN',name:'',addr:'',phone:'',showLogo:1,logo:'',logoH:16,fields:[['cno','Challan No'],['name','Student Name'],['father','Father Name'],['adm','Adm No'],['roll','Roll No',0],['cls','Class'],['sec','Section',0],['phone','Phone',0],['month','Fee Month'],['due','Due Date'],['amount','Fee Amount'],['fine','Late Fine'],['total','Payable Amount']].map(x=>({src:x[0],label:x[1],on:x[2]===0?0:1,val:''})),bank:{on:0,name:'',title:'',acc:'',branch:''},note:'Fee must be deposited on or before the due date. Late fine is charged after the due date.',ncopies:3,copies:['Bank Copy','School Copy','Student Copy','Parent Copy'],layout:'cols',sign:1,signL:['Cashier','Principal'],size:'a4l',sizes:[],margin:8,fs:100};return S.chal=Object.assign(d,S.chal||{})};
const SZ=()=>PRE.map(x=>({id:x[0],name:x[1],w:x[2],h:x[3]})).concat(C().sizes),cur=()=>SZ().find(s=>s.id==C().size)||SZ()[1];
function V(r){const t=S.students.find(s=>s.id==r.sid)||{},a=+r.amount||0,p=+r.paid||0,fn=+S.set.fine||0,late=r.due&&r.due<today()&&p<a&&!r.fa,f=late?fn:0,own=Math.max(0,a-p)+f,dues=p<a?S.fees.filter(x=>x.id!=r.id&&x.sid==r.sid&&(+x.paid||0)<(+x.amount||0)).map(x=>({m:x.month,due:x.due,bal:Math.max(0,(+x.amount||0)-(+x.paid||0)),fine:x.due&&x.due<today()&&!x.fa?fn:0})).sort((u,w)=>String(u.due||'').localeCompare(String(w.due||''))):[],ar=dues.reduce((s,d)=>s+d.bal+d.fine,0);return{cno:'CH-'+String(r.id).slice(-6).toUpperCase(),name:t.name,father:t.guardian,adm:t.adm,roll:t.roll,cls:t.cls,sec:t.sec,phone:t.phone,session:S.set.session,month:r.month,issue:r.iss||today(),due:r.due,amount:money(a),paid:money(p),fine:money(f),total:money(own),arrears:money(ar),grand:money(own+ar),dues:dues,status:p>=a?'Paid':late?'Overdue':p>0?'Partial':'Unpaid'}}
const SAMPLE={cno:'CH-000123',name:'Student Name',father:'Father Name',adm:'LS-1001',roll:'1',cls:'Class 5',sec:'A',phone:'0300 1234567',session:'2026-2027',month:'December 2026',issue:'2026-12-01',due:'2026-12-10',amount:'Rs 5,000',paid:'Rs 0',fine:'Rs 0',total:'Rs 5,000',arrears:'Rs 3,200',grand:'Rs 8,200',dues:[{m:'November 2026',due:'2026-11-10',bal:3000,fine:200}],status:'Unpaid'};
function cp(v,nm,c){const lg=c.logo||(S.set.theme||{}).logo||'',rows=c.fields.filter(f=>f.on).map(f=>`<tr><th>${esc(f.label)}</th><td>${f.src=='blank'?'<i class="bl"></i>':esc(f.src=='text'?f.val:(v[f.src]??''))}</td></tr>`).join(''),b=c.bank.on?`<div class="bk"><b>Bank:</b> ${esc(c.bank.name)}<br>Account title: ${esc(c.bank.title)}<br>Account no: ${esc(c.bank.acc)}${c.bank.branch?'<br>Branch: '+esc(c.bank.branch):''}</div>`:'',ar=v.dues&&v.dues.length?`<div class="ar"><div class="ah">${esc(v.dt||'Previous dues and other charges')}</div><table>${v.dues.map(d=>`<tr><th>${esc(d.m)}${d.due?' <small>(due '+esc(d.due)+')</small>':''}</th><td>${money(d.bal)}${d.fine?' + fine '+money(d.fine):''}</td></tr>`).join('')}<tr class="gt"><th>Total payable (all dues)</th><td>${esc(v.grand)}</td></tr></table></div>`:'';return`<div class="cp"><div class="hd">${c.showLogo&&lg?`<img src="${lg}" style="height:${c.logoH}mm">`:''}<div class="hn"><b class="sn">${esc(c.name||S.set.name)}</b>${c.addr?'<br>'+esc(c.addr):''}${c.phone?'<br>'+esc(c.phone):''}</div>${v.status=='Paid'?'<span class="stt">PAID</span>':''}</div><div class="tt">${esc(c.title)}<em>${esc(nm)}</em></div><table>${rows}</table><div class="pay"><span>${v.dues&&v.dues.length?'Total payable (with previous dues)':'Amount payable'}</span><b>${esc(v.dues&&v.dues.length?v.grand:v.total)}</b><small>Due date: ${esc(v.due||'-')}</small></div>${ar}${b}<p class="nt">${esc(c.note).replace(/\n/g,'<br>')}</p>${c.sign?`<div class="sg">${c.signL.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:''}</div>`}
function pg(list,c,sz){const n=Math.max(1,Math.min(4,+c.ncopies||1)),m=+c.margin||0;return`<!doctype html><html><head><meta charset="utf-8"><style>@page{size:${sz.w}mm ${sz.h}mm;margin:0}*{box-sizing:border-box}html,body{margin:0}body{font-family:Arial,sans-serif;font-size:${(9*c.fs/100).toFixed(1)}pt;color:#111}.pg{width:${sz.w}mm;height:${sz.h}mm;padding:${m}mm;page-break-after:always;overflow:hidden}.pg:last-child{page-break-after:auto}.gr{display:grid;width:${sz.w-2*m}mm;height:${sz.h-2*m}mm;gap:3mm;${c.layout=='cols'?'grid-template-columns:repeat('+n+',1fr)':'grid-template-rows:repeat('+n+',1fr)'}}.cp{border:.35mm solid #444;padding:3mm;display:flex;flex-direction:column;overflow:hidden;min-width:0;background:#fff}.hd{display:flex;gap:2mm;align-items:center;padding-bottom:1.6mm;margin-bottom:2.6mm;border-bottom:.35mm solid #333;font-size:.85em;line-height:1.3}.hd img{max-width:20mm;object-fit:contain}.hn{flex:1;min-width:0}.sn{font-size:1.1em;font-weight:700;color:#111}.stt{flex:none;padding:.4mm 2.2mm;border:.35mm solid #15803d;color:#15803d;font-size:.8em;font-weight:700;letter-spacing:.5px;transform:rotate(-4deg);-webkit-print-color-adjust:exact;print-color-adjust:exact}.tt{text-align:center;font-weight:700;margin:0 0 2mm;letter-spacing:.4px;color:#111;font-size:.95em}.tt em{display:block;margin:.4mm 0 0;font-weight:400;font-style:italic;font-size:.72em;letter-spacing:0;color:#333}.pay{display:none}table{width:100%;border-collapse:collapse}th,td{border-bottom:.2mm solid #bdbdbd;padding:1.5mm 1.1mm;text-align:left;vertical-align:middle}th{font-weight:700;width:42%;color:#111}td{font-weight:400;color:#111}.bl{display:block;height:1em}.bk,.nt{font-size:.8em;margin:2mm 0;color:#222;line-height:1.35}.sg{margin-top:auto;display:flex;justify-content:space-around;gap:3mm;padding-top:8mm;font-size:.8em}.sg span{border-top:.3mm solid #555;padding-top:1mm;min-width:18mm;text-align:center;color:#222}.ar{margin-top:2mm;border:.3mm dashed #777;padding:1.5mm 2mm}.ah{font-weight:700;font-size:.92em;margin-bottom:.5mm}.ar table th{font-weight:500}.ar small{font-weight:400;color:#444}.gt th,.gt td{font-weight:700;border-top:.3mm solid #333;border-bottom:0}</style></head><body>${list.map(v=>`<div class="pg"><div class="gr">${c.copies.slice(0,n).map(x=>cp(v,x,c)).join('')}</div></div>`).join('')}</body></html>`}
function printL(list){if(!list.length){toast('No challans to print');return}const f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);f.onload=()=>setTimeout(()=>{f.contentWindow.focus();f.contentWindow.print();setTimeout(()=>f.remove(),60000)},300);f.srcdoc=pg(list,C(),cur())}
window.ESMOS_CHALLAN={html:pg,list:printL};
window.ESMOS_CHALLAN.show=function(v,label){
const c=C(),sz=cur(),html=pg([v],c,sz),W=Math.round(sz.w*PX),H=Math.round(sz.h*PX);
const old=document.getElementById('chv');if(old)old.remove();const o=document.createElement('div');o.id='chv';
o.innerHTML='<div class="cvw"><div class="cvh"><div><b>Fee challan</b><small>'+esc(label)+'</small></div><button type="button" class="cvp" data-cv="print">Print / Save PDF</button><button type="button" class="cvx" data-cv="close" aria-label="Close">&times;</button></div><div class="cvb"><div class="cvs"><iframe title="Fee challan" id="cvf" width="'+W+'" height="'+H+'" style="width:'+W+'px;height:'+H+'px"></iframe></div></div></div>';
document.body.appendChild(o);const f=o.querySelector('#cvf'),box=o.querySelector('.cvb'),sc=o.querySelector('.cvs');o.querySelector('.cvw').style.maxWidth=Math.min(1200,W+36)+'px';box.style.justifyContent='flex-start';sc.style.margin='0 auto';
const fit=()=>{const k=Math.min(1,Math.max(.5,(box.clientWidth-20)/W));f.style.transform='scale('+k+')';sc.style.width=Math.round(W*k)+'px';sc.style.height=Math.round(H*k)+'px'};f.srcdoc=html;fit();addEventListener('resize',fit);
o.addEventListener('click',e=>{const b=e.target.closest('[data-cv]');if(e.target===o||(b&&b.dataset.cv=='close')){o.remove();removeEventListener('resize',fit)}else if(b&&b.dataset.cv=='print'){f.contentWindow.focus();f.contentWindow.print()}})};
window.ESMOS_CHALLAN.view=function(id){const r=S.fees.find(f=>f.id==id);if(!r){toast('Challan not found');return}ESMOS_CHALLAN.show(V(r),r.month)};
window.ESMOS_CHALLAN.viewYear=function(sid,y){const fy=f=>{const d=String(f.due||'');if(/^\d{4}/.test(d))return d.slice(0,4);const m=String(f.month||'').match(/20\d\d/);return m?m[0]:'Other'},R=S.fees.filter(f=>f.sid==sid&&fy(f)==y).sort((a,b)=>String(a.due||'').localeCompare(String(b.due||'')));if(!R.length){toast('No fees found for '+y);return}
const fn=+S.set.fine||0,A=R.reduce((t,f)=>t+(+f.amount||0),0),P=R.reduce((t,f)=>t+(+f.paid||0),0),U=R.filter(f=>(+f.paid||0)<(+f.amount||0)),dues=U.map(f=>({m:f.month,due:f.due,bal:Math.max(0,(+f.amount||0)-(+f.paid||0)),fine:f.due&&f.due<today()&&!f.fa?fn:0})),tot=dues.reduce((t,d)=>t+d.bal+d.fine,0),fine=dues.reduce((t,d)=>t+d.fine,0),base=V(R[R.length-1]),late=dues.some(d=>d.fine>0);
const v=Object.assign({},base,{month:'Year '+y,issue:today(),due:(U[0]||R[R.length-1]).due,amount:money(A),paid:money(P),fine:money(fine),total:money(tot),arrears:money(0),grand:money(tot),dues:dues,dt:'Unpaid months in '+y,status:!U.length?'Paid':late?'Overdue':P>0?'Partial':'Unpaid'});ESMOS_CHALLAN.show(v,'Yearly challan '+y)};
window.ESMOS_CHALLAN.records=function(sid){
const role=(SES()||{}).role,adm=!(role=='parent'||role=='student');
if(!document.getElementById('crcss')){const st=document.createElement('style');st.id='crcss';st.textContent='#chrv{position:fixed;inset:0;z-index:99998;background:rgba(15,23,42,.6);display:flex;align-items:flex-end;justify-content:center}#chrv .cvw{max-width:640px}.crb{overflow:auto;padding:12px;background:#eef2f7;min-height:200px}.crs{width:100%;padding:11px 12px;border:1.5px solid #cbd5e1;border-radius:12px;font:600 14px Inter,system-ui,sans-serif;margin-bottom:6px;background:#fff}.crh{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:14px 0 8px;color:#0f1f4d}.crh b{font:800 18px Inter,system-ui,sans-serif}.crh span{flex:1;min-width:140px;font-size:12px;color:#64748b;font-weight:600}.crr{display:flex;align-items:center;gap:10px;background:#fff;border-radius:14px;padding:10px 12px;margin-bottom:8px;box-shadow:0 2px 8px rgba(15,23,42,.06)}.crr>div:first-child{flex:1;min-width:0}.crr b{display:block;font-size:14px;color:#0f1f4d}.crr small{display:block;color:#64748b;font-size:11.5px;margin-top:2px}.cra{text-align:right}.cra span{display:block;font-weight:800;font-size:14px;color:#0f1f4d}.cra em{display:inline-block;font-style:normal;font-size:10.5px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;padding:2px 8px;border-radius:99px;background:#e5eeff;color:#1d4ed8;margin-top:3px}.cra em.s-Paid{background:#dcfce7;color:#15803d}.cra em.s-Overdue{background:#fee2e2;color:#b91c1c}.cra em.s-Unpaid{background:#fef3c7;color:#b45309}.crk{border:0;border-radius:10px;padding:9px 13px;font:700 12.5px Inter,system-ui,sans-serif;background:#1d4ed8;color:#fff;cursor:pointer}.crk.o{background:#e5eeff;color:#1d4ed8}.cre{text-align:center;color:#64748b;padding:30px 10px}';document.head.appendChild(st)}
const fy=f=>{const d=String(f.due||'');if(/^\d{4}/.test(d))return d.slice(0,4);const m=String(f.month||'').match(/20\d\d/);return m?m[0]:'Other'};
const old=document.getElementById('chrv');if(old)old.remove();
const o=document.createElement('div');o.id='chrv';
let cur0=sid||'';
const stu=()=>S.students.slice().sort((a,b)=>String(a.cls||'').localeCompare(String(b.cls||''))||String(a.name||'').localeCompare(String(b.name||'')));
if(adm&&!cur0){const l=stu();cur0=l.length?l[0].id:''}
const body=()=>{const R=S.fees.filter(f=>f.sid==cur0);if(!R.length)return'<div class="cre">No challans yet.</div>';const ys=[...new Set(R.map(fy))].sort().reverse(),fn=+S.set.fine||0;
return ys.map(y=>{const L=R.filter(f=>fy(f)==y).sort((a,b)=>String(a.due||'').localeCompare(String(b.due||''))),A=L.reduce((t,f)=>t+(+f.amount||0),0),P=L.reduce((t,f)=>t+(+f.paid||0),0);
return`<div class="crh"><b>${esc(y)}</b><span>${L.length} challan${L.length==1?'':'s'} &middot; Fee ${money(A)} &middot; Paid ${money(P)} &middot; Due ${money(Math.max(0,A-P))}</span><button type="button" class="crk o" data-cr="y" data-y="${esc(y)}">Yearly challan</button></div>`+L.map(f=>{const a=+f.amount||0,p=+f.paid||0,late=f.due&&f.due<today()&&p<a&&!f.fa,st=p>=a?'Paid':late?'Overdue':p>0?'Partial':'Unpaid';return`<div class="crr"><div><b>${esc(f.month)}</b><small>CH-${esc(String(f.id).slice(-6).toUpperCase())} &middot; issued ${esc(f.iss||'-')} &middot; due ${esc(f.due||'-')}</small></div><div class="cra"><span>${money(a)}</span><em class="s-${st}">${st}</em></div><button type="button" class="crk" data-cr="v" data-id="${esc(f.id)}">View</button></div>`}).join('')}).join('')};
const pick=adm?'<select class="crs" data-crs>'+stu().map(s=>`<option value="${esc(s.id)}"${s.id==cur0?' selected':''}>${esc(s.name)} - ${esc(s.cls||'')} (${esc(s.adm||'')})</option>`).join('')+'</select>':'';
const draw3=()=>{o.querySelector('.crb').innerHTML=pick+'<div data-crl>'+body()+'</div>'};
o.innerHTML='<div class="cvw"><div class="cvh"><div><b>Challan records</b><small>Every month and every year</small></div><button type="button" class="cvx" data-cr="x" aria-label="Close">&times;</button></div><div class="crb"></div></div>';
document.body.appendChild(o);draw3();
o.addEventListener('change',e=>{if(e.target.matches('[data-crs]')){cur0=e.target.value;o.querySelector('[data-crl]').innerHTML=body()}});
o.addEventListener('click',e=>{const b=e.target.closest('[data-cr]');if(e.target===o||(b&&b.dataset.cr=='x')){o.remove();return}if(!b)return;if(b.dataset.cr=='v')ESMOS_CHALLAN.view(b.dataset.id);else if(b.dataset.cr=='y')ESMOS_CHALLAN.viewYear(cur0,b.dataset.y)})};
window.ESMOS_CHALLAN.openPrint=function(cls,sec,st){open('setup');M.tab='x';PF.cls=cls||'';PF.sec=sec||'';PF.mon='';PF.st=st||'All';draw2()};
let M=null,PF={cls:'',sec:'',mon:'',st:'All'};
const st=document.createElement('style');st.textContent='#chov{position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,.55);display:flex;align-items:stretch;justify-content:center;padding:12px}.chw{background:#fff;border-radius:16px;width:100%;max-width:1200px;display:flex;flex-direction:column;overflow:hidden}.chh{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid #e2e8f0;flex-wrap:wrap}.chh h3{margin:0;font-size:17px;flex:1}.chb{display:flex;flex:1;min-height:0;flex-wrap:wrap;overflow:auto}.che{flex:1 1 380px;max-width:470px;padding:14px;overflow:auto;border-right:1px solid #e2e8f0}.chp{flex:2 1 400px;background:#eef2f7;padding:14px;overflow:auto}.cht{display:flex;gap:6px;margin-bottom:12px;flex-wrap:wrap}.cht button{border:1px solid #cbd5e1;background:#fff;border-radius:20px;padding:6px 14px;cursor:pointer;font-size:13px}.cht button.on{background:#1d4ed8;color:#fff;border-color:#1d4ed8}.chl{display:block;font-size:12px;font-weight:600;margin:8px 0 0}.chl input,.chl select,.chl textarea,.chr input[type=text],.chr input:not([type]){display:block;width:100%;margin-top:3px;padding:7px 9px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px}.chk{display:flex;gap:7px;align-items:center;font-size:13px;margin:8px 0}.chr{display:flex;gap:5px;align-items:center;margin:5px 0}.chr input:not([type=checkbox]){margin:0;flex:1;min-width:0}.chr small{font-size:10px;color:#64748b;width:70px}.chr button,.chx{border:1px solid #cbd5e1;background:#fff;border-radius:7px;padding:5px 8px;cursor:pointer}.chs{font-size:12px;color:#64748b;margin:12px 0 4px;font-weight:700;text-transform:uppercase}.chbox{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px;margin-top:10px}#chpv{border:0;background:#fff;box-shadow:0 4px 18px rgba(0,0,0,.18);transform-origin:top left}';document.head.appendChild(st);
const L=(p,t,v,n)=>`<label class="chl">${t}<input data-chv="${p}"${n?' type="number" data-n="1"':''} value="${esc(v)}"></label>`,K=(p,t,v,re)=>`<label class="chk"><input type="checkbox" data-chv="${p}" data-re="${re?1:0}"${v?' checked':''}>${t}</label>`;
function ed(){const c=C(),sz=cur(),tab=M.tab;
if(M.mode=='one')return`<div class="chs">Paper size</div><label class="chl">Print on<select data-chv="size" data-re="1">${SZ().map(s=>`<option value="${s.id}"${s.id==c.size?' selected':''}>${esc(s.name)} - ${s.w} x ${s.h} mm</option>`).join('')}</select></label><button class="bt" style="margin-top:14px;width:100%" data-ch="p1">Print this challan</button><button class="bt gh" style="margin-top:8px;width:100%" data-ch="setup">Edit challan setup</button>`;
const T=[['d','Details'],['f','Fields'],['p','Paper size'],['x','Print']].map(x=>`<button data-ch="tab" data-k="${x[0]}" class="${tab==x[0]?'on':''}">${x[1]}</button>`).join('');let b='';
if(tab=='d')b=`${L('title','Challan title',c.title)}${L('name','School name (blank = '+esc(S.set.name)+')',c.name)}${L('addr','Address',c.addr)}${L('phone','Phone / contact',c.phone)}${K('showLogo','Show logo',c.showLogo,1)}<label class="chl">Logo (PNG or JPG; blank = school logo)<input type="file" accept="image/*" data-chlogo="1"></label>${c.logo?'<button class="chx" data-ch="nologo" style="margin-top:6px">Remove uploaded logo</button>':''}${L('logoH','Logo height (mm)',c.logoH,1)}<div class="chs">Bank details</div>${K('bank.on','Show bank details',c.bank.on,1)}${c.bank.on?L('bank.name','Bank name',c.bank.name)+L('bank.title','Account title',c.bank.title)+L('bank.acc','Account number',c.bank.acc)+L('bank.branch','Branch',c.bank.branch):''}<div class="chs">Note and signatures</div><label class="chl">Note / instructions<textarea rows="3" data-chv="note">${esc(c.note)}</textarea></label>${K('sign','Show signature lines',c.sign,1)}${c.sign?L('signL.0','Signature 1',c.signL[0])+L('signL.1','Signature 2',c.signL[1]):''}<div class="chs">Copies on each page</div><label class="chl">Number of copies<select data-chv="ncopies" data-n="1" data-re="1">${[1,2,3,4].map(n=>`<option${n==c.ncopies?' selected':''}>${n}</option>`).join('')}</select></label>${c.copies.slice(0,c.ncopies).map((x,i)=>L('copies.'+i,'Copy '+(i+1)+' name',x)).join('')}<label class="chl">Layout<select data-chv="layout"><option value="cols"${c.layout=='cols'?' selected':''}>Side by side</option><option value="rows"${c.layout=='rows'?' selected':''}>One below another</option></select></label><button class="chx" data-ch="reset" style="margin-top:14px">Reset everything to default</button>`;
if(tab=='f')b=`<p class="mu" style="font-size:12px">Tick the details to show. Rename any label, move it up or down, or add your own.</p>${c.fields.map((f,i)=>`<div class="chr"><input type="checkbox" data-chv="fields.${i}.on"${f.on?' checked':''}><input data-chv="fields.${i}.label" value="${esc(f.label)}">${f.src=='text'?`<input data-chv="fields.${i}.val" placeholder="Text" value="${esc(f.val)}">`:`<small>${(SRC.find(x=>x[0]==f.src)||[0,''])[1]}</small>`}<button data-ch="up" data-i="${i}">&uarr;</button><button data-ch="down" data-i="${i}">&darr;</button><button data-ch="del" data-i="${i}">&times;</button></div>`).join('')}<div class="chbox"><b style="font-size:13px">Add a new field</b><label class="chl">Label<input id="chnl" placeholder="e.g. Mother Name"></label><label class="chl">Take value from<select id="chns">${SRC.map(x=>`<option value="${x[0]}">${x[1]}</option>`).join('')}</select></label><button class="bt sm" style="margin-top:10px" data-ch="addf">Add field</button></div>`;
if(tab=='p')b=`<label class="chl">Paper size<select data-chv="size" data-re="1">${SZ().map(s=>`<option value="${s.id}"${s.id==c.size?' selected':''}>${esc(s.name)} - ${s.w} x ${s.h} mm</option>`).join('')}</select></label>${L('margin','Page margin (mm)',c.margin,1)}${L('fs','Text size (%)',c.fs,1)}${c.sizes.some(s=>s.id==c.size)?'<button class="chx" data-ch="dels" style="margin-top:10px">Delete this custom size</button>':''}<div class="chbox"><b style="font-size:13px">Create a new size</b><label class="chl">Name<input id="chsn" placeholder="e.g. Half page 150 x 200"></label><div style="display:flex;gap:8px"><label class="chl" style="flex:1">Width (mm)<input id="chsw" type="number" value="150"></label><label class="chl" style="flex:1">Height (mm)<input id="chsh" type="number" value="200"></label></div><button class="bt sm" style="margin-top:10px" data-ch="adds">Save size</button></div>`;
if(tab=='x'){const ms=[...new Set(S.fees.map(f=>f.month))],ls=listP(),cs=[...new Set(S.fees.filter(f=>typeof TROW!='function'||TROW('fees',f)).map(f=>(S.students.find(t=>t.id==f.sid)||{}).cls).filter(Boolean))].sort((a,b)=>CL.indexOf(a)-CL.indexOf(b));b=`<div class="chs">Which class do you want to print?</div><div class="cht">${['',...cs].map(x=>`<button data-ch="pcls" data-v="${esc(x)}" class="${x==PF.cls?'on':''}">${x?esc(x):'All classes'}</button>`).join('')}</div><label class="chl">Class<select data-pf="cls"><option value="">All classes</option>${CL.map(x=>`<option${x==PF.cls?' selected':''}>${x}</option>`).join('')}</select></label><label class="chl">Section<select data-pf="sec"><option value="">All sections</option>${[...new Set(S.students.filter(t=>!PF.cls||t.cls==PF.cls).map(t=>t.sec).filter(Boolean))].sort().map(x=>`<option${x==PF.sec?' selected':''}>${esc(x)}</option>`).join('')}</select></label><label class="chl">Fee month<select data-pf="mon"><option value="">All months</option>${ms.map(x=>`<option${x==PF.mon?' selected':''}>${esc(x)}</option>`).join('')}</select></label><label class="chl">Status<select data-pf="st">${['All','Unpaid only'].map(x=>`<option${x==PF.st?' selected':''}>${x}</option>`).join('')}</select></label><p class="mu" style="font-size:12px;margin-top:12px">${ls.length} challan${ls.length==1?'':'s'} selected, one page per student on ${esc(sz.name)}.</p><button class="bt" style="width:100%" data-ch="pall">Print ${ls.length} challans</button><button class="bt gh" style="width:100%;margin-top:8px" data-ch="ptest">Print sample challan</button>`}
return`<div class="cht">${T}</div>${b}`}
function listP(){return S.fees.filter(f=>{const t=S.students.find(s=>s.id==f.sid)||{};return(typeof TROW!='function'||TROW('fees',f))&&(!PF.cls||t.cls==PF.cls)&&(!PF.sec||t.sec==PF.sec)&&(!PF.mon||f.month==PF.mon)&&(PF.st=='All'||(+f.paid||0)<(+f.amount||0))}).map(V)}
function draw2(keepEd){const o=document.getElementById('chov');if(!o)return;if(!keepEd||!o.querySelector('.che'))o.innerHTML=`<div class="chw"><div class="chh"><h3>${M.mode=='one'?'Fee challan':'Challan setup'}</h3><button class="bt gh sm" data-ch="close">Close</button></div><div class="chb"><div class="che">${ed()}</div><div class="chp"><div id="chpb"><iframe id="chpv"></iframe></div></div></div></div>`;prev()}
function prev(){const c=C(),sz=cur(),fr=document.getElementById('chpv'),bx=document.getElementById('chpb');if(!fr)return;const r=M.rid&&S.fees.find(f=>f.id==M.rid),sc=Math.min(1,(bx.parentNode.clientWidth-30)/(sz.w*PX));fr.style.width=sz.w*PX+'px';fr.style.height=sz.h*PX+'px';fr.style.transform='scale('+sc+')';bx.style.cssText='width:'+sz.w*PX*sc+'px;height:'+sz.h*PX*sc+'px';fr.srcdoc=pg([r?V(r):(S.fees[0]&&M.mode!='one'?V(S.fees[0]):SAMPLE)],c,sz)}
function open(mode,rid){C();M={mode,tab:'d',rid};let o=document.getElementById('chov');if(o)o.remove();o=document.createElement('div');o.id='chov';document.body.appendChild(o);draw2()}
let sv;const sav=()=>{clearTimeout(sv);sv=setTimeout(()=>{try{save()}catch(e){}},400)};
function setP(p,v){const k=p.split('.');let o=C();for(let i=0;i<k.length-1;i++)o=o[k[i]];o[k[k.length-1]]=v}
const onIn=e=>{const t=e.target;if(!t.closest||!t.closest('#chov'))return;if(t.dataset.pf){PF[t.dataset.pf]=t.value;if(t.dataset.pf=='cls')PF.sec='';draw2();return}if(t.dataset.chlogo){const x=t.files[0];if(x)IMGRS(x,300,d=>{C().logo=d;sav();draw2()},'image/png');return}if(!t.dataset.chv)return;let v=t.type=='checkbox'?(t.checked?1:0):t.dataset.n?+t.value:t.value;setP(t.dataset.chv,v);sav();if(e.type=='change'&&t.dataset.re=='1')draw2();else prev()};
document.addEventListener('input',onIn);document.addEventListener('change',onIn);
document.addEventListener('keydown',e=>{if(e.key=='Escape'){const o=document.getElementById('chov');o&&o.remove()}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ch]');if(!b)return;const a=b.dataset.ch,c=C(),i=+b.dataset.i;
if(a=='setup'){open('setup');return}if(a=='one'){open('one',+b.dataset.id||b.dataset.id);return}
if(!document.getElementById('chov'))return;
if(a=='close'){document.getElementById('chov').remove();return}
if(a=='tab'){M.tab=b.dataset.k;draw2();return}
if(a=='up'&&i>0){[c.fields[i-1],c.fields[i]]=[c.fields[i],c.fields[i-1]]}
else if(a=='down'&&i<c.fields.length-1){[c.fields[i+1],c.fields[i]]=[c.fields[i],c.fields[i+1]]}
else if(a=='del'){c.fields.splice(i,1)}
else if(a=='addf'){const l=document.getElementById('chnl').value.trim(),s=document.getElementById('chns').value;if(!l){toast('Type a label for the field');return}c.fields.push({src:s,label:l,on:1,val:''})}
else if(a=='adds'){const n=document.getElementById('chsn').value.trim(),w=+document.getElementById('chsw').value,h=+document.getElementById('chsh').value;if(!n||!(w>=40&&w<=1000&&h>=40&&h<=1000)){toast('Enter a name and a width and height between 40 and 1000 mm');return}const id='c'+Date.now();c.sizes.push({id,name:n,w,h});c.size=id}
else if(a=='dels'){c.sizes=c.sizes.filter(s=>s.id!=c.size);c.size='a4l'}
else if(a=='nologo'){c.logo=''}
else if(a=='reset'){if(!confirm('Reset all challan settings to default?'))return;delete S.chal;C()}
else if(a=='p1'){const r=S.fees.find(f=>f.id==M.rid);printL(r?[V(r)]:[]);return}
else if(a=='pcls'){PF.cls=b.dataset.v||'';PF.sec='';draw2();return}else if(a=='pall'){printL(listP());return}else if(a=='ptest'){printL([SAMPLE]);return}
else return;
sav();draw2()});
H.chl=function(k,id){const r=(SES()||{}).role;if(r=='parent'||r=='student'){ESMOS_CHALLAN.view(id);return}open('one',id)};
})();

document.addEventListener('click',function(e){const b=e.target.closest&&e.target.closest('[data-fcp]');if(!b||!window.ESMOS_CHALLAN)return;e.preventDefault();window.ESMOS_CHALLAN.openPrint(b.dataset.c!=null?b.dataset.c:((typeof CF!='undefined'&&CF.fees&&CF.fees!='All')?CF.fees:''),b.dataset.s||'')});

/* ---- student promotion and session close ---- */
(function(){
const ADM=()=>{try{return(SES().role||'admin')=='admin'}catch(e){return true}};
const nextSess=x=>{const m=/^(\d{4})\s*[-\u2013\/]\s*(\d{2,4})$/.exec(String(x||'').trim());if(!m)return'';const a=+m[1]+1,b=+m[2]+1;return a+'-'+(m[2].length==4?String(b):String(b%100).padStart(2,'0'))};
let PR=null;
const act=()=>S.students.filter(t=>t.status=='Active');
const clsList=()=>{const a=act();return CL.concat(a.map(t=>t.cls).filter(c=>c&&!CL.includes(c))).filter(c=>a.some(t=>t.cls==c))};
const lastOf=c=>CL.indexOf(c)<0||CL.indexOf(c)==CL.length-1;
function init(){const o=S.set.session||'';PR={old:o,nw:nextSess(o),plan:{},hold:new Set(),renum:true};clsList().forEach(c=>{PR.plan[c]=lastOf(c)?'#':CL[CL.indexOf(c)+1]})}
function counts(){let p=0,r=0,o=0;act().forEach(t=>{const pl=PR.plan[t.cls];if(PR.hold.has(t.id)||pl=='=')r++;else if(pl=='#')o++;else p++});return{p,r,o}}
function sumTxt(){const c=counts();return`<b>${c.p}</b> will be promoted, <b>${c.r}</b> will repeat their class, <b>${c.o}</b> will pass out.`}
function dues(){const ids=new Set(act().map(t=>t.id));return new Set((S.fees||[]).filter(f=>ids.has(f.sid)&&(+f.paid||0)<(+f.amount||0)).map(f=>f.sid)).size}
function html(){
const cs=clsList(),u=S.promoUndo,d=dues();
const rows=cs.map(c=>{const st=act().filter(t=>t.cls==c),ix=CL.indexOf(c),nx=CL[ix+1];
const opts=(nx?`<option value="${esc(nx)}">Promote to ${esc(nx)}</option>`:'')+`<option value="=">Repeat ${esc(c)}</option><option value="#">Pass out / graduate</option>`;
const sel=opts.replace(`value="${PR.plan[c]}"`,`value="${PR.plan[c]}" selected`);
return`<tr><td><b>${esc(c)}</b><br><span class="mu">${st.length} student${st.length==1?'':'s'}</span></td><td><select data-prmf="plan" data-c="${esc(c)}">${sel}</select></td><td><details><summary class="mu" style="cursor:pointer">Hold back (<span data-hc="${esc(c)}">0</span>)</summary><div style="max-height:150px;overflow:auto;margin-top:6px">${st.map(t=>`<label style="display:flex;gap:8px;align-items:center;padding:3px 0;font-weight:500"><input type="checkbox" data-prmf="hold" data-id="${t.id}" data-c="${esc(c)}" style="width:auto;margin:0"> ${esc(t.name)} <span class="mu">${t.roll?'Roll '+esc(t.roll):''}${t.sec?' - '+esc(t.sec):''}</span></label>`).join('')}</div></details></td></tr>`}).join('');
return`<div class="mb" style="max-width:780px"><h3>Promote students and close session</h3><p class="mu" style="margin:0 0 12px">Choose what happens to every class. Only Active students are moved. Their old class, roll number and result are saved in the student's history.</p>
${u?`<div class="prm-u"><span>Last promotion: ${esc(u.from||'-')} to ${esc(u.to)}</span><button type="button" class="bt gh sm" data-prm="undo">Undo it</button></div>`:''}
<div class="prm-g"><label>Session being closed<input data-prmf="old" value="${esc(PR.old)}" placeholder="e.g. 2025-26"></label><label>New session<input data-prmf="nw" value="${esc(PR.nw)}" placeholder="e.g. 2026-27"></label></div>
<div class="tw prm-w" style="margin-top:10px"><table><thead><tr><th>Class</th><th>What happens</th><th>Exceptions</th></tr></thead><tbody>${rows||'<tr><td colspan="3" class="mu">No active students.</td></tr>'}</tbody></table></div>
<label style="display:flex;gap:8px;align-items:center;margin-top:12px;font-weight:600"><input type="checkbox" data-prmf="renum" ${PR.renum?'checked':''} style="width:auto;margin:0"> Give fresh roll numbers in the new class (repeaters first)</label>
${d?`<p class="mu" style="margin:8px 0 0">${d} student${d==1?' has':'s have'} unpaid fee records. They stay on the student and carry forward to the new session.</p>`:''}
<p id="prm-sum" class="prm-s">${sumTxt()}</p>
<div class="ra"><button type="button" class="bt gh" data-prm="close">Cancel</button><button type="button" class="bt" data-prm="apply">Promote and start new session</button></div></div>`}
function openM(){if(!ADM()){toast('Only the admin can promote students');return}init();const m=document.querySelector('#md');m.hidden=false;m.innerHTML=html()}
function closeM(){const m=document.querySelector('#md');m.hidden=true;m.innerHTML=''}
function renumber(){const g={};act().forEach(t=>{(g[t.cls+'|'+(t.sec||'')]=g[t.cls+'|'+(t.sec||'')]||[]).push(t)});
Object.values(g).forEach(L=>{L.sort((a,b)=>(a._k-b._k)||(a._pr-b._pr)||String(a.name).localeCompare(String(b.name)));
if(PR.renum)L.forEach((t,i)=>{t.roll=String(i+1)});else{const used=new Set();let mx=Math.max(0,...L.map(t=>parseInt(t.roll)||0));L.forEach(t=>{const r=String(t.roll||'');if(!r||used.has(r)){mx++;t.roll=String(mx)}used.add(String(t.roll))})}})}
function apply(){
const ns=String(PR.nw||'').trim(),old=String(PR.old||'').trim();
if(!ns){toast('Enter the new session first');return}
const c=counts();if(!c.p&&!c.r&&!c.o){toast('No active students to promote');return}
if(!confirm('Promote '+c.p+', repeat '+c.r+' and pass out '+c.o+' students, and start session '+ns+'?\nYou can undo this right after from the same screen.'))return;
const undo={from:S.set.session||'',to:ns,items:[]};
act().forEach(t=>{const pl=PR.plan[t.cls];let res,tg=t.cls;
if(PR.hold.has(t.id)||pl=='='){res='Repeated'}else if(pl=='#'){res='Passed out'}else{res='Promoted';tg=pl}
undo.items.push({id:t.id,cls:t.cls,sec:t.sec,roll:t.roll,status:t.status,hl:(t.hist||[]).length});
t.hist=(t.hist||[]).concat([{session:old,cls:t.cls,sec:t.sec||'',roll:t.roll||'',result:res}]);
t._pr=parseInt(t.roll)||0;t._k=res=='Repeated'?0:1;
if(res=='Passed out')t.status='Passed out';else t.cls=tg});
renumber();S.students.forEach(t=>{delete t._pr;delete t._k});
S.promoUndo=undo;S.sessions=(S.sessions||[]).concat([{session:old,next:ns,on:new Date().toLocaleDateString(),promoted:c.p,repeated:c.r,passed:c.o}]);
S.set.session=ns;lg('Session '+(old||'-')+' closed. Started '+ns+' ('+c.p+' promoted, '+c.r+' repeated, '+c.o+' passed out)');
save();closeM();toast('New session '+ns+' started. '+c.p+' promoted');draw()}
function undo(){const u=S.promoUndo;if(!u)return;if(!confirm('Undo the last promotion and go back to session '+(u.from||'-')+'?'))return;
u.items.forEach(it=>{const t=S.students.find(x=>x.id==it.id);if(!t)return;t.cls=it.cls;t.sec=it.sec;t.roll=it.roll;t.status=it.status;t.hist=(t.hist||[]).slice(0,it.hl)});
S.set.session=u.from;if(S.sessions&&S.sessions.length)S.sessions.pop();delete S.promoUndo;lg('Promotion undone. Back to session '+(u.from||'-'));save();closeM();toast('Promotion undone');draw()}
document.addEventListener('click',function(e){const b=e.target.closest&&e.target.closest('[data-prm]');if(!b)return;const a=b.dataset.prm;
if(a=='open')openM();else if(a=='close')closeM();else if(a=='apply')apply();else if(a=='undo')undo()});
function onF(e){const t=e.target;if(!t.dataset||!t.dataset.prmf||!PR)return;const k=t.dataset.prmf;
if(k=='plan')PR.plan[t.dataset.c]=t.value;else if(k=='hold'){const id=+t.dataset.id;t.checked?PR.hold.add(id):PR.hold.delete(id);const n=document.querySelector('[data-hc="'+t.dataset.c.replace(/"/g,'\\"')+'"]');if(n)n.textContent=[...document.querySelectorAll('[data-prmf="hold"][data-c="'+t.dataset.c.replace(/"/g,'\\"')+'"]')].filter(x=>x.checked).length}
else if(k=='renum')PR.renum=t.checked;else if(k=='old')PR.old=t.value;else if(k=='nw')PR.nw=t.value;
const sm=document.getElementById('prm-sum');if(sm)sm.innerHTML=sumTxt()}
document.addEventListener('change',onF);document.addEventListener('input',onF);
crud=(function(_c){return function(k){const h=_c.apply(this,arguments);if(k=='students'&&typeof h=='string'&&ADM())return h.replace('</button></div>\n<div class="ch cw-ch">','</button><button class="bt gh" data-prm="open" type="button">Promote / New session</button></div>\n<div class="ch cw-ch">');return h}})(crud);
})();


/* ===== Custom classes: admin creates, renames, reorders and deletes classes (Settings > Classes) ===== */
function CLSYNC(){
 try{
  const src=Array.isArray(S.classes)?S.classes:CL0,seen=new Set(),out=[];
  const add=c=>{c=String(c==null?'':c).trim();if(!c||c=='All'||c=='None'||seen.has(c))return;seen.add(c);out.push(c)};
  src.forEach(add);
  (S.students||[]).forEach(x=>add(x.cls));(S.staff||[]).forEach(x=>add(x.cls));(S.adm||[]).forEach(x=>add(x.cls));(S.tt||[]).forEach(x=>add(x.cls));
  S.classes=out;
  if(CL.length!==out.length||CL.some((c,i)=>c!==out[i])){CL.length=0;out.forEach(c=>CL.push(c))}
  if(S.struct&&typeof S.struct=='object')out.forEach(c=>{if(S.struct[c]==null)S.struct[c]=0});
 }catch(e){}
}
function CLREBUILD(){
 try{
  C.students.flt={All:()=>true};CL.forEach(n=>{C.students.flt[n]=r=>r.cls==n});
  const f=Object.fromEntries([['All',()=>1],...CL.map(c=>[c,r=>r.cls==c])]);
  C.timetable.flt=f;if(C.timetable._f0)C.timetable._f0=f;
  const a=C.staff.f.find(x=>x[0]=='cls');if(a)a[3]=['None'].concat(CL);
 }catch(e){}
}
function CLFIX(){
 try{
  const bad=v=>typeof v=='string'&&v&&v!='All'&&!CL.includes(v.split(' - ')[0]);
  if(bad(A.c))A.c=CL[0];
  ['ttc','hwc','dsc','students'].forEach(k=>{if(bad(FL[k]))FL[k]='All'});
  if(FL.timetable&&bad(FL.timetable))FL.timetable=CL[0];
  Object.keys(CF).forEach(k=>{if(bad(CF[k]))CF[k]='All'});
  [APS,ADS,ACS].forEach(o=>{if(o&&bad(o.c))o.c=''});
  ['rs','rc'].forEach(k=>{if(FL[k]&&typeof FL[k]=='object'&&bad(FL[k].cls))FL[k].cls=''});
 }catch(e){}
}
function CLAB(n){
 n=String(n==null?'':n).replace(/^(Class|Grade)\s*/i,'').trim();
 if(n.length<=3)return n;
 const w=n.split(/[\s-]+/).filter(Boolean);
 if(w.length>1&&/^\d+$/.test(w[w.length-1])){const t=w.slice(0,-1),h=t.length>1?t.map(x=>x[0]).join(''):t[0].slice(0,2);return(h+w[w.length-1]).slice(0,3).toUpperCase()}
 return(w.length>1?w.map(x=>x[0]).join('').slice(0,3):n.slice(0,3)).toUpperCase();
}
function CLCAN(){try{return nav(SES()).some(x=>x[0]=='setup')}catch(e){return false}}
function CLVAL(raw,ign){
 const n=String(raw==null?'':raw).replace(/\s+/g,' ').trim();
 if(!n)return{ok:false,msg:'Enter a class name'};
 if(n.length>30)return{ok:false,msg:'Class name is too long (maximum 30 characters)'};
 if(!/^[\p{L}\p{N}][\p{L}\p{N} .\-()]*$/u.test(n))return{ok:false,msg:'Use letters, numbers, spaces and - . ( ) only'};
 if(n.indexOf(' - ')>-1)return{ok:false,msg:'Do not use " - " inside the name. Write KG-1 instead'};
 if(/^(all|none)$/i.test(n))return{ok:false,msg:'This name is reserved. Choose another name'};
 if(CL.some(c=>c!==ign&&c.toLowerCase()==n.toLowerCase()))return{ok:false,msg:'This class already exists'};
 return{ok:true,name:n};
}
function CLPOS(name){
 const L=S.classes,pre=/^(play|nurs|prep|pre[\s-]?(k|school|nursery)|kg|k\.g|lkg|ukg|montessori|reception|junior|senior|early)/i,main=/^(class|grade|std|standard)\s*-?\s*\d/i;
 if(pre.test(name)){const i=L.findIndex(c=>main.test(c));if(i>-1)return i}
 return L.length;
}
function CLREFS(name){
 const skip={tt:1,struct:1,classes:1,log:1,logins:1,msgs:1,promoUndo:1,auth:1},out={},seen=new Set();
 Object.keys(S).forEach(top=>{
  if(skip[top])return;let n=0;
  const walk=(o,d)=>{if(!o||typeof o!='object'||d>6||seen.has(o))return;seen.add(o);if(Array.isArray(o)){o.forEach(x=>walk(x,d+1));return}if(o.cls===name)n++;Object.keys(o).forEach(k=>walk(o[k],d+1))};
  walk(S[top],0);if(n)out[top]=n;
 });
 return out;
}
function CLUI(old,nw){
 const mk=v=>v===old?nw:(typeof v=='string'&&v.indexOf(old+' - ')==0?nw+v.slice(old.length):v);
 const fix=o=>{if(!o||typeof o!='object')return;Object.keys(o).forEach(k=>{const v=o[k];if(typeof v=='string')o[k]=mk(v)})};
 [A,FL,CF,APS,ADS,ACS].forEach(fix);['rs','rc'].forEach(k=>{if(FL[k]&&typeof FL[k]=='object')fix(FL[k])});
}
function CLRENAME(old,nw){
 const v=CLVAL(nw,old);if(!v.ok)return v.msg;nw=v.name;
 if(nw===old)return true;
 const i=S.classes.indexOf(old);if(i<0)return'Class not found';
 S.classes[i]=nw;
 const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),seen=new Set();
 const mk=k=>k===old?nw:(k.indexOf(old+' - ')==0?nw+k.slice(old.length):null);
 const walk=(o,d,pk)=>{
  if(!o||typeof o!='object'||d>8||seen.has(o))return;seen.add(o);
  if(Array.isArray(o)){o.forEach((x,ix)=>{if(typeof x=='string'){if(x===old&&/^(cls|classes|clist)$/i.test(pk||''))o[ix]=nw}else walk(x,d+1,pk)});return}
  Object.keys(o).forEach(k=>{
   if(k==='cls'&&o[k]===old){o[k]=nw;return}
   let key=k;
   if(d>0){const nk=mk(k);if(nk!==null&&!has(o,nk)){o[nk]=o[k];delete o[k];key=nk}}
   walk(o[key],d+1,key);
  });
 };
 Object.keys(S).forEach(k=>{if(k!=='classes'&&k!=='log'&&k!=='logins')walk(S[k],1,k)});
 CLUI(old,nw);CLSYNC();lg('Class renamed: '+old+' to '+nw);
 return true;
}
function CLADD(raw){
 const v=CLVAL(raw);
 if(!v.ok){toast(v.msg);const e=$('#clsn');if(e)e.focus();return}
 if(CL.length>=60){toast('Maximum 60 classes allowed');return}
 S.classes.splice(CLPOS(v.name),0,v.name);
 if(S.struct&&S.struct[v.name]==null)S.struct[v.name]=0;
 lg('Class added: '+v.name);CLSYNC();save();toast('Class "'+v.name+'" added');draw();
}
function CLMOVE(name,dir){
 const i=S.classes.indexOf(name),j=i+dir;
 if(i<0||j<0||j>=S.classes.length)return;
 const t=S.classes[i];S.classes[i]=S.classes[j];S.classes[j]=t;
 CLSYNC();save();draw();
}
function clsRen(old,val){
 form('Rename class',[['name','Class name']],{name:val},v=>{
  const r=CLRENAME(old,v.name);
  if(r!==true){toast(r);setTimeout(()=>clsRen(old,v.name),60);return}
  toast('Class renamed');
 },'Save','<p class="mu" style="margin:0 0 10px">Students, teachers, fees, timetable, attendance and results of this class move to the new name automatically.</p>');
}
function clsInfo(title,msg){
 const m=$('#md');m.hidden=false;
 m.innerHTML=`<div class="mb"><h3>${esc(title)}</h3><p class="mu" style="margin:0 0 12px;line-height:1.55">${msg}</p><div class="ra"><button type="button" class="bt" data-a="close">OK</button></div></div>`;
}
function clsMgrCard(){
 const sug=['Play Group','Nursery','Prep','KG-1','KG-2'].filter(n=>!CL.some(c=>c.toLowerCase()==n.toLowerCase()));
 const cnt={},ct={};
 (S.students||[]).forEach(s=>{if(s.status=='Active')cnt[s.cls]=(cnt[s.cls]||0)+1});
 (S.staff||[]).forEach(s=>{if(s.cls&&s.cls!='None'&&s.status=='Active'&&!ct[s.cls])ct[s.cls]=s.name});
 const n=CL.length,armed=FL.clsdel;
 const row=(c,i)=>{
  const k=cnt[c]||0,arm=armed===c;
  const sub=(k?k+' active student'+(k==1?'':'s'):'No students yet')+(ct[c]?' &middot; '+esc(ct[c]):'');
  return`<div class="clm-r${arm?' arm':''}"><span class="clm-i">${esc(CLAB(c))}</span><div class="clm-t"><b>${esc(c)}</b><small>${arm?'Tap the bin again to delete this class':sub}</small></div><div class="clm-a"><button type="button" class="ib" data-a="clsup" data-id="${esc(c)}" aria-label="Move ${esc(c)} up"${i==0?' disabled':''}>${ic('aup')}</button><button type="button" class="ib" data-a="clsdn" data-id="${esc(c)}" aria-label="Move ${esc(c)} down"${i==n-1?' disabled':''}>${ic('adn')}</button><button type="button" class="ib" data-a="clsedit" data-id="${esc(c)}" aria-label="Rename ${esc(c)}">${ic('edit')}</button><button type="button" class="ib dl${arm?' on':''}" data-a="clsdel" data-id="${esc(c)}" aria-label="Delete ${esc(c)}">${ic('del')}</button></div></div>`;
 };
 return`<div class="card clm" id="clm"><div class="tb"><h3>Classes</h3><span class="tg b">${n} ${n==1?'class':'classes'}</span></div><p class="clm-sub">Create a class with any name. It appears automatically in admissions, students, teachers, attendance, exams, results, fees, timetable and reports.</p><div class="clm-add"><input id="clsn" type="text" maxlength="30" placeholder="New class name, e.g. Nursery" autocomplete="off" enterkeyhint="done"><button type="button" class="bt" data-a="clsadd">${ic('plus')}Add</button></div>${sug.length?`<div class="clm-sg"><span>Quick add</span>${sug.map(x=>`<button type="button" class="cp" data-a="clsq" data-id="${esc(x)}">+ ${esc(x)}</button>`).join('')}</div>`:''}<div class="clm-l">${CL.map(row).join('')}</div><p class="clm-ft">Order = promotion order. Students are promoted to the next class in this list.</p></div>`;
}
Object.assign(H,{
 clsadd(){const e=$('#clsn');CLADD(e?e.value:'')},
 clsq(k,id){CLADD(id)},
 clsedit(k,id){FL.clsdel=null;clsRen(id,id)},
 clsup(k,id){FL.clsdel=null;CLMOVE(id,-1)},
 clsdn(k,id){FL.clsdel=null;CLMOVE(id,1)},
 clsdel(k,id){
  if(CL.length<=1){clsInfo('Cannot delete','Keep at least one class in the school.');return}
  const r=CLREFS(id),lab={students:'student record',staff:'teacher / staff record',adm:'admission application',hw:'homework',ann:'announcement',rcx:'report card'},ks=Object.keys(r);
  if(ks.length){FL.clsdel=null;clsInfo('Cannot delete '+id,'<b>'+esc(id)+'</b> is still used by: '+ks.map(x=>r[x]+' '+esc(lab[x]||x)+(r[x]==1?'':'s')).join(', ')+'.<br>Move or remove them first, then delete the class.');draw();return}
  if(FL.clsdel!==id){FL.clsdel=id;draw();return}
  S.classes=S.classes.filter(c=>c!==id);S.tt=(S.tt||[]).filter(x=>x.cls!==id);if(S.struct)delete S.struct[id];
  FL.clsdel=null;lg('Class deleted: '+id);CLSYNC();CLFIX();save();toast('Class "'+id+'" deleted');draw();
 },
 clsmgr(){location.hash='#setup';setTimeout(()=>{const e=$('#clm');if(e)e.scrollIntoView({behavior:'smooth',block:'start'})},450)}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='clsn'){e.preventDefault();H.clsadd()}});
{const _d=draw;draw=function(){CLSYNC();CLREBUILD();CLFIX();return _d.apply(this,arguments)}}
{const _s=PG.setup;PG.setup=function(){return clsMgrCard()+_s.apply(this,arguments)}}

/* ESMOS: class filters as a dropdown list (every class chip row becomes one select, chips stay as the hidden source of truth) */
(function(){
if(window.__ESMOS_CFSEL)return;window.__ESMOS_CFSEL=1;
function label(b){var n=b.firstChild?String(b.firstChild.textContent||'').trim():'',c=b.querySelector('i');
 if(!n||n=='All')n='All classes';return c?n+' ('+c.textContent.trim()+')':n}
function enhance(){
 document.querySelectorAll('.cf').forEach(function(cf){
  var r=cf.querySelector('.cf-r');if(!r)return;
  var bs=[].slice.call(r.querySelectorAll('.cf-b'));if(!bs.length)return;
  var sig=bs.map(function(b){return b.getAttribute('data-id')+'|'+label(b)+'|'+(b.classList.contains('on')?1:0)}).join(';');
  var sel=cf.querySelector('select.cf-sel');
  if(sel&&sel.getAttribute('data-sig')===sig)return;
  if(!sel){
   sel=document.createElement('select');sel.className='cf-sel';sel.setAttribute('aria-label','Filter by class');
   sel.addEventListener('change',function(){
    var id=sel.value,b=[].slice.call(r.querySelectorAll('.cf-b')).filter(function(x){return x.getAttribute('data-id')===id})[0];
    if(b)b.click();
   });
   cf.insertBefore(sel,r);
  }
  sel.innerHTML='';
  bs.forEach(function(b){var o=document.createElement('option');o.value=b.getAttribute('data-id');o.textContent=label(b);if(b.classList.contains('on'))o.selected=true;sel.appendChild(o)});
  sel.setAttribute('data-sig',sig);
 });
}
var q=0;
new MutationObserver(function(){if(!q)q=requestAnimationFrame(function(){q=0;try{enhance()}catch(e){}})}).observe(document.documentElement,{childList:true,subtree:true});
try{enhance()}catch(e){}
})();

/* ===== Extra fees: add many fees at once ===== */
(function(){
const TYPES=['Security Fee','Stationery','Uniform','Books','Admission Fee','Exam Fee','Trip / Event','Other'];
const opt=(a,b)=>`<option value="${esc(a)}">${esc(b)}</option>`;
const row=()=>`<div class="xr" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px"><select name="xt" style="flex:1 1 140px">${TYPES.map(t=>opt(t,t)).join('')}</select><input name="xa" type="number" min="1" step="any" placeholder="Amount (Rs)" style="flex:1 1 110px"><button type="button" class="bt gh sm" data-xf="rm" title="Remove this fee" aria-label="Remove this fee">&times;</button><input name="xn" placeholder="Fee name" style="flex:1 1 100%;display:none"></div>`;
H.xadd=function(){
  const m=$('#md'),cls=(typeof CL!='undefined'&&CL.length)?CL:[...new Set((S.students||[]).map(s=>s.cls).filter(Boolean))],stus=stuOpts();
  m.hidden=false;
  m.innerHTML=`<form class="mb" autocomplete="off"><h3>Add extra fees</h3><p class="mu">Add one fee or many (security, stationery, uniform...) in one go.</p>
<label>Charge to<select name="to"><option>One student</option><option>Whole class</option></select></label>
<label data-w="s">Student<select name="sid">${stus.map(([a,b])=>opt(a,b)).join('')}</select></label>
<label data-w="c" style="display:none">Class<select name="cls">${cls.map(c=>opt(c,c)).join('')}</select></label>
<label>Due date<input name="due" type="date" value="${esc(today())}" required></label>
<div style="font-weight:700;margin:10px 0 6px">Fees</div><div id="xrows">${row()}</div>
<button type="button" class="bt gh sm" data-xf="add">+ Add another fee</button>
<p class="mu" id="xtot" style="margin:10px 0 0">Total: ${money(0)}</p>
<div class="ra"><button type="button" class="bt gh" data-xf="c">Cancel</button><button class="bt">Add fees</button></div></form>`;
  const f=m.querySelector('form'),rows=f.querySelector('#xrows');
  const tot=()=>{let t=0;rows.querySelectorAll('[name=xa]').forEach(i=>t+=+i.value||0);f.querySelector('#xtot').textContent='Total: '+money(t)};
  f.addEventListener('input',tot);
  f.addEventListener('change',e=>{const t=e.target;
    if(t.name=='to'){const one=t.value=='One student';f.querySelector('[data-w=s]').style.display=one?'':'none';f.querySelector('[data-w=c]').style.display=one?'none':''}
    if(t.name=='xt'){t.closest('.xr').querySelector('[name=xn]').style.display=t.value=='Other'?'':'none'}});
  f.addEventListener('click',e=>{const b=e.target.closest('[data-xf]');if(!b)return;const x=b.dataset.xf;
    if(x=='c')m.hidden=true;
    else if(x=='add'){rows.insertAdjacentHTML('beforeend',row());rows.lastElementChild.querySelector('select').focus()}
    else if(x=='rm'&&rows.children.length>1){b.closest('.xr').remove();tot()}});
  f.onsubmit=e=>{e.preventDefault();const fd=new FormData(f),items=[];
    rows.querySelectorAll('.xr').forEach(r=>{const t=r.querySelector('[name=xt]').value,a=+r.querySelector('[name=xa]').value||0,n=r.querySelector('[name=xn]').value.trim();if(a>0)items.push({xt:t,nm:n||(t=='Other'?'Other fee':t),a})});
    if(!items.length){toast('Enter an amount for at least one fee');return}
    const L=fd.get('to')=='Whole class'?act().filter(s=>s.cls==fd.get('cls')):S.students.filter(s=>s.id==+fd.get('sid'));
    if(!L.length){toast('No student found');return}
    const due=fd.get('due')||today(),bid=uid(),used=new Set((S.fees||[]).map(x=>x.id));
    const nid=()=>{let x=uid();while(used.has(x))x++;used.add(x);return x};
    L.forEach(s=>items.forEach(it=>S.fees.push({id:nid(),sid:s.id,month:it.nm,due,amount:it.a,paid:0,extra:1,xt:it.xt,bid})));
    m.hidden=true;
    lg(items.length+' extra fee(s) added for '+(L.length==1?sn(L[0].id):L.length+' students'));
    save();draw();
    toast(items.length==1&&L.length==1?'Extra fee added':items.length+' fees added for '+(L.length==1?'1 student':L.length+' students'));
  };
  const first=f.querySelector('select');if(first)first.focus();
};
})();

/* ===== Auto fee notice: every new charge goes to the parent automatically ===== */
function feeNotify(sids){
  const fn=+S.set.fine||0;
  [...new Set(sids)].forEach(id=>{
    const st=S.students.find(x=>x.id==id);if(!st||st.status=='Inactive')return;
    const rs=S.fees.filter(f=>f.sid==id&&(+f.paid||0)<(+f.amount||0)).sort((a,b)=>String(a.due||'').localeCompare(String(b.due||'')));
    if(!rs.length)return;
    let tot=0;
    const ln=rs.map(f=>{const late=f.due&&f.due<today()&&!f.fa,b=Math.max(0,(+f.amount||0)-(+f.paid||0))+(late?fn:0);tot+=b;return '- '+f.month+': '+money(b)+(f.due?' (due '+fmtD(f.due)+')':'')}).join('\n');
    sendMsg(id,'Fee challan','Dear '+(st.guardian||'Parent')+', fee details for '+st.name+' ('+st.cls+'):\n'+ln+'\nTotal payable: '+money(tot)+'. You can view and print the challan in the parent portal. - '+(S.set.name||'School'));
  });
}
function feeAuto(){
  if(typeof S=='undefined'||!S||!S.fees||!S.set||!S.msgs)return;
  let role='';try{role=(SES()||{}).role}catch(e){}
  if(role=='parent'||role=='student')return;
  if(!S.set.feeAuto){S.fees.forEach(f=>{f.nt=1});S.set.feeAuto=1;try{save()}catch(e){}return}
  const nw=S.fees.filter(f=>!f.nt&&(+f.amount||0)>0);
  if(!nw.length)return;
  nw.forEach(f=>{f.nt=1});
  feeNotify(nw.map(f=>f.sid));
  try{save()}catch(e){}
}
(function(){const _d=draw;draw=function(){try{feeAuto()}catch(e){}return _d.apply(this,arguments)}})();

/* ESMOS: show / hide password (eye) on every password box */
(function(){
var ON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
OFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.9 17.9A10.7 10.7 0 0 1 12 19C5.6 19 2 12 2 12a18.5 18.5 0 0 1 5.1-5.9M9.9 5.2A9.7 9.7 0 0 1 12 5c6.4 0 10 7 10 7a18.6 18.6 0 0 1-2.2 3.2M1 1l22 22M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
function enh(i){
  if(i.dataset.eye||!i.parentNode)return;i.dataset.eye='1';
  var cs=getComputedStyle(i),w=document.createElement('span');w.className='pw-w';
  w.style.margin=cs.margin;i.style.margin='0';
  i.parentNode.insertBefore(w,i);w.appendChild(i);
  var b=document.createElement('button');b.type='button';b.className='pw-e';b.setAttribute('aria-label','Show password');b.innerHTML=ON;
  b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var show=i.type=='password';i.type=show?'text':'password';b.innerHTML=show?OFF:ON;b.classList.toggle('on',show);b.setAttribute('aria-label',show?'Hide password':'Show password');try{i.focus()}catch(x){}});
  w.appendChild(b);
}
function scan(){try{document.querySelectorAll('input[type=password]:not([data-eye])').forEach(enh)}catch(e){}}
var q=0;new MutationObserver(function(){if(q)return;q=requestAnimationFrame(function(){q=0;scan()})}).observe(document.body,{childList:true,subtree:true});
scan();
})();


/* ===== v30: parent/student get their own monthly or yearly challan; admin sends challans ===== */
function GCP(s,L0,fy,yrs){if(!L0.length)return'';const ms=L0.slice().sort((a,b)=>String(b.due||'').localeCompare(String(a.due||''))),mo=ms.map(f=>`<option value="${f.id}">${esc(f.month)} - ${fst(f)}</option>`).join(''),yo=yrs.map(y=>`<option value="${y}">${y}</option>`).join('');return`<div class="gcp"><div class="gch"><b>Get my challan</b><small>Choose a month or a full year and generate it. Print it or save it as PDF.</small></div><div class="gcr"><label>Monthly<select data-gcm>${mo}</select></label><button type="button" class="bt blue" data-a="gcm">Generate</button></div><div class="gcr"><label>Yearly<select data-gcy>${yo}</select></label><button type="button" class="bt o" data-a="gcy" data-id="${s.id}">Generate</button></div><button type="button" class="bt gh" data-a="chrec" data-id="${s.id}" style="margin-top:10px;width:100%">Challan records (every month and year)</button></div>`}
H.chrec=function(k,id){ESMOS_CHALLAN.records(id||'')};
H.gcm=function(){const e=document.querySelector('[data-gcm]');if(e&&e.value)ESMOS_CHALLAN.view(e.value)};
H.gcy=function(k,id){const e=document.querySelector('[data-gcy]');if(e&&e.value)ESMOS_CHALLAN.viewYear(id,e.value)};
H.chsend=function(k,id){const r=S.fees.find(f=>f.id==id);if(!r)return;feeNotify([r.sid]);save();draw();toast('Challan sent to the parent portal and the WhatsApp queue')};
H.chsall=function(){const ids=[...new Set(S.fees.filter(f=>(+f.paid||0)<(+f.amount||0)).map(f=>f.sid))];if(!ids.length){toast('No unpaid challans to send');return}if(!confirm('Send unpaid challans to '+ids.length+' parent(s)? They are also visible in each parent and student portal.'))return;feeNotify(ids);save();draw();toast('Challans sent to '+ids.length+' parent(s)')};
;/*ESMOS-GUIDE*/
;(function(){'use strict';var D=document,W=window;try{
/* ===== ESMOS AI Guide: knowledge base (built from the real ESMOS screens) ===== */
var NAMES={dashboard:"Dashboard",announce:"Announcements",rating:"Ratings & Rankings",complaints:"Complaints",students:"Students",fees:"Fee Management",xfees:"Extra Fees",whatsapp:"WhatsApp Automation",attendance:"Attendance",staff:"Teachers & Staff",reports:"Staff Weekly Reports",exams:"Examinations & Results",homework:"Homework & Assignments",approvals:"Approvals",timetable:"Timetable",datesheet:"Datesheet & Scheme",finance:"Finance",payroll:"Payroll",admissions:"Admissions",parents:"Parent Portal",roles:"Roles & Permissions",setup:"Settings & Security",logins:"Portal Logins",me:"My Profile",myatt:"My Attendance",mytt:"My Timetable",mydsh:"Datesheet & Scheme",adash:"Accounts Dashboard",acollect:"Collect Fee",apays:"Payments & Daily Report",adef:"Defaulters",student:"My Portal",prate:"Performance",pfee:"Fees",patt:"Attendance",pres:"Results",phw:"Homework",ptt:"Timetable",pdsh:"Datesheet & Scheme","hubs:apps":"Mini Apps","hubs:help":"Help Center","hubs:guide":"User Guide","hubs:sec":"Security & Privacy","hubs:about":"About ESMOS"};
var APPD={
dashboard:["Your school at a glance: students by class, fee status, recent payments, new students and attendance.","School ka overview: class-wise students, fee status, recent payments, naye students aur attendance."],
announce:["Send notices and updates to parents, students and teachers.","Parents, students aur teachers ko notices aur updates bhejne ke liye."],
rating:["Weekly ratings and class rankings (Study, Behaviour, Cleanliness, Discipline, Class Participation, Homework).","Weekly ratings aur class rankings (Study, Behaviour, Cleanliness, Discipline, Class Participation, Homework)."],
complaints:["Complaints from parents, replies and follow-up.","Parents ki complaints, un ke jawab aur follow-up."],
students:["Registration, student profiles, class assignment, promotion and class management.","Student registration, profiles, class assignment, promotion aur classes ka intezam."],
fees:["Challans, fee collection, payments, discounts, receipts and defaulters.","Challans, fee collection, payments, discount, receipts aur defaulters."],
xfees:["One-time fees such as security, stationery and uniform.","Aik martaba wali fees jaise security, stationery aur uniform."],
whatsapp:["Reminders, alerts and notices sent to parents on WhatsApp.","Parents ko WhatsApp par reminders, alerts aur notices bhejna."],
attendance:["Mark, correct and review student and teacher attendance.","Students aur teachers ki attendance lagana, theek karna aur dekhna."],
staff:["Teacher and staff profiles, class teacher and subject assignment, class access and salary structure.","Teachers aur staff ki profiles, class teacher aur subject assignment, class access aur salary structure."],
reports:["Teachers submit weekly reports and the admin reviews them.","Teachers weekly report submit karte hain aur admin review karta hai."],
exams:["Enter marks, add subjects, build report cards and send them for approval.","Marks enter karna, subjects add karna, report cards banana aur approval ke liye bhejna."],
homework:["Give homework and assignments to a class or to students by name.","Class ya students ko naam se homework aur assignments dena."],
approvals:["The admin approves report cards before students and parents can see them.","Admin report cards approve karta hai, us ke baad students aur parents dekh sakte hain."],
timetable:["Class timetables, periods, period timings and substitutes.","Class timetable, periods, period timings aur substitutes."],
datesheet:["Exam datesheets and the lesson scheme for every class.","Har class ki exam datesheet aur lesson scheme."],
finance:["Revenue, expenses, net profit and fees by class.","Revenue, expenses, net profit aur class-wise fees."],
payroll:["Monthly salaries, salary slips and salary payments.","Mahana salaries, salary slips aur salary payments."],
admissions:["Admission applications from application to enrollment.","Admission applications, application se enrollment tak."],
parents:["Preview exactly what a parent sees in the Parent Portal.","Dekhein ke Parent Portal mein parent ko kya nazar aata hai."],
roles:["Access control: module permissions, individual teacher permissions, teacher assignment, activity log and login history.","Access control: module permissions, individual teacher permissions, teacher assignment, activity log aur login history."],
setup:["School profile, branding, classes, password and security, backup and restore.","School profile, branding, classes, password aur security, backup aur restore."],
logins:["Usernames and passwords for every portal: students, parents and teachers.","Har portal ke usernames aur passwords: students, parents aur teachers."],
me:["Your profile, salary payments, weekly reports and assigned classes.","Aap ki profile, salary payments, weekly reports aur assigned classes."],
myatt:["Mark and review your own attendance.","Apni attendance lagana aur dekhna."],
mytt:["Your personal weekly timetable.","Aap ka apna weekly timetable."],
mydsh:["Exam datesheets and the lesson scheme.","Exam datesheets aur lesson scheme."],
adash:["Collections, dues and expenses at a glance.","Collections, dues aur expenses ek nazar mein."],
acollect:["Find a student by roll no, admission no or name and collect the fee.","Roll no, admission no ya naam se student dhoondein aur fee wasool karein."],
apays:["Every payment received, by date and payment mode.","Har wasool hui payment, date aur mode ke hisaab se."],
adef:["Overdue fees and parent reminders.","Overdue fees aur parents ko reminders."],
student:["Your home page: attendance, fees and results.","Aap ka home page: attendance, fees aur results."],
prate:["Ratings, weekly progress and teacher feedback.","Ratings, weekly progress aur teacher feedback."],
pfee:["Fee challans, payment status and challan records for every month and year.","Fee challans, payment status aur har mahine/saal ke challan records."],
patt:["Daily, monthly and yearly attendance record.","Rozana, mahana aur salana attendance record."],
pres:["Report card with marks and grades.","Marks aur grades ke saath report card."],
phw:["Homework and assignments from teachers.","Teachers ki taraf se homework aur assignments."],
ptt:["Weekly class timetable.","Haftawar class timetable."],
pdsh:["Exam datesheet and lesson scheme.","Exam datesheet aur lesson scheme."]};
/* id | roles(a=admin e=employee p=parent s=student) | route (role:route list, a|b = first available) | EN title | UR title | keywords | EN steps | UR steps | EN tip | UR tip */
var TASKS=[
["att-mark","ae","attendance","Mark student attendance","Students ki attendance lagana","attendance mark student class present absent daily today save lagana hazri parents alert",
"Open <b>Attendance</b> and stay on the <b>Students</b> tab.¦Pick the class (the class buttons show how many are marked, like 2/2) and the date. Use <b>← Previous</b> / <b>Next →</b> to change the day.¦Tap <b>P</b> (present), <b>A</b> (absent), <b>L</b> (leave) or <b>T</b> (late) for each student. Tip: tap <b>Mark all present</b> first, then change only the absent ones.¦Tap <b>Save and alert parents</b>. Use <b>Next class →</b> to go to the next class.",
"<b>Attendance</b> kholen aur <b>Students</b> tab par rahein.¦Class chunein (class buttons par 2/2 jaisa count dikhta hai) aur date chunein. Din badalne ke liye <b>← Previous</b> / <b>Next →</b> dabayen.¦Har student ke liye <b>P</b> (present), <b>A</b> (absent), <b>L</b> (leave) ya <b>T</b> (late) dabayen. Aasan tareeqa: pehle <b>Mark all present</b> dabayen, phir sirf ghair-hazir students badlein.¦<b>Save and alert parents</b> dabayen. Agli class ke liye <b>Next class →</b> dabayen.",
"A wrong mark can be corrected later from the same screen.","Galat mark baad mein isi screen se theek ho sakta hai."],
["att-teachers","a","attendance","Mark teachers' attendance","Teachers ki attendance lagana","attendance teacher staff mark today ustad hazri",
"Open <b>Attendance</b>.¦Switch to the <b>Teachers</b> tab.¦Mark each teacher present or absent and save.",
"<b>Attendance</b> kholen.¦<b>Teachers</b> tab par jayen.¦Har teacher ko present ya absent mark karke save karein.","",""],
["att-own","e","myatt","My own attendance (check in)","Meri apni attendance","attendance my own mark teacher myself meri apni",
"Open <b>My Attendance</b>.¦Tap <b>Mark today's attendance</b>.¦Your records are listed below. Filter them by year and month.",
"<b>My Attendance</b> kholen.¦<b>Mark today's attendance</b> dabayen.¦Neeche aap ka record nazar ayega. Saal aur mahine se filter kar sakte hain.","",""],
["att-report","a","attendance","See attendance reports","Attendance ki report dekhna","attendance report class percent percentage monthly view check history graph",
"Open <b>Attendance</b>.¦Use <b>Class-wise</b> for each class's attendance % this month, or <b>Today</b> for today's picture.¦The <b>Dashboard</b> also shows an attendance graph for the last 5 days.",
"<b>Attendance</b> kholen.¦<b>Class-wise</b> tab mein har class ki is mahine ki attendance % dekhein, ya <b>Today</b> tab mein aaj ki.¦<b>Dashboard</b> par pichle 5 din ka attendance graph bhi hota hai.","",""],
["att-view","ps","patt","See attendance record","Attendance dekhna","attendance view see check record daily monthly yearly absent present dekhna my",
"Open <b>Attendance</b>.¦Choose <b>Daily</b>, <b>Monthly</b> or <b>Yearly</b>.¦Pick the month, year or date you want to check.",
"<b>Attendance</b> kholen.¦<b>Daily</b>, <b>Monthly</b> ya <b>Yearly</b> chunein.¦Jo mahina, saal ya date dekhni hai wo chunein.","",""],
["fee-collect","ae","fees|acollect","Collect a fee payment","Fee wasool karna (payment lena)","fee collect payment receive pay paid jama wasool student parent amount cash collection partial receipt",
"Open <b>Fee Management</b> (accountants: <b>Collect Fee</b>).¦Find the student in <b>Unpaid students</b>, or search by name, roll no or class.¦Tap <b>Collect</b>, enter the amount received and confirm. A part payment shows as <b>Partial</b>.¦After saving, tap <b>Receipt</b> on that record to print or share the receipt.",
"<b>Fee Management</b> kholen (accountant: <b>Collect Fee</b>).¦<b>Unpaid students</b> mein student dhoondein, ya naam, roll no ya class se search karein.¦<b>Collect</b> dabayen, wasool hui raqam likhein aur confirm karein. Adhi payment ho to status <b>Partial</b> dikhega.¦Save ke baad us record par <b>Receipt</b> dabakar receipt print ya share karein.",
"Paid fees move into revenue as soon as the payment is recorded.","Payment record hote hi fee revenue mein shamil ho jati hai."],
["fee-edit","ae","fees","Update a student's fee record","Student ki fee update karna","fee edit update change student record amount discount correct delete history wrong galat",
"Open <b>Fee Management</b> and go to <b>Student fee records</b>.¦Search the student by name, roll no or class. You can also filter by month, year or status (<b>Paid</b>, <b>Unpaid</b>, <b>Partial</b>).¦On the student's record tap <b>Edit</b> to change the details, <b>Discount</b> to give a discount, <b>History</b> to see past payments, or <b>Delete</b> to remove a wrong record.¦Save your change.",
"<b>Fee Management</b> kholen aur <b>Student fee records</b> tak jayen.¦Student ko naam, roll no ya class se search karein. Month, year ya status (<b>Paid</b>, <b>Unpaid</b>, <b>Partial</b>) se filter bhi kar sakte hain.¦Student ke record par <b>Edit</b> se details badlein, <b>Discount</b> se discount dein, <b>History</b> se purani payments dekhein, ya galat record ko <b>Delete</b> karein.¦Tabdeeli save karein.",
"If you only need to record money received, use Collect instead of Edit.","Agar sirf paisay wasool karne hain to Edit ke bajaye Collect use karein."],
["fee-challan","ae","fees","Generate and send fee challans","Fee challans banana aur bhejna","challan generate monthly yearly create send print parents banana voucher slip bulk",
"Open <b>Fee Management</b>.¦Set the amounts first in <b>Class-wise fee structure</b> (and <b>New fee</b> for extra heads).¦Tap <b>Generate monthly challans</b> (or <b>Generate yearly challans</b>) and choose the class and month.¦Tap <b>Send challans to parents</b> to send them, or <b>Print challans</b> to print.",
"<b>Fee Management</b> kholen.¦Pehle <b>Class-wise fee structure</b> mein raqam set karein (aur zaroorat ho to <b>New fee</b>).¦<b>Generate monthly challans</b> (ya <b>Generate yearly challans</b>) dabayen aur class aur mahina chunein.¦<b>Send challans to parents</b> se bhejein, ya <b>Print challans</b> se print karein.",
"Use <b>Challan setup</b> to adjust how the challan looks.","Challan ka design/details <b>Challan setup</b> se badlein."],
["fee-structure","ae","fees","Set the class-wise fee structure","Class-wise fee structure set karna","fee structure class set amount monthly tuition head price rate setup",
"Open <b>Fee Management</b>.¦Tap <b>Class-wise fee structure</b>.¦Enter the fee amount for each class and save.¦Use <b>New fee</b> to add another type of fee.",
"<b>Fee Management</b> kholen.¦<b>Class-wise fee structure</b> dabayen.¦Har class ki fee likhein aur save karein.¦Doosri qism ki fee ke liye <b>New fee</b> use karein.","",""],
["fee-pending","ae","fees|adef","See unpaid fees and defaulters","Unpaid fees aur defaulters dekhna","fee unpaid pending defaulter overdue due baqaya list reminder students not paid kis ne nahi diya",
"Open <b>Fee Management</b>. The <b>Unpaid students</b> list shows who still owes fees, and the filters <b>Unpaid</b> and <b>Partial</b> narrow the records.¦Accountants can open <b>Defaulters</b> to see overdue fees with parent reminders.¦To remind parents, open <b>WhatsApp Automation</b> and tap <b>Run reminders now</b>.",
"<b>Fee Management</b> kholen. <b>Unpaid students</b> list mein dikhta hai kis ki fee baqi hai, aur <b>Unpaid</b> / <b>Partial</b> filters se records chhote kar sakte hain.¦Accountant <b>Defaulters</b> app mein overdue fees aur parents ke reminders dekh sakte hain.¦Parents ko yaad dilane ke liye <b>WhatsApp Automation</b> mein <b>Run reminders now</b> dabayen.",
"Finance shows the total Pending fees too.","Finance mein kul Pending fees bhi nazar aati hain."],
["fee-history","ae","fees|apays","Find a receipt or payment history","Receipt ya payment history dekhna","fee receipt history payment record past paid date mode report daily rasid",
"Open <b>Fee Management</b> and find the student's record.¦Tap <b>Receipt</b> for a paid record, or <b>History</b> to see every payment.¦Accountants: open <b>Payments & Daily Report</b> to see all payments by date and mode.",
"<b>Fee Management</b> kholen aur student ka record dhoondein.¦Paid record par <b>Receipt</b>, ya tamam payments ke liye <b>History</b> dabayen.¦Accountant <b>Payments & Daily Report</b> mein tamam payments date aur mode ke hisaab se dekh sakte hain.","",""],
["fee-extra","ae","xfees","Add extra one-time fees","Extra fees lagana","extra fee security stationery uniform one time other add charge",
"Open <b>Extra Fees</b>.¦Tap <b>Add extra fees</b>, choose the student(s) and the fee type (security, stationery, uniform, etc.).¦Use <b>Print fee list</b> or <b>Print challans</b> when needed.",
"<b>Extra Fees</b> kholen.¦<b>Add extra fees</b> dabayen, student(s) aur fee ki qism (security, stationery, uniform wagera) chunein.¦Zaroorat par <b>Print fee list</b> ya <b>Print challans</b> dabayen.","",""],
["fee-view","ps","pfee","View or download the fee challan","Fee challan dekhna / download karna","fee challan view download see status paid unpaid pending month year generate dekhna kahan my",
"Open <b>Fees</b>.¦Choose <b>Monthly</b> or <b>Yearly</b> and pick the month or year.¦Tap <b>Challan</b> to open the challan. <b>Challan records</b> lists every month and year with its status.",
"<b>Fees</b> kholen.¦<b>Monthly</b> ya <b>Yearly</b> chunein aur mahina ya saal select karein.¦<b>Challan</b> dabakar challan kholen. <b>Challan records</b> mein har mahine aur saal ka status dekh sakte hain.",
"Fees are paid at the school. Your payment shows as Paid after the school records it.","Fees school mein jama hoti hai. School record kar de to status Paid ho jata hai."],
["fee-fine","ae","fees","Fines and late fees","Fine / late fee ka masla","fee fine penalty late challan charge jurmana overdue apply mark add remove waive",
"Fines are part of <b>Fee Management</b>, together with challans and payments.¦Open <b>Challan setup</b> to check how fines are applied on challans.¦To change the amount for one student, open <b>Student fee records</b>, find the student and tap <b>Edit</b> (or <b>Discount</b>).¦If you cannot find the option you need, tap Contact support and we will guide you.",
"Fine <b>Fee Management</b> ka hissa hai, challans aur payments ke saath.¦<b>Challan setup</b> mein dekhein ke challans par fine kaise lagta hai.¦Aik student ki raqam badalni ho to <b>Student fee records</b> mein student dhoondein aur <b>Edit</b> (ya <b>Discount</b>) dabayen.¦Zaroori option na mile to Contact support dabayen, hum rehnumai karenge.","",""],
["wa-remind","ae","whatsapp","Send WhatsApp reminders and messages to parents","Parents ko WhatsApp reminders/messages bhejna","whatsapp reminder alert message send parents fee absent announcement holiday template automatic rule overdue bhejna sms",
"Open <b>WhatsApp Automation</b>.¦Under <b>Automatic rules</b>, switch on the reminders you want (fee reminder after the due date, absent alerts, payment receipts).¦To send now, tap <b>Run reminders now</b>.¦For a custom message use <b>Send a message</b>: choose who gets it, pick a template (Fee reminder, Absent alert, Announcement, Holiday), edit the text and tap <b>Send on WhatsApp</b>.¦Track <b>All</b>, <b>Queued</b> and <b>Sent</b> messages in the log.",
"<b>WhatsApp Automation</b> kholen.¦<b>Automatic rules</b> mein jo reminders chahiye on karein (due date ke baad fee reminder, absent alert, payment receipt).¦Abhi bhejne ke liye <b>Run reminders now</b> dabayen.¦Apna message bhejne ke liye <b>Send a message</b> use karein: kis ko bhejna hai chunein, template (Fee reminder, Absent alert, Announcement, Holiday) lein, text badlein aur <b>Send on WhatsApp</b> dabayen.¦Log mein <b>All</b>, <b>Queued</b> aur <b>Sent</b> messages dekh sakte hain.",
"Parent numbers must be in 03xx xxxxxxx or 923xx xxxxxxx format.","Parent ka number 03xx xxxxxxx ya 923xx xxxxxxx format mein hona chahiye."],
["stu-add","ae","students","Add a new student","Naya student add karna","student add new create register enroll naya bacha profile daakhil",
"Open <b>Students</b>.¦Tap <b>Add student</b>.¦Fill in the student's details: name, class, guardian and the guardian's WhatsApp number. Then save.¦The student appears under their class. Their portal login can be set in <b>Portal Logins</b>.",
"<b>Students</b> kholen.¦<b>Add student</b> dabayen.¦Student ki details likhein: naam, class, guardian aur guardian ka WhatsApp number. Phir save karein.¦Student apni class mein nazar aa jayega. Us ka portal login <b>Portal Logins</b> mein set hota hai.",
"The parent's WhatsApp number is the parent's login username.","Parent ka WhatsApp number hi parent ka login username hota hai."],
["stu-find","ae","students","Find or edit a student","Student dhoondna ya edit karna","student find search edit update change details profile class guardian phone number correct delete badalna",
"Open <b>Students</b>.¦Type in the search box (name, roll no or guardian), or tap a class button to see only that class. <b>Expand all</b> opens every class.¦Open the student's record to view or edit the details, then save.¦To move a student to another class, edit their class the same way (or use Promote at the end of a session).",
"<b>Students</b> kholen.¦Search box mein naam, roll no ya guardian likhein, ya class button dabayen. <b>Expand all</b> se saari classes khul jati hain.¦Student ka record khol kar details dekhein ya edit karke save karein.¦Class badalni ho to isi tarah class edit karein (ya session ke end par Promote use karein).","",""],
["stu-promote","a","students","Promote students to the next class / start a new session","Students ko agli class mein promote karna","promote promotion new session next class year end move upgrade naya session all students change class bulk",
"Open <b>Students</b>.¦Tap <b>Promote / New session</b> to promote everyone, or tap <b>Promote</b> on a single class.¦Check the list and confirm.¦The promotion order follows your class order in <b>Settings & Security → Classes</b>.",
"<b>Students</b> kholen.¦Sab ko promote karne ke liye <b>Promote / New session</b>, ya aik class ke liye us class par <b>Promote</b> dabayen.¦List dekh kar confirm karein.¦Promotion ki tarteeb <b>Settings & Security → Classes</b> mein class order ke mutabiq hoti hai.","",""],
["class-create","a","setup|students","Create a new class","Nayi class banana","class create new add nursery prep kg play group manage classes naya section banana",
"Open <b>Settings & Security</b> and find <b>Classes</b> (or tap <b>+ Manage classes</b> in Students).¦Type the new class name, for example <i>Nursery</i>, and tap <b>Add</b>. Quick buttons such as <b>+ Nursery</b> and <b>+ Prep</b> add common classes in one tap.¦The new class appears automatically in admissions, students, attendance, exams, fees and timetable.",
"<b>Settings & Security</b> mein <b>Classes</b> kholen (ya Students mein <b>+ Manage classes</b> dabayen).¦Nayi class ka naam likhein, jaise <i>Nursery</i>, aur <b>Add</b> dabayen. <b>+ Nursery</b>, <b>+ Prep</b> jaise quick buttons aik tap mein common classes add kar dete hain.¦Nayi class admissions, students, attendance, exams, fees aur timetable mein khud nazar aane lagti hai.",
"The order of classes is also the promotion order.","Classes ki tarteeb hi promotion ki tarteeb hoti hai."],
["adm-apply","ae","admissions","Handle admission applications","Admission applications sambhalna","admission form application new apply approve reject waiting list enroll dakhila applicant online",
"Open <b>Admissions</b>.¦Tap <b>New application</b> and enter the applicant's details.¦Use the tabs <b>Applied</b>, <b>Waiting</b>, <b>Approved</b> and <b>Rejected</b> to see each stage.¦On an application tap <b>Approve</b> to enroll, <b>Waiting list</b> to hold it, or <b>Reject</b>.",
"<b>Admissions</b> kholen.¦<b>New application</b> dabayen aur applicant ki details likhein.¦<b>Applied</b>, <b>Waiting</b>, <b>Approved</b> aur <b>Rejected</b> tabs se har marhala dekhein.¦Application par <b>Approve</b> (enroll), <b>Waiting list</b> (rok kar rakhna) ya <b>Reject</b> dabayen.","",""],
["staff-add","ae","staff","Add a teacher or staff member","Teacher / staff add karna","teacher staff add new create register employee salary profile role hire naya",
"Open <b>Teachers & Staff</b>.¦Tap <b>Add staff</b>.¦Enter the profile: name, role, subjects/classes and salary structure, then save.¦Set their portal login in <b>Portal Logins → Teachers</b>.",
"<b>Teachers & Staff</b> kholen.¦<b>Add staff</b> dabayen.¦Profile likhein: naam, role, subjects/classes aur salary structure, phir save karein.¦Us ka portal login <b>Portal Logins → Teachers</b> mein set karein.","",""],
["class-teacher","a","staff|roles","Make a teacher the Class Teacher","Teacher ko Class Teacher banana","classteacher teacher class assign make set subject incharge banana appoint",
"Open <b>Teachers & Staff</b>.¦Find the teacher and tap <b>Edit</b>.¦Set the <b>Class Teacher</b> class (and the subjects they teach) and save.¦Check the result in <b>Roles & Permissions → Teacher assignment</b>, which lists every class with its Class Teacher and subject teachers.",
"<b>Teachers & Staff</b> kholen.¦Teacher ko dhoondein aur <b>Edit</b> dabayen.¦<b>Class Teacher</b> wali class (aur jo subjects parhate hain) set karke save karein.¦Nateeja <b>Roles & Permissions → Teacher assignment</b> mein dekhein, jahan har class ka Class Teacher aur subject teachers likhe hote hain.",
"Teacher assignment is view-only in Roles & Permissions. Change it from Teachers & Staff.","Roles & Permissions mein Teacher assignment sirf dekhne ke liye hai. Badalna Teachers & Staff se hota hai."],
["teacher-access","a","staff|roles","Control what a teacher can open","Teacher ko kya kholne ki ijazat hai (access/permissions)","teacher access permission module allow block class access role rights restrict ijazat dikhna",
"To choose which classes a teacher can use: open <b>Teachers & Staff</b> and tap <b>Class access</b> on that teacher.¦To choose which mini apps a teacher can open: open <b>Roles & Permissions</b> and use <b>Module permissions</b> for a whole role, or <b>Individual teacher permissions</b> for one person.¦<b>Reset to default</b> restores the standard permissions.",
"Teacher kaun si classes use kare: <b>Teachers & Staff</b> mein us teacher par <b>Class access</b> dabayen.¦Teacher kaun se mini apps khol sake: <b>Roles & Permissions</b> mein pure role ke liye <b>Module permissions</b>, ya aik shakhs ke liye <b>Individual teacher permissions</b> use karein.¦<b>Reset to default</b> standard permissions wapas laata hai.","",""],
["roles-log","a","roles","See the activity log and login history","Activity log aur login history dekhna","activity log history login who did audit track security record kis ne kiya",
"Open <b>Roles & Permissions</b>.¦Scroll to <b>Activity log</b> to see who did what, and <b>Login history</b> to see who signed in.¦Use <b>CSV</b>, <b>Excel</b> or <b>Print</b> to export.",
"<b>Roles & Permissions</b> kholen.¦<b>Activity log</b> mein dekhein kis ne kya kiya, aur <b>Login history</b> mein kaun login hua.¦Export ke liye <b>CSV</b>, <b>Excel</b> ya <b>Print</b> use karein.","",""],
["exam-marks","ae","exams","Enter exam marks","Exam ke marks enter karna","marks enter exam result add subject test monthly midterm final save grade number likhna",
"Open <b>Examinations & Results</b>.¦Pick the class, the test (<b>Monthly test</b>, <b>Midterm</b> or <b>Final</b>) and the subject. Use <b>+ Add subject</b> if a subject is missing.¦Type each student's marks, then tap <b>Save all marks</b>. For one student only, use <b>Add single mark</b>.¦Fix a mistake later with <b>Edit</b> or <b>Delete</b> on that mark.",
"<b>Examinations & Results</b> kholen.¦Class, test (<b>Monthly test</b>, <b>Midterm</b> ya <b>Final</b>) aur subject chunein. Subject na ho to <b>+ Add subject</b> dabayen.¦Har student ke marks likhein aur <b>Save all marks</b> dabayen. Sirf aik student ke liye <b>Add single mark</b> use karein.¦Ghalti ho to us mark par <b>Edit</b> ya <b>Delete</b> dabayen.",
"You can only enter marks for subjects set for that class.","Sirf wohi subjects ke marks enter ho sakte hain jo us class ke liye set hain."],
["exam-send","ae","exams","Send results for approval","Results ko approval ke liye bhejna","result report card send approval admin publish pipeline submit",
"Open <b>Examinations & Results</b> after entering all marks.¦Open <b>Report cards</b> to check a student's report card.¦Tap <b>Send class to admin for approval</b>.¦The admin approves it in <b>Approvals</b>; only then can students and parents see it.",
"Saare marks enter karne ke baad <b>Examinations & Results</b> kholen.¦<b>Report cards</b> mein kisi student ka report card check karein.¦<b>Send class to admin for approval</b> dabayen.¦Admin <b>Approvals</b> mein approve karta hai; us ke baad hi students aur parents dekh sakte hain.","",""],
["exam-approve","ae","approvals","Approve report cards","Report cards approve karna","approve approval report card result admin publish view teacher marks check",
"Open <b>Approvals</b>.¦You'll see <b>Teacher-wise marks</b> waiting for approval.¦Tap <b>View</b> to check the report cards, then approve them.¦After approval students and parents can see the results.",
"<b>Approvals</b> kholen.¦<b>Teacher-wise marks</b> mein approval ke muntazir marks nazar ayenge.¦<b>View</b> dabakar report cards check karein, phir approve karein.¦Approval ke baad students aur parents results dekh sakte hain.","",""],
["result-view","ps","pres","See the result / report card","Result / report card dekhna","result report card marks grade view see check natija kahan milega position my",
"Open <b>Results</b>.¦Your report card with marks and grades is shown there.",
"<b>Results</b> kholen.¦Wahan marks aur grades ke saath report card nazar aata hai.",
"Results appear only after the school approves them.","Results school ke approve karne ke baad hi nazar aate hain."],
["hw-give","ae","homework","Give homework or an assignment","Homework / assignment dena","homework assignment give class student teacher task dena set",
"Open <b>Homework & Assignments</b>.¦Tap <b>+ Give homework / assignment</b>.¦Choose the class and students, add the subject and details, then save.",
"<b>Homework & Assignments</b> kholen.¦<b>+ Give homework / assignment</b> dabayen.¦Class aur students chunein, subject aur details likhein, phir save karein.","",""],
["hw-view","ps","phw","See homework","Homework dekhna","homework assignment view see check kahan dekhun today my",
"Open <b>Homework</b>.¦Filter by month and year if needed.¦Your homework and assignments are listed there.",
"<b>Homework</b> kholen.¦Zaroorat ho to month aur year se filter karein.¦Aap ka homework aur assignments wahan likhe hote hain.","",""],
["tt-manage","ae","timetable","Create or change the timetable","Timetable banana ya badalna","timetable create edit change add period class teacher substitute timing send banana schedule",
"Open <b>Timetable</b> and choose the class.¦Tap <b>+ Add period</b> and set the day, subject and teacher.¦Use <b>Period timings</b> to set the period times.¦Tap <b>Send timetable</b> to share it. Switch between <b>Day</b> and <b>Week</b> view.",
"<b>Timetable</b> kholen aur class chunein.¦<b>+ Add period</b> dabayen aur din, subject aur teacher set karein.¦<b>Period timings</b> mein periods ka waqt set karein.¦<b>Send timetable</b> se share karein. <b>Day</b> aur <b>Week</b> view badal sakte hain.","",""],
["tt-view","eps","mytt|ptt|timetable","See the timetable","Timetable dekhna","timetable view see check schedule today week class period dekhna my",
"Open the <b>Timetable</b> app.¦Switch between <b>Day</b> and <b>Week</b>, and use <b>‹ Prev</b> / <b>Next ›</b> to change the week.",
"<b>Timetable</b> app kholen.¦<b>Day</b> aur <b>Week</b> view badlein, aur <b>‹ Prev</b> / <b>Next ›</b> se hafta badlein.","",""],
["ds-manage","ae","datesheet","Create an exam datesheet or lesson scheme","Datesheet / lesson scheme banana","datesheet exam date schedule create new send copy scheme lesson syllabus banana",
"Open <b>Datesheet & Scheme</b>.¦Tap <b>+ New datesheet</b>, choose the exam and class and add the papers.¦Tap <b>Send</b> to share it, or <b>Copy to other classes</b> to reuse it.¦Use the <b>Lesson Scheme</b> tab for the lesson plan.",
"<b>Datesheet & Scheme</b> kholen.¦<b>+ New datesheet</b> dabayen, exam aur class chunein aur papers add karein.¦<b>Send</b> se share karein, ya <b>Copy to other classes</b> se doosri classes mein copy karein.¦Lesson plan ke liye <b>Lesson Scheme</b> tab use karein.","",""],
["ds-view","eps","mydsh|pdsh","See the exam datesheet","Exam datesheet dekhna","datesheet exam date schedule view see lesson scheme paper kab",
"Open <b>Datesheet & Scheme</b>.¦Use <b>Datesheet</b> for exam dates, or <b>Lesson Scheme</b> for the lesson plan.",
"<b>Datesheet & Scheme</b> kholen.¦Exam dates ke liye <b>Datesheet</b>, lesson plan ke liye <b>Lesson Scheme</b> dekhein.","",""],
["ann-send","ae","announce","Send an announcement","Announcement / notice bhejna","announcement notice send post new message update parents students elan",
"Open <b>Announcements</b>.¦Tap <b>+ New announcement</b>.¦Write the notice, choose who should see it and send.",
"<b>Announcements</b> kholen.¦<b>+ New announcement</b> dabayen.¦Notice likhein, chunein kis ko dikhana hai aur bhej dein.","",""],
["ann-view","ps","announce","Read announcements","Announcements parhna","announcement notice read see view elan school message",
"Open <b>Announcements</b>.¦New notices from the school are listed there.",
"<b>Announcements</b> kholen.¦School ke naye notices wahan likhe hote hain.","",""],
["cmp-send","p","complaints","Send a complaint to the school","School ko complaint bhejna","complaint send write new problem school shikayat",
"Open <b>Complaints</b>.¦Tap <b>+ New complaint</b>.¦Write your complaint and send it. The school's reply appears in the same place.",
"<b>Complaints</b> kholen.¦<b>+ New complaint</b> dabayen.¦Complaint likh kar bhej dein. School ka jawab usi jagah nazar ayega.","",""],
["cmp-handle","ae","complaints","Reply to or resolve complaints","Complaints ka jawab dena / resolve karna","complaint reply resolve parent handle answer close shikayat",
"Open <b>Complaints</b>.¦Open a complaint and write your reply to the parent.¦Mark it resolved when finished.",
"<b>Complaints</b> kholen.¦Complaint kholen aur parent ko jawab likhein.¦Kaam mukammal ho to resolved mark karein.","",""],
["rating-give","ae","rating","Give ratings and feedback","Ratings aur feedback dena","rating feedback give class student behaviour study update rank teacher",
"Open <b>Ratings & Feedback</b>.¦Pick the class and date.¦Give the star ratings, write short feedback and tap <b>Update rating</b>.",
"<b>Ratings & Feedback</b> kholen.¦Class aur date chunein.¦Star ratings dein, chhota feedback likhein aur <b>Update rating</b> dabayen.","",""],
["rating-view","aps","rating|prate","See ratings and rankings","Ratings aur rankings dekhna","rating ranking performance progress feedback weekly monthly overall class best view",
"Open <b>Performance</b> (admin: <b>Ratings & Rankings</b>).¦Choose <b>Weekly</b>, <b>Monthly</b> or <b>Overall</b> (admin: This week / This month / All time).¦Parents and students also see the weekly progress and teacher feedback there.",
"<b>Performance</b> kholen (admin: <b>Ratings & Rankings</b>).¦<b>Weekly</b>, <b>Monthly</b> ya <b>Overall</b> chunein (admin: This week / This month / All time).¦Parents aur students wahan weekly progress aur teacher feedback bhi dekhte hain.","",""],
["fin-view","ae","finance","See revenue, expenses and profit","Revenue, expenses aur profit dekhna","finance revenue expense profit loss income money report month fees class kharcha munafa",
"Open <b>Finance</b>.¦Use the filters <b>All</b>, <b>Today</b>, <b>This month</b>, <b>Last month</b> or <b>This year</b>.¦You'll see revenue, expenses (including salaries), net profit or loss, and fees by class.¦To record an expense tap <b>Add expense</b>.",
"<b>Finance</b> kholen.¦<b>All</b>, <b>Today</b>, <b>This month</b>, <b>Last month</b> ya <b>This year</b> filter use karein.¦Revenue, expenses (salaries samet), net profit ya loss aur class-wise fees nazar ayengi.¦Expense likhne ke liye <b>Add expense</b> dabayen.",
"Only collected fees count as revenue.","Sirf wasool hui fees revenue mein shamil hoti hain."],
["payroll","ae","payroll","Pay salaries and print salary slips","Salary dena aur salary slip nikalna","salary payroll pay slip staff teacher month tankhwa payment",
"Open <b>Payroll</b> and pick the month.¦Tap <b>Pay</b> next to a person, or <b>Pay all pending</b> to pay everyone.¦Tap <b>Salary slip</b> to print a slip. <b>Show all months</b> opens the payment history.",
"<b>Payroll</b> kholen aur mahina chunein.¦Kisi ke samne <b>Pay</b>, ya sab ke liye <b>Pay all pending</b> dabayen.¦Slip ke liye <b>Salary slip</b> dabayen. <b>Show all months</b> se payment history khulti hai.",
"Salary amounts come from the salary structure set in Teachers & Staff.","Salary ki raqam Teachers & Staff mein set salary structure se aati hai."],
["salary-view","e","me","See my salary and salary slip","Meri salary aur salary slip dekhna","salary slip my payments teacher tankhwa meri profile my",
"Open <b>My Profile</b>.¦Look at <b>My salary payments</b>.¦Tap <b>Salary slip</b> to open a slip.",
"<b>My Profile</b> kholen.¦<b>My salary payments</b> dekhein.¦Slip ke liye <b>Salary slip</b> dabayen.","",""],
["weekly-report","ae","reports|me","Submit or review weekly reports","Weekly report submit / review karna","weekly report submit review teacher staff write review approve",
"Teachers: open <b>My Profile</b> and tap <b>Submit weekly report</b> (or use <b>Staff Weekly Reports → Submit report</b>).¦Admin: open <b>Staff Weekly Reports</b>, filter by date, and tap <b>Review</b> on a report.",
"Teachers: <b>My Profile</b> mein <b>Submit weekly report</b> dabayen (ya <b>Staff Weekly Reports → Submit report</b>).¦Admin: <b>Staff Weekly Reports</b> kholen, date se filter karein aur report par <b>Review</b> dabayen.","",""],
["logins-manage","a","logins","Manage portal usernames and passwords","Portal ke usernames aur passwords sambhalna","login logins username password portal student parent teacher generate change set whatsapp send credentials",
"Open <b>Portal Logins</b> and choose <b>Students</b>, <b>Parents</b> or <b>Teachers</b>.¦Tap <b>Generate for next 50</b> to create passwords in bulk, or edit a username or password in a card and tap <b>Save</b>.¦Tap <b>WhatsApp</b> to send the login to the parent or teacher, or <b>Copy</b> to copy it.¦Use <b>CSV</b>, <b>Print</b> or <b>Class sheet</b> to export. To change the admin password tap <b>Change</b> at the top.",
"<b>Portal Logins</b> kholen aur <b>Students</b>, <b>Parents</b> ya <b>Teachers</b> chunein.¦Aik saath passwords banane ke liye <b>Generate for next 50</b> dabayen, ya card mein username/password badal kar <b>Save</b> dabayen.¦Login bhejne ke liye <b>WhatsApp</b>, copy karne ke liye <b>Copy</b> dabayen.¦Export ke liye <b>CSV</b>, <b>Print</b> ya <b>Class sheet</b> use karein. Admin password badalne ke liye upar <b>Change</b> dabayen.",
"Student username = admission no; parent username = WhatsApp number.","Student ka username = admission no; parent ka username = WhatsApp number."],
["setup-backup","a","setup","Back up or restore school data","School data ka backup / restore","backup restore data save safe copy export lost recover",
"Open <b>Settings & Security</b> and find <b>Backup and restore</b>.¦Tap <b>Create backup</b> and keep the text safe.¦To restore, paste the backup text and tap <b>Restore from text</b>.",
"<b>Settings & Security</b> mein <b>Backup and restore</b> kholen.¦<b>Create backup</b> dabayen aur text mehfooz rakhein.¦Restore ke liye backup text paste karke <b>Restore from text</b> dabayen.",
"Make a backup regularly, especially before big changes.","Khaas tor par bari tabdeeli se pehle regular backup banayen."],
["setup-brand","a","setup","Change school name, logo and colours","School ka naam, logo aur colours badalna","school profile branding logo colour color font name customize look change",
"Open <b>Settings & Security</b>.¦Under <b>School look and branding</b> tap <b>Customize</b> to change colours, font and the school logo.¦Under <b>School profile</b> tap <b>Edit</b> to change school details.",
"<b>Settings & Security</b> kholen.¦<b>School look and branding</b> mein <b>Customize</b> se colours, font aur school logo badlein.¦<b>School profile</b> mein <b>Edit</b> se school ki details badlein.","",""],
["setup-password","a","setup","Change the admin password / security","Admin password badalna / security","admin password change security two factor protect safe badalna",
"Open <b>Settings & Security</b> and go to <b>Security</b>.¦Tap <b>Change password</b> and enter the new password.¦You can also turn on <b>Require two-factor authentication at login</b>.",
"<b>Settings & Security</b> kholen aur <b>Security</b> tak jayen.¦<b>Change password</b> dabayen aur naya password likhein.¦<b>Require two-factor authentication at login</b> bhi on kar sakte hain.","",""],
["parent-preview","a","parents","Preview the Parent Portal","Parent Portal ka preview dekhna","parent portal preview see what parent sees view as",
"Open <b>Parent Portal</b>.¦Use <b>Previewing parent portal as</b> to choose a parent.¦You will see their fees, results, timetable and announcements exactly as they do.",
"<b>Parent Portal</b> kholen.¦<b>Previewing parent portal as</b> se kisi parent ko chunein.¦Aap ko un ki fees, results, timetable aur announcements bilkul waisay nazar ayengi jaise unhein.","",""],
["dashboard","ae","dashboard","Understand the Dashboard","Dashboard ko samajhna","dashboard overview home summary school glance statistics revenue graph",
"Open <b>Dashboard</b>.¦The top shows revenue, payments, expenses and pending fees. Use <b>Month</b>, <b>Single date</b> or <b>Date range</b> to change the period, and the class selector to focus on one class.¦Below you'll find students by class, recent payments, new students, fee status and the attendance graph.",
"<b>Dashboard</b> kholen.¦Upar revenue, payments, expenses aur pending fees hoti hain. Period badalne ke liye <b>Month</b>, <b>Single date</b> ya <b>Date range</b>, aur aik class dekhne ke liye class selector use karein.¦Neeche class-wise students, recent payments, naye students, fee status aur attendance graph hota hai.","",""],
["profile","e","me","Open my profile","Meri profile kholna","profile my teacher classes subjects assigned report welcome my",
"Open <b>My Profile</b>.¦It shows your salary payments, weekly reports, attendance and the classes and subjects assigned to you.",
"<b>My Profile</b> kholen.¦Wahan aap ki salary payments, weekly reports, attendance aur assigned classes aur subjects nazar aate hain.","",""],
["help-center","aeps","hubs:help","Open the Help Center","Help Center kholna","help center support faq question contact assistance madad",
"Open <b>Hubs → Help Center</b>.¦You'll find support contacts (WhatsApp, phone and email) and Frequently asked questions.",
"<b>Hubs → Help Center</b> kholen.¦Wahan support contacts (WhatsApp, phone, email) aur aksar poochhay jane wale sawalat hain.","",""],
["user-guide","aeps","hubs:guide","Open the User Guide","User Guide kholna","user guide tutorial learn getting started training manual",
"Open <b>Hubs → User Guide</b>.¦It has short tutorials: Getting started, Collecting fees, Taking attendance, Exams and results, and Timetable.",
"<b>Hubs → User Guide</b> kholen.¦Wahan chhote tutorials hain: Getting started, Collecting fees, Taking attendance, Exams and results aur Timetable.","",""],
["mini-apps","aeps","hubs:apps","See all mini apps","Tamam mini apps dekhna","mini apps all list shortcuts modules features what apps available kitni show everything",
"Open <b>Hubs → Mini Apps</b>.¦All the mini apps you can use are listed there as shortcuts.",
"<b>Hubs → Mini Apps</b> kholen.¦Wahan aap ke tamam mini apps shortcuts ki surat mein hain.","",""],
["privacy","aeps","hubs:sec","Security and privacy information","Security aur privacy ki maloomat","security privacy data protection safe policy",
"Open <b>Hubs → Security & Privacy</b>.¦It explains role-based access, activity tracking, approval before publishing, and backups.",
"<b>Hubs → Security & Privacy</b> kholen.¦Wahan role-based access, activity tracking, publish se pehle approval aur backups ki wazahat hai.","",""],
["contact","aeps","wa:support","Contact ESMOS support","ESMOS support se rabta","contact support help call whatsapp email phone number human agent rabta",
"Tap the button below to chat with ESMOS support on WhatsApp. You can also call +92 337 2489252 or email Info.esmos@gmail.com.",
"Neeche button se ESMOS support se WhatsApp par baat karein. Aap +92 337 2489252 par call ya Info.esmos@gmail.com par email bhi kar sakte hain.","",""],
/* ---------- troubleshooting ---------- */
["p-login","aeps","","I can't sign in / I forgot my password","Login nahi ho raha / password bhool gaya","cant login sign in forgot password wrong username not working error problem access bhool nahi nahin",
"Check the username: students use their <b>admission no</b> (like LS-1001), parents use the <b>WhatsApp number</b> given to the school, and teachers use the username the school gave them.¦Passwords are case-sensitive, so check capital letters.¦Still stuck? Ask the school admin to look you up in <b>Portal Logins</b> and set a new password.¦Admins who forgot their own password should contact ESMOS support.",
"Username check karein: students ka <b>admission no</b> (jaise LS-1001), parents ka school ko diya hua <b>WhatsApp number</b>, aur teachers ka school ka diya hua username hota hai.¦Password mein capital/small letters ka farq hota hai, is liye dobara check karein.¦Phir bhi masla ho to school admin se kahein ke <b>Portal Logins</b> mein aap ka login dekh kar naya password set kar de.¦Agar admin apna password bhool jayen to ESMOS support se rabta karein.",
"","" ],
["p-result","aeps","","Results are not showing","Result nazar nahi aa raha","result not showing visible missing report card nahi dikh raha approval pending",
"Results become visible only after the admin approves them.¦Teachers: in <b>Examinations & Results</b> make sure all marks are saved and tap <b>Send class to admin for approval</b>.¦Admin: open <b>Approvals</b>, check <b>Teacher-wise marks</b>, tap <b>View</b> and approve.¦Parents and students: ask the school if approval is complete.",
"Results admin ke approve karne ke baad hi nazar aate hain.¦Teachers: <b>Examinations & Results</b> mein dekhein ke saare marks save hain aur <b>Send class to admin for approval</b> dabayen.¦Admin: <b>Approvals</b> kholen, <b>Teacher-wise marks</b> dekhein, <b>View</b> dabayen aur approve karein.¦Parents aur students school se pooch lein ke approval hua ya nahi.","",""],
["p-paid","aeps","","Fee was paid but still shows pending","Fee jama hai magar pending dikh rahi hai","fee paid but pending showing still unpaid partial wrong status payment not recorded jama hui lekin",
"A fee turns Paid only when the school <b>records</b> the payment.¦Admin or accountant: open <b>Fee Management</b>, find the student's record and tap <b>Collect</b> to record the payment. Check <b>History</b> to see what was recorded.¦If only part was recorded the status stays <b>Partial</b> until the rest is collected.¦Parents: show the receipt to the school so they can record it.",
"Fee tab Paid hoti hai jab school payment <b>record</b> kar le.¦Admin ya accountant: <b>Fee Management</b> mein student ka record dhoondein aur <b>Collect</b> se payment record karein. <b>History</b> mein dekhein kya record hua hai.¦Agar sirf adhi raqam record hui ho to baqi raqam tak status <b>Partial</b> rehta hai.¦Parents: receipt school ko dikhayen taake wo record kar sakein.","",""],
["p-wa","ae","whatsapp","WhatsApp messages are not reaching parents","Parents ko WhatsApp message nahi pohnch raha","whatsapp message not sent reached delivered parents queued failed number wrong nahi gaya",
"Open <b>WhatsApp Automation</b> and check the log: <b>Queued</b> means waiting, <b>Sent</b> means done.¦Make sure the parent's number is in the right format (03xx xxxxxxx or 923xx xxxxxxx) in <b>Students</b>.¦Tap <b>Run reminders now</b> to send the waiting ones.¦If it still fails, contact ESMOS support.",
"<b>WhatsApp Automation</b> kholen aur log dekhein: <b>Queued</b> yani intezar mein, <b>Sent</b> yani bhej diya.¦<b>Students</b> mein dekhein ke parent ka number sahi format (03xx xxxxxxx ya 923xx xxxxxxx) mein hai.¦Intezar wale messages bhejne ke liye <b>Run reminders now</b> dabayen.¦Phir bhi na jaye to ESMOS support se rabta karein.","",""],
["p-access","aeps","","I can't see a mini app or feature","Mujhe koi mini app / feature nazar nahi aa raha","cant see find missing mini app feature menu option button access not visible permission nahi dikh raha hidden",
"Each user sees only the mini apps allowed for their role. Look in the side menu or <b>Hubs → Mini Apps</b>.¦Teachers: ask the admin to give access in <b>Roles & Permissions → Module permissions</b> or <b>Individual teacher permissions</b>.¦Parents and students see only their own portal pages.¦Tell me what you want to do and I'll point you to the right place.",
"Har user ko sirf apne role ke mini apps nazar aate hain. Side menu ya <b>Hubs → Mini Apps</b> dekhein.¦Teachers: admin se kahein ke <b>Roles & Permissions → Module permissions</b> ya <b>Individual teacher permissions</b> mein access de.¦Parents aur students ko sirf apne portal ke pages nazar aate hain.¦Mujhe batayen aap kya karna chahte hain, main sahi jagah bata dunga.","",""],
["p-student-missing","ae","students","A student is missing from a class or attendance list","Student class ya attendance list mein nazar nahi aa raha","student missing not showing list class attendance wrong class inactive nahi dikh raha",
"Open <b>Students</b> and search the student by name or roll no.¦Check that the student's <b>class</b> is correct and the status is <b>active</b>.¦Edit the class if it is wrong, then check <b>Attendance</b> again.",
"<b>Students</b> kholen aur student ko naam ya roll no se search karein.¦Dekhein ke student ki <b>class</b> sahi hai aur status <b>active</b> hai.¦Class ghalat ho to edit karein, phir <b>Attendance</b> dobara dekhein.","",""],
["p-revenue","ae","finance","Why pending fees are not counted as revenue","Pending fees revenue mein kyon shamil nahi","pending fees revenue not counted why finance collected income",
"<b>Finance</b> counts only fees that have been <b>collected</b>.¦Fees that are due but unpaid stay under <b>Pending fees</b> until a payment is recorded.¦Record the payment in <b>Fee Management</b> and it will move into revenue.",
"<b>Finance</b> sirf wo fees ginta hai jo <b>wasool</b> ho chuki hon.¦Jo fees due hain magar ada nahi hui wo payment record hone tak <b>Pending fees</b> mein rehti hain.¦<b>Fee Management</b> mein payment record karein, wo revenue mein aa jayegi.","",""],
["p-page","aeps","","The page is slow, blank or looks broken","Page slow, khali ya kharab nazar aa raha hai","page slow blank white broken not loading error internet refresh stuck hang mobile layout screen",
"Check your internet connection, then refresh the page.¦If the page looks old after an update, do a hard refresh or clear the browser cache for this site.¦Try another browser (Chrome or Edge works best).¦If the problem remains, contact ESMOS support and tell them which page and what you tapped.",
"Internet check karein, phir page refresh karein.¦Update ke baad page purana nazar aaye to hard refresh karein ya is site ka browser cache saaf karein.¦Doosra browser (Chrome ya Edge behtar hain) try karein.¦Masla rahe to ESMOS support ko batayen ke kaun sa page tha aur aap ne kya dabaya.","",""]];
var GLOSS=[
["challan","A challan is the fee slip for a student: it lists the amount due and the due date. Create them in Fee Management.","Challan student ki fee slip hoti hai jis mein raqam aur due date likhi hoti hai. Ye Fee Management mein banti hai.","fees"],
["defaulter","A defaulter is a student whose fee is overdue (not paid after the due date).","Defaulter wo student hai jis ki fee due date ke baad bhi ada nahi hui.","fees"],
["unpaid","Pending fees are fees that are due but not yet recorded as paid. They are not counted as revenue until the payment is recorded.","Pending fees wo hain jo due hain magar abhi tak ada record nahi hui. Payment record hone tak ye revenue mein nahi ginti jatin.","finance"],
["promote","Promote moves students to the next class at the end of a session. The order follows your class list in Settings & Security.","Promote session ke end par students ko agli class mein bhejta hai. Tarteeb Settings & Security ki class list se aati hai.","students"],
["classteacher","The Class Teacher is the teacher in charge of a class. Set it in Teachers & Staff and view it in Roles & Permissions → Teacher assignment.","Class Teacher us class ka zimmedar teacher hota hai. Teachers & Staff mein set karein aur Roles & Permissions → Teacher assignment mein dekhein.","staff"],
["datesheet","A datesheet is the exam schedule. Lesson Scheme is the lesson plan. Both are in Datesheet & Scheme.","Datesheet exam ka schedule hoti hai. Lesson Scheme parhai ka plan hota hai. Dono Datesheet & Scheme mein hain.","datesheet"],
["approvals","Approvals is where the admin checks teachers' marks and report cards before students and parents can see them.","Approvals mein admin teachers ke marks aur report cards check karta hai, us ke baad students aur parents dekh sakte hain.","approvals"],
["rollno","Roll no is the student's number inside the class. Admission no is the student's unique school number and is also the student's login username.","Roll no class ke andar student ka number hota hai. Admission no school ka unique number hai aur wahi student ka login username bhi hota hai.","students"],
["admno","Admission no is the student's unique school number (like LS-1001). It is also the student's login username.","Admission no student ka school ka unique number (jaise LS-1001) hai. Wahi student ka login username bhi hota hai.","logins"],
["session","A session is the school year (for example 2026-2027). Use Promote / New session in Students when it ends.","Session school ka saal hota hai (jaise 2026-2027). Khatam hone par Students mein Promote / New session use karein.","students"],
["miniapp","A mini app is one section of ESMOS, like Attendance or Fee Management. Open them from the side menu or Hubs → Mini Apps.","Mini app ESMOS ka aik hissa hai, jaise Attendance ya Fee Management. Side menu ya Hubs → Mini Apps se kholein.","hubs:apps"],
["hubs","Hubs gathers Mini Apps, Help Center, Security & Privacy, User Guide and About ESMOS in one place.","Hubs mein Mini Apps, Help Center, Security & Privacy, User Guide aur About ESMOS aik jagah hain.","hubs:apps"]];
/* ---------- public website visitors ---------- */
NAMES["site:features"]="Features";NAMES["site:how"]="How it works";NAMES["site:contact"]="Contact";NAMES["site:demo"]="Try live demo";NAMES["site:login"]="Login";
var BTNL={"site:features":["See features","Features dekhein"],"site:how":["See how it works","Kaise kaam karta hai dekhein"],"site:contact":["Go to Contact","Contact par jayein"],"site:demo":["Try live demo","Live demo try karein"],"site:login":["Go to Login","Login par jayein"],"wa:setup":["Book your setup on WhatsApp","WhatsApp par setup book karein"],"wa:support":["Chat on WhatsApp","WhatsApp par baat karein"]};
var VIS=[
["v-what","v","site:features|site:demo","What is ESMOS?","ESMOS kya hai?","esmos what is about school management system software platform tell kya hai batao introduction overview",
"ESMOS is one secure platform to run a whole school: admissions, fees, attendance, results, payroll and parent communication.¦It has four separate portals: Admin, Teacher, Parent and Student. Each person sees only their own data.¦It is already built. We set it up for your school on your own web link, so there is nothing for you to install.",
"ESMOS aik secure platform hai jis se pura school chalaya ja sakta hai: admissions, fees, attendance, results, payroll aur parents se rabta.¦Is mein chaar alag portals hain: Admin, Teacher, Parent aur Student. Har shakhs ko sirf apna data nazar aata hai.¦Ye pehle se bana hua hai. Hum aap ke school ke liye aap ke apne web link par set up kar dete hain, aap ko kuch install nahi karna parta.","",""],
["v-features","v","site:features|site:demo","ESMOS features","ESMOS ke features","features list modules what can do includes benefits kya kya hai kia kar sakta capabilities everything",
"Students and admissions: admission forms, class lists and complete student records.¦Daily attendance: mark attendance in seconds and alert parents about absences.¦Fee challans and dues: monthly fees, fines, receipts and defaulter lists.¦Exams and results: enter marks, get grades and share results with parents.¦Class timetable, payroll and salary slips, WhatsApp reminders, finance reports, and 4 separate portals.",
"Students aur admissions: admission forms, class lists aur mukammal student records.¦Daily attendance: chand seconds mein attendance aur absent hone par parents ko alert.¦Fee challans aur dues: mahana fees, fines, receipts aur defaulter lists.¦Exams aur results: marks, grades aur parents ke saath results share karna.¦Class timetable, payroll aur salary slips, WhatsApp reminders, finance reports aur 4 alag portals.","",""],
["v-portals","v","site:demo|site:features","The four portals","Chaar portals","portal portals admin teacher employee parent student separate login access different who sees what",
"<b>Admin portal</b>: full control of the school.¦<b>Teacher portal</b>: for teachers and staff.¦<b>Parent portal</b>: fees, attendance, results and timetable.¦<b>Student portal</b>: attendance, results and timetable.¦Each gets its own login and sees only their own data.",
"<b>Admin portal</b>: school ka poora control.¦<b>Teacher portal</b>: teachers aur staff ke liye.¦<b>Parent portal</b>: fees, attendance, results aur timetable.¦<b>Student portal</b>: attendance, results aur timetable.¦Har aik ka apna login hota hai aur sirf apna data nazar aata hai.","",""],
["v-demo","v","site:demo|wa:setup","Try the live demo","Live demo dekhna","demo live try test trial preview see example sample dekhna dikhao free",
"Tap <b>Try live demo</b> on the home page.¦Choose a portal: Admin, Teachers, Parents or Students.¦Tap <b>Sign in</b>. The demo login details are already filled in for you.¦Explore freely: it is demo data, so nothing is real.",
"Home page par <b>Try live demo</b> dabayen.¦Portal chunein: Admin, Teachers, Parents ya Students.¦<b>Sign in</b> dabayen. Demo ke login details pehle se bhare hote hain.¦Befikr ho kar dekhein: ye demo data hai, kuch asli nahi.","",""],
["v-setup","v","site:how|wa:setup","How setup works","Setup kaise hota hai","setup start get started how works steps process join begin onboard install go live kaise shuru book",
"<b>Contact us</b>: message us on WhatsApp or fill the setup form with your school name, number of students and what you need.¦<b>We set it up</b>: we load your school name, logo, classes, students and staff on your own web link.¦<b>Go live</b>: share the logins with teachers, parents and students. Attendance, fees and results start from day one.¦<b>Stay supported</b>: we handle updates, backups and support.",
"<b>Rabta karein</b>: WhatsApp par message karein ya setup form bharein, school ka naam, students ki tadaad aur jo cheezein chahiye likhein.¦<b>Hum set up karte hain</b>: hum aap ke school ka naam, logo, classes, students aur staff aap ke apne web link par load kar dete hain.¦<b>Live ho jayen</b>: teachers, parents aur students ko logins share karein. Attendance, fees aur results pehle din se chalne lagte hain.¦<b>Support</b>: updates, backups aur support hum sambhalte hain.","",""],
["v-price","v","wa:setup|site:contact","Price and monthly fee","Price aur mahana fee","price cost fee charges monthly pay payment package plan rate kitna paisa kharcha subscription charge quote",
"ESMOS works on one simple monthly fee. Updates, backups and support are included.¦I don't have the exact amount here. Please message the team on WhatsApp with your school name and number of students and they will tell you.",
"ESMOS aik simple mahana fee par chalta hai. Updates, backups aur support us mein shamil hain.¦Meray paas exact raqam yahan nahi hai. Apne school ka naam aur students ki tadaad likh kar team ko WhatsApp karein, wo bata denge.","",""],
["v-install","v","site:how|site:demo","Do I need to install anything?","Kya kuch install karna parta hai?","install download app mobile computer browser web link apk device phone laptop need require",
"No. ESMOS runs on your own web link, so there is nothing for you to install.¦You can open it in a browser on a phone or a computer.",
"Nahi. ESMOS aap ke apne web link par chalta hai, is liye kuch install nahi karna parta.¦Aap isay phone ya computer ke browser mein khol sakte hain.","",""],
["v-contact","v","wa:setup|site:contact","Contact the ESMOS team","ESMOS team se rabta","contact whatsapp call phone number email talk team support reach message rabta baat sales",
"Message the team on WhatsApp at +92 337 2489252, or email Info.esmos@gmail.com.¦You can also use the setup form in the <b>Contact</b> section of the home page.",
"Team ko WhatsApp par +92 337 2489252 par message karein, ya Info.esmos@gmail.com par email karein.¦Home page ke <b>Contact</b> section mein setup form bhi hai.","",""],
["v-login","v","site:login|site:demo","How to log in","Login kaise karein","login log sign in account username password portal access enter how kaise karun parent student teacher admin forgot",
"Tap <b>Login</b> at the top of the home page.¦Choose your portal and enter the username and password your school gave you.¦Students use their admission number, parents use the WhatsApp number given to the school, and teachers use the username given by the school.¦Forgot your password? Ask your school admin to set a new one.",
"Home page ke upar <b>Login</b> dabayen.¦Apna portal chunein aur school ka diya hua username aur password likhein.¦Students admission number, parents school ko diya hua WhatsApp number, aur teachers school ka diya hua username use karte hain.¦Password bhool gaye? School admin se naya password set karwayen.","",""],
["v-security","v","site:features|wa:support","Security and backups","Security aur backups","security secure safe backup data privacy protect cloud loss private safety mehfooz",
"Every user signs in with their own login and sees only their own data.¦ESMOS includes secure cloud backup, and updates and backups are handled by us.",
"Har user apne login se sign in karta hai aur sirf apna data dekhta hai.¦ESMOS mein secure cloud backup shamil hai, aur updates aur backups hum sambhalte hain.","",""],
["v-ai","v","site:demo","Does ESMOS have an AI assistant?","Kya ESMOS mein AI assistant hai?","ai assistant chatbot bot guide voice smart artificial intelligence help urdu english speak",
"Yes. The <b>ESMOS AI Guide</b> (me!) explains how to use every ESMOS mini app step by step and takes users to the right page.¦It understands English and Roman Urdu, and you can talk to it by voice. It is available in all four portals.",
"Ji haan. <b>ESMOS AI Guide</b> (yani main!) ESMOS ke har mini app ko step-by-step samjhata hai aur sahi page tak pohnchata hai.¦Ye English aur Roman Urdu samajhta hai, aur aap isse bol kar bhi baat kar sakte hain. Ye chaaron portals mein maujood hai.","",""],
["v-support","v","wa:support","Support and updates","Support aur updates","support help problem issue maintenance update updates stay supported assistance madad after",
"After setup we handle updates, backups and support.¦Your school can get help on WhatsApp whenever it is needed.",
"Setup ke baad updates, backups aur support hum sambhalte hain.¦Aap ka school jab bhi zaroorat ho WhatsApp par madad le sakta hai.","",""],
["v-attendance","v","site:demo|site:features","Attendance in ESMOS","ESMOS mein attendance","attendance daily absent present alert parents mark absentee hazri",
"Teachers mark attendance in seconds, and parents are alerted about absences.¦Parents and students can also see the attendance record in their portal.",
"Teachers chand seconds mein attendance lagate hain, aur absent hone par parents ko alert jata hai.¦Parents aur students apne portal mein attendance record bhi dekh sakte hain.","",""],
["v-fees","v","site:demo|site:features","Fees in ESMOS","ESMOS mein fees","fee fees challan dues receipt fine defaulter payment collect monthly overdue",
"Monthly fees, fines, receipts and defaulter lists are all handled in ESMOS.¦Parents can see their challans in their portal.",
"Mahana fees, fines, receipts aur defaulter lists sab ESMOS mein sambhalti hain.¦Parents apne portal mein apne challans dekh sakte hain.","",""],
["v-results","v","site:demo|site:features","Exams and results in ESMOS","ESMOS mein exams aur results","exam exams result results marks grade report card position",
"Teachers enter marks, grades are calculated, and results are shared with parents.¦Result cards are ready in one click.",
"Teachers marks enter karte hain, grades khud nikal aate hain, aur results parents ke saath share ho jate hain.¦Result cards aik click mein tayyar hote hain.","",""],
["v-payroll","v","site:demo|site:features","Payroll in ESMOS","ESMOS mein payroll","payroll salary salaries slip staff teacher tankhwa",
"Staff salaries are managed in ESMOS and salary slips can be printed.",
"Staff ki salaries ESMOS mein sambhalti hain aur salary slips print ho sakti hain.","",""],
["v-whatsapp","v","site:demo|site:features","WhatsApp reminders","WhatsApp reminders","whatsapp reminder message alert notice send parents fee due absence receipt",
"ESMOS sends fee due, absence and receipt messages to parents on WhatsApp in one tap.",
"ESMOS fee due, absence aur receipt ke messages parents ko WhatsApp par aik tap mein bhej deta hai.","",""],
["v-timetable","v","site:demo|site:features","Timetable in ESMOS","ESMOS mein timetable","timetable schedule class periods teacher week",
"ESMOS has a weekly timetable for every class and every teacher.",
"ESMOS mein har class aur har teacher ka haftawar timetable hota hai.","",""],
["v-finance","v","site:demo|site:features","Finance reports in ESMOS","ESMOS mein finance reports","finance income expense expenses balance report profit revenue accounts",
"Income, expenses and balances are shown at a glance in the finance reports.",
"Finance reports mein income, expenses aur balances ek nazar mein nazar aate hain.","",""],
["v-admissions","v","site:demo|site:features","Students and admissions in ESMOS","ESMOS mein students aur admissions","admission admissions students student records class lists forms enroll",
"ESMOS covers admission forms, class lists and complete student records.",
"ESMOS mein admission forms, class lists aur mukammal student records shamil hain.","",""],
["v-gettingstarted","v","site:demo","Using ESMOS after sign in","Login ke baad ESMOS istemal karna","mark attendance enter marks collect fee generate challan add student teacher class timetable homework approve how use inside",
"The detailed step-by-step guide for each task appears after you sign in: I'm available inside all four portals.¦To see it right now, tap <b>Try live demo</b>, sign in to the demo, and ask me again.",
"Har kaam ki tafseeli step-by-step rehnumai login ke baad milti hai: main chaaron portals ke andar maujood hoon.¦Abhi dekhne ke liye <b>Try live demo</b> dabayen, demo mein sign in karein aur mujh se dobara poochhein.","",""]];
TASKS=TASKS.concat(VIS);

/* ===== ESMOS AI Guide: language understanding ===== */
var CANON={
attendance:"attendance attendence attandance attendnce atendance attendace attendanse hazri hazari haziri hazir present absent حاضری حاضر غیرحاضر",
fee:"fee fees fess fes fis feis فیس فیسیں dues",
challan:"challan chalan challaan chalaan challans chalans voucher vouchers چالان",
payment:"payment payments pay paid jama jamaa jamaan collect collection collecting wasool wasooli wasul receive receiving cash پیمنٹ جمع",
unpaid:"unpaid pending baqaya baqi baaqi defaulter defaulters due overdue outstanding باقی",
receipt:"receipt receipts reciept recipt receit reciet rasid raseed rasheed",
student:"student students stdent studnt talib talibilm bacha bachay bachon bache bachi bachey talba shagird طالب طلبہ بچہ بچے بچوں",
teacher:"teacher teachers tecaher techer teachr ustad ustaad ustani muallim staff employee employees ٹیچر استاد اساتذہ",
parent:"parent parents parant walid walida walidain guardian guardians gaurdian ammi abbu والدین",
class:"class classes klass clas jamaat jamat jamaat section sections کلاس جماعت",
result:"result results resut natija nateeja nataij marks grade grades نتیجہ",
reportcard:"reportcard reportcards",
timetable:"timetable timetables routine schedule time-table",
homework:"homework hw home-work assignment assignments gharkakaam ہومورک",
salary:"salary salaries tankhwa tankhah tankha payroll تنخواہ",
slip:"slip slips",
whatsapp:"whatsapp whatsap watsapp whtsapp wa واٹساپ",
reminder:"reminder reminders remind yaad",
message:"message messages msg sms alert alerts notification",
announcement:"announcement announcements anouncement elan notice notices اعلان",
complaint:"complaint complaints complain shikayat shikayaat shikayatein شکایت",
admission:"admission admissions admision dakhila daakhila dakhle application applications applicant enroll enrollment enrolment داخلہ",
expense:"expense expenses kharcha kharch akhrajat kharche",
finance:"finance financial accounts accounting hisab",
revenue:"revenue income profit munafa loss nuqsan",
password:"password passwords passward paswrd pasword pass pwd pswd پاسورڈ",
username:"username usernames userid user-id",
login:"login logins log-in signin sign-in logon لاگ",
forgot:"forgot forget forgotten bhool bhul bhoola bhoolgaya bhoolgayi bhulgaya",
add:"add adding new create created naya nayi naye banana banani banao bana bnana bnao register insert dalna dalni dalo enter likhna likhni append banaon banaye banayen نیا",
edit:"edit editing update updating change changing modify badal badalna badalni badlo badlein tabdeel tabdili theek correct fix amend",
remove:"delete remove hatana hatani hatao hata khatam cancel mitana",
print:"print printout prints",
export:"export download csv excel pdf save",
send:"send sending bhej bhejna bhejni bhejo bhejen share",
mark:"mark marking lagana lagani lagao lgana lagaon lagaen lagayen lgani lagata lagate",
view:"view see show check dikhao dikhana dekhna dekhni dekhen dekho dekh milega mil milta display open kholna kholni",
give:"give dena deni dedo dein assign",
approve:"approve approval approvals approved manzoor",
reject:"reject rejected",
promote:"promote promotion promoted",
session:"session sessions",
timing:"timing timings",
exam:"exam exams examination examinations test tests paper papers imtihan امتحان",
marks:"marks mark-sheet nambar",
subject:"subject subjects mazmoon",
datesheet:"datesheet datesheets",
lesson:"lesson lessons scheme syllabus",
rating:"rating ratings rank ranking rankings feedback performance progress",
permission:"permission permissions access rights ijazat role roles restrict allow",
classteacher:"classteacher classteachers incharge",
backup:"backup backups restore recover recovery",
logo:"logo branding colour color colours colors font theme",
security:"security secure privacy private two-factor 2fa",
help:"help support madad guide tutorial faq assistance",
contact:"contact call phone email agent human rabta",
app:"app apps miniapp miniapps module modules feature features",
dashboard:"dashboard overview summary glance",
not:"not no nahi nahin nhi nai cant cannot cant't couldnt wont",
problem:"problem problems issue issues masla masle error errors galat ghalat wrong bug broken kharab fail failed",
slow:"slow blank stuck hang hanged freeze frozen loading",
missing:"missing gayab ghayab nazar-nahi",
extra:"extra additional",
security2:"security2",
profile:"profile profiles",
today:"today aaj",
month:"month monthly mahina mahine mahana",
year:"year yearly saal salana",
week:"week weekly hafta haftawar",
history:"history record records",
discount:"discount concession",
structure:"structure setup",
list:"list lists",
all:"all everyone everybody sab sabhi tamam saare sari saray",option:"option options button buttons",fine:"fine fines penalty late-fee latefee jurmana",
my:"my mine mera meri mere apna apni apne own myself",
roll:"roll rollno",
}, STOP="kon sa si handle handles manage manages used use using uses a an the is are am was be to of in on at for from by with and or if so it its this that these those i me we our you your u ur can could would should do does did will shall may please plz pls want wants wanted need needs like how what which where when who why whom kya kaise kese kaisay kesay kahan kahaan kidhar kidher kab kyun kyon kaun konsa konsi kaunsa kaunsi kis ko ki ka ke se sy mein main me hai hain hy hu hun hoon ho hota hoti hote hogi hoga hongi ga gi ge karna karni karne karun karon kar kare karen karein karo karte karti kiya chahiye chahta chahti chahte chahiyen mujhe mujhy mjhe hum ham ap aap apka apki apke ye yeh wo woh is us un in par pe liye lie bhi hi to tou ek aur ya phir tha thi the raha rahi rahe sakta sakti sakte lekin magar kuch koi bohat bahut zara zaroor jaye jaaye jayega jana jaana jaen kahin yahan wahan abhi ab tak mai hamara hamari tumhara aap ke liye plus about tell say please batao batayen bataen bata batain btao btaen samjhao samjha samjhaen explain guide help-me ji sir madam bhai yar yaar aap-ka lagta lagti agar warna jab tab jo jis jin us-ka usko isko inko unko aisa aise waise kaisa kese-kar mein-se".split(" ");
var STOPSET={};STOP.forEach(function(w){STOPSET[w]=1});
var MAP={},VARS=[];
Object.keys(CANON).forEach(function(c){CANON[c].split(" ").forEach(function(v){if(v){MAP[v]=c;VARS.push(v)}})});
var PHRASES=[[/report\s*cards?/g,"reportcard"],[/class\s*teachers?/g,"classteacher"],[/class\s*ka\s*teacher/g,"classteacher"],[/time\s*tables?/g,"timetable"],[/date\s*sheets?/g,"datesheet"],[/mini\s*apps?/g,"miniapp"],[/whats\s*app/g,"whatsapp"],[/ghar\s*ka\s*kaam/g,"homework"],[/roll\s*(no|num|number)/g,"rollno"],[/admission\s*(no|num|number)/g,"admno"],[/two\s*factor/g,"security"],[/pay\s*roll/g,"salary"],[/user\s*name/g,"username"],[/pass\s*word/g,"password"],[/log\s*in/g,"login"],[/sign\s*in/g,"login"],[/help\s*center|help\s*centre/g,"help"],[/user\s*guide/g,"guide"],[/kaam\s+nahi\s+kar/g,"not working"],[/nazar\s+nahi/g,"missing"],[/nahi\s+(dikh|mil|aa|ho|chal|ja|khul|ban)/g,"not"],[/hazri/g,"attendance"],[/pending\s*fee/g,"unpaid fee"],[/single\s*mark/g,"marks"]];
var URDUW={"حاضری":"attendance","فیس":"fee","چالان":"challan","طالب":"student","علم":"student","طلبہ":"student","بچے":"student","بچہ":"student","استاد":"teacher","ٹیچر":"teacher","والدین":"parent","نتیجہ":"result","کلاس":"class","جماعت":"class","ہوم":"homework","ورک":"homework","تنخواہ":"salary","اعلان":"announcement","شکایت":"complaint","داخلہ":"admission","پاسورڈ":"password","لاگ":"login","ان":"login","کیسے":"how","کہاں":"where","کیا":"what","نہیں":"not","ہے":"is","میں":"in","کو":"to","کا":"of","کی":"of","کے":"of","سے":"from","اور":"and","مجھے":"me","کرنا":"karna","کرنی":"karni","لگانی":"lagani","لگانا":"lagana","بنانا":"banana","بنانی":"banana","بھیجنا":"send","دیکھنا":"view","دیکھنی":"view","نیا":"new","نئی":"new","ٹائم":"time","ٹیبل":"table","امتحان":"exam","نمبر":"marks","رزلٹ":"result","اٹینڈنس":"attendance","فیسز":"fee","واٹساپ":"whatsapp","واٹس":"whats","ایپ":"app","پیمنٹ":"payment","جمع":"payment","باقی":"unpaid","وصول":"payment","کروں":"karun","کریں":"karein","دینا":"dena","دیں":"dein","بھیجیں":"send","لگائیں":"lagana","ہوں":"hoon","گا":"ga","ادا":"payment","پاس":"pass","ورڈ":"word","یوزر":"user","نیم":"name","بھول":"forgot","گیا":"gaya","گئی":"gayi","کب":"when","کون":"who","کونسا":"which","کوئی":"koi","ٹیچرز":"teacher","اسٹاف":"staff","مدد":"help","رابطہ":"contact","ڈیش":"dash","بورڈ":"board"};
function lev(a,b,m){if(Math.abs(a.length-b.length)>m)return m+1;var p=[],i,j;for(j=0;j<=b.length;j++)p[j]=j;for(i=1;i<=a.length;i++){var c=[i],mn=i;for(j=1;j<=b.length;j++){var v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]==b[j-1]?0:1));c[j]=v;if(v<mn)mn=v}if(mn>m)return m+1;p=c}return p[b.length]}
function isUrduScript(s){return /[\u0600-\u06FF]/.test(s)}
function norm(q){q=String(q||"").toLowerCase();q=q.replace(/[\u064B-\u065F\u0670]/g,"");q=q.replace(/[\u0600-\u06FF]+/g,function(w){return " "+(URDUW[w]||w)+" "});q=q.replace(/[_\-]/g," ").replace(/[^a-z0-9\u0600-\u06FF\s]/g," ");PHRASES.forEach(function(p){q=q.replace(p[0],p[1])});return q.replace(/\s+/g," ").trim()}
function canon(t){if(MAP[t])return MAP[t];if(STOPSET[t])return"";if(t.length<4)return t;var m=t.length>=8?2:1,best=null,bd=9;for(var i=0;i<VARS.length;i++){var v=VARS[i];if(Math.abs(v.length-t.length)>m||v.length<4)continue;var d=lev(t,v,m);if(d<bd){bd=d;best=v;if(d==0)break}}return best&&bd<=m?MAP[best]:t}
function toks(q){var out=[],seen={};norm(q).split(" ").forEach(function(w){if(!w)return;var c=STOPSET[w]?"":canon(w);if(c&&!seen[c]){seen[c]=1;out.push(c)}});return out}
/* ---------- index ---------- */
var ROLEMAP={a:"admin",e:"employee",p:"parent",s:"student",v:"visitor"};
var IDX=TASKS.map(function(t){var r={};t[2].split(",").forEach(function(x){var p=x.split(":");if(p.length==2)r[p[0]]=p[1];else r["*"]=x});var roles=[];t[1].split("").forEach(function(c){roles.push(ROLEMAP[c])});var set={},tit={};toks(t[5]).forEach(function(w){set[w]=1});toks(t[3]+" "+t[4]).forEach(function(w){set[w]=1;tit[w]=1});return{id:t[0],roles:roles,routes:t[2],tEn:t[3],tUr:t[4],kw:set,tit:tit,sEn:t[6].split("¦"),sUr:t[7].split("¦"),tipEn:t[8],tipUr:t[9],prob:t[0].indexOf("p-")==0}});
var DF={};IDX.forEach(function(t){Object.keys(t.kw).forEach(function(w){DF[w]=(DF[w]||0)+1})});
function idf(w){return 1+Math.log((IDX.length+1)/((DF[w]||0)+1))}
var GL=GLOSS.map(function(g){return{k:canon(g[0])||g[0],en:g[1],ur:g[2],r:g[3],raw:g[0]}});
/* ---------- environment ---------- */
function roleRoutes(role,avail){return avail}
function pickRoute(t,env){var spec=t.routes,r=null;if(spec.indexOf(":")>-1&&spec.indexOf("|")<0&&spec.indexOf(",")<0&&spec.indexOf("hubs:")==0)spec=spec;
var parts=spec.split("|");for(var i=0;i<parts.length;i++){var p=parts[i];if(!p)continue;if(p.indexOf("site:")==0||p.indexOf("wa:")==0){return p}if(p.indexOf("hubs:")==0||p.indexOf("wa:")==0){if(p.indexOf("hubs:")==0&&!env.hubs)continue;return p}if(env.routes[p])return p}return null}
function routeLabel(r,env){return env.routes[r]||NAMES[r]||r}
function btnLabel(r,env,lang){if(BTNL[r])return BTNL[r][lang=="ur"?1:0];return(lang=="ur"?"Open ":"Open ")+routeLabel(r,env)}
/* ---------- language ---------- */
var RU=["kahan","kahaan","kaise","kese","kaisay","kesay","karun","karna","karni","karen","kare","karo","karein","hai","hain","mein","kya","nahi","nhi","mujhe","mujhy","chahiye","chahye","dikhao","batao","bataen","batayen","kidhar","lagani","lagana","banani","banana","aur","liye","abhi","sakta","sakti","sakte","aap","apka","apki","yeh","woh","milega","dekhna","dekhni","bhejna","wala","wali","hoga","hota","hoti","ko","ki","ka","ke","se","par","pe","bhi","kyun","kyon","kon","konsa","tha","gaya","gayi","raha","rahi","mera","meri","mere","hum","ho","jata","jati","dena","deni","lena","leni","badalna","bhool","baat","masla","theek","wasool","jama","dikh","krni","krna","gaya","hoon"];
var RUSET={};RU.forEach(function(w){RUSET[w]=1});
function detectLang(q){if(isUrduScript(q))return"ur";var w=String(q).toLowerCase().replace(/[^a-z\s]/g," ").split(/\s+/),n=0,strong=0;w.forEach(function(x){if(RUSET[x]){n++;if(["kahan","kaise","kese","karun","karna","karni","mujhe","hai","hain","mein","nahi","chahiye","kya","lagani","banana","dekhna","bhejna","milega","batao","kidhar","wala","wali","hoga","masla","dikh","raha","rahi","krni","krna","bhool","gaya","mera","meri","mere","apni","apna"].indexOf(x)>-1)strong++}});return(strong>=1||n>=2)?"ur":"en"}
/* ---------- answering ---------- */
var GREET=/^(assalam|asalam|salam|slam|aoa|a\.o\.a|hello|hi|hey|hy|hii|helo|namaste|good (morning|afternoon|evening)|subah bakhair)/;
var THANKS=/(shukr|shukriya|thanks|thank you|thankyou|thnx|jazak|meherbani|mehrbani|great|perfect|awesome|zabardast|acha laga|theek hai shukriya)/;
var BYE=/^(bye|goodbye|allah hafiz|khuda hafiz|ok bye|bye bye)/;
var WHO=/(who are you|what are you|what can you do|tum kaun|ap kaun|aap kaun|tumhara naam|aap ka naam|your name|kya kar sakte|kya kr sakte|what do you do)/;
var WHICH=/(which|konsa|kaunsa|konsi|kaunsi|kis|kon sa|kon si|kaun sa|kaun si|kahan se|kis app|which app|konse|kaunse)/;
var MORE=/^(more|aur|aur batao|mazeed|next|phir|then|aage|uske baad|what next|iske baad|detail|details|tafseel)/;
function answerQ(q,env,ctx){
 ctx=ctx||{};var raw=String(q||"").trim(),n=norm(raw),lang=env.lang&&env.lang!="auto"?env.lang:detectLang(raw);
 if(env.lang=="auto"||!env.lang){if(n.split(" ").length<3&&detectLang(raw)=="en"&&ctx.lang)lang=ctx.lang}
 var T=function(en,ur){return lang=="ur"?ur:en};
 var out={lang:lang,btns:[],chips:[],html:"",speak:""};
 if(!n){out.html=T("Please type or say your question.","Apna sawal likhein ya bolein.");out.speak=out.html;return out}
 if(GREET.test(n)&&n.split(" ").length<=4){var nm=env.name?(" "+env.name):"";out.html=env.role=="visitor"?T("Hello! I'm the ESMOS AI Guide. Ask me about ESMOS: features, live demo, setup, login or contact, in English or Roman Urdu.","Assalam o Alaikum! Main ESMOS AI Guide hoon. ESMOS ke baare mein poochhein: features, live demo, setup, login ya rabta, English ya Roman Urdu mein."):T("Hello"+nm+"! I'm the ESMOS AI Guide. Ask me how to do anything in ESMOS, in English or Roman Urdu.","Assalam o Alaikum"+nm+"! Main ESMOS AI Guide hoon. ESMOS mein koi bhi kaam kaise karna hai, English ya Roman Urdu mein poochh sakte hain.");out.chips=starters(env,lang);out.speak=strip(out.html);return out}
 if(BYE.test(n)){out.html=T("Goodbye! I'm here whenever you need help.","Allah Hafiz! Jab bhi madad chahiye main yahin hoon.");out.speak=out.html;return out}
 if(THANKS.test(n)&&n.split(" ").length<=6){out.html=T("You're welcome! Anything else I can help with?","Khushi hui! Kya main kisi aur kaam mein madad kar sakta hoon?");out.chips=starters(env,lang);out.speak=out.html;return out}
 if(WHO.test(n)&&env.role=="visitor"){out.html=T("I'm the <b>ESMOS AI Guide</b>. I can tell you what ESMOS is, show its features, help you try the live demo and explain how setup works. You can type or speak, in English or Roman Urdu.","Main <b>ESMOS AI Guide</b> hoon. Main bata sakta hoon ESMOS kya hai, iske features dikha sakta hoon, live demo mein madad kar sakta hoon aur setup ka tareeqa samjha sakta hoon. Aap likh kar ya bol kar, English ya Roman Urdu mein poochh sakte hain.");out.chips=starters(env,lang);out.speak=strip(out.html);return out}
 if(WHO.test(n)){out.html=T("I'm the <b>ESMOS AI Guide</b>, your personal guide for this software. I know every mini app in the <b>"+env.portal+"</b>, and I can explain where to click, step by step, then take you there. You can type or speak, in English or Roman Urdu.","Main <b>ESMOS AI Guide</b> hoon, is software mein aap ka personal guide. Mujhe <b>"+env.portal+"</b> ke har mini app ki maloomat hai. Main step-by-step bata sakta hoon kahan dabana hai, aur wahan tak pohncha bhi sakta hoon. Aap likh kar ya bol kar, English ya Roman Urdu mein poochh sakte hain.");out.chips=starters(env,lang);out.speak=strip(out.html);return out}
 var Q=toks(raw);
 if(MORE.test(n)&&ctx.last){var lt=byId(ctx.last);if(lt)return detail(lt,env,lang,true)}
 /* glossary: "what is X" */
 var asksDef=/(what is|what are|what does|meaning|matlab|kya hota|kya hai|kya hoti|define|ka matlab|se kya murad|ye kya|yeh kya)/.test(n);
 if(asksDef){for(var gi=0;gi<GL.length;gi++){if(Q.indexOf(GL[gi].k)>-1||n.indexOf(GL[gi].raw)>-1){var g=GL[gi];out.html=T(g.en,g.ur);out.speak=strip(out.html);var rt=g.r;if(rt.indexOf("hubs:")==0&&env.hubs)out.btns.push({t:routeLabel(rt,env),r:rt});else if(env.routes[rt])out.btns.push({t:routeLabel(rt,env),r:rt});return out}}}
 if(Q.indexOf("esmos")>-1){var Q0=Q.filter(function(w){return w!="esmos"});if(!Q0.length){if(env.role=="visitor"){var vw=detail(byId("v-what"),env,lang,false);vw.topic="v-what";vw.lang=lang;return vw}out.html=T("ESMOS is the school management system you are using. Ask me how to do anything in it.","ESMOS wo school management system hai jo aap istemal kar rahe hain. Is mein koi bhi kaam kaise karna hai, mujh se poochhein.");out.chips=starters(env,lang);out.speak=strip(out.html);return out}Q=Q0}
 var whichQ=WHICH.test(n)&&/(app|miniapp|module)/.test(n);if(whichQ){var Qf=Q.filter(function(w){return w!="app"});if(Qf.length)Q=Qf}
 var sc=score(Q,env);
 /* follow-up using last topic */
 if((!sc.length||sc[0].s<2.4)&&ctx.last){var lt2=byId(ctx.last);if(lt2){var Q2=Q.concat(Object.keys(lt2.kw).slice(0,6));var sc2=score(Q2,env);if(sc2.length&&sc2[0].s>=2.6&&sc2[0].t.id!=ctx.last)sc=sc2}}
 if(!sc.length||sc[0].s<2.2||sc[0].cov<0.3){return fallback(Q,sc,env,lang,out)}
 var best=sc[0],t=best.t;var scA=sc.filter(function(x){return x.t.roles.indexOf(env.role)>-1});if(scA.length&&t.roles.indexOf(env.role)<0&&scA[0].s>=best.s*0.62&&scA[0].cov>=0.3){sc=scA;best=sc[0];t=best.t}
 var which=WHICH.test(n)&&/(app|miniapp|module|section|jagah|kahan|konsi|kaunsi|konsa|kaunsa|kis)/.test(n)&&/(app|miniapp|module)/.test(n+" "+Q.join(" "));
 var role=env.role;
 if(t.roles.indexOf(role)<0){ /* not for this portal */
  if(role=="visitor"){out.html=T("That is done inside ESMOS after you sign in. You can try it in the live demo, and once you are signed in I can guide you step by step.","Ye kaam ESMOS ke andar login ke baad hota hai. Aap live demo mein dekh sakte hain, aur login ke baad main step-by-step rehnumai kar dunga.");out.btns=[{t:T("Try live demo","Live demo try karein"),r:"site:demo"}];out.chips=starters(env,lang);out.speak=strip(out.html);return out}
  var alt=null;for(var i=0;i<sc.length;i++){if(sc[i].t.roles.indexOf(role)>-1&&sc[i].s>=best.s*0.28){alt=sc[i].t;break}}
  out.html=T("That is done by the school admin or staff, so it is not available in the <b>"+env.portal+"</b>.","Ye kaam school admin ya staff karta hai, is liye <b>"+env.portal+"</b> mein available nahi hai.");
  if(alt){var d=detail(alt,env,lang,false);out.html+="<br><br>"+T("Here is what you can do instead:","Aap ye kar sakte hain:")+"<br><br>"+d.html;out.btns=d.btns;out.chips=d.chips;out.speak=strip(out.html);out.topic=alt.id;return out}
  out.html+=" "+T("If you need this, please ask your school.","Zaroorat ho to apne school se rabta karein.");out.chips=starters(env,lang);out.speak=strip(out.html);return out}
 var rt2=pickRoute(t,env);
 if(!rt2&&!t.prob&&t.routes){ /* role has the task but the app isn't available */
  out.html=T("Your account doesn't have access to <b>"+appName(t,env)+"</b>. Please ask the school admin to enable it in <b>Roles & Permissions</b>.","Aap ke account ko <b>"+appName(t,env)+"</b> ka access nahi hai. School admin se kahein ke <b>Roles & Permissions</b> mein enable kar de.");out.chips=starters(env,lang);out.speak=strip(out.html);return out}
 var d2=detail(t,env,lang,false,which);
 /* related chips */
 var rel=[];for(var k=1;k<sc.length&&rel.length<2;k++){if(sc[k].t.id!=t.id&&sc[k].t.roles.indexOf(role)>-1&&sc[k].s>=best.s*0.62)rel.push(sc[k].t)}
 rel.forEach(function(x){d2.chips.push(lang=="ur"?x.tUr:x.tEn)});
 d2.topic=t.id;d2.lang=lang;return d2}
function byId(id){for(var i=0;i<IDX.length;i++)if(IDX[i].id==id)return IDX[i];return null}
function appName(t,env){var r=pickRoute(t,env);if(r)return routeLabel(r,env);var p=t.routes.split("|")[0];return NAMES[p]||p}
function score(Q,env){var res=[];if(!Q.length)return res;var tot=0;Q.forEach(function(w){tot+=idf(w)});IDX.forEach(function(t){var s=0,m=0;Q.forEach(function(w){if(t.kw[w]){s+=idf(w)*(t.tit[w]?1.25:1);m++}});if(!m)return;var cov=0;Q.forEach(function(w){if(t.kw[w])cov+=idf(w)});cov=cov/tot;var sc=s+cov*3+0.8*(m/Object.keys(t.kw).length);if(t.roles.indexOf(env.role)>-1)sc+=0.8;if(t.prob&&Q.indexOf("not")<0&&Q.indexOf("problem")<0&&Q.indexOf("forgot")<0&&Q.indexOf("missing")<0&&Q.indexOf("slow")<0)sc-=1.5;res.push({t:t,s:sc,cov:cov})});res.sort(function(a,b){return b.s-a.s});return res}
function detail(t,env,lang,more,which){
 var T=function(en,ur){return lang=="ur"?ur:en},out={lang:lang,btns:[],chips:[],html:"",speak:"",topic:t.id},rt=pickRoute(t,env),nm=appName(t,env);
 var title=lang=="ur"?t.tUr:t.tEn,steps=lang=="ur"?t.sUr:t.sEn,tip=lang=="ur"?t.tipUr:t.tipEn,html="";
 if(more){html+="<b>"+title+"</b><br>";if(tip)html+=T("Tip: ","Tip: ")+tip+"<br>";var ap=APPD[(rt||"").replace("hubs:","")];if(ap)html+=ap[lang=="ur"?1:0]+"<br>";if(!tip&&!ap)html+=T("That's everything for this topic. Ask me anything else.","Is topic ke liye bas itna hi. Kuch aur poochhna ho to batayen.");}
 else{
  if(which&&rt&&APPD[rt]){out.html=T("Use the <b>"+nm+"</b> mini app. "+APPD[rt][0],"<b>"+nm+"</b> mini app use karein. "+APPD[rt][1]);out.speak=strip(out.html);out.btns.push({t:T("Open ","Open ")+nm,r:rt});out.chips.push(title);return out}
  else if(rt&&rt.indexOf("wa:")<0&&rt.indexOf("site:")<0&&!t.prob){html+="<b>"+title+"</b><br>"+T("Open the <b>"+nm+"</b> mini app.","<b>"+nm+"</b> mini app kholen.")+"<br>"}
  else html+="<b>"+title+"</b><br>";
  if(steps.length>1||t.prob){html+="<ol>"+steps.map(function(s){return"<li>"+s+"</li>"}).join("")+"</ol>"}else html+="<p>"+steps[0]+"</p>";
  if(tip)html+="<div class='eg-tip'>"+T("Tip: ","Tip: ")+tip+"</div>";
 }
 out.html=html;
 out.speak=strip((more?"":title+". ")+(steps.length>1?steps.map(function(s,i){return T("Step ","Step ")+(i+1)+". "+s}).join(". "):steps[0])+(tip?". "+T("Tip: ","Tip: ")+tip:""));
 if(more)out.speak=strip(html);
 if(rt){if(rt=="wa:support")out.btns.push({t:T("Chat on WhatsApp","WhatsApp par baat karein"),r:rt});else out.btns.push({t:btnLabel(rt,env,lang),r:rt})}
 var ex=t.routes.split("|");for(var i=0;i<ex.length;i++){var x=ex[i];if(x&&x!=rt&&out.btns.length<2&&((env.routes[x]&&x.indexOf(":")<0)||x.indexOf("site:")==0||x.indexOf("wa:")==0))out.btns.push({t:btnLabel(x,env,lang),r:x})}
 if(t.id!="help-center"&&env.hubs&&!more&&!t.prob)out.chips.push("Help Center");
 return out}
function fallback(Q,sc,env,lang,out){
 var T=function(en,ur){return lang=="ur"?ur:en};
 var sug=[];sc.forEach(function(x){if(sug.length<3&&x.t.roles.indexOf(env.role)>-1)sug.push(x.t)});
 if(sug.length){out.html=T("I'm not fully sure what you mean. Did you mean one of these?","Mujhe poori tarah samajh nahi aya. Kya aap in mein se kisi ke baare mein poochh rahe hain?");sug.forEach(function(t){out.chips.push(lang=="ur"?t.tUr:t.tEn)})}
 else{out.html=T("I couldn't find that in ESMOS. Try asking in other words, for example <i>\"How do I mark attendance?\"</i>, or pick a topic below.","Ye mujhe ESMOS mein nahi mila. Doosre alfaz mein poochhein, jaise <i>\"Attendance kaise lagani hai?\"</i>, ya neeche se topic chunein.");out.chips=starters(env,lang)}
 if(env.hubs)out.btns.push({t:T("Open Help Center","Help Center kholen"),r:"hubs:help"});if(env.role=="visitor")out.btns.push({t:T("Try live demo","Live demo try karein"),r:"site:demo"});
 out.btns.push({t:T("Contact support","Support se rabta"),r:"wa:support"});out.speak=strip(out.html);return out}
function starters(env,lang){var u=lang=="ur",L={visitor:[["What is ESMOS?","ESMOS kya hai?"],["Show me the features","Features dikhayen"],["How can I try the live demo?","Live demo kaise dekhun?"],["How does setup work?","Setup kaise hota hai?"],["How much does it cost?","Price kitni hai?"],["Contact the team","Team se rabta"]],admin:[["How do I mark attendance?","Attendance kaise lagani hai?"],["I want to collect a fee","Fee wasool karni hai"],["Add a new student","Naya student add karna hai"],["Make a teacher class teacher","Teacher ko class teacher banana hai"],["Where are portal logins?","Portal Logins kahan hain?"]],employee:[["Where do I mark attendance?","Attendance kahan se lagani hai?"],["How do I enter marks?","Marks kaise enter karun?"],["How do I give homework?","Homework kaise dun?"],["Show my timetable","Mera timetable dekhna hai"]],parent:[["Where is the fee challan?","Fee challan kahan milega?"],["Where can I see the result?","Result kahan milega?"],["See attendance","Attendance dekhni hai"],["See homework","Homework kahan dekhun?"]],student:[["See my homework","Homework kahan dekhun?"],["Show my timetable","Timetable dekhna hai"],["Where is my result?","Mera result kahan milega?"],["See my attendance","Meri attendance dekhni hai"]]};return(L[env.role]||L.visitor).map(function(x){return x[u?1:0]})}
function strip(h){return String(h||"").replace(/<li>/g," ").replace(/<\/(li|p|div)>/g,". ").replace(/<br\s*\/?>/g,". ").replace(/<[^>]+>/g,"").replace(/&amp;/g,"and").replace(/&/g,"and").replace(/→/g," then ").replace(/←/g," ").replace(/[‹›]/g," ").replace(/\s+/g," ").replace(/\.\s*\./g,".").trim()}

/* ===== ESMOS AI Guide: interface and voice ===== */
var PORTN={admin:"Admin Portal",employee:"Employee Portal",parent:"Parent Portal",student:"Student Portal"};
function getSes(){var v=null;try{v=sessionStorage.getItem("ls_ses")||localStorage.getItem("ls_ses")}catch(e){}if(v){try{return JSON.parse(v)||{}}catch(e){}}return{}}
function schoolOf(sb){try{var d=sb&&sb.querySelector(".lg div");if(!d)return"";var n=d.firstChild;return n&&n.nodeType==3?n.nodeValue.trim():""}catch(x){return""}}
function env(){
 var routes={},hubs=false,sb=D.getElementById("sb");
 if(sb){var as=sb.querySelectorAll("nav a[href^='#']");for(var i=0;i<as.length;i++){var h=as[i].getAttribute("href").slice(1),lb=(as[i].textContent||"").replace(/\s+/g," ").trim();if(h=="hubs"){hubs=true;continue}if(h&&!routes[h])routes[h]=lb}}
 var s=getSes(),role=s.role,app=D.querySelector(".app"),inApp=!!(sb&&Object.keys(routes).length&&app&&app.style.display!="none");
 if(!inApp)return{role:"visitor",portal:"ESMOS website",name:"",routes:{},hubs:false,lang:P.lang,signedIn:false};
 if(!role&&sb){var sm=sb.querySelector(".lg small"),tx=sm?sm.textContent:"";role=/admin/i.test(tx)?"admin":/employee/i.test(tx)?"employee":/parent/i.test(tx)?"parent":/student/i.test(tx)?"student":""}
 return{role:role||"admin",portal:PORTN[role]||"ESMOS portal",name:(String(s.name||"").replace(/^(mr|mrs|ms|miss|dr|prof|sir|madam)\.?\s+/i,"").split(" ")[0])||"",routes:routes,hubs:hubs,lang:P.lang,signedIn:true,school:schoolOf(sb)}}
/* ---------- prefs ---------- */
var P={lang:"auto",vlang:"auto",speak:false,live:false};
try{var sp=JSON.parse(localStorage.getItem("esmos_guide_p")||"{}");["lang","vlang"].forEach(function(k){if(sp[k])P[k]=sp[k]});if(typeof sp.speak=="boolean")P.speak=sp.speak}catch(e){}
function savePrefs(){try{localStorage.setItem("esmos_guide_p",JSON.stringify({lang:P.lang,vlang:P.vlang,speak:P.speak}))}catch(e){}}
/* ---------- state ---------- */
var S={open:false,state:"idle",msgs:[],ctx:{},lastWasVoice:false,noSpeech:0},root,fab,panel,list,inp,stEl,stTxt,micB,liveB,spkB,stopB,rec=null,SR=W.SpeechRecognition||W.webkitSpeechRecognition,TTS=("speechSynthesis" in W)?W.speechSynthesis:null,voices=[],spoken=0;
function $(s,r){return(r||D).querySelector(s)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var IC={spark:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z"/></svg>',mic:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',send:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>',x:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',vol:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',mute:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M22 9l-6 6M16 9l6 6"/></svg>',stop:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',replay:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',live:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12v0M8 8v8M12 4v16M16 8v8M20 12v0"/></svg>',go:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',gear:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'};
function roleLabel(e){return e.role=="visitor"?"ESMOS website · Ask me anything":e.portal+" · "+(e.name||"Guide")}
var MASCOT='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 2.8 12.3 7.9 17.4 10 12.3 12.1 10 17.2 7.7 12.1 2.6 10 7.7 7.9Z" fill="none" stroke="#fff" stroke-width="1.7" stroke-linejoin="round"/><path d="M17.6 14.4 18.6 16.4 20.6 17.4 18.6 18.4 17.6 20.4 16.6 18.4 14.6 17.4 16.6 16.4Z" fill="#fff" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></svg>';
/* ---------- build ---------- */
function build(){
 if(root)return;root=D.createElement("div");root.className="eg-root";
 root.innerHTML='<button type="button" class="eg-fab" aria-label="Open ESMOS AI Guide" title="ESMOS AI Guide">'+IC.spark+'<span>AI Guide</span></button>'+
 '<section class="eg-panel" role="dialog" aria-label="ESMOS AI Guide" aria-hidden="true">'+
 '<header class="eg-h"><div class="eg-av eg-mas">'+MASCOT+'</div><div class="eg-ht"><b>ESMOS AI Guide</b><small class="eg-role"></small></div>'+
 '<button type="button" class="eg-ib eg-gear" aria-label="Settings" title="Settings">'+IC.gear+'</button><button type="button" class="eg-ib eg-x" aria-label="Close">'+IC.x+'</button></header>'+
 '<div class="eg-set" hidden><div class="eg-sr"><span>Reply language</span><div class="eg-seg" data-k="lang"><button type="button" data-v="auto">Auto</button><button type="button" data-v="en">English</button><button type="button" data-v="ur">Roman Urdu</button></div></div>'+
 '<div class="eg-sr"><span>Voice input</span><div class="eg-seg" data-k="vlang"><button type="button" data-v="auto">Auto</button><button type="button" data-v="en-US">English</button><button type="button" data-v="ur-PK">اردو</button></div></div>'+
 '<div class="eg-sr"><span>Read replies aloud</span><div class="eg-seg" data-k="speak"><button type="button" data-v="1">On</button><button type="button" data-v="0">Off</button></div></div><p class="eg-sn"></p></div>'+
 '<div class="eg-st" data-s="idle"><i class="eg-bars"><u></u><u></u><u></u><u></u><u></u></i><span class="eg-stt"></span><button type="button" class="eg-stop" hidden>'+IC.stop+'Stop</button></div>'+
 '<div class="eg-list" aria-live="polite"></div>'+
 '<footer class="eg-f"><div class="eg-in"><button type="button" class="eg-mic" aria-label="Speak" title="Speak">'+IC.mic+'</button><input type="text" class="eg-inp" placeholder="Ask anything about ESMOS..." aria-label="Your question" autocomplete="off" autocapitalize="sentences" enterkeyhint="send"><button type="button" class="eg-send" aria-label="Send">'+IC.send+'</button></div>'+
 '<div class="eg-fr"><button type="button" class="eg-live" title="Hands-free voice conversation">'+IC.live+'<span>Live voice chat</span></button><button type="button" class="eg-spk" title="Read replies aloud">'+IC.vol+'<span>Read aloud</span></button></div></footer></section>';
 D.body.appendChild(root);
 fab=$(".eg-fab",root);panel=$(".eg-panel",root);list=$(".eg-list",root);inp=$(".eg-inp",root);stEl=$(".eg-st",root);stTxt=$(".eg-stt",root);micB=$(".eg-mic",root);liveB=$(".eg-live",root);spkB=$(".eg-spk",root);stopB=$(".eg-stop",root);
 fab.addEventListener("click",function(){toggle(true)});
 $(".eg-x",root).addEventListener("click",function(){toggle(false)});
 $(".eg-gear",root).addEventListener("click",function(){var s=$(".eg-set",root);s.hidden=!s.hidden});
 $(".eg-send",root).addEventListener("click",function(){submit(false)});
 inp.addEventListener("keydown",function(e){if(e.key=="Enter"&&!e.isComposing){e.preventDefault();submit(false)}});
 micB.addEventListener("click",onMic);liveB.addEventListener("click",onLive);spkB.addEventListener("click",function(){P.speak=!P.speak;if(!P.speak)stopSpeak();savePrefs();syncUI()});
 stopB.addEventListener("click",function(){stopSpeak();stopRec();if(P.live){P.live=false}setState("idle");syncUI()});
 $(".eg-set",root).addEventListener("click",function(e){var b=e.target.closest("button[data-v]");if(!b)return;var k=b.parentNode.getAttribute("data-k"),v=b.getAttribute("data-v");if(k=="speak"){P.speak=v=="1";if(!P.speak)stopSpeak()}else P[k]=v;savePrefs();syncUI()});
 list.addEventListener("click",function(e){var c=e.target.closest("[data-chip]");if(c){ask(c.getAttribute("data-chip"),false);return}var g=e.target.closest("[data-go]");if(g){goTo(g.getAttribute("data-go"));return}var r=e.target.closest("[data-replay]");if(r){var m=S.msgs[+r.getAttribute("data-replay")];if(m)speak(m.speak,m.lang,true)}});
 D.addEventListener("keydown",function(e){if(e.key=="Escape"&&S.open)toggle(false)});
 syncUI()}
/* ---------- messages ---------- */
function addMsg(m){try{var _e=env();if(_e.signedIn&&_e.school){var _b=esc(_e.school)+" AI";if(typeof m.html=="string")m.html=m.html.split("ESMOS AI Guide").join(_b);if(typeof m.speak=="string")m.speak=m.speak.split("ESMOS AI Guide").join(_e.school+" AI")}}catch(x){}S.msgs.push(m);if(S.msgs.length>60)S.msgs.shift();renderMsg(m,S.msgs.length-1);list.scrollTop=list.scrollHeight}
function renderMsg(m,i){var d=D.createElement("div");d.className="eg-m eg-"+m.who;
 if(m.who=="me"){d.innerHTML="<div class='eg-b'>"+(m.voice?"<i class='eg-vi'>"+IC.mic+"</i>":"")+esc(m.text)+"</div>"}
 else{var h="<div class='eg-b'>"+m.html+"</div>";if(m.btns&&m.btns.length)h+="<div class='eg-bt'>"+m.btns.map(function(b){return"<button type='button' class='eg-go' data-go='"+esc(b.r)+"'>"+esc(b.t)+IC.go+"</button>"}).join("")+"</div>";if(m.speak)h+="<div class='eg-ac'><button type='button' class='eg-rp' data-replay='"+i+"' aria-label='Replay voice'>"+IC.replay+"<span>"+(m.lang=="ur"?"Dobara suno":"Replay")+"</span></button></div>";if(m.chips&&m.chips.length)h+="<div class='eg-cp'>"+m.chips.map(function(c){return"<button type='button' class='eg-chip' data-chip='"+esc(c)+"'>"+esc(c)+"</button>"}).join("")+"</div>";d.innerHTML=h}
 list.appendChild(d)}
function welcome(){var e=env(),nm=e.name?" "+esc(e.name):"";var lang=P.lang=="ur"?"ur":"en";
 if(e.role=="visitor"){addMsg({who:"bot",html:lang=="ur"?"Assalam o Alaikum! Main <b>ESMOS AI Guide</b> hoon. ESMOS ke baare mein poochhein: features, live demo, setup, login ya rabta. Likh kar ya mic se bol kar poochh sakte hain, English ya Roman Urdu mein.":"Hello! I'm the <b>ESMOS AI Guide</b>. Ask me about ESMOS: features, the live demo, setup, login or how to contact the team. You can type, or tap the mic and speak, in English or Roman Urdu.",speak:"",lang:lang,chips:starters(e,lang)});return}
 var html=lang=="ur"?"Assalam o Alaikum"+nm+"! Main <b>ESMOS AI Guide</b> hoon. Aap <b>"+e.portal+"</b> mein hain. Poochhein ke koi kaam kaise karna hai, main step-by-step bata kar wahan tak pohncha dunga. Likh kar ya mic se bol kar poochh sakte hain.":"Hello"+nm+"! I'm the <b>ESMOS AI Guide</b>. You're in the <b>"+e.portal+"</b>. Ask me how to do anything and I'll explain it step by step and take you there. You can type, or tap the mic and speak, in English or Roman Urdu.";
 addMsg({who:"bot",html:html,speak:"",lang:lang,chips:starters(e,lang)})}
/* ---------- ask ---------- */
function submit(v){var t=inp.value.trim();if(!t)return;inp.value="";ask(t,v)}
function ask(t,viaVoice){stopSpeak();S.lastWasVoice=!!viaVoice;addMsg({who:"me",text:t,voice:viaVoice});setState("thinking");
 var e=env();setTimeout(function(){var r;try{r=answerQ(t,e,S.ctx)}catch(err){r={html:"Sorry, something went wrong. Please try again.",speak:"",lang:"en",btns:[],chips:[]}}
  S.ctx.last=r.topic||S.ctx.last;S.ctx.lang=r.lang;addMsg({who:"bot",html:r.html,speak:r.speak,lang:r.lang,btns:r.btns,chips:r.chips});setState("idle");
  if(r.speak&&(P.speak||P.live||viaVoice)&&TTS)speak(r.speak,r.lang,false);else afterSpeak()},320)}
/* ---------- navigation ---------- */
function goTo(r){
 if(r.indexOf("wa:")==0){var msg=r=="wa:setup"?"Hello ESMOS, I want to set up ESMOS for my school.":"Hello ESMOS support, I need help.";W.open("https://wa.me/923372489252?text="+encodeURIComponent(msg),"_blank","noopener");return}
 var mob=W.innerWidth<=760;
 if(r.indexOf("site:")==0){var k0=r.slice(5);stopSpeak();stopRec();if(mob)toggle(false);setTimeout(function(){siteGo(k0)},mob?260:0);return}
 if(r.indexOf("hubs:")==0){var k=r.slice(5);try{if(typeof W.HUBS_OPEN=="function")W.HUBS_OPEN(k)}catch(e){}if(location.hash!="#hubs")location.hash="#hubs";else W.dispatchEvent(new HashChangeEvent("hashchange"))}
 else{if(location.hash=="#"+r)W.dispatchEvent(new HashChangeEvent("hashchange"));else location.hash="#"+r}
 stopSpeak();stopRec();if(mob)toggle(false);try{W.scrollTo({top:0,behavior:"smooth"})}catch(e){}}
function clickText(t,sel){var as=D.querySelectorAll(sel||"a,button");for(var i=0;i<as.length;i++){var x=(as[i].textContent||"").replace(/\s+/g," ").trim().toLowerCase();if(x==t&&as[i].offsetParent!==null&&!as[i].closest(".eg-root")){as[i].click();return true}}return false}
function siteGo(k){var map={features:["p-features","features"],how:["p-how","how"],contact:["p-contact","contact"]};
 if(map[k]){var el=D.getElementById(map[k][0])||D.getElementById(map[k][1]);if(el){try{el.scrollIntoView({behavior:"smooth",block:"start"})}catch(e){el.scrollIntoView()}return}}
 if(k=="demo"){if(!clickText("try live demo"))clickText("live demo");return}
 if(k=="login"){if(!clickText("login")){location.hash="#signin"}return}}
/* ---------- ask bar ---------- */
var barEl=null,barT=null,sugI=0;
function ensureBar(){if(barEl)return barEl;barEl=D.createElement("div");barEl.className="eg-askw";
 barEl.innerHTML='<div class="eg-ask" role="button" tabindex="0" aria-label="Search or ask ESMOS AI"><span class="eg-mas">'+MASCOT+'</span><span class="eg-ask-t"><span class="eg-ask-a eg-on">Search or Ask <b>ESMOS AI</b></span><span class="eg-ask-a"></span></span><button type="button" class="eg-ask-m" aria-label="Ask by voice" title="Ask by voice">'+IC.mic+'</button></div>';
 var a=barEl.firstChild;a.addEventListener("click",function(e){if(e.target.closest&&e.target.closest(".eg-ask-m"))return;toggle(true)});
 a.addEventListener("keydown",function(e){if(e.key=="Enter"||e.key==" "){e.preventDefault();toggle(true)}});
 $(".eg-ask-m",barEl).addEventListener("click",function(e){e.stopPropagation();toggle(true);setTimeout(function(){if(S.state=="idle")onMic()},380)});
 barT=setInterval(rotate,3400);return barEl}
var BARS={visitor:["ESMOS kya hai?","Live demo kaise dekhun?","Setup kaise hota hai?","What are the features?"],admin:["Attendance kaise lagayen?","Fee kaise collect karun?","Naya student add karna hai","Class teacher banana hai","Portal logins kahan hain?"],employee:["Attendance kahan lagani hai?","Marks kaise enter karun?","Homework kaise dun?","Mera timetable dekhna hai"],parent:["Fee challan kahan milega?","Result kahan dekhun?","Attendance dekhni hai","Homework kahan hai?"],student:["Homework kahan dekhun?","Timetable dekhna hai","Mera result kahan hai?","Attendance dekhni hai"]};
function rotate(){if(!barEl||!barEl.isConnected||D.hidden)return;var as=barEl.querySelectorAll(".eg-ask-a"),cur=barEl.querySelector(".eg-on"),nx=cur===as[0]?as[1]:as[0],e=env(),mix=BARS[e.role]||BARS.visitor;
 sugI++;var base=sugI%2==0;nx.innerHTML=base?"Search or Ask <b>"+esc(brandOf(e))+"</b>":"<i>\u201C"+esc(mix[Math.floor(sugI/2)%mix.length])+"\u201D</i>";cur.classList.remove("eg-on");nx.classList.add("eg-on")}
function brandOf(e){return e&&e.signedIn&&e.school?e.school+" AI":"ESMOS AI"}
function applyBrand(e){var b=brandOf(e);try{if(barEl){var bs=barEl.querySelectorAll(".eg-ask-t b");for(var i=0;i<bs.length;i++)if(bs[i].textContent!==b)bs[i].textContent=b;var ak=barEl.querySelector(".eg-ask");if(ak)ak.setAttribute("aria-label","Search or ask "+b)}if(root){var hb=$(".eg-ht b",root);if(hb&&hb.textContent!==b){hb.textContent=b;hb.style.cssText="white-space:nowrap;overflow:hidden;text-overflow:ellipsis"}var pn=$(".eg-panel",root);if(pn)pn.setAttribute("aria-label",b)}}catch(x){}}
function mountBar(e){ensureBar();
 if(e.role!="visitor"){var m=D.querySelector(".app main"),v=D.getElementById("v");if(m&&v){if(barEl.parentNode!==m||barEl.nextSibling!==v)m.insertBefore(barEl,v);barEl.classList.remove("eg-askv");barEl.style.display=""}else barEl.style.display="none"}
 else{var pl=D.getElementById("pl"),land=pl&&!pl.hidden&&W.getComputedStyle(pl).display!="none";if(land){if(barEl.parentNode!==D.body)D.body.appendChild(barEl);barEl.classList.add("eg-askv");barEl.style.display=""}else barEl.style.display="none"}}
var barHid=false;
function fabVis(){if(!root)return;var vis=false;
 if(barEl&&barEl.isConnected&&barEl.style.display!="none"){
  if(!barEl.classList.contains("eg-askv")){var v=D.getElementById("v"),mob=W.innerWidth<=760;if(v&&mob){var st=v.scrollTop;if(!barHid&&st>90)barHid=true;else if(barHid&&st<30)barHid=false}else barHid=false}else barHid=false;
  barEl.classList.toggle("eg-hide",barHid);
  var r=barEl.getBoundingClientRect();vis=!barHid&&r.height>20&&r.bottom>10&&r.top<W.innerHeight-10}
 root.classList.toggle("eg-fabshow",!vis)}
/* ---------- open / close ---------- */
function toggle(o){build();S.open=o;root.classList.toggle("eg-open",o);panel.setAttribute("aria-hidden",o?"false":"true");
 if(o){var e=env();$(".eg-role",root).textContent=roleLabel(e);if(!S.msgs.length)welcome();setTimeout(function(){list.scrollTop=list.scrollHeight;if(W.innerWidth>760)inp.focus()},120)}
 else{stopSpeak();stopRec();P.live=false;syncUI();setState("idle")}}
/* ---------- voice: recognition ---------- */
function recLang(){if(P.vlang!="auto")return P.vlang;return P.lang=="ur"?"ur-PK":"en-IN"}
function onMic(){if(S.state=="listening"){stopRec();return}if(!SR){note("Voice input isn't supported in this browser. Please use Chrome or Edge, or type your question.");return}startRec()}
function onLive(){if(!SR){note("Voice input isn't supported in this browser. Please use Chrome or Edge.");return}P.live=!P.live;S.noSpeech=0;syncUI();if(P.live){P.speak=true;savePrefs();startRec()}else{stopRec();stopSpeak();setState("idle")}}
function startRec(){if(!SR)return;stopSpeak();try{if(rec){rec.onend=null;rec.abort()}}catch(e){}
 var fin="",gotAny=false;rec=new SR();rec.lang=recLang();rec.interimResults=true;rec.continuous=false;rec.maxAlternatives=1;var err="";
 rec.onstart=function(){setState("listening");inp.placeholder="Listening..."};
 rec.onresult=function(e){var itr="";for(var i=e.resultIndex;i<e.results.length;i++){var r=e.results[i];if(r.isFinal)fin+=r[0].transcript;else itr+=r[0].transcript}gotAny=true;inp.value=(fin+" "+itr).trim()};
 rec.onerror=function(e){err=e.error||"error"};
 rec.onend=function(){inp.placeholder="Ask anything about ESMOS...";var t=(fin||inp.value||"").trim();
  if(t&&err!="not-allowed"){S.noSpeech=0;inp.value="";ask(t,true);return}
  setState("idle");
  if(err=="not-allowed"||err=="service-not-allowed"){P.live=false;syncUI();note("Microphone access is blocked. Allow the microphone for this site in your browser settings and try again.");return}
  if(err=="network"){P.live=false;syncUI();note("Voice recognition needs an internet connection. Please type your question instead.");return}
  if(P.live&&S.open){S.noSpeech++;if(S.noSpeech>=3){P.live=false;syncUI();note("I didn't hear anything, so I stopped listening. Tap the mic or Live voice chat to start again.")}else setTimeout(function(){if(P.live&&S.open&&S.state=="idle")startRec()},300)}};
 try{rec.start()}catch(e){setState("idle")}}
function stopRec(){try{if(rec){rec.onresult=null;rec.onerror=null;var r=rec;rec.onend=null;r.stop()}}catch(e){}rec=null;if(S.state=="listening")setState("idle");inp.placeholder="Ask anything about ESMOS..."}
/* ---------- voice: speech ---------- */
function loadVoices(){if(!TTS)return;voices=TTS.getVoices()||[]}
function pickVoice(lang){var pri=lang=="ur"?["ur","hi","en-in","en"]:["en-in","en-us","en-gb","en"];for(var i=0;i<pri.length;i++){for(var j=0;j<voices.length;j++){if(voices[j].lang&&voices[j].lang.toLowerCase().indexOf(pri[i])==0)return voices[j]}}return null}
function chunks(t){var o=[],parts=String(t).replace(/\s+/g," ").replace(/([.!?؟])\s+/g,"$1|").split("|"),cur="";parts.forEach(function(p){if((cur+" "+p).length>170&&cur){o.push(cur);cur=p}else cur=(cur+" "+p).trim()});if(cur)o.push(cur);return o}
function speak(text,lang,force){if(!TTS||!text){afterSpeak();return}stopSpeak();stopRec();var vo=pickVoice(lang),cs=chunks(text),tok=++spoken;setState("speaking");
 cs.forEach(function(c,i){var u=new SpeechSynthesisUtterance(c);if(vo){u.voice=vo;u.lang=vo.lang}else u.lang=lang=="ur"?"hi-IN":"en-US";u.rate=lang=="ur"?0.95:1;u.pitch=1;
  if(i==cs.length-1){u.onend=function(){if(tok==spoken){setState("idle");afterSpeak()}};u.onerror=function(){if(tok==spoken){setState("idle");afterSpeak()}}}try{TTS.speak(u)}catch(x){if(tok==spoken){setState("idle")}}})}
function stopSpeak(){spoken++;try{if(TTS){TTS.cancel()}}catch(e){}if(S.state=="speaking")setState("idle")}
function afterSpeak(){if(P.live&&S.open&&SR&&S.state=="idle")setTimeout(function(){if(P.live&&S.open&&S.state=="idle")startRec()},350)}
function note(t){addMsg({who:"bot",html:esc(t),speak:"",lang:"en",btns:[],chips:[]})}
/* ---------- UI state ---------- */
function setState(s){S.state=s;if(!stEl)return;stEl.setAttribute("data-s",s);var tx={idle:"",listening:"Listening... speak now",thinking:"Thinking...",speaking:"Speaking..."}[s];if(s=="idle"&&P.live)tx="Live voice chat is on";stTxt.textContent=tx;stEl.classList.toggle("eg-on",!!tx);stopB.hidden=!(s=="speaking"||s=="listening"||(s=="idle"&&P.live));micB.classList.toggle("eg-rec",s=="listening");panel.setAttribute("data-s",s)}
function syncUI(){if(!root)return;liveB.classList.toggle("eg-act",P.live);spkB.classList.toggle("eg-act",P.speak);spkB.querySelector("svg").outerHTML=P.speak?IC.vol:IC.mute;
 var sg=root.querySelectorAll(".eg-seg");for(var i=0;i<sg.length;i++){var k=sg[i].getAttribute("data-k"),cur=k=="speak"?(P.speak?"1":"0"):P[k];var bs=sg[i].querySelectorAll("button");for(var j=0;j<bs.length;j++)bs[j].classList.toggle("on",bs[j].getAttribute("data-v")==cur)}
 var sn=$(".eg-sn",root);if(sn)sn.textContent=(SR?"":"Voice input is not supported in this browser. ")+(TTS?"":"Voice replies are not supported in this browser. ")+((SR&&TTS)?"Voice works best in Chrome or Edge. Allow the microphone when asked.":"");setState(S.state)}
/* ---------- visibility ---------- */
function tick(){var e=env(),mode=e.role=="visitor"?"visitor":e.role;
 build();root.classList.add("eg-show");root.classList.toggle("eg-vis",mode=="visitor");
 var pres=D.querySelectorAll(".eg-pre,.eg-prebar");for(var pi=0;pi<pres.length;pi++)pres[pi].parentNode.removeChild(pres[pi]);mountBar(e);applyBrand(e);fabVis();
 if(S.mode!==mode){var had=S.mode;S.mode=mode;if(had){S.msgs=[];S.ctx={};if(list)list.innerHTML="";stopSpeak();stopRec();P.live=false;syncUI();if(S.open)welcome()}}
 var rl=$(".eg-role",root);if(rl&&S.open)rl.textContent=roleLabel(e)}
if(TTS){loadVoices();try{TTS.addEventListener("voiceschanged",loadVoices)}catch(e){TTS.onvoiceschanged=loadVoices}}
setInterval(tick,700);setTimeout(tick,200);try{W.addEventListener("scroll",fabVis,{passive:true,capture:true});W.addEventListener("resize",fabVis)}catch(x){}
W.ESMOS_GUIDE={answer:function(q,e,c){return answerQ(q,e,c)},env:env,names:NAMES,open:function(mic){build();toggle(true);if(mic)setTimeout(function(){if(S.state=="idle")onMic()},450)}};

}catch(err){try{console.error('ESMOS Guide',err)}catch(x){}}})();
