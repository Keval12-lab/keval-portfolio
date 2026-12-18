import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync, statSync, readdirSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Script} from 'node:vm';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFileSync(resolve(root,path),'utf8');
const pages = ['index.html', 'development.html'];
const origin = 'https://kevalrathod.vercel.app';
const pageIds = path => [...read(path).matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);

for (const path of pages) {
 test(path + ': unique IDs, canonical, viewport, and internal links', () => {
  const html=read(path), ids=pageIds(path);
  assert.equal(ids.length, new Set(ids).size);
  assert.match(html, /<meta name="viewport" content="width=device-width,initial-scale=1">/);
  assert.ok(html.includes('rel="canonical" href="'+origin+(path==='index.html'?'/':'/'+path)+'"'));
  for (const [,url] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
   if (/^(https?:|mailto:|tel:|data:)/.test(url)) continue;
   const [raw,fragment]=url.split('#');
   const target=raw ? raw==='/'?'index.html':raw.replace(/^\//,'') : path;
   assert.ok(existsSync(resolve(root,target)), path+': missing '+url);
   if(fragment && target.endsWith('.html')) assert.ok(pageIds(target).includes(fragment),path+': missing anchor '+url);
  }
 });
}
test('all application scripts compile',()=>{
 for(const path of readdirSync(root).filter(f=>f.endsWith('.js'))) new Script(read(path),{filename:path});
});
test('CSS assets are present',()=>{
 for(const [,url] of read('portfolio.css').matchAll(/url\(["']?([^)'"]+)["']?\)/g)){
  if(/^(data:|https?:|#)/.test(url))continue;
  assert.ok(existsSync(resolve(root,url)), 'Missing CSS asset '+url);
 }
});
test('resume asset is a PDF; employer logo delivery stays lean',()=>{
 const pdf=readFileSync(resolve(root,'Keval-Rathod-Resume.pdf'));
 assert.equal(pdf.subarray(0,5).toString(),'%PDF-');
 for(const logo of ['bluedart-dhl','pyramid-infotech']){
  const delivery=statSync(resolve(root,'logos',logo+'.webp')).size;
  assert.ok(delivery<100_000);
 }
});
test('all four unique Credly verification URLs are present',()=>{
 const urls=[...read('index.html').matchAll(/href="(https:\/\/www\.credly\.com\/badges\/[^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(urls).size,4);
});
