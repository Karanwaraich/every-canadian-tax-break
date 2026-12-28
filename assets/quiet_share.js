/* Share only published editorial text and public URLs. */
(()=>{
 const box=document.querySelector('[data-quiet-share]');if(!box)return;
 const fr=document.documentElement.lang.startsWith('fr'),say=(en,frText)=>fr?frText:en,copyLabel=say('Copy link','Copier le lien');
 const mobile=matchMedia('(max-width:700px), (pointer:coarse) and (max-width:900px)');
 const pub={url:box.dataset.url,title:box.dataset.title,text:box.dataset.message};
 let opened=null,opener=null;
 function close(returnFocus=false){
  if(!opened)return;
  opened.remove();opener.setAttribute('aria-expanded','false');opener.removeAttribute('aria-controls');
  if(returnFocus)opener.focus();opened=opener=null;
 }
 function status(parent){let el=parent.querySelector('.qs-status');if(!el){el=document.createElement('span');el.className='qs-status';el.setAttribute('role','status');el.setAttribute('aria-live','polite');parent.appendChild(el)}return el}
 async function copy(data,parent,trigger){
  const feedback=status(parent);let field;
  try{await navigator.clipboard.writeText(data.url)}catch(_){
   field=parent.querySelector('.qs-address');if(!field){field=document.createElement('input');field.className='qs-address';field.type='text';field.readOnly=true;field.setAttribute('aria-label',copyLabel);parent.appendChild(field)}
   field.value=data.url;field.focus();field.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}
   if(!ok){feedback.textContent=say('Select and copy this link.','Sélectionnez et copiez ce lien.');return}
   field.remove();trigger.focus()
  }
  feedback.textContent=say('Link copied.','Lien copié.')
 }
 async function phone(data,parent,trigger){
  if(typeof navigator.share==='function'){try{await navigator.share(data);return}catch(e){if(e?.name==='AbortError')return}}
  await copy(data,parent,trigger)
 }
 const bottomCopy=box.querySelector('[data-share-copy]'),bottomPhone=box.querySelector('[data-share-native]');
 bottomCopy.hidden=bottomPhone.hidden=false;
 bottomCopy.addEventListener('click',()=>copy(pub,box,bottomCopy));
 if(typeof navigator.share!=='function')bottomPhone.querySelector('span').textContent=copyLabel;
 bottomPhone.addEventListener('click',()=>phone(pub,box,bottomPhone));
 const enc=encodeURIComponent;
 function showTray(trigger,data){
  if(opener===trigger){close();return}close();
  const tray=document.createElement('span');tray.className='qs-tray';tray.id='qs-open-actions';tray.setAttribute('role','group');tray.setAttribute('aria-label',say('Sharing options','Options de partage'));
  const hrefs={whatsapp:'https://wa.me/?text='+enc(data.text+' '+data.url),facebook:'https://www.facebook.com/sharer/sharer.php?u='+enc(data.url),x:'https://x.com/intent/post?text='+enc(data.text)+'&url='+enc(data.url),email:'mailto:?subject='+enc(data.title)+'&body='+enc(data.text+'\n\n'+data.url)};
  for(const control of box.querySelector('.qs-desktop').children){
   const c=control.cloneNode(true);if(c.dataset.shareService)c.href=hrefs[c.dataset.shareService];else{c.hidden=false;c.addEventListener('click',()=>copy(data,tray,c))}
   tray.append(c)
  }
  trigger.after(tray);trigger.setAttribute('aria-expanded','true');trigger.setAttribute('aria-controls',tray.id);opener=trigger;opened=tray;tray.querySelector('a').focus()
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&opened){e.preventDefault();close(true)}});
 document.addEventListener('click',e=>{
  const t=e.target.closest('[data-share-page],[data-share-item]');
  if(!t){if(opened&&!opened.contains(e.target))close();return}
  let data=pub;
  if(t.hasAttribute('data-share-item')){
   const p=t.dataset.sharePath,m=window.ectbSharePages;
   if(!m||!Object.prototype.hasOwnProperty.call(m,p))return;
   const [title,text]=m[p];data={title,text,url:new URL(p,pub.url).href};
  }
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  if(mobile.matches){close();phone(data,t.parentElement,t)}else showTray(t,data)
 });
})();
