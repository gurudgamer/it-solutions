const L=require('./_lib'),D=require('./_drive');
module.exports=async(req,res)=>{try{
 const q=req.query||{},[exp,sig]=(''+(q.state||'')).split('.');
 if(!q.code||!exp||!sig||+exp<Date.now()||!L.eq(sig,L.pk('gd'+exp)))return res.status(400).send('Link expired or invalid. Go back to the ERP Backup tab and try again.');
 const t=await D.tokenFrom({code:q.code,client_id:D.CID(),client_secret:D.CS(),redirect_uri:D.redirect(req),grant_type:'authorization_code'});
 if(!t.refresh_token)return res.status(400).send('Google did not return a permanent token. Remove the app at myaccount.google.com/permissions and connect again.');
 let email='';try{const p=JSON.parse(Buffer.from((t.id_token||'..').split('.')[1],'base64url').toString());email=p.email||''}catch(e){}
 await L.r('HSET','gdrive','refresh',t.refresh_token,'email',email);await L.act(email||'super admin','Drive connected',email);
 res.statusCode=302;res.setHeader('Location','/admin.html?drive=ok');res.end();
}catch(e){res.status(500).send('Google connection failed: '+String(e.message||e))}};
