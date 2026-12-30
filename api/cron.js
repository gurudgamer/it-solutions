const L=require('./_lib'),B=require('./_backup'),D=require('./_drive');
module.exports=async(req,res)=>{try{
 const s=process.env.CRON_SECRET;
 if(!s||!L.eq(req.headers.authorization||'','Bearer '+s))return res.status(401).json({error:'Unauthorized'});
 const snap=await B.snapshot(),f=await D.upload('ERP-daily-'+new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Kolkata'})+'.json',JSON.stringify(snap));
 await L.r('HSET','gdrive','lastBackup',''+Date.now(),'lastResult','OK (daily): '+f.name);await L.act('system','Daily backup',f.name);res.json({ok:true,name:f.name});
}catch(e){try{await L.r('HSET','gdrive','lastBackup',''+Date.now(),'lastResult','FAILED: '+String(e.message||e).slice(0,120))}catch(x){}res.status(500).json({error:String(e.message||e)})}};
