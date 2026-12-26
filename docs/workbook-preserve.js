/* MIT — conservative XLSX rate-only copy, multi-sheet. Never writes original file. */
'use strict';
const WorkbookPreserve=(()=>{
 const MAX=60*1024*1024, dec=new TextDecoder('utf-8',{fatal:true}), enc=new TextEncoder();
 const nodes=(d,n)=>d?[...d.getElementsByTagNameNS('*',n)]:[];
 function xml(s){if(/<!DOCTYPE/i.test(s))throw Error('Unsupported XML declaration');let d=new DOMParser().parseFromString(s,'application/xml');if(nodes(d,'parsererror').length)throw Error('Invalid workbook XML');return d;}
 const col=ref=>{let m=/^([A-Z]{1,3})[1-9]\d*$/.exec(ref||'');return m?[...m[1]].reduce((a,c)=>a*26+c.charCodeAt(0)-64,0)-1:-1;};
 function colName(i){let s='';for(i++;i>0;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s;}
 function cellValue(c,strings){if(!c)return '';let value=nodes(c,'v')[0]?.textContent??'',type=c.getAttribute('t');return type==='s'?strings[Number(value)]??'':type==='inlineStr'?nodes(c,'t').map(x=>x.textContent).join(''):value;}
 function blankNumber(c){return !c||(!nodes(c,'f').length&&!nodes(c,'is').length&&(!c.getAttribute('t')||c.getAttribute('t')==='n')&&!cellValue(c,[]).trim());}
 async function unpack(file){
  if(file.size>20*1024*1024)throw Error('Workbook exceeds 20 MB limit');
  const b=new Uint8Array(await file.arrayBuffer()),dv=new DataView(b.buffer);let end=-1;for(let i=b.length-22;i>=Math.max(0,b.length-65557);i--){if(dv.getUint32(i,true)===0x06054b50&&i+22+dv.getUint16(i+20,true)===b.length){end=i;break;}}
  if(end<0||dv.getUint16(end+4,true)||dv.getUint16(end+6,true))throw Error('Unsupported ZIP workbook');
  const count=dv.getUint16(end+10,true),files=Object.create(null);if(count===65535||count>3000)throw Error('Unsupported ZIP entry count');
  let pos=dv.getUint32(end+16,true),total=0;
  for(let i=0;i<count;i++){
   if(pos+46>b.length||dv.getUint32(pos,true)!==0x02014b50)throw Error('Invalid ZIP directory');
   const flags=dv.getUint16(pos+8,true),method=dv.getUint16(pos+10,true),compressed=dv.getUint32(pos+20,true),size=dv.getUint32(pos+24,true),nl=dv.getUint16(pos+28,true),el=dv.getUint16(pos+30,true),cl=dv.getUint16(pos+32,true),local=dv.getUint32(pos+42,true);if(flags&1||size===0xffffffff||compressed===0xffffffff||size>MAX||total+size>MAX)throw Error('Encrypted, ZIP64 or oversized workbook');
   if(pos+46+nl+el+cl>b.length||local+30>b.length||dv.getUint32(local,true)!==0x04034b50)throw Error('Invalid ZIP entry');
   const name=dec.decode(b.slice(pos+46,pos+46+nl));if(name.split('/').includes('..')||Object.hasOwn(files,name))throw Error('Invalid or duplicate ZIP path');
   const start=local+30+dv.getUint16(local+26,true)+dv.getUint16(local+28,true);if(start+compressed>b.length)throw Error('Truncated entry');
   let data=b.slice(start,start+compressed);
   if(method===8){if(typeof DecompressionStream==='undefined')throw Error('This browser cannot decompress XLSX');let chunks=[],n=0;const r=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();try{while(true){const x=await r.read();if(x.done)break;n+=x.value.length;if(n>size||n>MAX)throw Error('Inflated entry exceeds limit');chunks.push(x.value);}}finally{await r.cancel().catch(()=>{});}data=new Uint8Array(n);let o=0;for(const chunk of chunks){data.set(chunk,o);o+=chunk.length;}}
   else if(method!==0)throw Error('Unsupported ZIP compression');
   if(data.length!==size)throw Error('Corrupt ZIP entry size');files[name]=data;total+=size;pos+=46+nl+el+cl;
  }
  if(Object.keys(files).some(n=>/vbaProject|_xmlsignatures|activeX|externalLinks/i.test(n)))throw Error('Macro, signed, ActiveX or external-link workbook not supported');
  return files;
 }
 function sheetTarget(t){t=t.startsWith('/')?t.slice(1):'xl/'+t;if(!/^xl\/worksheets\/[^/]+\.xml$/.test(t)||t.includes('..'))throw Error('Unsupported worksheet path');return t;}
 function mergedRate(ref,merges){let c=col(ref),r=Number(ref.match(/\d+$/)[0]);return merges.some(m=>{let [a,b=a]=m.split(':');if(col(a)<0||col(b)<0)return true;let ra=Number(a.match(/\d+$/)[0]),rb=Number(b.match(/\d+$/)[0]);return c>=Math.min(col(a),col(b))&&c<=Math.max(col(a),col(b))&&r>=Math.min(ra,rb)&&r<=Math.max(ra,rb);});}
 async function inspect(file,card,locale,basis,matcher,headerMap){
  if(!['inclusive','exclusive'].includes(basis))throw Error('Select the workbook rate tax basis');
  const files=await unpack(file),get=n=>files[n]?xml(dec.decode(files[n])):null;
  const wb=get('xl/workbook.xml'),rels=get('xl/_rels/workbook.xml.rels');
  if(!wb||!rels)throw Error('Workbook relationships missing');
  if(nodes(wb,'workbookProtection').some(x=>[...x.attributes].some(a=>/password|hash|salt|spinCount/i.test(a.name)?Boolean(a.value):!['0','false',''].includes(a.value))))throw Error('Protected workbook not supported');
  const strings=nodes(get('xl/sharedStrings.xml'),'si').map(si=>nodes(si,'t').map(t=>t.textContent).join(''));
  const docs=new Map(),changes=[],summaries=[];let totalRows=0;
  for(const sh of nodes(wb,'sheet')){
   const name=sh.getAttribute('name')||'Worksheet',rid=sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')||sh.getAttribute('r:id'),rel=nodes(rels,'Relationship').find(r=>r.getAttribute('Id')===rid);
   if(!rel||!rel.getAttribute('Type')?.endsWith('/worksheet')||sh.getAttribute('state')==='hidden'||sh.getAttribute('state')==='veryHidden'){summaries.push({name,status:'Skipped: hidden or non-worksheet',matched:0});continue;}
   const path=sheetTarget(rel.getAttribute('Target')),ws=get(path);if(!ws||nodes(ws,'sheetProtection').some(x=>[...x.attributes].some(a=>/password|hash|salt|spinCount/i.test(a.name)?Boolean(a.value):!['0','false',''].includes(a.value)))){summaries.push({name,status:'Skipped: protected or missing sheet',matched:0});continue;}
   let rows=nodes(ws,'row');totalRows+=rows.length;if(totalRows>20000)throw Error('Workbook exceeds 20,000 worksheet rows');
   const getCells=r=>new Map(nodes(r,'c').map(c=>[col(c.getAttribute('r')),c]));
   let header=-1,map;for(let i=0;i<Math.min(rows.length,50);i++){let values=[];for(const [k,c] of getCells(rows[i]))if(k>=0&&k<201)values[k]=cellValue(c,strings);map=headerMap(Array.from({length:values.length},(_,j)=>values[j]??''));if(['description','unit','quantity','rate'].every(k=>map[k]>=0&&values.filter(v=>headerMap([v??''])[k]===0).length===1)){header=i;break;}}
   if(header<0){summaries.push({name,status:'Skipped: no recognized complete header',matched:0});continue;}
   docs.set(path,ws);let matched=0,existing=0,unmatched=0,skipped=0;
   const merges=nodes(ws,'mergeCell').map(x=>x.getAttribute('ref')||'');
   for(let i=header+1;i<rows.length;i++){const r=rows[i],rn=r.getAttribute('r'),cells=getCells(r);if(!/^[1-9]\d*$/.test(rn))continue;
    const read=k=>cellValue(cells.get(map[k]),strings).trim(),description=read('description'),unit=read('unit'),qty=read('quantity');if(!description||!unit||!qty||!Number.isFinite(Number(qty))||Number(qty)<=0)continue;
    const target=colName(map.rate)+rn,cell=cells.get(map.rate);if(!blankNumber(cell)){existing++;continue;}if(mergedRate(target,merges)||!cell||cell.getAttribute('r')!==target){skipped++;continue;} // only existing blank styled cells, no insertion
    const hit=matcher({description,unit},card,locale);
    if(!hit||hit.taxBasis!==basis||!Number.isFinite(Number(hit.rate))||Number(hit.rate)<0){unmatched++;continue;}
    changes.push({name,path,ref:target,description,unit,qty,rate:Number(hit.rate),source:hit.source,cell});matched++;
   }
   summaries.push({name,status:'Scanned',matched,existing,unmatched,skipped});
  }
  return {files,docs,changes,summaries};
 }
 function exportCopy(run,selected,zip){
  if(!selected.length)throw Error('Select at least one blank cell');
  const copy={...run.files},changed=new Map();
  for(const item of selected){if(!run.changes.includes(item)||!blankNumber(item.cell))throw Error('Invalid cell');if(!changed.has(item.path))changed.set(item.path,run.docs.get(item.path).cloneNode(true));const doc=changed.get(item.path),c=nodes(doc,'c').find(x=>x.getAttribute('r')===item.ref);if(!c||!blankNumber(c))throw Error('Nonblank or duplicate target');let v=nodes(c,'v')[0];if(!v){v=c.ownerDocument.createElementNS(c.namespaceURI,'v');c.appendChild(v);}v.textContent=String(item.rate);}
  for(const [path,doc] of changed)copy[path]=enc.encode(new XMLSerializer().serializeToString(doc));
  // Leave workbook XML and all other entries untouched; user must recalculate in Excel.
  return zip(copy);
 }
 return {inspect,exportCopy,colName,mergedRate};
})();
if(typeof module!=='undefined')module.exports=WorkbookPreserve;
