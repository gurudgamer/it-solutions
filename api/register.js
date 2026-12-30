const L=require('./_lib'),crypto=require('crypto');
module.exports=async(req,res)=>{
 try{
 if(req.query&&req.query.ping)return res.json({ok:1});
 if(req.method!=='POST')return res.status(405).end();
 const b=req.body||{},id=L.uk(b.user),pw=''+(b.pass||'');
 if(pw.length<6)return res.status(400).json({error:'Password must be at least 6 characters'});
 const raw=await L.r('HGET','users',id);
 if(!raw){await new Promise(r=>setTimeout(r,800));return res.status(404).json({error:'This login ID has not been approved. Ask the super admin to add it first.'})}
 const u=JSON.parse(raw);
 if(u.hash)return res.status(409).json({error:'Already registered. Please log in.'});
 u.salt=crypto.randomBytes(16).toString('hex');u.hash=L.hashPw(pw,u.salt);u.registered=Date.now();
 await L.r('HSET','users',id,JSON.stringify(u));await L.act(id,'Registered','Staff user created a password');res.json({ok:true});
 }catch(e){res.status(500).json({error:'Server error'})}
};
