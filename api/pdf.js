const PDFDocument=require('pdfkit'),L=require('./_lib'),LOGO=require('./_logo');
const fmt=n=>{const[a,b]=n.toFixed(2).split('.');let l=a.slice(-3),r=a.slice(0,-3);if(r)l=r.replace(/\B(?=(\d{2})+(?!\d))/g,',')+','+l;return l+'.'+b};
const W=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'],Tn=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
const two=n=>n<20?W[n]:Tn[n/10|0]+(n%10?' '+W[n%10]:'');
const three=n=>(n>99?W[n/100|0]+' Hundred'+(n%100?' ':''):'')+two(n%100);
function words(n){n=Math.round(n);if(!n)return'Zero';let s='';for(const[v,t]of[[10000000,'Crore'],[100000,'Lakh'],[1000,'Thousand']]){if(n>=v){s+=three(n/v|0)+' '+t+' ';n%=v}}if(n)s+=three(n);return s.trim()+' Rupees only'}
module.exports=async(req,res)=>{
 try{
 const n=(''+(req.query.n||'')).replace(/\D/g,''),type=req.query.type==='bill'?'bill':'estimate';
 if(!n||!L.eq(''+(req.query.k||''),L.pk(n)))return res.status(403).send('Invalid link');
 const raw=await L.r('HGET','jobs',n);if(!raw)return res.status(404).send('Not found');const j=JSON.parse(raw);
 if(type==='estimate'&&!(j.price>0))return res.status(409).send('Your estimate is not ready yet. Please check again soon.');
 if(type==='bill'&&['Ready to Collect','Delivered'].indexOf(j.status)<0)return res.status(409).send('Your bill will be available once your item is ready.');
 const P='#6c63d8',sub=L.sub(j),g=sub*.18,tot=sub+g,B=type==='bill';
 const date=(B?new Date():new Date(j.created)).toLocaleDateString('en-GB',{timeZone:'Asia/Kolkata'}).replace(/\//g,'-');
 const doc=new PDFDocument({size:'A4',margin:40});
 res.setHeader('Content-Type','application/pdf');res.setHeader('Content-Disposition','inline; filename="'+(B?'Bill':'Estimate')+'-TKT-'+j.n+'.pdf"');
 doc.pipe(res);
 try{doc.image(Buffer.from(LOGO,'base64'),485,34,{width:70})}catch(e){}
 doc.font('Helvetica-Bold').fontSize(16).fillColor('#111').text('I.T. SOLUTIONS',40,40);
 doc.font('Helvetica').fontSize(9).fillColor('#333').text('C 121 DARIYAPUR SHOP NO. 1 RAJAJIPURAM',40,60).text('Phone: +919458668577  |  Email: itsoft2017@gmail.com',40,73).text('GSTIN: 09BAFPA0823B1ZI  |  State: 09-Uttar Pradesh',40,86);
 doc.moveTo(40,112).lineTo(555,112).lineWidth(1.5).strokeColor(P).stroke();
 doc.font('Helvetica-Bold').fontSize(20).fillColor(P).text(B?'Invoice':'Estimate',40,124,{width:515,align:'center'});
 doc.font('Helvetica-Bold').fontSize(10).fillColor('#111').text(B?'Invoice For':'Estimate For',40,168);
 doc.font('Helvetica').text(j.name,40,184).text('Mobile: '+j.phone,40,198);
 doc.font('Helvetica-Bold').text(B?'Invoice Details':'Estimate Details',355,168,{width:200,align:'right'});
 doc.font('Helvetica').text((B?'Invoice':'Estimate')+' No.: '+j.n,355,184,{width:200,align:'right'}).text('Date: '+date,355,198,{width:200,align:'right'}).text('Ticket: TKT-'+j.n,355,212,{width:200,align:'right'});
 doc.rect(40,240,515,24).fill(P);doc.fillColor('#fff').font('Helvetica-Bold').fontSize(9);
 doc.text('#',48,248).text('Item name',70,248).text('Qty',300,248,{width:40,align:'right'}).text('Price/unit',345,248,{width:70,align:'right'}).text('GST 18%',420,248,{width:60,align:'right'}).text('Amount',485,248,{width:65,align:'right'});
 doc.fillColor('#111').font('Helvetica-Bold').fontSize(10).text('1',48,276).text(j.item,70,276,{width:220});
 const y=doc.y;doc.font('Helvetica').fontSize(8.5).fillColor('#555').text(((j.cat||'')+(j.issue?' - '+j.issue:'')).slice(0,160),70,y+2,{width:220});
 doc.fillColor('#111').fontSize(9.5).text(''+j.qty,300,276,{width:40,align:'right'}).text('Rs. '+fmt(j.price),345,276,{width:70,align:'right'}).text('Rs. '+fmt(g),420,276,{width:60,align:'right'}).text('Rs. '+fmt(tot),485,276,{width:65,align:'right'});
 const ty=Math.max(doc.y,y+30)+14;doc.moveTo(40,ty).lineTo(555,ty).lineWidth(.5).strokeColor('#999').stroke();
 let r=ty+12;const row=(a,b,bold)=>{doc.font(bold?'Helvetica-Bold':'Helvetica').fontSize(10).fillColor('#111').text(a,330,r,{width:120}).text('Rs. '+fmt(b),440,r,{width:110,align:'right'});r+=18};
 row('Sub Total',sub);row('SGST @ 9%',g/2);row('CGST @ 9%',g/2);
 doc.rect(325,r-2,230,22).fill(P);doc.fillColor('#fff').font('Helvetica-Bold').fontSize(11).text('Total',332,r+3,{width:100}).text('Rs. '+fmt(tot),430,r+3,{width:120,align:'right'});r+=40;
 doc.fillColor('#111').font('Helvetica-Bold').fontSize(10).text((B?'Invoice':'Estimate')+' Amount In Words',40,ty+12,{width:260});
 doc.font('Helvetica').fontSize(9.5).text(words(tot),40,ty+28,{width:260});
 const by=Math.max(r,ty+110)+10;
 doc.font('Helvetica-Bold').fontSize(10).text('Terms And Conditions',40,by);doc.font('Helvetica').fontSize(9.5).text(B?'Thank you for doing business with us.':'Thank you for doing business with us. This estimate is valid for 7 days. Final bill may change if additional work is needed.',40,by+15,{width:300});
 doc.font('Helvetica-Bold').text('Pay To:',40,by+60);
 doc.font('Helvetica').fontSize(9.5).text('Bank Name: ICICI BANK LTD., Rajajipuram',40,by+75).text('Bank Account No.: 126505000758',40,by+89).text('Bank IFSC code: ICIC0001265',40,by+103).text("Account Holder's Name: I.T. SOLUTIONS",40,by+117);
 doc.text('For: I.T. SOLUTIONS',380,by+75,{width:175,align:'right'});doc.font('Helvetica-Bold').text('Authorized Signatory',380,by+120,{width:175,align:'right'});
 doc.end();
 }catch(e){if(!res.headersSent)res.status(500).send('Could not create PDF')}
};
