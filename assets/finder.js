/* The finder makes no network requests. Province and checklist are the only
   shared preferences. A fragment is generated only when the visitor asks. */
(() => {
'use strict';
const many=x=>Array.isArray(x)?x:x?[x]:[];
const included=(r,year=2026)=>{
  const y=String(r.year||'');
  const range=/(20\d{2})\s*(?:[–—-]|to)\s*(20\d{2})/.exec(y);
  return !/^(?:proposed|expired|repealed|withdrawn)$/i.test(r.status||'') &&
    (y.includes(String(year)) || range&&Number(range[1])<=year&&year<=Number(range[2]) || /current guidance/i.test(y) ||
      (/20(?:24|25)\s*[–-]\s*(?:20)?(?:26|27)/.test(y)));
};
const conditions = {
 employment:'You worked for an employer.',
 kids:'You care for a child under 18. Check who usually looks after the child and what changes if you share care.',
 tuition:'You paid tuition. Check the tuition slip from your school to see what counts.',
 medical:'You paid costs insurance did not cover. Only certain costs and dates count.',
 gift:'You said you gave to a registered charity and have a receipt.',
 business:'You worked for yourself. Check whether you paid the costs this rule covers.',
 move:'You moved for work or school. The new home must generally be at least 40 km closer by the shortest usual public route.',
 rent:'You paid rent. Check the local rules on income, dates and the type of home.',
 home:'You bought a first home. Check who owned the home and when you moved in.',
 savings:'Your savings goal matches this account. Check who can open it and how much you can put in.',
 income:'The amount depends on how much you made. Some payments use last year’s tax return.',
 senior:'Your age may fit. Your income or the type of pension may also matter.',
 care:'You support a family member. Check the rules for their age, needs and income.',
 health:'A long-term condition can qualify. Approval depends on its effects and the program’s rules.',
 basic:'If you lived in Canada all year, your tax software usually includes this for you.',
 activities:'Did you pay to register a child for a class or activity? Check the child’s age, which activities count and the receipt before claiming.',
 northern:'Your territory is a reason to check. You generally need to have lived in a listed zone for at least six months in a row.',
 territorial:'Check where you lived at the end of the year and which income counts on the territorial return. Your residence today alone is not enough.',
 dependants:'If you supported a child in your home while you had no spouse or partner, check the rules on shared claims and support payments.',
};
const globalValues={
 'canada-employment-amount': {max:1501*.14, reason:'This is for pay from a job in 2026. It can only lower the federal tax you owe.'},
 'home-buyers-amount': {max:10000*.14,reason:'For a qualifying purchase in 2026. If you bought together, you share the limit.'}
};
const MONEY=new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD',maximumFractionDigits:0});
const money=n=>MONEY.format(n);
function match(records,p={}){
 const picked=new Map(),has=(name,id)=>many(p[name]).includes(id), region=p.region||'';
 const family=has('household','kids')||has('events','baby'), partner=has('household','partner'),worker=has('work','employee'),business=has('work','business')||has('events','start');
 const senior=['65to69','70to71','72plus'].includes(p.age)||((!p.age||p.age==='unsure')&&has('events','65'));
 const modest=['under20','20to35','35to50','under30','30to60'].includes(p.income),unknown=!p.income||p.income==='unsure', modestOrUnknown=modest||unknown;
 const middle=['50to75','60to100','75to100'].includes(p.income), extraHigh=['100to150','over150'].includes(p.income), childSaver=has('saving','education'),owns=p.home==='own',rents=p.home==='rent';
 const priorYearChanged=has('events','prior')||has('events','job')||has('events','separated_divorced')||has('events','widowed');
 const add=(ids,g,why)=>{for(const id of ids.split(' ')){if(!id||picked.has(id))continue;picked.set(id,{g,why:conditions[why]||why});}};
 // First matching rule establishes rank. Confirmed life events and child benefits
 // outrank routine credits, broad income screens and unconfirmed expenses.
 if(family)add('canada-child-benefit','likely','You care for a child under 18. Check your CRA child benefit notice first. If that child is missing, apply.');
 if(has('events','buy'))add('first-time-home-buyers-gst-hst-rebate home-buyers-amount quebec-tax-credit-for-access-to-homeownership ontario-land-transfer-tax-refund-for-first-time-buyers b-c-property-transfer-tax-exemption-for-first-time-buyers p-e-i-transfer-tax-exemption-for-first-time-buyers','check','home');
 if(p.disability==='yes')add('disability-tax-credit','check','health');
 if(has('events','tuition'))add('federal-tuition-amount','likely','tuition');
 if(has('events','gift'))add('charitable-donations-and-gifts','likely','gift');
 if(has('events','medical'))add('medical-expense-tax-credit','check','medical');
 if(has('events','move'))add('moving-expenses-for-work-or-study','check','move');
 if(has('work','stockOptions'))add('employee-stock-option-deduction','check','Check your T4 for a stock option deduction. The taxable benefit and the deduction are different amounts.');
 if(has('work','reservePay'))add('indian-act-section-87-tax-exemption','check','Check whether you are registered or entitled to register under the Indian Act and how your job connects to a reserve.');
 if(senior){
  add('old-age-security-pension-oas','check','Check your Service Canada letter and the years you lived in Canada after age 18.');
  if(modestOrUnknown || priorYearChanged || (p.income==='50to75' && (partner||!has('household','alone'))))add('guaranteed-income-supplement-gis','check','If you receive Old Age Security, check the income limit for your household.');
 }

 if(family && modestOrUnknown)add('ontario-child-benefit b-c-family-benefit alberta-child-and-family-benefit new-brunswick-child-tax-benefit northwest-territories-child-benefit nunavut-child-benefit p-e-i-child-benefit','check','Check the provincial or territorial share on your child benefit notice. Your 2025 income and the number of children count.');
 if(rents)add('quebec-solidarity-tax-credit manitoba-renters-affordability-tax-credit','check','rent');
 if(childSaver)add('canada-education-savings-grant registered-education-savings-plan-resp quebec-education-savings-incentive-qesi','check','You are saving for a child. Check which grants your RESP provider can request.');
 if((worker||business) && (modestOrUnknown || (p.income==='50to75' && (partner||family||region==='Nunavut'))) && (p.age!=='under18'||family||partner))add('canada-workers-benefit','check','income');
 if(owns && senior && !extraHigh && p.income!=='75to100' && p.income!=='60to100')add('ontario-senior-homeowners-property-tax-grant','check','Check your age, 2025 income and property tax paid for your main home on your 2025 Ontario return.');
 if(['70to71','72plus'].includes(p.age) && has('events','medical') && !extraHigh && p.income!=='75to100')add('ontario-seniors-care-at-home-tax-credit','check','Was either partner 70 or older by December 31, 2026? Check the part of your medical costs that Ontario counts.');
 if(rents && !extraHigh)add('b-c-renters-tax-credit','check','rent');
 if((rents||owns) && !extraHigh)add('ontario-energy-and-property-tax-credit','check','Check your 2025 housing costs and your Ontario Trillium Benefit notice.');
 if(family && !extraHigh)add('ontario-child-benefit b-c-family-benefit alberta-child-and-family-benefit new-brunswick-child-tax-benefit northwest-territories-child-benefit nunavut-child-benefit p-e-i-child-benefit','check','Your 2025 return and how many children you care for set the provincial share of your child benefit.');
 if(family && (worker||business||has('work','student')))add('child-care-expenses ontario-childcare-access-and-relief-from-expenses-credit quebec-childcare-expense-tax-credit','check','Did you pay for child care so you or your partner could work or study? Check your receipts.');
 if(worker)add('canada-employment-amount','auto','employment');
 if(has('events','medical')){
  if(modestOrUnknown && (worker||business))add('refundable-medical-expense-supplement quebec-refundable-tax-credit-for-medical-expenses','check','medical');
 }
  if((rents||owns) && (family||partner||senior||['25to49','50to64','unsure'].includes(p.age)||!p.age||!has('household','alone')))add('quebec-shelter-allowance','check','You or your spouse must have a dependent child or be 50 or older by September 30, 2027. Your income, housing costs and savings also affect eligibility.');
 if(owns)add('b-c-home-owner-grant','check','If you live in the home you own, check whether you applied for this year’s grant.');
 if(owns && (family||senior||p.disability==='yes'||has('events','widowed')||p.age==='50to64'))add('b-c-property-tax-deferment','check','This is a loan with interest. Check the rules for owners aged 55 or older, surviving spouses, people with disabilities or families supporting a child.');
 if(has('events','buy'))add('saskatchewan-first-time-home-buyers-tax-credit','check','Did you buy the home in Saskatchewan? Check both the provincial and federal home buyers’ amounts.');
 if(!partner && !has('household','other') && (has('household','alone')||family) && (rents||owns))add('quebec-amount-for-a-person-living-alone','check','If you paid for your own home all year, check who lived with you, including any adult children.');
 if((modest||p.income==='50to75'||priorYearChanged) && (p.age!=='under18'||family||partner))add('quebec-grocery-and-energy-payment','check','Check whether you got the solidarity credit for July 2025 to June 2026. Look for a separate payment from Quebec.');
 if(owns)add('manitoba-homeowners-affordability-tax-credit','check','Check the property tax on your home and whether you must apply.');
 if(has('events','buy')){
  add('home-buyers-amount b-c-property-transfer-tax-exemption-for-first-time-buyers ontario-land-transfer-tax-refund-for-first-time-buyers p-e-i-transfer-tax-exemption-for-first-time-buyers quebec-home-buyers-tax-credit quebec-tax-credit-for-access-to-homeownership first-time-home-buyers-gst-hst-rebate','check','home');
 }
 if(business)add('home-workspace-for-the-self-employed business-use-of-a-personal-vehicle business-accounting-and-legal-fees gst-hst-input-tax-credits','check','business');
 if(worker)add('union-dues-and-mandatory-professional-fees','check','If you paid dues for your job, check your pay slip and any receipt.');
 // Household net income is not adjusted family net income; use it for triage only.
 if((worker||business) && (modestOrUnknown || (partner&&p.income==='50to75')) && (p.age!=='under18'||family||partner)){
   add('quebec-work-premium','check','income');
   if(worker)add('ontario-lift-credit','check','income');
 }
 if((p.age!=='under18'||family||partner) && (modest || p.income==='50to75' || p.income==='60to100' || (family&&p.income==='75to100') || (priorYearChanged&&p.income&&p.income!=='unsure')))add('canada-groceries-and-essentials-benefit','check','Check the income on your 2025 return. It sets the grocery payments for July 2026 to June 2027.');
 if(modest && (p.age!=='under18'||family||partner)){
  add('new-brunswick-harmonized-sales-tax-credit nova-scotia-affordable-living-tax-credit','check','income');
 }
 if(has('work','student') && !has('events','tuition'))add('federal-tuition-amount','check','You studied. Check if you paid eligible tuition or have unused tuition from an earlier year.');
 if(has('work','student'))add('government-student-loan-interest','check','Check if you paid interest on an eligible government student loan.');
 if(senior){
  add('age-amount-for-people-65-and-older','check','senior');
  if(owns)add('nova-scotia-property-tax-rebate-for-seniors','check','senior');
  if(['70to71','72plus'].includes(p.age))add('quebec-home-support-services-for-seniors','check','senior');
  if(['70to71','72plus'].includes(p.age))add('quebec-senior-assistance-tax-credit','check','senior');
 }
 if(has('work','pension')){
  add('pension-income-amount','check','senior'); if(partner)add('pension-income-splitting','check','senior');
 }
 if(p.disability==='yes'){
  add('disability-tax-credit','check','health');
  if(!(has('household','alone')&&(senior||p.age==='under18')))add('canada-disability-benefit-for-adults','check','An adult aged 18–64 must qualify in their own right, including approval for the disability tax credit.');
  if(family)add('child-disability-benefit','check','health');
 }
 if(p.care==='yes'){
  add('caregiver-amount-for-a-partner-or-eligible-adult-dependant caregiver-amount-for-another-adult-relative quebec-tax-credit-for-caregivers manitoba-primary-caregiver-tax-credit northwest-territories-caregiver-amount','check','care');
  if(family)add('caregiver-amount-for-a-child-under-18','check','care');
 }
 if(has('saving','home') && p.age!=='under18' && p.age!=='72plus')add('first-home-savings-account-fhsa rrsp-home-buyers-plan','check','savings');
 if(has('saving','retirement') && p.age!=='72plus')add('rrsp-contribution-deduction','check','savings');
 if(childSaver){
  add('registered-education-savings-plan-resp canada-education-savings-grant quebec-education-savings-incentive-qesi','check','savings');
  if(modestOrUnknown || p.income==='50to75')add('canada-learning-bond','check','savings');
 }
 if(has('saving','general') && p.age!=='under18')add('tax-free-savings-account-tfsa','check','savings');
 // These are questions to investigate. Household composition, income bands and
 // medical spending do not establish a specific diagnosis, occupation or receipt.
 if(has('household','kids')){
  add('nova-scotia-childrens-sports-and-arts-tax-credit p-e-i-childrens-wellness-tax-credit quebec-tax-credit-for-childrens-activities yukon-childrens-arts-amount yukon-childrens-fitness-tax-credit','check','activities');
  if(p.income!=='over150')add('saskatchewan-active-families-benefit','check','If you paid sports, arts or recreation fees for your child, check your receipt and the income limit on the Saskatchewan form.');
  add('newfoundland-and-labrador-physical-activity-tax-credit','check','If you paid for a qualifying physical activity for yourself or your family, check the program and the registration receipt.');
 }
 if(family && !partner)add('amount-for-an-eligible-dependant','check','dependants');
 if(partner && modest)add('spouse-or-common-law-partner-amount','check','If you supported a spouse or partner with very little income, check their own net income on their tax return.');
 if(family)add('nunavut-amount-for-young-children','check','Was a child under six during the year and usually living with you at year-end? Check who in your family can claim.');
 if(has('work','student')||has('events','tuition'))add('saskatchewan-graduate-retention-program','check','If you finished an approved program and live in Saskatchewan, check your graduation date and your graduate retention certificate.');
 if(has('events','tuition')){
  add('tuition-transfer-to-a-parent-or-grandparent','check','If you have tuition left from this year after using what you need, check whether a parent or grandparent could use some.');
  if(['25to49','50to64'].includes(p.age))add('canada-training-credit','check','Check the training credit limit on your last CRA notice. Your fees and your age at year-end must also meet the rules.');
 }
 if(senior){
  add('newfoundland-and-labrador-seniors-benefit','check','Check the income on your 2025 return and your partner’s, if any. The CRA uses that year to set these payments.');
  if(owns)add('alberta-seniors-property-tax-deferral','check','If you own enough of your main home, you may be able to borrow against it for property taxes. You repay the loan with interest.');
  if(owns)add('new-brunswick-seniors-home-renovation-tax-credit','check','Did you pay for lasting work that makes a home safer or easier to use for an older person? Check the cost and who the home is for.');
  if(worker||business)add('quebec-career-extension-tax-credit','check','Did you earn enough from eligible work after turning 65? Check the age, work-pay and income rules on your Quebec return.');
  if(['70to71','72plus'].includes(p.age) && has('events','medical'))add('quebec-independent-living-tax-credit-for-seniors','check','If you paid for listed equipment to help you live at home or a stay in a rehab unit, check which costs count.');
 }
 if((senior||p.disability==='yes') && owns)add('home-accessibility-tax-credit','check','If you made lasting changes to help someone age 65 or older, or someone approved for the disability tax credit, get around your home safely, check the costs.');
 if(p.disability==='yes'){
  if(!(has('household','alone')&&(senior||p.age==='under18')))add('newfoundland-and-labrador-disability-benefit','check','Check for a member of your household aged 18 to 64 with CRA disability credit approval. The province also checks income.');
  if(p.care==='yes')add('unused-disability-amount-from-a-dependant','check','If a relative relies on you for basic needs and has CRA approval, check whether they have part of their disability credit left to transfer.');
  if(worker||business||has('work','student'))add('disability-supports-for-work-or-school','check','If you personally paid for disability supports so you could work or study, check which costs qualify.');
  if((has('saving','general')||childSaver||has('saving','retirement')) && !(has('household','alone')&&(['50to64','65to69','70to71','72plus'].includes(p.age))))add('rdsp-disability-savings-grant-and-bond','check','Is the savings plan for someone with CRA disability credit approval? Check their age and income. Grants and bonds stop after the year they turn 49.');
 }
 if(owns)add('quebec-solidarity-tax-credit','check','If you owned your home in Quebec, check the number on your municipal tax bill. Income and your situation on December 31 of the base year matter.');
 if(modest && !rents && !owns && p.age!=='under18')add('quebec-solidarity-tax-credit','check','You may qualify for the sales tax part even if you do not pay rent or own a home. Check income, age and Quebec residence for the payment year.');
 if(region==='Northwest Territories'||region==='Nunavut')add('northwest-territories-cost-of-living-tax-credit nunavut-cost-of-living-tax-credit','check','territorial');
 if(['Northwest Territories','Nunavut','Yukon'].includes(region))add('northern-residents-deductions','check','northern');
 if(region==='Prince Edward Island' && p.age!=='under18')add('p-e-i-essentials-benefit','check','Check whether you were at least 19 and lived in P.E.I. at the start of the payment quarter. Higher income does not always rule this out.');
 if(business){
  add('cpp-or-qpp-contributions-on-self-employment-income','check','If your self-employed income required pension plan payments, your tax software can work out the tax relief on those payments.');
  if(has('events','start'))add('gst-hst-small-supplier-threshold','check','Check whether your business needs to register for GST/HST. Sales and the kind of business matter, not just what you kept as profit.');
  if(region==='Quebec')add('quebec-parental-insurance-premiums-on-self-employment-income','check','If you paid Quebec parental insurance premiums on self-employed income, check the tax treatment in your software.');
 }
 if(modestOrUnknown && (modest||worker||business||senior||family||partner||rents||owns) && p.age!=='under18')add('ontario-sales-tax-credit saskatchewan-low-income-tax-credit newfoundland-and-labrador-income-supplement','check','Check the provincial amount on your CRA benefit notice. It comes with a combined payment.');
 if(middle && (family||partner) && p.age!=='under18')add('ontario-sales-tax-credit saskatchewan-low-income-tax-credit','check','Your 2026 income range is only a clue. Check your 2025 income and family size before counting this payment.');
 if((rents||owns) && !extraHigh)add('northern-ontario-energy-credit','check','Was your main home in a listed Northern Ontario district on December 31, 2025? Only then check these housing costs.');
 if(extraHigh && family)add('ontario-child-benefit b-c-family-benefit','check','Your 2025 income and number of children set this payment. A larger family or lower 2025 income can still qualify.');
 if((middle||extraHigh) && (has('events','job')||has('events','prior')))add('newfoundland-and-labrador-income-supplement saskatchewan-low-income-tax-credit ontario-sales-tax-credit','check','Did your income change? These payments use your 2025 return. Check that return before ruling them out.');
 // Added last so an unanswered questionnaire never implies special eligibility.
 add('basic-personal-amount','auto','basic');
 const result=[];
 for(const [id,m] of picked){
  const r=records.find(x=>x.id===id);
  if(!r||!included(r)||(r.jurisdiction!=='Federal'&&r.jurisdiction!==region))continue;
  const why=m.why;
  const v=globalValues[id];
  const hi=v?Math.round(100*v.max*(region==='Quebec'?.835:1))/100:null;
  let value=hi!==null?'$0 to about '+money(hi)+' off federal tax. '+v.reason:((region==='Quebec'&&r.worth_quebec)||r.worth_display||r.readerAmount?.label||'Your amount depends on the program rules.');
  if(id==='medical-expense-tax-credit'&&region==='Quebec'&&!r.worth_quebec)value='About 12¢ less federal tax for each dollar of medical bills that counts above the minimum. The Quebec return has its own rules.';
  if(id==='disability-tax-credit'&&region==='Quebec'&&!r.worth_quebec)value='An adult approved for the credit could pay up to about $1,210 less federal tax in Quebec in 2026. A provincial credit or a special top-up could add more.';
  if(region==='Quebec'&&!r.worth_quebec){
   const qcExamples={
    'federal-tuition-amount':'About $117 less federal tax for each $1,000 of eligible tuition you can use this year in Quebec.',
    'charitable-donations-and-gifts':'For example, a $500 charity receipt could save you about $96 in federal tax in Quebec. Quebec’s own credit is separate.',
    'basic-personal-amount':'Up to about $1,920 less federal tax in Quebec in 2026. The amount depends on what you made and how much tax you owe.',
    'pension-income-amount':'Up to about $235 less federal tax in Quebec in 2026 on qualifying pension income.',
    'age-amount-for-people-65-and-older':'Up to about $1,080 less federal tax in Quebec in 2026. Your income affects the credit.'
   };
   value=qcExamples[id]||value;
  }
  const regional=r.worth_by_province?.[region];
  if(regional)value=regional;
  const detail=profileValue(id,r,p,{value,family,partner,rents,owns,senior,region});
  const cycle=String(r.year||'').match(/(?:July|October)(?: 1,)? 2026.{1,12}(?:June|September)(?: 30,)? 2027/i)?.[0]?.replace(' benefits','');
  result.push({r,g:m.g,why,hi,cycle,rank:result.length+1,...detail});
 }
 return result;
}
// The first two values are bounds of the selected 2026 range. The third is a
// deliberately labelled illustration, never a guess about this person's income.
const finderBands={under20:[0,20000,15000],'20to35':[20000,35000,27500],'35to50':[35000,50000,42500],
 '50to75':[50000,75000,62500],'75to100':[75000,100000,87500],'100to150':[100000,150000,125000],over150:[150000,null,160000],
 under30:[0,30000,20000],'30to60':[30000,60000,45000],'60to100':[60000,100000,80000]};
const ccbMonthly=(income,max)=>Math.round(Math.max(0,max-(income<=38237?0:income<=82847?.07*(income-38237):3123+.032*(income-82847)))/12);
function profileValue(id,r,p,c){
 let {value,family,partner,rents,owns,senior,region}=c,example='';
 const alone=many(p.household).includes('alone')&&!partner&&!family, baby=many(p.events).includes('baby');
 const b=finderBands[p.income],local=region&&!['unsure','Federal'].includes(region);
 let phase;
 // A household band does not give the tax bracket of either partner. Do not
 // silently substitute an entry's unrelated named person or regional example.
 if(r.outcome_label==='lowers_taxable_income' && r.worth_by_province?.[region])
  value='Your tax saving depends on the amount you can claim and the tax rate of the person claiming it.';
 if(id==='canada-child-benefit'){
  phase=38237;
  const months='July 2026 to June 2027',one='one eligible child living with you full time';
  if(b && b[1]!==null){
   const range=n=>{const lo=ccbMonthly(b[1],n),hi=ccbMonthly(b[0],n);return lo===hi?money(hi):money(lo)+'–'+money(hi);};
   value='If the income the CRA counted for 2025 was in the range you picked for 2026, '+one+' could mean about '+range(8157)+' a month under age 6'+(baby?'':', or '+range(6883)+' at ages 6–17')+' ('+months+').';
  }else if(b){value='The monthly amount depends on 2025 income, the number and ages of your children and who shares care. You can still qualify above $150,000. Check your CRA notice for '+months+'.';}
  else value='Up to $679.75 a month for a child under 6 ($8,157 for 12 eligible months)'+(baby?'':', or $573.58 a month at ages 6–17')+', '+months+'. The CRA uses 2025 income and who cares for the child.';
  if(b)example='For example, with '+money(b[2])+' of 2025 income counted by the CRA'+(partner?' for you and your partner together':'')+' and '+one+', the monthly estimate is '+money(ccbMonthly(b[2],8157))+' under age 6'+(baby?'':' or '+money(ccbMonthly(b[2],6883))+' at ages 6–17')+'. More children or shared care changes the calculation.';
 }
 if(id==='canada-workers-benefit'){
  const special=['Quebec','Alberta','Nunavut'].includes(region);
  if(special)value=region+' uses its own workers benefit calculation. Your earnings, family and disability credit approval can affect the result.';
  else if(!local)value='Under the standard 2026 rules, the basic benefit is up to $1,665 for a single adult without children or $2,869 for a family. Alberta, Quebec and Nunavut use different rules.';
  else if(alone){
   phase=27392;
   const maximum=b?Math.max(0,Math.round(1665-.15*Math.max(0,b[0]-phase))):1665;
   value='$0 to about '+money(maximum)+' under the standard 2026 basic benefit. This assumes you are single without children and the income on your workers benefit form falls in the range you picked. Your work earnings matter too. A disability supplement has separate rules.';
  }else if(family||partner){phase=31251;value='The standard 2026 basic benefit can pay a family up to $2,869. It falls as the income on the workers benefit form rises. In a couple with two earners, the form may leave out up to $16,714 of the lower earner’s work income.';}
  else value='Up to $1,665 for a single adult without children or $2,869 for a family under the standard 2026 basic rules. Work earnings and adjusted income determine the amount.';
 }
 if(id==='guaranteed-income-supplement-gis'&&partner)value='Your combined income and whether your spouse or partner gets Old Age Security affect your monthly payment. Check the limit for your situation.';
 if(id==='canada-groceries-and-essentials-benefit'){
  phase=46432;
  if(partner)value='Up to $890 a year for a couple'+(family?', plus $234 for each eligible child under 19':'')+'. The CRA uses your 2025 income together to set payments for July 2026 to June 2027.';
  else if(family)value='Your payment depends on the number of children, your 2025 income and whether you have a partner. Check the family amount on your CRA notice for July 2026 to June 2027.';
  else if(!alone)value='Your 2025 income, partner and children, if any, set the amount. Check your CRA notice for July 2026 to June 2027.';
  else if(p.income==='50to75'||p.income==='60to100')value='For a single adult without children, the CRA uses 2025 adjusted income below $60,012 for payments from July 2026 to June 2027. Check your benefit notice for the amount.';
 }
 if(id==='b-c-family-benefit'){
  phase=30176;value='Up to $145.83 a month for your first child, $91.66 for your second and $75 for each further child. Your 2025 family income sets the amount for July 2026 to June 2027.';if(!partner)value+=' A single parent may receive a supplement.';
 }
 if(id==='ontario-child-benefit'){phase=26865;value='Up to $146.66 a month for each eligible child, July 2026 to June 2027. The amount depends on 2025 income, the number of children and whether you share care.';}
 if(id==='canada-learning-bond'){value='Up to $2,000 for an eligible child’s RESP without a deposit. For July 2026 to June 2027, the 2025 income limit is $58,523 for up to three children. The limit is higher for larger families. Earlier eligible years can count.';}
 if(id==='canada-education-savings-grant'){value='The basic grant adds 20% of what you put in an eligible child’s RESP. The usual yearly limit is $500 per child, or up to $1,000 with unused grant room. The lifetime ceiling is $7,200.';
  example='For example, putting $500 in a child’s RESP can add $100 of basic grant if they have enough grant room. Check their age and earlier contributions.';}
 if(id==='ontario-energy-and-property-tax-credit'){value='Your 2025 '+(owns?'property tax':rents?'rent':'housing costs')+', age and household income set this part of the Ontario Trillium Benefit. Check the amount on your CRA notice for July 2026 to June 2027.';
  example=owns?'If you also owned your main home in Ontario in 2025, use the property tax paid that year. A couple claims the housing costs once.':rents?'If you also rented your main home in Ontario in 2025, use eligible rent paid that year. A couple claims the housing costs once.':'';}
 if(id==='northern-ontario-energy-credit'){phase=partner||family?65356:alone?50833:undefined;value='If your main home was in a listed Northern Ontario district at the end of 2025, this credit can add up to '+(partner||family?'$290 for a couple or family':alone?'$189 for a single person with no children':'$189 for one adult or $290 for a couple or family')+' for the year. It is part of the same Trillium payment.';
  example=owns?'Check your home’s district and your 2025 property tax bill. The same ON-BEN form covers the northern energy and housing credits.':rents?'Check your home’s district and your 2025 rent receipts. The same ON-BEN form covers the northern energy and housing credits.':'';}
 if(id==='ontario-sales-tax-credit'){phase=partner||family?senior?37273:36309:alone?29047:undefined;value='Up to $378 a year for each eligible adult and child under 19. This is part of the same Ontario Trillium payment. The CRA uses 2025 income.';}
 if(id==='saskatchewan-low-income-tax-credit'){phase=39345;value=alone?'Up to $460 a year for a single adult without children.':partner?'Up to $920 a year for a couple'+(family?', plus $181 for each of the first two children':'')+'.':r.worth_display;value+=' The CRA uses 2025 income for July 2026 to June 2027.';}
 if(id==='newfoundland-and-labrador-income-supplement'){phase=40000;value=partner?'Up to $589 a year for a couple'+(family?', plus $231 for each eligible child under 19':'')+'.':alone?'Up to $520 a year for a single person without children.':r.worth_display;value+=' The CRA uses 2025 income for July 2026 to June 2027.';}
 if(id==='b-c-renters-tax-credit'){phase=66189;value='Up to $400 on your 2026 B.C. return. The amount falls above $66,189 of adjusted income and is zero at $86,189. A couple living together claims once.';}
 if(id==='quebec-solidarity-tax-credit'){
  // A 2026 filing plan concerns the next payment cycle. The published 2025 thresholds do not apply.
  value=(partner?'Your combined income for 2026 helps determine payments from July 2027 to June 2028. ':'Your 2026 income helps determine payments from July 2027 to June 2028. ')+(owns?'Use the roll number on the municipal tax bill for your home on December 31, 2026.':rents?'Use your 2026 RL-31 on Schedule D of your 2026 Quebec return.':'Renting or owning is not required for the sales tax part.');
 }
 if(id==='nova-scotia-affordable-living-tax-credit'){phase=30000;value='The base is up to $255 a year. A family can get more for eligible children. The CRA uses the income on your 2025 return and your partner’s, if you have one.';}
 if(id==='northwest-territories-child-benefit'){value='The amount depends on your children’s ages and your 2025 family income. With one child under six and income below $30,000, the payment is $67.91 a month for July 2026 to June 2027.';}
 if(id==='ontario-senior-homeowners-property-tax-grant')phase=partner?45000:alone?35000:undefined;
 if(id==='ontario-seniors-care-at-home-tax-credit')phase=35000;
 if(id==='child-disability-benefit')phase=82847;
 if(id==='alberta-child-and-family-benefit')phase=28116;
 if(id==='child-care-expenses'){value='Eligible child care fees lower the income you pay tax on. Your savings depend on whose return claims the fees, the child’s age and how much you paid.';
  example=partner?'If you and your partner paid for care so you could work, the lower-income partner usually claims the fees. Exceptions cover some periods of school, illness or separation.':'If you paid for care so you could work or study, start with the fees you paid after reimbursements.';}
 if(id==='rrsp-contribution-deduction'){value='Claiming an RRSP contribution lowers your taxable income. Your own tax rate and unused deduction room set the saving.';
  example='For example, if you claim $1,000 within your limit and your tax rate on that income is 30%, you save about $300. A contribution and a deduction can fall in different years.';}
 if(id==='quebec-work-premium'&&!alone&&!(family&&partner))value='The payment depends on work income, the income Quebec counts for your household and whether you have a partner or dependent child. Check Schedule P for your family situation.';
 if(id==='basic-personal-amount'&&!local && !p.income)value='If you owe federal tax, this amount can lower it. Tax software usually includes it for you.';
 if(local&&region!=='Quebec')value=value.replace(/,? before (?:any |the )?Quebec(?:’s)? adjustment/gi,'').replace(/ The federal saving is smaller in Quebec\./g,'');
 const incomeNote=b&&phase!==undefined&&(b[1]===null||b[1]>phase)?'May be reduced at your income.':'';
 return {value,example,incomeNote,incomeStatus:incomeNote?'may-be-reduced':''};
}
function summary(matches) {
 return matches.length===1?'One possible match. Check what to do next.':matches.length+' possible matches. Start with the steps above, then check anything else that fits.';
}
// Keep progress only for an unchanged action. A different province or a new
// rule can change what a visitor should do even when the entry ID is the same.
const sameStep=(a,b)=>a.id===b.id&&a.why===b.why&&a.step===b.step&&a.value===b.value&&JSON.stringify(a.branch)===JSON.stringify(b.branch);
function createPlanState(actions,prior=null){
 const ids=new Set(),safe=actions.filter(x=>{if(!x?.id||!x.title||!x.step||ids.has(x.id))return false;ids.add(x.id);return true;});
 const states=safe.map(()=> 'todo'),branches=safe.map(()=>''),hist=[],trail=[],chosen=new Set();
 let opened=Math.min(safe.length,Math.max(3,prior?.opened||0)),index=safe.length?0:-1;
 const priorRows=new Map((prior?.actions||[]).map((a,i)=>[a.id,{a,i}]));
 safe.forEach((a,i)=>{const old=priorRows.get(a.id);if(old&&sameStep(a,old.a)){states[i]=prior.states[old.i];branches[i]=prior.branches[old.i];if(prior.isIncluded?.(old.i))chosen.add(i);}});
 if(prior){const oldId=prior.actions[prior.index]?.id,old=safe.findIndex((a,i)=>a.id===oldId&&states[i]==='todo'&&sameStep(a,prior.actions[prior.index]));index=old>=0?old:states.slice(0,opened).indexOf('todo');}
 function move(i){if(i===index)return;if(index>=0)trail.push(index);index=i;}
 function nextPending(after){for(let n=1;n<=opened;n++){const i=(after+n)%opened;if(states[i]==='todo')return i;}return -1;}
 function moreCount(){return states.slice(opened).filter(s=>s==='todo').length;}
 function remember(i=index){hist.push({i,state:states[i],branch:branches[i]});}
 function markAt(i,status){
  if(!Number.isInteger(i)||i<0||i>=safe.length||!['done','later','todo'].includes(status))return false;
  chosen.add(i);if(states[i]!==status){remember(i);states[i]=status;}
  if(status!=='todo'&&i===index)move(nextPending(index));else if(status==='todo'&&index<0)move(i);
  return true;
 }
 return {actions:safe,states,branches,get index(){return index;},get opened(){return opened;},get moreCount(){return moreCount();},
  startMore(){if(!moreCount())return false;const begin=states.findIndex((v,i)=>i>=opened&&v==='todo');let count=0;
   for(opened=begin;opened<safe.length&&count<3;opened++){if(states[opened]==='todo')count++;}
   move(begin);return true;},
  get canUndo(){return hist.length>0;},get canBack(){return trail.length>0;},
  isIncluded(i){return i<opened||chosen.has(i);},
  visit(i){if(Number.isInteger(i)&&i>=0&&i<safe.length){chosen.add(i);move(i);}},
  back(){if(!trail.length)return false;index=trail.pop();return true;},
  next(){if(index>=0)move(nextPending(index));},
  branch(choice){if(index<0||!safe[index].branch||!['have','need'].includes(choice)||branches[index]===choice)return false;remember();branches[index]=choice;return true;},
  markAt,mark(status){return markAt(index,status);},
  undo(){const old=hist.pop();if(!old)return false;states[old.i]=old.state;branches[old.i]=old.branch;move(old.i);return true;}
 };
}
// The same rows and completion state drive both the optional overview and the print sheet.
function groupedPlan(model,all=false){
 const groups=[['automatic','Usually automatic after you file'],['return','Enter on your return'],['separate','Apply or arrange separately'],['review','Other steps to check']].map(([id,label])=>({id,label,rows:[]}));
 model.actions.forEach((x,i)=>{if(!all&&!model.isIncluded(i))return;const group=groups.find(g=>g.id===x.effortGroup)||groups[3];group.rows.push({x,i,status:model.states[i]});});
 return groups.filter(g=>g.rows.length);
}
const actionPath=(act,ai=false)=>act.slug?'breaks/'+encodeURIComponent(act.slug)+(ai?'.json':'/'):(typeof act.href==='string'&&/^\/(?!\/)[a-z0-9/_-]+\/$/.test(act.href)?act.href.slice(1):'');
const stepLabel=s=>({done:'Done',later:'For later',todo:'To do'})[s]||'To do';
function copyPlan(model,base,ai=false){
 const headline=ai?'Help me work through this 2026 Canadian tax filing plan. Explain the next action, check the official links and ask about missing facts. The list is not a determination of eligibility.':'My 2026 Canadian tax filing plan';
 let number=0;return headline+'\n\n'+model.actions.flatMap((act,i)=>{
  if(model.isIncluded&&!model.isIncluded(i))return [];
  const branch=act.branch?.[model.branches[i]], lines=[(++number)+'. '+act.title+' ['+stepLabel(model.states[i])+']',act.why,'Action: '+act.step];
  if(branch?.text)lines.push('My next step: '+branch.text);
  if(act.keep?.length)lines.push('Keep: '+act.keep.join(' '));
  if(act.effort)lines.push('What it takes: '+act.effort);
  if(act.displayValue||act.value)lines.push('Value: '+(act.displayValue||act.value));
  if(act.deadline?.label)lines.push('Timing: '+act.deadline.label);
  if(act.source)lines.push('Official guidance: '+act.source);
  const path=actionPath(act,ai);if(path)lines.push(new URL(path,base).href);
  return lines.filter(Boolean).join('\n');
 }).join('\n\n');
}
const takeAway=(matches,base,ai=false)=>{
 const link=r=>new URL('breaks/'+encodeURIComponent(r.slug)+(ai?'.json':'/'),base).href;
 const intro=ai?'Explain the following possible Canadian tax breaks for 2026 in plain language. Treat them as leads, check eligibility and dates using official sources, and ask before estimating savings. Do not add examples or limits together.':'My 2026 Canadian tax checklist. Confirm eligibility and dates with each official source.';
 return intro+'\n\n'+matches.map(({r,g,value,cycle})=>[r.title+' — '+({auto:'Usually automatic',likely:'Likely match',check:'Worth checking'}[g]),value,...(cycle?['Payment period: '+cycle]:[]),'Next step: '+(r.steps?.[0]||r.how),...(r.keep_these?.length?['Keep: '+r.keep_these.join(' ')]:[]),...(r.deadlineNote?['Timing: '+r.deadlineNote]:[]),link(r)].join('\n')).join('\n\n');
};
function readShare(hash){
 if(typeof hash!=='string'||!hash.startsWith('#answers=')||hash.length>6800)return null;
 try{const x=JSON.parse(decodeURIComponent(hash.slice(9)));return x&&x.v===1&&x.a&&typeof x.a==='object'&&!Array.isArray(x.a)?x.a:null;}catch{return null;}
}
if(typeof module!=='undefined'&&module.exports)module.exports={match,summary,takeAway,readShare,included,createPlanState,copyPlan,actionPath,groupedPlan};
if(typeof document==='undefined')return;
const get=id=>document.getElementById(id);
const el=(tag,value='',cls='')=>{const n=document.createElement(tag);if(value)n.textContent=value;if(cls)n.className=cls;return n;};
const root=()=>window.DIRECTORY_ROOT||location.origin+'/';
const a=(text,path,cls)=>{const n=el('a',text,cls);n.href=new URL(path.replace(/^\//,''),root()).href;return n;};
const pref=()=>window.ReaderProvince?.get?.()||'';
const storeProvince=v=>{if(v && v!=='unsure')window.ReaderProvince?.set?.(v);else window.ReaderProvince?.clear?.();};

    // The caller supplies an authored public path and catalogue title, never form or result text.
    function itemShare(path,title){
      const fr=document.documentElement.lang.startsWith('fr'),caption=fr?'Partager':'Share';
      const link=a(caption,path,'qs-item');
      link.setAttribute('data-share-item','');link.dataset.sharePath='/'+path.replace(/^\//,'');link.dataset.shareTitle=title;
      link.setAttribute('aria-label',fr?'Partager « '+title+' »':'Share '+title);
      return link;
    }
function start(){
 const form=get('finderform');if(!form||!Array.isArray(window.DIRECTORY))return;
 const fields=[...form.querySelectorAll('fieldset[data-step]')], results=get('fresults');
 let step=0,matches=[],picks={},model=null,previousAnswers='',expandedPlan=false,printAll=false;
 const val=f=>{const select=f.querySelector('select');if(select)return select.value;const opts=[...f.querySelectorAll('input:checked')].map(n=>n.value);return f.querySelector('input[type=checkbox]')?opts:(opts[0]||'');};
 const all=()=>Object.fromEntries(fields.map(f=>[f.dataset.name,val(f)]));
 function earlyButton(){
  const early=get('fearly'), real=fields.some(f=>many(val(f)).some(x=>x&&x!=='unsure'));
  early.hidden=step===fields.length-1||(!model&&(!real||step<1));
  early.textContent=model?'Update results':'See my results';
 }
 function editAt(n=0){if(readShare(location.hash))history.replaceState(null,'',location.pathname+location.search);go(n);}
 function go(n,focus=true){
  step=n;form.hidden=false;results.hidden=true;fields.forEach((f,i)=>{f.hidden=i!==n;});get('fback').disabled=n===0;get('fback').hidden=n===0;
  get('fstepstatus').textContent='Question '+(n+1)+' of '+fields.length;
  get('fprogress').value=n+1;get('fnext').textContent=n===fields.length-1?(model?'Update results':'Show results'):'Continue';earlyButton();
  if(focus){
   const header=fields[n].querySelector('legend');header.focus({preventScroll:true});
   const b=header.getBoundingClientRect();
   // Leave a question already in view in place. Bring it into view only when
   // the visitor has scrolled past the prompt to choose a lower answer.
   if(b.top<12||b.bottom>window.innerHeight-28)header.scrollIntoView({block:'start',behavior:'instant'});
  }
 }
 function resetField(f){f.querySelectorAll('input').forEach(c=>c.checked=false);const s=f.querySelector('select');if(s)s.value='';}
 function restore(obj){
  for(const f of fields){
   resetField(f);const raw=obj[f.dataset.name],vs=many(raw).filter(x=>typeof x==='string'),s=f.querySelector('select');
   if(s){s.value=[...s.options].find(o=>vs.includes(o.value))?.value||'';continue;}
   // Keep the original range in older shared plans. Do not guess which new
   // range a visitor meant. Only the person opening that link sees this option.
   const prior=f.dataset.name==='income'?{under30:'Under $30,000', '30to60':'$30,000 to under $60,000', '60to100':'$60,000 to under $100,000'}:f.dataset.name==='events'?{separated:'I separated or lost my partner'}:{};
   for(const key of vs){if(!Object.hasOwn(prior,key)||[...f.querySelectorAll('input')].some(i=>i.value===key))continue;
    const label=el('label','','fc'),option=el('input');option.type=f.dataset.name==='events'?'checkbox':'radio';option.name=f.dataset.name;option.value=key;
    label.append(option,el('span',prior[key]+' (from your saved link)'));f.querySelector('.fs-answers').append(label);
   }
   const inputs=[...f.querySelectorAll('input')],clean=vs.includes('unsure')?['unsure']:vs;
   for(const i of inputs)i.checked=clean.includes(i.value);
  }
 }
 function card(m){
  const {r}=m,n=el('article','','fcard'),head=el('h4');head.append(a(r.title,'breaks/'+encodeURIComponent(r.slug)+'/'));n.append(head);
  const line=el('div','','fs-card-heading');line.append(head,itemShare('breaks/'+encodeURIComponent(r.slug)+'/',r.title));n.append(line);
  const info=el('details','','fs-card-info');const toggle=el('summary','Steps and details');toggle.setAttribute('aria-label','Steps and details for '+r.title);info.append(toggle);
  const planStep=model.actions.find(x=>x.slug===r.slug);
  n.append(el('p',m.value||planStep?.displayValue,'fs-worth'));info.append(el('p',m.why||r.hook,'fwhy'));
  const action=el('p','','fline');action.append(el('strong','Your next step. '),document.createTextNode(planStep?.step||r.steps?.[0]||r.how||r.action_display));info.append(action);
  const tags=el('div','','fs-tags');tags.append(el('span',planStep?.effort||r.action_display||r.readerProfile?.action||'Review your filing records'),el('span',r.jurisdiction==='Federal'?'Canada-wide':r.jurisdiction));
  // Use the published relationship: a filing checklist link is not always a claim cutoff.
  const d=r.deadlines?.find(x=>x!=='december-31')||r.deadlines?.[0],dd=(window.DEADLINES||[]).find(x=>x.id===d);
  if(dd)tags.append(a(dd.label+' '+dd.date.slice(0,4)+' checklist','deadlines/'+encodeURIComponent(d)+'/'));
  if(m.cycle)tags.append(el('span','Payment period: '+m.cycle));
  info.append(tags);
  if(r.keep_these?.length)info.append(el('p','Keep: '+r.keep_these.join(' '),'fs-keep'));

  if(m.incomeNote)n.append(el('p',m.incomeNote,'fs-income-note'));
  if(m.example){
   const proof=el('details','','fs-worth-details');proof.append(el('summary','How the amount works'));
   proof.append(el('p',m.example));
   if(r.source?.startsWith('https://')){const source=el('a','Official guidance');source.href=r.source;proof.append(source);}
   info.append(proof);
  }
  const b=el('button','Add to checklist','btn');b.type='button';b.setAttribute('data-checklist-toggle',r.id);b.setAttribute('aria-label','Add '+r.title+' to checklist');info.append(b);
  const idx=model.actions.findIndex(x=>x.slug===r.slug);
  if(idx>=0){const work=doButton('Work through this step',()=>{get('fallmatches').open=false;model.visit(idx);renderPlan(true);});work.setAttribute('aria-label','Work through '+r.title);info.append(work);}
  n.append(info);for(const field of n.querySelectorAll('.fwhy,.fline,.fs-worth'))window.ReaderActions?.highlight(field);return n;
 }
 function focusPlan(){
  get('fheading').focus({preventScroll:true});
  get('fplan-focus').scrollIntoView({block:'start',behavior:'instant'});
 }
 function doButton(label,fn,primary=false){
  const b=el('button',label,primary?'btn fnxt':'btn');b.type='button';b.addEventListener('click',fn);return b;
 }
 function openOverview(show,focus=false){
  const t=get('fplan-toggle'),l=get('fplan-list');t.setAttribute('aria-expanded',String(show));t.textContent=show?'Hide plan':'See my plan';l.hidden=!show;
  if(show){overview();if(focus)l.querySelector('input,button')?.focus();}
 }
 function overview(){
  const n=get('fplan-list');n.replaceChildren(el('h3','My checklist by effort'),el('p','Tick a step when it’s done, or open it for the instructions.','fhelp'));
  const included=model.actions.filter((x,i)=>model.isIncluded(i)).length;
  for(const g of groupedPlan(model,expandedPlan)){
   const header=el('h4',g.label),list=el('ul','','fa-check-list');n.append(header,list);
   for(const {x,i,status} of g.rows){
    const li=el('li','','fa-check-row'),box=el('input'),lbl=el('label'),cap=el('span',x.title);box.type='checkbox';box.checked=status==='done';box.dataset.planCheck=i;
    box.setAttribute('aria-label','Mark as done: '+x.title);lbl.append(box,cap);li.append(lbl);
    if(status==='later')li.append(el('span','For later','fa-status'));
    const open=doButton('Open step',()=>{model.visit(i);openOverview(false);renderPlan(true);});open.className='fa-show-step';open.setAttribute('aria-label','Open step: '+x.title);if(i===model.index)open.setAttribute('aria-current','step');li.append(open);list.append(li);
    box.addEventListener('change',()=>{model.markAt(i,box.checked?'done':'todo');get('fplan-status').textContent=(box.checked?'Marked done. ':'Marked to do. ')+x.title;renderPlan(false);n.querySelector('[data-plan-check="'+i+'"]').focus({preventScroll:true});});
   }
  }
  if(model.actions.length>included){const more=doButton(expandedPlan?'Show only my opened steps':'See all '+model.actions.length+' steps',()=>{
   expandedPlan=!expandedPlan;overview();n.querySelector('[data-expand-plan]')?.focus({preventScroll:true});
  });more.className='flink';more.setAttribute('data-expand-plan','');more.setAttribute('aria-expanded',String(expandedPlan));n.append(more);}
  const actions=el('p','','fa-check-actions'),print=doButton('Print this checklist',()=>{printAll=expandedPlan;get('fprint').click();});print.className='btn';actions.append(print,a('See a worked example','guides/people-like-me/'));n.append(actions);
 }
 function safeLink(label,url){if(typeof url!=='string'||!url.startsWith('https://'))return null;const l=el('a',label);l.href=url;return l;}
 function renderPlan(focus=false){
  const body=get('fplan-body'),heading=get('fheading'),progress=get('fplan-progress'),i=model.index,actions=model.actions,x=actions[i];
  body.replaceChildren();get('fundo').disabled=!model.canUndo;get('fprev').hidden=!model.canBack;
  const done=model.states.filter(s=>s==='done').length,later=model.states.filter(s=>s==='later').length;
  const batchStart=i>=3?Math.floor(i/3)*3:0;
  progress.textContent=x?(i>=model.opened?'Another way to save':(i>=3?'More to check · ':'')+'Step '+(i-batchStart+1)+' of '+Math.min(3,model.opened-batchStart)):'Plan reviewed · '+done+' done'+(later?' · '+later+' for later':'');
  if(!x){
   heading.textContent=model.moreCount?'You’ve reviewed your first steps':later?'You’ve set some steps aside':'You’ve finished your plan';
   body.append(el('p',model.moreCount?'You can stop here, keep your plan or explore another possible saving.':later?'Return to a step when you have what you need. You can print or copy your plan below.':'You can print or copy these steps for your records. Confirm the details when you file.','fa-why'));
   const nav=el('div','','fresultactions');
   if(model.moreCount){const more=doButton('Check more ways to save',()=>{model.startMore();renderPlan(true);},true);more.id='fplan-more';nav.append(more);}
   if(later)nav.append(doButton('Review steps for later',()=>{model.visit(model.states.indexOf('later'));renderPlan(true);},!model.moreCount));
   else nav.append(doButton('Review my steps',()=>openOverview(true,true),!model.moreCount));body.append(nav);
  }else{
   heading.textContent=x.title;body.append(el('p',x.why,'fa-why'));
   const record=x.slug&&window.DIRECTORY.find(r=>r.slug===x.slug);
   if(record)body.append(itemShare('breaks/'+encodeURIComponent(record.slug)+'/',record.title));
   else if(!x.slug&&x.href){
    const fr=document.documentElement.lang.startsWith('fr'),key=x.id,guide={
     'guide:lost-my-job':[fr?'J’ai perdu mon emploi':'I lost my job'],
     'guide:separated-or-widowed':[fr?'Je me suis séparé de mon conjoint ou mon conjoint est décédé':'My partner and I separated, or my partner died'],
     'guide:report-separation':[fr?'Je me suis séparé de mon conjoint ou mon conjoint est décédé':'My partner and I separated, or my partner died'],
     'guide:report-widowhood':[fr?'Je me suis séparé de mon conjoint ou mon conjoint est décédé':'My partner and I separated, or my partner died'],
     'guide:missed-claim':[fr?'Vous avez oublié de demander un crédit?':'Missed a claim?']
    }[key];
    if(guide&&actionPath(x))body.append(itemShare(actionPath(x),guide[0]));
   }
   if(x.displayValue||x.value){const val=el('p','','fa-value');val.append(el('strong','What you could get. '),document.createTextNode(x.displayValue||x.value));body.append(val);}
   const action=el('section','','fa-instruction');action.append(el('h3','Your next step'),el('p',x.step));
   const direct=safeLink(x.sourceLabel||'Official instructions',x.source);if(direct)action.append(direct);body.append(action);
   for(const field of body.querySelectorAll('.fa-why,.fa-instruction p,.fa-value'))window.ReaderActions?.highlight(field);
   if(x.deadline?.label){const d=el('p','','fa-timing'),date=el('strong');date.append(safeLink(x.deadline.label,x.deadline.url)||document.createTextNode(x.deadline.label));d.append(date);body.append(d);}
   if(x.branch?.question && x.branch.have?.text && x.branch.need?.text){
    const branch=el('section','','fa-branch'),q=el('h3',x.branch.question),choices=el('div','','fresultactions'),reply=el('p','','fa-reply');
    reply.setAttribute('role','status');reply.hidden=true;const sample=el('div');branch.append(q,choices,reply,sample);
    const drawAnswer=()=>{
     const chosen=model.branches[i];for(const b of choices.children)b.setAttribute('aria-pressed',String(b.dataset.answer===chosen));
     sample.replaceChildren();if(chosen==='need'){const msg=window.ReaderActions?.template(x,picks);if(msg)sample.append(msg);}reply.replaceChildren();reply.hidden=!chosen;if(chosen){const ans=x.branch[chosen];reply.append(document.createTextNode(ans.text));window.ReaderActions?.highlight(reply);const l=safeLink(ans.sourceLabel||'Official instructions',ans.source);if(l)reply.append(document.createTextNode(' '),l);}
    };
    for(const key of ['have','need']){const b=doButton(x.branch[key].label||({have:'I have it',need:'I need it'}[key]),()=>{model.branch(key);get('fundo').disabled=!model.canUndo;drawAnswer();});b.dataset.answer=key;choices.append(b);}
    drawAnswer();body.append(branch);
   }
   const detail=el('details','','fa-details');detail.append(el('summary','Steps, records and sources'));
   if(x.keep?.length){const ul=el('ul');x.keep.forEach(k=>ul.append(el('li',k)));detail.append(ul);}
   if(x.more)detail.append(el('p',x.more));const links=el('p','','fa-links');
   if(x.effort)detail.append(el('p',x.effort));
   for(const fact of x.sources||[]){const extra=safeLink(fact.label,fact.url);if(extra)links.append(extra);}
   const dest=actionPath(x);
   if(dest)links.append(a(x.slug?'Read the full entry':'Read the step-by-step guide',dest));
   if(x.slug){
    if(['medical-expense-tax-credit','government-student-loan-interest','federal-tuition-amount','home-accessibility-tax-credit','adoption-expenses','pension-income-amount','home-buyers-amount','rrsp-contribution-deduction','spousal-rrsp-contributions','first-home-savings-account-fhsa','tax-free-savings-account-tfsa'].includes(x.slug))links.append(a('Try the dollar estimate','breaks/'+encodeURIComponent(x.slug)+'/#example'));
   }
   if(links.children.length)detail.append(links);body.append(detail);
   const nav=el('div','','fresultactions fa-actions'),advance=state=>{
    model.mark(state);get('fplan-status').textContent=(state==='done'?'Marked done. ':state==='later'?'Set aside. ':'Marked to do. ')+x.title;renderPlan(true);
   };
   if(model.states[i]==='done'){
    nav.append(doButton('Continue my plan',()=>{model.next();renderPlan(true);},true),doButton('Mark as to do',()=>advance('todo')));
   }else{
    nav.append(doButton('I’ve done this',()=>advance('done'),true),doButton(model.states[i]==='later'?'Keep for later':'Skip for now',()=>advance('later')));
   }body.append(nav);
   const share=body.querySelector('.qs-item');if(share)body.append(share);
  }
  if(!get('fplan-list').hidden)overview();window.ReaderTerms?.enhance?.(body);if(focus)focusPlan();
 }
 function renderPrint(){
  const n=get('fplan-print');n.replaceChildren(el('h2','My 2026 Canadian tax filing checklist'));
  for(const g of groupedPlan(model,printAll)){
   n.append(el('h3',g.label));for(const {x,i,status} of g.rows){
    const row=el('section');row.append(el('h4',(status==='done'?'☑ ':'☐ ')+x.title+' · '+stepLabel(status)),el('p',x.step));
    if(model.branches[i])row.append(el('p',x.branch[model.branches[i]].text));
    if(x.keep?.length)row.append(el('p','Keep: '+x.keep.join(' ')));if(x.displayValue||x.value)row.append(el('p',x.displayValue||x.value));if(x.deadline?.label)row.append(el('p','Timing: '+x.deadline.label));if(x.source)row.append(el('p',x.source));const dest=actionPath(x);if(dest)row.append(el('p',new URL(dest,root()).href));n.append(row);
   }
  }
 }
 function finish(fromLink=false,early=false){
  picks=all();matches=match(window.DIRECTORY,picks);form.hidden=true;results.hidden=false;
  window.TaxPrep?.fromFinder(picks);
  const fingerprint=JSON.stringify(picks);
  if(fingerprint!==previousAnswers||!model){
   const actions=window.FinderPlan?.buildPlan?.(matches,picks)||[];
   const fallback={id:'start',title:'Get your slips together',why:'A tax slip shows income or tax already paid. It is a useful first check before you file.',value:'The amount depends on your income and claims.',step:'Compare each slip from your employer, bank or pension provider with the slips in your tax software.',keep:['The slips you received and your latest tax notice.'],branch:{question:'Do you have your tax slips?',have:{label:'I have them',text:'Compare the pay or pension on each slip with the amount in your tax software. Check for a missing slip before you file.'},need:{label:'I need a slip',text:'Ask the employer, bank or pension provider for a copy. If you had no income, check whether filing could start a benefit payment.'}},slug:'basic-personal-amount',source:matches.find(m=>m.r.id==='basic-personal-amount')?.r.source};
   model=createPlanState(actions.length?actions:[fallback],model);previousAnswers=fingerprint;expandedPlan=false;
  }
  const region=picks.region&&!['unsure','Federal'].includes(picks.region)?picks.region:'', general=model.actions.every(x=>x.slug==='basic-personal-amount');
  results.dataset.totalSteps=String(model.actions.length);
  results.toggleAttribute('data-general',general);
  get('fchoose').hidden=!general;
  // The same button follows either result. Return to the first unanswered
  // question at or after the visitor's stopping point without clearing answers.
  const topics=get('ftopics'),resume=get('fresume');
  topics.open=false;
  if(general)topics.before(resume);else get('fedit').after(resume);
  const resumeAt=early?fields.findIndex((f,i)=>i>=step&&!many(picks[f.dataset.name]).length):-1;
  resume.hidden=resumeAt<0;
  resume.onclick=resumeAt<0?null:()=>editAt(resumeAt);
  results.setAttribute('aria-labelledby',general?'fchoose-title':'fheading');
  const scope=get('fscope'),scopeText=scope.querySelector('span'),addInfo=scope.querySelector('button');
  scope.hidden=Boolean(region||general);
  scopeText.textContent='You’re seeing Canada-wide suggestions.';
  addInfo.textContent='Add my province';
  addInfo.onclick=()=>editAt(0);
  openOverview(false);get('fallmatches').open=false;renderPlan();
  const count=matches.length,top=get('fmatch-summary');
  top.replaceChildren();top.append(el('strong',count===1?'1 tax break may fit':count+' tax breaks may fit'));
  if(count){top.append(document.createTextNode(' · '));const link=el('a','See my matches');link.href='#fallmatches';link.addEventListener('click',ev=>{ev.preventDefault();const list=get('fallmatches');list.open=true;list.querySelector('summary').focus({preventScroll:true});list.scrollIntoView({block:'start',behavior:'instant'});});top.append(link);}
  const extra=get('fincome-extra');extra.replaceChildren();
  if(['60to100','75to100','100to150','over150'].includes(picks.income)){
   const missing=id=>!matches.some(m=>m.r.id===id);
   const notes=el('details','','fs-group'),heading=el('summary','Could an earlier year or a second income change this?');notes.append(heading);
   if(many(picks.household).includes('kids')&&missing('canada-learning-bond')){
    const line=el('p','A child may still have education money waiting from an earlier year. Families with four or more children have higher income limits. ');line.append(a('Check the Canada Learning Bond','breaks/canada-learning-bond/'));notes.append(line);
   }
   if(many(picks.work).includes('employee')||many(picks.work).includes('business')){
    if(missing('canada-workers-benefit')&&(picks.disability==='yes'||(picks.income==='60to100'&&many(picks.household).includes('partner')))){
     const line=el('p','If both partners work, part of the lower earner’s pay can be left out. Disability rules can also change the result. ');line.append(a('Check the Canada workers benefit','breaks/canada-workers-benefit/'));notes.append(line);
    }
   }
   if(notes.children.length>1)extra.append(notes);
  }
  get('fcount').textContent=summary(matches);get('fcards').replaceChildren();
  for(const [g,title,desc] of [['likely','Matches what you told us','Start with these. Open a match to check who qualifies and what you need.'],['check','Worth checking','Open the entry to see what else you need.'],['auto','You probably get these automatically','Check the figures in your software after you enter your slips and file.']]){
   const ms=matches.filter(m=>m.g===g);if(!ms.length)continue;
   const section=el('section','','fs-group');section.append(el('h3',title+' ('+ms.length+')'),el('p',desc,'fhelp'));ms.forEach(m=>section.append(card(m)));get('fcards').append(section);
  }
  if(hasPrior())get('fpast').textContent='You flagged an earlier claim. Check the years and deadlines before you request a change.';
  else get('fpast').textContent='Find out how to change it.';
  lifeLinks();get('fstatus').textContent='';get('fmanual').hidden=true;
  get(general?'fchoose-title':'fheading').focus({preventScroll:true});
  results.scrollIntoView({block:'start',behavior:'instant'});
  if(fromLink!==true)window.dispatchEvent(new Event('ectb:finder_plan_created'));
 }
 function lifeLinks(){
  const wanted=new Map(),events=many(picks.events),add=(slug,t)=>wanted.set(slug,t);
  if(events.includes('baby'))add('had-a-baby','Had a baby');
  if(events.includes('job'))add('lost-my-job','Lost a job');
  if(events.includes('separated')||events.includes('separated_divorced')||events.includes('widowed'))add('separated-or-widowed',events.includes('widowed')?'After your partner dies':events.includes('separated_divorced')?'After a separation or divorce':'Separated or lost a partner');
  if(events.includes('start'))add('started-freelancing','Started working for yourself');
  if(events.includes('65'))add('turning-65','Turned 65');
  if(picks.age==='70to71')add('turning-71','Turning 71 this year?');
  if(picks.care==='yes')add('caring-for-a-parent','Supporting a parent?');
  if(events.includes('buy'))add('bought-a-first-home','Bought a first home');
  if(many(picks.work).includes('student'))add('starting-university','Studying at university');
  const group=get('fguides');group.replaceChildren();group.hidden=!wanted.size;if(!wanted.size)return;
  group.append(el('h3','Guides for your situation'));const ul=el('ul');
  for(const [slug,t] of wanted){const li=el('li');li.append(a(t,'guides/life-events/'+slug+'/'));ul.append(li);}group.append(ul);
 }
 function hasPrior(){return many(picks.events).includes('prior');}
 const next=()=>{window.dispatchEvent(new Event('ectb:finder_start'));if(step===fields.length-1)finish();else go(step+1);};
 form.addEventListener('submit',e=>{e.preventDefault();next();});
 get('fback').addEventListener('click',()=>{if(step>0)go(step-1);});
 get('fskip').addEventListener('click',()=>{resetField(fields[step]);next();});
 form.addEventListener('change',e=>{
  const x=e.target;if(x.id==='fj')storeProvince(x.value);earlyButton();
  if(x.type!=='checkbox'||!x.checked)return;
  const siblings=[...x.closest('fieldset').querySelectorAll('input')].filter(y=>y!==x), exclusive=x.value==='unsure'||x.name==='saving'&&x.value==='none'||x.name==='household'&&x.value==='alone';
  for(const y of siblings){
   if(exclusive||y.value==='unsure'||y.name==='saving'&&y.value==='none'||y.name==='household'&&y.value==='alone'||x.name==='work'&&((x.value==='none'&&['employee','business'].includes(y.value))||(['employee','business'].includes(x.value)&&y.value==='none')))y.checked=false;
  }
 });
 get('fplan-toggle').addEventListener('click',()=>openOverview(get('fplan-list').hidden,true));
 get('fundo').addEventListener('click',()=>{if(model?.undo()){get('fplan-status').textContent='Last change undone.';renderPlan(true);}});
 get('fearly').addEventListener('click',()=>finish(false,true));
 get('fprev').addEventListener('click',()=>{if(model?.back())renderPlan(true);});
 get('fallmatches').addEventListener('toggle',()=>{if(get('fallmatches').open)window.ReaderTerms?.enhance?.(get('fallmatches'));});
 get('fedit').addEventListener('click',()=>editAt(0));
 for(const button of get('fchoose').querySelectorAll('[data-ask]')){
  button.addEventListener('click',()=>{
   const idx=fields.findIndex(f=>f.dataset.name===button.dataset.ask);
   if(idx<0)return;
   editAt(idx);
   if(window.innerWidth<840)form.scrollIntoView({block:'start',behavior:'instant'});
  });
 }
 async function copy(text,msg){
  get('fmanual').hidden=true;
  try{if(!navigator.clipboard?.writeText)throw Error();await navigator.clipboard.writeText(text);get('fstatus').textContent=msg;}
  catch{const t=get('fmanual');t.value=text;t.hidden=false;t.focus();t.select();get('fstatus').textContent='Select and copy the text below.';}
 }
 get('fcopy').addEventListener('click',()=>copy(copyPlan(model,root()),'Plan copied.'));
 get('fai').addEventListener('click',()=>copy(copyPlan(model,new URL('https://everycanadiantaxbreak.com/'),true),'Prompt copied. Paste it into the AI tool you choose.'));
 const prepPrint=()=>{if(results.hidden||results.hasAttribute('data-general')||results.hasAttribute('data-show-prep')||document.body.classList.contains('checklist-printing'))return;renderPrint();document.body.classList.add('fs-results-printing');};
 const afterPrint=()=>{printAll=false;document.body.classList.remove('fs-results-printing');};
 get('fprint').addEventListener('click',()=>{prepPrint();try{window.print();}catch{get('fstatus').textContent='Printing could not open. Use Copy as text to keep this list.';afterPrint();}});
 window.addEventListener('beforeprint',prepPrint);window.addEventListener('afterprint',afterPrint);
 const shared=readShare(location.hash);
 form.reset();
 if(shared){restore(shared);finish(true);}else{get('fj').value=pref();go(0,false);}
 if(location.search||location.hash.includes('=')){try{history.replaceState(history.state,'',location.pathname+(location.hash.includes('=')?'':location.hash));}catch{}}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
