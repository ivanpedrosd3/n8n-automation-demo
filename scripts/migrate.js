import {readFile} from 'node:fs/promises';
import {connect} from '../src/db.js';
const pool=connect();
try{
 const sql=await readFile(new URL('../migrations/001_schema.sql',import.meta.url),'utf8');
 for(const statement of sql.split(';').map(s=>s.trim()).filter(Boolean))await pool.query(statement);
 console.log('Migration 001 applied');
}finally{await pool.end();}
