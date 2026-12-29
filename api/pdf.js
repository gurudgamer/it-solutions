const PDFDocument=require('pdfkit'),L=require('./_lib'),LOGO=require('./_logo');
const fmt=n=>{const[a,b]=n.toFixed(2).split('.');let l=a.slice(-3),r=a.slice(0,-3);if(r)l=r.replace(/\B(?=(\d{2})+(?!\d))/g,',')+','+l;return l+'.'+b};
const W=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'],Tn=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
const two=n=>n<20?W[n]:Tn[n/10|0]+(n%10?' '+W[n%10]:'');
const three=n=>(n>99?W[n/100|0]+' Hundred'+(n%100?' ':''):'')+two(n%100);
function words(n){n=Math.round(n);if(!n)return'Zero';let s='';for(const[v,t]of[[10000000,'Crore'],[100000,'Lakh'],[1000,'Thousand']]){if(n>=v){s+=three(n/v|0)+' '+t+' ';n%=v}}if(n)s+=three(n);return s.trim()+' Rupees only'}
module.exports=async(req,res)=>{
 try{
 if(req.query.ping)return res.json({ok:1});
 const n=(''+(req.query.n||'')).replace(/\D/g,''),k=''+(req.query.k||''),type=['bill','sale','quote'].includes(req.query.type)?req.query.type:'estimate',P='#6c63d8';
 let lines,M,gm='ex',disc=0;
 if(type==='quote'){
  if(!n||!L.eq(k,L.pk('q'+n)))return res.status(403).send('Invalid link');
  const raw=await L.r('HGET','quotes',n);if(!raw)return res.status(404).send('Not found');const q=JSON.parse(raw);
  lines=q.lines.map(l=>({name:l.name,desc:'',qty:l.qty,rate:l.rate,gst:l.gst||0}));gm=q.gm||'ex';disc=q.disc||0;
  M={title:'Quotation',no:'QT-'+('000'+n).slice(-4),name:q.name,phone:q.phone||'',date:new Date(q.created),tid:'',terms:'This quotation is valid for '+(q.valid||7)+' days.'+(q.note?' '+q.note:'')};
 }else if(type==='sale'){
  if(!n||!L.eq(k,L.pk('s'+n)))return res.status(403).send('Invalid link');
  const raw=await L.r('HGET','sales',n);if(!raw)return res.status(404).send('Not found');const s=JSON.parse(raw);
  lines=s.lines.map(l=>({name:l.name,desc:'',qty:l.qty,rate:l.rate,gst:l.gst||0}));gm=s.gm||'ex';disc=s.disc||0;
  M={title:'Invoice',no:'INV-'+('000'+n).slice(-4),name:s.name,phone:s.phone||'',date:new Date(s.created),tid:'',pay:s.pay,paid:s.paid||0,terms:'Thank you for shopping with us.'};
 }else{
  if(!n||!L.eq(k,L.pk(n)))return res.status(403).send('Invalid link');
  const raw=await L.r('HGET','jobs',n);if(!raw)return res.status(404).send('Not found');const j=JSON.parse(raw),B=type==='bill';
  if(!B&&!(j.price>0))return res.status(409).send('Your estimate is not ready yet. Please check again soon.');
  if(B&&['Ready to Collect','Delivered'].indexOf(j.status)<0)return res.status(409).send('Your bill will be available once your item is ready.');
  lines=[{name:j.item,desc:((j.cat||'')+(j.issue?' - '+j.issue:'')).slice(0,160),qty:j.qty,rate:j.price,gst:j.gr==null?18:j.gr}];gm=j.gm||'ex';
  M={title:B?'Invoice':'Estimate',no:''+j.n,name:j.name,phone:j.phone+(j.alt?' / '+j.alt:''),date:B?new Date():new Date(j.created),tid:'TKT-'+j.n,pay:B?(j.pay||'Pending'):'',paid:j.paid||0,terms:B?'Thank you for doing business with us.':'Thank you for doing business with us. This estimate is valid for 7 days. Final bill may change if additional work is needed.'};
 }
 const date=M.date.toLocaleDateString('en-GB',{timeZone:'Asia/Kolkata'}).replace(/\//g,'-');
 const doc=new PDFDocument({size:'A4',margin:40});
 res.setHeader('Content-Type','application/pdf');res.setHeader('Content-Disposition','inline; filename="'+M.title+'-'+M.no+'.pdf"');
 doc.pipe(res);
 try{doc.image(Buffer.from(LOGO,'base64'),485,34,{width:70})}catch(e){}
 doc.font('Helvetica-Bold').fontSize(16).fillColor('#111').text('I.T. SOLUTIONS',40,40);
 doc.font('Helvetica').fontSize(9).fillColor('#333').text('C 121 DARIYAPUR SHOP NO. 1 RAJAJIPURAM',40,60).text('Phone: +919458668577  |  Email: itsoft2017@gmail.com',40,73).text('GSTIN: 09BAFPA0823B1ZI  |  State: 09-Uttar Pradesh',40,86);
 doc.moveTo(40,112).lineTo(555,112).lineWidth(1.5).strokeColor(P).stroke();
 doc.font('Helvetica-Bold').fontSize(20).fillColor(P).text(M.title,40,124,{width:515,align:'center'});
 doc.font('Helvetica-Bold').fontSize(10).fillColor('#111').text(M.title+' For',40,168);
 doc.font('Helvetica').text(M.name,40,184).text(M.phone?'Mobile: '+M.phone:'',40,198);
 doc.font('Helvetica-Bold').text(M.title+' Details',355,168,{width:200,align:'right'});
 doc.font('Helvetica').text('No.: '+M.no,355,184,{width:200,align:'right'}).text('Date: '+date,355,198,{width:200,align:'right'});if(M.tid)doc.text('Ticket: '+M.tid,355,212,{width:200,align:'right'});
 doc.rect(40,240,515,24).fill(P);doc.fillColor('#fff').font('Helvetica-Bold').fontSize(9);
 doc.text('#',48,248).text('Item name',70,248).text('Qty',300,248,{width:40,align:'right'}).text(gm==='inc'?'Rate (incl.)':'Rate',345,248,{width:70,align:'right'}).text('GST',420,248,{width:60,align:'right'}).text('Amount',485,248,{width:65,align:'right'});
 const B0=lines.reduce((a,l)=>a+l.qty*l.rate,0),f=B0>0&&disc>0?Math.max(0,1-disc/B0):1;let y=276,sub=0,g=0;
 let tot=0;lines.forEach((l,i)=>{const c=L.calc(gm,l.gst,l.qty*l.rate*f),s=c.sub,gg=c.g;sub+=s;g+=gg;tot+=c.t;if(y>640){doc.addPage();y=50}
  doc.font('Helvetica-Bold').fontSize(10).fillColor('#111').text(''+(i+1),48,y).text(l.name,70,y,{width:220});const h=doc.y;
  if(l.desc)doc.font('Helvetica').fontSize(8.5).fillColor('#555').text(l.desc,70,h+1,{width:220});
  doc.fillColor('#111').font('Helvetica').fontSize(9.5).text(''+l.qty,300,y,{width:40,align:'right'}).text('Rs. '+fmt(l.rate),345,y,{width:70,align:'right'}).text(gm==='none'?'-':'Rs. '+fmt(gg),420,y,{width:60,align:'right'}).text('Rs. '+fmt(c.t),485,y,{width:65,align:'right'});
  y=Math.max(doc.y,h+(l.desc?12:0))+10});
 let ty=y+4;if(ty>600){doc.addPage();ty=50}
 doc.moveTo(40,ty).lineTo(555,ty).lineWidth(.5).strokeColor('#999').stroke();
 let r=ty+12;const row=(a,b)=>{doc.font('Helvetica').fontSize(10).fillColor('#111').text(a,330,r,{width:120}).text('Rs. '+fmt(b),440,r,{width:110,align:'right'});r+=18};
 row(gm==='inc'?'Taxable Value':'Sub Total',sub);if(g>0){row('SGST',g/2);row('CGST',g/2)}
 doc.rect(325,r-2,230,22).fill(P);doc.fillColor('#fff').font('Helvetica-Bold').fontSize(11).text('Total',332,r+3,{width:100}).text('Rs. '+fmt(tot),430,r+3,{width:120,align:'right'});r+=40;
 const rec=M.pay==='Paid'?tot:M.pay==='Partial'?Math.min(M.paid||0,tot):null;
 if(rec!=null){doc.font('Helvetica').fontSize(10).fillColor('#111').text('Amount Received',330,r-18,{width:120}).text('Rs. '+fmt(rec),440,r-18,{width:110,align:'right'});doc.font('Helvetica-Bold').text('Balance Due',330,r,{width:120}).text('Rs. '+fmt(Math.max(0,tot-rec)),440,r,{width:110,align:'right'});r+=24}
 doc.fillColor('#111').font('Helvetica-Bold').fontSize(10).text(M.title+' Amount In Words',40,ty+12,{width:260});
 doc.font('Helvetica').fontSize(9.5).text(words(tot),40,ty+28,{width:260});if(disc>0)doc.text('Discount given: Rs. '+fmt(disc),40,ty+62,{width:260});
 let by=Math.max(r,ty+110)+10;if(by>650){doc.addPage();by=50}
 doc.font('Helvetica-Bold').fontSize(10).text('Terms And Conditions',40,by);doc.font('Helvetica').fontSize(9.5).text(M.terms,40,by+15,{width:300});
 doc.font('Helvetica-Bold').text('Pay To:',40,by+60);
 doc.font('Helvetica').fontSize(9.5).text('Bank Name: ICICI BANK LTD., Rajajipuram',40,by+75).text('Bank Account No.: 126505000758',40,by+89).text('Bank IFSC code: ICIC0001265',40,by+103).text("Account Holder's Name: I.T. SOLUTIONS",40,by+117);
 doc.text('For: I.T. SOLUTIONS',380,by+75,{width:175,align:'right'});doc.font('Helvetica-Bold').text('Authorized Signatory',380,by+120,{width:175,align:'right'});
 doc.end();
 }catch(e){if(!res.headersSent)res.status(500).send('Could not create PDF')}
};
