/* Keep the checklist in this page only. No answers go into links, storage or analytics. */
(() => {
  'use strict';
  function fromAnswers(a) {
    const out=new Set(), map=(values,m)=>{for(const v of values||[])if(m[v])out.add(m[v]);};
    map(a.work,{employee:'job',student:'school',business:'self',pension:'pension'});
    map(a.events,{start:'self',tuition:'school',move:'move',buy:'bought',baby:'kids',medical:'medical',gift:'donation'});
    map(a.household,{kids:'kids',partner:'partner'});
    if(a.home==='rent')out.add('rent');
    for(const k of ['care','disability'])if(a[k]==='yes')out.add(k);
    return out;
  }
  function relevant(key,region,selected,prov) {
    if(key!=='base'&&!selected.has(key))return false;
    if(region==='other')return !['QC','BC','ON','MB'].includes(prov);
    return !region||region===prov;
  }
  const dated=(s,y)=>s.replaceAll('{year}',y).replaceAll('{next}',String(Number(y)+1)).replaceAll('{end}',String(Number(y)+2));
  // Repeated documents use the same state as a single checkbox. A request
  // stays outstanding until the reader records all copies as received.
  const initial=()=>({expected:1,received:0,requested:false,skipped:false});
  const remaining=s=>s.skipped?0:s.expected-s.received;
  function update(state,action){
    const s={...state};
    if(action==='skip')s.skipped=!s.skipped;
    if(s.skipped)return s;
    if(action==='expected+')s.expected++;
    if(action==='expected-')s.expected=Math.max(s.received,1,s.expected-1);
    if(action==='received+')s.received=Math.min(s.expected,s.received+1);
    if(action==='received-')s.received=Math.max(0,s.received-1);
    if(action==='ready')s.received=s.expected;
    if(action==='missing')s.received=0;
    if(action==='request')s.requested=!s.requested;
    if(!remaining(s))s.requested=false;
    return s;
  }
  function totals(states){
    const out={expected:0,received:0,missing:0,skipped:0,requests:0};
    for(const s of states){
      if(s.skipped){out.skipped++;continue;}
      out.expected+=s.expected;out.received+=s.received;
      out.missing+=remaining(s);
      if(s.requested)out.requests++;
    }
    return out;
  }
  if(typeof module!=='undefined'&&module.exports)module.exports={fromAnswers,relevant,dated,initial,remaining,update,totals};
  if(typeof document==='undefined')return;
  const id=k=>document.getElementById(k),root=id('tax-prep');
  if(!root)return;
  const french=document.documentElement.lang.startsWith('fr'),t=(a,b)=>french?b:a;
  const results=id('fresults'), tabs=id('tp-tabs'), province=id('tp-province'), year=id('tp-year');
  const picker=id('tp-picker'),output=id('tp-output'),filter=id('tp-filter'),bar=id('tp-bar');
  const choices=[...root.querySelectorAll('[data-situation]')], records=[...root.querySelectorAll('[data-record]')];
  const fields=[...root.querySelectorAll('[data-how],[data-msg]')].map(el=>[el,el.dataset.template||el.textContent]);
  const selected=()=>new Set(choices.filter(c=>c.checked).map(c=>c.value));
  const manual=id('tp-manual'),feedback=id('tp-feedback'),suggest=id('tp-suggest');
  const history=new Map();
  let list=[], suggestions=[], previous='', lastContext='', priorPicks=new Set();
  const groupKey=()=>year.value+'/'+province.value;
  const slot=r=>year.value+'/'+(r.dataset.region?province.value:'')+'/'+r.querySelector('input').id;
  const state=r=>history.get(slot(r))||initial();
  const field=(r,k)=>r.querySelector('[data-step="'+k+'"]');
  const clearCopy=()=>{feedback.textContent='';manual.value='';manual.hidden=true;};
  function go(el){
    el.focus({preventScroll:true});
    el.scrollIntoView({block:'start',behavior:'instant'});
  }
  function scoped(){
    const s=selected();
    return records.filter(r=>relevant(r.dataset.record,r.dataset.region,s,province.value));
  }
  function preview(){
    const n=totals(scoped().map(state)).expected;
    id('tp-preview').textContent=n+(n===1?' document':' documents');
  }
  const fraction=(a,b)=>a+t(' of ',' sur ')+b;
  function slipText(r,s){
    const name=r.dataset.region?t('RL-1','relevé 1'):'T4',n=remaining(s);
    if(!n)return fraction(s.received,s.expected)+t(' received',s.received===1?' reçu':' reçus');
    return name+' · '+fraction(s.received,s.expected)+' · '+n+(n===1?t(' missing',' manquant'):t(' missing',' manquants'));
  }
  function drawRow(r){
    const s=state(r),done=!remaining(s),box=r.querySelector('input');
    r.classList.toggle('tp-done',done);r.classList.toggle('tp-skipped',s.skipped);
    box.checked=done&&!s.skipped;box.disabled=s.skipped;
    box.indeterminate=!done&&s.received>0;
    if(r.dataset.record==='job'){
      for(const k of ['expected','received'])r.querySelector('[data-amount="'+k+'"]').textContent=s[k];
      field(r,'expected-').disabled=s.expected<=Math.max(1,s.received);
      field(r,'received-').disabled=!s.received;
      field(r,'received+').disabled=done;
      r.querySelector('[data-slip-count]').textContent=slipText(r,s);
    }
    const skip=field(r,'skip'),request=field(r,'request');
    skip.hidden=done&&!s.skipped;
    skip.textContent=s.skipped?t('Put back','Rétablir'):t('Skip this item','Passer cet élément');
    if(request){
      request.hidden=done;
      request.setAttribute('aria-pressed',String(s.requested));
      request.textContent=s.requested?t('Undo','Annuler'):t('Mark as requested','Marquer comme demandé');
    }
    r.querySelector('.tp-state').textContent=s.skipped?t('Skipped','Élément ignoré'):
      s.requested?t('Copy requested','Copie demandée'):'';
  }
  function progress(){
    const all=totals(list.map(state)),n=all.expected;
    const status=n?fraction(all.received,n)+(all.missing?t(' ready',all.received>1?' prêts':' prêt'):t(' · All gathered',' · Tout est prêt')):t('All items skipped','Tous les éléments sont ignorés');
    id('tp-progress').textContent=status;
    bar.max=n||1;bar.value=all.received;bar.hidden=!n;
    id('tp-copy').disabled=!all.missing;
    filter.disabled=!list.some(r=>!remaining(state(r)));
    if(filter.disabled)filter.checked=false;
    const labels=[];
    if(all.missing)labels.push(all.missing+t(' left',' à trouver'));
    if(all.requests)labels.push(all.requests+(all.requests===1?t(' request pending',' demande en attente'):t(' requests pending',' demandes en attente')));
    if(all.skipped)labels.push(all.skipped+(all.skipped===1?t(' skipped',' ignoré'):t(' skipped',' ignorés')));
    if(!all.missing&&filter.checked)labels.push(t('Uncheck “Missing only” to review your list.','Décochez « Ce qui manque » pour revoir la liste.'));
    id('tp-remaining').hidden=!labels.length;
    id('tp-remaining').textContent=labels.join(' · ');
    for(const r of list)drawRow(r);
    id('tp-items').classList.toggle('tp-missing',filter.checked);
    if(tabs)tabs.querySelector('[data-count]').textContent='('+n+')';
  }
  function edit(scroll=true){
    clearCopy();picker.hidden=false;output.hidden=true;preview();
    if(scroll)go(tabs?picker.querySelector('h2'):province);
  }
  function build(scroll=true){
    clearCopy();
    picker.hidden=true;output.hidden=false;
    for(const [el,s] of fields)el.textContent=dated(s,year.value);
    const place=province.value?province.selectedOptions[0].textContent:'';
    id('tp-context').textContent=[t('Tax year ','Année d’imposition ')+year.value,place].filter(Boolean).join(' · ');
    list=scoped();
    for(const r of records){
      r.hidden=!list.includes(r);
      const d=r.querySelector('details');
      if(d&&(r.hidden||lastContext!==groupKey()))d.open=false;
    }
    lastContext=groupKey();
    suggest.replaceChildren();suggest.hidden=true;
    for(const [key,label] of suggestions){
      const c=choices.find(c=>c.value===key);
      if(key==='province'?province.value:(!c||c.checked))continue;
      const b=document.createElement('button');b.className='tp-line';b.type='button';
      b.textContent='+ '+label;b.addEventListener('click',()=>{if(key==='province'){edit();province.focus();return;}c.checked=true;build();});
      suggest.append(b);suggest.hidden=false;
    }
    progress();
    if(scroll)go(id('tp-title'));
  }
  function asText(onlyMissing){
    const lines=[id('tp-title').textContent+' · '+id('tp-context').textContent,''];
    const all=totals(list.map(state));
    lines.push(onlyMissing?all.missing+t(' left',' à trouver'):id('tp-progress').textContent,'');
    for(const r of list){
      const s=state(r);
      if(onlyMissing&&!remaining(s))continue;
      const mark=s.skipped?'[-] ':remaining(s)?'[ ] ':'[x] ';
      lines.push(mark+r.querySelector('strong').textContent);
      if(s.skipped){lines.push('    '+t('Skipped','Élément ignoré'));continue;}
      if(r.dataset.record==='job')lines.push('    '+slipText(r,s));
      if(s.requested)lines.push('    '+t('Copy requested','Copie demandée'));
      lines.push('    '+r.querySelector('[data-how]').textContent);
      const link=r.querySelector('a');if(link)lines.push('    '+link.href);
    }
    return lines.join('\n');
  }
  async function copy(text,b){
    clearCopy();
    try{
      await navigator.clipboard.writeText(text);
      if(!b.dataset.original)b.dataset.original=b.textContent;
      b.textContent=t('Copied','Copié');
      setTimeout(()=>{b.textContent=b.dataset.original;},1800);
    }catch{
      feedback.textContent=t('Select and copy the text below.','Sélectionnez et copiez le texte ci-dessous.');
      manual.value=text;manual.hidden=false;manual.focus();manual.select();
    }
  }
  function record(r,action,control){
    const next=update(state(r),action);
    history.set(slot(r),next);
    clearCopy();progress();
    if(filter.checked&&!remaining(next)){
      const left=list.filter(row=>remaining(state(row)));
      const after=left.find(row=>list.indexOf(row)>list.indexOf(r))||left[0];
      (after?after.querySelector('input'):filter).focus();
    }else if(control.disabled||control.hidden){
      r.querySelector('input').focus({preventScroll:true});
    }
  }
  root.addEventListener('change',event=>{
    if(picker.contains(event.target)){preview();return;}
    const r=event.target.closest('[data-record]');
    if(r)record(r,event.target.checked?'ready':'missing',event.target);
    else{clearCopy();progress();}
  });
  root.addEventListener('click',event=>{
    const b=event.target.closest('button[data-step]');
    if(b)record(b.closest('[data-record]'),b.dataset.step,b);
  });
  for(const b of root.querySelectorAll('[data-copy]')){
    b.addEventListener('click',()=>copy(b.closest('details').querySelector('[data-msg]').textContent,b));
  }
  id('tp-build').addEventListener('click',()=>build());
  id('tp-edit').addEventListener('click',()=>edit());
  id('tp-copy').addEventListener('click',e=>copy(asText(true),e.currentTarget));
  id('tp-save').addEventListener('click',()=>{
    const url=URL.createObjectURL(new Blob([asText(false)],{type:'text/plain;charset=utf-8'}));
    const download=document.createElement('a');download.href=url;
    download.download=t('Tax-documents-','Documents-impots-')+year.value+'.txt';
    root.append(download);download.click();download.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  });
  id('tp-print').addEventListener('click',()=>window.print());
  const setPlace=name=>{province.value=[...province.options].find(o=>o.dataset.place===name)?.value||'';};
  if(tabs){
    const plan=tabs.querySelector('[data-plan]'),docs=tabs.querySelector('[data-docs]');
    function display(show){
      root.hidden=!show;results.toggleAttribute('data-show-prep',show);
      results.setAttribute('aria-labelledby',show?'tax-prep':(results.hasAttribute('data-general')?'fchoose-title':'fheading'));
      docs.setAttribute('aria-pressed',String(show));plan.setAttribute('aria-pressed',String(!show));
    }
    docs.addEventListener('click',()=>display(true));
    plan.addEventListener('click',()=>display(false));
    window.TaxPrep={fromFinder(a){
      const current=JSON.stringify(a);
      if(current!==previous){
        const picks=fromAnswers(a);
        // Keep items added by hand (e.g. daycare) while editing unrelated answers.
        choices.forEach(c=>{
          if(!previous||picks.has(c.value)!==priorPicks.has(c.value))c.checked=picks.has(c.value);
        });
        priorPicks=picks;
        if(!previous||a.region!==JSON.parse(previous).region)setPlace(a.region);
        year.value='2026';filter.checked=false;
        suggestions=[];
        if(!province.value)suggestions.push(['province',t('Add province','Ajouter la province')]);
        if(picks.has('kids'))suggestions.push(['daycare',t('I paid for child care','Frais de garde')]);
        if(a.saving?.includes('retirement'))suggestions.push(['rrsp',t('I contributed to an RRSP','Cotisations à un REER')]);
        if(a.saving?.includes('home'))suggestions.push(['fhsa',t('I opened or used an FHSA','Ouverture ou utilisation d’un CELIAPP')]);
        if(a.events?.includes('job'))suggestions.push(['ei',t('I received EI','Assurance-emploi')]);
        if(a.home==='own')suggestions.push(['owner',t('I paid property tax','Taxes foncières payées')]);
        build(false);previous=current;
      }
      display(false);tabs.hidden=false;
    }};
  }else{
    setPlace(window.ReaderProvince?.get?.());
    if(window.ReaderProvince?.getYear?.()==='2025')year.value='2025';
    edit(false);root.hidden=false;id('tp-original').hidden=true;
  }
})();
