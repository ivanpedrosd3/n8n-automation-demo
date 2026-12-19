const byId=id=>document.getElementById(id);
function element(tag,text){const el=document.createElement(tag);el.textContent=String(text);return el;}
function table(id,rows,keys){
 const root=byId(id);root.replaceChildren();
 if(!rows.length){const tr=element('tr',''),td=element('td','No records');td.colSpan=keys.length;tr.append(td);root.append(tr);return;}
 for(const r of rows){const tr=element('tr','');for(const k of keys)tr.append(element('td',r[k]??'—'));root.append(tr);}
}
async function refresh(){
 byId('refresh').disabled=true;
 try{
 const response=await fetch('/api/dashboard');if(!response.ok)throw new Error('unavailable');
 const data=await response.json(),metrics=byId('metrics');metrics.replaceChildren();
 for(const state of ['pending','running','sent','dead']){
  const card=element('div','');card.className='metric';card.append(element('span',state),element('strong',data.counts.find(c=>c.state===state)?.total??0));metrics.append(card);
 }
 table('leads',data.leads,['name','route','tier']);
 const names=new Map(data.leads.map(l=>[l.id,l.name]));
 const jobs=data.jobs.map(j=>({...j,lead:names.get(j.lead_id)??j.lead_id.slice(0,8)}));
 table('jobs',jobs,['lead','kind','state','attempts']);table('attempts',data.attempts,['job_id','attempt','result','created_at']);
 byId('status').textContent='Live database snapshot · '+data.leads.length+' recent leads';
 }catch{byId('status').textContent='Could not load records. Try refreshing.';}
 finally{byId('refresh').disabled=false;}
}
byId('refresh').addEventListener('click',refresh);refresh();
