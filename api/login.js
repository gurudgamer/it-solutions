const L=require('./_lib'),crypto=require('crypto');
module.exports=async(req,res)=>{
 try{
 if(req.method!=='POST')return res.status(405).end();
 const b=req.body||{},U=process.env.ADMIN_USER,P=process.env.ADMIN_PASS;
 if(!U||!P)return res.status(500).json({error:'ADMIN_USER / ADMIN_PASS are not set in Vercel environment variables'});
 if(L.eq(b.user||'',U)&&L.eq(b.pass||'',P)){await L.act(U,'Login','Super admin logged in');return res.json({token:L.mk('super',U),role:'super',user:U})}
 const raw=await L.r('HGET','users',L.uk(b.user)),u=raw&&JSON.parse(raw);
 if(u&&u.hash&&L.eq(L.hashPw(b.pass||'',u.salt),u.hash)){await L.act(u.user,'Login','Staff logged in');return res.json({token:L.mk('staff',u.user),role:'staff',user:u.user})}
 await L.act((''+(b.user||'')).slice(0,60),'Failed login','Wrong ID or password');await new Promise(r=>setTimeout(r,800));res.status(401).json({error:'Wrong login ID or password'});
 }catch(e){res.status(500).json({error:'Server error'})}
};
