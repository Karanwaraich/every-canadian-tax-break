// Threshold comparisons in integer cents. A missing figure must never become zero.
(() => {
  'use strict';
  const years=[2026,2025,2024];
  function cents(raw){
    let s=String(raw).trim().replace(/^\$\s*|\s*\$$/,'');
    if(/^\d{1,3}(?:[ \u202f\u00a0]\d{3})+(?:[.,]\d{1,2})?$/.test(s))s=s.replace(/\s/g,'');
    if(/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(s))s=s.replace(/,/g,'');
    const m=/^(\d{1,11})(?:[.,](\d{1,2}))?$/.exec(s);
    return m?Number(m[1])*100+Number((m[2]||'').padEnd(2,'0')):null;
  }
  function decision(values,limits,farm){
    const over=years.map((y,i)=>{
      const n=values[i],limit=limits[i];
      if(![180000,300000].includes(limit))throw new RangeError('Invalid threshold');
      if(n===null)return null;
      if(!Number.isSafeInteger(n)||n<0)throw new RangeError('Invalid tax');
      return n>limit;
    });
    const past=over.slice(1);
    let reason;
    if(over[0]===false)reason='current';
    else if(farm?past.includes(false):past.every(x=>x===false))reason='history';
    else if(over[0]===null)reason='estimate';
    else if(farm?past.every(x=>x===true):past.includes(true))reason='yes';
    else reason='prior';
    return {over,reason};
  }
  if(typeof module!=='undefined')module.exports={cents,decision};
  if(typeof document==='undefined')return;
  const root=document.getElementById('instalments');if(!root)return;
  const id=k=>root.querySelector('#ip-'+k);
  const fr=document.documentElement.lang.startsWith('fr'), t=(a,b)=>fr?b:a;
  const dollars=c=>(c/100).toLocaleString(fr?'fr-CA':'en-CA',{style:'currency',currency:'CAD',minimumFractionDigits:c%100?2:0});
  const amounts=['fed','qc'].flatMap(a=>years.map(y=>a+y));
  const fields=[...amounts,...years.map(y=>'where'+y),'moved','farm'];
  const current=()=>id('where2026').value;
  let example=false;
  function update(){
    id('results').hidden=true;
    id('error').textContent='';
    fields.forEach(k=>id(k).removeAttribute('aria-invalid'));
    id('history').hidden=!id('moved').checked;
    id('fed-panel').hidden=id('help').hidden=!current();
    id('qc-panel').hidden=current()!=='qc';
    id('demo').disabled=amounts.some(k=>id(k).value.trim());
  }
  function report(k,result,values,limits,farm){
    const {reason,over}=result;
    const yes=reason==='yes',no=reason==='current'||reason==='history';
    const missing=years.slice(1).filter((_,i)=>over[i+1]===null);
    const yearList=missing.join(farm?t(' and ',' et '):t(' or ',' ou '));
    const why={
      current:t('Your 2026 estimate is at or below the limit.', 'Votre estimation de 2026 ne dépasse pas le seuil.'),
      history:farm?t('At least one earlier year is at or below the limit. All three must be over.', 'Le seuil doit être dépassé les trois années. Au moins une année précédente ne le dépasse pas.'):
        t('Neither previous year was over the limit.', 'Aucune des deux années précédentes ne dépasse le seuil.'),
      estimate:t('Enter an estimate for 2026 to check the current year.','Inscrivez une estimation pour 2026.'),
      prior:t('Add net tax owing for '+yearList+' to check the previous years.','Ajoutez l’impôt net à payer pour '+yearList+'.'),
      yes:farm?t('All three years exceed their limits.', 'Le seuil est dépassé les trois années.'):
        t('Over the limit in 2026 and '+(over[1]?2025:2024)+'.','Seuil dépassé en 2026 et en '+(over[1]?2025:2024)+'.')
    };
    const rows=years.map((y,i)=>over[i]===null?'':y+' · '+dollars(values[i])+(over[i]?' > ':' ≤ ')+dollars(limits[i])).filter(Boolean);
    id(k+'-status').textContent=yes?t('Instalments required on these figures','Acomptes requis selon ces montants'):
      no?t('No instalments on these figures','Aucun acompte selon ces montants'):t('More information needed','Il manque un montant');
    id(k+'-why').textContent=[why[reason],...rows].join('\n');
    id(k+'-next').hidden=!yes;
    id(k+'-result').hidden=false;
  }
  function error(key,message){
    const field=id(key);
    id('error').textContent=message;
    field.setAttribute('aria-invalid','true');
    field.focus();
  }
  function check(){
    update();
    const farm=id('farm').checked,places=[];
    for(const y of years){
      const key='where'+y,place=id('moved').checked?id(key).value:current();
      if(!place)return error(key,t('Choose your province group for December 31, '+y+'.','Choisissez votre lieu de résidence au 31 décembre '+y+'.'));
      places.push(place);
    }
    const results=[];
    for(const key of (current()==='qc'?['fed','qc']:['fed'])){
      const values=[];
      for(const y of years){
        const field=key+y,raw=id(field).value.trim();
        if(raw===''){values.push(null);continue;}
        const n=cents(raw);
        if(n===null)return error(field,id(field).getAttribute('aria-label')+' — '+t('Enter an amount like 2500.50, or leave it blank if unknown.', 'Inscrivez un montant comme 2 500,50 ou laissez la case vide si vous ne le connaissez pas.'));
        values.push(n);
      }
      const limits=places.map(p=>key==='qc'||p==='qc'?180000:300000);
      results.push({key,values,limits,out:decision(values,limits,farm)});
    }
    results.forEach(r=>report(r.key,r.out,r.values,r.limits,farm));
    id('qc-result').hidden=current()!=='qc';
    id('timing').hidden=!results.some(r=>r.out.reason==='yes');
    id('timing').textContent=farm?t('One payment by December 31, 2026.', 'Un seul versement au plus tard le 31 décembre 2026.'):
      t('The last regular payment date is December 15, 2026. Check earlier payments too.', 'Le dernier versement régulier est prévu le 15 décembre 2026. Vérifiez aussi les versements précédents.');
    id('heading').textContent=example?t('Example · Québec resident','Exemple · Résidence au Québec'):t('Your 2026 instalment check','Vos acomptes de 2026');
    id('results').hidden=false;id('heading').focus();
  }
  fields.forEach(key=>{
    id(key).addEventListener(amounts.includes(key)?'input':'change',()=>{
      example=false;
      if(key==='where2026'&&current()!=='qc')years.forEach(y=>id('qc'+y).value='');
      update();
    });
    if(amounts.includes(key))id(key).addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();check();}});
  });
  id('demo').addEventListener('click',()=>{
    example=true;
    id('where2026').value='qc';
    id('farm').checked=id('moved').checked=false;
    amounts.forEach((k,i)=>id(k).value=['2400','2000','900','1800','2200','2400'][i]);
    check();
  });
  id('clear').addEventListener('click',()=>{
    example=false;
    [...amounts,...years.map(y=>'where'+y)].forEach(k=>id(k).value='');
    id('farm').checked=id('moved').checked=false;
    update();id('where2026').focus();
  });
  id('check').addEventListener('click',check);
  id('controls').hidden=false;
  update();
})();
