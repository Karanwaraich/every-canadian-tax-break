/* All inputs are processed on this device. Rates are for the individual periods shown. */
(function (root) {
'use strict';
const pos=x=>Math.max(0,x), money=x=>Math.round((x+Number.EPSILON)*100)/100, cap=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const rates={
 groceries:{period:'2026-07/2027-06',incomeYear:2025,base:445,child:234,singleExtra:234,singlePhaseIn:11564,singleRate:.02,phaseOut:46432,rate:.05},
 province:{
  QC:{year:2026,incomeYear:2025,max:3068,min:1221,singleMax:1077,singleMin:430,singleThreshold:44032,coupleThreshold:60398,rate:.04},
  ON:{period:'2026-07/2027-06',incomeYear:2025,max:1760,threshold:26865,rate:.08},
  BC:{period:'2026-07/2027-06',incomeYear:2025,max:[1750,1100,900],floor:[775,750,725],single:500,threshold:30176,upper:96562,rate:.04},
  AB:{period:'2026-07/2027-06',incomeYear:2025,base:[1529,2293,3057,3821],work:[782,1494,1920,2061],baseRates:[.0805,.1207,.1609,.2011],workRates:[.034,.0649,.0834,.0895],baseThreshold:28116,workThreshold:47115,workPhaseIn:2760,workRate:.15,minPositive:10}},
 education:{
  CLB:{period:'2026-07/2027-06',maxAge:15,applicationBefore:21,threshold:[58523,58523,58523,66036,73577,81117,88658,96198,103739,111279,118820,126360,133901,141442,148982,156523],first:500,additional:100},
  QC:{year:2026,maxAge:17,historyFrom:16,rate:.1,max:250,maxCarry:250,extraDepositMax:500,extraRates:[.1,.05],threshold:[54345,108680],lifetime:3600},
  BC:{minAge:6,maxAge:8,grant:1200}},
 workers:{year:2025,secondaryEarnerMax:16386,regionalArrayOrder:['single','couple','singleWithDependant','coupleWithDependant'],
  QC:{phase:[2400,3600,2400,3600],rate:[.373,.373,.2,.239],max:[3812.06,5943.38,2044,3808.23],threshold:[14170.05,21787.19,14341.56,22007.75],out:.2,dtcPhase:1200,dtcRate:[.4,.2,.4,.2],dtcMax:851.31,dtcThreshold:[33230.35,51504.09,24561.56,41048.90],dtcOut:.2},
  AB:{phase:2760,rate:.21,max:[1750,2619,2619,2619],threshold:[26159,32772,32772,32772],out:.15,dtcPhase:910,dtcRate:.26,dtcMax:843,dtcThreshold:[37826,50232,50232,50232],dtcOut:.15},
  NU:{phase:6000,rate:.14,max:[1621,2435,2435,2435],threshold:[26832,36927,36927,36927],out:[.04,.08,.08,.08],dtcPhase:4800,dtcRate:.26,dtcMax:936,dtcThreshold:[67357,67365,67365,67365],dtcOut:.12},
  other:{phase:3000,rate:.27,max:[1633,2813,2813,2813],threshold:[26855,30639,30639,30639],out:.15,dtcPhase:1150,dtcRate:.27,dtcMax:843,dtcThreshold:[37740,49389,49389,49389],dtcOut:.15}},
 adjustment:{calendarYears:10},
 disability:{year:2026,incomeYear:2024,lastAge:49,grantThreshold:117045,firstDeposit:500,nextDeposit:1000,highIncomeDeposit:1000,firstMatch:3,nextMatch:2,highIncomeMatch:1,grantCap:70000,bondCap:20000,bond:1000,bondThresholds:[38237,58523]}
};
function groceries(x){
 const r=rates.groceries, pair=x.status==='couple',n=x.children,adult=r.base*(pair?2:1);
 const extra=pair?r.child*n:n?r.base+r.child*(n-1)+r.singleExtra:Math.min(r.singleExtra,r.singleRate*pos(x.income-r.singlePhaseIn));
 return money(pos(adult+extra-r.rate*pos(x.income-r.phaseOut)));
}
function province(x){
 const n=x.children,y=x.income,s=x.status==='single',r=rates.province[x.region];
 if(x.region==='other')return null;
 if(!n)return 0;
 switch(x.region){
 case 'QC':return money(Math.max(n*r.min+(s?r.singleMin:0),n*r.max+(s?r.singleMax:0)-r.rate*pos(y-(s?r.singleThreshold:r.coupleThreshold))));
 case 'ON':return money(pos(r.max*n-r.rate*pos(y-r.threshold)));
 case 'BC':{
 const scale=a=>a[0]+(n>=2?a[1]:0)+pos(n-2)*a[2];
 return money(Math.max(0,scale(r.max)+(s?r.single:0)-r.rate*pos(y-r.threshold),scale(r.floor)-r.rate*pos(y-r.upper)));
 }
 case 'AB':{
 const i=Math.min(n,r.base.length)-1;
 const total=pos(r.base[i]-r.baseRates[i]*pos(y-r.baseThreshold))+pos(Math.min(r.work[i],r.workRate*pos(x.earnings-r.workPhaseIn))-r.workRates[i]*pos(y-r.workThreshold));
 return total>0?money(Math.max(r.minPositive,total)):0;
 }
 default:return null;
 }
}
function education(x){
 const r=rates.education[x.program];
 if(x.program==='BC')return {kind:'bc',amount:x.age>=r.minAge&&x.age<=r.maxAge&&x.paid==='no'?r.grant:0};
 if(x.program==='QC'){
 if(x.age>r.maxAge||(x.age>=r.historyFrom&&x.teen==='no'))return {kind:'qc',amount:0};
 const basic=Math.min(r.rate*x.deposit,r.max+Math.min(r.maxCarry,x.room)),extra=Math.min(x.deposit,r.extraDepositMax)*(x.qincome<=r.threshold[0]?r.extraRates[0]:x.qincome<=r.threshold[1]?r.extraRates[1]:0);
 return {kind:'qc',amount:money(Math.min(pos(r.lifetime-x.previous),basic+extra))};
 }
 if(x.age>r.maxAge)return {kind:x.age<r.applicationBefore?'past':'old',amount:null};
 if(x.children>r.threshold.length&&x.care!=='yes'&&x.income>=r.threshold[r.threshold.length-1])return {kind:'large',amount:null};
 const cut=r.threshold[Math.min(x.children,r.threshold.length)-1],eligible=x.care==='yes'||(x.children<=3?x.income<=cut:x.income<cut);
 return {kind:'clb',amount:eligible?(x.first==='yes'?r.first:r.additional):0};
}
function workers(x){
 const pair=x.status==='couple'||x.status==='both',kids=x.status==='singlekids'||x.status==='both';
 const w1=x.earnings,w2=pair?x.work2:0, a1=x.income,a2=pair?x.net2:0;
 const exempt=pair?Math.min(rates.workers.secondaryEarnerMax,w1<w2?w1:w2,w1<w2?a1:a2):0;
 const afni=a1+a2-exempt,table=rates.workers[x.region],index=(pair?1:0)+(kids?2:0),r=key=>Array.isArray(table[key])?table[key][index]:table[key];
 const basic=money(pos(Math.min(r('max'),r('rate')*pos(w1+w2-r('phase')))-r('out')*pos(afni-r('threshold'))));
 const d1=x.dtc==='yes',d2=pair&&x.dtc2==='yes';
 const supplement=w=>money(pos(Math.min(r('dtcMax'),r('dtcRate')*pos(w-r('dtcPhase')))-r('dtcOut')*(d1&&d2?.5:1)*pos(afni-r('dtcThreshold'))));
 const disability=money((d1?supplement(w1):0)+(d2?supplement(w2):0));
 return {amount:money(basic+disability),basic,disability,exempt};
}
function adjustment(x){const last=x.year+rates.adjustment.calendarYears;return {last,state:x.year>=x.submitted?'future':x.submitted>last?'closed':'open'};}
function disability(x){
 const r=rates.disability;
 if(x.dtc!=='yes')return {kind:'approval',amount:null};
 if(x.age>r.lastAge)return {kind:'age',amount:0};
 const g=x.income<=r.grantThreshold?Math.min(r.firstDeposit,x.deposit)*r.firstMatch+Math.min(r.nextDeposit,pos(x.deposit-r.firstDeposit))*r.nextMatch:Math.min(r.highIncomeDeposit,x.deposit)*r.highIncomeMatch;
 const grant=money(Math.min(g,pos(r.grantCap-x.grants))),bond=money(Math.min(r.bond*cap((r.bondThresholds[1]-x.income)/(r.bondThresholds[1]-r.bondThresholds[0]),0,1),pos(r.bondCap-x.bonds)));
 return {kind:'rdsp',grant,bond,amount:money(grant+bond)};
}
function parse(s,whole,lang){
 s=String(s).trim();if(!whole)s=s.replace(/^(?:CAD\s*\$?|CA\$|\$)\s*|\s*(?:\$\s*(?:CAD?)?|CAD)$/ig,'').trim();
 let v=s;
 if(/^\d+$/.test(s))v=s;
 else if(/^\d{1,3}([ \u00a0\u202f]\d{3})+(?:[.,]\d{1,2})?$/.test(s))v=s.replace(/[ \u00a0\u202f]/g,'').replace(',','.');
 else if(/^\d{1,3}(,\d{3})+(?:\.\d{1,2})?$/.test(s))v=s.replace(/,/g,'');
 else if(/^\d*[.,]\d{1,2}$/.test(s))v=s.replace(',','.');
 else return null;
 const n=Number(v);return Number.isSafeInteger(Math.round(n*100))&&(!whole||Number.isInteger(n))?n:null;
}

// Contract is generated from benefit_tools.py fields(). The tests guard against drift.
const contract={"groceries":{"income":["",[0,100000000,0]],"status":["",["couple","single"]],"children":["",[0,40,1]],"custody":["",["full","shared"]]},"province":{"region":["",["QC","ON","BC","AB","other"]],"children":["",[0,40,1]],"income":["",[0,100000000,0]],"status":["",["couple","single"]],"earnings":["region=AB",[0,100000000,0]],"custody":["",["full","shared"]]},"education":{"program":["",["CLB","QC","BC"]],"clbage":["program=CLB",[0,120,1]],"bcage":["program=BC",[0,120,1]],"qcage":["program=QC",[0,120,1]],"paid":["program=BC",["no","yes"]],"income":["program=CLB",[0,100000000,0]],"children":["program=CLB",[1,40,1]],"first":["program=CLB",["yes","no"]],"care":["program=CLB",["no","yes"]],"deposit":["program=QC",[0,50000,0]],"qincome":["program=QC",[0,100000000,0]],"room":["program=QC",[0,3600,0]],"previous":["program=QC",[0,3600,0]],"teen":["program=QC",["no","yes"]]},"workers":{"region":["",["other","QC","AB","NU"]],"status":["",["single","singlekids","couple","both"]],"earnings":["",[0,100000000,0]],"income":["",[0,100000000,0]],"dtc":["",["no","yes"]],"work2":["status=couple,both",[0,100000000,0]],"net2":["status=couple,both",[0,100000000,0]],"dtc2":["status=couple,both",["no","yes"]]},"adjustment":{"year":["",[1900,2150,1]],"submitted":["",[1900,2150,1]]},"disability":{"age":["",[0,120,1]],"dtc":["",["yes","no"]],"income":["dtc=yes",[0,100000000,0]],"deposit":["dtc=yes",[0,200000,0]],"grants":["dtc=yes",[0,70000,0]],"bonds":["dtc=yes",[0,20000,0]]}};
function applicable(condition,input){return condition.split('|').filter(Boolean).every(pair=>{const [k,v]=pair.split('=');return v.split(',').includes(input[k]);});}
function calculate(key,input){
 if(!Object.hasOwn(contract,key)||!input||Array.isArray(input)||typeof input!=='object')throw new TypeError('Invalid benefit or input');
 const rules=contract[key],x={};for(const [k,[when,v]] of Object.entries(rules)){
  if(!applicable(when,input))continue;
  if(typeof v[0]==='number'){const n=input[k];if(typeof n!=='number'||!Number.isFinite(n)||n<v[0]||n>v[1]||(v[2]&&!Number.isInteger(n)))throw new RangeError('Invalid '+k);x[k]=n;}
  else{if(!v.includes(input[k]))throw new RangeError('Invalid '+k);x[k]=input[k];}
 }
 if((key==='groceries'||key==='province')&&x.children>0&&x.custody==='shared')return {kind:'shared',amount:null};
 if(key==='groceries')return {kind:key,amount:groceries(x)};
 if(key==='province')return {kind:x.region==='other'?'other':key,amount:province(x)};
 if(key==='education'){x.age=x.program==='QC'?x.qcage:x.program==='CLB'?x.clbage:x.bcage;return education(x);}
 if(key==='workers')return {kind:key,...workers(x)};
 if(key==='adjustment')return {kind:key,amount:null,...adjustment(x)};
 return disability(x);
}
const api={calculate,contract,rates,groceries,province,education,workers,adjustment,disability,parse};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
root.BenefitTools=Object.freeze(api);
if(typeof document==='undefined')return;
function init(form){
 const fr=document.documentElement.lang.startsWith('fr'), t=(en,frText)=>fr?frText:en;
 const fmt=new Intl.NumberFormat(fr?'fr-CA':'en-CA',{style:'currency',currency:'CAD',minimumFractionDigits:0,maximumFractionDigits:2});
 const exact=new Intl.NumberFormat(fr?'fr-CA':'en-CA',{style:'currency',currency:'CAD',minimumFractionDigits:2,maximumFractionDigits:2});
 const cash=v=>(Number.isInteger(v)?fmt:exact).format(v),id=form.dataset.benefit,els=[...form.querySelectorAll('[name]')],out=form.querySelector('[data-benefit-amount]'),note=form.querySelector('[data-benefit-note]'),live=form.querySelector('[data-benefit-live]'),actions=form.querySelector('[data-benefit-actions]'),status=form.querySelector('[data-action-status]');
 function state(){return Object.fromEntries(els.map(e=>[e.name,e.value]));}
 function beforeState(){
   const current=state();
   for(const el of els){const row=el.closest('[data-field]'),display=applicable(row.dataset.when||'',current);
    row.hidden=!display;el.disabled=!display;
   }
 }
 let saved=null,ready=false;
 const bar=document.createElement('button');bar.type='button';bar.className='benefit-live-bar';bar.hidden=true;bar.setAttribute('aria-live','off');
 const bl=document.createElement('span'),bv=document.createElement('strong');bl.textContent=form.querySelector('.tr-label').textContent;bar.append(bl,bv);form.after(bar);
 function syncbar(){const rect=out.closest('.tool-result').getBoundingClientRect(),bounds=form.getBoundingClientRect();bar.hidden=!(ready&&bounds.top<window.innerHeight&&bounds.bottom>0&&rect.top>=window.innerHeight);}
 bar.addEventListener('click',()=>{out.setAttribute('tabindex','-1');out.focus();out.scrollIntoView({block:'center',behavior:'auto'});});window.addEventListener('scroll',syncbar,{passive:true});window.addEventListener('resize',syncbar);
 const ss=form.querySelector('[data-benefit-save]');ss.addEventListener('click',()=>{if(!ready||!saved)return;let ok=false;try{ok=root.ECTBSavedTools?.save(saved);}catch{}status.textContent=ok?t('Saved on this device.','Enregistré sur cet appareil.'):t('Your browser could not save this result.','Votre navigateur n’a pas pu enregistrer le résultat.');});
 function display(){
   beforeState();const x={},bad=[];
   // A blank choice is not Québec or the default federal rate table.
   if(region&&!region.value){
     ready=false;saved=null;actions.hidden=true;bar.hidden=true;status.textContent='';out.textContent='—';
     note.textContent=t('Choose your province or territory to see an estimate.','Choisissez votre province ou territoire pour voir une estimation.');
     return;
   }
   for(const el of els){
    el.removeAttribute('aria-invalid');let error=el.closest('[data-field]').querySelector('[data-error]');error.textContent='';
    if(el.disabled)continue;
    if(el.tagName==='SELECT'){x[el.name]=el.value;continue;}
    const n=parse(el.value,el.dataset.whole==='1',fr?'fr':'en'), min=Number(el.dataset.min),max=Number(el.dataset.max);
    if(n===null||n<min||n>max){el.setAttribute('aria-invalid','true');const integer=el.dataset.whole==='1';
      const str=t('Enter '+(integer?'a whole number':'an amount')+' from ','Entrez '+(integer?'un nombre entier':'un montant')+' de ')+min.toLocaleString(fr?'fr-CA':'en-CA')+t(' to ',' à ')+max.toLocaleString(fr?'fr-CA':'en-CA')+'.';
      error.textContent=str;bad.push(el.closest('label')?.querySelector('[data-label]')?.textContent||el.name);
    }else x[el.name]=n;
   }
   status.textContent='';
    if(bad.length){ready=false;bar.hidden=true;out.textContent='—';note.textContent=t('Check this field: ','Vérifiez ce champ : ')+bad[0]+'.';actions.hidden=true;return;}
   let val='',desc='';const computed=calculate(id,x);
   if(id==='groceries'){
     if(x.custody==='shared'&&x.children>0){val=t('Shared custody','Garde partagée');desc=t('Use the CRA calculator below. Each parent’s share depends on their own household.','Utilisez le calculateur de l’ARC ci-dessous. La part de chaque parent dépend de sa situation familiale.');}
     else {val=cash(computed.amount);desc=t('Federal benefit for July 2026 to June 2027. Excludes provincial payments and one-time top-ups.','Allocation fédérale de juillet 2026 à juin 2027. Les versements provinciaux et les suppléments ponctuels sont exclus.');}
   }else if(id==='province'){
     if(x.region==='other'){val=t('See your province or territory','Consultez votre province ou territoire');desc=t('The CRA calculator below includes more provincial and territorial programs.','Le calculateur de l’ARC ci-dessous couvre d’autres programmes provinciaux et territoriaux.');}
     else if(x.custody==='shared'&&x.children>0){val=t('Shared custody','Garde partagée');desc=x.region==='QC'?t('Use Retraite Québec’s Family Allowance service below to check your share.','Consultez le service Allocation famille de Retraite Québec ci-dessous pour connaître votre part.'):t('Use the CRA calculator below for your custody arrangement.','Utilisez le calculateur de l’ARC ci-dessous pour tenir compte de votre entente de garde.');}
     else {val=cash(computed.amount);desc=x.region==='QC'?t('Annual amount at the rates in effect in December 2026, using 2025 Québec income. School supplies and disability supplements are separate.','Montant annualisé selon les taux de décembre 2026 et le revenu québécois de 2025. Les suppléments pour fournitures scolaires et pour enfant handicapé sont exclus.'):t('Provincial benefit for July 2026 to June 2027. The federal Canada child benefit is separate.','Prestation provinciale de juillet 2026 à juin 2027. L’Allocation canadienne pour enfants s’y ajoute.');}
   }else if(id==='education'){
     const r=computed;val=r.amount===null?t('Check past eligibility','Vérifiez les années antérieures'):cash(r.amount);
     desc=r.kind==='bc'?t('One-time B.C. grant. The child and a parent or guardian must live in B.C. Apply through a participating RESP provider from the sixth birthday until the day before the ninth.','Subvention unique de la Colombie-Britannique. L’enfant et un parent ou tuteur doivent habiter la province. Présentez la demande auprès d’un fournisseur de REEE participant entre le sixième anniversaire et la veille du neuvième.'):
     r.kind==='qc'?t('Estimated 2026 Québec education savings incentive. Your RESP provider applies for it.','Estimation de l’incitatif québécois à l’épargne-études pour 2026. Votre fournisseur de REEE en fait la demande.'):
     r.kind==='clb'?t('Canada Learning Bond for this benefit year only. Earlier years can add to the payment. No deposit is required.','Bon d’études canadien pour cette année de prestations seulement. Des sommes d’années antérieures peuvent s’ajouter. Aucune cotisation n’est nécessaire.'):
     r.kind==='past'?t('No new annual entitlement after the benefit year the child turns 15. You can still request earlier amounts before the beneficiary turns 21.','Les droits cessent de s’accumuler après l’année de prestations des 15 ans. Vous pouvez encore demander les sommes antérieures avant le 21e anniversaire.'):
     r.kind==='old'?t('The regular application deadline is before the beneficiary’s 21st birthday.','Il faut normalement présenter la demande avant le 21e anniversaire du bénéficiaire.'):t('Contact the Canada Education Savings Program for the income cutoff for your household size.','Communiquez avec le Programme canadien pour l’épargne-études pour connaître le seuil de revenu de votre famille.');
     if(r.kind==='old')val=t('Application period ended','Période de demande terminée');
     if(r.kind==='large')val=t('Check your household’s cutoff','Vérifiez le seuil de votre famille');
   }else if(id==='workers'){
     const r=computed;val=cash(r.amount);desc=t('2025 basic benefit ','Allocation de base de 2025 : ')+cash(r.basic)+t('. Disability supplement ','. Supplément pour personnes handicapées : ')+cash(r.disability)+t('. Any advance payments already received count toward this total.','. Les avances déjà reçues sont comprises dans ce total.');
   }else if(id==='adjustment'){
     const r=computed;val=r.state==='open'?t('Within the 10-year window','Dans le délai de 10 ans'):r.state==='closed'?t('Outside the 10-year window','Délai de 10 ans dépassé'):t('Tax year still in progress','Année d’imposition à venir ou en cours');
     desc=r.state==='open'?t('The last calendar day to request a federal adjustment that could produce a refund for ', 'Pour demander une modification fédérale pouvant donner droit à un remboursement pour ')+x.year+t(' is December 31, ',', la date limite est le 31 décembre ')+r.last+'.':r.state==='closed'?t('The ordinary refund window ended December 31, ','Le délai habituel de remboursement a pris fin le 31 décembre ')+r.last+'.':t('Wait until the year has ended and the CRA has assessed the original return.','Attendez la fin de l’année et la réception de l’avis de cotisation de l’ARC.');
   }else if(id==='disability'){
     const r=computed;val=r.amount===null?t('Check the disability tax credit first','Vérifiez d’abord le crédit d’impôt'):cash(r.amount);
     desc=r.kind==='rdsp'?t('Grant ','Subvention : ')+cash(r.grant)+t('. Bond ','. Bon : ')+cash(r.bond)+t('. Deposited in the RDSP. Unused grants and bonds from earlier years are separate.','. Ces sommes sont versées au REEI. Les droits inutilisés des années précédentes sont exclus.'):r.kind==='age'?t('New grants and bonds end December 31 of the year the beneficiary turns 49. The disability tax credit has separate age rules.','Les subventions et les bons cessent le 31 décembre de l’année du 49e anniversaire. Le crédit d’impôt pour personnes handicapées a ses propres règles.'):t('The beneficiary normally needs CRA approval for the disability tax credit to receive a new RDSP grant or bond.','Le bénéficiaire doit normalement avoir droit au crédit d’impôt pour personnes handicapées pour recevoir une nouvelle subvention ou un nouveau bon dans son REEI.');
   }
   ready=true;out.textContent=val;note.textContent=desc;bv.textContent=val;actions.hidden=false;
   const d=form.dataset;const metadata={tool:d.pathEn.split('/').filter(Boolean).pop(),title:{en:d.titleEn,fr:d.titleFr},path:{en:d.pathEn,fr:d.pathFr},label:{en:d.captionEn,fr:d.captionFr}};
   if(typeof computed.amount==='number')saved={...metadata,amount:computed.amount};
   else if(id==='adjustment')saved={...metadata,text:{en:(computed.state==='open'?'Apply by December 31, ':computed.state==='closed'?'Window ended December 31, ':'Tax year not yet complete (ends in ')+(computed.state==='future'?x.year+')':computed.last),fr:(computed.state==='open'?'Demande possible jusqu’au 31 décembre ':computed.state==='closed'?'Délai échu le 31 décembre ':'Année d’imposition à venir ou en cours (')+(computed.state==='future'?x.year+')':computed.last)}};
   else saved=null;
   ss.hidden=!saved||!root.ECTBSavedTools;syncbar();
 }
 const region=form.elements.namedItem('region'),provinceCodes={'Alberta':'AB','Quebec':'QC','Ontario':'ON','British Columbia':'BC','Nunavut':'NU'};
 if(region){
  const option=document.createElement('option');option.value='';option.textContent=t('Choose a province or territory','Choisir une province ou un territoire');
  region.prepend(option);
 }
 function prefill(p){if(!region)return;if(!p){region.value='';return;}let code=provinceCodes[p]||'other';if(!Array.from(region.options).some(o=>o.value===code))code='other';region.value=code;}
 if(id==='adjustment'){let today=new Date().getFullYear();form.elements.submitted.value=String(today);form.elements.year.value=String(today-10);} prefill(root.ReaderProvince?.get());document.addEventListener('readerprovincechange',ev=>{prefill(ev.detail?.province);display();});
 const shared=new URLSearchParams(location.hash.slice(1));for(const el of els){let v=shared.get(el.name);if(v!==null&&v.length<=28&&(el.tagName!=='SELECT'||[...el.options].some(o=>o.value===v)))el.value=v;}
 root.ECTBSavedTools?.clearLegacyAddress?.();
 form.addEventListener('submit',e=>e.preventDefault());
 for(const event of ['input','change'])form.addEventListener(event,()=>display());
 form.hidden=false;display();
}
for(const form of document.querySelectorAll('form[data-benefit]'))init(form);
})(typeof window==='undefined'?globalThis:window);
