import { readdirSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
for(const dir of ['src','scripts','tests','public'])for(const file of readdirSync(dir).filter(f=>f.endsWith('.js'))){
 const r=spawnSync(process.execPath,['--check',dir+'/'+file],{stdio:'inherit'});if(r.status!==0)process.exit(1);
}
for(const file of readdirSync('workflows'))JSON.parse(readFileSync('workflows/'+file));
console.log('Syntax and workflow JSON checks passed');
