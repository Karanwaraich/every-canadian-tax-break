/* Initial fragment navigation may happen after deferred scripts run. Match only
   authored public form and expense anchors, then open the answer before scrolling. */
(() => {
  'use strict';
  function reveal(){
    const hash=window.location.hash;
    if(!/^#(?:claim|slip)-[a-z0-9-]+$/.test(hash))return;
    const item=document.getElementById(hash.slice(1));
    if(!item?.matches('details[data-claim-item], #slip-guide > details'))return;
    const guide=item.closest('#slip-guide');
    if(guide)guide.open=true;
    else{
      const field=document.getElementById('claim-query');
      if(field?.value){
        field.value='';
        field.dispatchEvent(new Event('input'));
      }
    }
    item.open=true;
    item.scrollIntoView({block:'start',behavior:'instant'});
  }
  window.addEventListener('hashchange',reveal);
  reveal();
})();
