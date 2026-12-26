'use strict';
// Minimal uncompressed OOXML workbook writer. No macros; all text stored as inline strings.
const XlsxWriter=(()=>{
const te=new TextEncoder();
function crc32(a){let crc=0xffffffff;for(const b of a){crc^=b;for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return (crc^0xffffffff)>>>0;}
function zip(files){let local=[],central=[],offset=0,centralSize=0;for(const [name,value] of Object.entries(files)){const nb=te.encode(name),data=value instanceof Uint8Array?value:te.encode(value),crc=crc32(data),l=new Uint8Array(30+nb.length),d=new DataView(l.buffer);d.setUint32(0,0x04034b50,true);d.setUint16(4,20,true);d.setUint32(14,crc,true);d.setUint32(18,data.length,true);d.setUint32(22,data.length,true);d.setUint16(26,nb.length,true);l.set(nb,30);local.push(l,data);
const c=new Uint8Array(46+nb.length),v=new DataView(c.buffer);v.setUint32(0,0x02014b50,true);v.setUint16(4,20,true);v.setUint16(6,20,true);v.setUint32(16,crc,true);v.setUint32(20,data.length,true);v.setUint32(24,data.length,true);v.setUint16(28,nb.length,true);v.setUint32(42,offset,true);c.set(nb,46);central.push(c);offset+=l.length+data.length;centralSize+=c.length;}
const end=new Uint8Array(22),v=new DataView(end.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,central.length,true);v.setUint16(10,central.length,true);v.setUint32(12,centralSize,true);v.setUint32(16,offset,true);const all=new Uint8Array(offset+centralSize+22);let p=0;for(const a of [...local,...central,end]){all.set(a,p);p+=a.length;}return all;}
const esc=s=>String(s??'').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main',relationships='http://schemas.openxmlformats.org/officeDocument/2006/relationships',pkg='http://schemas.openxmlformats.org/package/2006/relationships';
const decl='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const col=i=>String.fromCharCode(65+i);
const str=(ref,val,style=0)=>'<c r="'+ref+'" s="'+style+'" t="inlineStr"><is><t xml:space="preserve">'+esc(val)+'</t></is></c>';
const number=(ref,val,style=2)=>'<c r="'+ref+'" s="'+style+'"><v>'+Number(val)+'</v></c>';
const formula=(ref,f,style=2)=>'<c r="'+ref+'" s="'+style+'"><f>'+esc(f)+'</f><v>0</v></c>';
function make(rows,meta){
const headers=['Item','Description','Unit','Quantity','Unit rate','Amount','Rate source','Tax basis','Status','Currency'];
let sheetRows='<row r="1">'+headers.map((v,i)=>str(col(i)+'1',v,1)).join('')+'</row>';
let partial=false,valid=0;
rows.forEach((r,i)=>{const rn=i+2,q=Number(r.quantity),rate=Number(r.rate),qOK=String(r.quantity).trim()!==''&&Number.isFinite(q)&&q>0,rOK=String(r.rate).trim()!==''&&Number.isFinite(rate)&&rate>=0,ok=qOK&&rOK&&String(r.description).trim()&&String(r.unit).trim();if(ok)valid++;else partial=true;
const cells=[str('A'+rn,r.item),str('B'+rn,r.description),str('C'+rn,r.unit),qOK?number('D'+rn,q):str('D'+rn,r.quantity),rOK?number('E'+rn,rate,5):str('E'+rn,r.rate),ok?formula('F'+rn,'ROUND(D'+rn+'*E'+rn+',2)'):str('F'+rn,''),str('G'+rn,r.source),str('H'+rn,r.taxBasis),str('I'+rn,ok?'Priced':!qOK?'Invalid quantity':'Unpriced / incomplete'),str('J'+rn,meta.currency)];sheetRows+='<row r="'+rn+'">'+cells.join('')+'</row>';});
const end=rows.length+1,s=end+2;sheetRows+='<row r="'+s+'">'+str('B'+s,partial?'PARTIAL PRICED SUBTOTAL':'Subtotal',3)+formula('F'+s,rows.length?'SUM(F2:F'+end+')':'0',4)+'</row>';
sheetRows+='<row r="'+(s+1)+'">'+str('B'+(s+1),'Additional tax',3)+number('E'+(s+1),Number(meta.tax)/100,6)+formula('F'+(s+1),'ROUND(F'+s+'*E'+(s+1)+',2)',4)+'</row>';
sheetRows+='<row r="'+(s+2)+'">'+str('B'+(s+2),partial?'PARTIAL PRICED TOTAL':'Total',3)+formula('F'+(s+2),'F'+s+'+F'+(s+1),4)+'</row>';
sheetRows+='<row r="'+(s+4)+'">'+str('B'+(s+4),'Location: '+meta.country+' / '+meta.city+' / '+meta.currency)+'</row>';
sheetRows+='<row r="'+(s+5)+'">'+str('B'+(s+5),'Priced '+valid+' of '+rows.length+' rows. Verify all rates, tax and scope before issue.')+'</row>';
const sheet=decl+'<worksheet xmlns="'+ns+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+[12,55,12,15,15,17,55,15,24,12].map((w,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>').join('')+'</cols><sheetData>'+sheetRows+'</sheetData><autoFilter ref="A1:J'+Math.max(1,end)+'"/></worksheet>';
const style=decl+'<styleSheet xmlns="'+ns+'"><numFmts count="1"><numFmt numFmtId="164" formatCode="0.0000"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF173B4C"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="7"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFill="1" applyFont="1"/><xf numFmtId="2" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="2" fontId="2" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="10" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
return zip({
'[Content_Types].xml':decl+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
'_rels/.rels':decl+'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+relationships+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
'xl/workbook.xml':decl+'<workbook xmlns="'+ns+'" xmlns:r="'+relationships+'"><sheets><sheet name="Priced BOQ" sheetId="1" r:id="rId1"/></sheets><calcPr calcId="191029" fullCalcOnLoad="1" forceFullCalc="1"/></workbook>',
'xl/_rels/workbook.xml.rels':decl+'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+relationships+'/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="'+relationships+'/styles" Target="styles.xml"/></Relationships>',
'xl/worksheets/sheet1.xml':sheet,'xl/styles.xml':style});
}
return {make,zip};
})();
if(typeof module!=='undefined')module.exports=XlsxWriter;
