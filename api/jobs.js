const L=require('./_lib');
module.exports=async(req,res)=>{
 try{
 if(req.query.ping)return res.json({ok:1});
 if(!L.ok(req))return res.status(401).json({error:'Login required'});
 const o='https://'+req.headers.host;
 if(req.method==='GET')return res.json({jobs:(await L.all()).map(j=>({...j,k:L.pk(j.n)})),auto:L.auto()});
 if(req.method==='POST'){const j=L.scrub((req.body||{}).job||{});delete j.k;delete j.tmp;j.n=1000+await L.r('INCR','seq');L.stamp(j,req,true);await L.r('HSET','jobs',''+j.n,JSON.stringify(j));await L.act(L.who(req),'Repair created','TKT-'+j.n+' '+j.name+' - '+j.item);if(L.auto())await L.notify(j,'rec',o);return res.json({n:j.n,k:L.pk(j.n)})}
 if(req.method==='PUT'){const b=req.body||{},j=b.job;if(!j||!j.n)return res.json({ok:true});L.scrub(j);delete j.k;delete j.tmp;
  const raw=await L.r('HGET','jobs',''+j.n),old=raw?JSON.parse(raw):null;if(old&&old.cb)j.cb=old.cb;L.stamp(j,req,false);
  await L.act(L.who(req),old&&old.status!==j.status?'Repair status':'Repair edited','TKT-'+j.n+(old&&old.status!==j.status?': '+old.status+' → '+j.status:' '+j.name));
  await L.r('HSET','jobs',''+j.n,JSON.stringify(j));
  if(old&&old.status!==j.status&&L.auto())await L.notify(j,j.status==='Ready to Collect'?'rdy':j.status==='Estimate Sent'?'est':'upd',o);
  return res.json({ok:true})}
 if(req.method==='DELETE'){if(!L.isSuper(req))return res.status(403).json({error:'Only the super admin can delete'});await L.r('HDEL','jobs',''+(req.query.n||''));await L.act(L.who(req),'Repair deleted','TKT-'+(req.query.n||''));return res.json({ok:true})}
 res.status(405).end();
 }catch(e){res.status(500).json({error:String(e.message||e)})}
};
