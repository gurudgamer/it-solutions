const L=require('./_lib');
module.exports=async(req,res)=>{
 if(req.method!=='POST')return res.status(405).end();
 const b=req.body||{},U=process.env.ADMIN_USER,P=process.env.ADMIN_PASS;
 if(!U||!P)return res.status(500).json({error:'ADMIN_USER / ADMIN_PASS are not set in Vercel environment variables'});
 if(L.eq(b.user||'',U)&&L.eq(b.pass||'',P))return res.json({token:L.mk()});
 await new Promise(r=>setTimeout(r,800));res.status(401).json({error:'Wrong username or password'});
};
