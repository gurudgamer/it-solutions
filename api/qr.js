const QR=require('qrcode');
module.exports=async(req,res)=>{try{const n=(''+(req.query.n||'')).replace(/\D/g,'').slice(0,8);if(!n)return res.status(400).send('bad');
 const svg=await QR.toString('https://'+req.headers.host+'/?t='+n,{type:'svg',margin:0,errorCorrectionLevel:'M'});
 res.setHeader('Content-Type','image/svg+xml');res.setHeader('Cache-Control','public, max-age=86400');res.send(svg)}catch(e){res.status(500).send('err')}};
