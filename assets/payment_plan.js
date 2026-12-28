(() => {
  'use strict';
  // Accept either Canadian convention. Reject malformed groupings and ambiguous fractions.
  function cents(raw,fr){
    let s=raw.trim().replace(/^\$\s*|\s*\$$/g,'').trim();
    const valid=fr?/^(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?:[.,]\d{1,2})?$/:/^(?:\d+|\d{1,3}(?:[, \u00a0\u202f]\d{3})+)(?:\.\d{1,2})?$|^\d+,\d{1,2}$/;
    if(!valid.test(s))return null;
    s=s.replace(/\s/g,'').replace(/,(?=\d{3}(?:,|\.|$))/g,'').replace(',','.');
    const [d,frac='']=s.split('.'),n=Number(d)*100+Number(frac.padEnd(2,'0'));
    return Number.isSafeInteger(n)&&n<=99999999999?n:null;
  }
  function budget([debt,now,income,cost]){
    if(now>debt)return {error:1};
    const due=debt-now,left=income-cost;
    return {due,left,kind:due===0?'covered':left<=0?'short':'available'};
  }
  if(typeof module!=='undefined')module.exports={budget,cents};
  if(typeof document==='undefined')return;
  const root=document.querySelector('#pp');if(!root)return;
  const fr=document.documentElement.lang.startsWith('fr'),t=(en,f)=>fr?f:en;
  const fmt=n=>(n/100).toLocaleString(fr?'fr-CA':'en-CA',{style:'currency',currency:'CAD'});
  const form=root.querySelector('form'),fields=[...form.querySelectorAll('input')],result=root.querySelector('#pp-result'),error=root.querySelector('#pp-error');
  const samples=new Set();
  const examples=()=>fields.forEach(f=>f.toggleAttribute('data-budget-example',samples.has(f)));
  const reset=()=>{error.hidden=true;result.hidden=true;fields.forEach(i=>i.removeAttribute('aria-invalid'));};
  function fail(i,msg){
    error.textContent=msg;error.hidden=false;fields[i].setAttribute('aria-invalid','true');fields[i].focus();
  }
  function show(){
    reset();
    const nums=fields.map(f=>cents(f.value,fr)),bad=nums.indexOf(null);
    if(bad!==-1)return fail(bad,t('Enter a dollar amount from 0 to 999,999,999.99. Use 0 for none.','Entrez un montant de 0 à 999 999 999,99 $. Inscrivez 0 si le montant est nul.'));
    const data=budget(nums);
    if(data.error)return fail(1,t('Enter a payment no larger than the balance.','Le paiement doit être inférieur ou égal au solde.'));
    const {due,left,kind}=data,values=result.querySelectorAll('dd'),heading=result.querySelector('h3');
    values[0].textContent=fmt(due);values[1].textContent=fmt(left);
    const copy={
      covered:[t('You can cover this balance today','Vous pouvez couvrir le solde aujourd’hui'),t('Check the latest balance and payment date with the tax office.','Vérifiez le solde actuel et la date de paiement auprès de l’administration.')],
      short:[t('Your budget has no monthly surplus','Votre budget ne laisse aucune marge'),t('Explain the shortfall when you contact the tax office. Ask what you can do if regular payments would leave you short for essentials.','Expliquez la situation à l’administration et demandez quelles options vous avez si des versements réguliers vous privent du nécessaire.')],
      available:[t('You have '+fmt(left)+' left per month','Il vous reste '+fmt(left)+' par mois'),t('This is what’s left for all your priorities. Decide how much of it you can reliably offer each month.','Ce montant doit couvrir toutes vos autres priorités. Choisissez la part que vous pourriez verser chaque mois.')]
    }[kind];
    const label=samples.size===fields.length?t('Example · ','Exemple · '):samples.size?t('Includes example amounts · ','Avec des montants d’exemple · '):'';
    heading.textContent=label+copy[0];
    result.querySelector('#pp-advice').textContent=copy[1];
    result.hidden=false;heading.focus();
  }
  form.addEventListener('submit',e=>{e.preventDefault();show();});
  form.addEventListener('input',e=>{samples.delete(e.target);examples();reset();});
  form.addEventListener('reset',()=>{samples.clear();examples();reset();fields[0].focus();});
  const demo=root.querySelector('#pp-try');
  demo.addEventListener('click',()=>{
    if(fields.some(f=>f.value.trim())&&samples.size!==fields.length){
      const allow=window.confirm(t('Replace these numbers with the example?','Remplacer ces chiffres par ceux de l’exemple?'));
      if(!allow)return;
    }
    fields.forEach((f,i)=>f.value=String([1800,300,3200,2950][i]));fields.forEach(f=>samples.add(f));examples();show();
  });
  root.hidden=false;
})();
