// No accounts, storage, uploads, identifiers or URL state. All amounts are integer cents.
(() => {
  'use strict';
  function cents(raw) {
    let s=String(raw).trim().replace(/^\$\s*|\s*\$$/g,'');
    if(/^\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?:[.,]\d{1,2})?$/.test(s)) s=s.replace(/\s/g,'');
    if(/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(s)) s=s.replace(/,/g,'');
    const m=/^(\d{1,10})(?:[.,](\d{1,2}))?$/.exec(s);
    return m?Number(m[1])*100+Number((m[2]||'').padEnd(2,'0')):null;
  }
  function reconcile(kind,amounts) {
    if (!['sum','joint'].includes(kind)||amounts.length!==3) throw new RangeError('Invalid comparison');
    const bad=amounts.findIndex(n=>!Number.isSafeInteger(n)||n<0||n>=1e12);
    if (bad!==-1) return {error:'number',index:bad};
    const [a,b,c]=amounts;
    if (kind==='joint') return {reported:a+b,gap:a+b-c};
    if (c>Math.min(a,b)) return {error:'overlap',index:2};
    return {combined:a+b,overlap:c,unique:a+b-c};
  }
  function tally(pairs) {
    const matches=pairs.map(([a,b])=>!!(a&&b));
    const count=matches.filter(Boolean).length;
    const done=matches.filter((ok,i)=>ok&&pairs[i][2]).length;
    return {matches,count,done};
  }
  if (typeof module!=='undefined') module.exports={cents,reconcile,tally};
  if (typeof document==='undefined') return;
  const root=document.getElementById('duplicate-check'); if(!root)return;
  const fr=document.documentElement.lang.startsWith('fr'),t=(a,b)=>fr?b:a;
  const id=s=>root.querySelector('#dc-'+s),button=name=>root.querySelector('[data-dc="'+name+'"]');
  const money=n=>(Math.abs(n)/100).toLocaleString(t('en-CA','fr-CA'),{style:'currency',currency:'CAD',minimumFractionDigits:n%100?2:0,maximumFractionDigits:2});
  const move=el=>{el.focus({preventScroll:true});el.scrollIntoView({block:'start',behavior:'instant'});};
  const rows=[...root.querySelectorAll('[data-pair]')].map(row=>({
    row,boxes:[...row.querySelectorAll('input[type="checkbox"]')],done:row.querySelector('[data-dc="done"]'),
    detail:row.querySelector('.dc-advice'),calc:row.querySelector('[data-calc]'),fields:[...row.querySelectorAll('input[type="text"]')],
    out:row.querySelector('.dc-number'),checked:false
  }));
  let only=false;
  const example=document.createElement('p');
  example.className='dc-example';example.hidden=true;
  example.textContent=t('Example · A union receipt for $540 includes $480 deducted from pay and $60 paid separately. Try changing the amount counted twice.', 'Exemple · Le reçu du syndicat de 540 $ comprend 480 $ prélevés sur la paie et 60 $ payés séparément. Modifiez la part comptée deux fois.');
  id('heading').after(example);
  function refresh(){
    const status=tally(rows.map(r=>[r.boxes[0].checked,r.boxes[1].checked,r.checked]));
    const {matches,count,done}=status;
    if(!count)only=false;
    rows.forEach((r,i)=>{
      const both=matches[i];
      r.row.hidden=only&&!both;
      r.row.classList.toggle('dc-match',both);
      r.detail.hidden=!both;
      r.done.setAttribute('aria-pressed',String(r.checked));
      r.done.textContent=r.checked?t('Checked · Undo','Vérifié · Annuler'):t('Mark checked','Marquer comme vérifié');
    });
    id('count').textContent=count
      ? (fr?done+' sur '+count+(count===1?' paire vérifiée':' paires vérifiées'):done+' of '+count+(count===1?' pair checked':' pairs checked'))
      : t('Tick both items to compare','Cochez les deux éléments');
    button('filter').disabled=!count;button('print').hidden=!count;
    button('filter').setAttribute('aria-pressed',String(only));
    button('filter').textContent=only?t('Show all','Tout voir'):t('Show pairs only','Voir les paires');
    id('heading').textContent=only?t('Pairs to review','Paires à vérifier'):t('What did you enter?','Qu’avez-vous inscrit?');
  }
  function invalidate(r){
    r.checked=false;
    if(r.out){r.out.replaceChildren();r.out.classList.remove('dc-error');}
    r.fields.forEach(el=>el.removeAttribute('aria-invalid'));
  }
  function check(r){
    const res=reconcile(r.calc.dataset.calc,r.fields.map(el=>cents(el.value)));
    const out=r.out;
    out.classList.toggle('dc-error',!!res.error);
    r.fields.forEach(el=>el.removeAttribute('aria-invalid'));
    if(res.error){
      out.textContent=res.error==='overlap'?t('The repeated part can’t be larger than either entry.','La part comptée deux fois ne peut dépasser le plus petit montant.'):
        t('Enter an amount like 125.50 or 0 in each field.','Inscrivez un montant comme 125,50 ou 0 dans chaque case.');
      const el=r.fields[res.index];el.setAttribute('aria-invalid','true');el.focus();return;
    }
    const amount=document.createElement('strong');
    if('gap' in res){
      amount.textContent=res.gap===0?t('The two shares add up.','Les deux parts concordent.'):
        money(res.gap)+(res.gap>0?t(' over the T5 total',' de plus que le total du T5'):t(' below the T5 total',' de moins que le total du T5'));
      out.replaceChildren(amount,document.createTextNode(money(res.reported)+t(' reported together',' déclarés au total')));
    }else{
      amount.textContent=money(res.unique)+t(' after removing the overlap',' après déduction du doublon');
      out.replaceChildren(amount,document.createTextNode(money(res.combined)+' − '+money(res.overlap)+' = '+money(res.unique)));
    }
  }
  function clear(){
    only=false;example.hidden=true;
    rows.forEach(r=>{
      r.boxes.forEach(el=>el.checked=false);r.fields.forEach(el=>el.value='');
      if(r.calc)r.calc.open=false;invalidate(r);
    });
  }
  rows.forEach(r=>{
    r.row.querySelector('.dc-choices').hidden=false;
    r.row.querySelector('.dc-interactive').hidden=false;r.done.hidden=false;
    r.boxes.forEach(box=>box.addEventListener('change',()=>{
      if(only&&!box.checked)only=false;
      example.hidden=true;
      invalidate(r);refresh();
    }));
    r.done.addEventListener('click',()=>{r.checked=!r.checked;refresh();});
    if(r.calc){
      r.calc.querySelector('button').addEventListener('click',()=>check(r));
      r.fields.forEach(el=>{
        el.addEventListener('input',()=>{invalidate(r);refresh();});
        el.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();check(r);}});
      });
    }
  });
  button('filter').addEventListener('click',()=>{only=!only;refresh();move(id('heading'));});
  button('reset').addEventListener('click',()=>{clear();refresh();});
  button('print').addEventListener('click',()=>window.print());
  button('sample').addEventListener('click',()=>{
    if(rows.some(r=>r.boxes.some(el=>el.checked)||r.fields.some(el=>el.value))&&
       !window.confirm(t('Replace your entries with the example?','Remplacer vos choix par l’exemple?')))return;
    clear();
    const r=rows.find(row=>row.row.dataset.pair==='dues');
    r.boxes.forEach(el=>el.checked=true);
    r.fields.forEach((el,i)=>el.value=['480','540','480'][i]);
    example.hidden=false;only=true;r.calc.open=true;refresh();check(r);move(id('heading'));
  });
  id('start').hidden=false;id('bar').hidden=false;refresh();
})();
