import {connect} from './db.js';
import {Repository} from './repository.js';
import {makeApp,makeMock} from './app.js';
const pool=connect(),repo=new Repository(pool),key=process.env.API_KEY;
const app=process.env.SERVICE==='mock'?makeMock(repo,key):makeApp({repo,key});
const server=app.listen(Number(process.env.PORT||3000),process.env.HOST||'127.0.0.1',()=>console.log(JSON.stringify({event:'listening',service:process.env.SERVICE||'api',mode:'MOCK'})));
for(const signal of ['SIGTERM','SIGINT'])process.on(signal,()=>server.close(async()=>{await pool.end();process.exit(0);}));
