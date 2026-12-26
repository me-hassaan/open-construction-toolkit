'use strict';
// Client-side first-sheet XLSX reader. XML only; never executes formulas or macros.
async function readXlsx(file){
  if(file.size>20*1024*1024)throw Error('Workbook exceeds 20 MB browser import limit.');
  const ab=await file.arrayBuffer(),dv=new DataView(ab),bytes=new Uint8Array(ab);
  let e=-1;for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--){if(dv.getUint32(i,true)===0x06054b50){e=i;break;}}if(e<0)throw Error('Invalid XLSX ZIP.');
  const count=dv.getUint16(e+10,true),offset=dv.getUint32(e+16,true),entries=new Map(),decoder=new TextDecoder();let pos=offset;
  for(let i=0;i<count;i++){if(pos+46>bytes.length||dv.getUint32(pos,true)!==0x02014b50)throw Error('Unsupported ZIP directory.');const method=dv.getUint16(pos+10,true),compressed=dv.getUint32(pos+20,true),size=dv.getUint32(pos+24,true),nl=dv.getUint16(pos+28,true),el=dv.getUint16(pos+30,true),cl=dv.getUint16(pos+32,true),local=dv.getUint32(pos+42,true),name=decoder.decode(bytes.slice(pos+46,pos+46+nl));entries.set(name,{method,compressed,size,local});pos+=46+nl+el+cl;}
  async function get(name){const x=entries.get(name);if(!x)return null;if(x.size>30*1024*1024||x.local+30>bytes.length)throw Error('Workbook XML too large.');const start=x.local+30+dv.getUint16(x.local+26,true)+dv.getUint16(x.local+28,true);let out=bytes.slice(start,start+x.compressed);if(x.method===8){if(typeof DecompressionStream==='undefined')throw Error('This browser cannot read XLSX. Save as CSV.');out=new Uint8Array(await new Response(new Blob([out]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());}else if(x.method!==0)throw Error('Unsupported XLSX compression.');if(out.length!==x.size)throw Error('Corrupt XLSX entry.');return decoder.decode(out);}
  function xml(s){if(!s)return null;if(/<!DOCTYPE/i.test(s))throw Error('Unsupported XML declaration.');const d=new DOMParser().parseFromString(s,'application/xml');if(d.getElementsByTagName('parsererror').length)throw Error('Invalid workbook XML.');return d;}
  const nodes=(d,n)=>d?[...d.getElementsByTagNameNS('*',n)]:[];
  const workbook=xml(await get('xl/workbook.xml')),rels=xml(await get('xl/_rels/workbook.xml.rels')),sheet=nodes(workbook,'sheet')[0];if(!sheet)throw Error('No visible worksheet found.');
  const rid=sheet.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')||sheet.getAttribute('r:id'),rel=nodes(rels,'Relationship').find(x=>x.getAttribute('Id')===rid);if(!rel)throw Error('Worksheet relationship missing.');
  let target=rel.getAttribute('Target');target=target.startsWith('/')?target.slice(1):'xl/'+target;target=target.replace(/\/\.\//g,'/');if(!target.startsWith('xl/worksheets/')||target.includes('..'))throw Error('Unsupported sheet path.');
  const strings=nodes(xml(await get('xl/sharedStrings.xml')),'si').map(si=>nodes(si,'t').map(t=>t.textContent).join(''));
  const ws=xml(await get(target)),rows=[];if(!ws)throw Error('Worksheet data missing.');
  function col(ref){const m=/^([A-Z]+)/i.exec(ref||'');if(!m)return 0;return [...m[1].toUpperCase()].reduce((a,c)=>a*26+c.charCodeAt(0)-64,0)-1;}
  const rowNodes=nodes(ws,'row');if(rowNodes.length>10000)throw Error('Worksheet exceeds 10,000 row limit.');
  for(const r of rowNodes){const cells=[];for(const c of nodes(r,'c')){const k=col(c.getAttribute('r'));if(k>200)continue;const t=c.getAttribute('t'),v=nodes(c,'v')[0]?.textContent??'';cells[k]=t==='s'?strings[Number(v)]??'':t==='inlineStr'?nodes(c,'t').map(x=>x.textContent).join(''):v;}rows.push(Array.from({length:cells.length},(_,i)=>cells[i]??''));}return {rows,sheet:sheet.getAttribute('name')||'First sheet'};
}
