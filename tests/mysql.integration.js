import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {connect} from '../src/db.js';
import {Repository,Conflict} from '../src/repository.js';
import {normalize} from '../src/domain.js';
test('MySQL atomic ingest, conflicting replay, lease fencing and terminal retry',async()=>{
 const pool=connect(),repo=new Repository(pool);let prior=[];
 try{
 const id=randomUUID(), event=normalize({eventId:id,leadId:id,name:'Integration fixture',subject:'Support request',channel:'whatsapp'});
 const results=await Promise.all([repo.ingest(event,'standard'),repo.ingest(event,'standard')]);
 assert.deepEqual(results.map(r=>r.status).sort(),['accepted','replay']);
 await assert.rejects(repo.ingest({...event,hash:'0'.repeat(64)},'standard'),Conflict);
 const [[count]]=await pool.execute('SELECT COUNT(*) total FROM jobs WHERE event_id=?',[id]);assert.equal(Number(count.total),2);
 // Isolate this queue test from the scheduled workflow; invoke before n8n is started.
 [prior]=await pool.execute("SELECT id,due_at FROM jobs WHERE state='pending' AND NOT(event_id=? AND kind='ack')",[id]);
 await pool.execute("UPDATE jobs SET due_at=DATE_ADD(UTC_TIMESTAMP(3),INTERVAL 1 DAY) WHERE state='pending' AND NOT(event_id=? AND kind='ack')",[id]);
 const claim=await repo.claim();assert.equal(claim.event_id,id);
 await pool.execute('UPDATE jobs SET lease_until=DATE_SUB(UTC_TIMESTAMP(3),INTERVAL 1 SECOND) WHERE id=?',[claim.id]);
 const retry=await repo.claim();assert.equal(retry.id,claim.id);assert.equal(retry.attempts,2);
 assert.equal(await repo.finish(claim,{ok:true,id:'stale'}),false);
 assert.equal(await repo.finish(retry,{ok:false}),true);
 await pool.execute('UPDATE jobs SET due_at=UTC_TIMESTAMP(3) WHERE id=?',[claim.id]);
 const last=await repo.claim();assert.equal(last.attempts,3);await repo.finish(last,{ok:false});
 const [[state]]=await pool.execute('SELECT state FROM jobs WHERE id=?',[claim.id]);assert.equal(state.state,'dead');
 const receipt=await repo.receipt(claim.id);assert.equal(await repo.receipt(claim.id),receipt);
 }finally{for(const j of prior)await pool.execute("UPDATE jobs SET due_at=? WHERE id=? AND state='pending'",[j.due_at,j.id]);await pool.end();}
});
