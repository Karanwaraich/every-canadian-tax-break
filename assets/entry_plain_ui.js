/* The tax content and source links work without a script. */
(() => {
  'use strict';
  const entry=document.querySelector('.plain-entry');
  if (!entry) return;
  const details=entry.querySelector('#tax-pro-details');
  const view=entry.querySelector('.reader-view');
  const modeKey='ectb:entry-view:v1';
  const storeMode=value=>{try{localStorage.setItem(modeKey,value);}catch{}};
  function sync(){for(const node of view.querySelectorAll('[data-reader-view]'))node.setAttribute('aria-pressed',String((node.dataset.readerView==='detailed')===details.open));}
  function revealHash(){
    let hash;try{hash=decodeURIComponent(location.hash.slice(1));}catch{return;}
    const target=hash&&document.getElementById(hash);if(!target||!entry.contains(target))return;
    for(let node=target;node&&node!==entry;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;
    if(target.closest('details'))requestAnimationFrame(()=>target.scrollIntoView());
  }
  if(details&&view){
    view.hidden=false;
    try{details.open=localStorage.getItem(modeKey)==='detailed';}catch{}
    sync();
    view.addEventListener('click',ev=>{const b=ev.target.closest('[data-reader-view]');if(!b)return;details.open=b.dataset.readerView==='detailed';storeMode(details.open?'detailed':'simple');sync();if(details.open)details.querySelector('summary').focus();});
    details.addEventListener('toggle',sync);
    details.querySelector('summary').addEventListener('click',()=>requestAnimationFrame(()=>storeMode(details.open?'detailed':'simple')));
    revealHash();window.addEventListener('hashchange',revealHash);
  }
  function province(name){
    const abbr={'British Columbia':'BC','Alberta':'AB','Saskatchewan':'SK','Manitoba':'MB','Ontario':'ON','Quebec':'QC','Newfoundland and Labrador':'NL','New Brunswick':'NB','Nova Scotia':'NS','Prince Edward Island':'PE','Yukon':'YT','Northwest Territories':'NT','Nunavut':'NU'};
    for(const group of entry.querySelectorAll('[data-entry-locations]')){
      let has=false;
      for(const node of group.querySelectorAll('[data-entry-region]')){
        const show=node.dataset.entryRegion===name||node.dataset.entryRegion===abbr[name];node.hidden=!show;if(show)has=true;
      }
      const fallback=group.querySelector('[data-entry-default]');if(fallback)fallback.hidden=has;
    }
  }
  province(window.ReaderProvince?.get?.());document.addEventListener('readerprovincechange',ev=>province(ev.detail?.province));
  const menu=entry.querySelector('.reader-ai');
  if(!menu)return;
  const status=menu.querySelector('[role=status]');
  for(const b of menu.querySelectorAll('[data-entry-copy]'))b.hidden=false;
  menu.addEventListener('click',async ev=>{
    const b=ev.target.closest('[data-entry-copy]');if(!b)return;
    const content=b.dataset.entryCopy;
    menu.querySelector('[data-copy-manual]')?.remove();
    let copied=false;
    try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(content);copied=true;}}catch{}
    if(!copied){
      const field=document.createElement('textarea');field.value=content;field.readOnly=true;field.setAttribute('aria-label','Text to copy');field.dataset.copyManual='';menu.querySelector('div').append(field);field.select();
      try{copied=document.execCommand('copy');}catch{}
      if(copied){field.remove();b.focus();}else field.focus();
    }
    status.textContent=copied?'Copied.':'The text is selected below. Use your browser’s Copy command.';
  });
})();
(()=>{
  const box=document.querySelector('[data-entry-estimate]');
  if(!box||!window.ECTBEstimate)return;
  const mode=box.dataset.entryEstimate, select=box.querySelector('[data-est-region]'), amount=box.querySelector('[data-est-field=amount]'),income=box.querySelector('[data-est-field=income]'), out=box.querySelector('[data-est-result]'),ex=box.querySelector('[data-est-explain]');
  const money=n=>new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD',maximumFractionDigits:2,minimumFractionDigits:0}).format(n);
  function update(){
    const cap=box.querySelector('[data-est-field=remaining]');
    const r=window.ECTBEstimate.calc(mode,select.value,amount.valueAsNumber,income?income.valueAsNumber:0,cap&&(cap.value!==''||cap.validity?.badInput)?cap.valueAsNumber:null);
    if(!r){out.textContent='Enter a number from $0 to $100 million in each field.';ex.textContent='';return;}
    const joint=['deduct','interest'].includes(mode);
    const scope=joint&&select.value?'income tax in total (federal and '+(['Nunavut','Northwest Territories','Yukon'].includes(select.value)?'territorial':'provincial')+')':'federal income tax';
    out.textContent=(joint?'About ':'Up to about ')+money(window.ECTBEstimate.rounded(r.value,r.value>0&&r.value<1?2:0))+' less '+scope+'.';
    if(mode==='medical')ex.textContent='The first '+money(r.threshold)+' of costs doesn’t count. '+(select.value==='Quebec'?'For each dollar above that, you could save about 12¢ in federal tax after Quebec’s adjustment.':'For each dollar above that, you could save 14¢ in federal tax.');
    else if(mode==='interest')ex.textContent='This is the estimated tax you avoid on the interest itself.';
    else if(mode==='deduct')ex.textContent='This takes '+money(r.used)+' off the income you pay tax on.';
    else ex.textContent='We used '+money(r.used)+' to work out this credit.'+(select.value==='Quebec'?' The estimate includes Quebec’s adjustment to federal tax.':'');
  }
  function sync(reg){select.value=Array.from(select.options).some(x=>x.value===reg)?reg:'';update();}
  sync(window.ReaderProvince?.get?.());box.hidden=false;box.addEventListener('input',update);
  document.addEventListener('readerprovincechange',ev=>sync(ev.detail?.province));
})();
/* A details target should respond on repeat clicks even when the fragment is unchanged. */
document.addEventListener('click',ev=>{
 const a=ev.target.closest?.('.plain-entry a');
 if(!a||ev.defaultPrevented||ev.button!==0||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
 let u;try{u=new URL(a.href);}catch{return;}
 if(u.origin!==location.origin||u.pathname!==location.pathname||!u.hash)return;
 const target=document.getElementById(decodeURIComponent(u.hash.slice(1)));if(!target)return;
 let needed=false;for(let n=target;n;n=n.parentElement)if(n.tagName==='DETAILS'&&!n.open){n.open=true;needed=true;}
 if(needed)requestAnimationFrame(()=>target.scrollIntoView());
});

/* Printing uses the same four answers when scripts are off. Speech is opt-in and strictly local. */
(()=>{
  const entry=document.querySelector('.plain-entry');
  const printButton=entry?.querySelector('[data-print-entry]');
  if(printButton&&typeof window.print==='function'){
    printButton.hidden=false;
    printButton.addEventListener('click',()=>window.print());
  }
  const button=entry?.querySelector('[data-entry-listen]');
  if(!button)return;
  let synth,Utterance;
  try{synth=window.speechSynthesis;Utterance=window.SpeechSynthesisUtterance;}catch{return;}
  if(!synth||typeof Utterance!=='function')return;
  const status=entry.querySelector('[data-entry-speech-status]');
  let run=0,reading=false,current=null;
  function voice(){
    const voices=synth.getVoices().filter(v=>v.localService===true&&/^en(?:$|[-_])/i.test(v.lang||''));
    return voices.find(v=>/^en[-_]CA$/i.test(v.lang))||voices[0];
  }
  function finish(message=''){
    reading=false;current=null;button.textContent='Read summary aloud';status.textContent=message;
  }
  function stop(message){
    if(!reading)return;
    run++;finish(message);synth.cancel();
  }
  function ready(){
    try{
      const available=Boolean(voice());
      if(!available)stop('The local voice is no longer available.');
      button.hidden=!available;
    }catch{stop('Read aloud is unavailable.');button.hidden=true;}
  }
  ready();synth.addEventListener?.('voiceschanged',ready);
  button.addEventListener('click',()=>{
    if(reading){stop('Reading stopped.');return;}
    // Only public summary text. Never copy input values, form answers or stored preferences.
    const chunks=[];
    function add(value){
      let chunk='';
      for(const word of (value||'').trim().split(/\s+/)){
        if(chunk.length+word.length>155&&chunk){chunks.push(chunk);chunk='';}
        chunk+=(chunk?' ':'')+word;
      }
      if(chunk)chunks.push(chunk);
    }
    for(const sel of ['h1','.lead'])add(entry.querySelector(sel)?.innerText);
    for(const id of ['value','eligibility','action','example']){
      const part=entry.querySelector('[aria-labelledby="'+id+'"]');
      // Read the same authored example as the paper summary once. Do not read
      // chart alternatives, previous examples or values from an edited slider.
      const lines=id==='example'?'h2,.entry-example-copy':id==='action'?'h2,.reader-steps p,.reader-first-step,.reader-keep':'h2,li,p';
      for(const line of part?.querySelectorAll(lines)||[]){
        if(line.closest('details,.reader-dates')||line.hidden)continue;
        add(line.closest('.entry-example-paper')?line.textContent:line.innerText);
      }
    }
    const token=++run;
    reading=true;button.textContent='Stop reading';status.textContent='Reading the summary on this device.';
    function next(){
      if(!reading||token!==run)return;
      try{
        const text=chunks.shift();if(!text){finish('Finished reading.');return;}
        const chosen=voice();
        if(!chosen){stop('A local English voice is unavailable.');ready();return;}
        current=new Utterance(text);current.voice=chosen;current.lang=chosen.lang;
        current.onend=next;current.onerror=()=>{if(token===run)stop('Reading stopped.');};
        synth.speak(current);
      }catch{stop('Read aloud is unavailable.');}
    }
    next();
  });
  window.addEventListener('pagehide',()=>stop(''));
  document.addEventListener('readerprovincechange',()=>stop('Reading stopped. The province changed.'));
})();

;(()=>{'use strict';
// An unchecked statement is always unknown. Counts stay in the DOM on this page.
function feedback(n){return n===3?'All three points fit. This is worth checking. Other rules can still affect your claim.':n>0?n+' of 3 points marked. You can leave the rest blank and check the rules below.':'';}
if(typeof document==='undefined'){
 if(typeof module!=='undefined'&&module.exports)module.exports={feedback};
 return;
}
// Each entry has at most one optional check. Other pages and partial DOM hosts
// keep their existing controls without requiring a document-wide selector API.
const box=typeof document.querySelector==='function'&&document.querySelector('[data-selfcheck]');
if(!box||typeof box.querySelector!=='function'||typeof box.querySelectorAll!=='function'||typeof box.addEventListener!=='function')return;
const out=box.querySelector('[data-selfcheck-status]'),checks=Array.from(box.querySelectorAll('input[type="checkbox"]')||[]);
if(!out||checks.length!==3)return;
const show=()=>{out.textContent=feedback(checks.filter(c=>c.checked).length);};box.addEventListener('change',show);show();
})();
