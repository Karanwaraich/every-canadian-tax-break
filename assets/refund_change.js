// Compare signed positions on two federal T1s. Inputs never leave this page.
(() => {
  'use strict';
  function cents(raw){
    let s=String(raw).trim().replace(/^\$\s*|\s*\$$/g,'');
    if(/^\d{1,3}(?:[ \u202f\u00a0]\d{3})+(?:[.,]\d{1,2})?$/.test(s))s=s.replace(/\s/g,'');
    if(/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(s))s=s.replace(/,/g,'');
    const m=/^(\d{1,11})(?:[.,](\d{1,2}))?$/.exec(s);
    return m?Number(m[1])*100+Number((m[2]||'').padEnd(2,'0')):null;
  }
  function compare(values){
    if(![4,6].includes(values.length)||values.some(n=>!Number.isSafeInteger(n)||n<0||n>=1e13))throw new RangeError('Expected two T1 amounts for each line');
    const [a,b,c,d,e,f]=values,from=c-a,to=d-b,bill=a-b,credits=d-c;
    // Line 43700 is already included. The remainder may be negative after a transfer.
    const effects=e===undefined?[bill,credits]:[bill,f-e,credits-(f-e)];
    return {from,to,effects,change:to-from,small:[from,to].some(n=>n!==0&&Math.abs(n)<=200)};
  }
  if(typeof module!=='undefined')module.exports={cents,compare};
  if(typeof document==='undefined')return;
  const root=document.getElementById('refund-change');if(!root)return;
  const id=k=>root.querySelector('#rc-'+k),fr=document.documentElement.lang.startsWith('fr'),t=(a,b)=>fr?b:a;
  const fields=[...root.querySelectorAll('input')],years=()=>id('mode').value==='years'?['2024','2025']:[t('Before','Avant'),t('After','Après')];
  const money=n=>(Math.abs(n)/100).toLocaleString(t('en-CA','fr-CA'),{style:'currency',currency:'CAD',minimumFractionDigits:n%100?2:0,maximumFractionDigits:2});
  const signed=n=>(n<0?'−':n>0?'+':'')+money(n);
  const make=(tag,text)=>{const item=document.createElement(tag);item.textContent=text;return item;};
  function resetResult(){
    id('result').hidden=true;id('error').textContent='';
    fields.forEach(f=>f.removeAttribute('aria-invalid'));
  }
  function label(){
    root.querySelectorAll('[data-period]').forEach(el=>el.textContent=years()[Number(el.dataset.period)]);
    fields.forEach((f,i)=>f.setAttribute('aria-label',t('Line ','Ligne ')+f.id.split('-')[1]+', '+years()[i%2]+' ($)'));
  }
  function render(){
    resetResult();
    const extra=fields.slice(4).some(f=>f.value.trim());
    const values=fields.slice(0,extra?6:4).map(f=>cents(f.value));
    const bad=values.indexOf(null);
    if(bad>=0){
      if(bad>=4)id('extra').open=true;
      const field=fields[bad];field.setAttribute('aria-invalid','true');
      id('error').textContent=field.getAttribute('aria-label')+' — '+t('Enter an amount such as 1500.25, or 0 if the line is blank.','Inscrivez un montant comme 1 500,25 ou 0 si la ligne est vide.');
      field.focus();return;
    }
    const {from,to,effects,change,small}=compare(values),amount=money(change);
    const heading=change===0?t('No change in your balance','Votre solde reste le même'):
      from>0&&to<0?t('You went from a refund to a bill','Vous passez d’un remboursement à un solde dû'):
      from<0&&to>0?t('You went from a bill to a refund','Vous passez d’un solde dû à un remboursement'):
      Math.min(from,to)>=0?
        (change>0?t('Your refund rose by '+amount,'Votre remboursement augmente de '+amount):t('Your refund fell by '+amount,'Votre remboursement diminue de '+amount)):
        (change>0?t('You owe '+amount+' less','Vous devez '+amount+' de moins'):t('You owe '+amount+' more','Vous devez '+amount+' de plus'));
    id('title').textContent=heading;
    id('totals').replaceChildren(...[from,to].map((n,i)=>{
      const div=make('div',years()[i]),value=make('strong',money(n));
      if(n>0)value.className='rc-refund';
      div.append(value,make('small',n>0?t('Refund · 48400','Remboursement · 48400'):n<0?t('Owing · 48500','Solde dû · 48500'):t('Even','Solde nul')));return div;
    }));
    const parts=id('parts');parts.replaceChildren();
    const add=(txt,n)=>{const li=make('li','');li.append(make('span',txt),make('b',signed(n)));parts.append(li);};
    const impact=(n,up,down,same)=>add(n>0?up:n<0?down:same,n);
    impact(effects[0],t('Lower bill · 43500','Total à payer moins élevé · 43500'),t('Higher bill · 43500','Total à payer plus élevé · 43500'),t('Same bill · 43500','Même total à payer · 43500'));
    if(extra){
      impact(effects[1],t('More tax withheld · 43700','Retenues plus élevées · 43700'),t('Less tax withheld · 43700','Retenues moins élevées · 43700'),t('Same tax withheld · 43700','Mêmes retenues · 43700'));
      add(t('Other credits and transfers','Autres crédits et transferts'),effects[2]);
    }else impact(effects[1],t('Higher total credits · 48200','Total des crédits plus élevé · 48200'),t('Lower total credits · 48200','Total des crédits moins élevé · 48200'),t('Same total credits · 48200','Même total des crédits · 48200'));
    add(t('Overall change','Écart total'),change);
    const biggest=effects.map(Math.abs),i=biggest.indexOf(Math.max(...biggest));
    id('hint').textContent=biggest[i]===0?t('These totals match. If your deposit was different, check the explanation on your notice of assessment.','Ces montants sont identiques. Si votre dépôt diffère, lisez les explications de votre avis de cotisation.'):
      i===0?t('Start with line 43500. Compare the amounts just above it, then check whether your taxable income on line 26000 changed.','Commencez par la ligne 43500. Comparez les montants juste au-dessus, puis le revenu imposable de la ligne 26000.'):
      !extra?t('Open the question about tax taken off your income above. Enter both amounts from line 43700 to see how much of the difference comes from withholding.','Ouvrez la question sur les retenues plus haut. Inscrivez les deux montants de la ligne 43700 pour voir la part de l’écart qui vient des retenues.'):
      i===1?t('Check line 43700 against the income tax deducted on your slips, including box 22 on each T4.','Comparez la ligne 43700 avec les retenues d’impôt de vos feuillets, dont la case 22 de chaque T4.'):
      t('Compare the other entries above line 48200, including instalments, refundable credits and any transfer to Québec.','Comparez les autres montants au-dessus de la ligne 48200, dont les acomptes, les crédits remboursables et tout transfert au Québec.');
    id('small').hidden=!small;id('result').hidden=false;
    id('title').focus({preventScroll:true});id('title').scrollIntoView({block:'start',behavior:'instant'});
  }
  id('mode').addEventListener('change',()=>{label();resetResult();});
  for(const field of fields){
    field.addEventListener('input',resetResult);
    field.addEventListener('keydown',e=>{if(e.key==='Enter')render();});
  }
  id('example').addEventListener('click',()=>{
    if(fields.some(f=>f.value.trim())&&!window.confirm(t('Replace the amounts with an example?','Remplacer les montants par un exemple?')))return;
    ['8000','8400','8800','8200','8500','8000'].forEach((v,i)=>fields[i].value=v);
    id('extra').open=true;render();
  });
  id('clear').addEventListener('click',()=>{
    fields.forEach(f=>f.value='');id('extra').open=false;resetResult();fields[0].focus();
  });
  id('compare').addEventListener('click',render);
  label();id('controls').hidden=false;
})();
