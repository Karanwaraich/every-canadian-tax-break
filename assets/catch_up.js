(() => {
  'use strict';
  function totals(rows) {
    let done=0,total=0;
    for(const row of rows){
      row.card.hidden=!row.pick.checked;
      row.extra.hidden=!row.quebec.checked;
      if(row.card.hidden)continue;
      for(const step of row.basic){total++;if(step.checked)done++;}
      if(!row.extra.hidden)for(const step of row.regional){total++;if(step.checked)done++;}
    }
    return {done,total};
  }
  if(typeof module!=='undefined')module.exports=totals;
  if(typeof document==='undefined')return;
  const root=document.getElementById('cu-plan');
  if(!root)return;
  const fr=document.documentElement.lang.startsWith('fr');
  const print=root.querySelector('.cu-actions button'),status=root.querySelector('#cu-count');
  const rows=Array.from(root.querySelectorAll('[data-cu-year]'),card=>({
    card,pick:root.querySelector('[data-cu-pick="'+card.dataset.cuYear+'"]'),
    quebec:card.querySelector('[data-cu-qc]'),extra:card.querySelector('.cu-qc'),
    basic:card.querySelectorAll(':scope > label [data-step]'),
    regional:card.querySelectorAll('.cu-qc [data-step]')
  }));
  function update(){
    const {done,total}=totals(rows);
    status.textContent=total? (fr?done+' étapes sur '+total:done+' of '+total+' steps done'):'';
    if(fr&&done===1)status.textContent='1 étape sur '+total;
    print.hidden=!total;
  }
  root.addEventListener('change',update);
  print.addEventListener('click',()=>window.print());
  window.addEventListener('pageshow',update);
  root.querySelector('.cu-choose').hidden=false;
  update();
})();
