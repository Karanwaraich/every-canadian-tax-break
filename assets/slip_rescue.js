(() => {
  'use strict';
  const root=document.getElementById('slip-rescue');
  if(!root)return;
  const fr=document.documentElement.lang.startsWith('fr');
  const say=(en,f)=>fr?f:en;
  const slips=Array.from(root.querySelectorAll('.sr-slip'));
  function linked(){
    const slip=slips.find(row=>window.location.hash==='#'+row.id);
    if(slip)slip.open=true;
  }
  linked();
  window.addEventListener('hashchange',linked);
  for(const row of slips){
    const text=row.querySelector('textarea'),copy=row.querySelector('button'),status=row.querySelector('[role=status]');
    let version=0;
    text.addEventListener('input',()=>{version++;status.textContent='';});
    copy.hidden=false;
    copy.addEventListener('click',async()=>{
      const msg=text.value,revision=++version;
      if(!msg.trim()){
        status.textContent=say('Type a request first.','Écrivez d’abord votre demande.');
        text.focus();
        return;
      }
      try{
        await navigator.clipboard.writeText(msg);
        if(revision===version)status.textContent=say('Copied. Paste it into your message.','Demande copiée. Collez-la dans votre message.');
      }catch{
        if(revision!==version)return;
        text.focus();
        text.select();
        status.textContent=say('Select Copy on your device to copy the highlighted text.','Utilisez la commande Copier de votre appareil pour copier le texte sélectionné.');
      }
    });
  }
})();
