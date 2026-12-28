/* Optional local estimates. Keep amounts out of links, storage and analytics. */
(()=>{
  'use strict';
  const root=document.getElementById('work-claim');
  if(!root)return;
  const fr=root.lang.startsWith('fr');
  const say=(en,f)=>fr?f:en;
  const money=new Intl.NumberFormat(root.lang,{style:'currency',currency:'CAD'});
  const calc=root.querySelector('.wc-calc');
  if(calc){
    const field=calc.querySelector('input'),out=calc.querySelector('output');
    const rate=Number(calc.dataset.rate),limit=Number(calc.dataset.limit)*100;
    const update=()=>{
      const value=field.value.trim();
      field.removeAttribute('aria-invalid');out.textContent='';
      if(!value)return;
      // Allow Canadian dollar formats, including 12 000,50 and 12,000.50.
      // Validate group sizes before removing separators to prevent a 100x error.
      const raw=value.replace(/^\$\s*|\s*\$$/g,'').replace(/[\u00a0\u202f]/g,' ');
      const valid=(value.match(/\$/g)||[]).length<=1&&(/^(?:\d+|\d{1,3}(?: \d{3})+)(?:[,.]\d{1,2})?$/.test(raw)||
          /^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(raw));
      const parts=raw.replace(/ /g,'').replace(/,(?=\d{3}(?:,|\.|$))/g,'').split(/[,.]/);
      const cents=Number(parts[0])*100+Number((parts[1]||'').padEnd(2,'0'));
      if(!valid||!Number.isSafeInteger(cents)||cents>99999999999){
        field.setAttribute('aria-invalid','true');
        out.textContent=say('Enter a number from $0 to $999,999,999.99, such as 1200.50.','Entrez un montant de 0 $ à 999 999 999,99 $, par exemple 1200,50.');
        return;
      }
      const result=Math.min(Math.round(cents*rate/100),limit);
      out.textContent=say('Estimated credit · ','Crédit estimé · ')+money.format(result/100)+
        (cents*rate>=limit*100?say(' (annual maximum)',' (maximum annuel)'):'');
    };
    field.addEventListener('input',update);
    calc.hidden=false;update();
  }
  const copy=root.querySelector('[data-wc-copy]');
  if(copy&&navigator.clipboard?.writeText){
    copy.hidden=false;
    copy.addEventListener('click',async()=>{
      const status=copy.parentElement.querySelector('[role="status"]');
      try{
        await navigator.clipboard.writeText(copy.parentElement.querySelector('[data-wc-text]').textContent.trim());
        status.textContent=say('Message copied.','Message copié.');
      }catch{
        status.textContent=say('Select the message above and copy it.','Sélectionnez le message ci-dessus et copiez-le.');
      }
    });
  }
})();
