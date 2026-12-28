/* No transmission, URL state, cookies, or saved answers. A copied note contains only flagged lines. */
(() => {
  'use strict';
  function gaps(previous,current){
    const present=new Set(current);
    return previous.filter(key=>!present.has(key));
  }
  function review(selected, decisions){
    const pending=selected.filter(k=>!decisions.has(k));
    const flagged=selected.filter(k=>decisions.get(k)==='follow');
    return {pending,flagged,reviewed:selected.length-pending.length,complete:!!selected.length&&!pending.length};
  }
  function note(lines,fr){
    if(!lines.length)return '';
    const greeting=fr?'Bonjour, pourriez-vous vérifier les points suivants dans ma déclaration fédérale de 2025?':'Hi, could you check these items on my 2025 federal return?';
    const ask=fr?'Ai-je demandé le bon montant? Dites-moi quelles pièces vous envoyer. Merci!':'Did I claim the right amounts? Please let me know which documents to send. Thanks!';
    return [greeting,lines.join('\n'),ask].join('\n\n');
  }
  if(typeof module!=='undefined')module.exports={review,note,gaps};
  if(typeof document==='undefined')return;
  const root=document.getElementById('return-review');
  if(!root)return;
  const fr=document.documentElement.lang.startsWith('fr'),t=(a,b)=>fr?b:a;
  const get=s=>root.querySelector(s),many=s=>[...root.querySelectorAll(s)],id=n=>get('#rv-'+n),btn=a=>get('[data-rv="'+a+'"]');
  const inputs=many('#rv-current input[type=checkbox]'),rows=new Map(many('.rv-item').map(r=>[r.dataset.key,r]));
  let comparing=false;
  const answers=new Map(),marked=arr=>arr.filter(c=>c.checked).map(c=>c.value);
  const year=y=>marked(many('[data-year="'+y+'"]'));
  const choices=()=>comparing?gaps(year(2024),year(2025)):marked(inputs);
  function mode(dual){
    comparing=dual;
    id('current').hidden=dual;id('compare').hidden=!dual;id('why').hidden=!dual;
    btn('current').setAttribute('aria-pressed',String(!dual));btn('compare').setAttribute('aria-pressed',String(dual));
    btn('all').hidden=dual;
    btn('start').textContent=dual?t('Review missing lines','Vérifier ces lignes'):t('Show my lines','Voir mes lignes');
    preview();
  }
  const focus=n=>{n.focus({preventScroll:true});n.scrollIntoView({block:'start',behavior:'instant'});};
  const title=r=>r.querySelector('.rv-line').textContent+' — '+r.querySelector('summary strong').textContent;
  const number=n=>n+(n===1?t(' line',' ligne'):t(' lines',' lignes'));
  function preview(){
    const n=choices().length;btn('start').disabled=!n;
    id('count').textContent=n?number(n):comparing?
      (year(2024).length?t('No missing lines among those marked','Aucune ligne manquante parmi vos choix'):t('Mark your 2024 lines','Cochez vos lignes de 2024')):
      t('Pick what applies','Cochez ce qui vous concerne');
    for(const row of many('#rv-compare .rv-compare-row:not(.rv-years)')){
      const [a,b]=row.querySelectorAll('input');row.classList.toggle('rv-only',a.checked&&!b.checked);
    }
  }
  function inspect(k,move=true){
    for(const [key,r] of rows)r.open=key===k;
    if(move)focus(rows.get(k).querySelector('summary'));
  }
  function show(){
    const selected=choices(), result=review(selected,answers);
    for(const [key,r] of rows){
      r.hidden=!selected.includes(key);
      const choice=answers.get(key);
      r.querySelector('.rv-tag').textContent=choice?r.querySelector('[data-rv="'+choice+'"]').textContent:'';
      r.classList.toggle('rv-follow',choice==='follow');
      for(const b of r.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.rv===choice));
    }
    id('progress').textContent=result.reviewed+t(' of ',' sur ')+selected.length+t(' checked',selected.length===1?' vérifiée':' vérifiées');
    id('bar').max=selected.length;id('bar').value=result.reviewed;
    id('feedback').textContent='';id('text').hidden=true;id('text').value='';
    const n=result.flagged.length;
    id('done').textContent=n?(fr?(n===1?'1 ligne à vérifier':n+' lignes à vérifier'):(n===1?'1 line to revisit':n+' lines to revisit')):
      (result.complete?t('You checked every selected line','Toutes les lignes choisies ont été vérifiées'):t('Your progress','Votre progression'));
    id('open-note').textContent=n?t('Reopen a line to change your answer.','Rouvrez une ligne pour modifier votre réponse.'):
      (result.complete?t('You marked nothing for follow-up.','Vous n’avez rien marqué pour un suivi.'):t('You can print your progress now or finish checking the remaining lines.','Vous pouvez imprimer votre bilan ou poursuivre la vérification.'));
    id('open').replaceChildren();
    for(const k of result.flagged){
      const row=rows.get(k),li=document.createElement('li'),button=document.createElement('button');
      button.type='button';button.className='rv-link';button.textContent=title(row);
      button.addEventListener('click',()=>inspect(k));li.append(button);
      const proof=document.createElement('p');proof.textContent=row.querySelector('.rv-proof').textContent;li.append(proof);
      id('open').append(li);
    }
    btn('copy').hidden=!n;
    return result;
  }
  function start(all){
    if(all)inputs.forEach(c=>c.checked=true);
    const selected=choices();if(!selected.length)return;
    const stage=get('input[name=stage]:checked')?.value;
    for(const p of many('[data-stage]'))p.hidden=!!stage&&p.dataset.stage!==stage;
    id('pick').hidden=true;id('main').hidden=false;
    for(const key of selected)id('rows').append(rows.get(key));
    const r=show();
    inspect(r.pending[0]||r.flagged[0]||selected[0],false);
    focus(id('title'));
  }
  function edit(){
    id('pick').hidden=false;id('main').hidden=true;preview();
    focus(id('stage').querySelector('input'));
  }
  root.addEventListener('click',async e=>{
    const button=e.target.closest('button[data-rv]');if(!button)return;
    const action=button.dataset.rv;
    if(action==='current'||action==='compare')return mode(action==='compare');
    if(action==='start'||action==='all')return start(action==='all');
    if(action==='edit')return edit();
    if(action==='reset'){
      if(answers.size&&!window.confirm(t('Clear your choices and start a new review?','Effacer vos choix et recommencer la vérification?')))return;
      answers.clear();many('#rv-pick input').forEach(c=>c.checked=false);
      mode(false);show();return edit();
    }
    if(action==='print')return window.print();
    if(action==='copy'){
      const text=note(review(choices(),answers).flagged.map(k=>title(rows.get(k))),fr);
      if(!text)return;
      try{
        await navigator.clipboard.writeText(text);
        id('feedback').textContent=t('Questions copied.','Questions copiées.');
      }catch{
        id('text').value=text;id('text').hidden=false;id('text').select();
        id('feedback').textContent=t('Select and copy the text below.','Sélectionnez et copiez le texte ci-dessous.');
      }
      return;
    }
    const row=button.closest('.rv-item');
    if(row){
      answers.set(row.dataset.key,action);row.open=false;
      const r=show();
      if(r.pending.length)inspect(r.pending[0]);else focus(id('done'));
    }
  });
  id('pick').addEventListener('change',preview);
  id('pick').hidden=false;id('head').hidden=false;id('summary').hidden=false;id('main').hidden=true;
  many('.rv-actions').forEach(n=>n.hidden=false);
  mode(false);
})();
