// Arithmetic uses cents. A missing comparison is different from a zero on a return.
(() => {
  'use strict';
  function cents(value){
    let s=String(value).trim().replace(/^\$\s*|\s*\$$/,'');
    if(/^\d{1,3}(?:[ \u202f\u00a0]\d{3})+(?:[.,]\d{1,2})?$/.test(s))s=s.replace(/\s/g,'');
    if(/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(s))s=s.replace(/,/g,'');
    const m=/^(\d{1,11})(?:[.,](\d{1,2}))?$/.exec(s);
    return m?Number(m[1])*100+Number((m[2]||'').padEnd(2,'0')):null;
  }
  function compare(a,b,entered){
    for(const n of (entered===undefined?[a,b]:[a,b,entered])){
      if(!Number.isSafeInteger(n)||n<0||n>=1e13)throw new RangeError('Invalid amount');
    }
    const total=a+b;
    if(entered===undefined)return {total};
    const gap=entered-total;
    const match=gap===0?'equal':a===b&&Math.abs(gap)===a?'either':
      Math.abs(gap)===a?'1':Math.abs(gap)===b?'2':'other';
    return {total,gap,match};
  }
  if(typeof module!=='undefined')module.exports={cents,compare};
  if(typeof document==='undefined')return;
  const root=document.getElementById('two-jobs');
  if(!root)return;
  const fr=document.documentElement.lang.startsWith('fr'), t=(a,b)=>fr?b:a;
  const id=k=>root.querySelector('#tj-'+k);
  const keys=['pay1','tax1','pay2','tax2','10100','43700'];
  const money=n=>(Math.abs(n)/100).toLocaleString(t('en-CA','fr-CA'),{
    style:'currency',currency:'CAD',minimumFractionDigits:n%100?2:0,maximumFractionDigits:2});
  let demo=false;
  function reset(){
    id('results').hidden=true;
    id('error').textContent='';
    keys.forEach(k=>id(k).removeAttribute('aria-invalid'));
  }
  function invalidate(){
    demo=false;
    reset();
    id('example').disabled=keys.some(k=>id(k).value.trim());
  }
  function describe(result,line,box){
    const {gap,match}=result;
    const title=t('Line ','Ligne ')+line;
    if(!gap)return title+t(' matches the two slips.',' correspond aux deux feuillets.');
    const prefix=fr
      ?(gap>0?title+' dépasse le total de '+money(gap)+'. ':'Il manque '+money(gap)+' à la ligne '+line+'. ')
      :title+' is '+money(gap)+(gap>0?' higher. ':' lower. ');
    if(match==='other')return prefix+t('Check both slips and any other amounts included on this line.',
      'Vérifiez les deux feuillets et les autres montants inclus dans cette ligne.');
    if(match==='either')return prefix+t('Both jobs show that amount in box '+box+'. Check that you entered each slip once.',
      'Les deux emplois indiquent ce montant à la case '+box+'. Vérifiez que chaque T4 figure une seule fois dans la déclaration.');
    return prefix+t('That matches box '+box+' at job '+match+'. Check for '+(gap<0?'a missing entry.':'a duplicate.'),
      'L’écart correspond à la case '+box+' de l’emploi '+match+'. '+(gap<0?'Vérifiez si vous avez oublié ce montant.':'Vérifiez si ce montant figure deux fois.'));
  }
  function show(){
    reset();
    const values={};
    for(const key of keys){
      const field=id(key),input=field.value.trim();
      const optional=key==='10100'||key==='43700';
      if(optional&&!input)continue;
      const amount=cents(input);
      if(amount===null){
        if(optional)id('check').open=true;
        field.setAttribute('aria-invalid','true');
        id('error').textContent=field.getAttribute('aria-label')+' — '+t(
          'Enter an amount like 1250.75 or 0 for an empty box.',
          'Inscrivez un montant comme 1 250,75 ou 0 pour une case vide.');
        field.focus();
        return;
      }
      values[key]=amount;
    }
    for(const [key,line,box] of [['pay','10100','14'],['tax','43700','22']]){
      const a=values[key+'1'],b=values[key+'2'],r=compare(a,b,values[line]);
      id('total-'+key).textContent=money(r.total);
      id('add-'+key).textContent=t('Box ','Case ')+box+' · '+money(a)+' + '+money(b)+t(' → line ',' → ligne ')+line;
      const note=id('compare-'+key);
      note.hidden=r.gap===undefined;
      note.textContent=note.hidden?'':describe(r,line,box);
    }
    id('zero').hidden=!((values.pay1>0&&!values.tax1)||(values.pay2>0&&!values.tax2));
    id('heading').textContent=demo?t('Example · Check the second T4','Exemple · Vérifiez le deuxième T4'):
      t('Totals from your two T4s','Totaux de vos deux T4');
    id('results').hidden=false;
    id('heading').focus();
  }
  keys.forEach(key=>{
    id(key).addEventListener('input',invalidate);
    id(key).addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();show();}});
  });
  id('add').addEventListener('click',show);
  id('clear').addEventListener('click',()=>{
    keys.forEach(key=>id(key).value='');
    id('check').open=false;
    invalidate();
    id('pay1').focus();
  });
  id('example').addEventListener('click',()=>{
    const amounts=['48000','6200','9000','0','48000','6200'];
    keys.forEach((key,i)=>id(key).value=amounts[i]);
    id('example').disabled=true;
    id('check').open=true;
    demo=true;
    show();
  });
  for(const key of ['both','switch']){
    const copy=id('copy-'+key),status=id('status-'+key);
    copy.addEventListener('click',async()=>{
      try{
        await navigator.clipboard.writeText(id('message-'+key).textContent.trim());
        status.textContent=t('Copied.','Message copié.');
      }catch{
        status.textContent=t('Select and copy the message above.','Sélectionnez et copiez le message ci-dessus.');
      }
    });
    copy.hidden=false;
  }
  id('controls').hidden=false;
  invalidate();
})();
