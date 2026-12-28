/* Progressive enhancement. Outside the lookup, every answer remains static HTML. */
(() => {
  'use strict';
  const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  function filter(rows, value) {
    const text=norm(value).replace(/\bt ([14])/g,'t$1');
    // Check the slip before removing any filler words. The A in "T4 A"
    // changes the slip, while the A in "case 16 A" changes the box.
    if(/\d{6,}|\b(?:t4[a-z]|t4 (?:[a-z]|fhsa|ps|rif|rsp)\b|rl ?\d|releve ?\d)/.test(text))return [];
    const returnLine=/\b(?:t1\b|line|ligne)(?= |\d|$)/.test(text);
    const box=/\b(?:box|case|code)(?= |\d|$)/.test(text);
    const q=text
      .replace(/^(?:feuillet |slip |declaration )?(?:t4(?= |\d|$)|t1\b) *(?:(?:slip|return) )?/,'')
      .replace(/ (?:on |from |of |du |de |sur )?(?:my |your |mon |ma |votre |un |le |la )?(?:feuillet |slip |declaration )?t[14](?: slip| return)?$/,'')
      .replace(/^(?:(?:box|case|code|line|ligne|numero de la|numero de|numero|number|no|n)(?= |\d|$) *)+/,'')
      .replace(/^(\d{2}) ([a-z])$/,'$1$2')
      .replace(/^45 code [1-5]$/,'45');
    if(!q)return rows;
    // Match only lines explicitly indexed on the T4. Some map to several boxes.
    if(returnLine||/^\d{3,}$/.test(q))return !box&&/^\d{5}$/.test(q)?rows.filter(r=>r.words.includes(q)):[];
    if(/^\d{1,2}[a-z]?$/.test(q))return rows.filter(r=>q.length===1?r.code.startsWith(q):r.code===q);
    const terms=q.split(' ').filter(w=>w.length>1||/^\d$/.test(w));
    return rows.filter(r=>terms.every(word=>word===r.code||r.words.some(x=>x.startsWith(word))));
  }
  if(typeof module!=='undefined'&&module.exports)module.exports={norm,filter};
  if(typeof document==='undefined')return;
  const root=document.getElementById('t4-lookup');
  if(!root)return;
  const input=root.querySelector('#bx-query'), status=root.querySelector('#bx-status');
  const rows=Array.from(root.querySelectorAll('details[data-box]'), el=>({el,code:el.dataset.box.toLowerCase(),words:norm(el.dataset.tags).split(' ')}));
  const picks=Array.from(root.querySelectorAll('[data-pick]'));
  const fr=document.documentElement.lang.startsWith('fr');
  function apply(value){
    const matches=filter(rows,value);
    for(const row of rows){
      row.el.hidden=!matches.includes(row);
      row.el.open=matches.length===1&&row===matches[0];
    }
    for(const btn of picks)btn.setAttribute('aria-pressed',String(matches.length===1&&btn.dataset.pick===matches[0].el.dataset.box));
    status.textContent=!value.trim()?'':matches.length===0?
      (fr?'Aucune case trouvée. Vérifiez que le feuillet porte la mention T4 ou consultez le guide complet.':'No matching box. Check that your slip says T4 or open the full guide.'):
      matches.length===1?(fr?'Case ':'Box ')+matches[0].el.dataset.box+' · '+matches[0].el.querySelector('summary > span').textContent:
      matches.length+(fr?' cases':' boxes');
    status.classList.toggle('sr',matches.length===1);
  }
  input.addEventListener('input',()=>apply(input.value));
  input.addEventListener('keydown',e=>{
    if(e.key==='Escape'){input.value='';apply('');}
    if(e.key==='Enter'){
      e.preventDefault();
      const first=rows.find(r=>!r.el.hidden);
      if(first)first.el.querySelector('summary').focus();
    }
  });
  root.querySelector('#bx-clear').addEventListener('click',()=>{input.value='';apply('');input.focus();});
  for(const btn of picks)btn.addEventListener('click',()=>{
    input.value=btn.getAttribute('aria-pressed')==='true'?'':btn.dataset.pick;
    apply(input.value);
  });
  function linked(){
    const row=rows.find(r=>'#'+r.el.id===location.hash.toLowerCase());
    if(!row)return;
    input.value=row.el.dataset.box;
    apply(input.value);
    root.scrollIntoView({block:'start',behavior:'instant'});
  }
  root.querySelector('#bx-tools').hidden=false;
  apply(input.value);
  window.addEventListener('hashchange',linked);
  if(document.readyState==='complete')linked();
  else window.addEventListener('load',linked,{once:true});
})();
