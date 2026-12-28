/* Offline filtering, local-only bookmarks and reproducible directory views. */
(() => {
  'use strict';
  function start() {
    const $ = id => document.getElementById(id);
    const $all = sel => [...document.querySelectorAll(sel)];
    const data = Array.isArray(window.DIRECTORY) ? window.DIRECTORY : [];
    const deadlines = Array.isArray(window.DEADLINES) ? window.DEADLINES : [];
    if(document.body.dataset.page==='home'){
      const old=new URL(location.href);
      const filterKeys=['q','region','persona','topic','deadline','type','value','period','includeFederal','cadence','sort','situation','outcome','audience','kind','periodType'];
      if(old.hash==='#directory'||filterKeys.some(k=>old.searchParams.has(k))){
        const dest=new URL('fr/repertoire/',window.DIRECTORY_ROOT||location.origin+'/');
        dest.search=old.search;dest.hash='#directory';location.replace(dest.href);return;
      }
    }
    const directory = $('rows');
    const savedPage = document.body.dataset.page === 'saved';
    const storageKey = 'everycanadiantaxbreak.saved.v1';
    const filters = ['q','region','persona','topic','deadline','type','value','period','situation','outcome','audience','kind','periodType'];
    const staticBusiness=new Set($all('#rows>[data-business-program=true] h3 a').map(a=>a.getAttribute('href').match(/breaks\/([^/]+)/)?.[1]).filter(Boolean));
    const isBusiness=x=>window.DIRECTORY_LEDGER?.[x.slug]?.business_program||staticBusiness.has(x.slug);
    const pageSize = 24;
    const valueBuckets = [
      {key:'under-500',label:"Moins de 500 $"},
      {key:'500-999',label:'$500–999'},
      {key:'1000-2499',label:'$1,000–2,499'},
      {key:'2500-plus',label:'$2,500+'},
      {key:'varies',label:"Aucun exemple chiffré"}
    ];
    const byId = new Map(data.map(x => [String(x.id), x]));
    const text = v => v == null ? '' : String(v);
    const list = v => Array.isArray(v) ? v : v ? [v] : [];
    const norm = v => text(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
    const eq = (a,b) => norm(a) === norm(b);
    const money = n => new Intl.NumberFormat('fr-CA',{style:'currency',currency:'CAD',minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2}).format(n);
    const chartApplicable = x => !/^20\d{2}$/.test(state.period||'')||list(x.chart?.years).includes(Number(state.period));
    const num = x => chartApplicable(x)&&x.chart && typeof x.chart.amount === 'number' && Number.isFinite(x.chart.amount) ? x.chart.amount : null;
    const range = x => { const n=num(x); return valueBuckets[n===null?4:n<500?0:n<1000?1:n<2500?2:3].key; };
    function periodMatch(year,filter){
      if(!filter||filter==='all')return true;const y=text(year).toLowerCase();
      if(filter==='benefit')return /benefit|july|june|october.*september/.test(y);
      if(filter==='current')return /current guidance|general guidance/.test(y);
      if(/^current guidance$/i.test(y))return filter==='2026';
      const years=(y.match(/20\d{2}/g)||[]).map(Number);
      return years.length>0 && Number(filter)>=Math.min(...years)&&Number(filter)<=Math.max(...years);
    }
    const type = x => text(x.mechanism || x.kind || "Autre");
    const sortAlpha = (a,b) => text(a).localeCompare(text(b),'fr-CA',{sensitivity:'base',numeric:true});
    const outcomeNames={lowers_taxable_income:"Réduit le revenu sur lequel vous payez de l’impôt",lowers_tax_bill:"Réduit votre impôt, jusqu’à zéro",pays_you:"Vous verse une somme même si vous n’avez aucun impôt à payer",payments_to_you:"Versements que vous recevez",grows_tax_free:"Croissance à l’abri de l’impôt",tax_later:"Report de l’impôt",not_taxed:"Les montants admissibles sont libres d’impôt",money_back:"Remboursement sur un achat",free_money:"Somme ajoutée à votre épargne"};
    const basis = x=>x.outcome_display||x.readerProfile?.outcome||type(x);
    const vocab=new Map(),keywords=new Map();
    const topicAliases={'family':"Famille et proche aidance",'family and children':"Famille et proche aidance",'work and education':'Work','giving':"Impôts courants et dons",'income support':"Impôts courants et dons",'health and disability':"Santé et handicap"};
    const lookupWords=q=>{
      const raw=norm(q).split(' ').filter(Boolean),stop=new Set(['a','au','aux','le','la','les','de','du','des','un','une','et','pour','ma','mon','mes','est','ce','que','je','en','combien','puis','the','and','for','my']);
      const content=raw.filter(w=>!stop.has(w));return (content.length?content:raw).map(w=>({'enfants':'enfant','allocations':'allocation','prestations':'prestation','credits':'credit','deductions':'deduction','impots':'impot','parents':'parent','kids':'child','children':'child','benefits':'benefit','rebates':'rebate'}[w]||w));
    };
    const archiveInfo=!savedPage&&document.querySelector('.browse-history');
    const answerFor=q=>!savedPage&&window.taxSearchAnswer?.(q,document.documentElement?.lang?.startsWith('fr'));
    function archiveHit(q){
      if(!q||!archiveInfo)return false;
      if(answerFor(q)?.ended)return true;
      const aliases=(archiveInfo.dataset.archiveAliases||'').split('|').map(norm),phrase=norm(q),w=lookupWords(q);
      return aliases.includes(phrase)||w.includes('carbone')||w.includes('climat')&&w.some(x=>['incitatif','incitatifs','agir'].includes(x))||w.includes('carbon')&&w.some(x=>['tax','rebate','credit','supplement','payment','fuel'].includes(x))||!!(w.length===1&&w[0]==='carbon')||w.includes('climate')&&w.includes('incentive');
    }
    const regionCodes={Alberta:'ab','British Columbia':'bc',Manitoba:'mb','New Brunswick':'nb','Newfoundland and Labrador':'nl','Northwest Territories':'nt','Nova Scotia':'ns',Nunavut:'nu',Ontario:'on','Prince Edward Island':'pe',Quebec:'qc',Saskatchewan:'sk',Yukon:'yt'};

    // Allow one insertion, deletion, substitution or swapped pair in a word of 4+ letters.
    // Restrict fuzzy matches to titles and curated synonyms, never long legal prose.
    function near(a,b){
      if(a.length<4||b.length<4||Math.abs(a.length-b.length)>1||/\d/.test(a+b))return false;
      let i=0;while(i<a.length&&a[i]===b[i])i++;
      if(i===a.length&&i===b.length)return true;
      if(a.length===b.length)return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
      return a.length>b.length?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1);
    }
    for(const x of directory?data:[]){
      const id=String(x.id),words=norm([x.title,x.hook||x.readerProfile?.hook,x.jurisdiction,x.region_fr,...list(x.search_synonyms),...list(x.browseClassification?.searchNames),...list(x.tags)].join(' '));
      keywords.set(id,new Set(words.split(' ')));
      vocab.set(id,norm([words,x.category,x.kind,...list(x.browseClassification?.kindLabels),x.browseClassification?.periodLabel,x.mechanism,basis(x),x.action_display,x.summary,x.eligibility,x.how,x.year,...list(x.topic),...list(x.persona)].join(' ')));
    }
    function matchesWords(x,words,fuzzy=false){
      const id=String(x.id),hay=vocab.get(id)||'',dict=keywords.get(id)||new Set();
      return words.every(w=>(' '+hay).includes(' '+w)||(fuzzy&&[...dict].some(v=>near(w,v))));
    }
    const unique = values => [...new Set(values.map(text).filter(Boolean))].sort(sortAlpha);
    const element = (tag,cls,content) => {
      const node=document.createElement(tag);
      if(cls) node.className=cls;
      if(content != null) node.textContent=content;
      return node;
    };
    const button = (cls,content) => { const b=element('button',cls,content); b.type='button'; return b; };
    const a = (label,href,cls='') => { const node=element('a',cls,label);node.href=href.startsWith('/')?new URL(href.slice(1),window.DIRECTORY_ROOT||location.origin+'/').href:href;return node; };
    const href = x => '/fr/fiches/'+encodeURIComponent(x.slug)+'/';
    const setVisible = (el,show) => { if(el){el.hidden=!show;el.style.display=show?'':'none';} };
    const savedRead = () => {try {const v=JSON.parse(localStorage.getItem(storageKey)||'[]');return new Set(Array.isArray(v)?v.map(String):[]);}catch{return new Set();}};
    let saved=savedRead(),limit=pageSize,sorted=[],mode='type',state={};
    function addStatus(msg,control) {
      let box=$('copystatus');
      if(!box||(!directory&&control&&!box.isConnected)){
        box=$('local-action-feedback');
        if(!box){
          box=element('p','status');box.id='local-action-feedback';box.setAttribute('role','status');
          const near=control?.closest('.pageactions,.actions')||control;
          if(near?.parentNode) near.after(box); else document.body.append(box);
        }
      }
      if(box){box.setAttribute('aria-live','polite');box.textContent=msg;}
    }
    async function copy(value,success,control) {
      let ok=false;
      try { if(navigator.clipboard && window.isSecureContext){ await navigator.clipboard.writeText(text(value));ok=true; }}catch{}
      if(!ok){
        const t=element('textarea'); t.value=text(value);t.setAttribute('readonly','');Object.assign(t.style,{position:'fixed',top:'0',left:'-9999px'});document.body.append(t);
        const focus=document.activeElement;
        try{t.focus();t.select();ok=!!document.execCommand('copy');}catch{}finally{t.remove();if(focus?.isConnected)focus.focus({preventScroll:true});}
      }
      addStatus(ok?success:"Impossible de copier le texte. Sélectionnez-le et utilisez la commande Copier de votre navigateur.",control);
    }
    const icon = () => {
      const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
      Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linejoin':'round','aria-hidden':'true'}).forEach(([k,v])=>svg.setAttribute(k,v));
      p.setAttribute('d','M6.5 3.5h11v17l-5.5-3.7-5.5 3.7z');svg.append(p);return svg;
    };
    function saveId(el){return text(el.dataset.id || el.dataset.save || document.body.dataset.id);}
    function refreshSaved(){
      $all('.savednum').forEach(el=>{el.textContent=saved.size?String(saved.size):'';});
      $all('.bookmark[data-id],[data-save]').forEach(el=>{
        const id=saveId(el),yes=saved.has(id),title=byId.get(id)?.title||document.querySelector('h1')?.textContent||"cette fiche";
        el.setAttribute('aria-pressed',String(yes));el.setAttribute('aria-label',(yes?"Retirer des favoris : ":"Ajouter aux favoris — ")+title);
        el.title=yes?"Retirer des favoris":"Enregistrer la fiche";
        if(el.hasAttribute('data-save')){
          const label=el.querySelector('[data-save-label],span:not(.sr)');
          if(label)label.textContent=yes?"Favoris":"Enregistrer la fiche";
          else if(el.textContent.trim())el.textContent=yes?"Favoris":"Enregistrer la fiche";
        }
      });
    }
    function toggleSave(el){
      const id=saveId(el);if(!id)return;
      const name=byId.get(id)?.title||"Fiche";
      const removing=saved.has(id);
      if(removing)saved.delete(id);else saved.add(id);
      let persisted=true;
      try{localStorage.setItem(storageKey,JSON.stringify([...saved]));}catch{persisted=false;}
      let sibling;
      if(savedPage&&removing){const row=el.closest('.row');sibling=row?.nextElementSibling?.querySelector('.bookmark')?.dataset.id||row?.previousElementSibling?.querySelector('.bookmark')?.dataset.id;}
      if(savedPage&&directory) render();
      else refreshSaved();
      addStatus(persisted?(name+(removing?" retirée des favoris.":" enregistrée sur cet appareil.")):"L’enregistrement est bloqué dans ce navigateur. Votre liste sera disponible uniquement sur cette page.",el);
      if(savedPage&&removing){const next=$all('.bookmark[data-id]').find(b=>saveId(b)===sibling)||$('rows')?.querySelector('a');next?.focus({preventScroll:true});}
    }
    function readURL(){
      const p=new URL(location.href).searchParams;state={};
      for(const f of filters)state[f]=p.get(f)||'';
      state.topic=topicAliases[norm(state.topic)]||state.topic;
      state.audience=!savedPage&&(p.get('audience')==='all'||!p.has('audience')&&eq(state.topic,'Business'))?'all':'';
      if(!p.has('period'))state.period=savedPage?'all':window.ReaderProvince?.getYear?.()||'2026';
      if(!p.has('region')){const preferred=window.ReaderProvince?.get?.();if(preferred&&regions.includes(preferred))state.region=preferred;}
      if(state.region&&!regions.includes(state.region))state.region='';
      state.federal=state.region&&!eq(state.region,'Federal')?'1':'';
      state.sort=p.get('sort')==='name'?'name':'featured';
      state.cadence=state.value&&p.get('cadence')==='one-time'?'one-time':state.value&&(p.get('cadence')==='annual'||state.value!=='varies')?'annual':'';mode=state.value?(state.cadence==='one-time'?'once':'value'):'type';limit=pageSize;
    }
    function writeURL(){
      const u=new URL(location.href);
      for(const f of [...filters,'sort','federal','cadence']){
        if(state[f]&&!(f==='federal')&&!(f==='sort'&&state[f]==='featured'))u.searchParams.set(f,state[f]);else u.searchParams.delete(f);
      }
      if(!savedPage&&eq(state.topic,'Business')&&!state.audience)u.searchParams.set('audience','personal');
      if(u.href!==location.href)history.replaceState(null,'',u);
    }
    function change(key,val){
      state[key]=val;limit=pageSize;
      if(!savedPage&&key==='topic'&&eq(val,'Business'))state.audience='all';
      if(key==='period'&&!savedPage){state.period=val||'all';window.ReaderProvince?.setYear?.(state.period);}
      if(key==='region'){
        if(val)window.ReaderProvince?.set?.(val);else window.ReaderProvince?.clear?.();
        state.federal=val&&!eq(val,'Federal')?'1':'';
      }
      if(key==='type'&&val){state.value='';state.cadence='';}if(key==='value'&&!val)state.cadence='';
      if(key==='value'&&val)state.type='';
      writeURL();render();
    }
    function filtered(ignore){
      const words=lookupWords(state.q);
      const eligible=data.filter(x=>{
        if(savedPage&&!saved.has(String(x.id)))return false;
        if(!savedPage&&state.audience!=='all'&&isBusiness(x))return false;
        if(state.region&&!eq(x.jurisdiction,state.region)&&!(state.federal==='1'&&eq(x.jurisdiction,'Federal')))return false;
        if(!periodMatch(x.year,state.period))return false;
        if(state.kind&&!list(x.browseClassification?.kindIds).includes(state.kind))return false;
        if(state.periodType&&x.browseClassification?.periodType!==state.periodType)return false;
        if(state.persona&&!list(x.persona).some(v=>eq(v,state.persona)))return false;
        if(state.situation&&!list(x.life_situations).includes(state.situation))return false;
        if(state.outcome&&x.outcome_label!==state.outcome)return false;
        if(state.topic&&!list(x.topic).some(v=>eq(v,state.topic)))return false;
        if(state.deadline&&!list(x.deadlines).some(v=>eq(v,state.deadline)))return false;
        if(state.type&&ignore!=='type'&&!eq(type(x),state.type)&&!eq(basis(x),state.type)&&!eq(outcomeNames[x.outcome_label],state.type))return false;
        if(state.value&&ignore!=='value'&&(!eq(range(x),state.value)||(state.cadence&&x.chart?.cadence!==state.cadence)))return false;
        return true;
      });
      if(!words.length)return eligible;
      const answer=answerFor(state.q);
      // Show the verified answer instead of accidental prefix hits (e.g. VE).
      // The saved list never includes outside links or programs that ended.
      if(answer?.links||answer?.ended)return [];
      const exact=eligible.filter(x=>x.slug===answer?.program||matchesWords(x,words));
      return exact.length?exact:eligible.filter(x=>matchesWords(x,words,true));
    }
    const topicLabels={"Savings & investing": "Épargne et placements", "Housing": "Logement", "Health & disability": "Santé et handicap", "Family & caregiving": "Famille et proche aidance", "Business": "Entreprises", "Retirement": "La retraite", "Education": "Études", "Work": "Travail", "Everyday taxes & giving": "Impôts courants et dons"};
    const regions=unique(data.map(x=>x.jurisdiction));
    function buildChips(id,key,values,label){
      const root=$(id);if(!root)return;
      root.replaceChildren(element('span','chip-label',label));
      values.forEach(v=>{
        const b=button('chip',key==='topic'?topicLabels[v]||v:v);b.dataset.filterKey=key;b.dataset.filterValue=v;b.setAttribute('aria-pressed','false');root.append(b);
      });
    }
    function syncControls(){
      const search=$('search');if(search&&search.value!==state.q)search.value=state.q;
      for(const k of ['situation','outcome','kind','periodType'])if($(k))$(k).value=state[k]||'';
      const sort=$('sort');if(sort)sort.value=state.sort;const period=$('period');if(period)period.value=state.period;
      const allBusiness=$('include-business');if(allBusiness)allBusiness.checked=state.audience==='all';
      const national=$('includeFederal');
      setVisible($('federaloption'),!!state.region&&!eq(state.region,'Federal'));
      if(national)national.checked=state.federal==='1';
      const region=$('region');
      if(region){
        const opt=[...region.options].find(o=>eq(o.value,state.region)||(state.region&&!o.value&&eq(o.textContent,state.region)));
        region.value=opt?opt.value:([...region.options].find(o=>!o.value||eq(o.value,'all'))?.value||'');
      }
      $all('[data-filter-key]').forEach(b=>b.setAttribute('aria-pressed',String(eq(state[b.dataset.filterKey],b.dataset.filterValue))));
      $all('#chartmodes [data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    }
    function filtersUI(){
      const area=$('activefilters');if(!area)return;
      const on=filters.filter(k=>state[k]&&!['period','region','q'].includes(k));
      const summary=$('filter-summary'),sortedDifferently=!!summary&&state.sort!=='featured';
      if(summary){
        const extra=on.filter(k=>!['q','region'].includes(k)).length+(sortedDifferently?1:0);
        summary.textContent=extra?' · '+extra+' filtre'+(extra===1?' actif':'s actifs'):'';
      }
      if(area.matches('button')){setVisible(area,on.length>0);area.onclick=clear;return;}
      area.replaceChildren();
      const names={kind:"Type de mesure",periodType:"Période visée",audience:"Public visé",q:"Recherche",region:"Lieu",situation:'Situation',outcome:"Ce que la mesure vous apporte",persona:"Personnes visées",topic:"Thème",deadline:"Date limite",type:"Ce que la mesure vous apporte",value:"Exemple",period:"Année"};
      on.forEach(k=>{
        let label=state[k];if(k==='topic')label=topicLabels[label]||label;if(k==='audience')label="Particuliers et entreprises";
        if(['situation','outcome','kind','periodType'].includes(k))label=$(k)?.selectedOptions?.[0]?.textContent||label;
        if(k==='region')label=$('region')?.selectedOptions?.[0]?.textContent||label;
        if(k==='region'&&state.federal==='1')label+=" + mesures fédérales";
        if(k==='value')label=(valueBuckets.find(v=>v.key===label)?.label||label)+(state.cadence?' · '+(state.cadence==='one-time'?'une seule fois':'par année'):'');
        if(k==='deadline')label=deadlines.find(d=>d.id===label)?.label||label;
        const b=button('chip',names[k]+' · '+label+' ×');b.setAttribute('aria-label',"Retirer le filtre "+names[k].toLowerCase()+' · '+label);b.addEventListener('click',()=>{change(k,'');$('search')?.focus({preventScroll:true});});area.append(b);
      });
      if(sortedDifferently){
        const select=$('sort'),label=select?.selectedOptions?.[0]?.textContent||state.sort;
        const b=button('chip',"Tri · "+label+' ×');b.setAttribute('aria-label',"Rétablir le tri par ordre de recommandation");
        b.addEventListener('click',()=>{change('sort','featured');$('search')?.focus({preventScroll:true});});area.append(b);
      }
      if(on.length||sortedDifferently||state.q){const b=button('linkbtn',"Effacer les filtres");b.addEventListener('click',clear);area.append(b);}
      setVisible(area,on.length>0||sortedDifferently||!!state.q);
    }
    function clear(){const {region,period}=state;for(const k of filters)state[k]='';state.region=region;state.period=period;state.sort='featured';state.cadence='';state.federal=state.region&&state.region!=='Federal'?'1':'';limit=pageSize;writeURL();render();$('search')?.focus({preventScroll:true});}
    function plot(){
      const p=$('plot');if(!p)return;
      const dollars=mode!=='type',cad=mode==='once'?'one-time':'annual';const pool=filtered(dollars?'value':'type').filter(x=>!dollars||(x.chart?.cadence===cad&&chartApplicable(x))),bs=dollars?valueBuckets.slice(0,4):unique(data.map(x=>outcomeNames[x.outcome_label]||basis(x))).map(k=>({key:k,label:k}));
      const counts=new Map(bs.map(b=>[b.key,0]));
      pool.forEach(x=>{const v=dollars?range(x):(outcomeNames[x.outcome_label]||basis(x));counts.set(v,(counts.get(v)||0)+1);});
      const active=document.activeElement?.closest('#plot .bucket')?.dataset.key;
      const frag=document.createDocumentFragment();bs.forEach(({key,label})=>{
        const n=counts.get(key)||0,b=button('bucket');b.dataset.key=key;
        b.setAttribute('aria-pressed',String(eq(state[dollars?'value':'type'],key)));b.setAttribute('aria-label',label+', '+n+(n===1?' fiche.':' fiches.')+" Activer ou désactiver ce filtre.");
        const stack=element('span','stacks');stack.setAttribute('aria-hidden','true');
        for(let i=0;i<n;i++)stack.append(element('i',dollars?'sq val':'sq'));
        const axis=element('span','axis',label);axis.append(element('em','',String(n)));b.append(stack,axis);frag.append(b);
      });p.replaceChildren(frag);
      if(active)$all('#plot .bucket').find(b=>b.dataset.key===active)?.focus({preventScroll:true});
      const legend=$('plotnote');if(legend)legend.textContent=mode==='type'?"Chaque carré représente une mesure fiscale. Choisissez un groupe pour en voir les fiches.":pool.length+(pool.length===1?' exemple chiffré':' exemples chiffrés')+(cad==='one-time'?' pour une somme versée une seule fois':' pour une année')+". Choisissez une tranche pour voir qui pourrait économiser ce montant et dans quelles circonstances.";
    }
    function readerBadge(css,meaning,mark){
      const item=element('span',css+' has-reader-mark'),path=window.DIRECTORY_BADGE_PATHS?.[mark];
      if(path){
        const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),shape=document.createElementNS(ns,'path');
        for(const [k,v] of Object.entries({class:'reader-mark','data-mark':mark,viewBox:'0 0 24 24',width:'16',height:'16',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false'}))svg.setAttribute(k,v);
        shape.setAttribute('d',path);svg.append(shape);item.append(svg);
      }
      item.append(element('span','reader-mark-label',meaning));return item;
    }

    // The caller supplies an authored public path and catalogue title, never form or result text.
    function itemShare(path,title){
      const fr=document.documentElement.lang.startsWith('fr'),caption=fr?'Partager':"Partager";
      const link=a(caption,path,'qs-item');
      link.setAttribute('data-share-item','');link.dataset.sharePath='/'+path.replace(/^\//,'');link.dataset.shareTitle=title;
      link.setAttribute('aria-label',fr?'Partager « '+title+' »':"Partager "+title);
      return link;
    }
    function drawRow(x){
      const row=element('article','row value-first ledger-row'),grid=element('div','ledger-grid'),body=element('div','row-main ledger-copy'),title=element('h3');
      const profile=x.readerProfile||{},amount=x.readerAmount,models=window.DIRECTORY_LEDGER?.[x.slug];
      const hasAmount=amount&&(!/^20\d{2}$/.test(state.period)||list(amount.years).includes(Number(state.period)));
      const prior=state.period==='2025'&&(!hasAmount||!list(amount?.years).includes(2025));
      const worth=prior?"Consultez la fiche de 2025. L’estimation pour 2026 peut être différente.":state.period==='2025'&&hasAmount?amount.label:x.worth_by_province?.[state.region]||(state.region==='Quebec'&&x.worth_quebec)||x.worth_display||amount?.label||"Le montant dépend de votre situation.";
      const v=(state.period==='2025'?models?.prior:models?.geo?.[state.region]||models?.current)||{mode:'variable',figure:'',qualifier:"Montant que vous pourriez obtenir",unit:"Selon les dépenses ou montants admissibles",detail:worth,period:state.period==='2025'?'2025':'2026',tone:'neutral'};
      row.dataset.ledgerTone=v.tone;if(isBusiness(x))row.dataset.businessProgram='true';
      title.append(a(x.title,href(x)));body.append(element('span','ledger-region',eq(x.jurisdiction,'Federal')?'Partout au Canada':x.region_fr||x.jurisdiction),title);
      body.append(element('p','reader-hook',x.hook||profile.hook||x.summary));
      const tags=element('div','ledger-tags');
      tags.append(readerBadge('ledger-outcome',basis(x),models?.marks?.outcome),readerBadge('ledger-action',x.action_display||profile.action||x.kind,models?.marks?.action));body.append(tags);
      const value=element('div','ledger-value'),meta=element('div','ledger-meta');value.dataset.mode=v.mode;
      meta.append(element('span','ledger-qualifier',v.qualifier),element('span','ledger-period',v.period));value.append(meta);
      if(v.figure)value.append(element('strong','ledger-figure',v.figure),element('span','ledger-unit',v.unit));
      else value.append(element('strong','ledger-variable',v.unit));
      value.append(element('p','ledger-detail',v.detail));grid.append(body,value);row.append(grid);
      const foot=element('div','ledger-foot');
      const proof=element('details','row-proof');proof.append(element('summary','',"Sources et dates"));
      const facts=element('div','entry-proof'), links=element('p','proofrefs');
      links.append(a("Instructions officielles",x.source),element('span','',' · '),x.lawSource?a(x.legalBasis||'Texte de loi',x.lawSource):element('span','',"Référence législative à confirmer"));
      if(x.legislativeStatus)links.append(element('span','',' · '),a(x.legislativeStatus==='enacted'?"Disposition en vigueur":"Adoption non confirmée",x.legislativeStatusSource||x.source));
      if(x.legislationNote)links.append(element('span','',' · '),a(x.legislationNote.label,x.legislationNote.url));
      const when=element('p');when.append(element('b','',"Dates"),element('span','',x.deadlineNote||''));
      const linked=list(x.deadlines).map(k=>deadlines.find(d=>d.id===k)).filter(Boolean);
      linked.forEach((d,i)=>when.append(element('span','',i>0?' · ':' '),a(d.heading+' · '+d.date,'/fr/echeances/'+d.id+'/')));
      if(!x.deadlineNote&&!linked.length)when.append(element('span','',"Aucune date n’est indiquée. Consultez les règles officielles pour connaître votre date limite."));
      const checked=x.recordCheckedOn?"Sources vérifiées "+x.recordCheckedOn:x.lawCheckedOn?"Texte de loi vérifié "+x.lawCheckedOn:"Édition publiée "+(window.DIRECTORY_EDITION||'2026-12-06');
      facts.append(links,element('p','',"S’applique à "+(x.browseClassification?.periodLabel||x.year)),when,element('p','',checked));
      if(/^2025 (?:return|tax year)$/i.test(x.year))facts.append(element('p','historic',"Cette fiche couvre 2025. Le montant de 2026 n’a pas encore été confirmé."));
      if(x.lawCaveat)facts.append(element('p','',x.lawCaveat));
      if(hasAmount){const ex=element('p','reader-value-basis',amount.example);if(amount.source)ex.append(element('span','',' '),a(amount.sourceLabel||"Source de l’exemple",amount.source));facts.append(ex);}
      const original=element('p','ledger-original');original.append(element('b','',"Montant que vous pourriez obtenir "),element('span','',worth));
      proof.append(original,facts);foot.append(proof);
      const checklist=button('btn checklist-inline',"Ajouter à ma liste");checklist.dataset.checklistToggle=x.id;
      const inList=Boolean(window.TaxChecklist?.ids?.().includes(String(x.id)));checklist.setAttribute('aria-pressed',String(inList));
      if(inList)checklist.textContent="Dans ma liste";const tools=element('div','ledger-tools');tools.append(checklist);
      const save=button('bookmark');save.dataset.id=String(x.id);save.append(icon());
      tools.append(save);if(!savedPage)tools.append(itemShare(href(x),x.title));foot.append(tools);row.append(foot);return row;
    }
    function render(){
      if(!directory)return;
      syncControls();filtersUI();plot();
      const starter=$('situation-start');
      if(starter){
        const links=[...starter.querySelectorAll('[data-start-situation]')];
        for(const item of links)item.hidden=item.dataset.startSituation!==state.situation;
        starter.hidden=!links.some(item=>!item.hidden);
      }
      sorted=filtered();
      if(state.q&&state.sort==='featured'){
        const q=norm(state.q),words=lookupWords(q),priority=answerFor(state.q)?.program;
        const rank=x=>{const t=norm(x.title),syn=[...list(x.search_synonyms),...list(x.browseClassification?.searchNames)].map(norm),dict=keywords.get(String(x.id));return (t===q?1000:0)+(syn.includes(q)?250:0)+(t.includes(q)?100:0)+words.filter(w=>dict?.has(w)).length*8;};
        sorted.sort((a,b)=>Number(b.slug===priority)-Number(a.slug===priority)||rank(b)-rank(a));
      }
      if(state.sort==='name')sorted.sort((a,b)=>sortAlpha(a.title,b.title));
      const frag=document.createDocumentFragment(),ended=archiveHit(state.q),answer=answerFor(state.q);
      // Keep an explicit search answer separate from the visitor's filtered list.
      // The link stays usable without changing their province, year or audience.
      const outside=answer?.program&&!sorted.some(x=>x.slug===answer.program)
        ?data.find(x=>x.slug===answer.program):null;
      const outsideLabel="1 résultat hors de vos filtres";
      if(answer?.links){
        const note=element('aside','browse-ended-hit');
        note.append(element('p','',answer.note));
        for(const [label,url,source] of answer.links){
          const link=a(label+' · '+source,url);
          link.rel='noreferrer';
          const line=element('p');line.append(link);note.append(line);
        }
        frag.append(note);
      }else if(answer?.program){
        const note=element('aside','browse-ended-hit');
        note.append(element('p','',answer.note));
        if(outside){
          if(sorted.length)note.append(element('p','',outsideLabel));
          note.append(a(answer.action||outside.title,href(outside)));
        }
        frag.append(note);
      }
      if(ended){
        const note=element('aside','browse-ended-hit');note.setAttribute('aria-label',"Programme terminé");
        note.append(element('span','browse-ended-status',"Programme terminé"),a("Remise canadienne sur le carbone pour les particuliers",'/fr/mesures-terminees/remise-canadienne-sur-le-carbone/'),element('p','',"Le dernier versement prévu a eu lieu en avril 2025. Vérifiez un versement antérieur ou consultez votre avis de l’ARC."));
        const resultLink=note.querySelector('a');note.append(itemShare('/fr/mesures-terminees/remise-canadienne-sur-le-carbone/',resultLink.textContent));
        frag.append(note);
      }
      if(sorted.length) sorted.slice(0,limit).forEach(x=>frag.append(drawRow(x)));
      else if(!ended&&!answer?.links&&!outside){
        const box=element('div','empty'),noneSaved=savedPage&&!saved.size,words=lookupWords(state.q);
        const elsewhere=!!words.length&&data.some(x=>matchesWords(x,words)||matchesWords(x,words,true));
        const header=element('h3','',noneSaved?"Vous n’avez pas encore de favoris":elsewhere?"Aucun résultat avec ces filtres":state.q?"Le programme manque au répertoire?":"Aucun résultat avec ces filtres");
        const desc=element('p','',noneSaved?"Utilisez le signet à côté d’une fiche pour la conserver sur cet appareil.":elsewhere?"Le programme figure peut-être sous une autre année, une autre province ou un autre public.":state.q?"Essayez un nom de programme plus court ou une dépense, comme le loyer ou les frais de garde.":"Retirez un filtre pour voir plus de programmes.");
        box.append(header,desc);
        if(noneSaved)box.append(a("Parcourir le répertoire",'/fr/repertoire/','btn'));
        else{
          if(elsewhere&&state.q){
            const u='/fr/repertoire/?'+new URLSearchParams({q:state.q,audience:'all',period:'all',region:'all'})+'#directory';
            box.append(a("Chercher dans toutes les années et tous les programmes",u,'btn'));
          }
          if(!savedPage&&state.q&&state.audience!=='all'){
            const b=button('btn',"Inclure les programmes pour les entreprises");b.addEventListener('click',()=>change('audience','all'));box.append(b);
          }
          const b=button('linkbtn',"Effacer les filtres");b.addEventListener('click',clear);box.append(b);
          const code=regionCodes[state.region],place=$('region')?.selectedOptions?.[0]?.textContent||state.region;
          const links=element('p','browse-empty-links');links.append(a(code?'Programmes de la région · '+place:"Consulter les mesures de votre province ou territoire",code?'/fr/provinces/'+code+'/':'/fr/provinces/'),document.createTextNode(' · '),a("Prendre en note un programme manquant",'/fr/corrections/#suggest-program'));box.append(links);
          if(/propos|budget|enact|bill/i.test(state.q))box.append(a("Voir les changements proposés et adoptés",'/fr/lois/','btn'));
        }
        frag.append(box);
      }
      directory.replaceChildren(frag);window.ReaderTerms?.enhance?.(directory);
      const count=$('resultcount');
      if(count){
        const label=sorted.length===1?'result':'results';
        count.textContent=sorted.length+(sorted.length===1?' résultat':' résultats')+(sorted.length>limit?' · '+limit+' affichés':'')+(ended?' · 1 programme terminé':'');
        if(!sorted.length&&ended)count.textContent=count.textContent.split('·').pop().trim();
        if(answer?.links)count.textContent=answer.links[0][2];
        if(!sorted.length&&outside)count.textContent=outsideLabel;
      }
      const more=$('loadmore');setVisible(more,limit<sorted.length);
      if(more&&limit<sorted.length)more.textContent='Afficher '+Math.min(pageSize,sorted.length-limit)+' fiches de plus';
      const cp=$('copylist');if(cp)cp.disabled=!sorted.length;
      refreshSaved();
    }
    document.addEventListener('click',e=>{
      const node=e.target instanceof Element?e.target.closest('button,a'):null;if(!node)return;
      if(node.matches('.bookmark[data-id],[data-save]')){e.preventDefault();toggleSave(node);return;}
      if(node.id==='copyprompt'){e.preventDefault();const p=$('agentprompt');if(p)copy(p.value??p.textContent,"Consigne copiée.",node);return;}
      if(!directory)return;
      if(node.matches('[data-filter-key]')){const k=node.dataset.filterKey,v=node.dataset.filterValue;change(k,eq(state[k],v)?'':v);}
      if(node.matches('#chartmodes [data-mode]')){mode=['value','once'].includes(node.dataset.mode)?node.dataset.mode:'type';state.value='';state.type='';state.cadence='';limit=pageSize;writeURL();render();}
      if(node.matches('#plot .bucket')){const v=node.dataset.key,k=mode==='type'?'type':'value';if(k==='value')state.cadence=mode==='once'?'one-time':'annual';change(k,eq(state[k],v)?'':v);}
      if(node.id==='loadmore'){const previous=limit;limit+=pageSize;render();directory.querySelectorAll('h3 a')[previous]?.focus({preventScroll:true});}
      if(node.id==='copylist'&&sorted.length){
        const md=sorted.map(x=>'- '+x.title+' ('+x.jurisdiction+') — '+new URL('fr/fiches/'+encodeURIComponent(x.slug)+'.md',window.DIRECTORY_ROOT||location.origin+'/').href).join('\n');
        copy(md,sorted.length+' '+(sorted.length===1?'fiche copiée':'fiches copiées')+" avec des liens au format Markdown.",node);
      }
    });
    window.addEventListener('storage',e=>{if(e.key===storageKey||e.key===null){saved=savedRead();if(savedPage)render();else refreshSaved();}});
    if(directory&&!data.length&&!savedPage)return;
    if(directory){
      readURL();
      // Leave the checkbox next to the server-rendered rows until JS is running.
      const slot=$('business-slot'), audience=$('include-business');
      if(slot&&audience&&slot.append&&audience.labels?.length){
        const label=audience.labels[0];slot.append(audience,label);
      }
      const outcomes=$('outcome');
      if(outcomes){const displays=new Map(data.filter(x=>x.outcome_label).map(x=>[x.outcome_label,outcomeNames[x.outcome_label]||basis(x)]));[...displays].sort((a,b)=>sortAlpha(a[1],b[1])).forEach(([val,label])=>outcomes.add(new Option(label,val)));}
      for(const key of ['situation','outcome','kind','periodType'])$(key)?.addEventListener('change',e=>change(key,e.target.value));
      document.addEventListener('readerprovincechange',e=>{
        const p=e.detail?.province||'';
        if(p===state.region||(!p&&state.region==='Federal'))return;
        state.region=p;state.federal=p?'1':'';limit=pageSize;writeURL();render();
      });
      const reg=$('region');
      if(reg&&reg.options.length<=1){
        const all=new Option("Toutes les régions",'');
        reg.replaceChildren(all,...['Federal',...regions.filter(r=>r!=='Federal')].filter(v=>regions.includes(v)).map(v=>new Option(v,v)));
      }
      buildChips('people','persona',unique(data.flatMap(x=>list(x.persona))),"Personnes visées");
      buildChips('topics','topic',unique(data.flatMap(x=>list(x.topic))),"Thèmes");
      $('include-business')?.addEventListener('change',e=>change('audience',e.target.checked?'all':''));
      $('search')?.addEventListener('input',e=>change('q',e.target.value));
      $('includeFederal')?.addEventListener('change',e=>change('federal',e.target.checked&&state.region&&!eq(state.region,'Federal')?'1':''));
      reg?.addEventListener('change',e=>change('region',eq(e.target.value,'all')?'':e.target.value));
      $('period')?.addEventListener('change',e=>change('period',e.target.value));
      $('sort')?.addEventListener('change',e=>change('sort',e.target.value));
      window.addEventListener('popstate',()=>{readURL();render();});
      render();
    }else refreshSaved();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
;(()=>{function init(){const boxes=[...document.querySelectorAll('.deadline-checks input[type="checkbox"]')];if(!boxes.length)return;
const key='ectb:deadline-checks:'+location.pathname;let saved=[];try{saved=JSON.parse(sessionStorage.getItem(key)||'[]');}catch{}
boxes.forEach(b=>{b.checked=Array.isArray(saved)&&saved.includes(b.labels?.[0]?.textContent.trim());b.addEventListener('change',()=>{try{sessionStorage.setItem(key,JSON.stringify(boxes.filter(x=>x.checked).map(x=>x.labels?.[0]?.textContent.trim())));}catch{}});});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();})();
