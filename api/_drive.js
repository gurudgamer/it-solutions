const L=require('./_lib');
const CID=()=>process.env.GOOGLE_CLIENT_ID,CS=()=>process.env.GOOGLE_CLIENT_SECRET;
const redirect=req=>process.env.GOOGLE_REDIRECT_URI||('https://'+req.headers.host+'/api/gdrive');
const configured=()=>!!(CID()&&CS());
async function tokenFrom(body){const x=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(body)});const d=await x.json();if(!x.ok)throw new Error(d.error_description||d.error||'Google auth failed');return d}
async function access(){const rt=await L.r('HGET','gdrive','refresh');if(!rt)throw new Error('Google Drive is not connected');const d=await tokenFrom({client_id:CID(),client_secret:CS(),refresh_token:rt,grant_type:'refresh_token'});return d.access_token}
async function g(url,tok,opt={}){const x=await fetch(url,Object.assign({},opt,{headers:Object.assign({Authorization:'Bearer '+tok},opt.headers||{})}));if(x.status===204)return null;const t=await x.text();if(!x.ok)throw new Error('Drive error '+x.status+': '+t.slice(0,160));try{return JSON.parse(t)}catch(e){return t}}
async function folder(tok){let id=await L.r('HGET','gdrive','folder');if(id){try{const f=await g('https://www.googleapis.com/drive/v3/files/'+id+'?fields=id,trashed',tok);if(f&&!f.trashed)return id}catch(e){}}
 const q=encodeURIComponent("name='IT Solutions ERP Backups' and mimeType='application/vnd.google-apps.folder' and trashed=false");
 const l=await g('https://www.googleapis.com/drive/v3/files?q='+q+'&fields=files(id)',tok);
 id=l.files&&l.files[0]?l.files[0].id:(await g('https://www.googleapis.com/drive/v3/files',tok,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'IT Solutions ERP Backups',mimeType:'application/vnd.google-apps.folder'})})).id;
 await L.r('HSET','gdrive','folder',id);return id}
async function upload(name,json){const tok=await access(),fid=await folder(tok),b='----itsol'+Date.now();
 const body=`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({name,parents:[fid]})}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${json}\r\n--${b}--`;
 const f=await g('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name',tok,{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body});
 const l=await list(tok,fid);for(const o of l.slice(30)){try{await g('https://www.googleapis.com/drive/v3/files/'+o.id,tok,{method:'DELETE'})}catch(e){}}
 return f}
async function list(tok,fid){const q=encodeURIComponent("'"+fid+"' in parents and trashed=false");const d=await g('https://www.googleapis.com/drive/v3/files?q='+q+'&orderBy=createdTime%20desc&pageSize=60&fields=files(id,name,createdTime,size)',tok);return d.files||[]}
async function listAll(){const tok=await access();return list(tok,await folder(tok))}
async function download(id){const tok=await access();return g('https://www.googleapis.com/drive/v3/files/'+encodeURIComponent(id)+'?alt=media',tok)}
module.exports={configured,redirect,tokenFrom,upload,listAll,download,CID,CS};
