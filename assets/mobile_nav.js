(() => {
 const b=document.getElementById('site-menu-toggle'), nav=document.getElementById('site-nav');
 if(!b || !nav || !window.matchMedia)return;
 const narrow=window.matchMedia('(max-width: 860px)');
 function set(open){b.setAttribute('aria-expanded',String(open));nav.hidden=narrow.matches&&!open;}
 function resize(){b.hidden=!narrow.matches;set(false);}
 b.addEventListener('click',()=>set(b.getAttribute('aria-expanded')!=='true'));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&narrow.matches&&!nav.hidden){set(false);b.focus();}});
 narrow.addEventListener('change',resize);resize();
})();

/* Load the site index on the first search. No queries leave the page. */
(() => {
  const trigger=document.querySelector('.lookup-trigger'),pane=document.getElementById('site-lookup');
  if(!trigger||!pane||!pane.showModal)return;
  const input=pane.querySelector('input'),note=pane.querySelector('#lookup-note'),examples=pane.querySelector('#lookup-examples');
  const fr=document.documentElement.lang.startsWith('fr');
  let requested=false,ready=false,pendingEnter=false;
  const enter=()=>input.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));
  trigger.hidden=false;
  trigger.addEventListener('click',()=>{
    pane.showModal();
    input.focus();
    if(requested)return;
    requested=true;
    const script=document.createElement('script');
    script.src=pane.dataset.indexSrc;
    script.onload=()=>{
      ready=true;note.textContent='';
      if(pendingEnter&&pane.open)enter();
      pendingEnter=false;
    };
    script.onerror=()=>{
      requested=false;pendingEnter=false;
      note.textContent=fr?'Impossible de charger la recherche. Fermez et réessayez.':'Search didn’t load. Close and reopen to try again.';
    };
    note.textContent=fr?'Chargement…':'Loading…';
    document.head.append(script);
  });
  input.addEventListener('input',()=>{pendingEnter=false;examples.hidden=input.value.trim().length>=2;});
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!ready&&!e.isComposing){e.preventDefault();pendingEnter=true;}});
  examples.addEventListener('click',e=>{
    const button=e.target.closest('[data-example]');if(!button)return;
    input.value=button.textContent;input.focus();input.dispatchEvent(new Event('input'));
  });
  pane.addEventListener('click',e=>{
    if(e.target.closest('#lookup-dismiss,a'))pane.close();
    if(e.target===pane){
      const r=pane.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pane.close();
    }
  });
  pane.addEventListener('close',()=>{
    input.value='';pendingEnter=false;examples.hidden=false;
    pane.querySelector('#quick-list').hidden=true;
    pane.querySelector('#quick-status').textContent='';
  });
})();

/* Carry only authored, public headings across the language switch. */
(() => {
  const targets=[...document.querySelectorAll('#site-nav a[hreflang],footer a[hreflang]')].map(a=>[a,a.href.split('#')[0]]);
  if(!targets.length)return;
  const approved='details[id^="t4-"][data-box],#slip-guide>details[id^="slip-"],details[data-claim-item]';
  document.addEventListener('toggle',e=>{
    if(!e.target.matches?.(approved))return;
    for(const [other,route] of targets){
      if(e.target.open)other.href=route+'#'+e.target.id;
      else if(other.hash==='#'+e.target.id)other.href=route;
    }
  },true);
})();

// Cmd/Ctrl + K opens site search. Escape closes the dialog natively.
(() => {
  const target=document.querySelector('.lookup-trigger');
  if(!target)return;
  target.setAttribute('aria-keyshortcuts','Control+k Meta+k');
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.isComposing||e.altKey||e.shiftKey||!(e.metaKey||e.ctrlKey)||e.key.toLowerCase()!=='k')return;
    if(target.hidden||document.querySelector('dialog[open]'))return;
    e.preventDefault();
    target.click();
  });
})();

(() => {
  const bar=document.querySelector('.home-shortcuts');
  if(!bar)return;
  const current=()=>bar.querySelector('details[open]');
  document.addEventListener('keydown',e=>{
    const open=current();
    if(e.key==='Escape'&&open&&open.contains(document.activeElement)){
      open.open=false;
      open.querySelector('summary').focus();
    }
  });
  const close=e=>{
    // Only the desktop menus float. Collapsing an inline menu on pointerdown
    // would move the next mobile tap target before the click can land.
    if(!window.matchMedia('(min-width:901px)').matches||bar.contains(e.target))return;
    const open=current();
    if(open)open.open=false;
  };
  document.addEventListener('pointerdown',close);
  document.addEventListener('focusin',close);
})();
