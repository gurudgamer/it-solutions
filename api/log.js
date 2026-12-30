const L=require('./_lib');
module.exports=async(req,res)=>{try{
 if(!L.isSuper(req))return res.status(403).json({error:'Only the super admin can view the activity log'});
 const a=(await L.r('LRANGE','log',0,499))||[];res.json({log:a.map(x=>JSON.parse(x))});
}catch(e){res.status(500).json({error:String(e.message||e)})}};
