/* Optional writing help. All copying stays on the reader's device. */
(()=>{
 const init=node=>node.querySelectorAll('[data-copy-request]').forEach(b=>b.hidden=false);
 const template=(x,p)=>{
  if(!x?.slug)return null;
  const types={'quebec-solidarity-tax-credit':'rl31','quebec-shelter-allowance':'shelter','b-c-renters-tax-credit':'rent','ontario-energy-and-property-tax-credit':'rent','manitoba-renters-affordability-tax-credit':'rent','canada-employment-amount':'pay','federal-tuition-amount':'tuition','charitable-donations-and-gifts':'donation'};
  const k=types[x.slug];if(!k||(['rl31','shelter','rent'].includes(k)&&p.home!=='rent'))return null;
  const t=document.querySelector('template[data-request="'+k+'"]');if(!t)return null;
  const content=t.content.cloneNode(true);init(content);return content;
 };
 const emphasis=[
 /(?:be 50 or older by September 30, 2027|(?:avoir |aurez |avez )?(?:au moins )?50 ans(?: ou (?:plus|plus âgé))?[^.!?]{0,32}?30 septembre 2027)/i,
 /(?:have a |a |un |au moins un )?(?:dependent child|enfant à (?:votre |sa |la )?charge)/i,
 /(?:September 30, 2027|30 septembre 2027|mid-March 2027|mi-mars 2027)/i,
 /(?:RL-31|relevé 31|T2202|T2200|Schedule D|annexe D|ON-BEN|T2201|LEZ-14(?:-V)?|T4|RL-1|relevé 1)\b/i,
 /(?:at least 40 km|au moins 40 km|12-month period|période de 12 mois|least six one-month periods)/i,
 /(?:up to |as much as |at least |less than |under )?\$\d[\d,]*(?:\.\d{1,2})?(?:\s+(?:a|per) (?:month|year|child))?|(?:jusqu’à |au moins |moins de )?\d[\d\u00a0\u202f ]*(?:,\d\d)?\s?\$(?:\s+par (?:mois|année|enfant))?/i,
 /(?:under (?:6|18)|moins de (?:6|18) ans|shared custody|garde partagée|signed lease|bail signé)\b/i,
 /(?:after insurance|après remboursement|eligible amount|montant admissible)/i
 ];
 const highlight=(node)=>{
  if(!node)return;let limit=2;
  for(const t of [...node.childNodes]){if(t.nodeType!==3||limit<=0)continue;
   const text=t.textContent, found=[];
   for(const re of emphasis){const m=re.exec(text);if(!m||limit<=0||found.some(f=>m.index<f.end&&m.index+m[0].length>f.start))continue;
    found.push({start:m.index,end:m.index+m[0].length});limit--;}
   if(!found.length)continue;
   const frag=document.createDocumentFragment();let pos=0;
   for(const f of found.sort((a,b)=>a.start-b.start)){frag.append(text.slice(pos,f.start));const strong=document.createElement('strong');strong.textContent=text.slice(f.start,f.end);frag.append(strong);pos=f.end;}
   frag.append(text.slice(pos));t.replaceWith(frag);
  }
 };
 document.addEventListener('click',async event=>{
  const button=event.target.closest?.('[data-copy-request]');if(!button)return;
  const row=button.parentElement,msg=row.querySelector('[data-request-text]'),status=row.querySelector('[role=status]');
  try{await navigator.clipboard.writeText(msg.textContent);status.textContent=button.dataset.done;button.textContent=button.dataset.done;}
  catch {const selection=window.getSelection(),range=document.createRange();range.selectNodeContents(msg);selection.removeAllRanges();selection.addRange(range);status.className='';status.textContent=document.documentElement.lang.startsWith('fr')?'Texte sélectionné. Utilisez la commande Copier.':'Text selected. Use your device’s Copy command.';}
 });
 init(document);window.ReaderActions={template,highlight};
})();
