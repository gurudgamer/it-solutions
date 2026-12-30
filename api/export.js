const ExcelJS=require('exceljs'),L=require('./_lib');
const IST=t=>t?new Date(t).toLocaleDateString('en-GB',{timeZone:'Asia/Kolkata'}):'';
const done=j=>['Ready to Collect','Delivered'].includes(j.status);
const doneAt=j=>{const l=(j.log||[]).find(x=>x.s==='Ready to Collect'||x.s==='Delivered');return l?l.t:0};
const gmName=g=>g==='inc'?'Price includes GST':g==='none'?'No GST':'GST added on top';
const fct=s=>{const b=s.lines.reduce((a,l)=>a+l.qty*l.rate,0);return b>0&&s.disc>0?Math.max(0,1-s.disc/b):1};
const sc=s=>{const f=fct(s);return s.lines.reduce((a,l)=>{const c=L.calc(s.gm||'ex',l.gst||0,l.qty*l.rate*f);a.sub+=c.sub;a.g+=c.g;a.t+=c.t;a.cost+=l.qty*(l.cost||0);return a},{sub:0,g:0,t:0,cost:0})};
const sRec=s=>s.pay==='Paid'?sc(s).t:(s.paid||0),jRec=j=>j.pay==='Paid'?L.jc(j).t:(j.paid||0);
const k10=p=>String(p||'').replace(/\D/g,'').slice(-10);
module.exports=async(req,res)=>{try{
 if(!L.ok(req))return res.status(401).json({error:'Login required'});
 const[jobs,sales,products,purchases,expenses,quotes]=await Promise.all(['jobs','sales','products','purchases','expenses','quotes'].map(L.col));
 const wb=new ExcelJS.Workbook();wb.creator='I.T. Solutions ERP';wb.created=new Date();
 const sm=wb.addWorksheet('Summary');sm.columns=[{width:34},{width:18}];
 const sheet=(name,cols,rows)=>{const ws=wb.addWorksheet(name,{views:[{state:'frozen',ySplit:1}]});
  ws.columns=cols.map(c=>({header:c[0],key:c[0],width:c[1]||14,style:c[2]==='$'?{numFmt:'#,##0.00'}:{}}));
  rows.forEach(r=>ws.addRow(r));
  ws.getRow(1).height=28;ws.getRow(1).eachCell(c=>{c.font={bold:true,color:{argb:'FFFFFFFF'}};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF6C63D8'}};c.alignment={vertical:'middle',wrapText:true}});
  if(rows.length)ws.autoFilter={from:{row:1,column:1},to:{row:1,column:cols.length}};
  if(rows.length){const t=ws.addRow(cols.map((c,i)=>i===0?'TOTAL':c[2]==='$'?{formula:'SUBTOTAL(109,'+ws.getColumn(i+1).letter+'2:'+ws.getColumn(i+1).letter+(rows.length+1)+')'}:''));t.font={bold:true};t.eachCell(c=>{c.border={top:{style:'thin'}}})}
  return ws};
 // Repairs
 const jr=jobs.map(j=>{const c=L.jc(j),d=done(j);return[j.n,IST(j.created),j.name,j.phone,j.alt||'',j.cat,j.item,j.issue||'',j.qty,j.price,gmName(j.gm),j.gm==='none'?0:(j.gr==null?18:j.gr),c.sub,c.g,c.t,j.cost||0,d?c.sub-(j.cost||0):0,j.status,j.days,IST(doneAt(j)),j.pay||'Pending',jRec(j),d?Math.max(0,c.t-jRec(j)):0,j.sup||'',j.src==='customer'?'Customer online':'Admin']});
 sheet('Repairs',[['Ticket',9],['Created',12],['Customer',20],['Mobile',14],['Alternate no.',14],['Category',13],['Item',24],['Issue',30],['Qty',6],['Unit price',12,'$'],['GST option',18],['GST %',7],['Taxable value',13,'$'],['GST amount',12,'$'],['Total',13,'$'],['Purchase cost',13,'$'],['Profit (completed)',14,'$'],['Status',16],['Expected days',9],['Completed on',12],['Payment',10],['Received',12,'$'],['Balance due',12,'$'],['Purchased from / parts',22],['Source',15]],jr);
 // Sales
 sheet('Sales invoices',[['Invoice',11],['Date',12],['Customer',20],['Mobile',14],['GST option',18],['Discount',11,'$'],['Taxable value',13,'$'],['GST amount',12,'$'],['Total',13,'$'],['Cost of goods',13,'$'],['Profit',12,'$'],['Payment',10],['Received',12,'$'],['Balance due',12,'$'],['Pay mode',10],['Items',7]],
  sales.map(s=>{const c=sc(s),rc=sRec(s);return['INV-'+('000'+s.n).slice(-4),IST(s.created),s.name,s.phone||'',gmName(s.gm),s.disc||0,c.sub,c.g,c.t,c.cost,c.sub-c.cost,s.pay||'Pending',rc,Math.max(0,c.t-rc),s.mode||'',s.lines.length]}));
 const items=[];sales.forEach(s=>{const f=fct(s);s.lines.forEach(l=>{const c=L.calc(s.gm||'ex',l.gst||0,l.qty*l.rate*f);items.push(['INV-'+('000'+s.n).slice(-4),IST(s.created),s.name,l.name,l.qty,l.rate,l.gst||0,c.sub,c.g,c.t,l.cost||0,c.sub-l.qty*(l.cost||0)])})});
 sheet('Sale items',[['Invoice',11],['Date',12],['Customer',20],['Item',26],['Qty',6],['Rate',11,'$'],['GST %',7],['Taxable value',13,'$'],['GST amount',12,'$'],['Amount',13,'$'],['Cost per unit',12,'$'],['Line profit',12,'$']],items);
 sheet('Quotations',[['Quote',10],['Date',12],['Customer',20],['Mobile',14],['Valid (days)',9],['GST option',18],['Discount',11,'$'],['Taxable value',13,'$'],['GST amount',12,'$'],['Total',13,'$'],['Status',11],['Note',28]],
  quotes.map(q=>{const c=sc(q);return['QT-'+('000'+q.n).slice(-4),IST(q.created),q.name,q.phone||'',q.valid||7,gmName(q.gm),q.disc||0,c.sub,c.g,c.t,q.status||'',q.note||'']}));
 // Customers
 const cm={};const g=(p,n)=>{const k=k10(p)||'n:'+n;return cm[k]||(cm[k]={name:n,phone:p,rep:0,sal:0,bill:0,rec:0,first:Infinity,last:0})};
 const touch=(c,t)=>{c.first=Math.min(c.first,t);c.last=Math.max(c.last,t)};
 jobs.forEach(j=>{const c=g(j.phone,j.name);c.rep++;if(done(j))c.bill+=L.jc(j).t;c.rec+=jRec(j);touch(c,j.created)});
 sales.forEach(s=>{const c=g(s.phone,s.name);c.sal++;c.bill+=sc(s).t;c.rec+=sRec(s);touch(c,s.created)});
 sheet('Customers',[['Customer',22],['Mobile',14],['Repairs',8],['Sales',8],['Total billed',14,'$'],['Received',14,'$'],['Balance',14,'$'],['First seen',12],['Last activity',12]],Object.values(cm).sort((a,b)=>b.bill-a.bill).map(c=>[c.name,c.phone||'',c.rep,c.sal,c.bill,c.rec,c.bill-c.rec,IST(c.first),IST(c.last)]));
 sheet('Stock',[['Product',26],['Category',14],['Purchase cost',13,'$'],['Selling price',13,'$'],['GST %',7],['In stock',9],['Alert at',9],['Stock value (cost)',16,'$'],['Low stock?',10]],products.map(p=>[p.name,p.cat||'',p.cost,p.price,p.gst,p.stock,p.min,p.stock*p.cost,p.stock<=p.min?'LOW':'']));
 sheet('Purchases',[['Date',12],['Supplier',20],['Item',26],['Qty',7],['Cost per unit',13,'$'],['Taxable value',13,'$'],['GST %',8],['GST (input)',12,'$'],['Total incl. GST',14,'$'],['Payment',10],['Note',26]],purchases.map(p=>[p.date||IST(p.created),p.supplier||'',p.item,p.qty,p.cost,p.qty*p.cost,p.gst||0,p.qty*p.cost*(p.gst||0)/100,p.qty*p.cost*(1+(p.gst||0)/100),p.pay||'',p.note||'']));
 const gsr=[];jobs.forEach(j=>{if(!done(j))return;const c=L.jc(j);gsr.push([IST(doneAt(j)||j.created),'TKT-'+j.n,j.name,j.gm==='none'?0:(j.gr==null?18:j.gr),c.sub,c.g/2,c.g/2,c.t])});
 sales.forEach(s=>{const f=fct(s),by={};s.lines.forEach(l=>{const c=L.calc(s.gm||'ex',l.gst||0,l.qty*l.rate*f),r=s.gm==='none'?0:(l.gst||0);by[r]=by[r]||{sub:0,g:0};by[r].sub+=c.sub;by[r].g+=c.g});Object.entries(by).forEach(([r,v])=>gsr.push([IST(s.created),'INV-'+('000'+s.n).slice(-4),s.name,+r,v.sub,v.g/2,v.g/2,v.sub+v.g]))});
 sheet('GST register',[['Date',12],['Document',12],['Customer',22],['GST %',8],['Taxable value',14,'$'],['CGST',12,'$'],['SGST',12,'$'],['Total',14,'$']],gsr);
 sheet('Expenses',[['Date',12],['Category',14],['Description',30],['Amount',13,'$'],['Mode',10]],expenses.map(e=>[e.date||IST(e.created),e.cat,e.desc||'',e.amount,e.mode||'']));
 // Summary (first sheet)
 const doneJ=jobs.filter(done),rev=doneJ.reduce((a,j)=>a+L.jc(j).sub,0)+sales.reduce((a,s)=>a+sc(s).sub,0),cogs=doneJ.reduce((a,j)=>a+(j.cost||0),0)+sales.reduce((a,s)=>a+sc(s).cost,0),ex=expenses.reduce((a,e)=>a+e.amount,0);
 const gst=doneJ.reduce((a,j)=>a+L.jc(j).g,0)+sales.reduce((a,s)=>a+sc(s).g,0),pend=doneJ.reduce((a,j)=>a+Math.max(0,L.jc(j).t-jRec(j)),0)+sales.reduce((a,s)=>a+Math.max(0,sc(s).t-sRec(s)),0);
  [['I.T. SOLUTIONS - ERP EXPORT',''],['Generated on',new Date().toLocaleString('en-GB',{timeZone:'Asia/Kolkata'})],['',''],['Revenue (before GST)',rev],['Cost of goods / parts',cogs],['Gross profit',rev-cogs],['Expenses',ex],['Net profit',rev-cogs-ex],['GST collected',gst],['Payments pending',pend],['Stock value (cost)',products.reduce((a,p)=>a+p.stock*p.cost,0)],['',''],['Repair jobs',jobs.length],['Sales invoices',sales.length],['Quotations',quotes.length],['Products',products.length]].forEach((r,i)=>{const row=sm.addRow(r);if(i===0)row.font={bold:true,size:14};if(typeof r[1]==='number'&&i<11)row.getCell(2).numFmt='#,##0.00'});
 const buf=await wb.xlsx.writeBuffer();
 res.setHeader('Content-Type','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
 res.setHeader('Content-Disposition','attachment; filename="IT-Solutions-ERP.xlsx"');
 res.send(Buffer.from(buf));
 }catch(e){res.status(500).json({error:String(e.message||e)})}};
