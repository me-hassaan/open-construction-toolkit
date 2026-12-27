'use strict';
const assert=require('node:assert/strict'), P=require('./pro-catalog'), S=require('./pro-projects');
const def=d=>Object.fromEntries(d.fields.map(f=>[f.key,f.value]));
const run=(id,changes={})=>{let d=P.list.find(x=>x.id===id);return P.calculate(id,{...def(d),...changes}).map(r=>r.quantity)};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' != '+b);
const expected={
 excavation:[36,43.2],trench:[43.2,4.8,37.4],backfill:[30,37.08],footing:[12.2472,25.92],
 pcc:[2.52],column:[3.024,33.6],beam:[3.9375,37.5],retaining:[7.875,60],
 rebar:[252,Math.PI*.012**2/4*252*7850],screed:[2.7],tiles:[153,11],paint:[22,13.75],
 waterproof:[10],gypsum:[26],skirting:[30.24],cladding:[40,336],plate:[213.6456],steelpaint:[39.6],bolts:[84,84,168],
 conduit:[36,35,85,12],point:[264,858,40,40,40],lighting:[42,480],earthing:[129.6,10,10],panel:[12,2,36],pv:[146,2],
 pipebedding:[7.56],piperun:[14,41,8,4],tank:[12,10.8],rain:[3.1875],
 ductrect:[66,414.48],ductround:[22*Math.PI,22*Math.PI*.0008*7850],pipeins:[8.8*Math.PI,50],
 airflow:[10/3],sprinkler:[80,6,210,94.5],instrument:[1108.8,48,24],motorio:[72,24,0,0],terminals:[144,4],network:[330,24],
 labour:[100/12,5,100/12*32],equipment:[20,1920],transport:[4,640],unitcost:[4200,420,51.744,5174.4]
};
assert.equal(P.list.length,Object.keys(expected).length);
assert.equal(new Set(P.list.map(d=>d.id)).size,P.list.length);
for(const d of P.list){let r=run(d.id);assert.equal(r.length,expected[d.id].length,d.id);r.forEach((x,i)=>near(x,expected[d.id][i]));let f=d.fields[0];assert.throws(()=>P.calculate(d.id,{...def(d),[f.key]:''}),d.id+' blank');assert.throws(()=>P.calculate(d.id,{...def(d),[f.key]:-1}),d.id+' negative');}
assert.throws(()=>run('trench',{r:1000}));assert.throws(()=>run('gypsum',{open:1000}));assert.throws(()=>run('tank',{fill:101}));assert.throws(()=>run('rain',{coef:1.2}));assert.throws(()=>run('lighting',{hours:25}));assert.throws(()=>run('bolts',{joints:2.5}));
const memory=new Map(), storage={getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)};
const project={version:1,name:'Test',updated:'2026-12-27',location:{country:'Saudi Arabia',city:'Jeddah',currency:'SAR',tax:'0'},rows:[{item:'1',description:'Wall',unit:'m2',quantity:'12',rate:'',source:'',taxBasis:''}]};
S.save(storage,project);assert.deepEqual(S.read(storage),[project]);S.save(storage,{...project,rows:[]});assert.equal(S.read(storage).length,1);assert.equal(S.read(storage)[0].rows.length,0);assert.throws(()=>S.validate({...project,location:{...project.location,currency:'BAD4'}}));assert.throws(()=>S.validate({...project,name:''}));
console.log(P.list.length+' calculator examples passed, invalid inputs rejected, project save/load/replace passed');
const W=require('./workbook-preserve'), X=require('./xlsx-writer');
assert.equal(W.colName(0),'A');assert.equal(W.colName(26),'AA');assert.equal(W.colName(701),'ZZ');
assert.equal(W.mergedRate('D3',['C2:E5']),true);assert.equal(W.mergedRate('F3',['C2:E5']),false);
const zip=X.zip({'test.bin':new Uint8Array([0,255,3])});assert.ok(zip.includes(255));
console.log('Workbook address, merged-range and binary ZIP checks passed');
const multi={...project,sheets:[{name:'Sheet 2',rows:project.rows}]};
assert.deepEqual(S.validate(multi),multi);
S.save(storage,multi);assert.deepEqual(S.read(storage),[multi]);
assert.throws(()=>S.validate({...multi,sheets:[{name:'BOQ',rows:[]}]}));
assert.throws(()=>S.validate({...multi,sheets:[{name:'Sheet 2',rows:[]},{name:'Sheet 2',rows:[]}]}));
console.log('V6 additional sheets and legacy snapshots passed');
