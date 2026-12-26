/* Open Construction Toolkit — MIT. Transparent preliminary estimates. */
'use strict';
const Calc = (() => {
  function num(v, label, zero=false) {
    if (String(v).trim()==='') throw Error(label+' is required.');
    const n=Number(v);
    if(!Number.isFinite(n) || (zero?n<0:n<=0)) throw Error(label+' must be '+(zero?'non-negative':'positive')+'.');
    return n;
  }
  function integer(v,label){const n=num(v,label);if(!Number.isSafeInteger(n))throw Error(label+' must be a whole number.');return n;}
  function steel({shape,width,height,thickness,length,count,density}) {
    const w=num(width,'Width / diameter'), l=num(length,'Length'), n=integer(count,'Count'), rho=num(density,'Density');
    let a, h, t;
    switch(shape) {
      case 'CHS': t=num(thickness,'Thickness');if(2*t>=w)throw Error('Thickness must be less than half the diameter.');a=Math.PI*t*(w-t);break;
      case 'RHS':case 'SHS':h=shape==='SHS'?w:num(height,'Height');t=num(thickness,'Thickness');if(2*t>=Math.min(w,h))throw Error('Thickness must be less than half the smallest side.');a=w*h-(w-2*t)*(h-2*t);break;
      case 'ROUND':a=Math.PI*w*w/4;break;
      case 'PLATE':case 'FLAT':a=w*num(thickness,'Thickness');break;
      default:throw Error('Select a valid shape.');
    }
    const kgm=a*1e-6*rho;return {kgm,total:kgm*l*n,area:a};
  }
  function concrete({length,width,depth,count,waste}){const net=num(length,'Length')*num(width,'Width')*num(depth,'Depth')*integer(count,'Count');return {net,order:net*(1+num(waste,'Waste',true)/100)};}
  function voltage({phases,voltage,current,length,resistance,reactance,pf,ampacity}){
    const p=Number(phases);if(![1,3].includes(p))throw Error('Select single- or three-phase.');
    const v=num(voltage,'Voltage'), i=num(current,'Current'), l=num(length,'Length')/1000, r=num(resistance,'Resistance',true), x=num(reactance,'Reactance',true), f=num(pf,'Power factor');
    if(f>1)throw Error('Power factor cannot exceed 1.');
    const drop=(p===1?2:Math.sqrt(3))*i*l*(r*f+x*Math.sqrt(1-f*f));
    return {drop,pct:100*drop/v,ampacity:String(ampacity).trim()===''?null:i<=num(ampacity,'Corrected ampacity')};
  }
  // Exact nonnegative decimal arithmetic, rounded half up to cents.
  function decimal(v,label){
    const s=String(v).trim();if(!/^(?:\d+(?:\.\d{0,8})?|\.\d{1,8})$/.test(s))throw Error(label+' must be a non-negative decimal (up to 8 decimal places).');
    const [a,b='']=s.split('.');return [BigInt((a||'0')+b),10n**BigInt(b.length)];
  }
  function rounded(n,d){return (2n*n+d)/(2n*d);}
  function cents(q,r){const [a,b]=decimal(q,'Quantity'),[c,d]=decimal(r,'Rate');if(a===0n)throw Error('Quantity must be positive.');return rounded(a*c*100n,b*d);}
  function boq(rows,tax){
    const ids=new Set();let subtotal=0n;
    if(!rows.length)throw Error('Add at least one BOQ line.');
    const lines=rows.map((r,i)=>{const id=String(r.id).trim();if(!id||!String(r.description).trim()||!String(r.unit).trim())throw Error('Line '+(i+1)+': item, description and unit are required.');if(ids.has(id))throw Error('Duplicate item: '+id);ids.add(id);const amount=cents(r.quantity,r.rate);subtotal+=amount;return {...r,amount};});
    const [a,b]=decimal(tax,'Tax percentage'), taxAmount=rounded(subtotal*a,100n*b);
    return {lines,subtotal,taxAmount,total:subtotal+taxAmount};
  }
  function formatCents(v){const s=v.toString().padStart(3,'0');return s.slice(0,-2)+'.'+s.slice(-2);}
  function csvCell(v){let s=String(v);if(/^[\s]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}
  return {steel,concrete,voltage,boq,formatCents,csvCell};
})();
if(typeof module!=='undefined')module.exports=Calc;
if(typeof document!=='undefined'&&document.querySelector('#steel')){
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const fmt=(v,n=3)=>v.toLocaleString('en',{maximumFractionDigits:n,minimumFractionDigits:0});
  function result(form,values){const out=form.querySelector('.result');out.replaceChildren();for(const [label,value] of values){const d=document.createElement('div');const a=document.createElement('span');a.textContent=label;const b=document.createElement('strong');b.textContent=value;d.append(a,b);out.append(d);}}
  function error(form,e){const out=form.querySelector('.error');out.textContent=e?e.message:'';}
  function data(form){return Object.fromEntries(new FormData(form));}
  for(const [id,fn,display] of [
    ['steel',Calc.steel,x=>[['Mass per metre',fmt(x.kgm)+' kg/m'],['Total mass',fmt(x.total)+' kg'],['Section area',fmt(x.area)+' mm²']]],
    ['concrete',Calc.concrete,x=>[['Net volume',fmt(x.net)+' m³'],['Order volume',fmt(x.order)+' m³']]],
    ['voltage',Calc.voltage,x=>[['Voltage drop',fmt(x.drop)+' V'],['Voltage drop %',fmt(x.pct)+'%'],['Ampacity comparison',x.ampacity===null?'Not provided':x.ampacity?'Within supplied ampacity':'Exceeds supplied ampacity']]]
  ]){
    const form=$('#'+id);form.addEventListener('submit',ev=>{ev.preventDefault();try{error(form);result(form,display(fn(data(form))));}catch(e){error(form,e);result(form,[]);}});
  }
  const shape=$('#shape');function shapeFields(){const s=shape.value;$('#heightField').hidden=s!=='RHS';$('#thicknessField').hidden=s==='ROUND';}shape.addEventListener('change',shapeFields);shapeFields();
  const body=$('#boqRows');let next=1;
  function addRow(initial={}){
    const tr=document.createElement('tr');
    for(const [key,label] of [['id','Item'],['description','Description'],['unit','Unit'],['quantity','Quantity'],['rate','Rate']]){
      const td=document.createElement('td'),inp=document.createElement('input');inp.setAttribute('aria-label',label);inp.dataset.key=key;inp.value=initial[key]??(key==='id'?String(next):'');if(['quantity','rate'].includes(key))inp.inputMode='decimal';td.append(inp);tr.append(td);
    }
    const amount=document.createElement('td');amount.className='amount';amount.textContent='—';tr.append(amount);
    const td=document.createElement('td'),remove=document.createElement('button');remove.type='button';remove.className='remove';remove.textContent='×';remove.setAttribute('aria-label','Remove BOQ row');remove.addEventListener('click',()=>{tr.remove();clearBoq();});td.append(remove);tr.append(td);body.append(tr);next++;clearBoq();
  }
  function rows(){return [...body.rows].map(tr=>Object.fromEntries([...tr.querySelectorAll('input')].map(i=>[i.dataset.key,i.value])));}
  function clearBoq(){error($('#boq'));for(const td of $$('.amount'))td.textContent='—';result($('#boq'),[]);}
  function calculate(){const x=Calc.boq(rows(),$('#tax').value);const c=$('#currency').value;for(let i=0;i<x.lines.length;i++)body.rows[i].querySelector('.amount').textContent=Calc.formatCents(x.lines[i].amount);result($('#boq'),[['Subtotal',c+' '+Calc.formatCents(x.subtotal)],['Tax',c+' '+Calc.formatCents(x.taxAmount)],['Total',c+' '+Calc.formatCents(x.total)]]);return x;}
  $('#addRow').addEventListener('click',()=>addRow());
  $('#sample').addEventListener('click',()=>{body.replaceChildren();next=1;addRow({id:'1',description:'Illustrative steel supply',unit:'ton',quantity:'2.5',rate:'7500'});addRow({id:'2',description:'Illustrative concrete',unit:'m³',quantity:'4',rate:'350'});});
  $('#boq').addEventListener('input',clearBoq);
  $('#boq').addEventListener('submit',ev=>{ev.preventDefault();try{error($('#boq'));calculate();}catch(e){clearBoq();error($('#boq'),e);}});
  $('#download').addEventListener('click',()=>{try{error($('#boq'));const x=calculate();const c=$('#currency').value;const out=[['item','description','unit','quantity','unit_rate','amount','currency'],...x.lines.map(r=>[r.id,r.description,r.unit,r.quantity,r.rate,Calc.formatCents(r.amount),c])].map(r=>r.map(Calc.csvCell).join(',')).join('\r\n');const blob=new Blob([out],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='construction-boq.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(e){clearBoq();error($('#boq'),e);}});
  for(const b of $$('[data-tab]'))b.addEventListener('click',()=>{for(const a of $$('[data-tab]'))a.setAttribute('aria-selected',a===b?'true':'false');for(const p of $$('main > section'))p.hidden=p.id!==b.dataset.tab;});
  addRow();
}
