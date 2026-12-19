import {test} from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import {makeApp} from '../src/app.js';
import {Conflict} from '../src/repository.js';
const key='synthetic-test-key-not-for-production';
const event={eventId:'one',leadId:'sample-1',name:'Demo Studio',subject:'Sales quote',channel:'whatsapp'};
test('ingest requires auth, rejects bad data and handles replay/conflict',async()=>{
 const events=new Map();
 const app=makeApp({key,repo:{async ingest(e){const old=events.get(e.eventId);if(old&&old!==e.hash)throw new Conflict();events.set(e.eventId,e.hash);return {status:old?'replay':'accepted'};}},request:async()=>Response.json({tier:'priority'})});
 await request(app).post('/api/events').send(event).expect(401);
 await request(app).post('/api/events').set('x-demo-key',key).send({}).expect(400);
 await request(app).post('/api/events').set('x-demo-key',key).send(event).expect(202);
 await request(app).post('/api/events').set('x-demo-key',key).send(event).expect(200);
 await request(app).post('/api/events').set('x-demo-key',key).send({...event,name:'Other'}).expect(409);
});
test('dispatch differentiates retryable, permanent and successful outcomes',async()=>{
 const jobs=[1,2,3].map(n=>({id:String(n),lead_id:'sample',attempts:1,scenario:'normal',kind:'ack'})),results=[];
 const app=makeApp({key,repo:{claim:async()=>jobs.shift(),finish:async(j,r)=>{results.push(r);return true;}},request:async(_url,opts)=>opts.headers['idempotency-key']==='1'?Response.json({messages:[{id:'mock'}]}):new Response('',{status:opts.headers['idempotency-key']==='2'?503:422})});
 await request(app).post('/api/dispatch').expect(401);
 await request(app).post('/api/dispatch').set('x-demo-key',key).expect(200,{processed:3});
 assert.deepEqual(results,[{ok:true,id:'mock'},{ok:false,permanent:false},{ok:false,permanent:true}]);
});
test('dashboard returns persisted projection, health and local page available',async()=>{
 const app=makeApp({key,repo:{dashboard:async()=>({mode:'MOCK',leads:[],jobs:[],counts:[],attempts:[]})}});
 await request(app).get('/health').expect(200,{ok:true,mode:'MOCK'});await request(app).get('/api/dashboard').expect(200);await request(app).get('/').expect(200);
});
