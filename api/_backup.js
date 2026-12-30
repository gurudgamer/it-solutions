const L=require('./_lib');
const COLS=['jobs','sales','products','purchases','expenses','quotes'],SEQ=['seq','seq_sales','seq_products','seq_purchases','seq_expenses','seq_quotes'];
async function snapshot(){const data={},seq={};for(const c of COLS)data[c]=await L.col(c);for(const s of SEQ){const v=await L.r('GET',s);if(v!=null)seq[s]=+v}
 return {app:'it-solutions-erp',version:2,createdAt:new Date().toISOString(),counts:Object.fromEntries(COLS.map(c=>[c,data[c].length])),data,seq}}
function valid(b){return b&&b.app==='it-solutions-erp'&&b.data&&COLS.every(c=>Array.isArray(b.data[c]))&&b.data.jobs.concat(b.data.sales,b.data.products,b.data.purchases,b.data.expenses,b.data.quotes).every(x=>x&&typeof x==='object'&&x.n!=null)}
async function restore(b){if(!valid(b))throw new Error('This is not a valid I.T. Solutions backup file');
 await L.r('SET','prerestore',JSON.stringify(await snapshot()));
 for(const c of COLS){await L.r('DEL',c);const items=b.data[c];for(let i=0;i<items.length;i+=100){const args=[];items.slice(i,i+100).forEach(x=>args.push(''+x.n,JSON.stringify(x)));await L.r('HSET',c,...args)}}
 for(const s of SEQ){if(b.seq&&b.seq[s]!=null)await L.r('SET',s,''+b.seq[s])}
 return b.counts||{}}
module.exports={snapshot,restore,valid,COLS};
