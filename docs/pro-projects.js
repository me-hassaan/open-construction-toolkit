/* MIT — local project snapshots; no cloud account or server. */
'use strict';
const ProProjects=(()=>{
 const KEY='open-construction-pro.projects.v1', MAX=10000;
 const str=(v,k,max=500)=>{if(typeof v!=='string'||v.length>max)throw Error('Invalid '+k);return v;};
 const num=(v,k,blank=false)=>{v=str(v,k,60);if(blank&&v.trim()==='')return '';if(!/^\d+(?:\.\d+)?$/.test(v.trim())||!Number.isFinite(Number(v)))throw Error('Invalid '+k);return v;};
 function validate(p){
  if(!p||typeof p!=='object'||p.version!==1)throw Error('Unsupported project snapshot');
  const name=str(p.name,'project name',120).trim();if(!name)throw Error('Enter a project name');
  const l=p.location;if(!l||!l.country?.trim()||!l.city?.trim()||!/^[A-Z]{3}$/.test(l.currency))throw Error('Enter country, city and ISO currency');
  const loc={country:str(l.country,'country',120),city:str(l.city,'city',120),currency:l.currency,tax:num(l.tax,'tax')};
  if(!Array.isArray(p.rows)||p.rows.length>MAX)throw Error('Invalid project rows');
  const rows=p.rows.map((r,i)=>{if(!r||typeof r!=='object')throw Error('Invalid row '+(i+1));const out={};for(const k of ['item','description','unit','quantity','rate','source','taxBasis'])out[k]=str(r[k]??'',k,k==='description'?2000:500);return out;});
  const result={version:1,name,updated:str(p.updated??'','date',40),location:loc,rows};
  if(p.sheets!==undefined){
   if(!Array.isArray(p.sheets)||p.sheets.length>50)throw Error('Invalid additional sheets');
   let count=rows.length;const names=new Set(['BOQ']);
   result.sheets=p.sheets.map(s=>{const title=str(s.name,'sheet name',80).trim();if(!title||names.has(title))throw Error('Invalid or duplicate sheet name');names.add(title);const valid=validate({version:1,name,location:loc,rows:s.rows});count+=valid.rows.length;return {name:title,rows:valid.rows};});
   if(count>MAX)throw Error('Project row limit exceeded');
  }return result;
 }
 function read(storage){let raw=storage.getItem(KEY);if(!raw)return [];const a=JSON.parse(raw);if(!Array.isArray(a)||a.length>100)throw Error('Invalid local project list');return a.map(validate);}
 function save(storage,p){p=validate(p);const a=read(storage),i=a.findIndex(x=>x.name===p.name);if(i<0){if(a.length>=100)throw Error('Project limit reached; export backups');a.push(p);}else a[i]=p;storage.setItem(KEY,JSON.stringify(a));return p;}
 return {KEY,validate,read,save};
})();
if(typeof module!=='undefined')module.exports=ProProjects;
