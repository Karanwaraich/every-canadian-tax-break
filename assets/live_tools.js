/* Previously shared estimates can still be opened. New links never contain entered values. */
(function(root){
'use strict';
const core=typeof module==='object'&&module.exports?require('./calculator_core.js'):root.ECTBCalculators;
function amount(raw,fr=false){
 if(typeof raw!=='string'||raw.length>32)return NaN;
 let s=raw.trim().replace(/^(?:CAD\s*\$?|CA\$|\$)\s*|\s*(?:\$\s*(?:CAD?)?|CAD)$/ig,'').trim();
 if(!s||s.includes('$'))return NaN;
 s=s.replace(/[\u00a0\u202f]/g,' ');
 const places=/^(?:\d+|\d*\.\d{1,2})$/;
 // A single comma with three trailing digits is a grouping separator in either language.
 if(/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(s))s=s.replace(/,/g,'');
 else if(/^\d{1,3}(?: \d{3})+(?:[.,]\d{1,2})?$/.test(s))s=s.replace(/ /g,'').replace(',','.');
 else if(fr&&/^\d*,\d{1,2}$/.test(s))s=s.replace(',','.');
 return places.test(s)&&Number.isSafeInteger(Math.round(Number(s)*100))?Number(s):NaN;
}
const K=['child-benefit','rrsp-fhsa','resp-grant'],FK=['allocation-canadienne-pour-enfants','reer-celiapp','subvention-reee'];
const codes=['income','taxable','deduction','deposit','carry','prior','region','account','frequency','band','elig','history','employment','otherFamily'];
const cleanKeys=p=>{const out=new URLSearchParams;for(const k of [...codes,'children'])if(p.has(k)&&p.get(k).length<=1800)out.set(k,p.get(k));return out;};
function childrenFrom(raw){
 if(typeof raw!=='string'||raw.length>1800)return null;
 const rows=raw.split(',');if(!rows.length||rows.length>50)return null;
 const out=[];for(const r of rows){const m=/^(young|older)\.(full|shared)\.([01])$/.exec(r);if(!m)return null;out.push({age:m[1],care:m[2],dtc:m[3]==='1'});}
 return out;
}
// An old tab URL can contain its inputs before the hash, after the tab ID, or both.
function legacyTool(search,hash){
 const raw=String(hash||'').replace(/^#/,''),match=/^([^?&=]+)(?:[?&](.*))?$/.exec(raw);
 const id=match&&match[1],known=K.includes(id)?id:FK.includes(id)?K[FK.indexOf(id)]:'';
 // Do not reinterpret a new group/bookmark anchor as an old calculator link.
 if(match&&!known)return null;
 const p=new URLSearchParams(search||'');
 for(const [k,v] of new URLSearchParams(known?match[2]||'':raw))p.set(k,v);
 const values=cleanKeys(p), key=known||(values.has('taxable')||values.has('deduction')?'rrsp-fhsa':values.has('deposit')?'resp-grant':values.has('income')?'child-benefit':'');
 return key?{key,fragment:values.size?'v=1&'+values.toString():''}:null;
}
if(typeof module==='object'&&module.exports)module.exports={child:core.child,resp:core.resp,amount,childrenFrom,legacyTool};
if(typeof document==='undefined')return;
const f=document.querySelector('.tools-page');if(!f)return;
const fr=document.documentElement.lang.startsWith('fr'),t=(a,b)=>fr?b:a;
const cash=n=>new Intl.NumberFormat(fr?'fr-CA':'en-CA',{style:'currency',currency:'CAD',minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
const decimal=n=>String(n).replace('.',fr?',':'.');
const params=()=>cleanKeys(new URLSearchParams(location.hash.includes('=')?location.hash.slice(1):location.search));
if(f.classList.contains('tool-hub')){
 // Existing links into the old tabbed tool still reach the same calculator. Use the actual
 // HTML link so relative preview URLs work too. New share links always use the detail page.
 const old=legacyTool(location.search,location.hash),link=old&&f.querySelector('[data-tool-id="'+old.key+'"]');
 if(link){const dest=new URL(link.href);dest.hash=old.fragment;location.replace(dest.href);}return;
}
if(!core)return;
const idx=type=>K.indexOf(type),toolTitle={
 'child-benefit':{en:'Canada child benefit',fr:'Allocation canadienne pour enfants'},
 'rrsp-fhsa':{en:'RRSP or FHSA tax savings',fr:'Économie d’impôt avec un REER ou un CELIAPP'},
 'resp-grant':{en:'RESP grant',fr:'Subvention pour un REEE'}};
function mount(form){
 const type=form.dataset.calculator,section=form.closest('.tax-tool'),q=k=>form.elements.namedItem(k);
 const label=form.querySelector('.tr-label'),normal=label.textContent, mini=section.querySelector('.tool-mini'),feedback=form.querySelector('[data-feedback]');
 const save=form.querySelector('[data-tool-save]');
 let valid=false,lastValue=0,lastPeriod='amount',resetRows=null,importError=false;
 const err=(k,msg)=>{const el=q(k),out=document.getElementById('err-'+k);if(el)el.setAttribute('aria-invalid','true');if(out){out.textContent=msg;out.hidden=false;}return msg;};
 function read(k,min=0,max=Number(q(k).dataset.limit)){
  const v=amount(q(k).value,fr);if(!Number.isFinite(v)||v<min||v>max){const name=q(k).closest('label')?.firstChild.textContent.replace(/\s*\(\$\)\s*$/,'');
   const nf=new Intl.NumberFormat(fr?'fr-CA':'en-CA');throw Error(err(k,t('Enter '+name.toLowerCase()+' between $'+nf.format(min)+' and $'+nf.format(max)+'.','Pour « '+name+' », entrez un montant entre '+nf.format(min)+' $ et '+nf.format(max)+' $.')));}
  return v;
 }
 function display(value,sub='',note='',heading=normal,period='amount'){
  valid=Number.isFinite(value);lastValue=value;lastPeriod=period;label.textContent=heading;
  const v=valid?cash(value):'—';form.querySelector('[data-result]').textContent=v;mini.querySelector('strong').textContent=v;mini.querySelector('span').textContent=valid?heading:t('Check the highlighted field','Vérifiez le champ indiqué');
  form.querySelector('[data-secondary]').textContent=sub;form.querySelector('[data-note]').textContent=note;save.disabled=!valid;
 }
 const rows=()=>[...form.querySelectorAll('.tool-child')].map(el=>({age:el.querySelector('[name=age]').value,care:el.querySelector('[name=care]').value,dtc:el.querySelector('[name=dtc]').checked}));
 function update(){
  for(const el of form.querySelectorAll('[aria-invalid]'))el.removeAttribute('aria-invalid');
  for(const el of form.querySelectorAll('.tool-error'))el.hidden=true;
  feedback.textContent='';
  try {
   if(importError)throw Error(t('This link contains an unrecognised setting. Check the fields and change a value to start a new estimate.','Ce lien contient un paramètre inconnu. Vérifiez les champs et modifiez une valeur pour obtenir une nouvelle estimation.'));
   if(type===K[0]){
    const r=core.child(read('income'),rows()),year=cash(r.year);
    const note=r.disability>0?t('Includes '+cash(r.disability/12)+' a month in child disability benefits.','Comprend '+cash(r.disability/12)+' par mois pour la prestation pour enfants handicapés.'):t('Federal payments only.','Versements fédéraux seulement.');
    if(r.month>0&&r.month<20)display(r.year,t('The monthly amount is below $20, so the CRA generally pays it in one instalment.','Le montant mensuel est inférieur à 20 $. L’ARC fait généralement un seul versement.'),note,t('Estimated annual payment','Versement annuel estimé'),'year');
    else display(r.month,t(year+' over 12 months if nothing changes.',year+' sur 12 mois si votre situation reste la même.'),r.month===0?t('No federal payment at this income for the children entered.','Aucun versement fédéral avec ce revenu pour les enfants indiqués.'):note,normal,'month');
   } else if(type===K[1]){
    const place=q('region').value,on=place==='Ontario',lift=on&&q('lift').checked;
    form.querySelector('[data-on]').hidden=!on;form.querySelector('[data-lift]').hidden=!lift;
    const warn=form.querySelector('[data-room-warning]');warn.hidden=true;
    const inc=read('taxable'),ded=read('deduction'),account=q('account').value,opts=lift?{employment:read('employment'),otherFamily:read('otherFamily')}:undefined;
    if(account==='fhsa'&&ded>40000)throw Error(err('deduction',t('The FHSA lifetime deduction limit is $40,000. Check Schedule 15 for the amount you can claim.','La déduction à vie pour le CELIAPP est limitée à 40 000 $. Consultez l’annexe 15 pour connaître le montant que vous pouvez déduire.')));
    const max=account==='rrsp'?33810:8000;
    warn.hidden=ded<=max;
    warn.textContent=account==='rrsp'?t('New RRSP room for 2026 is capped at $33,810. Unused room from earlier years can raise your own limit. Check your CRA notice of assessment.','Les nouveaux droits REER de 2026 sont plafonnés à 33 810 $. Les droits inutilisés des années passées peuvent augmenter votre limite personnelle. Vérifiez votre avis de cotisation de l’ARC.'):t('An FHSA normally adds $8,000 of room a year, with up to $8,000 of unused room carried forward and a $40,000 lifetime limit. Check your available room and any previously undeducted contributions.','Le CELIAPP donne généralement 8 000 $ de nouveaux droits par année. Vous pouvez reporter jusqu’à 8 000 $ de droits inutilisés. Le plafond à vie est de 40 000 $. Vérifiez vos droits et vos cotisations des années passées qui restent à déduire.');
    const r=root.ECTBEstimate.calc('deduct',place,ded,inc,null,opts);
    if(!r)throw Error(t('Check the income and deduction amounts.','Vérifiez le revenu et le montant de la déduction.'));
    const region=q('region').selectedOptions[0].textContent;
    let note=place?t('Includes federal and provincial or territorial income tax ('+region+').','Comprend l’impôt fédéral et l’impôt provincial ou territorial ('+region+').'):t('Federal tax only. Select a province or territory to include its tax.','Impôt fédéral seulement. Choisissez une province ou un territoire pour inclure son impôt.');
    if(on&&!lift)note+=' '+t('The Ontario low-income workers’ credit is excluded.','Le crédit ontarien pour les travailleurs à faible revenu est exclu.');
    if(ded>inc)note+=' '+t('The calculation stops at zero taxable income.','Le calcul s’arrête à un revenu imposable de zéro.');
    const before=root.ECTBEstimate.taxes(place,inc,opts).total,after=before-r.value;
    const change=t('Your estimated tax goes from '+cash(before)+' to '+cash(after)+'.','Votre impôt estimé passe de '+cash(before)+' à '+cash(after)+'.');
    if(r.used>0)note=t('Taxable income goes from '+cash(inc)+' to '+cash(inc-r.used)+'. ','Votre revenu imposable passe de '+cash(inc)+' à '+cash(inc-r.used)+'. ')+note;
    if(ded>0&&before===0)note+=' '+t('Your estimated income tax was already zero before this deduction.','Votre impôt estimé était déjà nul avant cette déduction.');
    display(r.value,change,note,place?normal:t('Estimated federal tax saved','Économie d’impôt fédéral estimée'));
   } else {
    const age=q('elig').value,history=q('history').value,freq=q('frequency').value;
    form.querySelector('[data-teen]').hidden=age!=='teen';q('history').disabled=age!=='teen';
    const deposit=read('deposit');
    if(deposit*(freq==='monthly'?12:1)>50000)throw Error(err('deposit',t('These monthly deposits exceed the $50,000 lifetime limit for one child. Enter a lower monthly deposit.','Ces cotisations mensuelles dépassent le plafond à vie de 50 000 $ par enfant. Diminuez la cotisation mensuelle.')));
    if(age==='teen'&&history==='unknown')throw Error(err('history',t('Select yes or no for earlier deposits.','Indiquez si les cotisations antérieures remplissent l’une des conditions.')));
    const r=core.resp(deposit,freq,q('band').value,age,history,read('carry'),read('prior'));
    display(r.paid,t(cash(r.total)+' in deposits + '+cash(r.paid)+' in grants = '+cash(r.withGrant)+' this year.',cash(r.total)+' de cotisations + '+cash(r.paid)+' de subventions = '+cash(r.withGrant)+' cette année.'),
     !r.eligible?t('No federal education savings grant for the age and savings history entered.','L’âge ou les cotisations antérieures ne donnent pas droit à la subvention fédérale.'):r.limited?t('The $7,200 lifetime grant limit caps this estimate.','L’estimation tient compte du plafond à vie de 7 200 $.'):q('band').value==='unknown'?t('Basic grant only. Choose an income range to include any extra grant.','Subvention de base seulement. Choisissez une tranche de revenu pour inclure la subvention supplémentaire.'):t('Includes any additional grant for the income range selected.','La subvention supplémentaire est incluse selon la tranche de revenu choisie.'));
   }
  }catch(e){display(null,e.message);}
 }
 if(type===K[0]){
  const list=form.querySelector('[data-children]'),add=form.querySelector('.tool-add'),seed=list.firstElementChild.cloneNode(true);
  function labels(){[...list.children].forEach((el,i)=>{el.querySelector('legend').textContent=t('Child ','Enfant ')+(i+1);const b=el.querySelector('.tool-remove');b.hidden=list.children.length===1;b.setAttribute('aria-label',t('Remove child ','Retirer l’enfant ')+(i+1));});add.disabled=list.children.length>=50;}
  resetRows=kids=>{list.replaceChildren();for(const kid of kids){const el=seed.cloneNode(true);el.querySelector('[name=age]').value=kid.age;el.querySelector('[name=care]').value=kid.care;el.querySelector('[name=dtc]').checked=kid.dtc;list.appendChild(el);}labels();};
  add.addEventListener('click',()=>{if(list.children.length>=50)return;const el=seed.cloneNode(true);list.appendChild(el);labels();el.querySelector('select').focus();importError=false;update();});
  list.addEventListener('click',e=>{const b=e.target.closest('.tool-remove');if(!b||list.children.length<=1)return;const el=b.closest('.tool-child'),next=el.nextElementSibling||el.previousElementSibling;el.remove();labels();next.querySelector('select').focus();update();});labels();
 }
 function restore(){
  const p=params();importError=false;
  if(type===K[1]&&q('region')){q('region').value=root.ReaderProvince?.get?.()||'';q('lift').checked=p.has('employment')&&p.has('otherFamily');}
  for(const k of codes){const el=q(k);if(!el||!p.has(k))continue;const v=p.get(k);
   if(el.tagName==='SELECT'){if([...el.options].some(o=>o.value===v))el.value=v;else importError=true;}
   else {const n=amount(v,fr);el.value=Number.isFinite(n)?decimal(n):v;}
  }
  if(type===K[0]&&p.has('children')){const kids=childrenFrom(p.get('children'));if(kids)resetRows(kids);else importError=true;}
  root.ECTBSavedTools?.clearLegacyAddress?.();
 }
 if(type===K[1]){document.addEventListener('readerprovincechange',()=>{q('region').value=root.ReaderProvince?.get?.()||'';update();});}
 save.addEventListener('click',()=>{if(!valid)return;const labels=lastPeriod==='month'?{en:'Monthly estimate',fr:'Estimation mensuelle'}:lastPeriod==='year'?{en:'Annual estimate',fr:'Estimation annuelle'}:type===K[1]?(q('region').value?{en:'Income tax saved',fr:'Économie d’impôt'}:{en:'Federal tax saved only',fr:'Économie d’impôt fédéral seulement'}):{en:'Estimated grant',fr:'Subvention estimée'};
  const ok=root.ECTBSavedTools?.save({tool:type,title:toolTitle[type],path:{en:'/tools/'+type+'/',fr:'/fr/outils/'+FK[idx(type)]+'/'},amount:lastValue,label:labels});
  feedback.textContent=ok?t('Amount saved on this browser. ','Montant enregistré dans ce navigateur. '):t('This browser could not save the estimate.','Ce navigateur n’a pas pu enregistrer l’estimation.');
  if(ok){const link=document.createElement('a');link.href=fr?'../../favoris/':'../../saved/';link.textContent=t('See saved estimates','Voir les estimations enregistrées');feedback.appendChild(link);}
 });
 function change(){importError=false;update();}
 form.addEventListener('input',change);form.addEventListener('change',change);form.addEventListener('submit',e=>{e.preventDefault();update();});
 restore();form.hidden=false;mini.hidden=false;update();
 // A section link or the back button must not overwrite a reader's current province or Ontario options.
 root.addEventListener('hashchange',()=>{
  if(!location.hash.includes('=')||!params().size)return;
  restore();update();
 });
}
f.querySelectorAll('.tool-form[data-calculator]').forEach(mount);
})(typeof window==='undefined'?globalThis:window);
