const L=require('./_lib');
module.exports=async(req,res)=>{
 if(req.query&&req.query.ping)return res.json({ok:1});
 try{
 if(req.method!=='POST')return res.status(405).end();
 const b=req.body||{};if(b.website)return res.json({ok:true});
 const cl=(v,m)=>(''+(v||'')).replace(/[<>"`\\]/g,'').trim().slice(0,m);const name=cl(b.name,80),phone=(''+(b.phone||'')).replace(/\D/g,'').slice(-10),item=cl(b.item,120),issue=cl(b.issue,500);
 if(!name||phone.length!==10||!item)return res.status(400).json({error:'Please enter your name, a 10-digit mobile number and the item.'});
 const n=1000+await L.r('INCR','seq');
 const alt=(''+(b.alt||'')).replace(/\D/g,'').slice(-10);const j={n,name,phone,alt:alt.length===10?alt:'',cat:L.cats.includes(b.cat)?b.cat:'Other',item,issue,qty:1,price:0,days:2,status:'Received',created:Date.now(),src:'customer',log:[{t:Date.now(),s:'Received',note:'Submitted online'}]};
 await L.r('HSET','jobs',''+n,JSON.stringify(j));
 const sent=L.auto();await L.notify(j,'rec','https://'+req.headers.host);
 res.json({ok:true,n,sent});
 }catch(e){res.status(500).json({error:'Server error, please call +919458668577'})}
};
