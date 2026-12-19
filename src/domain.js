import { createHash } from 'node:crypto';
import { z } from 'zod';
const id=z.string().regex(/^[a-zA-Z0-9_-]{1,64}$/);
const clean=(max)=>z.string().trim().min(1).max(max).transform(s=>s.replace(/\s+/g,' '));
const event=z.object({eventId:id,leadId:id,name:clean(100),subject:clean(250),channel:z.literal('whatsapp'),scenario:z.enum(['normal','transient','permanent']).default('normal')}).strict();
export function normalize(input){
 const payload=event.parse(input);
 const subject=payload.subject.toLowerCase();
 const category=/support|help|suporte|problema/.test(subject)?'support':/sales|quote|pricing|venda|orçamento/.test(subject)?'sales':'other';
 const route={sales:'sales-team',support:'support-team',other:'triage-team'}[category];
 return {...payload,category,route,hash:createHash('sha256').update(JSON.stringify(payload)).digest('hex')};
}
export function retryDecision(attempt,permanent=false){
 return permanent||attempt>=3?{state:'dead',delay:0}:{state:'pending',delay:2**attempt*1000};
}
export function messageFor(job){
 return {messaging_product:'whatsapp',to:'DEMO-'+job.lead_id,type:'text',text:{body:job.kind==='followup'?'Demo follow-up':'Demo acknowledgement'}};
}
