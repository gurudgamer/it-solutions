const L=require('./_lib');
module.exports=async(req,res)=>{
 try{
 if(!L.ok(req))return res.status(401).json({error:'Login required'});
 const o='https://'+req.headers.host;
 if(req.method==='GET')return res.json({jobs:(await L.all()).map(j=>({...j,k:L.pk(j.n)})),auto:L.auto()});
 if(req.method==='POST'){const j=(req.body||{}).job||{};delete j.k;j.n=1000+await L.r('INCR','seq');await L.r('HSET','jobs',''+j.n,JSON.stringify(j));await L.notify(j,'rec',o);return res.json({n:j.n,k:L.pk(j.n)})}
 if(req.method==='PUT'){const list=((req.body||{}).jobs||[]).slice(0,500);if(!list.length)return res.json({ok:true});
  const old={};(await L.all()).forEach(x=>old[x.n]=x);
  const args=[];list.forEach(j=>{delete j.k;args.push(''+j.n,JSON.stringify(j))});await L.r('HSET','jobs',...args);
  for(const j of list){if(old[j.n]&&old[j.n].status!==j.status)await L.notify(j,j.status==='Ready to Collect'?'rdy':j.status==='Estimate Sent'?'est':'upd',o)}
  return res.json({ok:true})}
 if(req.method==='DELETE'){await L.r('HDEL','jobs',''+(req.query.n||''));return res.json({ok:true})}
 res.status(405).end();
 }catch(e){res.status(500).json({error:String(e.message||e)})}
};
