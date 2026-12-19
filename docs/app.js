'use strict';
const el=id=>document.getElementById(id);
const form=el('checker'),board=el('board'),roll=el('roll'),submit=el('submit'),mobile=el('mobile'),name=el('name');
const endpoint=CONFIG.sheetEndpoint.trim();
const active=/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/.test(endpoint);
for(const [region,data] of Object.entries(RESULT_DATA.boards)){
 const opt=document.createElement('option');opt.value=region;opt.textContent='RRB '+region+(data?'':' — list unavailable');board.append(opt);
}
function resize(){try{parent.postMessage({type:'rrb-widget-height',height:document.documentElement.scrollHeight},'*')}catch(_){}}
window.addEventListener('load',resize);window.addEventListener('resize',resize);
if(typeof ResizeObserver!=='undefined')new ResizeObserver(resize).observe(document.querySelector('main'));
board.addEventListener('change',()=>{const data=RESULT_DATA.boards[board.value];el('region-note').textContent=!board.value?'':data?'Shortlist available for this region.':'Shortlist not yet available for this region.';});
for(const input of [roll,mobile])input.addEventListener('input',()=>{input.value=input.value.replace(/\D/g,'')});
async function digest(s){const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');}
function showResult(type,title,message,details){
 const node=el('result');node.hidden=false;node.className=type;node.replaceChildren();
 const h=document.createElement('strong'),p=document.createElement('p');h.textContent=title;p.textContent=message;node.append(h,p);
 if(details){const dl=document.createElement('dl');dl.className='detail';for(const [k,v] of Object.entries(details)){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;dl.append(dt,dd);}node.append(dl);}
 form.hidden=true;el('again').hidden=false;resize();
}
async function save(payload){
 const node=el('submission');node.hidden=false;
 if(!active){node.textContent='Google Sheets connection is not configured.';return;}
 node.textContent='Submitting result details…';
 try{
 // The existing endpoint uses form-encoded parameters. No roll number, URL, IP or email sent.
 await fetch(endpoint,{method:'POST',mode:'no-cors',body:new URLSearchParams(payload),signal:AbortSignal.timeout(12000)});
 node.textContent='Submission sent. Google Sheets receipt cannot be confirmed from this page.';
 }catch(e){node.textContent='Submission could not be confirmed. Your lookup result is still available.';}
 resize();
}
form.addEventListener('submit',async e=>{
 e.preventDefault();const region=board.value,number=roll.value.trim(),fullName=name.value.trim(),phone=mobile.value.trim(),data=RESULT_DATA.boards[region];
 if(!region||!/^\d{14}$/.test(number)||fullName.length<2||!/[\p{L}]/u.test(fullName)||!(/^[6-9]\d{9}$/.test(phone))){name.setCustomValidity(fullName.length<2||!/[\p{L}]/u.test(fullName)?'Enter your full name.':'');form.reportValidity();return;}
 submit.disabled=true;submit.textContent='Checking…';el('submission').hidden=true;
 try{
 if(!data){showResult('neutral','List not available','This region is not yet included. No result status can be determined. Verify on the official RRB website.');return;}
 if(!crypto.subtle)throw Error('Secure context needed');
 const found=data.hashes.includes(await digest(number)),status=found?'Shortlisted for CBAT':'Roll number not found';
 showResult(found?'good':'warn',found?'Provisionally shortlisted for CBAT':'Roll number not found',found?'Your roll number appears in the supplied shortlist. Verify the official notice.':'Your roll number does not appear in this shortlist. Recheck your roll number and region before confirming with RRB.',{'Name':fullName,'Roll number':number,'RRB':'RRB '+region,'Result status':status,'Total shortlisted':String(data.count)});
 await save({name:fullName,mobile:phone,region:'RRB '+region,result:status,timestamp:new Date().toISOString()});
 }catch(err){showResult('neutral','Unable to check','Please open this checker over HTTPS or localhost and try again.');}
 finally{submit.disabled=false;submit.textContent='Check result →';}
});
name.addEventListener('input',()=>name.setCustomValidity(''));
el('again').addEventListener('click',()=>{form.hidden=false;el('result').hidden=true;el('submission').hidden=true;el('again').hidden=true;roll.value='';roll.focus();resize();});
