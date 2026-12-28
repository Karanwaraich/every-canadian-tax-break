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
        const dest=new URL('directory/',window.DIRECTORY_ROOT||location.origin+'/');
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
      {key:'under-500',label:'Under $500'},
      {key:'500-999',label:'$500–999'},
      {key:'1000-2499',label:'$1,000–2,499'},
      {key:'2500-plus',label:'$2,500+'},
      {key:'varies',label:'No dollar example'}
    ];
    const byId = new Map(data.map(x => [String(x.id), x]));
    const text = v => v == null ? '' : String(v);
    const list = v => Array.isArray(v) ? v : v ? [v] : [];
    const norm = v => text(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
    const eq = (a,b) => norm(a) === norm(b);
    const money = n => new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD',minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2}).format(n);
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
    const type = x => text(x.mechanism || x.kind || 'Other');
    const sortAlpha = (a,b) => text(a).localeCompare(text(b),'en-CA',{sensitivity:'base',numeric:true});
    const outcomeNames={lowers_taxable_income:'Lowers the income you’re taxed on',lowers_tax_bill:'Lowers your tax bill (down to $0)',pays_you:'Pays you even if you owe no tax',payments_to_you:'Payments to you',grows_tax_free:'Grows tax-free',tax_later:'Pay tax later',not_taxed:'Qualifying amounts are tax-free',money_back:'Money back on a purchase',free_money:'Money added to your savings'};
    const basis = x=>x.outcome_display||x.readerProfile?.outcome||type(x);
    const vocab=new Map(),keywords=new Map();
    const topicAliases={'family':'Family & caregiving','family and children':'Family & caregiving','work and education':'Work','giving':'Everyday taxes & giving','income support':'Everyday taxes & giving','health and disability':'Health & disability'};
    const lookupWords=q=>{
      const raw=norm(q).split(' ').filter(Boolean),stop=new Set(['a','an','the','for','and','my','me','in','of','is','can','i','do','get','how','much','you','your']);
      const content=raw.filter(w=>!stop.has(w));return (content.length?content:raw).map(w=>({'kids':'child','children':'child','benefits':'benefit','credits':'credit','rebates':'rebate'}[w]||w));
    };
    const archiveInfo=!savedPage&&document.querySelector('.browse-history');
    const answerFor=q=>!savedPage&&window.taxSearchAnswer?.(q,document.documentElement?.lang?.startsWith('fr'));
    function archiveHit(q){
      if(!q||!archiveInfo)return false;
      if(answerFor(q)?.ended)return true;
      const aliases=(archiveInfo.dataset.archiveAliases||'').split('|').map(norm),phrase=norm(q),w=lookupWords(q);
      return aliases.includes(phrase)||w.includes('carbon')&&w.some(x=>['tax','rebate','credit','supplement','payment','fuel'].includes(x))||!!(w.length===1&&w[0]==='carbon')||w.includes('climate')&&w.includes('incentive');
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
      const id=String(x.id),words=norm([x.title,x.hook||x.readerProfile?.hook,x.jurisdiction,...list(x.search_synonyms),...list(x.browseClassification?.searchNames),...list(x.tags)].join(' '));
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
    const href = x => '/breaks/'+encodeURIComponent(x.slug)+'/';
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
      addStatus(ok?success:'Copy was unavailable. Select the text or use your browser’s copy command.',control);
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
        const id=saveId(el),yes=saved.has(id),title=byId.get(id)?.title||document.querySelector('h1')?.textContent||'this entry';
        el.setAttribute('aria-pressed',String(yes));el.setAttribute('aria-label',(yes?'Remove from saved: ':'Save: ')+title);
        el.title=yes?'Remove from saved':'Save entry';
        if(el.hasAttribute('data-save')){
          const label=el.querySelector('[data-save-label],span:not(.sr)');
          if(label)label.textContent=yes?'Saved':'Save entry';
          else if(el.textContent.trim())el.textContent=yes?'Saved':'Save entry';
        }
      });
    }
    function toggleSave(el){
      const id=saveId(el);if(!id)return;
      const name=byId.get(id)?.title||'Entry';
      const removing=saved.has(id);
      if(removing)saved.delete(id);else saved.add(id);
      let persisted=true;
      try{localStorage.setItem(storageKey,JSON.stringify([...saved]));}catch{persisted=false;}
      let sibling;
      if(savedPage&&removing){const row=el.closest('.row');sibling=row?.nextElementSibling?.querySelector('.bookmark')?.dataset.id||row?.previousElementSibling?.querySelector('.bookmark')?.dataset.id;}
      if(savedPage&&directory) render();
      else refreshSaved();
      addStatus(persisted?(name+(removing?' removed from saved.':' saved on this device.')):'Browser storage is unavailable. Your list will last for this page only.',el);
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
    const regions=unique(data.map(x=>x.jurisdiction));
    function buildChips(id,key,values,label){
      const root=$(id);if(!root)return;
      root.replaceChildren(element('span','chip-label',label));
      values.forEach(v=>{
        const b=button('chip',v);b.dataset.filterKey=key;b.dataset.filterValue=v;b.setAttribute('aria-pressed','false');root.append(b);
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
        summary.textContent=extra?' · '+extra+' active':'';
      }
      if(area.matches('button')){setVisible(area,on.length>0);area.onclick=clear;return;}
      area.replaceChildren();
      const names={kind:'Type of tax break',periodType:'Dates cover',audience:'Audience',q:'Search',region:'Where',situation:'Situation',outcome:'What it does',persona:'Who it’s for',topic:'Topic',deadline:'Deadline',type:'What it does',value:'Example',period:'Year'};
      on.forEach(k=>{
        let label=state[k];if(k==='audience')label='Personal and business';
        if(['situation','outcome','kind','periodType'].includes(k))label=$(k)?.selectedOptions?.[0]?.textContent||label;
        if(k==='region'&&state.federal==='1')label+=' + Canada-wide';
        if(k==='value')label=(valueBuckets.find(v=>v.key===label)?.label||label)+(state.cadence?' · '+state.cadence:'');
        if(k==='deadline')label=deadlines.find(d=>d.id===label)?.label||label;
        const b=button('chip',names[k]+' · '+label+' ×');b.setAttribute('aria-label','Remove '+names[k].toLowerCase()+' filter '+label);b.addEventListener('click',()=>{change(k,'');$('search')?.focus({preventScroll:true});});area.append(b);
      });
      if(sortedDifferently){
        const select=$('sort'),label=select?.selectedOptions?.[0]?.textContent||state.sort;
        const b=button('chip','Sort · '+label+' ×');b.setAttribute('aria-label','Reset sort order to featured first');
        b.addEventListener('click',()=>{change('sort','featured');$('search')?.focus({preventScroll:true});});area.append(b);
      }
      if(on.length||sortedDifferently||state.q){const b=button('linkbtn','Clear filters');b.addEventListener('click',clear);area.append(b);}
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
        b.setAttribute('aria-pressed',String(eq(state[dollars?'value':'type'],key)));b.setAttribute('aria-label',label+', '+n+(n===1?' entry.':' entries.')+' Toggle filter.');
        const stack=element('span','stacks');stack.setAttribute('aria-hidden','true');
        for(let i=0;i<n;i++)stack.append(element('i',dollars?'sq val':'sq'));
        const axis=element('span','axis',label);axis.append(element('em','',String(n)));b.append(stack,axis);frag.append(b);
      });p.replaceChildren(frag);
      if(active)$all('#plot .bucket').find(b=>b.dataset.key===active)?.focus({preventScroll:true});
      const legend=$('plotnote');if(legend)legend.textContent=mode==='type'?'Each square is one tax break. Choose a group to see the breaks in it.':pool.length+' '+cad+' dollar examples. Choose a range to see who could save that much and why.';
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
      const fr=document.documentElement.lang.startsWith('fr'),caption=fr?'Partager':'Share';
      const link=a(caption,path,'qs-item');
      link.setAttribute('data-share-item','');link.dataset.sharePath='/'+path.replace(/^\//,'');link.dataset.shareTitle=title;
      link.setAttribute('aria-label',fr?'Partager « '+title+' »':'Share '+title);
      return link;
    }
    function drawRow(x){
      const row=element('article','row value-first ledger-row'),grid=element('div','ledger-grid'),body=element('div','row-main ledger-copy'),title=element('h3');
      const profile=x.readerProfile||{},amount=x.readerAmount,models=window.DIRECTORY_LEDGER?.[x.slug];
      const hasAmount=amount&&(!/^20\d{2}$/.test(state.period)||list(amount.years).includes(Number(state.period)));
      const prior=state.period==='2025'&&(!hasAmount||!list(amount?.years).includes(2025));
      const worth=prior?'Check the entry for 2025. Its 2026 estimate may differ.':state.period==='2025'&&hasAmount?amount.label:x.worth_by_province?.[state.region]||(state.region==='Quebec'&&x.worth_quebec)||x.worth_display||amount?.label||'The amount depends on your situation.';
      const v=(state.period==='2025'?models?.prior:models?.geo?.[state.region]||models?.current)||{mode:'variable',figure:'',qualifier:'Worth to you',unit:'Depends on your claim',detail:worth,period:state.period==='2025'?'2025':'2026',tone:'neutral'};
      row.dataset.ledgerTone=v.tone;if(isBusiness(x))row.dataset.businessProgram='true';
      title.append(a(x.title,href(x)));body.append(element('span','ledger-region',eq(x.jurisdiction,'Federal')?'Canada-wide':x.jurisdiction),title);
      body.append(element('p','reader-hook',x.hook||profile.hook||x.summary));
      const tags=element('div','ledger-tags');
      tags.append(readerBadge('ledger-outcome',basis(x),models?.marks?.outcome),readerBadge('ledger-action',x.action_display||profile.action||x.kind,models?.marks?.action));body.append(tags);
      const value=element('div','ledger-value'),meta=element('div','ledger-meta');value.dataset.mode=v.mode;
      meta.append(element('span','ledger-qualifier',v.qualifier),element('span','ledger-period',v.period));value.append(meta);
      if(v.figure)value.append(element('strong','ledger-figure',v.figure),element('span','ledger-unit',v.unit));
      else value.append(element('strong','ledger-variable',v.unit));
      value.append(element('p','ledger-detail',v.detail));grid.append(body,value);row.append(grid);
      const foot=element('div','ledger-foot');
      const proof=element('details','row-proof');proof.append(element('summary','','Sources and dates'));
      const facts=element('div','entry-proof'), links=element('p','proofrefs');
      links.append(a('Official guidance',x.source),element('span','',' · '),x.lawSource?a(x.legalBasis||'Legislation',x.lawSource):element('span','','Statute citation pending'));
      if(x.legislativeStatus)links.append(element('span','',' · '),a(x.legislativeStatus==='enacted'?'Enacted provision':'Enactment unverified',x.legislativeStatusSource||x.source));
      if(x.legislationNote)links.append(element('span','',' · '),a(x.legislationNote.label,x.legislationNote.url));
      const when=element('p');when.append(element('b','','Timing'),element('span','',x.deadlineNote||''));
      const linked=list(x.deadlines).map(k=>deadlines.find(d=>d.id===k)).filter(Boolean);
      linked.forEach((d,i)=>when.append(element('span','',i>0?' · ':' '),a(d.heading+' · '+d.date,'/deadlines/'+d.id+'/')));
      if(!x.deadlineNote&&!linked.length)when.append(element('span','','We have no date listed. Check the official rules for your deadline.'));
      const checked=x.recordCheckedOn?'Sources checked '+x.recordCheckedOn:x.lawCheckedOn?'Legal source checked '+x.lawCheckedOn:'Edition published '+(window.DIRECTORY_EDITION||'2026-12-06');
      facts.append(links,element('p','','Applies to '+(x.browseClassification?.periodLabel||x.year)),when,element('p','',checked));
      if(/^2025 (?:return|tax year)$/i.test(x.year))facts.append(element('p','historic','This entry covers 2025. We have no confirmed amount for 2026.'));
      if(x.lawCaveat)facts.append(element('p','',x.lawCaveat));
      if(hasAmount){const ex=element('p','reader-value-basis',amount.example);if(amount.source)ex.append(element('span','',' '),a(amount.sourceLabel||'Source for this example',amount.source));facts.append(ex);}
      const original=element('p','ledger-original');original.append(element('b','','Worth to you '),element('span','',worth));
      proof.append(original,facts);foot.append(proof);
      const checklist=button('btn checklist-inline','Add to checklist');checklist.dataset.checklistToggle=x.id;
      const inList=Boolean(window.TaxChecklist?.ids?.().includes(String(x.id)));checklist.setAttribute('aria-pressed',String(inList));
      if(inList)checklist.textContent='On checklist';const tools=element('div','ledger-tools');tools.append(checklist);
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
      const outsideLabel='1 result outside your filters';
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
        const note=element('aside','browse-ended-hit');note.setAttribute('aria-label','Ended program');
        note.append(element('span','browse-ended-status','Ended program'),a('Canada Carbon Rebate for individuals','/ended/canada-carbon-rebate/'),element('p','','The final scheduled payment was in April 2025. Check an earlier payment or find the CRA notice.'));
        const resultLink=note.querySelector('a');note.append(itemShare('/ended/canada-carbon-rebate/',resultLink.textContent));
        frag.append(note);
      }
      if(sorted.length) sorted.slice(0,limit).forEach(x=>frag.append(drawRow(x)));
      else if(!ended&&!answer?.links&&!outside){
        const box=element('div','empty'),noneSaved=savedPage&&!saved.size,words=lookupWords(state.q);
        const elsewhere=!!words.length&&data.some(x=>matchesWords(x,words)||matchesWords(x,words,true));
        const header=element('h3','',noneSaved?'No saved entries yet':elsewhere?'No matches with these filters':state.q?'Not in our list yet?':'No matches with these filters');
        const desc=element('p','',noneSaved?'Use the bookmark beside an entry to keep it on this device.':elsewhere?'A program may be listed for another year, province or audience.':state.q?'Try a shorter program name or search for what you paid for, such as rent or child care.':'Remove a filter to see more programs.');
        box.append(header,desc);
        if(noneSaved)box.append(a('Browse the directory','/directory/','btn'));
        else{
          if(elsewhere&&state.q){
            const u='/directory/?'+new URLSearchParams({q:state.q,audience:'all',period:'all',region:'all'})+'#directory';
            box.append(a('Search all programs and years',u,'btn'));
          }
          if(!savedPage&&state.q&&state.audience!=='all'){
            const b=button('btn','Search business programs too');b.addEventListener('click',()=>change('audience','all'));box.append(b);
          }
          const b=button('linkbtn','Clear filters');b.addEventListener('click',clear);box.append(b);
          const code=regionCodes[state.region],place=state.region==='Quebec'?'Québec':state.region;
          const links=element('p','browse-empty-links');links.append(a(code?'Browse '+place+' programs':'Browse your province or territory',code?'/jurisdictions/'+code+'/':'/jurisdictions/'),document.createTextNode(' · '),a('Make a note about a missing program','/corrections/#suggest-program'));box.append(links);
          if(/propos|budget|enact|bill/i.test(state.q))box.append(a('See proposed and enacted changes','/legislation/','btn'));
        }
        frag.append(box);
      }
      directory.replaceChildren(frag);window.ReaderTerms?.enhance?.(directory);
      const count=$('resultcount');
      if(count){
        const label=sorted.length===1?'result':'results';
        count.textContent=sorted.length+' '+label+(sorted.length>limit?' · Showing '+limit:'')+(ended?' · 1 ended program':'');
        if(!sorted.length&&ended)count.textContent=count.textContent.split('·').pop().trim();
        if(answer?.links)count.textContent=answer.links[0][2];
        if(!sorted.length&&outside)count.textContent=outsideLabel;
      }
      const more=$('loadmore');setVisible(more,limit<sorted.length);
      if(more&&limit<sorted.length)more.textContent='Show '+Math.min(pageSize,sorted.length-limit)+' more';
      const cp=$('copylist');if(cp)cp.disabled=!sorted.length;
      refreshSaved();
    }
    document.addEventListener('click',e=>{
      const node=e.target instanceof Element?e.target.closest('button,a'):null;if(!node)return;
      if(node.matches('.bookmark[data-id],[data-save]')){e.preventDefault();toggleSave(node);return;}
      if(node.id==='copyprompt'){e.preventDefault();const p=$('agentprompt');if(p)copy(p.value??p.textContent,'Prompt copied.',node);return;}
      if(!directory)return;
      if(node.matches('[data-filter-key]')){const k=node.dataset.filterKey,v=node.dataset.filterValue;change(k,eq(state[k],v)?'':v);}
      if(node.matches('#chartmodes [data-mode]')){mode=['value','once'].includes(node.dataset.mode)?node.dataset.mode:'type';state.value='';state.type='';state.cadence='';limit=pageSize;writeURL();render();}
      if(node.matches('#plot .bucket')){const v=node.dataset.key,k=mode==='type'?'type':'value';if(k==='value')state.cadence=mode==='once'?'one-time':'annual';change(k,eq(state[k],v)?'':v);}
      if(node.id==='loadmore'){const previous=limit;limit+=pageSize;render();directory.querySelectorAll('h3 a')[previous]?.focus({preventScroll:true});}
      if(node.id==='copylist'&&sorted.length){
        const md=sorted.map(x=>'- '+x.title+' ('+x.jurisdiction+') — '+new URL('breaks/'+encodeURIComponent(x.slug)+'.md',window.DIRECTORY_ROOT||location.origin+'/').href).join('\n');
        copy(md,sorted.length+' '+(sorted.length===1?'entry':'entries')+' copied with Markdown links.',node);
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
        const all=new Option('All regions','');
        reg.replaceChildren(all,...['Federal',...regions.filter(r=>r!=='Federal')].filter(v=>regions.includes(v)).map(v=>new Option(v,v)));
      }
      buildChips('people','persona',unique(data.flatMap(x=>list(x.persona))),'Who it’s for');
      buildChips('topics','topic',unique(data.flatMap(x=>list(x.topic))),'Topics');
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
;(()=>{'use strict';
const links=document.querySelectorAll('a[data-tax-term][data-definition]');
if(!window.HTMLDialogElement||typeof HTMLDialogElement.prototype.showModal!=='function')return;
const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
let opened=null;
const box=el('dialog'),tag=el('p','Tax glossary'),title=el('h2'),def=el('p'),more=el('a','Read the glossary and official source'),close=el('button','Close definition');
box.className='tax-term-dialog';tag.className='eyebrow';title.id='tax-term-title';def.id='tax-term-definition';box.setAttribute('aria-labelledby',title.id);box.setAttribute('aria-describedby',def.id);
close.className='btn';close.type='button';close.autofocus=true;box.append(tag,title,def,more,close);document.body.append(box);
for(const a of links)a.setAttribute('aria-haspopup','dialog');
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[data-tax-term]');if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target==='_blank')return;
title.textContent=a.dataset.taxTerm;def.textContent=a.dataset.definition;more.href=a.href;try{box.showModal();}catch(_){return;}opened=a;e.preventDefault();close.focus();});
close.addEventListener('click',()=>box.close());
box.addEventListener('close',()=>{const a=opened;opened=null;if(a&&a.isConnected)a.focus({preventScroll:true});});
})();;(()=>{'use strict';
const terms=[["gross-pay","Gross pay","What you earned at your job before tax and other amounts came off your pay. Look for gross pay on your pay stub.",["Gross pay","gross wages"]],["take-home-pay","Take-home pay","What you receive from your employer after tax and other amounts come off your pay. Your pay stub may call this net pay.",["Take-home pay","net pay","take-home wages"]],["net-income","Net income","Your total income after certain deductions, such as an RRSP claim. Find it on federal line 23600. Your take-home pay is a different number.",["Net income"]],["taxable-income","Taxable income","The income used to work out your tax bill. Start with net income, then subtract any remaining deductions you qualify for. See federal line 26000.",["Taxable income"]],["marginal-rate","Marginal tax rate","The tax rate on your next dollar of taxable income. Earning more only moves the dollars above the cutoff into the higher rate.",["Marginal tax rate","marginal rate","marginal rates","marginal tax rates"]],["tax-bracket","Tax bracket","A range of income taxed at one rate. Each rate applies only to the dollars in its range.",["Tax bracket","tax brackets","income bracket","income brackets"]],["deduction","Deduction","An amount you can take off the income you pay tax on. If $1,000 would be taxed at 30%, claiming it saves $300 in tax.",["Deduction","deductions","tax deduction","tax deductions"]],["non-refundable-credit","Non-refundable tax credit","Can lower your tax bill, at most to $0. Any credit left over won’t pay you cash on its own.",["Non-refundable tax credit","non-refundable credit","non-refundable credits","non-refundable tax credits"]],["refundable-credit","Refundable tax credit","Can lower your tax bill. If you qualify and the credit is more than your tax, you can get the difference back.",["Refundable tax credit","refundable credit","refundable credits","refundable tax credits"]],["deferral","Tax deferral","You can pay some tax later. For example, you usually pay tax on money in an RRSP when you take it out.",["Tax deferral","deferral","deferrals","tax deferrals"]],["exemption","Tax exemption","A rule that means you may pay no tax on something, or on part of it. You may still have to report it.",["Tax exemption","exemption","exemptions","tax exemptions"]],["carryforward","Carryforward","Using an amount you couldn’t claim in full this year on a later return. Each tax break sets its own time limit.",["Carryforward","carry forward","carried forward","carryforwards"]],["carryback","Carryback","Using a loss or other amount from this year to lower tax for an earlier year, if the rules allow it.",["Carryback","carry back","carried back","carrybacks"]],["notice-of-assessment","Notice of assessment","The summary the tax agency sends after processing your return. It shows what you owe, what you’ll get back or a zero balance.",["Notice of assessment","notices of assessment","NOA"]],["notice-of-reassessment","Notice of reassessment","A new summary from the tax agency when it changes a return it already processed. It shows what changed and the new balance.",["Notice of reassessment","notices of reassessment"]],["tax-year","Tax year","For most people, January through December. If you file your 2026 return in spring 2027, it covers income from 2026.",["Tax year","tax years"]],["tax-refund","Tax refund","Money the tax agency owes you after you file, for example because your employer took too much tax off your pay.",["Tax refund","tax refunds"]],["instalment","Tax instalment","A payment you make toward your income tax before you file your return. It counts toward your final bill.",["Tax instalment","tax instalments","instalment payments"]],["t4-slip","T4 slip","The year-end slip from your employer. It shows your pay, tax taken off and other amounts you need to file.",["T4 slip","T4 slips","T4"]],["rl-slip","RL slip","A Québec tax slip. Your employer’s RL-1 shows what you earned and amounts taken off your pay. You may also get a federal T4.",["RL slip","RL slips","RL-1 slip","RL-1 slips","RL-1"]],["tp-1","TP-1","The personal tax return you send to Revenu Québec. Most Québec residents also send a separate federal return to the CRA.",["TP-1","TP-1-V"]],["official-donation-receipt","Official donation receipt","Proof of a gift to a registered charity or other approved group. The receipt shows how much you can claim.",["Official donation receipt","official donation receipts"]],["income-tested-benefit","Income-tested benefit","A payment that depends on your income. Some programs also count income from your spouse or common-law partner.",["Income-tested benefit","income-tested benefits"]],["adjusted-family-net-income","Adjusted family net income","For federal child benefits, add federal line 23600 for you and your spouse or common-law partner, if any. CRA adjusts for certain payments and repayments.",["Adjusted family net income","AFNI"]],["family-income","Family income","Each program sets its rules. Québec’s solidarity credit adds Québec line 275 for you and anyone Québec counted as your spouse on December 31.",["Family income"]],["benefit-period","Benefit period","The months a payment covers. For example, Canada child benefit payments from July 2026 to June 2027 use income from 2025.",["Benefit period","benefit year","payment period","benefit periods","benefit years"]],["base-year","Base year","The year of income a program uses to set your payment. For the Canada child benefit starting July 2026, it’s 2025.",["Base year","base tax year"]],["shared-custody","Shared custody","For the Canada child benefit, the child lives with each parent 40% to 60% of the time. Each eligible parent gets a separate calculation.",["Shared custody"]],["disability-tax-credit","Disability tax credit (DTC)","A federal tax credit for severe, long-lasting limits on daily activities or certain life-sustaining therapy. A medical practitioner signs the form. CRA decides eligibility.",["Disability tax credit (DTC)","disability tax credit","DTC"]],["contribution-room","Contribution room","How much you can still put into an account under its rules. For a TFSA, one limit covers all your TFSAs combined.",["Contribution room","participation room"]],["rrsp-deduction-limit","RRSP deduction limit","The most you can claim this year across your RRSP and certain other retirement plans. Your latest CRA tax notice shows it.",["RRSP deduction limit","RRSP deduction room"]],["rrsp","Registered retirement savings plan (RRSP)","A retirement account. Money you put in can lower the income you pay tax on. You usually pay tax when you take money out.",["Registered retirement savings plan (RRSP)","RRSP","RRSPs","registered retirement savings plan"]],["tfsa","Tax-free savings account (TFSA)","An account where investments can grow free of Canadian tax. You usually pay no tax when you take money out. Deposits have a limit.",["Tax-free savings account (TFSA)","TFSA","TFSAs","tax-free savings account"]],["fhsa","First home savings account (FHSA)","An account to save for a first home. Deposits you claim can lower your tax. Withdrawals for a home that qualifies are tax-free.",["First home savings account (FHSA)","FHSA","FHSAs","first home savings account"]],["resp","Registered education savings plan (RESP)","An account that helps someone save for education after high school. Government grants may add to the savings.",["Registered education savings plan (RESP)","RESP","RESPs","registered education savings plan"]],["rdsp","Registered disability savings plan (RDSP)","A long-term savings plan for someone approved for the disability tax credit. Government grants or bonds may add money to the plan.",["Registered disability savings plan (RDSP)","RDSP","RDSPs","registered disability savings plan"]],["qualifying-withdrawal","Qualifying withdrawal","Money you can take tax-free from a first home savings account when you meet the rules for buying or building a home.",["Qualifying withdrawal","qualifying withdrawals"]],["capital-gain","Capital gain","Usually, the profit when you sell something like shares. Subtract what it cost you for tax purposes and the cost of selling it.",["Capital gain","capital gains"]],["capital-loss","Capital loss","Usually, a loss when you sell something like shares for less than its cost for tax purposes plus selling fees. Some losses can’t be claimed.",["Capital loss","capital losses"]],["adjusted-cost-base","Adjusted cost base","What an investment cost you for tax purposes. For shares, start with your purchase price plus buying fees. Other adjustments may apply.",["Adjusted cost base","ACB"]],["principal-residence","Principal residence","A home you normally live in. Report its sale on your return. Some or all of the profit may be tax-free if it qualifies.",["Principal residence","principal residences"]],["capital-cost-allowance","Capital cost allowance (CCA)","How you claim the cost of business equipment over time. What you buy affects how much you can claim each year.",["Capital cost allowance (CCA)","capital cost allowance","CCA"]],["input-tax-credit","Input tax credit","A way for a GST/HST-registered business to get back GST/HST paid on purchases used for its taxable business activities. Limits can apply.",["Input tax credit","input tax credits","ITCs","ITC"]],["rebate","Rebate","Money back on part or all of a cost or tax you paid, if your purchase or expense qualifies.",["Rebate","rebates"]],["balance-owing","Balance owing","What you still have to pay after the tax agency counts your payments and credits.",["Balance owing"]],["benefit","Benefit","A government payment you may get if you meet its rules. Some benefits change with your income.",["Benefit","benefits"]],["certified-software","Certified tax software","A program the CRA has tested for filing an income tax return online.",["Certified tax software","certified software","NETFILE-certified tax software"]],["common-law-partner","Common-law partner","For federal tax, someone you live with as a couple without being married to them. Usually that takes 12 straight months. Child-related exceptions apply.",["Common-law partner","common-law partners"]],["cra","CRA","The Canada Revenue Agency runs the federal tax system and delivers benefits such as the Canada child benefit.",["CRA","Canada Revenue Agency"]],["credit","Tax credit","An amount that can lower the tax you owe. Some credits can also pay you money, even if you owe no income tax.",["Tax credit","credit","credits","tax credits"]],["dependant","Dependant","Someone who relies on you for support. Each credit sets its own rules about who counts.",["Dependant","dependants"]],["eligible-dependant","Eligible dependant","For this federal credit, a relative you support who lives with you. Your relationship, marital status and the other rules also matter.",["Eligible dependant","eligible dependants"]],["gst-hst","GST/HST","GST is the federal sales tax. In some provinces, HST combines federal and provincial sales taxes.",["GST/HST","goods and services tax","harmonized sales tax"]],["income-tested","Income-tested","Your income affects whether you qualify or how much you can get.",["Income-tested","income tested"]],["indexed","Indexed","An amount that changes with the cost of living under the program’s rules.",["Indexed","indexed for inflation"]],["my-account","My Account","The CRA’s online service for viewing your tax returns, benefit payments, tax notices and savings account information.",["My Account","CRA account","CRA My Account"]],["objection","Objection","A formal way to ask the tax agency to review a decision you disagree with. Check your notice for the deadline.",["Objection","objections"]],["phase-out","Phase-out","The part of the income range where a payment or credit gets smaller as your income goes up.",["Phase-out","phaseout","phase-out range"]],["return","Tax return","The form you file for the year to report your income, work out your tax and claim tax breaks.",["Tax return","income tax return","tax returns"]],["return-line","Return line","A numbered space on a tax return for a particular amount. Your software fills in the lines from your answers.",["Return line","return lines"]],["revenu-quebec","Revenu Québec","Québec’s tax agency. You send it your provincial return if you file in Québec.",["Revenu Québec","Revenu Quebec"]],["rrif","RRIF","A registered retirement income fund holds retirement savings. Minimum yearly withdrawals start the year after you open it.",["RRIF","registered retirement income fund","RRIFs"]],["schedule","Schedule","An extra part of a return for a particular calculation, such as a donation credit.",["Schedule","schedules"]],["self-employed","Self-employed","You run a business or work for yourself. Your contract and actual working conditions help determine your status.",["Self-employed","self-employment"]],["slip","Tax slip","A form showing amounts paid to you or amounts you paid. For example, an employer issues a T4.",["Tax slip","tax slips","slips"]],["spouse","Spouse","For federal taxes, the person you’re legally married to. Federal forms list a common-law partner separately.",["Spouse","spouses"]],["threshold","Threshold","A cutoff that affects whether you qualify or how much counts. For example, only medical costs above your cutoff count toward the federal credit.",["Threshold","thresholds"]],["total-income","Total income","The income added up on federal line 15000. If you work for yourself, this includes your business income after business expenses.",["Total income"]],["withholding","Withholding","Tax taken from a payment, such as wages or an RRSP withdrawal, and sent to the tax agency on your behalf.",["Withholding","tax withheld","income tax withheld"]],["working-income","Working income","Pay from your job or income from your own business. For the Canada workers benefit, use business income after business expenses.",["Working income"]]],aliases=new Map(),byId=new Map(terms.map(t=>[t[0],t]));
for(const t of terms)for(const s of t[3])aliases.set(s.toLowerCase(),t);
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),words=[...aliases.keys()].sort((a,b)=>b.length-a.length);
const rx=new RegExp('(?<![\\w-])(?:'+words.map(esc).join('|')+')(?![\\w-])','gi');
const skip='a,button,label,form,input,select,textarea,details,dialog,figure,nav,header,footer,pre,code,svg,table,[hidden],[data-no-glossary],.badges,.entry-proof,.eyebrow,.glossary-term,.crumb,.pageactions';
function enhance(root){if(!root||document.documentElement.lang.startsWith('fr')||document.body.dataset.page==='glossary')return;
const seen=new Set([...document.querySelectorAll('a[data-tax-term]')].map(a=>a.dataset.taxTerm));
for(const para of root.querySelectorAll('p,li')){if(para.closest(skip)||!para.isConnected)continue;const walk=document.createTreeWalker(para,NodeFilter.SHOW_TEXT),blocks=[];while(walk.nextNode())blocks.push(walk.currentNode);
for(const n of blocks){const p=n.parentElement;if(!p||p.closest(skip)||p.closest('p,li')!==para)continue;const s=n.textContent;rx.lastIndex=0;let m,end=0,f=null;while((m=rx.exec(s))){const t=aliases.get(m[0].toLowerCase());if(!t||seen.has(t[1]))continue;seen.add(t[1]);f=f||document.createDocumentFragment();f.append(s.slice(end,m.index));const a=document.createElement('a');a.href=new URL('glossary/#'+t[0],window.DIRECTORY_ROOT||location.origin+'/');a.className='tax-term';a.dataset.taxTerm=t[1];a.dataset.definition=t[2];a.textContent=m[0];if(window.HTMLDialogElement)a.setAttribute('aria-haspopup','dialog');f.append(a);end=rx.lastIndex;}if(f){f.append(s.slice(end));n.replaceWith(f);}}}}
window.ReaderTerms=Object.freeze({enhance});
document.addEventListener('readertermsrender',e=>enhance(e.detail?.root));
})();