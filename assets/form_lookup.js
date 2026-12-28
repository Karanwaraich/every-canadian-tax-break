/* Search only the rendered public catalog. Numeric codes are exact, including suffixes. */
(() => {
  'use strict';
  const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const code=s=>norm(s).replace(/\b(ligne|releve|annexe|case)\b/g,k=>({ligne:'line',releve:'rl',annexe:'schedule',case:'box'})[k]).replace(/ /g,'');
  const omit=new Set('what is are my an the i do where can find a for from on in of and to how much c est quoi mon ma mes le la les un une je ou quel quelle comment trouver d du de des pour en sur au aux et'.split(' '));
  function record(group,ident,name,label){
    const codes=ident.split('|').map(code);
    const words=norm([ident,name,label].join(' ')).split(' ');
    return {group,codes,words};
  }
  function predicate(raw){
    let q=norm(raw);
    if(!q)return ()=>true;
    q=q.replace(/^(?:what (?:is|does) |where (?:is|can i find) |c est quoi |a quoi sert |que signifie |ou (?:se trouve|trouver) )/,'')
        .replace(/^(?:the |my |la |le |mon |ma )/,'').replace(/ mean$/,'');
    const box=q.match(/^(?:t ?4 |(?:t ?4 ?)?(?:box|case|code) ?)(\d\d[a-z]?)(?: (?:on (?:my |a )?|du |de mon )?t ?4)?$/);
    if(box)return r=>r.group==='boxes'&&r.codes.includes(box[1]);
    if(/^(?:t ?4 (?:boxes|cases)|cases du t ?4|box|boxes|cases)$/.test(q))return r=>r.group==='boxes';
    if(/^(?:t ?1|federal lines|lignes federales)$/.test(q))return r=>r.group==='common'||r.group==='t1';
    if(/^(?:slips?|feuillets?|releves|tax slips?)$/.test(q))return r=>r.group==='slips';
    if(/^(?:schedule|schedules|annexe|annexes)$/.test(q))return r=>r.group==='schedules';
    if(/^(?:forms?|formulaires?)$/.test(q))return r=>r.group==='forms';
    const no=q.match(/^(?:(?:t ?1|federal) (?:(?:line|ligne) )?|(?:line|ligne) ?)(\d{2,5})$/);
    if(no){
      const federal=/^(?:t ?1|federal) /.test(q);
      return r=>r.group!=='boxes'&&(!federal||r.group==='common'||r.group==='t1')&&
        (r.codes.includes('line'+no[1])||r.codes.includes(no[1]));
    }
    const technical=code(q.replace(/^(schedule|annexe) (?:no|number|numero) /,'$1 ')
      .replace(/^(?:form |formulaire |feuillet |slip )(?=[a-z])/,''));
    if(/\d/.test(q)||/\b(?:schedule|annexe)\b/.test(q)||technical==='onben'){
      return r=>r.codes.includes(technical);
    }
    const words=q.split(' ').filter(w=>w&&!omit.has(w));
    return r=>!!words.length&&words.every(w=>r.words.some(term=>term.startsWith(w)));
  }
  if(typeof module!=='undefined')module.exports={record,predicate};
  if(typeof document==='undefined')return;
  const root=document.getElementById('form-lookup');
  if(!root)return;
  const t=(en,f)=>document.documentElement.lang.startsWith('fr')?f:en;
  const id=k=>root.querySelector('#fl-'+k),input=id('query'),clear=id('clear'),count=id('count');
  const groups=[...root.querySelectorAll('.fl-group')].map(node=>({
    node,total:node.querySelector('summary span'),
    items:[...node.querySelectorAll('[data-f-code]')].map(el=>({
      el,info:record(node.id,el.dataset.fCode,el.dataset.fName,el.querySelector('summary,b,a').textContent),
      answer:el.tagName==='DETAILS'
    }))
  }));
  let focusing=[],searching=false;
  function update(){
    const q=input.value.trim(),test=predicate(q);
    focusing=[];
    let single;
    for(const g of groups){
      if(!searching&&q)g.original=g.node.open;
      let n=0;
      for(const item of g.items){
        const {el,info,answer}=item;
        if(!searching&&q&&answer)item.original=el.open;
        const active=test(info);
        el.hidden=!active;
        if(answer&&q)el.open=false;
        if(answer&&!q&&searching)el.open=item.original;
        if(active){
          n++;
          single=item;
          focusing.push(el.querySelector('summary,a'));
        }
      }
      g.node.hidden=n===0;g.total.textContent=n;
      if(q)g.node.open=n>0;
      else if(searching)g.node.open=g.original;
    }
    searching=!!q;clear.hidden=!searching;
    if(searching&&focusing.length===1&&single.answer)single.el.open=true;
    count.textContent=!q?'':!focusing.length?
      t('No match. Try the full number or one word, such as tuition.', 'Aucun résultat. Essayez le numéro complet ou un mot comme scolarité.'):
      focusing.length+t(focusing.length===1?' result':' results',focusing.length===1?' résultat':' résultats');
  }
  function reset(){input.value='';update();input.focus();}
  clear.addEventListener('click',reset);
  input.addEventListener('input',update);
  root.querySelectorAll('[data-f-example]').forEach(button=>button.addEventListener('click',()=>{
    input.value=button.textContent;update();input.focus();input.select();
  }));
  input.addEventListener('keydown',e=>{
    if(e.isComposing)return;
    if(e.key==='Escape'&&input.value){e.preventDefault();reset();return;}
    if(!searching||!focusing.length||!['ArrowDown','Enter'].includes(e.key))return;
    e.preventDefault();
    const first=focusing[0];
    first.closest('.fl-group').open=true;
    if(first.tagName==='SUMMARY')first.parentElement.open=true;
    first.focus();
  });
  function reveal(){
    const name=window.location.hash.slice(1),el=document.getElementById(name);
    if(!name||!el||!root.contains(el))return;
    const group=el.closest('.fl-group');if(!group)return;
    input.value='';update();
    group.open=true;
    if(el.tagName==='DETAILS')el.open=true;
    el.scrollIntoView({block:'start'});
  }
  id('controls').hidden=false;
  if(input.value)update();
  window.addEventListener('hashchange',reveal);reveal();
})();
