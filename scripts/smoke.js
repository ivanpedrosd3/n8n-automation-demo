import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {setTimeout as sleep} from 'node:timers/promises';
const base='http://127.0.0.1:'+(process.env.HOST_PORT||3005),n8n='http://127.0.0.1:'+(process.env.N8N_PORT||5678);
const key=process.env.API_KEY;if(!key)throw new Error('Missing API key');
const headers={'content-type':'application/json','x-demo-key':key};
const id=randomUUID();
const body={eventId:id,leadId:id,name:'Workflow integration fixture',subject:'Sales quote',channel:'whatsapp',scenario:'transient'};
async function post(url,data,auth=headers){return fetch(url,{method:'POST',headers:auth,body:JSON.stringify(data),signal:AbortSignal.timeout(30000)});}
async function waitFor(fn,ms=90000){const until=Date.now()+ms;while(Date.now()<until){try{const r=await fn();if(r)return r;}catch{}await sleep(1000);}throw new Error('Timed out waiting for workflow');}
await waitFor(async()=> (await fetch(n8n+'/healthz')).ok);
const webhook=n8n+'/webhook/lead-intake';
await waitFor(async()=>{const r=await post(webhook,body);return r.ok;});
const replay=await post(webhook,body);assert.ok(replay.ok);
const denied=await post(webhook,body,{'content-type':'application/json'});assert.ok(!denied.ok);
const conflict=await post(base+'/api/events',{...body,name:'Conflicting fixture'});assert.equal(conflict.status,409);
const permanentId=randomUUID();
assert.ok((await post(webhook,{...body,eventId:permanentId,leadId:permanentId,name:'Permanent failure fixture',scenario:'permanent'})).ok);
const data=await waitFor(async()=>{
 const r=await fetch(base+'/api/dashboard'),data=await r.json();
 const ack=data.jobs.find(j=>j.lead_id===id&&j.kind==='ack'),follow=data.jobs.find(j=>j.lead_id===id&&j.kind==='followup');
 if(ack?.state==='sent'&&follow?.state==='sent'){assert.equal(ack.attempts,2);assert.equal(follow.attempts,2);return data;}
},120000);
assert.equal(data.leads.find(l=>l.id===id).route,'sales-team');
assert.equal(data.jobs.filter(j=>j.lead_id===id).length,2);
const rejected=data.jobs.find(j=>j.lead_id===permanentId&&j.kind==='ack');
assert.equal(rejected?.state,'dead');assert.equal(rejected?.attempts,1);
console.log('Real n8n webhook, deduplication, auth, scheduled follow-up and transient retry passed');
