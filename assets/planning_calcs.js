/* 2026 planning tools. Read legacy bookmarks without adding any new inputs to the URL. */
(function(root){
'use strict';
const LIMITS=Object.freeze([5000,5000,5000,5000,5500,5500,10000,5500,5500,5500,6000,6000,6000,6000,6500,7000,7000,7000]);
const inRange=(x,l,h)=>Number.isFinite(x)&&x>=l&&x<=h;
// Only withdrawals made through 2025 can restore 2026 room.
function priorYear(birth,excluded){
 return LIMITS.some((_,i)=>2009+i<2026 && 2009+i>=birth+18 && !excluded.includes(2009+i));
}
function tfsa(birth,contributions,withdrawals,excluded=[]){
 if(!Number.isInteger(birth)||!inRange(birth,1900,2026)||!inRange(contributions,0,1e8)||!inRange(withdrawals,0,1e8)||!Array.isArray(excluded)||excluded.some(y=>!Number.isInteger(y)||!inRange(y,2009,2026)))return null;
 const first=Math.max(2009,birth+18);
 const limits=LIMITS.reduce((total,v,i)=>total+(2009+i>=first&&!excluded.includes(2009+i)?v:0),0);
 if((!limits&&(contributions||withdrawals))||(withdrawals&&!priorYear(birth,excluded)))return null;
 // Work in cents so a contribution that uses the last cent does not leave a phantom excess.
 const balance=(limits*100+Math.round(withdrawals*100)-Math.round(contributions*100))/100;
 return {limits,room:Math.max(0,balance),excess:Math.max(0,-balance),first,nonresident:excluded.includes(2026)};
}
function recovery(income,benefit){return Math.min(benefit,.15*Math.max(0,income-95323));}
function oas(income,benefit,split=false,partner=0,partneroas=0,pension=0,share=0){
 if(!inRange(income,0,1e8)||!inRange(benefit,0,1e8)||typeof split!=='boolean')return null;
 if(!split){partner=0;partneroas=0;pension=0;share=0;}
 if(!inRange(partner,0,1e8)||!inRange(partneroas,0,1e8)||!inRange(pension,0,1e8)||!inRange(share,0,50))return null;
 const transfer=pension*share/100,before=recovery(income,benefit)+recovery(partner,partneroas),
       yourIncome=income-transfer,partnerIncome=partner+transfer,
       yours=recovery(yourIncome,benefit),theirs=recovery(partnerIncome,partneroas);
 return {yours,theirs,transfer,total:yours+theirs,before,difference:before-yours-theirs,yourIncome,partnerIncome};
}
function accounts(goal,budget,today,later,years,growth,room=0,hbp=0){
 if(!['retirement','home'].includes(goal)||!inRange(budget,0,1e8)||!inRange(today,0,70)||!inRange(later,0,70)||!Number.isInteger(years)||!inRange(years,0,50)||!inRange(growth,-20,20)||!inRange(room,0,40000)||!inRange(hbp,0,1e8))return null;
 const factor=(1+growth/100)**years,gross=budget/(1-today/100),tfsa=budget*factor,rrsp=gross*factor*(1-later/100);
 const eligible=goal==='home'&&years<=15;
 const fhsa=eligible?Math.min(room,gross):0,left=Math.max(0,budget-fhsa*(1-today/100));
 const home=eligible?(fhsa+left)*factor:null;
 return {tfsa,rrsp,home,fhsa,gross,left,hbp:Math.min(60000,hbp),hbpIncludingNew:Math.min(60000,hbp+gross*factor)};
}
function decimal(raw,fr=false,unit='money'){
 let s=String(raw).trim().replace(/^\u2212/,'-');
 if(unit==='percent')s=s.replace(/\s*%$/,'');
 else if(unit==='money')s=s.replace(/^(?:CAD\s*\$?|CA\$|\$)\s*|\s*(?:\$\s*(?:CAD?)?|CAD)$/ig,'').trim();
 if(!s||s.length>35)return NaN;
 // Winnipeg "$75,000" and Montréal "75 000,50" both work; malformed groupings are rejected.
 if(/[\s\u00a0\u202f]/.test(s)){
  if(!/^-?\d{1,3}(?:[\s\u00a0\u202f]\d{3})+(?:[.,]\d{1,2})?$/.test(s))return NaN;
  return Number(s.replace(/[\s\u00a0\u202f]/g,'').replace(',','.'));
 }
 if(/^-?\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(s))return Number(s.replace(/,/g,''));
 if(fr&&/^-?\d*,\d{1,2}$/.test(s))return Number(s.replace(',','.'));
 return /^-?(?:\d+|\d*\.\d{1,2})$/.test(s)?Number(s):NaN;
}
const api={tfsa,oas,accounts,decimal,rates:{tfsaByYear:Object.fromEntries(LIMITS.map((v,i)=>[2009+i,v])),oas:{incomeYear:2026,threshold:95323,rate:.15},pensionSplitLimit:.5,homeBuyersPlanLimit:60000}};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
root.ECTBPlanning=api;
if(typeof document==='undefined')return;
function mount(form){
 const k=form.dataset.plan,fr=form.dataset.locale==='fr-CA',t=(en,frText)=>fr?frText:en,q=n=>form.elements.namedItem(n),
 money=n=>new Intl.NumberFormat(form.dataset.locale,{style:'currency',currency:'CAD',minimumFractionDigits:2,maximumFractionDigits:2}).format(n),
 percent=n=>new Intl.NumberFormat(form.dataset.locale,{style:'percent',minimumFractionDigits:0,maximumFractionDigits:2}).format(n);
 const keys={
 income:['income','region','lift','employment','other'],tfsa:['birth','contributions','withdrawals','nonresident'],
 oas:['income','benefit','split','partner','partneroas','pension','share'],accounts:['goal','budget','today','later','years','growth','room','hbp']}[k];
 const descriptions={
 income:[['income-tax','impot-sur-le-revenu'],['Income tax and marginal rate','Impôt sur le revenu et taux marginal'],['Estimated income tax','Impôt estimé']],
 tfsa:[['tfsa-room','droits-celi'],['TFSA contribution room','Droits de cotisation au CELI'],['Estimated remaining room','Droits de cotisation restants estimés']],
 oas:[['pension-and-oas','pension-et-sv'],['Pension splitting and OAS repayment','Fractionnement de la pension et remboursement de la SV'],['Estimated OAS repayment','Remboursement estimé de la SV']],
 accounts:[['compare-savings-accounts','comparer-les-comptes'],['Compare savings accounts','Comparer les comptes d’épargne'],['Highest estimated withdrawal','Valeur maximale estimée au retrait']]}[k];
 const fields=Array.from(form.elements).filter(el=>keys.includes(el.name)),msg=form.querySelector('[data-action-message]'),sub=form.querySelector('[data-breakdown]'),out=form.querySelector('[data-result]'),mini=form.querySelector('.plan-mini b'),normal=form.querySelector('.tr-label').textContent;
 let last=null,own=false,saveLabel=descriptions[2];
 function show(name,b){const g=form.querySelector('[data-group="'+name+'"]');if(!g)return;g.hidden=!b;for(const el of g.querySelectorAll('input,select'))el.disabled=!b;}
 function fail(el,hint){el.setAttribute('aria-invalid','true');const n=el.parentNode.querySelector('.plan-error');if(n)n.textContent=hint;}
 function getParam(){
  const h=location.hash.slice(1);if(h.length>1800)return new URLSearchParams();
  return new URLSearchParams(h.startsWith('v=1&')?h:'');
 }
 function hydrate(){const p=getParam();for(const el of fields){const s=p.get(el.name);if(s===null)continue;
  if(el.name==='nonresident'){el.checked=s.split(',').includes(el.value);continue;}
  if(el.type==='checkbox'){el.checked=s==='1';continue;}
  if(el.tagName==='SELECT'){if([...el.options].some(o=>o.value===s))el.value=s;continue;}
  if(s.length<=35)el.value=s;
 }own=p.has('region');root.ECTBSavedTools?.clearLegacyAddress?.();}
 function initPlace(){if(q('region')&&!own){const p=root.ReaderProvince?.get()||'';if([...q('region').options].some(o=>o.value===p))q('region').value=p;}}
 form.hidden=false;hydrate();initPlace();
 function update(){
   msg.textContent='';sub.replaceChildren();last=null;saveLabel=descriptions[2];
   form.querySelector('.tr-label').textContent=normal;
   let lines=[],primary='—',title=normal;
   if(k==='income'&&q('raise')){
     q('raise').removeAttribute('aria-invalid');
     q('raise').parentNode.querySelector('.plan-error').textContent='';
   }
   if(k==='income'){const yes=q('region').value==='Ontario';show('on',yes);show('lift',yes&&q('lift').checked);show('raise',!!q('compareRaise')?.checked);}
   if(k==='oas')show('split',q('split').checked);
   if(k==='accounts')show('home',q('goal').value==='home');
   for(const el of fields){el.removeAttribute('aria-invalid');const n=el.parentNode.querySelector('.plan-error');if(n)n.textContent='';}
   const val={};let invalid=false;
   for(const el of fields){
    if(el.disabled||el.type!=='text')continue;
    const unit=['today','later','growth','share'].includes(el.name)?'percent':el.hasAttribute('data-whole')?'whole':'money';
    const x=decimal(el.value,fr,unit),min=+el.dataset.min,max=+el.dataset.max;
    if(!inRange(x,min,max)||(el.hasAttribute('data-whole')&&!Number.isInteger(x))){
      const fmt=n=>new Intl.NumberFormat(form.dataset.locale).format(n);
      fail(el,t('Enter '+(el.hasAttribute('data-whole')?'a whole number':'a number')+' from '+fmt(min)+' to '+fmt(max)+'.','Inscrivez un nombre '+(el.hasAttribute('data-whole')?'entier ':'')+'de '+fmt(min)+' à '+fmt(max)+'.'));invalid=true;}
    val[el.name]=x;
   }
   if(invalid)lines.push([t('Check the highlighted field.','Vérifiez le champ indiqué.'),'']);
   else if(k==='income'){
    const region=q('region').value,on=region==='Ontario'&&q('lift').checked?{employment:val.employment,otherFamily:val.other}:{},
    e=root.ECTBEstimate,r=e.taxes(region,val.income,on),next=e.taxes(region,val.income+1,on);
    if(r&&next){
     if(!region){title=t('Federal income tax only','Impôt fédéral seulement');saveLabel=['Federal income tax only','Impôt fédéral seulement'];}
     last=r.total;primary=money(last);lines=[
     [t('Tax on your next dollar','Impôt sur votre prochain dollar'),percent(next.total-r.total)],
     [t('Average rate','Taux moyen'),val.income?percent(last/val.income):'—'],
     [t('Federal income tax','Impôt fédéral'),money(r.federal)]];
     if(region)lines.push([t('Provincial or territorial income tax','Impôt provincial ou territorial'),money(r.provincial)]);
     else lines.push([t('Choose your province or territory to include its tax.','Choisissez votre province ou territoire pour inclure son impôt.'),'']);
     if(region==='Ontario'){lines.push([t('Surtax included','Surtaxe incluse'),money(r.surtax)],[t('Health premium included','Contribution-santé incluse'),money(r.health)]);
     if(!q('lift').checked&&val.income<50000)lines.push([t('Ontario workers may owe less. Select the workers credit to include it.','Vous travaillez en Ontario? Cochez le crédit pour les travailleurs pour l’inclure.'),'']);}
     lines.push([t('This is annual tax before other credits and payroll contributions. Your refund or balance also depends on what you’ve already paid.','Il s’agit de l’impôt annuel avant les autres crédits et les cotisations sur la paie. Le remboursement ou le solde dépend aussi de ce que vous avez déjà payé.'),'']);
     // Recalculate both tax totals to handle bracket crossings, Ontario’s health
     // premium and LIFT. This comparison never changes the main (saved) estimate.
     if(q('compareRaise')?.checked){
       const input=q('raise'),extra=decimal(input.value,fr);
       const nextOn=on.employment===undefined?on:{...on,employment:on.employment+extra};
       const after=inRange(extra,0,1e8)&&e.taxes(region,val.income+extra,nextOn);
       if(!after){
         fail(input,t('Enter a raise from $0 to $100,000,000. Total employment income must also fit this range.','Inscrivez une augmentation de 0 $ à 100 000 000 $. Le revenu d’emploi total doit aussi être dans cet intervalle.'));
         lines.push([t('Check the raise amount to compare.','Vérifiez le montant de l’augmentation pour comparer.'),'']);
       }else{
         const change=after.total-r.total;
         lines.push([t('Extra pay before tax','Salaire supplémentaire brut'),money(extra)],
           [region?t('Extra income tax','Impôt supplémentaire'):t('Extra federal tax','Impôt fédéral supplémentaire'),money(change)],
           [region?t('Extra pay after income tax','Salaire supplémentaire après impôt'):t('Extra pay after federal tax only','Salaire supplémentaire après impôt fédéral seulement'),money(extra-change)]);
       }
     }
    }
   }else if(k==='tfsa'){
     const years=fields.filter(el=>el.name==='nonresident'&&el.checked).map(el=>+el.value),r=tfsa(val.birth,val.contributions,val.withdrawals,years);
     if(!r&&val.withdrawals&&!priorYear(val.birth,years)){
       const hint=t('You entered no eligible TFSA year before 2026. Check your birth year and residency, or enter $0 for earlier withdrawals.','Aucune année avant 2026 ne donne de droits au CELI selon vos réponses. Vérifiez votre année de naissance et votre résidence ou inscrivez 0 $ pour les retraits antérieurs.');
       fail(q('withdrawals'),hint);lines.push([hint,'']);
     }
     else if(!r){fail(q('contributions'),t('Check the years and transactions. No eligible year was entered.','Vérifiez les années et les opérations. Aucune année admissible n’a été indiquée.'));lines.push([t('No eligible year was entered.','Aucune année admissible n’a été indiquée.'),'']);}
     else {last=r.room;primary=money(last);lines=[[t('Annual limits earned','Plafonds annuels accumulés'),money(r.limits)],[t('Earlier withdrawals added back','Retraits antérieurs ajoutés'),money(val.withdrawals)],[t('Contributions subtracted','Cotisations soustraites'),money(val.contributions)]];
       if(r.nonresident){
         title=t('Unused room while non-resident','Droits inutilisés pendant la non-résidence');
         saveLabel=['Unused room · contributions as a non-resident can be taxed','Droits inutilisés · cotisations imposables en période de non-résidence'];
       }else if(r.first===2026){
         lines.push([t('Wait until your 18th birthday to contribute. In some provinces and territories you must be 19 to open the account.','Attendez vos 18 ans pour cotiser. Dans certaines provinces et certains territoires, il faut avoir 19 ans pour ouvrir le compte.'),'']);
       }
       if(!r.limits&&!r.nonresident)lines.push([r.first>2026?t('Your first eligible year is after 2026.','Votre première année admissible est après 2026.'):t('No eligible year was selected.','Aucune année admissible n’a été sélectionnée.'),'']);
       if(r.excess)lines.push([t('Apparent excess — check your records before contributing','Excédent apparent — vérifiez vos relevés avant de cotiser'),money(r.excess)]);
       if(r.nonresident)lines.push([t('Non-residents generally owe tax when they contribute, even with unused room.','Les personnes non résidentes paient généralement un impôt sur leurs cotisations, même si elles ont des droits inutilisés.'),'']);}
   }else if(k==='oas'){
    const split=q('split').checked,r=oas(val.income,val.benefit,split,val.partner,val.partneroas,val.pension,val.share);
    last=r.total;primary=money(last);
    if(split){title=t('Combined OAS repayment after the split','Remboursement total de la SV après le fractionnement');lines=[
      [t('Pension transferred to partner','Revenu de pension transféré'),money(r.transfer)],[t('Your OAS repayment','Votre remboursement de la SV'),money(r.yours)],[t('Partner’s OAS repayment','Remboursement de la SV de votre partenaire'),money(r.theirs)],[t('Combined before splitting','Total avant le fractionnement'),money(r.before)],
      [r.difference>=0?t('Reduction in combined repayment','Diminution du remboursement total'):t('Increase in combined repayment','Hausse du remboursement total'),money(Math.abs(r.difference))]];
    }else lines=[[t('2026 income threshold','Seuil de revenu de 2026'),money(95323)],[t('For 2026 income; July 2027 to June 2028 recovery period.','Revenu de 2026; période de récupération de juillet 2027 à juin 2028.'),'']];
   }else{
    const home=q('goal').value==='home',r=accounts(q('goal').value,val.budget,val.today,val.later,val.years,val.growth,home?val.room:0,home?val.hbp:0);
    const choices=[[t('TFSA','CELI'),r.tfsa],[t('RRSP after regular withdrawal tax','REER après impôt sur un retrait ordinaire'),r.rrsp]];
    if(r.home!==null)choices.push([r.left>0?t('FHSA + unused budget in a TFSA','CELIAPP + reste du budget dans un CELI'):t('FHSA qualifying withdrawal','Retrait admissible du CELIAPP'),r.home]);
    last=Math.max(...choices.map(x=>x[1]));primary=money(last);title=t('Highest estimated withdrawal','Valeur maximale estimée au retrait');
    lines=choices.map(([name,n])=>[name,money(n)]);
    // The RRSP assumes reinvesting the tax saving. Show the actual deposit needed to compare equal budgets.
    lines.push([t('RRSP deposit needed up front','Cotisation initiale au REER'), money(r.gross)],
      [t('Tax saving included in that deposit','Économie d’impôt comprise dans cette cotisation'),money(r.gross-val.budget)]);
    if(r.fhsa>0)lines.push([t('FHSA deposit in the home option','Cotisation au CELIAPP pour le projet immobilier'),money(r.fhsa)]);
    if(!home)lines.push([Math.abs(r.rrsp-r.tfsa)<.005?t('Both accounts give the same result at these tax rates.','Les deux comptes donnent le même résultat à ces taux d’imposition.'):r.rrsp>r.tfsa?t('The RRSP comes out ahead because the withdrawal is taxed at a lower rate than the deduction.','Le REER donne davantage parce que le taux d’imposition au retrait est inférieur au taux de la déduction.'):t('The TFSA comes out ahead because its withdrawal is tax-free and the assumed future tax rate is higher.','Le CELI donne davantage parce que son retrait est libre d’impôt et que le taux d’imposition prévu au retrait est plus élevé.'),'']);
    if(home&&r.home===null)lines.push([t('The selected horizon exceeds 15 years. An FHSA opened now cannot stay open that long.','L’horizon choisi dépasse 15 ans. Un CELIAPP ouvert aujourd’hui ne pourra pas rester ouvert aussi longtemps.'),'']);
    if(home){lines.push([t('Separate Home Buyers’ Plan withdrawal from your existing RRSP','Retrait distinct de votre REER actuel dans le cadre du RAP'),money(r.hbp)]);
     lines.push([t('If you also put today’s budget in the RRSP, combined HBP funds available','Somme disponible pour le RAP si vous ajoutez le budget prévu à votre REER'),money(r.hbpIncludingNew)]);
     if(r.hbpIncludingNew)lines.push([t('HBP withdrawals generally must be repaid over 15 years. Contributions made in the 89 days before withdrawal may not be fully deductible.','Le RAP doit généralement être remboursé sur 15 ans. Les cotisations faites dans les 89 jours avant le retrait pourraient ne pas être entièrement déductibles.'),'']);}
   }
   out.textContent=primary;mini.textContent=primary;form.querySelector('.tr-label').textContent=title;form.querySelector('.plan-mini span').textContent=title;
   for(const [l,r] of lines){const p=document.createElement('p');const s=document.createElement('span');s.textContent=l;p.append(s);if(r){const b=document.createElement('b');b.textContent=r;p.append(b);}sub.appendChild(p);}
   for(const b of form.querySelectorAll('.plan-actions button'))b.disabled=last===null;
 }
 form.addEventListener('submit',e=>e.preventDefault());form.addEventListener('input',update);form.addEventListener('change',e=>{if(e.target.name==='region')own=true;update();});
 document.addEventListener('readerprovincechange',()=>{own=false;initPlace();update();});
 addEventListener('hashchange',()=>{
   // Ignore in-page links, including the keyboard and share anchors.
   const p=getParam();if(!keys.some(k=>p.has(k)))return;
   form.reset();hydrate();initPlace();update();
 });
 form.querySelector('[data-plan-save]').addEventListener('click',()=>{if(last===null)return;const [s,n]=descriptions,l=saveLabel,ok=root.ECTBSavedTools?.save({tool:s[0],title:{en:n[0],fr:n[1]},path:{en:'/tools/'+s[0]+'/',fr:'/fr/outils/'+s[1]+'/'},amount:last,label:{en:l[0],fr:l[1]}});msg.textContent=ok?t('Saved to your checklist on this device.','Estimation ajoutée à votre liste sur cet appareil.'):t('This browser could not save your estimate.','Ce navigateur n’a pas pu enregistrer votre estimation.');});
 update();
 if('IntersectionObserver' in root){const io=new IntersectionObserver(entries=>{form.classList.toggle('plan-out-of-view',!entries[0].isIntersecting);},{threshold:.12});io.observe(form.querySelector('.tool-result'));}
}
for(const form of document.querySelectorAll('form[data-plan]'))mount(form);
})(typeof window==='undefined'?globalThis:window);
