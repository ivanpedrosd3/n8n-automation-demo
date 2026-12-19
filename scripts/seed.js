import {connect} from '../src/db.js';
import {Repository} from '../src/repository.js';
import {normalize} from '../src/domain.js';
const pool=connect();
try{
 const repo=new Repository(pool);
 for(const [n,name,subject] of [['1','Demo Studio','Sales quote'],['2','Sample Workshop','Support request']]){
  await repo.ingest(normalize({eventId:'seed-'+n,leadId:'sample-'+n,name,subject,channel:'whatsapp'}),'standard');
 }
 console.log('Synthetic seed ready');
}finally{await pool.end();}
