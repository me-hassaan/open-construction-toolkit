'use strict';
const Engineering=(()=>{
  function n(v,k,{zero=false,int=false}={}) {
    if(v===null||v===undefined||String(v).trim()==='')throw Error(k+' is required.');
    const x=Number(v);if(!Number.isFinite(x)||(zero?x<0:x<=0)||(int&&!Number.isInteger(x)))throw Error(k+' must be '+(int?'a whole number ':'')+(zero?'≥ 0':'> 0')+'.');return x;
  }
  const p=(v,k)=>n(v,k,{zero:true}), qty=(v,k)=>n(v,k,{zero:true,int:true}), positive=(v,k)=>n(v,k), pct=(v,k)=>p(v,k)/100;
  function mix(wet,ratio,dry,bag,density){
    const parts=String(ratio).split(':').map(x=>positive(x,'Mix part'));
    if(![2,3].includes(parts.length))throw Error('Mix must be cement:sand or cement:sand:aggregate.');
    const dv=wet*positive(dry,'Dry-volume factor'),sum=parts.reduce((a,b)=>a+b,0);
    const cementKg=dv*parts[0]/sum*positive(density,'Bulk cement density');
    return {wet,dry:dv,cementKg,bags:Math.ceil(cementKg/positive(bag,'Bag weight')),sand:dv*parts[1]/sum,aggregate:parts.length===3?dv*parts[2]/sum:0};
  }
  function wall(a){
    const L=positive(a.length,'Wall length'),H=positive(a.height,'Wall height'),U=positive(a.unitLength,'Unit length')/1000,V=positive(a.unitHeight,'Unit height')/1000,T=positive(a.thickness,'Wall thickness')/1000,J=p(a.joint,'Joint')/1000,opening=p(a.openings,'Openings');
    const area=L*H-opening;if(area<=0)throw Error('Openings must be smaller than wall area.');
    const fitted=area/((U+J)*(V+J)),units=Math.ceil(fitted*(1+pct(a.waste,'Unit waste')));
    const mortar=Math.max(0,area*T-fitted*U*V*T)*(1+pct(a.mortarWaste,'Mortar waste'));
    const m=mix(mortar,a.mix,a.dry,a.bag,a.density);
    const face=qty(a.faces,'Plaster faces');if(face>2)throw Error('Plaster faces must be 0, 1, or 2.');
    const plasterArea=area*face,plasterVolume=plasterArea*p(a.plasterThickness,'Plaster thickness')/1000*(1+pct(a.mortarWaste,'Mortar waste'));
    const pl=mix(plasterVolume,a.plasterMix,a.dry,a.bag,a.density);
    // Round consolidated cement purchases once.
    const bags=Math.ceil((m.cementKg+pl.cementKg)/positive(a.bag,'Bag weight'));
    const sand=m.sand+pl.sand;
    const items=[{description:a.kind+' units',unit:'pcs',quantity:units,rate:p(a.unitRate,'Unit rate')},{description:'Cement',unit:'bag',quantity:bags,rate:p(a.cementRate,'Cement rate')},{description:'Sand',unit:'m³',quantity:sand,rate:p(a.sandRate,'Sand rate')},{description:'Masonry labour',unit:'m²',quantity:area,rate:p(a.wallLabour,'Wall labour')},{description:'Plaster labour',unit:'m²',quantity:plasterArea,rate:p(a.plasterLabour,'Plaster labour')}];
    return {area,fitted,units,mortar,plasterArea,plasterVolume,bags,sand,cementKg:m.cementKg+pl.cementKg,items};
  }
  function slab(a){
    const L=positive(a.length,'Length'),W=positive(a.width,'Width'),T=positive(a.depth,'Slab thickness')/1000,c=p(a.cover,'Cover')/1000,opening=p(a.openings,'Opening area');
    const area=L*W-opening;if(area<=0||2*c>=Math.min(L,W))throw Error('Invalid opening area or cover.');
    const net=area*T,order=net*(1+pct(a.waste,'Concrete waste'));
    const sX=positive(a.spacingX,'X spacing')/1000,sY=positive(a.spacingY,'Y spacing')/1000,dX=positive(a.barX,'X diameter'),dY=positive(a.barY,'Y diameter'),layers=positive(a.layers,'Layers');
    if(!Number.isInteger(layers))throw Error('Layers must be whole.');
    if(2*c>=T)throw Error('Cover must fit inside slab thickness.');
    const countX=(Math.ceil((W-2*c)/sX)+1)*layers,countY=(Math.ceil((L-2*c)/sY)+1)*layers;
    const lenX=countX*(L-2*c),lenY=countY*(W-2*c);
    const kgm=d=>Math.PI*d*d/4*0.00785,steel=(lenX*kgm(dX)+lenY*kgm(dY))*(1+pct(a.steelWaste,'Steel allowance'));
    const form=area+2*(L+W)*T;
    const m=mix(order,a.mix,a.dry,a.bag,a.density);
    const items=[{description:'Ready-mix concrete',unit:'m³',quantity:order,rate:p(a.concreteRate,'Concrete rate')},{description:'Reinforcement',unit:'kg',quantity:steel,rate:p(a.steelRate,'Steel rate')},{description:'Formwork',unit:'m²',quantity:form,rate:p(a.formRate,'Formwork rate')},{description:'Placing labour',unit:'m²',quantity:area,rate:p(a.labour,'Labour rate')}];
    return {area,net,order,countX,countY,lenX,lenY,steel,form,mix:m,items};
  }
  function geometry(a){
    const s=a.shape,A=positive(a.a,'A'),B=(s==='box'?positive(a.b,'B'):0),C=(['box','cylinder','cone'].includes(s)?positive(a.c,'C'):0);
    if(s==='cube')return {volume:A**3,surface:6*A*A};
    if(s==='box')return {volume:A*B*C,surface:2*(A*B+B*C+C*A)};
    if(s==='cylinder'){const r=A/2;return {volume:Math.PI*r*r*C,surface:2*Math.PI*r*(r+C)};}
    if(s==='cone'){const r=A/2;return {volume:Math.PI*r*r*C/3,surface:Math.PI*r*(r+Math.hypot(r,C))};}
    if(s==='sphere'){const r=A/2;return {volume:4/3*Math.PI*r**3,surface:4*Math.PI*r*r};}
    throw Error('Unknown shape.');
  }
  function load(a){
    const kw=positive(a.kw,'Load kW'),df=positive(a.demand,'Demand factor')/100,eff=positive(a.eff,'Efficiency')/100,pf=positive(a.pf,'Power factor'),V=positive(a.voltage,'Voltage'),ph=Number(a.phases);
    if(df>1||eff>1||pf>1||![1,3].includes(ph))throw Error('Demand, efficiency, PF or phase count invalid.');
    const inputKW=kw*df/eff, kva=inputKW/pf,current=kva*1000/(V*(ph===3?Math.sqrt(3):1)),hours=p(a.hours,'Operating hours'),days=p(a.days,'Days');
    if(hours>24||days>31)throw Error('Hours/day ≤24 and days/month ≤31.');
    const kwh=inputKW*hours*days;return {inputKW,kva,current,kwh,cost:kwh*p(a.energyRate,'Energy rate')};
  }
  function cable(a,rows){
    const phases=Number(a.phases),V=positive(a.voltage,'Voltage'),I=positive(a.current,'Design current'),L=positive(a.length,'One-way route')/1000,pf=positive(a.pf,'PF'),correction=positive(a.correction,'Combined correction factor'),limit=positive(a.maxDrop,'Voltage drop limit');
    if(![1,3].includes(phases)||pf>1||correction>1)throw Error('Check phases, PF and correction factor (≤1).');
    const out=rows.map((r,i)=>{const size=positive(r.size,'Candidate '+(i+1)+' size'),iz=positive(r.ampacity,'Ampacity')*correction,R=p(r.r,'Resistance'),X=p(r.x,'Reactance'),drop=(phases===3?Math.sqrt(3):2)*I*L*(R*pf+X*Math.sqrt(1-pf*pf)),pd=100*drop/V;
      return {size,iz,drop,pd,thermal:iz>=I,dropOK:pd<=limit,ok:iz>=I&&pd<=limit};}).sort((x,y)=>x.size-y.size);
    return {current:I,rows:out,selected:out.find(r=>r.ok)||null};
  }
  function pipe(a,rows){
    const Q=positive(a.flow,'Flow')/1000,L=positive(a.length,'Length'),rho=positive(a.density,'Density'),f=positive(a.friction,'Darcy friction factor'),K=p(a.k,'Minor loss coefficient'),vMax=positive(a.maxVelocity,'Velocity limit'),headMax=positive(a.maxHead,'Head loss limit');
    const minimumID=Math.sqrt(4*Q/(Math.PI*vMax))*1000;
    const out=rows.map(r=>{const id=positive(r.id,'Inside diameter'),D=id/1000,velocity=4*Q/(Math.PI*D*D),head=(f*L/D+K)*velocity*velocity/(2*9.80665);return {id,velocity,head,kpa:rho*9.80665*head/1000,ok:velocity<=vMax&&head<=headMax};}).sort((a,b)=>a.id-b.id);
    return {minimumID,rows:out,selected:out.find(x=>x.ok)||null};
  }
  function io(a,rows){
    const types=['di','do','ai','ao'],base={};for(const t of types)base[t]=0;
    for(const row of rows){const count=qty(row.qty,'Device quantity');for(const t of types)base[t]+=count*qty(row[t],t.toUpperCase()+' per device');}
    const spare=pct(a.spare,'Spare %'),result=types.map(t=>{const demand=Math.ceil(base[t]*(1+spare)),built=qty(a['built'+t],t+' built-in'),channels=positive(a['ch'+t],t+' channels/module');
      if(!Number.isInteger(channels))throw Error('Module channels must be whole.');
      const modules=Math.ceil(Math.max(0,demand-built)/channels);return {type:t.toUpperCase(),field:base[t],target:demand,builtin:built,channels,modules,available:built+modules*channels,spareActual:built+modules*channels-base[t]};});
    return {rows:result,points:Object.values(base).reduce((a,b)=>a+b,0),modules:result.reduce((a,b)=>a+b.modules,0)};
  }
  function tray(a){
    const length=positive(a.route,'Route length'),runs=positive(a.runs,'Runs'),slack=pct(a.slack,'Cable slack'),spacing=positive(a.support,'Support spacing'),end=positive(a.stock,'Stock length');
    if(!Number.isInteger(runs))throw Error('Runs must be whole.');
    return {cable:length*runs*(1+slack),tray:length,sections:Math.ceil(length/end),supports:Math.ceil(length/spacing)+1};
  }
  function round2(x){return Math.round((x+Number.EPSILON)*100)/100;}
  function csvParse(s){s=s.replace(/^\uFEFF/,'');const rows=[];let row=[],field='',quote=false;for(let i=0;i<s.length;i++){const c=s[i];if(quote){if(c==='"'&&s[i+1]==='"'){field+='"';i++;}else if(c==='"')quote=false;else field+=c;}else if(c==='"'&&field==='')quote=true;else if(c===','){row.push(field);field='';}else if(c==='\n'||c==='\r'){if(c==='\r'&&s[i+1]==='\n')i++;row.push(field);if(row.some(x=>x.trim()!==''))rows.push(row);row=[];field='';}else field+=c;}if(quote)throw Error('Unclosed CSV quote.');row.push(field);if(row.some(x=>x.trim()!==''))rows.push(row);return rows;}
  function normalize(s){return String(s??'').trim().toLowerCase().replace(/²/g,'2').replace(/³/g,'3').replace(/[^\p{L}\p{N}]+/gu,' ').trim();}
  function unit(s){const x=normalize(s);return ({pc:'pcs',piece:'pcs',pieces:'pcs',each:'pcs',ea:'pcs',no:'pcs',nos:'pcs',number:'pcs',lm:'m',rm:'m',meter:'m',metre:'m',mtr:'m',ton:'t',tonne:'t',tons:'t',kg:'kg',m2:'m2',sqm:'m2',m3:'m3',cum:'m3',bags:'bag'})[x]||x;}
  function rateMatch(row,card,location){
    const d=normalize(row.description),u=unit(row.unit);
    const matches=card.filter(r=>normalize(r.country)===normalize(location.country)&&[normalize(location.city), '*'].includes(String(r.city)==='*'?'*':normalize(r.city))&&String(r.currency).toUpperCase()===String(location.currency).toUpperCase()&&unit(r.unit)===u&&[r.description,...(r.aliases||[])].some(x=>normalize(x)===d));
    const local=matches.filter(r=>normalize(r.city)===normalize(location.city)),best=local.length?local:matches;
    if(best.length!==1)return null;return best[0];
  }
  function headerMap(row){const aliases={item:['item','item no','item number','sr no','s no','no','code','sl no'],description:['description','item description','particulars','work description','material description','item name'],unit:['unit','uom','u o m'],quantity:['quantity','qty','q ty','qnt'],rate:['unit rate','rate','unit price','price','material rate']};const out={};for(const [k,a] of Object.entries(aliases)){out[k]=row.findIndex(v=>a.includes(normalize(v)));}return out;}
  function findBoq(rows){for(let i=0;i<Math.min(rows.length,50);i++){const m=headerMap(rows[i]);if(['description','unit','quantity'].every(k=>m[k]>=0))return {header:i,map:m};}throw Error('No supported header row found. Use columns Description, Unit and Quantity, optionally Item and Unit Rate.');}
  function extractBoq(rows){const {header,map}=findBoq(rows);return rows.slice(header+1).flatMap((r,i)=>{const value=k=>map[k]>=0?r[map[k]]??'':'';const desc=String(value('description')).trim(),u=String(value('unit')).trim(),q=String(value('quantity')).trim();if(!desc&&!u&&!q)return [];if(!u&&!q)return [];const raw=String(value('rate')).trim();return [{item:String(value('item')||header+i+2),description:desc,unit:u,quantity:q,rate:raw,source:raw?'Existing BOQ rate':'Unpriced'}];});}
  return {n,p,qty,mix,wall,slab,geometry,load,cable,pipe,io,tray,round2,csvParse,normalize,unit,rateMatch,headerMap,extractBoq};
})();
if(typeof module!=='undefined')module.exports=Engineering;
