const crypto=require('crypto');
const U=process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL,T=process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN;
const REVIEW='https://g.page/it-solutions-lucknow/review?gm';
const cats=['Laptop','Desktop','MacBook','CCTV','Projector','Networking','Printer','Data Recovery','Other'];
async function r(...c){if(!U||!T)throw new Error('Database not connected');const x=await fetch(U,{method:'POST',headers:{Authorization:'Bearer '+T},body:JSON.stringify(c)});const d=await x.json();if(d.error)throw new Error(d.error);return d.result}
const secret=()=>process.env.AUTH_SECRET||process.env.ADMIN_PASS||'change-me';
const sign=s=>crypto.createHmac('sha256',secret()).update(s).digest('hex');
const mk=(role,user)=>{const p=Buffer.from(JSON.stringify({e:Date.now()+12*3600e3,r:role||'super',u:user||''})).toString('base64url');return p+'.'+sign(p)};
const uk=u=>(''+(u||'')).trim().toLowerCase();
const hashPw=(pw,salt)=>crypto.scryptSync(''+pw,salt,32).toString('hex');
async function col(c){const a=(await r('HGETALL',c))||[];const o=[];for(let i=1;i<a.length;i+=2)o.push(JSON.parse(a[i]));return o.sort((x,y)=>x.n-y.n)}
function auth(req){const t=(req.headers.authorization||'').replace('Bearer ','');const[p,g]=t.split('.');if(!p||!g)return null;const a=Buffer.from(sign(p)),b=Buffer.from(g);if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return null;try{const d=JSON.parse(Buffer.from(p,'base64url').toString());return d.e>Date.now()?d:null}catch(e){return null}}
const scrub=o=>{for(const k in o){const v=o[k];if(typeof v==='string')o[k]=v.replace(/[<>"]/g,'');else if(v&&typeof v==='object')scrub(v)}return o};
const who=req=>{const a=auth(req);return a?a.u||'super admin':'?'};
async function act(u,a,d){try{await r('LPUSH','log',JSON.stringify({t:Date.now(),u:u||'?',a,d:(d||'').slice(0,160)}));await r('LTRIM','log',0,1999)}catch(e){}}
const stamp=(it,req,isNew)=>{const u=who(req);if(isNew)it.cb=u;it.eb=u;it.et=Date.now();return it};
const ok=req=>!!auth(req),isSuper=req=>{const a=auth(req);return !!a&&a.r==='super'};
const eq=(a,b)=>{const x=Buffer.from(''+a),y=Buffer.from(''+b);return x.length===y.length&&crypto.timingSafeEqual(x,y)};
const pk=n=>sign('pdf'+n).slice(0,24);
async function all(){const a=(await r('HGETALL','jobs'))||[];const o=[];for(let i=1;i<a.length;i+=2)o.push(JSON.parse(a[i]));return o.sort((x,y)=>x.n-y.n)}
const calc=(gm,r,b)=>{r=gm==='none'?0:r;if(gm==='inc'){const s=b/(1+r/100);return{sub:s,g:b-s,t:b}}const g=b*r/100;return{sub:b,g,t:b+g}};
const jc=j=>calc(j.gm||'ex',j.gr==null?18:j.gr,j.qty*j.price),sub=j=>jc(j).sub,tot=j=>jc(j).t;
const inr=n=>'₹ '+Number(n).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
const auto=()=>!!(process.env.WA_TOKEN&&process.env.WA_PHONE_ID);
async function send(j,body){if(!auto())return false;let p=(j.phone||'').replace(/\D/g,'');if(p.length===10)p='91'+p;
 try{const x=await fetch('https://graph.facebook.com/v20.0/'+process.env.WA_PHONE_ID+'/messages',{method:'POST',headers:{Authorization:'Bearer '+process.env.WA_TOKEN,'Content-Type':'application/json'},body:JSON.stringify(Object.assign({messaging_product:'whatsapp',to:p},body))});return x.ok}catch(e){return false}}
const pdfUrl=(j,t,o)=>o+'/api/pdf?n='+j.n+'&type='+t+'&k='+pk(j.n);
function msg(j,t,o){const f='\n\n— I.T. Solutions, +919458668577',l=o+'/?t='+j.n;
 if(t==='rec')return `Hello ${j.name}, welcome to I.T. Solutions! 🎉 We have received your ${j.item}. Your ticket is *TKT-${j.n}*.\nTrack status anytime: ${l}`+f;
 if(t==='est')return `Hello ${j.name}, estimate for TKT-${j.n} (${j.item}):\nSub total ${inr(sub(j))}\n${jc(j).g?"GST "+(j.gr==null?18:j.gr)+"% "+inr(jc(j).g)+"\n":""}*Total ${inr(tot(j))}*\nExpected time: ${j.days} day(s).\nEstimate PDF: ${pdfUrl(j,'estimate',o)}\nPlease reply to approve.`+f;
 if(t==='rdy')return `Good news ${j.name}! Your ${j.item} (TKT-${j.n}) is *ready to collect*.\nBill total: *${inr(tot(j))}*${jc(j).g?" incl. GST":""}.${j.pay==='Paid'?' Paid in full.':(j.paid>0?' Balance due: '+inr(tot(j)-j.paid)+'.':'')}\nBill PDF: ${pdfUrl(j,'bill',o)}\nTrack: ${l}\n\nPlease share your feedback: ${REVIEW}`+f;
 return `Update on TKT-${j.n} (${j.item}): status is now *${j.status}*.\nTrack: ${l}`+f}
async function notify(j,t,o){await send(j,{type:'text',text:{body:msg(j,t,o)}});
 if(t==='est'||t==='rdy')await send(j,{type:'document',document:{link:pdfUrl(j,t==='rdy'?'bill':'estimate',o),filename:(t==='rdy'?'Bill':'Estimate')+'-TKT-'+j.n+'.pdf'}})}
module.exports={r,mk,scrub,who,act,stamp,ok,auth,isSuper,uk,hashPw,col,eq,pk,all,notify,cats,auto,sub,tot,calc,jc};
