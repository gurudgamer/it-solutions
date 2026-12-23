const L=require('./_lib');
module.exports=async(req,res)=>{
 if(req.query&&req.query.ping)return res.json({ok:1});
 try{
 const n=(''+(req.query.n||'')).replace(/\D/g,''),ph=(''+(req.query.phone||'')).replace(/\D/g,'').slice(-10);
 if(ph.length!==10)return res.status(400).json({error:'Please enter the 10-digit mobile number you gave us.'});
 const list=(await L.all()).filter(j=>[j.phone,j.alt].some(x=>(x||'').replace(/\D/g,'').slice(-10)===ph)&&(!n||''+j.n===n));
 if(!list.length)return res.status(404).json({error:'No ticket found for this mobile number. Please check the number, or call +919458668577.'});
 res.json({tickets:list.reverse().slice(0,10).map(j=>{const d=new Date(j.created);d.setDate(d.getDate()+j.days);
  return {n:j.n,name:(j.name||'').split(' ')[0],cat:j.cat,item:j.item,status:j.status,days:j.days,eta:d.toISOString(),log:j.log,qty:j.qty,price:j.price,quoted:j.price>0,sub:L.jc(j).sub,g:L.jc(j).g,total:L.jc(j).t,gm:j.gm||'ex',pay:j.pay||'Pending',paid:j.paid||0,k:L.pk(j.n)}})});
 }catch(e){res.status(500).json({error:'Server error. Please try again or call +919458668577.'})}
};
