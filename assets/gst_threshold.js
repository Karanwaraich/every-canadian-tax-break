/* Ordinary business, Canadian taxable supplies, no prior registration obligation.
   Count cents and retain quarter boundaries when the selected period changes. */
(() => {
 'use strict';
 const LIMIT=3000000;
 const quarter=(q,fr)=>(fr?['Janv.–mars','Avril–juin','Juill.–sept.','Oct.–déc.']:['Jan–Mar','Apr–Jun','Jul–Sep','Oct–Dec'])[q%4]+' '+Math.floor(q/4);
 function cents(raw){
  let v=String(raw).trim().replace(/^(?:\$\s*)|(?:\s*\$)$/, '');
  if(!/^(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?:[.,]\d{1,2})?$/.test(v)){
   if(!/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(v))return null;
   v=v.replaceAll(',','');
  }
  const [whole,frac='']=v.replace(/\s/g,'').split(/[.,]/);
  const n=Number(whole)*100+Number(frac.padEnd(2,'0'));
  return Number.isSafeInteger(n)&&n<=Number.MAX_SAFE_INTEGER/4?n:null;
 }
 function evaluate(quarters,end){
  const values=quarters.map(cents),invalid=values.indexOf(null);
  if(invalid>=0)return {invalid};
  const total=values.reduce((a,b)=>a+b,0);
  let sum=0;
  for(let i=0;i<4;i++){
   sum+=values[i];
   if(sum>LIMIT){
    const q=end-3+i;
    return {kind:values[i]>LIMIT?'single':'combined',q,total,
      endMonth:new Date(Date.UTC(Math.floor(q/4),3*(q%4)+4,0))};
   }
  }
  return {kind:total===LIMIT?'exact':'under',total};
 }
 function describe(r,fr){
  const t=(a,b)=>fr?b:a,locale=fr?'fr-CA':'en-CA',money=n=>new Intl.NumberFormat(locale,{style:'currency',currency:'CAD',minimumFractionDigits:n%100?2:0}).format(n/100);
  const total=t('Four-quarter total','Total sur quatre trimestres')+' · '+money(r.total);
  const earlier=t('If your business started earlier, check previous periods too. You may have gone over the limit sooner.', 'Si vous étiez en activité avant la période affichée, vérifiez aussi les périodes de quatre trimestres précédentes. Un dépassement antérieur peut changer la date de début.');
  if(r.kind==='single')return [t('Over $30,000 in one quarter','Plus de 30 000 $ en un trimestre')+' · '+quarter(r.q,fr),
   t('Find the sale that first took that quarter over $30,000. Charge the applicable tax on that entire sale. Register within 29 days of it.',
     'Repérez la vente qui a fait dépasser 30 000 $ pour ce trimestre. Facturez la taxe applicable sur toute cette vente. Inscrivez-vous dans les 29 jours suivants.'),total+'. '+earlier];
  if(r.kind==='combined'){
   const date=r.endMonth.toLocaleDateString(locale,{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'});
   return [t('Over $30,000 across quarters','Plus de 30 000 $ sur plusieurs trimestres')+' · '+quarter(r.q,fr),
    t('If this is the first time your sales went over $30,000, you stay a small supplier through '+date+'. Start charging the applicable tax on your first taxable sale in Canada after that date. Register within 29 days of that sale.',
      'Si c’est le premier dépassement, vous restez petit fournisseur jusqu’au '+date+'. Facturez la taxe applicable dès votre première vente taxable au Canada après cette date. Inscrivez-vous dans les 29 jours suivant cette vente.'),
    total+'. '+t('One exception applies if sales in the following month alone exceed $30,000. Start charging on the sale that puts that month over the limit. ', 'Si les ventes du mois qui suit ce trimestre dépassent à elles seules 30 000 $, commencez dès la vente qui fait dépasser le seuil ce mois-là. ')+earlier];
  }
  return [r.kind==='exact'?t('Exactly $30,000 is within the limit','Le total de 30 000 $ respecte le seuil'):t('Below the threshold','Sous le seuil'),
   total+'. '+t('These sales alone do not require registration. Check again at quarter-end and watch for a single quarter going over $30,000.',
   'Ces ventes à elles seules ne vous obligent pas à vous inscrire. Vérifiez le total à la fin du trimestre et surveillez si un seul trimestre dépasse 30 000 $.'),earlier];
 }
 if(typeof module!=='undefined'&&module.exports)module.exports={evaluate,cents,describe};
 if(typeof document==='undefined')return;
 const root=document.getElementById('gst-check');
 if(!root)return;
 const fr=document.documentElement.lang.startsWith('fr'),t=(a,b)=>fr?b:a;
 const find=q=>root.querySelector(q),form=find('form'),select=find('select'),inputs=[...form.querySelectorAll('input')];
 const error=find('#gst-error'),result=find('#gst-result'),heading=result.querySelector('h3');
 const now=new Date(),current=now.getFullYear()*4+Math.floor(now.getMonth()/3);
 const label=q=>quarter(q,fr);
 const salesByQuarter=new Map(),demos=find('[data-gst-examples]');
 let example=false;
 for(let q=current;q>current-20;q--)select.add(new Option(label(q),q));
 function labels(){
  inputs.forEach((el,i)=>{
   const q=Number(select.value)-3+i;
   el.previousElementSibling.textContent=label(q)+' ($)';
   el.value=salesByQuarter.get(q)||'';
  });
 }
 function remember(){
  inputs.forEach((el,i)=>salesByQuarter.set(Number(select.value)-3+i,el.value));
  demos.hidden=!example&&Array.from(salesByQuarter.values()).some(Boolean);
 }
 function reset(){
  result.hidden=error.hidden=true;
  for(const el of inputs)el.removeAttribute('aria-invalid');
 }
 function show(){
  reset();
  const r=evaluate(inputs.map(el=>el.value),Number(select.value));
  if(r.invalid!==undefined){
   const field=inputs[r.invalid];
   error.textContent=t('Enter sales for all four quarters. Use 0 for no sales, or an amount like 7250.50.', 'Indiquez les ventes des quatre trimestres. Inscrivez 0 pour aucune vente ou un montant comme 7250,50.');
   error.hidden=false;field.setAttribute('aria-invalid','true');field.focus();return;
  }
  const [title,...lines]=describe(r,fr);
  heading.textContent=(example?t('Example · ','Exemple · '):'')+title;
  result.querySelectorAll('p').forEach((p,i)=>{p.textContent=lines[i];});
  result.hidden=false;heading.focus({preventScroll:true});result.scrollIntoView({block:'nearest',behavior:'instant'});
 }
 form.addEventListener('input',e=>{reset();if(inputs.includes(e.target))remember();});
 form.addEventListener('submit',ev=>{ev.preventDefault();show();});
 form.addEventListener('reset',()=>{select.value=String(current);salesByQuarter.clear();demos.hidden=false;example=false;labels();reset();});
 select.addEventListener('change',()=>{reset();if(example)salesByQuarter.clear();labels();example=false;});
 for(const button of form.querySelectorAll('[data-gst]'))button.addEventListener('click',()=>{
  const sales=button.dataset.gst==='one'?[0,0,0,31000]:[7000,8500,5500,10000];
  example=true;inputs.forEach((el,i)=>{el.value=String(sales[i]);});show();
 });
 labels();form.hidden=false;
})();
