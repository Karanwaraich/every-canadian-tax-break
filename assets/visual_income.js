/* All amounts in the model are integer cents. No profile is stored or sent. */
(function () {
  'use strict';
  function annualCents(model, income) {
    if (!Number.isSafeInteger(income) || income < 0) throw new RangeError('Use a nonnegative whole-dollar income.');
    for (let i = model.tiers.length - 1; i >= 0; i--) {
      const [threshold, base, bps] = model.tiers[i];
      if (income > threshold) return Math.max(0, base - Math.floor(((income - threshold) * bps + 50) / 100));
    }
    return model.maximum;
  }
  function money(cents, fr=false) {
    if(fr) return (cents/100).toLocaleString("fr-CA",{minimumFractionDigits:cents%100?2:0,maximumFractionDigits:2})+" $";
    return '$' + (cents / 100).toLocaleString('en-CA', {minimumFractionDigits:cents % 100 === 0 ? 0 : 2, maximumFractionDigits:2});
  }
  function displayAmount(model, cents, fr=false) {
    if (model.display !== 'monthly' || cents === 0) return money(cents,fr);
    if (cents < 1200) return fr?'Moins de 1 $':'Less than $1';
    return money(Math.floor((cents+600)/1200) * 100,fr);
  }
  function attach(el) {
    if (el.dataset.ivReady) return;
    const fr=Boolean(el.closest?.('[lang^="fr"]'));
    const model = JSON.parse(el.getAttribute('data-income-visual'));
    const q = tag => el.querySelector('[data-iv-' + tag + ']');
    const range=q('range'), amount=q('amount'), marker=q('marker'), guide=q('guide');
    const small=q('small'), result=q('result'), incomeText=q('income'), error=q('error');
    function markerVisibility(visible) {
      [marker,guide].forEach(n=>n.setAttribute('visibility', visible ? 'visible' : 'hidden'));
    }
    function update(income, fromRange) {
      const valid=Number.isSafeInteger(income) && income >= 0 && income <= Number(amount.max);
      amount.setAttribute('aria-invalid', valid ? 'false' : 'true');
      error.hidden=valid;
      if (!valid) {
        if (small) small.hidden=true;
        result.textContent='—'; incomeText.textContent='—'; markerVisibility(false); return;
      }
      const cents=annualCents(model, income);
      if (small) small.hidden=!(cents > 0 && cents < 24000);
      range.value=String(Math.min(income,model.limit));
      range.setAttribute('aria-valuetext', money(Number(range.value)*100,fr));
      if (fromRange) amount.value=String(income);
      result.textContent=displayAmount(model,cents,fr); incomeText.textContent=money(income*100,fr);
      markerVisibility(income <= model.limit);
      if (income <= model.limit) {
        const x=47 + 300*income/model.limit, y=101 - 88*cents/model.maximum;
        marker.setAttribute('cx',String(x)); marker.setAttribute('cy',String(y));
        guide.setAttribute('x1',String(x)); guide.setAttribute('x2',String(x)); guide.setAttribute('y1',String(y));
      }
    }
    range.addEventListener('input',()=>update(range.valueAsNumber,true));
    amount.addEventListener('input',()=>update(amount.valueAsNumber,false));
    el.dataset.ivReady='1'; q('controls').hidden=false;
  }
  if (typeof document!=='undefined') {
    const start=()=>document.querySelectorAll('[data-income-visual]').forEach(attach);
    if (document.readyState==='loading') document.addEventListener('DOMContentLoaded', start, {once:true});
    else start();
  }
  if (typeof module!=='undefined' && module.exports) module.exports={annualCents,money,displayAmount,attach};
})();
