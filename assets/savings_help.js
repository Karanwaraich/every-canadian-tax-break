/* A deposit uses room when made. Choosing a later deduction does not restore it. */
(function(){
 'use strict';
 const MAX=10000000000;
 function cents(raw,fr=false){
  if(typeof raw!=='string'||raw.length>25)return null;
  let s=raw.trim().replace(/^(?:CAD\s*\$?|CA\$|\$)\s*|\s*(?:\$\s*(?:CAD?)?|CAD)$/ig,'').replace(/[\u00a0\u202f]/g,' ');
  if(/^\d{1,3}(?: \d{3})+(?:[,.]\d{1,2})?$/.test(s))s=s.replace(/ /g,'').replace(',','.');
  else if(/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(s))s=s.replace(/,/g,'');
  else if(fr&&/^\d*,\d{1,2}$/.test(s))s=s.replace(',','.');
  if(!/^(?:\d+|\d*\.\d{1,2})$/.test(s))return null;
  const n=Math.round(Number(s)*100);
  return n<=MAX?n:null;
 }
 function compute(fhsa,x){
  const limit=fhsa?800000:x.limit;
  for(const [k,v] of Object.entries({limit,prior:x.prior,cash:x.cash,claim:x.claim})){
   if(!Number.isSafeInteger(v)||v<0||v>MAX)return {error:'amount',field:k};
  }
  if(x.prior>limit)return {error:'prior',field:'prior'};
  const left=limit-x.prior-x.cash,eligible=x.cash+(fhsa?0:x.prior);
  if(left<0)return {error:'over',field:'cash',over:-left};
  if(x.claim>eligible)return {error:'claim',field:'claim',eligible};
  return {left,now:x.claim,later:eligible-x.claim};
 }
 if(typeof module==='object'&&module.exports)module.exports={compute,cents};
 if(typeof document==='undefined')return;
 const root=document.querySelector('#savings-help');if(!root)return;
 const fr=document.documentElement.lang.startsWith('fr'),t=(e,f)=>fr?f:e;
 const fhsa=root.dataset.account==='fhsa',q=k=>root.querySelector(k),form=q('form'),fields=[...form.querySelectorAll('[data-sum]')];
 const fmt=new Intl.NumberFormat(fr?'fr-CA':'en-CA',{style:'currency',currency:'CAD'}),money=n=>fmt.format(n/100);
 const error=q('#savings-error'),result=q('#savings-result');
 function clear(){
  error.hidden=true;error.textContent='';result.hidden=true;
  fields.forEach(el=>el.removeAttribute('aria-invalid'));
 }
 form.addEventListener('input',clear);
 form.addEventListener('reset',clear);
 form.addEventListener('submit',event=>{
  event.preventDefault();clear();
  const values=Object.fromEntries(fields.map(el=>[el.dataset.sum,cents(el.value,fr)]));
  const r=compute(fhsa,values);
  if(r.error){
   const bad=fields.find(el=>el.dataset.sum===r.field);bad.setAttribute('aria-invalid','true');
   let msg=t('Enter an amount from $0 to $100,000,000. Use 0 if none.','Inscrivez un montant de 0 $ à 100 000 000 $. Inscrivez 0 si le montant est nul.');
   if(r.error==='prior')msg=fhsa?t('These transfers exceed the $8,000 first-year limit. Check with your FHSA provider before adding money.','Ces transferts dépassent le plafond de 8 000 $ de la première année. Consultez votre institution avant de cotiser.'):t('Unused contributions exceed the deduction limit. Check your latest CRA statement before adding money.','Vos cotisations inutilisées dépassent le maximum déductible. Vérifiez votre dernier relevé de l’ARC avant de cotiser.');
   if(r.error==='over')msg=t('Your deposits exceed the room in this calculation by '+money(r.over)+'. Verify the amounts and dates before contributing more.','Selon ce calcul, vos dépôts dépassent vos droits de '+money(r.over)+'. Vérifiez les montants et les dates avant de cotiser davantage.');
   if(r.error==='claim')msg=t('The most you can deduct from these amounts is '+money(r.eligible)+'.','La déduction maximale selon ces montants est de '+money(r.eligible)+'.');
   error.textContent=msg;error.hidden=false;bad.focus();return;
  }
  for(const key of ['left','now','later'])q('[data-amount-'+key+']').textContent=money(r[key]);
  result.hidden=false;q('#savings-result h3').focus();
 });
 q('#savings-worksheet').hidden=false;
})();
