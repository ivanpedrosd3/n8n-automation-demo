import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {setTimeout as sleep} from 'node:timers/promises';
const base='http://127.0.0.1:'+(process.env.HOST_PORT||3005);
const read=async()=>{const r=await fetch(base+'/api/dashboard',{signal:AbortSignal.timeout(5000)});assert.ok(r.ok);return r.json();};
const before=await read();assert.ok(before.leads.length>0&&before.jobs.length>0);
const result=spawnSync('docker',['compose','restart','api','mock','db'],{stdio:'inherit'});assert.equal(result.status,0);
let after;
for(let i=0;i<60;i++){try{after=await read();break;}catch{await sleep(1000);}}
assert.ok(after,'database projection should recover after restart');
for(const lead of before.leads)assert.ok(after.leads.some(l=>l.id===lead.id));
for(const job of before.jobs)assert.ok(after.jobs.some(j=>j.id===job.id));
console.log('Lead and job persistence verified after service/database restart');
