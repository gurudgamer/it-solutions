const L=require('./_lib');
module.exports=async(req,res)=>{
 try{
 if(req.query.ping)return res.json({ok:1});
 if(!L.ok(req))return res.status(401).json({error:'Login required'});
 const o='https://'+req.headers.host;
 if(req.method==='GET')return res.json({jobs:(await L.all()).map(j=>({...j,k:L.pk(j.n)})),auto:L.auto()});
 if(req.method==='POST'){const j=(req.body||{}).job||{};delete j.k;delete j.tmp;j.n=1000+await L.r('INCR','seq');await L.r('HSET','jobs',''+j.n,JSON.stringify(j));if(L.auto())await L.notify(j,'rec',o);return res.json({n:j.n,k:L.pk(j.n)})}
 if(req.method==='PUT'){const b=req.body||{},j=b.job;if(!j||!j.n)return res.json({ok:true});delete j.k;delete j.tmp;
  const raw=await L.r('HGET','jobs',''+j.n),old=raw?JSON.parse(raw):null;
  await L.r('HSET','jobs',''+j.n,JSON.stringify(j));
  if(old&&old.status!==j.status&&L.auto())await L.notify(j,j.status==='Ready to Collect'?'rdy':j.status==='Estimate Sent'?'est':'upd',o);
  return res.json({ok:true})}
 if(req.method==='DELETE'){if(!L.isSuper(req))return res.status(403).json({error:'Only the super admin can delete'});await L.r('HDEL','jobs',''+(req.query.n||''));return res.json({ok:true})}
 res.status(405).end();
 }catch(e){res.status(500).json({error:String(e.message||e)})}
};
