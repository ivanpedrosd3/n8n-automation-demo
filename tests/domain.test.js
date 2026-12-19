import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalize,retryDecision,messageFor} from '../src/domain.js';
const event={eventId:'one',leadId:'sample-1',name:'  Demo   Studio ',subject:'Sales quote',channel:'whatsapp'};
test('normalizes names and routes leads with stable hash',()=>{
 const a=normalize(event),b=normalize({...event,name:'Demo Studio'});
 assert.equal(a.name,'Demo Studio');assert.equal(a.route,'sales-team');assert.equal(a.hash,b.hash);
 assert.equal(normalize({...event,subject:'Need support'}).route,'support-team');
 assert.equal(normalize({...event,subject:'hello'}).route,'triage-team');
});
test('rejects malformed and unexpected fields',()=>{
 for(const body of [{...event,leadId:'../etc'},{...event,channel:'sms'},{...event,extra:'private'}, {...event,name:' '}])assert.throws(()=>normalize(body));
});
test('retry is bounded with backoff and permanent failure',()=>{
 assert.deepEqual(retryDecision(1),{state:'pending',delay:2000});assert.deepEqual(retryDecision(2),{state:'pending',delay:4000});assert.equal(retryDecision(3).state,'dead');assert.equal(retryDecision(1,true).state,'dead');
});
test('provider payload is explicitly synthetic',()=>{assert.equal(messageFor({lead_id:'example',kind:'ack'}).to,'DEMO-example');assert.equal(messageFor({lead_id:'example',kind:'followup'}).text.body,'Demo follow-up');});
