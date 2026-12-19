import { randomUUID } from 'node:crypto';
import {retryDecision} from './domain.js';
export class Conflict extends Error {}
export class Repository {
 constructor(pool){this.pool=pool;}
 async transaction(fn){
  const conn=await this.pool.getConnection();
  try{await conn.beginTransaction();const result=await fn(conn);await conn.commit();return result;}
  catch(e){await conn.rollback();throw e;}finally{conn.release();}
 }
 async ingest(e,tier){
  return this.transaction(async c=>{
   // Insert or lock idempotency key before any other writes.
   const [insert]=await c.execute('INSERT IGNORE INTO events(id,hash,created_at) VALUES(?,?,UTC_TIMESTAMP(3))',[e.eventId,e.hash]);
   if(!insert.affectedRows){
    const [[old]]=await c.execute('SELECT hash FROM events WHERE id=? FOR UPDATE',[e.eventId]);
    if(old.hash!==e.hash)throw new Conflict('Conflicting event replay');
    return {status:'replay',eventId:e.eventId};
   }
   await c.execute('INSERT INTO leads VALUES(?,?,?,?,?,UTC_TIMESTAMP(3)) ON DUPLICATE KEY UPDATE name=?,category=?,route=?,tier=?,updated_at=UTC_TIMESTAMP(3)',[e.leadId,e.name,e.category,e.route,tier,e.name,e.category,e.route,tier]);
   await c.execute('UPDATE events SET lead_id=? WHERE id=?',[e.leadId,e.eventId]);
   for(const kind of ['ack','followup']){
    await c.execute('INSERT INTO jobs(id,event_id,lead_id,kind,scenario,due_at) VALUES(?,?,?,?,?,DATE_ADD(UTC_TIMESTAMP(3),INTERVAL ? SECOND))',[randomUUID(),e.eventId,e.leadId,kind,e.scenario,kind==='ack'?0:60]);
   }
   return {status:'accepted',eventId:e.eventId,route:e.route};
  });
 }
 async claim(){
  return this.transaction(async c=>{
   // Expired final attempts become terminal rather than stuck indefinitely.
   await c.execute("UPDATE jobs SET state='dead',lease_token=NULL,lease_until=NULL WHERE state='running' AND lease_until<=UTC_TIMESTAMP(3) AND attempts>=3");
   const [[j]]=await c.execute("SELECT * FROM jobs WHERE attempts<3 AND ((state='pending' AND due_at<=UTC_TIMESTAMP(3)) OR (state='running' AND lease_until<=UTC_TIMESTAMP(3))) ORDER BY due_at,id LIMIT 1 FOR UPDATE SKIP LOCKED");
   if(!j)return null;
   const token=randomUUID();
   await c.execute("UPDATE jobs SET state='running',attempts=attempts+1,lease_token=?,lease_until=DATE_ADD(UTC_TIMESTAMP(3),INTERVAL 30 SECOND) WHERE id=?",[token,j.id]);
   await c.execute("INSERT INTO attempts VALUES(?,?,'started',UTC_TIMESTAMP(3))",[j.id,j.attempts+1]);
   return {...j,attempts:j.attempts+1,lease_token:token};
  });
 }
 async finish(j,result){
  return this.transaction(async c=>{
   const decision=result.ok?{state:'sent',delay:0}:retryDecision(j.attempts,result.permanent);
   const [updated]=await c.execute("UPDATE jobs SET state=?,due_at=DATE_ADD(UTC_TIMESTAMP(3),INTERVAL ? MICROSECOND),lease_token=NULL,lease_until=NULL,message_id=? WHERE id=? AND state='running' AND lease_token=?",[decision.state,decision.delay*1000,result.id??null,j.id,j.lease_token]);
   if(!updated.affectedRows)return false;
   await c.execute('UPDATE attempts SET result=? WHERE job_id=? AND attempt=?',[result.ok?'sent':decision.state==='dead'?'dead':'retry',j.id,j.attempts]);
   return true;
  });
 }
 async receipt(id){
  const messageId='mock_'+id;
  await this.pool.execute('INSERT IGNORE INTO receipts VALUES(?,?,UTC_TIMESTAMP(3))',[id,messageId]);
  return messageId;
 }
 async dashboard(){
  const [leads]=await this.pool.execute('SELECT id,name,category,route,tier,updated_at FROM leads ORDER BY updated_at DESC,id LIMIT 50');
  const [jobs]=await this.pool.execute('SELECT id,lead_id,kind,state,attempts,due_at FROM jobs ORDER BY due_at DESC,id LIMIT 100');
  const [attempts]=await this.pool.execute('SELECT job_id,attempt,result,created_at FROM attempts ORDER BY created_at DESC LIMIT 100');
  const [counts]=await this.pool.execute('SELECT state,COUNT(*) total FROM jobs GROUP BY state');
  return {mode:'MOCK',leads,jobs,attempts,counts};
 }
}
