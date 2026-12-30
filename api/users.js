const L=require('./_lib');
module.exports=async(req,res)=>{
 try{
 if(!L.isSuper(req))return res.status(403).json({error:'Only the super admin can manage users'});
 if(req.method==='GET'){const a=(await L.r('HGETALL','users'))||[],o=[];for(let i=1;i<a.length;i+=2){const u=JSON.parse(a[i]);o.push({user:u.user,registered:!!u.hash,created:u.created})}return res.json({users:o})}
 if(req.method==='POST'){const id=L.uk((req.body||{}).user);
  if(id.length<3||id.length>80||/[\s<>"'\\`]/.test(id))return res.status(400).json({error:'Enter an email or login ID (3-80 characters, no spaces)'});
  if(id===L.uk(process.env.ADMIN_USER))return res.status(400).json({error:'That ID is the super admin'});
  if(await L.r('HEXISTS','users',id))return res.status(409).json({error:'This user already exists'});
  if(await L.r('HLEN','users')>=3)return res.status(400).json({error:'Maximum 3 staff users. Remove one first.'});
  await L.r('HSET','users',id,JSON.stringify({user:id,created:Date.now(),hash:null}));await L.act(L.who(req),'User added',id);return res.json({ok:true})}
 const id=L.uk(req.query.u);
 if(req.method==='PUT'){const raw=await L.r('HGET','users',id);if(!raw)return res.status(404).json({error:'Not found'});const u=JSON.parse(raw);u.hash=null;u.salt=null;await L.r('HSET','users',id,JSON.stringify(u));await L.act(L.who(req),'Password reset',id);return res.json({ok:true})}
 if(req.method==='DELETE'){await L.r('HDEL','users',id);await L.act(L.who(req),'User removed',id);return res.json({ok:true})}
 res.status(405).end();
 }catch(e){res.status(500).json({error:String(e.message||e)})}
};
