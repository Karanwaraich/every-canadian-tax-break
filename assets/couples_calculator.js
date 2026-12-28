/* Local only. No storage, analytics, or network. Can also be tested directly in Node. */
(function () {
  'use strict';
  const engine=typeof module!=='undefined'&&module.exports?require('./entry_estimate_engine.js'):window.ECTBEstimate;
  function medical(net,spent,tax,quebec) {
    const r=engine.calc('medical',quebec?'Quebec':'',spent,net,tax);
    return r?{floor:r.threshold,credit:r.credit,used:r.used,saving:r.value}:null;
  }
  function difference(a,b){return Math.round(engine.rounded(a)*100)-Math.round(engine.rounded(b)*100);}
  if (typeof module !== 'undefined' && module.exports) module.exports = {medical,difference};
  if (typeof document === 'undefined') return;
  const form = document.querySelector('[data-couples-calc]');
  if (!form) return;
  // This guide has no supported input URL format. Keep ordinary links to its sections.
  if(typeof window!=='undefined'&&window.location&&(window.location.search||window.location.hash.includes('='))){
    try{const u=new URL(window.location.href);history.replaceState(history.state,'',u.pathname+(u.hash.includes('=')?'':u.hash));}catch{}
  }
  const fr = form.lang.startsWith('fr');
  const loc = fr ? 'fr-CA' : 'en-CA';
  const cash = n => new Intl.NumberFormat(loc, {style:'currency',currency:'CAD',minimumFractionDigits:0,maximumFractionDigits:2}).format(engine.rounded(n));
  function update() {
    const v = n => form.elements.namedItem(n);
    const result = form.querySelector('[data-med-results]');
    function read(name, blank) {
      const x = v(name);
      if(x.validity?.badInput){x.setAttribute('aria-invalid','true');return NaN;}
      if(x.value.trim()===''){x.setAttribute('aria-invalid',String(!blank));return blank?null:NaN;}
      if(x.type==='number'){x.setAttribute('aria-invalid',String(!x.validity.valid));return x.validity.valid?x.valueAsNumber:NaN;}
      const raw=x.value.trim().replace(/^(?:CAD\s*\$?|CA\$|\$)\s*|\s*(?:\$\s*(?:CAD?)?|CAD)$/ig,'');let n=NaN;
      if(/^\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?:[.,]\d{1,2})?$/.test(raw))n=Number(raw.replace(/[ \u00a0\u202f]/g,'').replace(',','.'));
      else if(/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(raw))n=Number(raw.replace(/,/g,''));
      else if(/^(?:\d+(?:[.,]\d{1,2})?|[.,]\d{1,2})$/.test(raw))n=Number(raw.replace(',','.'));
      const valid=Number.isFinite(n)&&n>=0&&n<=1e8;x.setAttribute('aria-invalid',String(!valid));return valid?n:NaN;
    }
    const spent = read('spent',false), qc = v('qc').value;
    const one = medical(read('a',false), spent, read('taxa',true), ['both','a'].includes(qc));
    const two = medical(read('b',false), spent, read('taxb',true), ['both','b'].includes(qc));
    if (!one || !two) {
      result.textContent = fr ? 'Saisissez deux revenus et les frais admissibles. Utilisez des montants de 0 à 100 millions de dollars.' :
        'Enter both incomes and the medical costs you paid. Use an amount from $0 to $100 million.';
      return;
    }
    const describe = (s, item) => fr ? s+' : jusqu’à '+cash(item.saving)+' d’économie fédérale (seuil de '+cash(item.floor)+').' :
        s+' could save up to '+cash(item.saving)+' in federal tax. The first '+cash(item.floor)+' of costs doesn’t count.';
    const resultA = describe(fr ? 'Votre déclaration' : 'You',one);
    const resultB = describe(fr ? 'Déclaration de votre conjoint' : 'Your partner',two);
    const diff = difference(one.saving,two.saving)/100;
    const verdict = Math.abs(diff) < .005 ? (fr?'Les deux estimations sont égales.':'Both estimates are the same.') :
      (fr?'Écart estimé : '+cash(Math.abs(diff))+(diff>0?' en votre faveur.':' en faveur de votre conjoint.'):'Claiming the costs on '+(diff>0?'your return':'your partner’s return')+' could save you '+cash(Math.abs(diff))+' more as a couple.');
    result.textContent = [resultA,resultB,verdict].join(' ');
  }
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', e=>{e.preventDefault();update();});
  update();
}());
