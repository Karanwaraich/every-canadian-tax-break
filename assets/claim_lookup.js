// Search only the fixed receipt list on this page. Never store or transmit queries.
(() => {
  'use strict';
  const enStop=new Set('a an and any are as at be bill bills bought buy buying can canada canadian claim claiming cost costs did do does deduct deductible deduction deductions eligible expense expenses federal file filing for from get had have i if in is it last me my of on or paid pair pay paying personal purchased purchasing receipt receipts return should some tax taxes that the this to was we were what when whether which will with write off year you your'.split(' '));
  const words=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim().split(/\s+/).filter(Boolean);
  for(const root of document.querySelectorAll('[data-claim-lookup]')){
    const fr=document.documentElement.lang.startsWith('fr');
    const stop=fr?new Set('a au aux avec ce ces cet cette chez combien comment dans de des du d elle en es est et etre faire frais ai j je la le les l leur leurs ma me mes mon nos notre nous on ou par pas payer paye payes payee payees peux peut puis pour que quel quelle quelles quels qui s sa se ses si son sont sur t tes ton tu un une vos votre vous cout couts deductibles deductibilite deductible depense depenses deduire demander declarer demande deduction declaration admissible admissibles achat achats achete acheter impot impots recu recus montant rembourser remboursement annee facture factures'.split(' ')):enStop;
    const query=root.querySelector('#claim-query'),search=root.querySelector('[data-claim-search]'),status=root.querySelector('[data-claim-status]'),
      empty=root.querySelector('[data-claim-empty]'),clear=root.querySelector('[data-claim-clear]'),jump=root.querySelector('[data-claim-jump]');
    const groups=[...root.querySelectorAll('[data-claim-group]')];
    const cards=[...root.querySelectorAll('[data-claim-item]')].map(el=>({el,tokens:words(el.dataset.claimWords)}));
    if(!query||!search||!cards.length)continue;
    let lastAuto=null;
    function filter(){
      const raw=query.value.trim(),terms=words(fr?raw.replace(/(?:^|\s)(?:[cdjlmnst]|qu)['’]/gi,' '):raw).filter(w=>!stop.has(w));
      const shown=[];
      for(const {el,tokens} of cards){
        const found=!raw||terms.length>0&&terms.every(term=>tokens.some(word=>word.startsWith(term)||term.endsWith('s')&&word===term.slice(0,-1)));
        el.hidden=!found;if(found)shown.push(el);
      }
      if(lastAuto){lastAuto.open=false;lastAuto=null;}
      if(raw&&shown.length===1){lastAuto=shown[0];lastAuto.open=true;}
      for(const g of groups)g.hidden=!g.querySelector('[data-claim-item]:not([hidden])');
      clear.hidden=!raw;empty.hidden=!!shown.length;jump.hidden=!!raw;
      status.textContent=raw?(fr?(shown.length===1?'1 dépense trouvée.':shown.length+' dépenses trouvées.'):(shown.length===1?'1 expense found.':shown.length+' expenses found.')):'';
    }
    query.addEventListener('input',filter);
    const reset=()=>{query.value='';filter();query.focus();};
    query.addEventListener('keydown',e=>{if(e.key==='Escape'&&query.value){e.preventDefault();reset();}});
    clear.addEventListener('click',reset);
    search.hidden=false;filter();
  }
})();
