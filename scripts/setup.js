import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {randomBytes} from 'node:crypto';
const random=()=>randomBytes(32).toString('hex');
let env;
try{env=await readFile('.env','utf8');}catch(err){
 if(err.code!=='ENOENT')throw err;
 env=`DB_HOST=127.0.0.1\nDB_NAME=automation_demo\nDB_USER=demo\nDB_PASSWORD=${random()}\nMYSQL_ROOT_PASSWORD=${random()}\nAPI_KEY=${random()}\nN8N_ENCRYPTION_KEY=${random()}\nHOST_PORT=3005\nN8N_PORT=5678\n`;
 await writeFile('.env',env,{flag:'wx',mode:0o600});
}
const key=env.match(/^API_KEY=([a-f0-9]{64})$/m)?.[1];if(!key)throw new Error('Existing .env missing generated API_KEY; do not overwrite existing secrets.');
await mkdir('.local',{recursive:true,mode:0o700});
await writeFile('.local/credentials.json',JSON.stringify([{id:'LeadDemoAuth0001',name:'Lead Demo API key',type:'httpHeaderAuth',data:{name:'x-demo-key',value:key}}]),{mode:0o600});
console.log('Local demo configuration ready (secrets not printed).');
