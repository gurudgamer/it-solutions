const L=require('./_lib');
const C=['jobs','sales','products','purchases','expenses','quotes'];
const get=async c=>{const a=(await L.r('HGETALL',c))||[];const o=[];for(let i=1;i<a.length;i+=2)o.push(JSON.parse(a[i]));return o.sort((x,y)=>x.n-y.n)};
module.exports=async(req,res)=>{try{
 if(req.query.ping)return res.json({ok:1});
 if(!L.ok(req))return res.status(401).json({error:'Login required'});
 const c=req.query.c;
 if(req.method==='GET'){const[jobs,sales,products,purchases,expenses,quotes]=await Promise.all(C.map(get));
  return res.json({jobs:jobs.map(j=>({...j,k:L.pk(j.n)})),sales:sales.map(s=>({...s,k:L.pk('s'+s.n)})),products,purchases,expenses,quotes:quotes.map(q=>({...q,k:L.pk('q'+q.n)})),auto:L.auto()})}
 if(!['sales','products','purchases','expenses','quotes'].includes(c))return res.status(400).json({error:'bad collection'});
 const it=(req.body||{}).item||{};L.scrub(it);delete it.k;delete it.tmp;const AN={sales:'Sale',products:'Product',purchases:'Purchase',expenses:'Expense',quotes:'Quotation'}[c],dn=x=>(x.name||x.item||x.desc||x.cat||'')+'';
 if(req.method==='POST'){it.n=await L.r('INCR','seq_'+c);L.stamp(it,req,true);const up=[];
  if(c==='sales')for(const l of it.lines||[]){if(l.pid){const raw=await L.r('HGET','products',''+l.pid);if(raw){const p=JSON.parse(raw);p.stock=(p.stock||0)-l.qty;await L.r('HSET','products',''+p.n,JSON.stringify(p));up.push(p)}}}
  if(c==='purchases'){let p=(await get('products')).find(x=>x.name.toLowerCase()===(it.item||'').toLowerCase());
   if(p){p.stock=(p.stock||0)+it.qty;p.cost=it.cost}else p={n:await L.r('INCR','seq_products'),name:it.item,cat:'',cost:it.cost,price:Math.round(it.cost*1.25),gst:18,stock:it.qty,min:2};
   it.pid=p.n;await L.r('HSET','products',''+p.n,JSON.stringify(p));up.push(p)}
  await L.r('HSET',c,''+it.n,JSON.stringify(it));
  await L.act(L.who(req),AN+' created','#'+it.n+' '+dn(it));return res.json({n:it.n,k:c==='sales'?L.pk('s'+it.n):undefined,products:up})}
 if(req.method==='PUT'){const o=await L.r('HGET',c,''+it.n);if(o){const p=JSON.parse(o);if(p.cb)it.cb=p.cb}L.stamp(it,req,false);await L.r('HSET',c,''+it.n,JSON.stringify(it));await L.act(L.who(req),AN+' edited','#'+it.n+' '+dn(it)+(it.status?' ['+it.status+']':'')+(it.pay?' ['+it.pay+']':''));return res.json({ok:true})}
 if(req.method==='DELETE'){if(!L.isSuper(req))return res.status(403).json({error:'Only the super admin can delete'});await L.r('HDEL',c,''+(req.query.n||''));await L.act(L.who(req),AN+' deleted','#'+(req.query.n||''));return res.json({ok:true})}
 res.status(405).end();
 }catch(e){res.status(500).json({error:String(e.message||e)})}};
