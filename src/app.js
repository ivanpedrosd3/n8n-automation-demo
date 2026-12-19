import express from 'express';
import {timingSafeEqual} from 'node:crypto';
import {normalize,messageFor} from './domain.js';
import {Conflict} from './repository.js';
import {ZodError} from 'zod';
const log=(event,fields={})=>console.log(JSON.stringify({event,...fields}));
function secure(key){
 if(typeof key!=='string'||key.length<32)throw new Error('Missing strong API_KEY');
 return (req,res,next)=>{
  const supplied=Buffer.from(req.get('x-demo-key')||'');const expected=Buffer.from(key);
  if(supplied.length!==expected.length||!timingSafeEqual(supplied,expected))return res.status(401).json({error:'unauthorized'});
  next();
 };
}
function base(){
 const app=express();
 app.disable('x-powered-by');
 app.use(express.json({limit:'16kb'}));
 app.use((_req,res,next)=>{res.set('Cache-Control','no-store');res.set('X-Content-Type-Options','nosniff');next();});
 app.get('/health',(_req,res)=>res.json({ok:true,mode:'MOCK'}));
 return app;
}
function errors(app){
 app.use((err,_req,res,_next)=>{
  if(err instanceof ZodError||err instanceof SyntaxError)return res.status(400).json({error:'invalid input'});
  if(err instanceof Conflict)return res.status(409).json({error:'conflicting replay'});
  if(err.type==='entity.too.large')return res.status(413).json({error:'payload too large'});
  log('request_failed',{type:err.name});res.status(503).json({error:'temporarily unavailable'});
 });
}
export function makeMock(repo,key){
 const app=base();
 app.use(secure(key));
 app.get('/enrichment/:id',(req,res)=>res.json({tier:req.params.id.endsWith('1')?'priority':'standard',mode:'MOCK'}));
 app.post('/v1/messages',async(req,res)=>{
  const id=req.get('idempotency-key'),attempt=Number(req.get('x-attempt')),scenario=req.get('x-scenario');
  if(!/^[0-9a-f-]{36}$/.test(id||'')||!Number.isInteger(attempt)||attempt<1||attempt>3||!['normal','transient','permanent'].includes(scenario)||req.body?.messaging_product!=='whatsapp'||!/^DEMO-[\w-]{1,64}$/.test(req.body?.to||''))return res.status(400).json({error:'invalid fictional message'});
  // Return previous accepted receipt first to handle a lost response.
  const [existing]=await repo.pool.execute('SELECT message_id FROM receipts WHERE job_id=?',[id]);
  if(existing.length)return res.json({messages:[{id:existing[0].message_id}],mode:'MOCK'});
  if(scenario==='permanent')return res.status(422).json({error:'simulated rejection'});
  if(scenario==='transient'&&attempt===1)return res.status(503).json({error:'simulated transient failure'});
  res.json({messages:[{id:await repo.receipt(id)}],mode:'MOCK'});
 });
 errors(app);return app;
}
export function makeApp({repo,key,mockUrl='http://mock:3000',request=fetch}){
 const app=base();const auth=secure(key),headers={'x-demo-key':key,'content-type':'application/json'};
 app.post('/api/events',auth,async(req,res)=>{
  const e=normalize(req.body);
  const response=await request(mockUrl+'/enrichment/'+encodeURIComponent(e.leadId),{headers,signal:AbortSignal.timeout(3000)});
  if(!response.ok)throw new Error('Enrichment unavailable');
  const {tier}=await response.json();if(!['priority','standard'].includes(tier))throw new Error('Invalid enrichment response');
  const result=await repo.ingest(e,tier);
  log('event_received',{status:result.status});res.status(result.status==='replay'?200:202).json(result);
 });
 app.post('/api/dispatch',auth,async(_req,res)=>{
  let processed=0;
  while(processed<10){
   const job=await repo.claim();if(!job)break;
   let result={ok:false};
   try{
    const response=await request(mockUrl+'/v1/messages',{method:'POST',headers:{...headers,'idempotency-key':job.id,'x-attempt':String(job.attempts),'x-scenario':job.scenario},body:JSON.stringify(messageFor(job)),signal:AbortSignal.timeout(4000)});
    if(response.ok){const body=await response.json();if(typeof body.messages?.[0]?.id==='string')result={ok:true,id:body.messages[0].id};}
    else result={ok:false,permanent:response.status>=400&&response.status<500&&response.status!==429};
   }catch{log('mock_transport_failure',{jobId:job.id});}
   const committed=await repo.finish(job,result);
   log('job_processed',{jobId:job.id,attempt:job.attempts,accepted:result.ok,committed});processed++;
  }
  res.json({processed});
 });
 app.get('/api/dashboard',async(_req,res)=>res.json(await repo.dashboard()));
 app.use(express.static('public',{index:'index.html'}));errors(app);return app;
}
