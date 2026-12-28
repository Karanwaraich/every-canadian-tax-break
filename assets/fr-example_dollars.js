/* In-place examples. Each edit stays in its card and in this page only. */
(() => {
'use strict';
const whole = new Intl.NumberFormat('fr-CA',{style:'currency',currency:'CAD',maximumFractionDigits:0});
const cents = new Intl.NumberFormat('fr-CA',{style:'currency',currency:'CAD',minimumFractionDigits:2,maximumFractionDigits:2});
const money={format:n=>Math.round((n+Number.EPSILON)*100)%100===0?whole.format(n):cents.format(n)};
const decimal = new Intl.NumberFormat('fr-CA',{maximumFractionDigits:2});
const digitAmount = /^(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,3}(?:[\u0020\u00a0\u202f]\d{3})+)(?:\.\d{1,2})?$/;
function parseAmount(raw,max){
 const s=String(raw??'').trim().replace(/^\$\s*/,'');
 if(!digitAmount.test(s)) return null;
 const n=Number(s.replace(/[,\s\u202f]/g,''));
 return Number.isFinite(n)&&n>=0&&n<=max?n:null;
}
function estimate(kind,v){
 switch(kind){
 case 'child':return v.age==='under6'?{amount:8157,monthly:679.75}:v.age==='6to17'?{amount:6883,monthly:573.58}:null;
 case 'rrsp':return {amount:v.deposit*v.rate/100};
 case 'education':return {amount:Math.min(v.deposit,2500)*.2};
 case 'home':return {amount:v.price<=1000000?v.price*.05:Math.max(0,(1500000-v.price)*.1)};
 case 'disability':return {amount:3*Math.min(v.deposit,500)+2*Math.min(Math.max(v.deposit-500,0),1000)};
 case 'move':return {amount:v.cost*v.rate/100};
 default:return null;
 }
}
function mount(card){
 const fields=Array.from(card.querySelectorAll('.story-input')),out=card.querySelector('.story-money'),error=card.querySelector('.story-error'),monthly=card.querySelector('[data-story-month]');
 function update(){
  const v={};let message='';
  for(const field of fields){
   const key=field.dataset.key;
   if(key==='age'){v.age=field.value;continue;}
   const max=key==='rate'?100:Number(field.dataset.max);
   const n=key==='rate'?(field.value.trim()!==''&&field.validity.valid?Number(field.value):null):parseAmount(field.value,max);
   const valid=n!==null&&Number.isFinite(n)&&n>=0&&n<=max;
   if(valid){field.removeAttribute('aria-invalid');v[key]=n;}
   else{field.setAttribute('aria-invalid','true');message=key==='rate'?"Entrez un taux d’imposition entre 0 % et 100 %.":"Entrez un montant en dollars entre 0 $ et "+money.format(max)+", avec au plus deux décimales.";}
  }
  const answer=message?null:estimate(card.dataset.storyKind,v);
  error.textContent=message;error.hidden=!message;
  const text=answer?money.format(answer.amount):'—';if(out.textContent!==text) out.textContent=text;
  if(monthly&&answer)monthly.textContent=money.format(answer.monthly);
 }
 for(const f of fields){
  f.addEventListener('input',update);f.addEventListener('change',update);
  if(f.dataset.max) f.addEventListener('blur',()=>{const v=parseAmount(f.value,Number(f.dataset.max));if(v!==null)f.value=decimal.format(v);update();});
 }
 update();for(const fallback of card.querySelectorAll('.story-fallback'))fallback.hidden=true;
 for(const control of card.querySelectorAll('.story-control'))control.hidden=false;
}
if(typeof document!=='undefined'){
 const cards=Array.from(document.querySelectorAll('.dollar-story[data-story-kind]'));for(const card of cards)mount(card);
}
if(typeof module!=='undefined'&&module.exports)module.exports={parseAmount,estimate,mount};
})();
