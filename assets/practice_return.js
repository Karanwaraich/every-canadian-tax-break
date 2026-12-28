// All amounts and feedback are from the example. No entry of personal tax data.
(() => {
  'use strict';
  function result(paid,bill) {
    const delta=paid-bill;
    return {value:Math.abs(delta),line:delta>0?'48400':delta<0?'48500':''};
  }
  function nextIndex(index,completed,total) {
    return Math.min(index+1,completed,total);
  }
  if (typeof module!=='undefined')module.exports={result,nextIndex};
  if (typeof document==='undefined')return;
  const root=document.getElementById('practice-return');
  if(!root)return;
  const fr=root.lang.startsWith('fr'),t=(en,f)=>fr?f:en;
  const id=k=>root.querySelector('#pr-'+k),steps=[...root.querySelectorAll('.pr-step')];
  const slider=id('paid'),total=steps.length,progress=id('progress'),next=id('next');
  const money=n=>n.toLocaleString(root.lang,{style:'currency',currency:'CAD',maximumFractionDigits:0,minimumFractionDigits:0});
  let index=0,completed=0;
  function recalc() {
    const paid=Number(slider.value),answer=result(paid,Number(slider.dataset.bill)),sum=money(answer.value);
    const text=answer.line==='48400'?t(sum+' refund · Line 48400',sum+' de remboursement · Ligne 48400'):
      answer.line==='48500'?t(sum+' owing · Line 48500',sum+' à payer · Ligne 48500'):
      t('Paid in full. No refund or balance owing.', 'Tout est payé. Aucun remboursement ni solde dû.');
    id('amount').textContent=money(paid);
    id('balance').textContent=text;
    slider.setAttribute('aria-valuetext',money(paid)+' · '+text);
  }
  function status(){
    const finished=index===total;
    progress.querySelector('progress').value=completed;
    progress.querySelector('span').textContent=finished?t('Complete','Terminé'):
      'Question '+(index+1)+t(' of ',' sur ')+total;
    next.hidden=finished||index>=completed;
    next.textContent=index===total-1?t('Try a different amount','Essayer un autre montant'):t('Next question','Question suivante');
    id('back').hidden=index===0;
    id('again').hidden=!finished;
  }
  function render(move=true){
    steps.forEach((el,i)=>el.hidden=i!==index);
    id('intro').hidden=index!==0;
    id('result').hidden=index!==total;
    status();
    if(move){
      const where=index===total?id('finish'):steps[index].querySelector('h2');
      where.focus({preventScroll:true});
      progress.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  steps.forEach((step,i)=>{
    const group=step.querySelector('.pr-answers'),solution=step.querySelector('.pr-solution'),feedback=step.querySelector('.pr-feedback');
    solution.hidden=true; group.hidden=false;
    group.addEventListener('click',event=>{
      const choice=event.target.closest('button[data-hint]');
      if(!choice||index!==i||completed>i)return;
      const hint=choice.dataset.hint;
      for(const b of group.querySelectorAll('button'))delete b.dataset.state;
      choice.dataset.state=hint?'retry':'correct';
      if(hint){
        feedback.textContent=hint+' '+t('Try again.', 'Réessayez.');
      }else{
        completed=i+1;
        for(const b of group.querySelectorAll('button')){
          b.setAttribute('aria-disabled','true');
          if(b!==choice)b.tabIndex=-1;
        }
        feedback.textContent=t('Correct. ', 'Exact. ')+solution.querySelector('p').textContent;
      }
      status();
      const end=hint?feedback:next;
      if(end.getBoundingClientRect().bottom>window.innerHeight)end.scrollIntoView({block:'nearest',behavior:'instant'});
    });
  });
  next.addEventListener('click',()=>{index=nextIndex(index,completed,total);render();});
  id('back').addEventListener('click',()=>{index=Math.max(index-1,0);render();});
  id('again').addEventListener('click',()=>{
    completed=0;index=0;slider.value=slider.defaultValue;recalc();
    for(const el of steps){
      el.querySelector('.pr-feedback').textContent='';
      for(const b of el.querySelectorAll('button')){
        delete b.dataset.state;b.removeAttribute('aria-disabled');b.removeAttribute('tabindex');
      }
    }
    render();
  });
  slider.addEventListener('input',recalc);
  recalc();render(false);progress.hidden=false;id('controls').hidden=false;
})();
