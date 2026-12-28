globalThis.ECTBCalculatorRates={"schemaVersion":1,"currency":"CAD","ratesCheckedOn":"2026-12-07","ccb_estimate":{"period":"2026-07/2027-06","incomeYear":2025,"annualUnder6":8157,"annual6To17":6883,"disabilityAnnual":3480,"thresholds":[38237,82847],"lowerReduction":[0.07,0.135,0.19,0.23],"upperReduction":[0.032,0.057,0.08,0.095],"upperBaseReduction":[3123,6022,8476,10260],"disabilityReduction":[0.032,0.057],"sources":["https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/t4114/canada-child-benefit.html","https://laws-lois.justice.gc.ca/eng/acts/I-3.3/section-122.61.html"],"sourcesFr":["https://www.canada.ca/fr/agence-revenu/services/formulaires-publications/publications/t4114/allocation-canadienne-enfants.html","https://laws-lois.justice.gc.ca/fra/lois/I-3.3/section-122.61.html"]},"cesg_estimate":{"period":"2026","basicRate":0.2,"annualRoom":500,"annualCatchUp":500,"lifetimeGrant":7200,"additionalContributionBase":500,"additionalRates":{"low":0.2,"middle":0.1,"high":0,"unknown":0},"incomeThresholds":[58523,117045],"lifetimeContribution":50000,"sources":["https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/registered-education-savings-plans-resps/canada-education-savings-programs-cesp/canada-education-savings-grant-cesg.html","https://www.canada.ca/en/employment-social-development/services/student-financial-aid/education-savings/resp/resp-promoters/bulletin/notice-2025-1114.html"],"sourcesFr":["https://www.canada.ca/fr/agence-revenu/services/impot/particuliers/sujets/regime-enregistre-epargne-etudes-reee/programmes-canadiens-epargne-etudes-pcee/subvention-canadienne-epargne-etudes-scee.html","https://www.canada.ca/fr/emploi-developpement-social/services/aide-financiere-etudiants/epargne-etudes/reee/promoteurs-reee/bulletin/avis-2025-1114.html"]},"rrsp_tax_saved":{"period":"2026","sources":["https://www.canada.ca/en/revenue-agency/services/tax/individuals/tax-rates-brackets/current-year.html","https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/","https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/payroll-deductions-t4127-payroll-deductions-formulas/t4127-jul-123rd-edition-effective-july-1-2026/t4127-jul-payroll-deductions-formulas.html","https://www.ontario.ca/page/health-premium","https://www.canada.ca/en/department-finance/programs/federal-transfers/quebec-abatement.html"],"sourcesFr":["https://www.canada.ca/fr/agence-revenu/services/impot/particuliers/taux-imposition-tranches-revenu/annee-en-cours.html","https://www.revenuquebec.ca/fr/citoyens/declaration-de-revenus/produire-votre-declaration-de-revenus/taux-dimposition/","https://www.canada.ca/fr/agence-revenu/services/formulaires-publications/retenues-paie/t4127-formules-calcul-retenues-paie-annees-precedentes/t4127-jul-123e-edition-vigueur-1er-juillet-2026/t4127-jul-formules-calcul-retenues-paie.html","https://www.ontario.ca/fr/page/contribution-sante","https://www.canada.ca/fr/ministere-finances/programmes/transferts-federaux/abattement-impot-quebec.html"]}};
globalThis.ECTBCalculatorContracts={"ccb_estimate":{"description":"Estimate federal Canada child benefit and disability supplement, July 2026 to June 2027. Uses 2025 adjusted family net income. Canada-wide, before provincial payments.","paths":{"en":"/tools/child-benefit/","fr":"/fr/outils/allocation-canadienne-pour-enfants/"},"inputSchema":{"type":"object","additionalProperties":false,"properties":{"income":{"type":"number","description":"2025 adjusted family net income (CAD) for this parent and their spouse or common-law partner.","minimum":0,"maximum":100000000},"children":{"type":"array","minItems":1,"maxItems":50,"description":"One item per eligible child living with this parent at least 40% of the time. Use the payment month’s age group.","items":{"type":"object","additionalProperties":false,"properties":{"age":{"type":"string","description":"Under 6 or age 6 through 17.","enum":["young","older"]},"care":{"type":"string","description":"full: more than 60% of the time. shared: 40–60%.","enum":["full","shared"]},"dtc":{"type":"boolean","description":"Child approved for the disability tax credit."}},"required":["age","care","dtc"]}},"language":{"type":"string","description":"Language for the result and calculator link.","enum":["en","fr"],"default":"en"},"includeShareLink":{"type":"boolean","description":"Set true when a calculator link is requested. The link opens the public page in the selected language. It contains no inputs or results.","default":false}},"required":["income","children"]},"example":{"income":65000,"children":[{"age":"young","care":"full","dtc":false},{"age":"older","care":"full","dtc":false}]},"outputSchema":{"type":"object","properties":{"calculator":{"const":"ccb_estimate"},"period":{"type":"string"},"currency":{"const":"CAD"},"estimate":{"const":true},"ratesCheckedOn":{"type":"string","format":"date"},"sources":{"type":"array","minItems":1,"items":{"type":"string","format":"uri"}},"page":{"type":"string","format":"uri"},"assumptions":{"type":"string"},"amounts":{"type":"object","required":["annualBasic","annualDisabilitySupplement","annualTotal","monthlyEquivalent"],"properties":{"annualBasic":{"type":"number","minimum":0},"annualDisabilitySupplement":{"type":"number","minimum":0},"annualTotal":{"type":"number","minimum":0},"monthlyEquivalent":{"type":"number","minimum":0}},"additionalProperties":false},"paymentFrequency":{"enum":["none","single-payment","monthly"]},"shareLink":{"type":"string","format":"uri","description":"Same clean public URL as page, without inputs or results.","enum":["https://everycanadiantaxbreak.com/tools/child-benefit/","https://everycanadiantaxbreak.com/fr/outils/allocation-canadienne-pour-enfants/"]}},"required":["calculator","period","currency","estimate","ratesCheckedOn","sources","page","assumptions","amounts","paymentFrequency"],"additionalProperties":false}},"rrsp_tax_saved":{"description":"Estimate 2026 income tax saved by an eligible RRSP or FHSA deduction. Enter your own deductible amount.","paths":{"en":"/tools/rrsp-fhsa/","fr":"/fr/outils/reer-celiapp/"},"inputSchema":{"type":"object","additionalProperties":false,"properties":{"taxable":{"type":"number","description":"2026 taxable income before the deduction, assuming equal net income.","minimum":0,"maximum":100000000},"deduction":{"type":"number","description":"Eligible deduction you can claim in 2026.","minimum":0,"maximum":100000000},"region":{"type":"string","description":"Where the person lives on December 31. Use CA for the federal portion alone.","enum":["CA","AB","BC","MB","NB","NL","NT","NS","NU","ON","PE","QC","SK","YT"]},"account":{"type":"string","description":"Account for the deductible contribution.","enum":["rrsp","fhsa"],"default":"rrsp"},"language":{"type":"string","description":"Language for the result and calculator link.","enum":["en","fr"],"default":"en"},"includeShareLink":{"type":"boolean","description":"Set true when a calculator link is requested. The link opens the public page in the selected language. It contains no inputs or results.","default":false},"employment":{"type":"number","minimum":0,"maximum":100000000,"description":"Optional Ontario employment income, to estimate LIFT. Supply together with otherFamily."},"otherFamily":{"type":"number","minimum":0,"maximum":100000000,"description":"Optional other adjusted family net income for Ontario LIFT. Supply with employment. Enter 0 for a single person."}},"required":["taxable","deduction","region"]},"example":{"taxable":120000,"deduction":10000,"region":"ON","account":"rrsp"},"outputSchema":{"type":"object","properties":{"calculator":{"const":"rrsp_tax_saved"},"period":{"type":"string"},"currency":{"const":"CAD"},"estimate":{"const":true},"ratesCheckedOn":{"type":"string","format":"date"},"sources":{"type":"array","minItems":1,"items":{"type":"string","format":"uri"}},"page":{"type":"string","format":"uri"},"assumptions":{"type":"string"},"amounts":{"type":"object","required":["incomeTaxSaved","deductionApplied","taxableAfter"],"properties":{"incomeTaxSaved":{"type":"number","minimum":0},"deductionApplied":{"type":"number","minimum":0},"taxableAfter":{"type":"number","minimum":0}},"additionalProperties":false},"shareLink":{"type":"string","format":"uri","description":"Same clean public URL as page, without inputs or results.","enum":["https://everycanadiantaxbreak.com/tools/rrsp-fhsa/","https://everycanadiantaxbreak.com/fr/outils/reer-celiapp/"]}},"required":["calculator","period","currency","estimate","ratesCheckedOn","sources","page","assumptions","amounts"],"additionalProperties":false}},"cesg_estimate":{"description":"Estimate federal Canada Education Savings Grant paid into one child’s RESP on eligible 2026 deposits.","paths":{"en":"/tools/resp-grant/","fr":"/fr/outils/subvention-reee/"},"inputSchema":{"type":"object","additionalProperties":false,"properties":{"deposit":{"type":"number","description":"Total across this child’s RESPs for the period selected.","minimum":0,"maximum":50000},"frequency":{"type":"string","description":"Annual contribution, or monthly contribution made 12 times.","enum":["annual","monthly"],"default":"annual"},"band":{"type":"string","description":"Adjusted family income used for the additional grant. low: ≤58,523; middle: >58,523 through 117,045; high: >117,045. unknown estimates basic CESG only.","enum":["unknown","low","middle","high"],"default":"unknown"},"elig":{"type":"string","description":"Age at the end of 2026. young: through 15; teen: 16 or 17; over: 18+.","enum":["young","teen","over"]},"history":{"type":"string","description":"At age 16 or 17, did the child meet a prior contribution test? Required for teen.","enum":["yes","no","unknown"],"default":"unknown"},"carry":{"type":"number","description":"Unused basic grant room (grant dollars) from prior years.","minimum":0,"maximum":7200,"default":0},"prior":{"type":"number","description":"Total CESG already received across all this child’s RESPs before 2026.","minimum":0,"maximum":7200,"default":0},"language":{"type":"string","description":"Language for the result and calculator link.","enum":["en","fr"],"default":"en"},"includeShareLink":{"type":"boolean","description":"Set true when a calculator link is requested. The link opens the public page in the selected language. It contains no inputs or results.","default":false}},"required":["deposit","elig"]},"example":{"deposit":2500,"frequency":"annual","band":"low","elig":"young","carry":0,"prior":0},"outputSchema":{"type":"object","properties":{"calculator":{"const":"cesg_estimate"},"period":{"type":"string"},"currency":{"const":"CAD"},"estimate":{"const":true},"ratesCheckedOn":{"type":"string","format":"date"},"sources":{"type":"array","minItems":1,"items":{"type":"string","format":"uri"}},"page":{"type":"string","format":"uri"},"assumptions":{"type":"string"},"amounts":{"type":"object","required":["annualContributions","federalGrant","totalAdded"],"properties":{"annualContributions":{"type":"number","minimum":0},"federalGrant":{"type":"number","minimum":0},"totalAdded":{"type":"number","minimum":0}},"additionalProperties":false},"ageAndHistoryEligible":{"type":"boolean"},"lifetimeGrantCapApplied":{"type":"boolean"},"shareLink":{"type":"string","format":"uri","description":"Same clean public URL as page, without inputs or results.","enum":["https://everycanadiantaxbreak.com/tools/resp-grant/","https://everycanadiantaxbreak.com/fr/outils/subvention-reee/"]}},"required":["calculator","period","currency","estimate","ratesCheckedOn","sources","page","assumptions","amounts","ageAndHistoryEligible","lifetimeGrantCapApplied"],"additionalProperties":false}}};
/* Calculator implementations used by the site, the downloadable CLI and the local MCP adapter. */
(function(root){
'use strict';
const node=typeof module!=='undefined'&&module.exports;
const rates=root.ECTBCalculatorRates||(node&&require('../data/calculator-rates.json'));
const contracts=root.ECTBCalculatorContracts||(node&&require('../data/calculator-contracts.json'));
const engine=root.ECTBEstimate||(node&&require('./entry_estimate_engine.js'));
const good=(n,max=1e8)=>Number.isFinite(n)&&n>=0&&n<=max;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const c=rates.ccb_estimate,s=rates.cesg_estimate;
function household(income,children){
 if(!children.length)return [0,0];
 const i=Math.min(4,children.length)-1,young=children.filter(k=>k.age==='young').length,dtc=children.filter(k=>k.dtc).length;
 const gross=c.annualUnder6*young+c.annual6To17*(children.length-young);
 const [t,u]=c.thresholds;
 const reduction=income<=u?c.lowerReduction[i]*Math.max(0,income-t):c.upperBaseReduction[i]+c.upperReduction[i]*(income-u);
 return [Math.max(0,gross-reduction),Math.max(0,dtc*c.disabilityAnnual-Math.max(0,income-u)*c.disabilityReduction[dtc===1?0:1])];
}
function child(income,children){
 if(!good(income)||!Array.isArray(children)||!children.every(k=>k&&['young','older'].includes(k.age)&&['full','shared'].includes(k.care)&&typeof k.dtc==='boolean'))return null;
 const all=household(income,children),full=household(income,children.filter(k=>k.care==='full')),basic=(all[0]+full[0])/2,disability=(all[1]+full[1])/2;
 return {basic,disability,year:basic+disability,month:(basic+disability)/12};
}
function resp(deposit,freq,band,age,history,carry,prior){
 if(!good(deposit,s.lifetimeContribution)||!good(carry,s.lifetimeGrant)||!good(prior,s.lifetimeGrant)||!['annual','monthly'].includes(freq)||!own(s.additionalRates,band)||!['young','teen','over'].includes(age))return null;
 const total=deposit*(freq==='monthly'?12:1);
 if(total>s.lifetimeContribution||age==='teen'&&!['yes','no'].includes(history))return null;
 const eligible=age!=='over'&&(age!=='teen'||history==='yes');
 const grant=eligible?Math.min(total*s.basicRate,s.annualRoom+Math.min(s.annualCatchUp,carry)):0;
 const extra=eligible?Math.min(total,s.additionalContributionBase)*s.additionalRates[band]:0;
 const paid=Math.min(s.lifetimeGrant-prior,grant+extra);
 return {total,paid,withGrant:total+paid,limited:paid<grant+extra,eligible};
}
const regions={CA:'',AB:'Alberta',BC:'British Columbia',MB:'Manitoba',NB:'New Brunswick',NL:'Newfoundland and Labrador',NT:'Northwest Territories',NS:'Nova Scotia',NU:'Nunavut',ON:'Ontario',PE:'Prince Edward Island',QC:'Quebec',SK:'Saskatchewan',YT:'Yukon'};
function read(schema,v,path){
 const fail=reason=>{throw new Error(path+' '+reason);};
 if(schema.type==='object'){
  if(!v||Array.isArray(v)||typeof v!=='object')fail('must be a JSON object.');
  for(const k of Object.keys(v))if(!own(schema.properties,k))fail('contains an unknown field. Read the input schema.');
  const out={};
  for(const [k,p] of Object.entries(schema.properties)){
   if(own(v,k))out[k]=read(p,v[k],path+'.'+k);
   else if(schema.required.includes(k))fail('requires '+k+'.');
   else if(own(p,'default'))out[k]=p.default;
  }
  return out;
 }
 if(schema.type==='array'){
  if(!Array.isArray(v)||v.length<schema.minItems||v.length>schema.maxItems)fail('must contain '+schema.minItems+' to '+schema.maxItems+' items.');
  if(schema.uniqueItems&&new Set(v).size!==v.length)fail('contains repeated items.');
  return v.map((el,i)=>read(schema.items,el,path+'['+i+']'));
 }
 if((schema.type==='number'||schema.type==='integer')&&(!Number.isFinite(v)||v<schema.minimum||v>schema.maximum||schema.type==='integer'&&!Number.isInteger(v)))fail('must be a number from '+schema.minimum+' to '+schema.maximum+'.');
 if(schema.type==='string'&&(!schema.enum.includes(v)))fail('must be one of '+schema.enum.join(', ')+'.');
 if(schema.type==='boolean'&&typeof v!=='boolean')fail('must be true or false.');
 return v;
}
const money=new Intl.NumberFormat('en-CA',{useGrouping:false,minimumFractionDigits:2,maximumFractionDigits:2});const cad=n=>Number(money.format(n));
const origin='https://everycanadiantaxbreak.com';
function estimate(name,args){
 if(!own(contracts,name))throw new Error('Unknown calculator. Run --schema for the list.');
 const contract=contracts[name],a=read(contract.inputSchema,args,'input'),fr=a.language==='fr';
 const result={calculator:name,period:rates[name].period,currency:'CAD',estimate:true,ratesCheckedOn:rates.ratesCheckedOn,sources:fr?rates[name].sourcesFr:rates[name].sources,page:origin+contract.paths[a.language]};
 if(contract.engineKey){
  const key=contract.engineKey,planning=root.ECTBPlanning,benefits=root.BenefitTools;
  result.assumptions=contract.scope[a.language];
  const fields=Object.fromEntries(Object.entries(a).filter(([k])=>!['language','includeShareLink'].includes(k)));
  const ask=(...keys)=>{for(const k of keys)if(!own(fields,k))throw new Error('This scenario requires '+k+'.');};
  const reject=(...keys)=>{for(const k of keys)if(own(fields,k))throw new Error(k+' does not apply to this scenario.');};
  if(key==='income'){
   const reg=regions[a.region],on={};
   if(own(a,'employment')||own(a,'otherFamily')){
    if(a.region!=='ON')throw new Error('The employment and otherFamily fields apply to Ontario only.');
    ask('employment','otherFamily');Object.assign(on,{employment:a.employment,otherFamily:a.otherFamily});
   }
   const t=engine.taxes(reg,a.income,on),next=engine.taxes(reg,a.income+1,on);
   result.result={incomeTax:cad(t.total),federalTax:cad(t.federal),provincialTax:cad(t.provincial),marginalRatePercent:cad((next.total-t.total)*100),averageRatePercent:a.income?cad(t.total/a.income*100):null,surtax:cad(t.surtax),healthPremium:cad(t.health),ontarioLIFT:cad(t.lift)};
  }else if(key==='tfsa'){
   const r=planning.tfsa(a.birth,a.contributions,a.withdrawals,a.nonresident);
   if(!r)throw new Error(fr?'Vérifiez votre année de naissance et vos années de résidence. Seuls les retraits effectués au plus tard en 2025 comptent.':'Check birth year, residency and transactions. Only withdrawals through 2025 count.');
   result.result={contributionRoom:cad(r.room),excess:cad(r.excess),annualLimitsEarned:cad(r.limits),nonresidentIn2026:r.nonresident};
  }else if(key==='oas'){
   if(a.split)ask('partner','partneroas','pension','share');else reject('partner','partneroas','pension','share');
   const r=planning.oas(a.income,a.benefit,a.split,a.partner,a.partneroas,a.pension,a.share);
   result.result={yourRecovery:cad(r.yours),partnerRecovery:cad(r.theirs),combinedRecovery:cad(r.total),beforeSplitting:cad(r.before),recoveryDecrease:cad(r.difference),pensionTransferred:cad(r.transfer)};
  }else if(key==='accounts'){
   if(a.goal==='home')ask('room','hbp');else reject('room','hbp');
   const r=planning.accounts(a.goal,a.budget,a.today,a.later,a.years,a.growth,a.room,a.hbp);
   result.result={tfsaWithdrawal:cad(r.tfsa),afterTaxRrspWithdrawal:cad(r.rrsp),qualifyingHomeWithdrawal:r.home===null?null:cad(r.home),fhsaContribution:cad(r.fhsa),grossDeductibleContribution:cad(r.gross),separateHomeBuyersPlanWithdrawal:a.goal==='home'?cad(r.hbp):null};
  }else{
   const rules=benefits.contract[key];
   for(const [k,[when]] of Object.entries(rules)){
    if(!when)continue;const relevant=when.split('|').every(x=>{const [f,vs]=x.split('=');return vs.split(',').includes(a[f]);});
    if(relevant)ask(k);else reject(k);
   }
   const r=benefits.calculate(key,fields);result.result={...r};
   if(key==='adjustment'){result.result.lastCalendarDate=r.last+'-12-31';delete result.result.amount;}
   if(key==='province')result.period=a.region==='QC'?'2026':a.region==='other'?'See provincial or territorial authority':'2026-07/2027-06';
   if(key==='education')result.period=a.program==='CLB'?'2026-07/2027-06':a.program==='QC'?'2026':'One-time BCTESG';
   const notes={
    shared:['Shared custody requires a separate calculation for each household. Check the official calculator linked in the sources.','En garde partagée, il faut un calcul distinct par ménage. Consultez le calculateur officiel dans les sources.'],
    other:['This province or territory is outside the tool’s coverage.','Cette province ou ce territoire ne fait pas partie des régions couvertes.'],
    approval:['Check federal disability tax credit approval before estimating this grant or bond.','Vérifiez l’admissibilité fédérale au crédit pour personnes handicapées avant d’estimer la subvention ou le bon.'],
    large:['Ask the Canada Education Savings Program for the income cutoff for this family size.','Vérifiez le plafond applicable à cette taille de famille auprès du Programme canadien pour l’épargne-études.'],
    past:['Check unpaid entitlements from earlier years before the beneficiary turns 21.','Vérifiez les droits inutilisés d’années antérieures avant le 21e anniversaire du bénéficiaire.'],
    old:['The regular application period ended at the beneficiary’s 21st birthday.','La période habituelle de demande a pris fin au 21e anniversaire du bénéficiaire.']};
   if(r.amount===null&&notes[r.kind])result.result.message=notes[r.kind][fr?1:0];
  }
 }else if(name==='ccb_estimate'){
  const r=child(a.income,a.children);result.amounts={annualBasic:cad(r.basic),annualDisabilitySupplement:cad(r.disability),annualTotal:cad(r.year),monthlyEquivalent:cad(r.month)};
  result.paymentFrequency=r.month===0?'none':r.month<20?'single-payment':'monthly';
  result.assumptions=fr?'Montants fédéraux seulement. Même revenu, garde, admissibilité et groupe d’âge durant les 12 mois. Pour la garde partagée, on utilise le revenu familial de ce parent.':'Federal amounts only. Assumes eligibility, income, custody and age groups remain the same for 12 months. Shared custody uses this parent’s own household income.';
 }else if(name==='rrsp_tax_saved'){
  const region=regions[a.region],ont={};
  if(own(a,'employment')||own(a,'otherFamily')){
   if(a.region!=='ON'||!own(a,'employment')||!own(a,'otherFamily'))throw new Error('For Ontario LIFT, give region ON plus both employment and otherFamily. Enter 0 if applicable.');
   Object.assign(ont,{employment:a.employment,otherFamily:a.otherFamily});
  }
  const r=engine.calc('deduct',region,a.deduction,a.taxable,null,ont);if(!r)throw new Error('Invalid deduction scenario.');
  result.amounts={incomeTaxSaved:cad(r.value),deductionApplied:cad(r.used),taxableAfter:cad(Math.max(0,a.taxable-r.used))};
  result.assumptions=fr?'Résidence au Canada toute l’année. Revenu net égal au revenu imposable. La déduction doit être admissible. Sont exclus les retenues à la source, les variations de prestations et la plupart des crédits personnels.':'Full-year Canadian resident, equal net and taxable income, eligible deduction. Excludes withholding, changes to benefits and most personal credits.';
  if(region==='Ontario')result.assumptions+=' '+(fr?'Comprend la surtaxe, la contribution-santé et la réduction de base de l’Ontario.':'Includes Ontario surtax, health premium and basic tax reduction.')+' '+(own(ont,'employment')?(fr?'Le crédit ontarien pour les travailleurs à faible revenu est estimé.':'Ontario LIFT is estimated.'):(fr?'Le crédit ontarien pour les travailleurs à faible revenu est exclu.':'Ontario LIFT is excluded.'));
 }else{
  const r=resp(a.deposit,a.frequency,a.band,a.elig,a.history,a.carry,a.prior);
  if(!r)throw new Error(a.elig==='teen'&&a.history==='unknown'?'history must be yes or no at age 16 or 17.':'Annual contributions across the child’s RESPs cannot exceed CAD 50,000.');
  result.amounts={annualContributions:cad(r.total),federalGrant:cad(r.paid),totalAdded:cad(r.withGrant)};
  Object.assign(result,{ageAndHistoryEligible:r.eligible,lifetimeGrantCapApplied:r.limited});
  result.assumptions=fr?'Cotisations admissibles dans les limites du bénéficiaire. Exclut les subventions provinciales et le Bon d’études canadien. Le revenu inconnu donne la subvention de base seulement.':'Assumes eligible contributions within this child’s remaining room. Excludes provincial grants and the Canada Learning Bond. Unknown income gives the basic grant only.';
 }
 if(a.includeShareLink)result.shareLink=result.page;
 return result;
}
const api={child,resp,estimate,contracts,rates,regions};
root.ECTBCalculators=api;if(node)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
