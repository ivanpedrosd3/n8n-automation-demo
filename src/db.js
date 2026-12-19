import mysql from 'mysql2/promise';
export function connect(){
 if(!process.env.DB_PASSWORD) throw new Error('Run npm run setup first');
 return mysql.createPool({host:process.env.DB_HOST||'127.0.0.1',user:process.env.DB_USER||'demo',password:process.env.DB_PASSWORD,database:process.env.DB_NAME||'automation_demo',connectionLimit:6,timezone:'Z'});
}
