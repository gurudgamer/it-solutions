const L=require('./_lib');
module.exports=async(req,res)=>{
 try{
 const n=''+(req.query.n||'').replace(/\D/g,''),ph=(''+(req.query.phone||'')).replace(/\D/g,'').slice(-10);
 const raw=n&&ph.length===10?await L.r('HGET','jobs',n):null;const j=raw&&JSON.parse(raw);
 if(!j||j.phone.replace(/\D/g,'').slice(-10)!==ph)return res.status(404).json({error:'No ticket found. Check the ticket number and mobile number.'});
 const d=new Date(j.created);d.setDate(d.getDate()+j.days);
 res.json({n:j.n,name:j.name.split(' ')[0],cat:j.cat,item:j.item,status:j.status,days:j.days,eta:d.toISOString(),log:j.log,qty:j.qty,price:j.price,quoted:j.price>0});
 }catch(e){res.status(500).json({error:'Server error'})}
};
