/* The only data this component persists is a visitor's explicitly selected record IDs. */
(function () {
  'use strict';
  function mount() {
    const byId = id => document.getElementById(id);
    const dock = byId('checklist-dock');
    if (!dock || window.TaxChecklist || !Array.isArray(window.DIRECTORY)) return;
    const trigger=byId('checklist-trigger'), panel=byId('checklist-panel'), heading=byId('checklist-heading');
    const list=byId('checklist-list'), status=byId('checklist-status'), clearButton=byId('checklist-clear');
    const printButton=byId('checklist-print'), count=byId('checklist-count'), privacy=byId('checklist-privacy');
    const fr=dock.dataset.language==='fr', say=(en,frText)=>fr?frText:en;
    const records=new Map(window.DIRECTORY.filter(r=>r && typeof r.id==='string').map(r=>[r.id,r]));
    const key='ectb.checklist.ids.v1';
    let picked=[], savedHere=true, printSheet=null, lastEntry=null;
    const valid=ids=>Array.isArray(ids)?[...new Set(ids.filter(id=>typeof id==='string' && records.has(id)))]:[];
    try {const raw=window.sessionStorage.getItem(key); if(raw) picked=valid(JSON.parse(raw));}
    catch (_) {savedHere=false;}
    const el=(tag,text,cls)=>{const n=document.createElement(tag); if(text!=null)n.textContent=text; if(cls)n.className=cls; return n;};
    const focus=n=>{try{n.focus({preventScroll:true});}catch(_){n.focus();}};
    const fmtCount=n=>fr?(n===1?'1 mesure sélectionnée':n+' mesures sélectionnées'):(n===1?'1 entry selected':n+' entries selected');
    function notify(names) {
      for(const name of names) window.dispatchEvent(new CustomEvent(name,{detail:{ids:picked.slice(),count:picked.length}}));
    }
    function decorate(button) {
      const id=button.getAttribute('data-checklist-toggle'), r=records.get(id);
      if(!r)return;
      const on=picked.includes(id), label=on?say('On checklist','Dans ma liste'):say('Add to checklist','Ajouter à ma liste');
      const name=button.querySelector('[data-checklist-label]')||button;
      if(name.textContent!==label)name.textContent=label;
      button.setAttribute('aria-pressed',String(on));
      button.setAttribute('aria-label',label+' · '+r.title);
    }
    function decorateIn(node) {
      if(!node || node.nodeType!==1)return;
      if(node.matches('[data-checklist-toggle]'))decorate(node);
      node.querySelectorAll('[data-checklist-toggle]').forEach(decorate);
    }
    function focusOutside(){
      const visible=n=>n && n.isConnected && !n.closest('[hidden],dialog:not([open])') && n.getClientRects().length;
      const target=[lastEntry,document.querySelector('main h1'),byId('main'),document.querySelector('main')].find(visible);
      if(!target)return;
      if(!target.matches('button,input,a[href]') && !target.hasAttribute('tabindex'))target.setAttribute('tabindex','-1');
      // The fallback must be visible as well as focused, including after navigating back.
      target.focus();
    }
    function render() {
      const n=picked.length, selected=fmtCount(n);
      const leavingDock=!n && (opened() || document.activeElement===trigger);
      if(!n && opened())closePanel(false);
      trigger.hidden=!n;
      if(n)document.documentElement.classList.add('checklist-has-items');else document.documentElement.classList.remove('checklist-has-items');
      count.hidden=!n;
      count.textContent=String(n);
      trigger.setAttribute('aria-label',say('Print checklist','Imprimer la liste')+' · '+selected);
      status.textContent=n?selected+'. '+say('Review your choices before printing.','Vérifiez votre sélection avant d’imprimer.'):'';
      privacy.textContent=savedHere?say('This checklist stays in this tab. Print it or save a PDF to keep a copy.',
        'Cette liste reste dans cet onglet. Imprimez-la ou enregistrez-la en PDF pour la conserver.')
        :say('Tab storage is unavailable. Your choices work on this page and may disappear when you navigate.',
        'Le stockage de session est indisponible. Vos choix restent accessibles sur cette page, mais pourraient être perdus en la quittant.');
      list.hidden=!n;clearButton.hidden=!n;
      const frag=document.createDocumentFragment();
      for(const id of picked){
        const r=records.get(id), li=el('li'), title=el('span',r.title), remove=el('button',say('Remove','Retirer'));
        if(fr)title.lang='fr-CA';
        remove.type='button';remove.setAttribute('data-checklist-remove',id);
        remove.setAttribute('aria-label',say('Remove ','Retirer ')+r.title);
        li.append(title,remove);frag.append(li);
      }
      list.replaceChildren(frag);
      document.querySelectorAll('[data-checklist-toggle]').forEach(decorate);
      if(leavingDock)focusOutside();
    }
    function set(ids) {
      if(!Array.isArray(ids))return picked.slice();
      const fresh=valid(ids);
      if(fresh.length===picked.length && fresh.every((id,i)=>id===picked[i]))return picked.slice();
      picked=fresh;
      try{if(picked.length)window.sessionStorage.setItem(key,JSON.stringify(picked));else window.sessionStorage.removeItem(key);savedHere=true;}
      catch(_){savedHere=false;}
      render();notify(['tax-checklist-change','taxchecklistchange']);return picked.slice();
    }
    const opened=()=>panel.hasAttribute('open');
    function openPanel(){
      if(!picked.length)return;
      if(!opened()){
        if(typeof panel.show==='function'){try{panel.show();}catch(_){panel.setAttribute('open','');}}
        else panel.setAttribute('open','');
      }
      trigger.setAttribute('aria-expanded','true');focus(heading);loadDetails();
    }
    function closePanel(restore=true){
      delete printButton.dataset.pending;
      if(!opened())return;
      if(typeof panel.close==='function')panel.close();else panel.removeAttribute('open');
      trigger.setAttribute('aria-expanded','false');if(restore){if(picked.length)focus(trigger);else focusOutside();}
    }
    const field=(label,text,lang)=>{const p=el('p'), v=el('span',text);if(lang)v.lang=lang;p.append(el('strong',label+' '),v);return p;};
    function makeSheet(){
      const sheet=el('article');sheet.id='checklist-sheet';sheet.lang=fr?'fr-CA':'en-CA';
      sheet.append(el('h1',say('Canadian tax break checklist','Liste de vérification des allègements fiscaux canadiens')));
      const intro=el('div',null,'cl-print-intro');
      intro.append(el('p','EveryCanadianTaxBreak.com'+(window.DIRECTORY_EDITION?' · '+say('Directory edition ','Édition du répertoire ')+window.DIRECTORY_EDITION:''),'cl-print-meta'));
      intro.append(el('p',fmtCount(picked.length)+'. '+say('Confirm eligibility, dates and documents with each official source before filing.',
        'Vérifiez les conditions, les dates et les documents auprès de chaque source officielle avant de produire votre déclaration.')));
      sheet.append(intro);
      const dateFor=Object.fromEntries((window.DEADLINES||[]).map(x=>[x.id,x.date]));
      const getDates=r=>(r.deadlines||[]).map(x=>dateFor[x]).filter(Boolean).sort();
      const when=r=>getDates(r)[0]||'9999';
      const sorted=picked.map(id=>records.get(id)).filter(Boolean).sort((a,b)=>when(a).localeCompare(when(b))||a.title.localeCompare(b.title));
      for(const r of sorted){
        const sec=el('section'), title=el('h2',r.title);
        const meta=el('p',[r.jurisdiction==='Federal'?say('Canada-wide','Partout au Canada'):(r.region_fr||r.jurisdiction),r.action_display||r.kind,r.year].filter(Boolean).join(' · '),'cl-print-meta');
        if(fr){title.lang='fr-CA';meta.lang='fr-CA';}
        sec.append(title,meta);
        const valLang=fr?'fr-CA':'';
        const province=window.ReaderProvince?.get?.();
        const worth=r.worth_by_province?.[province]||(province==='Quebec'&&r.worth_quebec)||r.worth_display;
        if(worth)sec.append(field(say('What you get.','Valeur.'),worth,valLang));
        const who=(r.who_for||[]).join(' ')||r.eligibility;
        if(who)sec.append(field(say('Who it’s for.','Admissibilité.'),who,valLang));
        const steps=(r.steps||[]).join(' ')||r.how;
        if(steps)sec.append(field(say('What to do.','Démarche.'),steps,valLang));
        if(r.deadlineNote)sec.append(field(say('Timing.','Échéance.'),r.deadlineNote,valLang));
        const keep=(r.keep_these||[]).join(' ')||r.records;
        if(keep)sec.append(field(say('What to keep.','Pièces à conserver.'),keep,valLang));
        if(typeof r.source==='string' && /^https?:\/\//i.test(r.source)){
          const p=el('p',null,'cl-print-url'), a=el('a',r.source);
          a.href=r.source;p.append(el('strong',say('Official source. ','Source officielle. ')),a);sec.append(p);
        }
        sheet.append(sec);
      }
      return sheet;
    }
    function clearSheet(){
      if(printSheet)printSheet.remove();
      printSheet=null;document.body.classList.remove('checklist-printing');
    }
    // Keep the card titles available immediately. Fetch the same public file for
    // everyone, regardless of which entries are on a particular checklist.
    let loaded=!window.CHECKLIST_FILE, loading=false;
    function loadDetails(){
      if(loaded||loading)return;
      loading=true;
      const script=el('script');
      script.src=window.CHECKLIST_FILE;
      const done=ok=>{
        script.remove();loading=false;loaded=ok;
        printButton.disabled=false;
        if(!ok)status.textContent=say('Couldn’t load the details. Try printing again.','Impossible de charger les détails. Réessayez d’imprimer.');
      };
      script.onload=()=>{
        const rows=window.CHECKLIST_RECORDS;
        if(!Array.isArray(rows)||rows.length!==records.size||!rows.every(r=>records.has(r?.id)&&r.source))return done(false);
        for(const r of rows)records.set(r.id,r);
        done(true);
        if(printButton.dataset.pending==='yes'&&opened()&&picked.length){
          delete printButton.dataset.pending;
          printSheetNow();
        }
      };
      script.onerror=()=>{delete printButton.dataset.pending;done(false);};
      document.head.append(script);
    }
    function printSheetNow(){
      if(!picked.length)return;
      if(!loaded){
        openPanel();printButton.dataset.pending='yes';printButton.disabled=true;
        status.textContent=say('Preparing your checklist…','Préparation de votre liste…');
        loadDetails();return;
      }
      clearSheet();
      if(typeof window.print!=='function'){
        openPanel();status.textContent=say('This browser cannot open a print dialog. Open the guide in a browser that supports printing.',
          'Ce navigateur ne peut pas ouvrir la boîte de dialogue d’impression. Ouvrez le guide dans un navigateur qui permet d’imprimer.');return;
      }
      printSheet=makeSheet();document.body.append(printSheet);document.body.classList.add('checklist-printing');
      try{window.print();}catch(_){clearSheet();openPanel();status.textContent=say('The print dialog could not open. Your checklist is still here.',
        'La boîte de dialogue d’impression ne s’est pas ouverte. Votre liste est conservée.');}
    }
    const print=()=>{if(picked.length)printSheetNow();};
    window.addEventListener('afterprint',clearSheet);
    const printMedia=typeof window.matchMedia==='function'?window.matchMedia('print'):null;
    const printChanged=e=>{if(!e.matches)clearSheet();};
    if(printMedia?.addEventListener)printMedia.addEventListener('change',printChanged);
    else if(printMedia?.addListener)printMedia.addListener(printChanged);
    // Older embedded browsers sometimes omit afterprint when a print dialog is cancelled.
    document.addEventListener('pointerdown',()=>{if(printSheet && !printMedia?.matches)clearSheet();},true);
    trigger.setAttribute('role','button');trigger.setAttribute('aria-haspopup','dialog');
    trigger.setAttribute('aria-controls',panel.id);trigger.setAttribute('aria-expanded','false');
    trigger.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();opened()?closePanel():openPanel();});
    trigger.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();trigger.click();}});
    byId('checklist-close').addEventListener('click',()=>closePanel());
    document.addEventListener('keydown',e=>{if(e.key==='Escape' && opened()){e.preventDefault();closePanel();}});
    panel.addEventListener('cancel',e=>{e.preventDefault();closePanel();});
    panel.addEventListener('close',()=>trigger.setAttribute('aria-expanded',String(opened())));
    printButton.addEventListener('click',printSheetNow);
    clearButton.addEventListener('click',()=>set([]));
    list.addEventListener('click',e=>{
      const b=e.target.closest?.('[data-checklist-remove]');if(!b)return;
      const id=b.getAttribute('data-checklist-remove'), pos=picked.indexOf(id);
      set(picked.filter(x=>x!==id));if(picked.length)focus(list.children[Math.min(pos,picked.length-1)]?.querySelector('button')||heading);
    });
    document.addEventListener('click',e=>{
      const b=e.target.closest?.('[data-checklist-toggle]');
      if(b){const id=b.getAttribute('data-checklist-toggle');if(records.has(id)){lastEntry=b;e.preventDefault();set(picked.includes(id)?picked.filter(x=>x!==id):picked.concat(id));}}
      if(opened() && !(typeof e.composedPath==='function'?e.composedPath().includes(dock):dock.contains(e.target)))closePanel(false);
    });
    document.addEventListener('focusin',e=>{
      const b=e.target.closest?.('[data-checklist-toggle],.fkeep input[type="checkbox"]');if(b)lastEntry=b;
    });
    window.addEventListener('pageshow',e=>{
      if(!e.persisted)return;
      // A cached page can have an older in-memory selection than the current tab.
      // Preserve the page's memory-only selections when storage was denied.
      if(savedHere){
        try{
          const stored=valid(JSON.parse(window.sessionStorage.getItem(key)||'[]'));
          const changed=stored.length!==picked.length || stored.some((id,i)=>id!==picked[i]);
          picked=stored;render();if(changed)notify(['tax-checklist-change','taxchecklistchange']);return;
        }catch(_){savedHere=false;}
      }
      render();
    });
    if(typeof MutationObserver==='function'){
      const obs=new MutationObserver(changes=>{for(const change of changes)for(const node of change.addedNodes)decorateIn(node);});
      obs.observe(document.body,{childList:true,subtree:true});
    }
    render();
    window.TaxChecklist=Object.freeze({ids:()=>picked.slice(),has:id=>picked.includes(id),set,render,print});
    document.documentElement.classList.add('checklist-ready');
    notify(['tax-checklist-ready','taxchecklistready']);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
