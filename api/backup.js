const L=require('./_lib'),B=require('./_backup'),D=require('./_drive');
const nm=()=>'ERP-backup-'+new Date().toLocaleString('sv-SE',{timeZone:'Asia/Kolkata'}).replace(/[: ]/g,(m)=>m===' '?'_':'-')+'.json';
module.exports=async(req,res)=>{try{
 if(!L.isSuper(req))return res.status(403).json({error:'Only the super admin can use backup and restore'});
 const a=req.query.action||'status',u=L.who(req);
 if(a==='status'){const h=(await L.r('HGETALL','gdrive'))||[],o={};for(let i=0;i<h.length;i+=2)o[h[i]]=h[i+1];
  return res.json({configured:D.configured(),connected:!!o.refresh,email:o.email||'',lastBackup:o.lastBackup?+o.lastBackup:0,lastResult:o.lastResult||'',cron:!!process.env.CRON_SECRET})}
 if(a==='download'){const snap=await B.snapshot();await L.act(u,'Backup downloaded','file');res.setHeader('Content-Type','application/json');res.setHeader('Content-Disposition','attachment; filename="'+nm()+'"');return res.send(JSON.stringify(snap))}
 if(a==='authurl'){if(!D.configured())return res.status(400).json({error:'Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in Vercel first'});
  const exp=Date.now()+10*60000,st=exp+'.'+L.pk('gd'+exp);
  const q=new URLSearchParams({client_id:D.CID(),redirect_uri:D.redirect(req),response_type:'code',scope:'https://www.googleapis.com/auth/drive.file email',access_type:'offline',prompt:'consent',state:st});
  return res.json({url:'https://accounts.google.com/o/oauth2/v2/auth?'+q})}
 if(a==='drive'&&req.method==='POST'){const s=await B.snapshot(),f=await D.upload(nm(),JSON.stringify(s));await L.r('HSET','gdrive','lastBackup',''+Date.now(),'lastResult','OK: '+f.name);await L.act(u,'Backup to Drive',f.name);return res.json({ok:true,name:f.name})}
 if(a==='list'){return res.json({files:await D.listAll()})}
 if(a==='disconnect'&&req.method==='POST'){await L.r('DEL','gdrive');await L.act(u,'Drive disconnected','');return res.json({ok:true})}
 if(a==='restore'&&req.method==='POST'){const b=req.body||{};const bk=b.driveId?await D.download(b.driveId):b.backup;const c=await B.restore(typeof bk==='string'?JSON.parse(bk):bk);await L.act(u,'RESTORED backup',b.driveId?'from Google Drive':'from file');return res.json({ok:true,counts:c})}
 res.status(400).json({error:'Unknown action'});
}catch(e){res.status(500).json({error:String(e.message||e)})}};
