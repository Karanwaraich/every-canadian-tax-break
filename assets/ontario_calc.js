/* CRA 2026 OEPTC worksheets, all eight age and household combinations.
   Inputs in cents. All worksheet arithmetic uses hundredths of a cent until
   the last step so rounding never moves a household across a cutoff. */
(() => {
 'use strict';
 const unit=10000, cad=n=>Math.round(n/100)/100;
 function cents(raw){
  let s=String(raw??'').trim();
  if(s.startsWith('$'))s=s.slice(1).trim();
  else if(s.endsWith('$'))s=s.slice(0,-1).trim();
  if(/^\d{1,3}(?:,\d{3})+(?:\.\d\d?)?$/.test(s))s=s.replaceAll(',','');
  if(!/^(?:\d+|\d{1,3}(?:[ \u202f\xa0]\d{3})+)(?:[.,]\d\d?)?$/.test(s))return null;
  const [d,f='']=s.replace(/\s/g,'').split(/[.,]/);
  const c=Number(d)*100+Number(f.padEnd(2,'0'));
  return Number.isSafeInteger(c)&&c<=1e13?c:null;
 }
 function estimate(a){
  const senior=a.age==='senior',couple=a.family==='couple',shared=a.family==='shared';
  if(!['single','parent','shared','couple'].includes(a.family))return {error:'family'};
  if(!['regular','senior'].includes(a.age))return {error:'age'};
  const amounts={};
  for(const k of ['income','rent','tax']){
   const raw=String(a[k]??'').trim();
   amounts[k]=raw||k==='income'?cents(raw):0;
   if(amounts[k]===null)return {error:k};
  }
  const {income,rent,tax}=amounts;
  if(!rent&&!tax)return {error:'housing'};
  const grant=senior&&tax?cents(a.grant):0;
  if(grant===null||grant>Math.min(tax,50000))return {error:'grant'};
  const cost=rent*20+tax*100;
  const energy=Math.min(cost,290*unit);
  const property=Math.min(cost,(senior?617:73)*unit+Math.min(cost/10,(senior?581:944)*unit));
  const base=energy+property;
  const single=senior?36309:29047, family=senior?43571:36309;
  const thresholds=shared?[single,family]:[a.family==='single'?single:family];
  // CRA Q21 averages the two payable amounts for parents sharing all children.
  const results=thresholds.map(t=>Math.max(0,base-2*Math.max(0,income-t*100)));
  const net=results.reduce((a,b)=>a+b,0)/results.length;
  const overlap=Math.max(0,net+grant*100-energy-cost);
  return {annual:cad(net-overlap),cost:cad(cost),energy:cad(energy),property:cad(property),
   reduction:cad(base-net),overlap:cad(overlap),thresholds,shared,senior,couple};
 }
 if(typeof module!=='undefined'&&module.exports)module.exports={cents,estimate};
 if(typeof document==='undefined')return;
 const id=k=>document.getElementById('oe-'+k),box=document.getElementById('ontario-estimate');
 if(!box)return;
 const form=box.querySelector('form'),fr=document.documentElement.lang.startsWith('fr');
 const t=(en,qc)=>fr?qc:en;
 const fmt=new Intl.NumberFormat(fr?'fr-CA':'en-CA',{style:'currency',currency:'CAD',minimumFractionDigits:0,maximumFractionDigits:2});
 const money=v=>fmt.format(v);
 const keys=['family','age','income','rent','tax','grant'];
 const result=id('result'),error=id('error'),grantRow=id('grant-row');
 const hide=()=>{
  result.hidden=error.hidden=true;
  for(const k of keys)id(k).removeAttribute('aria-invalid');
 };
 function update(){
  hide();
  grantRow.hidden=id('age').value!=='senior'||!(cents(id('tax').value)>0);
  id('grant').required=!grantRow.hidden;
  if(grantRow.hidden)id('grant').value='';
 }
 function show(sample){
  update();
  const inputs=Object.fromEntries(keys.map(k=>[k,id(k).value]));
  const v=estimate(inputs);
  if(v.error){
   const field=id(v.error==='housing'?'rent':v.error);
   const messages={
    family:inputs.family==='change'?t('Use the CRA worksheets above for each month your situation differs.','Utilisez les feuilles de calcul de l’ARC ci-dessus pour chaque mois où la situation change.'):t('Choose your household.','Choisissez votre situation familiale.'),
    age:t('Choose your age group. For a couple, use the older partner’s age.','Choisissez le groupe d’âge. En couple, utilisez l’âge du conjoint le plus âgé.'),
    housing:t('Enter eligible rent or property tax paid for 2025.','Inscrivez votre loyer ou vos impôts fonciers admissibles pour 2025.'),
    grant:t('Enter the 2026 grant or 0 if none. The limit is $500 or the property tax paid, whichever is less.','Inscrivez la subvention de 2026 ou 0 si vous n’en recevez pas. Elle ne peut dépasser 500 $ ni les impôts fonciers payés.'),
    income:t('Enter adjusted income in dollars. Enter 0 for no income.','Inscrivez votre revenu rajusté en dollars. Inscrivez 0 si vous n’aviez aucun revenu.')
   };
   error.textContent=messages[v.error]||t('Enter a positive amount in dollars or leave this cost blank.','Inscrivez un montant positif en dollars ou laissez cette case vide.');
   error.hidden=false;field.setAttribute('aria-invalid','true');field.focus();return;
  }
  const title=t('Estimated credit for July 2026 to June 2027','Crédit estimé de juillet 2026 à juin 2027');
  id('head').textContent=sample?t('Rent example · ','Exemple de location · ')+title:title;
  id('value').textContent=money(v.annual);
  id('explain').textContent=(!v.annual?t('The reductions use up the credit for these amounts. Other Trillium credits may still apply.','Les réductions ramènent ce crédit à zéro. Vous pourriez avoir droit à d’autres crédits de la prestation Trillium.'):t('On your 2025 ON-BEN, tick box 61020.','Cochez la case 61020 du formulaire ON-BEN de 2025.'))+
   (v.couple?t(' One partner applies for both. If only one was 64 or older, that person applies.',' Une seule personne fait la demande pour le couple. Si une seule avait 64 ans ou plus, c’est elle qui la fait.'):'');
  const lines=id('lines');lines.replaceChildren();
  function line(en,qc,n){
   const dt=document.createElement('dt'),dd=document.createElement('dd');
   dt.textContent=t(en,qc);dd.textContent=money(n);lines.append(dt,dd);
  }
  line('20% of rent + property tax','20 % du loyer + impôts fonciers',v.cost);
  line('Energy amount','Montant pour l’énergie',v.energy);
  line('Property tax amount','Montant pour les impôts fonciers',v.property);
  line('Income reduction','Réduction selon le revenu',-v.reduction||0);
  if(v.overlap)line('Senior grant adjustment','Ajustement pour la subvention aux aînés',-v.overlap);
  const [x,y]=v.thresholds.map(money);
  id('method').textContent=t('Add the energy and property tax amounts. ','Additionnez les montants pour l’énergie et les impôts fonciers. ')+(v.shared?
   t('For shared care, average two credits. One falls by 2% of income over '+x+', the other by 2% over '+y+'.','En garde partagée, prenez la moyenne de deux crédits. L’un diminue de 2 % du revenu qui dépasse '+x+', l’autre de 2 % au-delà de '+y+'.'):
   t('Each $100 of income above '+x+' reduces the credit by $2.','Chaque tranche de 100 $ de revenu au-delà de '+x+' réduit le crédit de 2 $.'));
  id('math').open=false;result.hidden=false;id('head').focus();
 }
 form.addEventListener('input',update);form.addEventListener('change',update);
 form.addEventListener('submit',event=>{event.preventDefault();show(false);});
 const example=id('example'),label=example.textContent;
 let beforeExample=null;
 example.addEventListener('click',()=>{
  if(beforeExample){
   for(const k of keys)id(k).value=beforeExample[k];
   beforeExample=null;example.textContent=label;update();id('family').focus();return;
  }
  if(keys.some(k=>id(k).value)){
   beforeExample=Object.fromEntries(keys.map(k=>[k,id(k).value]));
   example.textContent=t('Restore my entries','Rétablir mes données');
  }
  id('family').value='single';id('age').value='regular';id('income').value='24000';id('rent').value='12000';id('tax').value='';show(true);
 });
 form.addEventListener('reset',()=>{beforeExample=null;example.textContent=label;hide();grantRow.hidden=true;id('grant').required=false;});
 update();form.hidden=false;
})();
