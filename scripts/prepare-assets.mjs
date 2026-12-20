import {readdirSync,readFileSync,writeFileSync,mkdirSync,cpSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
mkdirSync('public',{recursive:true});
for(const f of ['logos','badges','Keval-Rathod-Resume.pdf','kr-infinity-join.svg','robots.txt','sitemap.xml'])if(existsSync(f))cpSync(f,join('public',f),{recursive:true});
if(!existsSync('public/motion/rack-hero.webp')){
 const files=readdirSync('assets-pack').filter(f=>f.startsWith('motion-')).sort();
 if(!files.length)throw Error('Missing original motion assets');
 const target=join(tmpdir(),'keval-motion-'+process.pid+'.tgz');writeFileSync(target,Buffer.from(files.map(f=>readFileSync(join('assets-pack',f),'utf8')).join(''),'base64'));
 try{execFileSync('tar',['-xzf',target,'-C','.'],{stdio:'inherit'})}finally{const {unlinkSync}=await import('node:fs');unlinkSync(target)}
}

// Rebuild size-optimized derivatives preserved in the source transport.
const optimized=readdirSync('assets-pack').filter(f=>f.startsWith('audit-')).sort();
if(!optimized.length)throw Error('Missing optimized assets');
const auditTar=join(tmpdir(),'keval-audit-'+process.pid+'.tgz');writeFileSync(auditTar,Buffer.from(optimized.map(f=>readFileSync(join('assets-pack',f),'utf8')).join(''),'base64'));
try{execFileSync('tar',['-xzf',auditTar,'-C','.'],{stdio:'inherit'})}finally{const {unlinkSync}=await import('node:fs');unlinkSync(auditTar)}
