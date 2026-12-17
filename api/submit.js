const L=require('./_lib');
module.exports=async(req,res)=>{
 try{
 if(req.method!=='POST')return res.status(405).end();
 const b=req.body||{};if(b.website)return res.json({ok:true});
 const name=(''+(b.name||'')).trim().slice(0,80),phone=(''+(b.phone||'')).replace(/\D/g,'').slice(-10),item=(''+(b.item||'')).trim().slice(0,120),issue=(''+(b.issue||'')).trim().slice(0,500);
 if(!name||phone.length!==10||!item)return res.status(400).json({error:'Please enter your name, a 10-digit mobile number and the item.'});
 const n=1000+await L.r('INCR','seq');
 const j={n,name,phone,cat:L.cats.includes(b.cat)?b.cat:'Other',item,issue,qty:1,price:0,days:2,status:'Received',created:Date.now(),src:'customer',log:[{t:Date.now(),s:'Received',note:'Submitted online'}]};
 await L.r('HSET','jobs',''+n,JSON.stringify(j));
 const sent=await L.wa(j,L.msg(j,'rec','https://'+req.headers.host));
 res.json({ok:true,n,sent});
 }catch(e){res.status(500).json({error:'Server error, please call +919458668577'})}
};
