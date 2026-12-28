/* A local filter for the tools index. The rest of the site loads only on request. */
(() => {
  'use strict';
  const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  // Pair public route names instead of inferring topics from incidental words
  // in a description. "Contribution" can mean several different things.
  const tags=[
    ['ontario-estimate','ontario-estimate','ontario rent housing energy and property tax credit trillium benefit on ben onben oeptc loyer locataire credit energie impots fonciers'],
    ['gst-check','gst-check','gst hst small supplier business businesses canada sales registration taxable threshold register tps tvh seuil petite entreprise fournisseur inscription'],
    ['mb-care-dates','mb-care-dates','manitoba mb primary caregiver tax credit care 90 days jours aidant naturel proche soignant soins credit impot'],
    ['resp-tax','resp-tax','resp tax taxable contributions deductible withdrawals student education t4a 042 eap reee impot cotisations retrait etudiant pae'],
    ['child-payments','child-payments','canada child benefit payments dates calendar ccb birthday allocation canadienne enfants ace versements calendrier anniversaire'],
    ['tax-instalments','acomptes-provisionnels','instalments installments quarterly income tax payment reminder inns1 tpz 1026 December 15 acomptes provisionnels rappels trimestriels decembre 15'],
    ['missing-tax-slips','feuillets-manquants','missing slips tax slip lost t4 t4e t4a t5 t3 t2202 rl1 rl31 rrsp receipt tax slips feuillet manquant perdu releve reer'],
    ['two-jobs','deux-emplois','two jobs employers TD1 T4s wages second job amount deux emplois employeurs retenues'],
    ['where-is-my-refund','ou-est-mon-remboursement','missing track my refund cheque wait time status refund tracking time delay remboursement delai suivi cheque'],
    ['return-rejected','declaration-refusee','rejected rejection error code refused confirmation missing netfile efile refusee rejet rejetee erreur transmission impotnet'],
    ['unfiled-returns','declarations-en-retard','unfiled past year years file late back taxes overdue filing catch up retard rattraper annees precedentes declarations'],
    ['payment-plan','plan-de-paiement','payment arrangement debt balance monthly plan budget owe afford pay money over time entente paiement dette fiscale solde budget payer versements'],
    ['what-to-keep','documents-a-conserver','tax checklist list liste paperwork gather documents copies missing lost slips feuillets releves receipts recus request demander forms formulaire t4 t4a t4e t4fhsa t3 t5 t5008 t2202 rl1 rl31 rl3 rl8 rl24 rent rental tenants renters landlord loyer logement locataire proprietaire garderie daycare employment jobs travail emploi travailleur autonome self employed freelance moving demenagement'],
    ['find-receipts','retrouver-recus','receipt receipts invoices rent medical donation charity donations dons recus facture factures loyer inbox courriel courriels email mail gmail outlook missing lost perdu'],
    ['practice-return','exercice-declaration','first time filing first return beginner sample practice practise learning quiz tutorials example fictive fictif simuler premiere declaration exemple apprendre debutant'],
    ['finder','questionnaire','eligible eligibility savings economies finder questionnaire claim benefits credit deduction trouver chercher admissible credits deductions prestations'],
    ['deadlines','echeances','deadline deadlines date dates calendar filing due date limite echeances calendrier quand dates limites'],
    ['file-for-free','impots-gratuits','file filing software clinic volunteer free gratuit gratuitement aide comptoir benevole logiciel impots'],
    ['quebec-returns','deux-declarations','rl1 releve 1 t4 tp1 t1 qc quebec emploi employment compare comparer slips feuillets'],
    ['t4-boxes','cases-t4','t4 box boxes cases slips feuillets work jobs wages salary salaire retenues payroll deductions employment employer emploi employeur paie cotisations syndicales union dues'],
    ['medical-expense-dates','periode-frais-medicaux','12 months mois dates window period periode bills receipts recus frais medical health medicaux sante medicine medicaments dentist dental dentaire dentiste orthodontics orthodontie insurance assurance lunettes glasses pharmacy pharmacie'],
    ['income-tax','impot-sur-le-revenu','income salary rate rates brackets marginal tax wages paycheque work job salaire revenu impot impots taux tranches paie emploi'],
    ['compare','comparer','deduction credit difference refundable deduct reduction remboursement remboursable deduction deduire'],
    ['medical-calculator','medical-calculator','medical medicaux health sante insurance assurance couple spouse husband wife partner conjoint who claim qui frais dental dentist dentiste'],
    ['can-i-claim-this','depenses','eligible deductible expenses bills receipts recu frais depense depenses admissible deduire internet glasses lunettes braces boots physio orthodontie work travail'],
    ['check-my-return','verifier-ma-declaration','review missed check 2024 2025 compare last year accountant return t1 verifier verification comparer oubli annee precedente comptable cotisations syndicales professionnelles union professional dues donations dons tuition frais scolarite student etudes home office teletravail work employment travail garderie daycare moving demenagement'],
    ['why-did-my-refund-change','variation-remboursement','smaller refund higher lower compare difference owing owe balance change tax withheld remboursement solde du variation comparer retenues moins payer 43500 43700 48200 48400 48500'],
    ['duplicate-check','doublons','duplicates twice double doublons deux fois deja compte imported import auto fill manual t4 receipts recus dons donations dues union syndicales'],
    ['refund-deposit','depot-remboursement','deposit deposits deposited bank refund payment assessment notice reassessment difference direct deposit account cheque depot depots remboursement versement bancaire banque compte avis cotisation nouvelle'],
    ['missed','oubli','amend correct fix change mistake correction refile filed file return corriger modifier omission erreur oubli declaration envoyee'],
    ['change-a-tax-return','modifier-une-declaration','amend how far back years deadline filed change older years return limite corriger modifier declaration annees passees'],
    ['child-benefit','allocation-canadienne-pour-enfants','ccb ace baby bebe children child kids parent parents family benefits garde partagee shared custody famille enfants allocation prestations mensuelle monthly'],
    ['resp-grant','subvention-reee','resp reee cesg scee education studies school grant subvention etudes savings'],
    ['groceries-benefit','allocation-epicerie','gst hst tps tvh groceries grocery benefits food essentials credit allocation epicerie besoins essentiels'],
    ['provincial-child-benefits','prestations-provinciales-pour-enfants','children kids families child baby provincial benefits province payments prestations provinciales allocation famille enfants'],
    ['resp-grants-and-bonds','subventions-et-bon-reee','resp reee cesg scee clb bec grants bonds low income school education studies subventions bons etudes epargne'],
    ['canada-workers-benefit','allocation-canadienne-pour-les-travailleurs','cwb act workers benefit benefits work low income job working employment emploi travail travailleurs revenu faible modeste allocation prestations'],
    ['rrsp-fhsa','reer-celiapp','rrsp reer fhsa celiapp deduction savings epargne economies contributions cotisations first home achat premiere maison'],
    ['tfsa-room','droits-celi','tfsa celi room contribution limit withdrawal contributions savings retrait droits plafond cotisations epargne'],
    ['pension-and-oas','pension-et-sv','oas old age retirement retiree senior savings pension splitting clawback sv securite vieillesse retraite pension fractionnement recuperation'],
    ['disability-support','aide-pour-personnes-handicapees','rdsp reei disability savings bonds grants handicap handicapees epargne subventions bons'],
    ['compare-savings-accounts','comparer-les-comptes','first home house buyer buying rrsp reer tfsa celi fhsa celiapp savings compare achat premiere maison propriete acheteur epargne comptes comparer']
  ];
  const index=new Map();
  for(const [en,fr,words] of tags){
    const entry={key:en,words:words+' '+norm(en+' '+fr)};
    index.set(en,entry);index.set(fr,entry);
  }
  function matchWords(s,href=''){
    const route=(href||s.split(/\s+/).pop()).split('/').filter(Boolean).pop()?.replace(/^#/,'');
    const topic=index.get(route);
    return {key:topic?.key||route,words:' '+norm(s)+' '+(topic?.words||'')+' '};
  }
  // If the question needs a public guide or an official link, hand it to site search.
  const questions=[
    [/\b(?:instal+ments?|quarterly (?:income )?tax(?:es)?|inns ?1|tpz ?1026|acomptes?(?: provisionnels?)?)\b/,['tax-instalments']],
    [/\b(?:(?:two|multiple|2|second) (?:jobs?|employers?|t4s?)|(?:deux|plusieurs|deuxieme|2) (?:emplois?|employeurs?|t4)|td1)\b/,['two-jobs']],
    [/(?:refund|remboursement).*(?:time|tracking|status|delay|attente|delai|suivi)|(?:how long|missing|track|delai|attente|suivi|combien de temps).*(?:refund|remboursement)/,['where-is-my-refund']],
    [/^(?=.*\b(?:missing|lost|no|never got|pas recu|manquants?|perdu)\b)(?=.*\b(?:feuillets?|slips?|t4|t4a|t4e|t5|t3|rrsp|reer|t2202|rl ?31|rl ?1)\b)/,['missing-tax-slips','what-to-keep']],
    [/\b(?:rejection|refusee?|rejetee?|rejected|no confirmation|confirmation manquante|netfile error|go through|erreur impotnet)\b/,['return-rejected']],
    [/\b(?:unfiled|back taxes|haven t filed|catch up|rattraper|en retard|late returns?)\b/,['unfiled-returns']],
    [/\b(?:can t pay|can t afford|cannot pay|cant pay|ne peux pas payer|pas tout payer|payment plan|plan de paiement|dette fiscale)\b/,['payment-plan']],
    [/^(?:where(?: s| is) my (?:tax )?refund|track my refund|ou est mon remboursement)(?: |$)/,['where-is-my-refund']],
    [/\b(?:duplicate|duplicates|doublons?|twice|counted twice|en double|deux fois|double counted)\b/,['duplicate-check']],
    [/\b(?:gmail|outlook|inbox|email|courriels?)\b.*\b(?:receipts?|invoices?|recus?|factures?)\b|\b(?:receipts?|invoices?|recus?|factures?)\b.*\b(?:gmail|outlook|inbox|email|courriels?)\b|^(?:(?:i )?(?:lost|find|missing|i can t find)|j ai perdu|retrouver)(?: my| a| mes| mon| un)? (?:receipts?|recus?)$/,['find-receipts']],
    [/^(?:(?:what (?:is|does) |a quoi sert )?(?:my |la )?(?:t4 )?(?:box|case) ?\d{2}[ab]?(?: on my t4| (?:de mon|du) t4| mean)?|t4 ?\d{2}[ab]?)$/,['t4-boxes']],
    [/^(?:.*\bt4\b.*\b(?:rl ?1|releve 1)\b.*|.*\b(?:rl ?1|releve 1)\b.*\bt4\b.*|(?:box|case) [aej]|two returns|deux declarations)$/,['quebec-returns']],
    [/\b(?:bank|deposit|deposited|depot|banque|bancaire)\b.*\b(?:refund|remboursement)\b|\b(?:refund|remboursement)\b.*\b(?:bank|deposit|deposited|depot|banque|bancaire)\b/,['refund-deposit']],
    [/^(?:why do i owe|why is my refund|why did my refund|why was my refund|pourquoi (?:dois je|mon remboursement|je dois)|refund (?:smaller|changed)|remboursement moins)/,['why-did-my-refund-change']],
    [/^(?:i (?:lost|am missing)|j ai perdu|je n ai pas recu|missing|lost) (?:my |mon |a |un )?(?:tax slip|feuillet|t4|t4a|t2202|rl ?31|releve 31)$/,['what-to-keep']],
    [/^(?:when is my next payment|benefit payment dates|dates de versement|dates de paiement des prestations)$/,[]],
    [/^(?:do i need to file|dois je produire une declaration)$/,[]],
    [/^(?:i paid rent|can i claim my rent|je (?:paie|paye) (?:mon |un |du )?loyer|j ai paye (?:mon |un |du )?loyer)$/,['what-to-keep','finder']],
    [/^(?:who (?:should|can) claim|qui (?:doit|devrait|peut) demander).*(?:medical|medicaux)/,['medical-calculator']],
    [/^(?:i (?:work|worked) from home|je travaille (?:a domicile|de la maison)|work from home|home office|teletravail)$/,['check-my-return','can-i-claim-this']],
    [/^(?:did i miss anything|check my return|what did i miss|compare with 2024|comparer avec 2024|ai je oublie un credit)$/,['check-my-return']],
    [/^(?:when (?:are my taxes due|are taxes due|do i file)|quand faire mes impots)$/,['deadlines']],
    [/^(?:how much tax (?:do i owe|will i pay)|combien d impots? vais je payer)$/,['income-tax']],
    [/^(?:how far back|combien d annees)/,['change-a-tax-return']],
    [/^(?:i (?:already filed|made a mistake)|j ai (?:deja produit|fait une erreur))$/,['missed']],
    [/^(?:i had a baby|j ai eu un bebe|new baby)$/,['child-benefit','provincial-child-benefits']]
  ];
  const stop=new Set('my a how to the i me do and can mon ma les mes des de le la et du au aux pour un une je j ai a is it what are this which ou puis que d l on of with for calculator calculators calculate calculateur calculateurs calcul calculer tools tool outils outil'.split(' '));
  function predicate(raw){
    const q=norm(raw);
    const intent=questions.find(([pattern])=>pattern.test(q));
    if(intent)return card=>intent[1].includes(card.key);
    const tokens=q.replace(/\b(?:rl ?|releve )(\d+)\b/g,'rl$1').replace(/\b([t]) (\d+[a-z]*)\b/g,'$1$2').split(' ').filter(w=>w&&!stop.has(w));
    return card=>tokens.every(w=>card.words.includes(' '+w+(/\d/.test(w)?' ':'')));
  }
  function matches(words,q){return predicate(q)(words);}
  if(typeof module!=='undefined')module.exports={matches,matchWords};
  if(typeof document==='undefined')return;
  const hub=document.querySelector('.tool-hub');if(!hub)return;
  const get=s=>hub.querySelector(s),find=get('#tool-find'),wider=get('#tool-wider'),clear=get('#tool-clear');
  const tr=(a,z)=>document.documentElement.lang.startsWith('fr')?z:a;
  const groups=[...hub.querySelectorAll('section[id^=tools-]')].map(group=>{
    const list=[...group.querySelectorAll('.tool-cards li')].map(node=>[node,matchWords(node.innerText,node.querySelector('a').getAttribute('href'))]);
    return {group,list};
  });
  const jump=get('.tool-jump'),count=get('#tool-count');
  let visible=[];
  function filter(){
    visible=[];const q=find.value.trim(),keep=predicate(q);
    for(const {group,list} of groups){
      let total=0;
      for(const [li,words] of list){
        li.hidden=!keep(words);
        if(!li.hidden){total++;visible.push(li.querySelector('a'));}
      }
      group.hidden=total===0;
    }
    jump.hidden=!!q;clear.hidden=!q;
    wider.hidden=!q||visible.length>0||!document.querySelector('.lookup-trigger:not([hidden])');
    count.textContent=!q?'':visible.length?visible.length+tr(visible.length===1?' tool':' tools',visible.length===1?' outil':' outils'):wider.hidden?
        tr('No match. Try T4, rent or medical.','Aucun résultat. Essayez T4, loyer ou santé.'):
        tr('No matching tool. Press Enter to search the whole site.','Aucun outil trouvé. Appuyez sur Entrée pour chercher dans tout le site.');
  }
  clear.addEventListener('click',()=>{find.value='';filter();find.focus();});
  wider.addEventListener('click',()=>{
    document.querySelector('.lookup-trigger').click();
    const input=document.querySelector('#site-lookup input');input.value=find.value;
    input.dispatchEvent(new Event('input',{bubbles:true}));
  });
  find.addEventListener('input',filter);
  find.addEventListener('keydown',e=>{
    if(e.isComposing)return;
    if(e.key==='Escape'){e.preventDefault();clear.click();}
    if(e.key==='Enter'&&!visible.length&&!wider.hidden){e.preventDefault();wider.click();}
    if(e.key==='Enter'&&visible.length===1){e.preventDefault();visible[0].click();}
    if(e.key==='ArrowDown'&&visible.length){e.preventDefault();visible[0].focus();}
  });
  get('.tool-filter').hidden=false;
  window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#tools-')){find.value='';filter();document.getElementById(location.hash.slice(1))?.scrollIntoView();}});
  filter();
})();
