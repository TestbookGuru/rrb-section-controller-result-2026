import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';import {webcrypto,createHash} from 'node:crypto';
const root=new URL('../docs/',import.meta.url);
const get=f=>fs.readFileSync(new URL(f,root),'utf8');
class Element{constructor(){this.value='';this.hidden=false;this.children=[];this.handlers={};this.textContent='';}addEventListener(k,v){this.handlers[k]=v;}append(...v){this.children.push(...v)}replaceChildren(){this.children=[]}setCustomValidity(){}reportValidity(){}focus(){}}
const elements={};const el=id=>elements[id]??=new Element();const calls=[];
const context=vm.createContext({document:{getElementById:el,createElement:()=>new Element(),documentElement:{scrollHeight:500}},window:{addEventListener(){}},parent:{postMessage(){}},crypto:webcrypto,TextEncoder,Uint8Array,URLSearchParams,AbortSignal,fetch:async(url,opts)=>{calls.push({url,body:Object.fromEntries(opts.body),mode:opts.mode});return{};}});
vm.runInContext(get('config.js')+get('data.js')+get('app.js'),context);
const db=JSON.parse(get('data.js').split(' = ')[1].trim().slice(0,-1));
assert.equal(Object.values(db.boards).filter(Boolean).length,19);
assert.equal(Object.values(db.boards).filter(Boolean).reduce((sum,b)=>sum+b.count,0),931);
assert.equal(el('board').children.length,21);
async function lookup(region,roll){el('board').value=region;el('roll').value=roll;el('name').value='Demo Test';el('mobile').value='9876543210';await el('checker').handlers.submit({preventDefault(){}});}
await lookup('Ahmedabad','11326111176096');assert.equal(el('result').className,'good');assert.equal(el('submission').hidden,true);assert.equal(el('result').children.length,2);
assert.equal(calls.length,1);assert.equal(calls[0].url,'https://script.google.com/macros/s/AKfycby1AjKfdBz7fmT7BFjBqNSsU5G7GB8PjG_9xIrfCoYzZN1PtPvoPTHQzGC1SHjzGORF/exec');assert.deepEqual(Object.keys(calls[0].body).sort(),['mobile','name','region','result','roll','timestamp']);
assert.equal(calls[0].body.roll,'11326111176096');
await lookup('Mumbai','24326112027197');assert.equal(el('result').className,'good');assert.equal(calls.length,2);
await lookup('Ahmedabad','11326111176097');assert.equal(el('result').className,'warn');assert.equal(calls[2].body.result,'Roll number not found');
await lookup('Bhopal','11326111176096');assert.equal(el('result').className,'neutral');assert.equal(calls.length,3);
assert.equal(get('data.js'),fs.readFileSync(new URL('../apps-script/Data.gs',import.meta.url),'utf8'));
console.log('PASS: 19 regions, 931 rolls; verified Ahmedabad & Mumbai match, absent roll, unavailable region, six POST fields, synchronized backend data. POST mocked; no real submission.');
