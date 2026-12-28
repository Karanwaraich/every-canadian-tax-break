// Build search text locally. No inbox access or account information is needed.
(() => {
  'use strict';
  function phrase(raw){
    const word=String(raw).normalize('NFC').replace(/[\u0000-\u001f\u007f"“”«»{}()<>:|\\\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim();
    return word?'"'+word+'"':'';
  }
  function search(app,period,terms,issuer='',files=false){
    if(!['gmail','outlook','outlook-fr'].includes(app)||!['2025','2026','any'].includes(period))throw new RangeError('Unknown email service or period');
    const gmail=app==='gmail', words=[...new Set(terms.map(phrase).filter(Boolean))];
    if(!words.length)throw new RangeError('Choose a document');
    const parts=[gmail?'{'+words.join(' ')+'}':'('+words.join(' OR ')+')'];
    const merchant=phrase(issuer);
    if(merchant)parts.push(merchant);
    if(period!=='any'){
      const next=Number(period)+1;
      if(gmail)parts.push('after:'+period+'/01/01','before:'+next+'/05/01');
      else parts.push((app==='outlook-fr'?'Reçu:':'Received:')+'01/01/'+period+'..04/30/'+next);
    }
    if(files)parts.push(gmail?'has:attachment':'HasAttachment:yes');
    return parts.join(gmail?' ':' AND ');
  }
  if(typeof module!=='undefined')module.exports={search,phrase};
  if(typeof document==='undefined')return;
  const root=document.getElementById('receipt-search');if(!root)return;
  const fr=document.documentElement.lang.startsWith('fr'),t=(a,b)=>fr?b:a;
  const id=k=>document.getElementById('rs-'+k),topic=id('topic'),query=id('query'),status=id('status');
  const tips=[...root.querySelectorAll('[data-rs-tip]')];
  function fit(){
    query.rows=2;
    const lineHeight=parseFloat(getComputedStyle(query).lineHeight)||22;
    query.rows=Math.min(15,2+Math.ceil(Math.max(0,query.scrollHeight-query.clientHeight)/lineHeight));
  }
  function update(){
    const year=id('period').value;
    query.value=search(id('app').value,year,topic.selectedOptions[0].dataset.words.split('|'),id('issuer').value,id('files').checked);
    id('dates').textContent=year==='any'?t('English and French keywords, with no date limit.','Mots-clés en français et en anglais, sans limite de date.'):
      t('Searches English and French emails from January '+year+' through April '+(+year+1)+' to catch late receipts. Check the year on the document.',
        'La recherche couvre les courriels en français et en anglais de janvier '+year+' à avril '+(+year+1)+' pour inclure les reçus tardifs. Vérifiez l’année sur le document.');
    for(const tip of tips)tip.hidden=tip.dataset.rsTip!==topic.value;
    status.textContent='';fit();
  }
  function loadTopic(){
    const target=tips.find(p=>'#'+p.id===window.location.hash);
    if(target)topic.value=target.dataset.rsTip;
    update();
  }
  id('copy').addEventListener('click',async()=>{
    const text=query.value;
    try{
      await navigator.clipboard.writeText(text);
      if(query.value===text)status.textContent=t('Copied. Paste it into the search bar in ','Recherche copiée. Collez-la dans la barre de recherche de ')+(id('app').value==='gmail'?'Gmail.':'Outlook.');
    }catch{
      if(query.value!==text)return;
      query.focus();query.select();query.setSelectionRange(0,text.length);
      status.textContent=t('Select Copy, then paste this search into your email app.','Choisissez Copier, puis collez la recherche dans votre messagerie.');
    }
  });
  id('controls').hidden=false;
  for(const field of [topic,id('period'),id('app'),id('files')])field.addEventListener('change',update);
  id('issuer').addEventListener('input',update);
  window.addEventListener('resize',fit);
  window.addEventListener('hashchange',loadTopic);
  loadTopic();
})();
