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
 employment:"Vous avez travaillé pour un employeur.",
 kids:"Vous vous occupez d’un enfant de moins de 18 ans. Vérifiez qui en prend généralement soin et les règles applicables en garde partagée.",
 tuition:"Vous avez payé des frais de scolarité. Vérifiez le feuillet remis par votre établissement pour connaître les frais admissibles.",
 medical:"Vous avez payé des frais que l’assurance n’a pas remboursés. Seuls certains frais et certaines dates comptent.",
 gift:"Vous avez indiqué avoir fait un don à un organisme de bienfaisance enregistré et avoir un reçu.",
 business:"Vous avez travaillé à votre compte. Vérifiez si vous avez payé les frais visés.",
 move:"Vous avez déménagé pour travailler ou étudier. Votre nouveau logement doit généralement vous rapprocher d’au moins 40 km par le plus court trajet normal ouvert au public.",
 rent:"Vous avez payé un loyer. Vérifiez les règles de votre province ou territoire concernant le revenu, les dates et le type de logement.",
 home:"Vous avez acheté une première propriété. Vérifiez qui en était propriétaire et quand vous y avez emménagé.",
 savings:"Ce compte correspond à votre projet d’épargne. Vérifiez qui peut l’ouvrir et combien vous pouvez y cotiser.",
 income:"Le montant dépend de votre revenu. Certains versements sont calculés à partir de votre déclaration de l’année précédente.",
 senior:"Votre âge pourrait répondre aux critères. Votre revenu ou le type de pension peuvent aussi compter.",
 care:"Vous aidez un membre de votre famille. Vérifiez les règles selon son âge, ses besoins et son revenu.",
 health:"Un problème de santé de longue durée peut être admissible. Tout dépend de ses effets et des critères du programme.",
 basic:"Si vous avez habité au Canada toute l’année, votre logiciel d’impôt inclut généralement ce montant.",
 activities:"Avez-vous payé pour inscrire un enfant à un cours ou à une activité? Vérifiez l’âge de l’enfant, les activités admissibles et le reçu.",
 northern:"Votre territoire justifie une vérification. Il faut généralement avoir habité dans une zone visée pendant au moins six mois consécutifs.",
 territorial:"Vérifiez où vous habitiez à la fin de l’année et quels revenus entrent dans le calcul sur la déclaration du territoire. Votre lieu de résidence actuel ne suffit pas.",
 dependants:"Si vous subveniez aux besoins d’un enfant chez vous alors que vous n’aviez pas de partenaire, vérifiez les règles sur le partage des demandes et les pensions alimentaires.",
};
const globalValues={
 'canada-employment-amount': {max:1501*.14, reason:"Ce montant vise les revenus d’emploi gagnés en 2026. Il peut seulement réduire votre impôt fédéral à payer."},
 'home-buyers-amount': {max:10000*.14,reason:"Pour un achat admissible en 2026. Si vous avez acheté à deux, vous partagez le plafond."}
};
const MONEY=new Intl.NumberFormat('fr-CA',{style:'currency',currency:'CAD',maximumFractionDigits:0});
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
 if(family)add('canada-child-benefit','likely',"Vous vous occupez d’un enfant de moins de 18 ans. Vérifiez d’abord votre avis de prestations pour enfants de l’ARC. Si l’enfant n’y figure pas, présentez une demande.");
 if(has('events','buy'))add('first-time-home-buyers-gst-hst-rebate home-buyers-amount quebec-tax-credit-for-access-to-homeownership ontario-land-transfer-tax-refund-for-first-time-buyers b-c-property-transfer-tax-exemption-for-first-time-buyers p-e-i-transfer-tax-exemption-for-first-time-buyers','check','home');
 if(p.disability==='yes')add('disability-tax-credit','check','health');
 if(has('events','tuition'))add('federal-tuition-amount','likely','tuition');
 if(has('events','gift'))add('charitable-donations-and-gifts','likely','gift');
 if(has('events','medical'))add('medical-expense-tax-credit','check','medical');
 if(has('events','move'))add('moving-expenses-for-work-or-study','check','move');
 if(has('work','stockOptions'))add('employee-stock-option-deduction','check',"Vérifiez la déduction pour options d’achat d’actions sur votre T4. L’avantage imposable et la déduction sont deux montants distincts.");
 if(has('work','reservePay'))add('indian-act-section-87-tax-exemption','check',"Vérifiez si vous êtes inscrit ou avez le droit de l’être en vertu de la Loi sur les Indiens et quels liens rattachent votre emploi à une réserve.");
 if(senior){
  add('old-age-security-pension-oas','check',"Vérifiez votre lettre de Service Canada et le nombre d’années où vous avez habité au Canada depuis vos 18 ans.");
  if(modestOrUnknown || priorYearChanged || (p.income==='50to75' && (partner||!has('household','alone'))))add('guaranteed-income-supplement-gis','check',"Si vous recevez la Sécurité de la vieillesse, vérifiez le plafond de revenu de votre ménage.");
 }

 if(family && modestOrUnknown)add('ontario-child-benefit b-c-family-benefit alberta-child-and-family-benefit new-brunswick-child-tax-benefit northwest-territories-child-benefit nunavut-child-benefit p-e-i-child-benefit','check',"Vérifiez la part provinciale ou territoriale sur votre avis de prestations pour enfants. Le revenu de 2025 et le nombre d’enfants entrent dans le calcul.");
 if(rents)add('quebec-solidarity-tax-credit manitoba-renters-affordability-tax-credit','check','rent');
 if(childSaver)add('canada-education-savings-grant registered-education-savings-plan-resp quebec-education-savings-incentive-qesi','check',"Vous épargnez pour un enfant. Demandez au fournisseur de votre REEE quelles subventions il peut demander.");
 if((worker||business) && (modestOrUnknown || (p.income==='50to75' && (partner||family||region==='Nunavut'))) && (p.age!=='under18'||family||partner))add('canada-workers-benefit','check','income');
 if(owns && senior && !extraHigh && p.income!=='75to100' && p.income!=='60to100')add('ontario-senior-homeowners-property-tax-grant','check',"Dans votre déclaration de l’Ontario de 2025, vérifiez votre âge, votre revenu et les impôts fonciers payés pour votre résidence principale.");
 if(['70to71','72plus'].includes(p.age) && has('events','medical') && !extraHigh && p.income!=='75to100')add('ontario-seniors-care-at-home-tax-credit','check',"L’un des partenaires avait-il au moins 70 ans au 31 décembre 2026? Vérifiez quelle part de vos frais médicaux est reconnue en Ontario.");
 if(rents && !extraHigh)add('b-c-renters-tax-credit','check','rent');
 if((rents||owns) && !extraHigh)add('ontario-energy-and-property-tax-credit','check',"Vérifiez vos frais de logement de 2025 et votre avis de la prestation Trillium de l’Ontario.");
 if(family && !extraHigh)add('ontario-child-benefit b-c-family-benefit alberta-child-and-family-benefit new-brunswick-child-tax-benefit northwest-territories-child-benefit nunavut-child-benefit p-e-i-child-benefit','check',"Votre déclaration de 2025 et le nombre d’enfants à votre charge déterminent la part provinciale de votre prestation pour enfants.");
 if(family && (worker||business||has('work','student')))add('child-care-expenses ontario-childcare-access-and-relief-from-expenses-credit quebec-childcare-expense-tax-credit','check',"Avez-vous payé des frais de garde pour vous permettre ou permettre à votre partenaire de travailler ou d’étudier? Vérifiez vos reçus.");
 if(worker)add('canada-employment-amount','auto','employment');
 if(has('events','medical')){
  if(modestOrUnknown && (worker||business))add('refundable-medical-expense-supplement quebec-refundable-tax-credit-for-medical-expenses','check','medical');
 }
  if((rents||owns) && (family||partner||senior||['25to49','50to64','unsure'].includes(p.age)||!p.age||!has('household','alone')))add('quebec-shelter-allowance','check',"Vous ou votre conjoint avez un enfant à charge, ou l’un de vous aura 50 ans ou plus d’ici le 30 septembre 2027. Votre revenu familial, vos frais de logement et votre épargne comptent aussi.");
 if(owns)add('b-c-home-owner-grant','check',"Si vous habitez votre propre maison, vérifiez si vous avez demandé la subvention de cette année.");
 if(owns && (family||senior||p.disability==='yes'||has('events','widowed')||p.age==='50to64'))add('b-c-property-tax-deferment','check',"C’est un prêt avec intérêts. Vérifiez les conditions pour les propriétaires de 55 ans ou plus, les conjoints survivants, les personnes handicapées ou les familles qui soutiennent un enfant.");
 if(has('events','buy'))add('saskatchewan-first-time-home-buyers-tax-credit','check',"Avez-vous acheté la maison en Saskatchewan? Vérifiez les montants provincial et fédéral pour l’achat d’une habitation.");
 if(!partner && !has('household','other') && (has('household','alone')||family) && (rents||owns))add('quebec-amount-for-a-person-living-alone','check',"Si vous avez tenu un logement toute l’année, vérifiez qui y a habité avec vous, y compris vos enfants majeurs.");
 if((modest||p.income==='50to75'||priorYearChanged) && (p.age!=='under18'||family||partner))add('quebec-grocery-and-energy-payment','check',"Vérifiez si vous aviez droit au crédit pour solidarité de juillet 2025 à juin 2026. Cherchez un versement distinct du Québec.");
 if(owns)add('manitoba-homeowners-affordability-tax-credit','check',"Vérifiez le montant des impôts fonciers de votre résidence et si vous devez présenter une demande.");
 if(has('events','buy')){
  add('home-buyers-amount b-c-property-transfer-tax-exemption-for-first-time-buyers ontario-land-transfer-tax-refund-for-first-time-buyers p-e-i-transfer-tax-exemption-for-first-time-buyers quebec-home-buyers-tax-credit quebec-tax-credit-for-access-to-homeownership first-time-home-buyers-gst-hst-rebate','check','home');
 }
 if(business)add('home-workspace-for-the-self-employed business-use-of-a-personal-vehicle business-accounting-and-legal-fees gst-hst-input-tax-credits','check','business');
 if(worker)add('union-dues-and-mandatory-professional-fees','check',"Si vous avez payé des cotisations pour votre travail, vérifiez votre feuillet d’emploi et vos reçus.");
 // Household net income is not adjusted family net income; use it for triage only.
 if((worker||business) && (modestOrUnknown || (partner&&p.income==='50to75')) && (p.age!=='under18'||family||partner)){
   add('quebec-work-premium','check','income');
   if(worker)add('ontario-lift-credit','check','income');
 }
 if((p.age!=='under18'||family||partner) && (modest || p.income==='50to75' || p.income==='60to100' || (family&&p.income==='75to100') || (priorYearChanged&&p.income&&p.income!=='unsure')))add('canada-groceries-and-essentials-benefit','check',"Vérifiez le revenu inscrit dans votre déclaration de 2025. Il détermine les versements pour l’épicerie de juillet 2026 à juin 2027.");
 if(modest && (p.age!=='under18'||family||partner)){
  add('new-brunswick-harmonized-sales-tax-credit nova-scotia-affordable-living-tax-credit','check','income');
 }
 if(has('work','student') && !has('events','tuition'))add('federal-tuition-amount','check',"Vous avez étudié. Vérifiez si vous avez payé des frais de scolarité admissibles ou s’il vous reste des frais inutilisés d’une année antérieure.");
 if(has('work','student'))add('government-student-loan-interest','check',"Avez-vous payé des intérêts sur un prêt étudiant gouvernemental admissible?");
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
  if(!(has('household','alone')&&(senior||p.age==='under18')))add('canada-disability-benefit-for-adults','check',"La personne de 18 à 64 ans doit satisfaire elle-même aux critères, notamment être admissible au crédit d’impôt pour personnes handicapées.");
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
  if(p.income!=='over150')add('saskatchewan-active-families-benefit','check',"Si vous avez payé des frais d’activités sportives, artistiques ou récréatives pour votre enfant, vérifiez le reçu et le plafond de revenu sur le formulaire de la Saskatchewan.");
  add('newfoundland-and-labrador-physical-activity-tax-credit','check',"Si vous avez payé une activité physique admissible pour vous ou votre famille, vérifiez le programme et le reçu d’inscription.");
 }
 if(family && !partner)add('amount-for-an-eligible-dependant','check','dependants');
 if(partner && modest)add('spouse-or-common-law-partner-amount','check',"Si vous subveniez aux besoins d’un partenaire à très faible revenu, vérifiez le revenu net indiqué sur sa déclaration.");
 if(family)add('nunavut-amount-for-young-children','check',"Aviez-vous un enfant de moins de 6 ans durant l’année qui habitait habituellement chez vous à la fin de l’année? Vérifiez qui peut demander le montant dans votre famille.");
 if(has('work','student')||has('events','tuition'))add('saskatchewan-graduate-retention-program','check',"Si vous avez terminé un programme admissible et habitez en Saskatchewan, vérifiez la date de votre diplôme et votre certificat du programme de rétention des diplômés.");
 if(has('events','tuition')){
  add('tuition-transfer-to-a-parent-or-grandparent','check',"S’il vous reste des frais de scolarité de cette année après avoir utilisé le montant nécessaire, vérifiez si vous pouvez en transférer une partie à un parent ou à un grand-parent.");
  if(['25to49','50to64'].includes(p.age))add('canada-training-credit','check',"Vérifiez votre plafond du crédit canadien pour la formation sur votre dernier avis de l’ARC. Vos frais et votre âge à la fin de l’année doivent aussi respecter les critères.");
 }
 if(senior){
  add('newfoundland-and-labrador-seniors-benefit','check',"Vérifiez le revenu inscrit sur votre déclaration de 2025 et, s’il y a lieu, sur celle de votre partenaire. L’ARC se sert de cette année pour établir les versements.");
  if(owns)add('alberta-seniors-property-tax-deferral','check',"Si votre participation dans la résidence principale est suffisante, vous pourriez emprunter sur sa valeur pour payer les impôts fonciers. Vous devrez rembourser le prêt avec intérêts.");
  if(owns)add('new-brunswick-seniors-home-renovation-tax-credit','check',"Avez-vous payé des travaux durables pour rendre un logement plus sécuritaire ou accessible à une personne âgée? Vérifiez les coûts et qui habite le logement.");
  if(worker||business)add('quebec-career-extension-tax-credit','check',"Votre revenu de travail admissible après 65 ans était-il assez élevé? Vérifiez les critères d’âge et de revenu dans la déclaration du Québec.");
  if(['70to71','72plus'].includes(p.age) && has('events','medical'))add('quebec-independent-living-tax-credit-for-seniors','check',"Si vous avez payé du matériel admissible pour demeurer chez vous ou un séjour en unité de réadaptation, vérifiez les dépenses reconnues.");
 }
 if((senior||p.disability==='yes') && owns)add('home-accessibility-tax-credit','check',"Avez-vous apporté des changements durables à votre logement pour qu’une personne de 65 ans ou plus ou admissible au crédit pour personnes handicapées puisse s’y déplacer en sécurité? Vérifiez les coûts.");
 if(p.disability==='yes'){
  if(!(has('household','alone')&&(senior||p.age==='under18')))add('newfoundland-and-labrador-disability-benefit','check',"Vérifiez si une personne de 18 à 64 ans de votre ménage a été reconnue admissible au crédit d’impôt pour personnes handicapées de l’ARC. La province tient aussi compte du revenu.");
  if(p.care==='yes')add('unused-disability-amount-from-a-dependant','check',"Si un proche dépend de vous pour ses besoins essentiels et que l’ARC a confirmé son admissibilité, vérifiez s’il peut vous transférer la part inutilisée de son crédit pour personnes handicapées.");
  if(worker||business||has('work','student'))add('disability-supports-for-work-or-school','check',"Si vous avez payé vous-même des produits ou services de soutien liés à un handicap pour travailler ou étudier, vérifiez les dépenses admissibles.");
  if((has('saving','general')||childSaver||has('saving','retirement')) && !(has('household','alone')&&(['50to64','65to69','70to71','72plus'].includes(p.age))))add('rdsp-disability-savings-grant-and-bond','check',"Le régime d’épargne est-il destiné à une personne que l’ARC a reconnue admissible au crédit pour personnes handicapées? Vérifiez son âge et son revenu. Les subventions et les bons cessent après l’année de ses 49 ans.");
 }
 if(owns)add('quebec-solidarity-tax-credit','check',"Si vous étiez propriétaire au Québec, vérifiez le numéro sur votre compte de taxes municipales. Le revenu et votre situation au 31 décembre de l’année de référence comptent.");
 if(modest && !rents && !owns && p.age!=='under18')add('quebec-solidarity-tax-credit','check',"Vous pourriez avoir droit au volet relatif à la taxe de vente même sans être locataire ni propriétaire. Vérifiez votre revenu, votre âge et votre résidence au Québec pour l’année de versement.");
 if(region==='Northwest Territories'||region==='Nunavut')add('northwest-territories-cost-of-living-tax-credit nunavut-cost-of-living-tax-credit','check','territorial');
 if(['Northwest Territories','Nunavut','Yukon'].includes(region))add('northern-residents-deductions','check','northern');
 if(region==='Prince Edward Island' && p.age!=='under18')add('p-e-i-essentials-benefit','check',"Aviez-vous au moins 19 ans et habitiez-vous à l’Île-du-Prince-Édouard au début du trimestre de versement? Un revenu élevé ne vous exclut pas nécessairement.");
 if(business){
  add('cpp-or-qpp-contributions-on-self-employment-income','check',"Si votre revenu de travail autonome a entraîné des cotisations à un régime de rentes, votre logiciel peut calculer l’allègement fiscal correspondant.");
  if(has('events','start'))add('gst-hst-small-supplier-threshold','check',"Vérifiez si vous devez vous inscrire à la TPS/TVH. Tenez compte de vos ventes et du type d’activité de votre entreprise.");
  if(region==='Quebec')add('quebec-parental-insurance-premiums-on-self-employment-income','check',"Si vous avez payé des cotisations au RQAP sur vos revenus de travail autonome, vérifiez leur traitement dans votre logiciel d’impôt.");
 }
 if(modestOrUnknown && (modest||worker||business||senior||family||partner||rents||owns) && p.age!=='under18')add('ontario-sales-tax-credit saskatchewan-low-income-tax-credit newfoundland-and-labrador-income-supplement','check',"Vérifiez la part provinciale sur votre avis de prestations de l’ARC. Elle est comprise dans un versement combiné.");
 if(middle && (family||partner) && p.age!=='under18')add('ontario-sales-tax-credit saskatchewan-low-income-tax-credit','check',"Votre tranche de revenu de 2026 ne donne qu’une indication. Vérifiez le revenu de 2025 et la taille de votre famille avant de compter sur ce versement.");
 if((rents||owns) && !extraHigh)add('northern-ontario-energy-credit','check',"Votre résidence principale était-elle dans un district admissible du Nord de l’Ontario le 31 décembre 2025? Si oui, vérifiez ces frais de logement.");
 if(extraHigh && family)add('ontario-child-benefit b-c-family-benefit','check',"Le revenu de 2025 et le nombre d’enfants déterminent le versement. Une famille plus nombreuse ou dont le revenu de 2025 était plus faible pourrait y avoir droit.");
 if((middle||extraHigh) && (has('events','job')||has('events','prior')))add('newfoundland-and-labrador-income-supplement saskatchewan-low-income-tax-credit ontario-sales-tax-credit','check',"Votre revenu a-t-il changé? Ces versements dépendent de votre déclaration de 2025. Vérifiez-la avant de conclure que vous n’y avez pas droit.");
 // Added last so an unanswered questionnaire never implies special eligibility.
 add('basic-personal-amount','auto','basic');
 const result=[];
 for(const [id,m] of picked){
  const r=records.find(x=>x.id===id);
  if(!r||!included(r)||(r.jurisdiction!=='Federal'&&r.jurisdiction!==region))continue;
  const why=m.why;
  const v=globalValues[id];
  const hi=v?Math.round(100*v.max*(region==='Quebec'?.835:1))/100:null;
  let value=hi!==null?"De 0 $ à environ "+money(hi)+" d’impôt fédéral en moins. "+v.reason:((region==='Quebec'&&r.worth_quebec)||r.worth_display||r.readerAmount?.label||"Votre montant dépend des règles du programme.");
  if(id==='medical-expense-tax-credit'&&region==='Quebec'&&!r.worth_quebec)value="Chaque dollar de frais médicaux admissibles qui dépasse le seuil réduit l’impôt fédéral d’environ 0,12 $. La déclaration du Québec a ses propres règles.";
  if(id==='disability-tax-credit'&&region==='Quebec'&&!r.worth_quebec)value="Au Québec, un adulte admissible au crédit pourrait économiser jusqu’à environ 1 210 $ d’impôt fédéral en 2026. Un crédit provincial ou un supplément particulier pourrait s’ajouter.";
  if(region==='Quebec'&&!r.worth_quebec){
   const qcExamples={
    'federal-tuition-amount':"Au Québec, chaque tranche de 1 000 $ de frais de scolarité admissibles que vous pouvez demander cette année réduit l’impôt fédéral d’environ 117 $.",
    'charitable-donations-and-gifts':"Par exemple, au Québec, un reçu de don de 500 $ pourrait réduire votre impôt fédéral d’environ 96 $. Le crédit du Québec se calcule séparément.",
    'basic-personal-amount':"Au Québec, jusqu’à environ 1 920 $ d’impôt fédéral en moins en 2026. Le montant dépend de votre revenu et de l’impôt à payer.",
    'pension-income-amount':"Au Québec, jusqu’à environ 235 $ d’impôt fédéral en moins en 2026 sur un revenu de pension admissible.",
    'age-amount-for-people-65-and-older':"Au Québec, jusqu’à environ 1 080 $ d’impôt fédéral en moins en 2026. Le crédit dépend de votre revenu."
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
  value="L’économie d’impôt dépend du montant admissible et du taux d’imposition de la personne qui le demande.";
 if(id==='canada-child-benefit'){
  phase=38237;
  const months="juillet 2026 à juin 2027",one="un enfant admissible qui habite avec vous à temps plein";
  if(b && b[1]!==null){
   const range=n=>{const lo=ccbMonthly(b[1],n),hi=ccbMonthly(b[0],n);return lo===hi?money(hi):money(lo)+'–'+money(hi);};
   value="Si le revenu de 2025 retenu par l’ARC se situait dans la fourchette que vous avez choisie pour 2026, "+one+" pourrait représenter environ "+range(8157)+" par mois pour un enfant de moins de 6 ans"+(baby?'':", ou "+range(6883)+" de 6 à 17 ans")+' ('+months+').';
  }else if(b){value="Le montant mensuel dépend du revenu de 2025, du nombre d’enfants, de leur âge et des modalités de garde. Un revenu supérieur à 150 000 $ ne vous exclut pas nécessairement. Consultez votre avis de l’ARC pour connaître "+months+'.';}
  else value="Jusqu’à 679,75 $ par mois pour un enfant de moins de 6 ans (8 157 $ pour 12 mois d’admissibilité)"+(baby?'':", ou 573,58 $ par mois de 6 à 17 ans")+', '+months+". L’ARC tient compte du revenu de 2025 et de la garde de l’enfant.";
  if(b)example="Par exemple, avec "+money(b[2])+" de revenu de 2025 retenu par l’ARC"+(partner?" pour vous et votre partenaire ensemble":'')+" et "+one+", le montant mensuel estimé est de "+money(ccbMonthly(b[2],8157))+" de moins de 6 ans"+(baby?'':" ou "+money(ccbMonthly(b[2],6883))+" de 6 à 17 ans")+". Le calcul change en cas de garde partagée ou si vous avez plusieurs enfants.";
 }
 if(id==='canada-workers-benefit'){
  const special=['Quebec','Alberta','Nunavut'].includes(region);
  if(special)value=region+" applique son propre calcul de l’allocation pour les travailleurs. Le résultat peut dépendre de votre revenu de travail, de votre situation familiale et de votre admissibilité au crédit pour personnes handicapées.";
  else if(!local)value="Selon les règles générales de 2026, l’allocation de base peut atteindre 1 665 $ pour un adulte seul sans enfant ou 2 869 $ pour une famille. L’Alberta, le Québec et le Nunavut appliquent des règles différentes.";
  else if(alone){
   phase=27392;
   const maximum=b?Math.max(0,Math.round(1665-.15*Math.max(0,b[0]-phase))):1665;
   value="De 0 $ à environ "+money(maximum)+" selon les règles générales de l’allocation de base de 2026. Le calcul suppose que vous êtes une personne seule sans enfant et que le revenu indiqué sur le formulaire se situe dans la fourchette choisie. Votre revenu de travail compte aussi. Le supplément pour personnes handicapées a ses propres règles.";
  }else if(family||partner){phase=31251;value="L’allocation de base selon les règles générales de 2026 peut atteindre 2 869 $ pour une famille. Elle diminue lorsque le revenu inscrit sur le formulaire augmente. Pour un couple dont les deux partenaires travaillent, jusqu’à 16 714 $ du revenu de travail du partenaire qui gagne le moins peuvent être exclus.";}
  else value="Selon les règles générales de 2026, jusqu’à 1 665 $ pour un adulte seul sans enfant ou 2 869 $ pour une famille. Le revenu de travail et le revenu rajusté déterminent le montant.";
 }
 if(id==='guaranteed-income-supplement-gis'&&partner)value="Votre revenu combiné et le fait que votre conjoint touche ou non la pension de la Sécurité de la vieillesse influent sur votre versement mensuel. Vérifiez le seuil qui s’applique à votre situation.";
 if(id==='canada-groceries-and-essentials-benefit'){
  phase=46432;
  if(partner)value="Jusqu’à 890 $ par année pour un couple"+(family?", plus 234 $ par enfant admissible de moins de 19 ans":'')+". L’ARC utilise vos revenus combinés de 2025 pour calculer les versements de juillet 2026 à juin 2027.";
  else if(family)value="Le versement dépend du nombre d’enfants, du revenu de 2025 et de la présence d’un partenaire. Vérifiez le montant familial sur votre avis de l’ARC pour juillet 2026 à juin 2027.";
  else if(!alone)value="Le montant dépend de votre revenu de 2025 et de votre situation familiale. Consultez votre avis de l’ARC pour juillet 2026 à juin 2027.";
  else if(p.income==='50to75'||p.income==='60to100')value="Pour une personne seule sans enfant, le revenu rajusté de 2025 doit être inférieur à 60 012 $ pour les versements de juillet 2026 à juin 2027. Consultez le montant sur votre avis de l’ARC.";
 }
 if(id==='b-c-family-benefit'){
  phase=30176;value="Jusqu’à 145,83 $ par mois pour le premier enfant, 91,66 $ pour le deuxième et 75 $ pour chaque enfant suivant. Le revenu familial de 2025 détermine les versements de juillet 2026 à juin 2027.";if(!partner)value+=" Une famille monoparentale pourrait avoir droit à un supplément.";
 }
 if(id==='ontario-child-benefit'){phase=26865;value="Jusqu’à 146,66 $ par mois pour chaque enfant admissible, de juillet 2026 à juin 2027. Le montant dépend du revenu de 2025, du nombre d’enfants et des modalités de garde.";}
 if(id==='canada-learning-bond'){value="Jusqu’à 2 000 $ dans le REEE d’un enfant admissible, sans cotisation. De juillet 2026 à juin 2027, le plafond de revenu de 2025 est de 58 523 $ pour une famille comptant jusqu’à trois enfants. Il augmente pour les familles plus nombreuses. Des années d’admissibilité antérieures peuvent aussi compter.";}
 if(id==='canada-education-savings-grant'){value="La subvention de base correspond à 20 % des cotisations au REEE d’un enfant admissible. Elle est habituellement plafonnée à 500 $ par enfant par année, ou à 1 000 $ s’il reste des droits inutilisés. Le plafond à vie est de 7 200 $.";
  example="Par exemple, un dépôt de 500 $ dans le REEE d’un enfant peut donner 100 $ de subvention de base s’il reste assez de droits. Vérifiez son âge et les cotisations des années précédentes.";}
 if(id==='ontario-energy-and-property-tax-credit'){value="Pour 2025, vos "+(owns?"impôts fonciers":rents?'rent':"frais de logement")+", votre âge et votre revenu familial déterminent ce volet de la prestation Trillium de l’Ontario. Vérifiez le montant sur votre avis de l’ARC pour juillet 2026 à juin 2027.";
  example=owns?"Si vous étiez aussi propriétaire de votre résidence principale en Ontario en 2025, utilisez les impôts fonciers payés cette année-là. Un couple déclare les frais de logement une seule fois.":rents?"Si vous étiez aussi locataire de votre résidence principale en Ontario en 2025, utilisez le loyer admissible payé cette année-là. Un couple déclare les frais de logement une seule fois.":'';}
 if(id==='northern-ontario-energy-credit'){phase=partner||family?65356:alone?50833:undefined;value="Si votre résidence principale se trouvait dans un district admissible du Nord de l’Ontario à la fin de 2025, ce crédit peut atteindre "+(partner||family?"290 $ pour un couple ou une famille":alone?"189 $ pour une personne seule sans enfant":"189 $ pour un adulte ou 290 $ pour un couple ou une famille")+" pour l’année. Cette somme fait partie du même versement de la prestation Trillium.";
  example=owns?"Vérifiez le district de votre résidence et votre compte d’impôts fonciers de 2025. Le formulaire ON-BEN sert autant au crédit pour les coûts d’énergie dans le Nord qu’aux crédits liés au logement.":rents?"Vérifiez le district de votre résidence et vos reçus de loyer de 2025. Le formulaire ON-BEN sert autant au crédit pour les coûts d’énergie dans le Nord qu’aux crédits liés au logement.":'';}
 if(id==='ontario-sales-tax-credit'){phase=partner||family?senior?37273:36309:alone?29047:undefined;value="Jusqu’à 378 $ par année par adulte admissible et par enfant admissible de moins de 19 ans. Cette somme fait partie du même versement de la prestation Trillium de l’Ontario. L’ARC utilise le revenu de 2025.";}
 if(id==='saskatchewan-low-income-tax-credit'){phase=39345;value=alone?"Jusqu’à 460 $ par année pour un adulte seul sans enfant.":partner?"Jusqu’à 920 $ par année pour un couple"+(family?", plus 181 $ pour chacun des deux premiers enfants":'')+'.':r.worth_display;value+=" L’ARC utilise le revenu de 2025 pour les versements de juillet 2026 à juin 2027.";}
 if(id==='newfoundland-and-labrador-income-supplement'){phase=40000;value=partner?"Jusqu’à 589 $ par année pour un couple"+(family?", plus 231 $ par enfant admissible de moins de 19 ans":'')+'.':alone?"Jusqu’à 520 $ par année pour une personne seule sans enfant.":r.worth_display;value+=" L’ARC utilise le revenu de 2025 pour les versements de juillet 2026 à juin 2027.";}
 if(id==='b-c-renters-tax-credit'){phase=66189;value="Jusqu’à 400 $ dans votre déclaration de la Colombie-Britannique de 2026. Le montant diminue à partir d’un revenu rajusté de 66 189 $ et tombe à zéro à 86 189 $. Un couple qui vit ensemble fait une seule demande.";}
 if(id==='quebec-solidarity-tax-credit'){
  // A 2026 filing plan concerns the next payment cycle. The published 2025 thresholds do not apply.
  value=(partner?"Vos revenus combinés de 2026 servent à calculer les versements de juillet 2027 à juin 2028. ":"Votre revenu de 2026 sert à calculer les versements de juillet 2027 à juin 2028. ")+(owns?"Utilisez le numéro matricule qui figure sur le compte de taxes municipales du logement où vous habitiez le 31 décembre 2026.":rents?"Utilisez votre relevé 31 de 2026 pour remplir l’annexe D de votre déclaration du Québec de 2026.":"Le volet relatif à la taxe de vente s’applique même si vous n’êtes ni locataire ni propriétaire.");
 }
 if(id==='nova-scotia-affordable-living-tax-credit'){phase=30000;value="Le montant de base peut atteindre 255 $ par année. Des sommes peuvent s’ajouter pour les enfants admissibles. L’ARC utilise le revenu de votre déclaration de 2025 et, s’il y a lieu, celui de votre partenaire.";}
 if(id==='northwest-territories-child-benefit'){value="Le montant dépend de l’âge des enfants et de votre revenu familial de 2025. Pour un enfant de moins de 6 ans et un revenu inférieur à 30 000 $, il est de 67,91 $ par mois de juillet 2026 à juin 2027.";}
 if(id==='ontario-senior-homeowners-property-tax-grant')phase=partner?45000:alone?35000:undefined;
 if(id==='ontario-seniors-care-at-home-tax-credit')phase=35000;
 if(id==='child-disability-benefit')phase=82847;
 if(id==='alberta-child-and-family-benefit')phase=28116;
 if(id==='child-care-expenses'){value="Les frais de garde admissibles réduisent le revenu imposable. Votre économie dépend de la personne qui les déduit, de l’âge de l’enfant et du montant payé.";
  example=partner?"Si vous avez payé des frais de garde pour travailler, c’est généralement le partenaire ayant le revenu le moins élevé qui les déduit. Des exceptions s’appliquent notamment pendant certaines périodes d’études, de maladie ou de séparation.":"Si vous avez payé des frais de garde pour travailler ou étudier, partez du montant qui reste à votre charge après les remboursements.";}
 if(id==='rrsp-contribution-deduction'){value="Déduire une cotisation à un REER réduit votre revenu imposable. L’économie dépend du taux d’imposition applicable et de vos droits de déduction inutilisés.";
  example="Par exemple, une déduction de 1 000 $ dans la limite de vos droits vous fait économiser environ 300 $ si cette tranche de revenu est imposée à 30 %. La cotisation et la déduction peuvent relever d’années différentes.";}
 if(id==='quebec-work-premium'&&!alone&&!(family&&partner))value="Le versement dépend de votre revenu de travail, du revenu familial retenu par le Québec et de la présence d’un partenaire ou d’un enfant à charge. Consultez l’annexe P selon votre situation familiale.";
 if(id==='basic-personal-amount'&&!local && !p.income)value="Si vous devez de l’impôt fédéral, ce montant peut le réduire. Les logiciels d’impôt l’incluent généralement d’office.";
 if(local&&region!=='Quebec')value=value.replace(/,? before (?:any |the )?Quebec(?:’s)? adjustment/gi,'').replace(/ The federal saving is smaller in Quebec\./g,'');
 const incomeNote=b&&phase!==undefined&&(b[1]===null||b[1]>phase)?"Le montant pourrait être réduit selon votre revenu.":'';
 return {value,example,incomeNote,incomeStatus:incomeNote?'may-be-reduced':''};
}
function summary(matches) {
 return matches.length===1?"Une mesure pourrait s’appliquer. Voyez la prochaine étape.":matches.length+" mesures possibles. Commencez par les étapes ci-dessus, puis vérifiez les autres mesures pertinentes.";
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
 const groups=[['automatic',"Généralement automatique après la déclaration"],['return',"Inscrire dans votre déclaration"],['separate',"Faire une demande ou une démarche distincte"],['review',"Autres démarches à vérifier"]].map(([id,label])=>({id,label,rows:[]}));
 model.actions.forEach((x,i)=>{if(!all&&!model.isIncluded(i))return;const group=groups.find(g=>g.id===x.effortGroup)||groups[3];group.rows.push({x,i,status:model.states[i]});});
 return groups.filter(g=>g.rows.length);
}
const actionPath=(act,ai=false)=>act.slug?'fr/fiches/'+encodeURIComponent(act.slug)+(ai?'.json':'/'):(typeof act.href==='string'&&/^\/(?!\/)[a-z0-9/_-]+\/$/.test(act.href)?act.href.slice(1):'');
const stepLabel=s=>({done:"Terminé",later:"Pour plus tard",todo:"À faire"})[s]||"À faire";
function copyPlan(model,base,ai=false){
 const headline=ai?"Aide-moi à suivre ce plan pour ma déclaration de revenus canadienne de 2026. Explique la prochaine démarche, vérifie les liens officiels et demande-moi les renseignements manquants. La liste ne confirme pas mon admissibilité.":"Mon plan pour la déclaration de revenus canadienne de 2026";
 let number=0;return headline+'\n\n'+model.actions.flatMap((act,i)=>{
  if(model.isIncluded&&!model.isIncluded(i))return [];
  const branch=act.branch?.[model.branches[i]], lines=[(++number)+'. '+act.title+' ['+stepLabel(model.states[i])+']',act.why,"À faire — "+act.step];
  if(branch?.text)lines.push("Ma prochaine étape : "+branch.text);
  if(act.keep?.length)lines.push("À conserver — "+act.keep.join(' '));
  if(act.effort)lines.push("Démarches à prévoir : "+act.effort);
  if(act.displayValue||act.value)lines.push("Montant — "+(act.displayValue||act.value));
  if(act.deadline?.label)lines.push("Date — "+act.deadline.label);
  if(act.source)lines.push("Renseignements officiels : "+act.source);
  const path=actionPath(act,ai);if(path)lines.push(new URL(path,base).href);
  return lines.filter(Boolean).join('\n');
 }).join('\n\n');
}
const takeAway=(matches,base,ai=false)=>{
 const link=r=>new URL('fr/fiches/'+encodeURIComponent(r.slug)+(ai?'.json':'/'),base).href;
 const intro=ai?"Explique en français clair ces mesures fiscales canadiennes pour 2026. Présente-les comme des pistes. Vérifie les conditions d’admissibilité et les dates auprès des sources officielles. Demande-moi les renseignements nécessaires avant d’estimer une économie. N’additionne pas les exemples ni les plafonds.":"Ma liste fiscale canadienne pour 2026. Confirmer les conditions d’admissibilité et les dates auprès de chaque source officielle.";
 return intro+'\n\n'+matches.map(({r,g,value,cycle})=>[r.title+' — '+({auto:"Généralement automatique",likely:"Correspondance probable",check:"À vérifier"}[g]),value,...(cycle?["Période de versement : "+cycle]:[]),"Prochaine étape : "+(r.steps?.[0]||r.how),...(r.keep_these?.length?["À conserver — "+r.keep_these.join(' ')]:[]),...(r.deadlineNote?["Date — "+r.deadlineNote]:[]),link(r)].join('\n')).join('\n\n');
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
      const fr=document.documentElement.lang.startsWith('fr'),caption=fr?'Partager':"Partager";
      const link=a(caption,path,'qs-item');
      link.setAttribute('data-share-item','');link.dataset.sharePath='/'+path.replace(/^\//,'');link.dataset.shareTitle=title;
      link.setAttribute('aria-label',fr?'Partager « '+title+' »':"Partager "+title);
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
  early.textContent=model?"Mettre à jour mes résultats":"Voir mes résultats";
 }
 function editAt(n=0){if(readShare(location.hash))history.replaceState(null,'',location.pathname+location.search);go(n);}
 function go(n,focus=true){
  step=n;form.hidden=false;results.hidden=true;fields.forEach((f,i)=>{f.hidden=i!==n;});get('fback').disabled=n===0;get('fback').hidden=n===0;
  get('fstepstatus').textContent='Question '+(n+1)+' sur '+fields.length;
  get('fprogress').value=n+1;get('fnext').textContent=n===fields.length-1?(model?"Mettre à jour mes résultats":"Voir mes résultats"):"Continuer";earlyButton();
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
   const prior=f.dataset.name==='income'?{under30:"Moins de 30 000 $", '30to60':"De 30 000 $ à moins de 60 000 $", '60to100':"De 60 000 $ à moins de 100 000 $"}:f.dataset.name==='events'?{separated:"Je me suis séparé de mon partenaire ou mon partenaire est décédé"}:{};
   for(const key of vs){if(!Object.hasOwn(prior,key)||[...f.querySelectorAll('input')].some(i=>i.value===key))continue;
    const label=el('label','','fc'),option=el('input');option.type=f.dataset.name==='events'?'checkbox':'radio';option.name=f.dataset.name;option.value=key;
    label.append(option,el('span',prior[key]+" (d’après le lien que vous avez enregistré)"));f.querySelector('.fs-answers').append(label);
   }
   const inputs=[...f.querySelectorAll('input')],clean=vs.includes('unsure')?['unsure']:vs;
   for(const i of inputs)i.checked=clean.includes(i.value);
  }
 }
 function card(m){
  const {r}=m,n=el('article','','fcard'),head=el('h4');head.append(a(r.title,'fr/fiches/'+encodeURIComponent(r.slug)+'/'));n.append(head);
  const line=el('div','','fs-card-heading');line.append(head,itemShare('fr/fiches/'+encodeURIComponent(r.slug)+'/',r.title));n.append(line);
  const info=el('details','','fs-card-info');const toggle=el('summary',"Étapes et précisions");toggle.setAttribute('aria-label',"Étapes et précisions pour "+r.title);info.append(toggle);
  const planStep=model.actions.find(x=>x.slug===r.slug);
  n.append(el('p',m.value||planStep?.displayValue,'fs-worth'));info.append(el('p',m.why||r.hook,'fwhy'));
  const action=el('p','','fline');action.append(el('strong',"Votre prochaine étape. "),document.createTextNode(planStep?.step||r.steps?.[0]||r.how||r.action_display));info.append(action);
  const tags=el('div','','fs-tags');tags.append(el('span',planStep?.effort||r.action_display||r.readerProfile?.action||"Vérifier mes documents fiscaux"),el('span',r.jurisdiction==='Federal'?'Partout au Canada':r.region_fr||r.jurisdiction));
  // Use the published relationship: a filing checklist link is not always a claim cutoff.
  const d=r.deadlines?.find(x=>x!=='december-31')||r.deadlines?.[0],dd=(window.DEADLINES||[]).find(x=>x.id===d);
  if(dd)tags.append(a(dd.label+' '+dd.date.slice(0,4)+" · liste de vérification",'fr/echeances/'+encodeURIComponent(d)+'/'));
  if(m.cycle)tags.append(el('span',"Période de versement : "+m.cycle.replace(/October 1, /,'1ᵉʳ octobre ').replace(/September 30, /,'30 septembre ').replace('July','juillet').replace('June','juin').replace(/ to |–/,' à ')));
  info.append(tags);
  if(r.keep_these?.length)info.append(el('p',"À conserver — "+r.keep_these.join(' '),'fs-keep'));

  if(m.incomeNote)n.append(el('p',m.incomeNote,'fs-income-note'));
  if(m.example){
   const proof=el('details','','fs-worth-details');proof.append(el('summary',"Comment le montant est calculé"));
   proof.append(el('p',m.example));
   if(r.source?.startsWith('https://')){const source=el('a',"Instructions officielles");source.href=r.source;proof.append(source);}
   info.append(proof);
  }
  const b=el('button',"Ajouter à ma liste",'btn');b.type='button';b.setAttribute('data-checklist-toggle',r.id);b.setAttribute('aria-label',"Ajouter "+r.title+" à ma liste");info.append(b);
  const idx=model.actions.findIndex(x=>x.slug===r.slug);
  if(idx>=0){const work=doButton("Faire cette étape",()=>{get('fallmatches').open=false;model.visit(idx);renderPlan(true);});work.setAttribute('aria-label',"Examiner "+r.title);info.append(work);}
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
  const t=get('fplan-toggle'),l=get('fplan-list');t.setAttribute('aria-expanded',String(show));t.textContent=show?"Masquer le plan":"Voir mon plan";l.hidden=!show;
  if(show){overview();if(focus)l.querySelector('input,button')?.focus();}
 }
 function overview(){
  const n=get('fplan-list');n.replaceChildren(el('h3',"Ma liste selon le travail à prévoir"),el('p',"Cochez une étape terminée ou ouvrez-la pour lire les instructions.",'fhelp'));
  const included=model.actions.filter((x,i)=>model.isIncluded(i)).length;
  for(const g of groupedPlan(model,expandedPlan)){
   const header=el('h4',g.label),list=el('ul','','fa-check-list');n.append(header,list);
   for(const {x,i,status} of g.rows){
    const li=el('li','','fa-check-row'),box=el('input'),lbl=el('label'),cap=el('span',x.title);box.type='checkbox';box.checked=status==='done';box.dataset.planCheck=i;
    box.setAttribute('aria-label',"Marquer comme terminé : "+x.title);lbl.append(box,cap);li.append(lbl);
    if(status==='later')li.append(el('span',"Pour plus tard",'fa-status'));
    const open=doButton("Ouvrir l’étape",()=>{model.visit(i);openOverview(false);renderPlan(true);});open.className='fa-show-step';open.setAttribute('aria-label',"Ouvrir l’étape : "+x.title);if(i===model.index)open.setAttribute('aria-current','step');li.append(open);list.append(li);
    box.addEventListener('change',()=>{model.markAt(i,box.checked?'done':'todo');get('fplan-status').textContent=(box.checked?"Étape terminée. ":"Étape remise dans les tâches à faire. ")+x.title;renderPlan(false);n.querySelector('[data-plan-check="'+i+'"]').focus({preventScroll:true});});
   }
  }
  if(model.actions.length>included){const more=doButton(expandedPlan?"Afficher seulement les étapes que j’ai ouvertes":"Afficher les "+model.actions.length+" étapes",()=>{
   expandedPlan=!expandedPlan;overview();n.querySelector('[data-expand-plan]')?.focus({preventScroll:true});
  });more.className='flink';more.setAttribute('data-expand-plan','');more.setAttribute('aria-expanded',String(expandedPlan));n.append(more);}
  const actions=el('p','','fa-check-actions'),print=doButton("Imprimer cette liste",()=>{printAll=expandedPlan;get('fprint').click();});print.className='btn';actions.append(print,a("Voir un exemple chiffré",'fr/guides/situations/'));n.append(actions);
 }
 function safeLink(label,url){if(typeof url!=='string'||!url.startsWith('https://'))return null;const l=el('a',label);l.href=url;return l;}
 function renderPlan(focus=false){
  const body=get('fplan-body'),heading=get('fheading'),progress=get('fplan-progress'),i=model.index,actions=model.actions,x=actions[i];
  body.replaceChildren();get('fundo').disabled=!model.canUndo;get('fprev').hidden=!model.canBack;
  const done=model.states.filter(s=>s==='done').length,later=model.states.filter(s=>s==='later').length;
  const batchStart=i>=3?Math.floor(i/3)*3:0;
  progress.textContent=x?(i>=model.opened?"Une autre façon d’épargner":(i>=3?"Autres vérifications · ":'')+'Démarche '+(i-batchStart+1)+' sur '+Math.min(3,model.opened-batchStart)):"Plan vérifié · "+done+(done===1?' terminée':' terminées')+(later?' · '+later+" pour plus tard":'');
  if(!x){
   heading.textContent=model.moreCount?"Vous avez passé en revue les premières étapes":later?"Vous avez mis des étapes de côté":"Vous avez terminé votre plan";
   body.append(el('p',model.moreCount?"Vous pouvez vous arrêter ici, conserver votre plan ou explorer une autre économie possible.":later?"Reprenez une étape quand vous aurez les renseignements nécessaires. Vous pouvez imprimer ou copier le plan ci-dessous.":"Vous pouvez imprimer ou copier ces étapes pour vos dossiers. Confirmez les renseignements lorsque vous faites votre déclaration.",'fa-why'));
   const nav=el('div','','fresultactions');
   if(model.moreCount){const more=doButton("Vérifier d’autres économies possibles",()=>{model.startMore();renderPlan(true);},true);more.id='fplan-more';nav.append(more);}
   if(later)nav.append(doButton("Revoir les étapes pour plus tard",()=>{model.visit(model.states.indexOf('later'));renderPlan(true);},!model.moreCount));
   else nav.append(doButton("Revoir mes étapes",()=>openOverview(true,true),!model.moreCount));body.append(nav);
  }else{
   heading.textContent=x.title;body.append(el('p',x.why,'fa-why'));
   const record=x.slug&&window.DIRECTORY.find(r=>r.slug===x.slug);
   if(record)body.append(itemShare('fr/fiches/'+encodeURIComponent(record.slug)+'/',record.title));
   else if(!x.slug&&x.href){
    const fr=document.documentElement.lang.startsWith('fr'),key=x.id,guide={
     'guide:lost-my-job':[fr?'J’ai perdu mon emploi':'I lost my job'],
     'guide:separated-or-widowed':[fr?'Je me suis séparé de mon conjoint ou mon conjoint est décédé':'My partner and I separated, or my partner died'],
     'guide:report-separation':[fr?'Je me suis séparé de mon conjoint ou mon conjoint est décédé':'My partner and I separated, or my partner died'],
     'guide:report-widowhood':[fr?'Je me suis séparé de mon conjoint ou mon conjoint est décédé':'My partner and I separated, or my partner died'],
     'guide:missed-claim':[fr?'Vous avez oublié de demander un crédit?':"Un oubli dans votre déclaration?"]
    }[key];
    if(guide&&actionPath(x))body.append(itemShare(actionPath(x),guide[0]));
   }
   if(x.displayValue||x.value){const val=el('p','','fa-value');val.append(el('strong',"Ce que vous pourriez obtenir. "),document.createTextNode(x.displayValue||x.value));body.append(val);}
   const action=el('section','','fa-instruction');action.append(el('h3',"La prochaine étape"),el('p',x.step));
   const direct=safeLink(x.sourceLabel||"Instructions officielles",x.source);if(direct)action.append(direct);body.append(action);
   for(const field of body.querySelectorAll('.fa-why,.fa-instruction p,.fa-value'))window.ReaderActions?.highlight(field);
   if(x.deadline?.label){const d=el('p','','fa-timing'),date=el('strong');date.append(safeLink(x.deadline.label,x.deadline.url)||document.createTextNode(x.deadline.label));d.append(date);body.append(d);}
   if(x.branch?.question && x.branch.have?.text && x.branch.need?.text){
    const branch=el('section','','fa-branch'),q=el('h3',x.branch.question),choices=el('div','','fresultactions'),reply=el('p','','fa-reply');
    reply.setAttribute('role','status');reply.hidden=true;const sample=el('div');branch.append(q,choices,reply,sample);
    const drawAnswer=()=>{
     const chosen=model.branches[i];for(const b of choices.children)b.setAttribute('aria-pressed',String(b.dataset.answer===chosen));
     sample.replaceChildren();if(chosen==='need'){const msg=window.ReaderActions?.template(x,picks);if(msg)sample.append(msg);}reply.replaceChildren();reply.hidden=!chosen;if(chosen){const ans=x.branch[chosen];reply.append(document.createTextNode(ans.text));window.ReaderActions?.highlight(reply);const l=safeLink(ans.sourceLabel||"Instructions officielles",ans.source);if(l)reply.append(document.createTextNode(' '),l);}
    };
    for(const key of ['have','need']){const b=doButton(x.branch[key].label||({have:"Je l’ai",need:"Il me le faut"}[key]),()=>{model.branch(key);get('fundo').disabled=!model.canUndo;drawAnswer();});b.dataset.answer=key;choices.append(b);}
    drawAnswer();body.append(branch);
   }
   const detail=el('details','','fa-details');detail.append(el('summary',"Démarches, documents et sources"));
   if(x.keep?.length){const ul=el('ul');x.keep.forEach(k=>ul.append(el('li',k)));detail.append(ul);}
   if(x.more)detail.append(el('p',x.more));const links=el('p','','fa-links');
   if(x.effort)detail.append(el('p',x.effort));
   for(const fact of x.sources||[]){const extra=safeLink(fact.label,fact.url);if(extra)links.append(extra);}
   const dest=actionPath(x);
   if(dest)links.append(a(x.slug?"Lire la fiche complète":'Read the step-by-step guide',dest));
   if(x.slug){
    if(['medical-expense-tax-credit','government-student-loan-interest','federal-tuition-amount','home-accessibility-tax-credit','adoption-expenses','pension-income-amount','home-buyers-amount','rrsp-contribution-deduction','spousal-rrsp-contributions','first-home-savings-account-fhsa','tax-free-savings-account-tfsa'].includes(x.slug))links.append(a("Estimer le montant",'fr/fiches/'+encodeURIComponent(x.slug)+'/#example'));
   }
   if(links.children.length)detail.append(links);body.append(detail);
   const nav=el('div','','fresultactions fa-actions'),advance=state=>{
    model.mark(state);get('fplan-status').textContent=(state==='done'?"Étape terminée. ":state==='later'?"Mis de côté. ":"Étape remise dans les tâches à faire. ")+x.title;renderPlan(true);
   };
   if(model.states[i]==='done'){
    nav.append(doButton("Poursuivre mon plan",()=>{model.next();renderPlan(true);},true),doButton("Marquer comme à faire",()=>advance('todo')));
   }else{
    nav.append(doButton("J’ai terminé cette étape",()=>advance('done'),true),doButton(model.states[i]==='later'?"Garder pour plus tard":"Passer pour le moment",()=>advance('later')));
   }body.append(nav);
   const share=body.querySelector('.qs-item');if(share)body.append(share);
  }
  if(!get('fplan-list').hidden)overview();window.ReaderTerms?.enhance?.(body);if(focus)focusPlan();
 }
 function renderPrint(){
  const n=get('fplan-print');n.replaceChildren(el('h2',"Ma liste pour la déclaration de revenus canadienne de 2026"));
  for(const g of groupedPlan(model,printAll)){
   n.append(el('h3',g.label));for(const {x,i,status} of g.rows){
    const row=el('section');row.append(el('h4',(status==='done'?'☑ ':'☐ ')+x.title+' · '+stepLabel(status)),el('p',x.step));
    if(model.branches[i])row.append(el('p',x.branch[model.branches[i]].text));
    if(x.keep?.length)row.append(el('p',"À conserver — "+x.keep.join(' ')));if(x.displayValue||x.value)row.append(el('p',x.displayValue||x.value));if(x.deadline?.label)row.append(el('p',"Date — "+x.deadline.label));if(x.source)row.append(el('p',x.source));const dest=actionPath(x);if(dest)row.append(el('p',new URL(dest,root()).href));n.append(row);
   }
  }
 }
 function finish(fromLink=false,early=false){
  picks=all();matches=match(window.DIRECTORY,picks);form.hidden=true;results.hidden=false;
  window.TaxPrep?.fromFinder(picks);
  const fingerprint=JSON.stringify(picks);
  if(fingerprint!==previousAnswers||!model){
   const actions=window.FinderPlan?.buildPlan?.(matches,picks)||[];
   const fallback={id:'start',title:"Rassembler vos feuillets",why:"Un feuillet fiscal indique le revenu reçu ou l’impôt déjà retenu. Vérifiez-le avant de transmettre votre déclaration.",value:"Le montant dépend de votre revenu et des montants que vous demandez.",step:"Comparez les feuillets de votre employeur, de votre banque ou de votre régime de retraite avec ceux de votre logiciel d’impôt.",keep:["Vos feuillets fiscaux et votre dernier avis de cotisation."],branch:{question:"Avez-vous vos feuillets fiscaux?",have:{label:"Je les ai",text:"Comparez le salaire ou la pension sur chaque feuillet au montant inscrit dans votre logiciel d’impôt. Vérifiez s’il manque un feuillet avant de transmettre la déclaration."},need:{label:"Il me manque un feuillet",text:"Demandez une copie à l’employeur, à la banque ou à l’administrateur du régime de retraite. Même sans revenu, produire une déclaration pourrait vous donner droit à un versement."}},slug:'basic-personal-amount',source:matches.find(m=>m.r.id==='basic-personal-amount')?.r.source};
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
  scopeText.textContent="Voici les mesures offertes à l’échelle du Canada.";
  addInfo.textContent="Ajouter ma province";
  addInfo.onclick=()=>editAt(0);
  openOverview(false);get('fallmatches').open=false;renderPlan();
  const count=matches.length,top=get('fmatch-summary');
  top.replaceChildren();top.append(el('strong',count===1?"Une mesure pourrait s’appliquer":count+" mesures pourraient s’appliquer"));
  if(count){top.append(document.createTextNode(' · '));const link=el('a',"Voir les mesures proposées");link.href='#fallmatches';link.addEventListener('click',ev=>{ev.preventDefault();const list=get('fallmatches');list.open=true;list.querySelector('summary').focus({preventScroll:true});list.scrollIntoView({block:'start',behavior:'instant'});});top.append(link);}
  const extra=get('fincome-extra');extra.replaceChildren();
  if(['60to100','75to100','100to150','over150'].includes(picks.income)){
   const missing=id=>!matches.some(m=>m.r.id===id);
   const notes=el('details','','fs-group'),heading=el('summary',"Une année antérieure ou un deuxième revenu pourrait-il changer le résultat?");notes.append(heading);
   if(many(picks.household).includes('kids')&&missing('canada-learning-bond')){
    const line=el('p',"Un enfant pourrait encore avoir droit à des sommes pour ses études au titre d’une année antérieure. Les seuils de revenu sont plus élevés pour les familles de quatre enfants ou plus. ");line.append(a("Vérifier le Bon d’études canadien",'fr/fiches/canada-learning-bond/'));notes.append(line);
   }
   if(many(picks.work).includes('employee')||many(picks.work).includes('business')){
    if(missing('canada-workers-benefit')&&(picks.disability==='yes'||(picks.income==='60to100'&&many(picks.household).includes('partner')))){
     const line=el('p',"Si les deux partenaires travaillent, une partie du revenu de travail du partenaire qui gagne le moins peut être exclue. Les règles liées au handicap peuvent aussi changer le résultat. ");line.append(a("Vérifier l’allocation canadienne pour les travailleurs",'fr/fiches/canada-workers-benefit/'));notes.append(line);
    }
   }
   if(notes.children.length>1)extra.append(notes);
  }
  get('fcount').textContent=summary(matches);get('fcards').replaceChildren();
  for(const [g,title,desc] of [['likely',"Selon vos réponses","Commencez ici. Ouvrez une fiche pour vérifier les conditions et les documents nécessaires."],['check',"À vérifier","Consultez la fiche pour savoir ce qu’il vous faut d’autre."],['auto',"Vous recevez probablement ces montants automatiquement","Vérifiez les montants dans votre logiciel une fois les feuillets saisis, puis transmettez votre déclaration."]]){
   const ms=matches.filter(m=>m.g===g);if(!ms.length)continue;
   const section=el('section','','fs-group');section.append(el('h3',title+' ('+ms.length+')'),el('p',desc,'fhelp'));ms.forEach(m=>section.append(card(m)));get('fcards').append(section);
  }
  if(hasPrior())get('fpast').textContent="Vous avez signalé une demande pour une année antérieure. Vérifiez les années visées et les dates limites avant de demander une modification.";
  else get('fpast').textContent="Voir comment la modifier.";
  lifeLinks();get('fstatus').textContent='';get('fmanual').hidden=true;
  get(general?'fchoose-title':'fheading').focus({preventScroll:true});
  results.scrollIntoView({block:'start',behavior:'instant'});
  if(fromLink!==true)window.dispatchEvent(new Event('ectb:finder_plan_created'));
 }
 function lifeLinks(){
  const wanted=new Map(),events=many(picks.events),add=(slug,t)=>wanted.set(slug,t);
  if(events.includes('baby'))add('had-a-baby',"Naissance d’un enfant");
  if(events.includes('job'))add('lost-my-job',"Perte d’emploi");
  if(events.includes('separated')||events.includes('separated_divorced')||events.includes('widowed'))add('separated-or-widowed',events.includes('widowed')?"Après le décès de votre partenaire":events.includes('separated_divorced')?"Après une séparation ou un divorce":"Séparation ou décès d’un partenaire");
  if(events.includes('start'))add('started-freelancing',"Début du travail autonome");
  if(events.includes('65'))add('turning-65',"65 ans cette année");
  if(picks.age==='70to71')add('turning-71',"Vous aurez 71 ans cette année?");
  if(picks.care==='yes')add('caring-for-a-parent',"Vous aidez un parent?");
  if(events.includes('buy'))add('bought-a-first-home',"Achat d’une première propriété");
  if(many(picks.work).includes('student'))add('starting-university',"Études universitaires");
  const group=get('fguides');group.replaceChildren();group.hidden=!wanted.size;if(!wanted.size)return;
  group.append(el('h3',"Guides pour votre situation"));const ul=el('ul');
  for(const [slug,t] of wanted){const li=el('li');li.append(a(t,'fr/guides/changements-de-vie/'+slug+'/'));ul.append(li);}group.append(ul);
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
 get('fundo').addEventListener('click',()=>{if(model?.undo()){get('fplan-status').textContent="Dernière modification annulée.";renderPlan(true);}});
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
  catch{const t=get('fmanual');t.value=text;t.hidden=false;t.focus();t.select();get('fstatus').textContent="Sélectionnez et copiez le texte ci-dessous.";}
 }
 get('fcopy').addEventListener('click',()=>copy(copyPlan(model,root()),"Plan copié."));
 get('fai').addEventListener('click',()=>copy(copyPlan(model,new URL('https://everycanadiantaxbreak.com/'),true),"Consigne copiée. Collez-la dans l’outil d’IA de votre choix."));
 const prepPrint=()=>{if(results.hidden||results.hasAttribute('data-general')||results.hasAttribute('data-show-prep')||document.body.classList.contains('checklist-printing'))return;renderPrint();document.body.classList.add('fs-results-printing');};
 const afterPrint=()=>{printAll=false;document.body.classList.remove('fs-results-printing');};
 get('fprint').addEventListener('click',()=>{prepPrint();try{window.print();}catch{get('fstatus').textContent="L’impression n’a pas pu démarrer. Utilisez « Copier le texte » pour conserver la liste.";afterPrint();}});
 window.addEventListener('beforeprint',prepPrint);window.addEventListener('afterprint',afterPrint);
 const shared=readShare(location.hash);
 form.reset();
 if(shared){restore(shared);finish(true);}else{get('fj').value=pref();go(0,false);}
 if(location.search||location.hash.includes('=')){try{history.replaceState(history.state,'',location.pathname+(location.hash.includes('=')?'':location.hash));}catch{}}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
