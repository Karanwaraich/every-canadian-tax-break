// All comparisons use integer cents. A blank means unknown, never zero.
(() => {
  'use strict';
  function cents(value){
    let s=String(value).trim();
    if(!s)return null;
    s=s.replace(/^(?:CAD\s*\$?|CA\$|\$)\s*|\s*(?:\$\s*(?:CAD?)?|CAD)$/ig,'').trim();
    if(/^\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?:[.,]\d{1,2})?$/.test(s))s=s.replace(/\s/g,'');
    if(/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(s))s=s.replace(/,/g,'');
    const m=/^(\d{0,10})(?:[.,](\d{1,2}))?$/.exec(s);
    if(!m||!s)return NaN;
    return 100*Number(m[1])+Number((m[2]||'').padEnd(2,'0'));
  }
  function reconcile(filed,notice,paid,pending=false,qc=false){
    if(pending)paid=null;
    if([filed,notice,paid].some(n=>n!==null&&(!Number.isSafeInteger(n)||n<0||n>=1e12)))throw new RangeError('Invalid amount');
    const diff=(a,b)=>a===null||b===null?null:b-a;
    const assessment=diff(filed,notice),payment=diff(notice,paid),net=diff(filed,paid);
    const expected=notice??filed;
    const small=expected>0&&expected<=(qc?199:200)&&(pending||paid===0);
    // An equal overall total can hide two offsetting changes. Keep both steps visible.
    let first;
    if(notice===null)first='notice';
    else if(assessment)first='assessment';
    else if(payment)first='payment';
    else if(notice===0)first='nil';
    else if(paid===null)first=pending?'pending':'unknown';
    else first=filed===null?'pair':'match';
    return {first,assessment,payment,net,small};
  }
  if(typeof module!=='undefined')module.exports={cents,reconcile};
  if(typeof document==='undefined')return;
  const root=document.getElementById('deposit-check');if(!root)return;
  const fr=root.lang.startsWith('fr'),t=(a,b)=>fr?b:a,id=key=>root.querySelector('#dc-'+key);
  const radios=[...root.querySelectorAll('input[name="dc-agency"]')];
  const fields=['filed','assessed','paid'].map(id),wait=id('wait');
  const amount=v=>(Math.abs(v)/100).toLocaleString(root.lang,{style:'currency',currency:'CAD',minimumFractionDigits:v%100?2:0,maximumFractionDigits:2});
  // Keep each agency's entries separate, including when switching back.
  const drafts=new Map();
  let qc=false;
  function resetOutput(){
    for(const input of fields)input.removeAttribute('aria-invalid');
    id('error').textContent='';id('result').hidden=true;id('call').open=false;
    id('example').hidden=wait.checked||fields.some(f=>f.value.trim());
  }
  function choose(){
    const next=radios.find(b=>b.checked)?.value==='rq';
    if(qc!==next){
      drafts.set(qc,{values:fields.map(f=>f.value),pending:wait.checked});
      qc=next;const saved=drafts.get(qc);
      fields.forEach((f,i)=>f.value=saved?.values[i]||'');
      wait.checked=!!saved?.pending;
    }
    id('filed-hint').textContent=qc?t('Québec line 478','Ligne 478 du Québec'):t('Federal line 48400','Ligne fédérale 48400');
    id('assessed-hint').textContent=qc?t('Use the notice of assessment for this return.','Utilisez l’avis de cotisation de cette déclaration.'):t('Look in the account summary on the notice of assessment.','Consultez le sommaire du compte sur votre avis de cotisation.');
    id('links-cra').hidden=qc;id('links-rq').hidden=!qc;id('years').hidden=qc;
    id('paid').disabled=wait.checked;resetOutput();
  }
  function row(label,delta){
    if(delta===null)return;
    const li=document.createElement('li'),name=document.createElement('span'),v=document.createElement('b');
    name.textContent=label;v.textContent=(delta>0?'+':delta<0?'−':'')+amount(delta);
    li.append(name,v);id('parts').append(li);
  }
  function display(){
    resetOutput();
    const [filed,notice,paid]=fields.map(f=>f.disabled?null:cents(f.value));
    const bad=[filed,notice,paid].findIndex(Number.isNaN);
    if(bad!==-1){
      id('error').textContent=t('Enter a refund amount like 1250.50 or leave the field blank.','Inscrivez un montant comme 1 250,50 ou laissez la case vide.');
      fields[bad].setAttribute('aria-invalid','true');fields[bad].focus();return;
    }
    const {first,assessment,payment,net,small}=reconcile(filed,notice,paid,wait.checked,qc);
    const agency=qc?'Revenu Québec':t('the CRA','l’ARC');
    const inspect=qc?t('Open the notice in My Account. Compare the amounts with your Québec return and look for any entries that paid down a debt.','Ouvrez l’avis dans Mon dossier. Comparez les montants à votre déclaration du Québec et cherchez une somme affectée au paiement d’une dette.'):
      t('Read the explanation of changes on your notice. Compare the assessed lines with your return and check for any amount applied to a debt.','Lisez les explications sur votre avis. Comparez les lignes avec votre déclaration et vérifiez si une somme a servi à payer une dette.');
    const track=t('Check the payment date and method with '+agency+'. If the payment was issued, match that date and amount to your bank records or cheque.','Vérifiez la date et le mode de paiement auprès de '+agency+'. Si le paiement a été fait, comparez la date et le montant à ceux du relevé bancaire ou du chèque.');
    const checkPayment=payment>0?
      t('Make sure the payment is for this year and this tax office. Check for a later notice or a payment covering more than one year.','Vérifiez l’année et l’organisme qui a fait le paiement. Cherchez un avis plus récent ou un versement pour plusieurs années.'):
      t('Match the payment date to the notice. Check your account for another payment or a credit used to pay a debt.','Comparez la date du versement à celle de l’avis. Vérifiez dans votre dossier si un autre paiement a été fait ou si un crédit a servi à régler une dette.');
    const smallNote=qc?t('Revenu Québec does not issue refunds under $2.','Revenu Québec ne verse pas les remboursements de moins de 2 $.'):
      t('The CRA generally does not issue refunds of $2 or less.','En général, l’ARC ne verse pas les remboursements de 2 $ ou moins.');
    let title,action,more='',ask='';
    if(first==='notice'){
      title=t('Start with your notice of assessment','Commencez par votre avis de cotisation');
      action=qc?t('Check My Account for your Québec notice. An accelerated refund can arrive before the notice.','Consultez votre avis dans Mon dossier. Un remboursement anticipé peut arriver avant l’avis.'):
        t('Check your return status in your CRA account. Once it’s assessed, enter the refund from the account summary on your notice.','Consultez l’état de votre déclaration dans votre compte de l’ARC. Quand l’avis sera prêt, reportez le remboursement indiqué dans le sommaire du compte.');
      more=net?t('The return and payment differ. The notice tells you whether the amount had already changed before payment.','La déclaration et le paiement diffèrent. L’avis permet de voir si le montant avait déjà changé avant le versement.'):'';
      ask=t('Has my return been assessed? Where can I find the notice and the payment date?','Ma déclaration a-t-elle été traitée? Où puis-je trouver mon avis et la date du paiement?');
    }else if(first==='assessment'){
      title=assessment<0?t('Your notice shows '+amount(assessment)+' less','Votre avis indique '+amount(assessment)+' de moins'):t('Your notice shows '+amount(assessment)+' more','Votre avis indique '+amount(assessment)+' de plus');
      action=inspect;
      more=payment?checkPayment:payment===0?t('The payment matches the notice.','Le paiement correspond à l’avis.'):wait.checked&&notice?track:'';
      ask=t('My return showed '+amount(filed)+' and the notice shows '+amount(notice)+'. Which line or account entry explains the difference?','Ma déclaration indiquait '+amount(filed)+' et mon avis indique '+amount(notice)+'. Quelle ligne ou opération explique l’écart?');
    }else if(first==='payment'){
      title=payment<0?t('You received '+amount(payment)+' less than the notice shows','Vous avez reçu '+amount(payment)+' de moins que le montant indiqué sur l’avis'):t('You received '+amount(payment)+' more than the notice shows','Vous avez reçu '+amount(payment)+' de plus que le montant indiqué sur l’avis');
      action=checkPayment;
    }else if(first==='nil'){
      title=t('Your notice shows no refund','Votre avis n’indique aucun remboursement');
      action=t('If it shows a balance owing, read the payment instructions on the notice. A zero refund alone doesn’t tell you whether you owe tax.','Si l’avis indique un solde dû, consultez les instructions de paiement. Un remboursement nul ne suffit pas pour savoir si vous devez de l’impôt.');
    }else if(paid===null){
      title=wait.checked?t('Check the payment status','Vérifiez l’état du paiement'):t('Your notice shows '+amount(notice),'Votre avis indique '+amount(notice));
      action=wait.checked?track:t('Enter the amount you received to compare it with your notice. If you’re still waiting, use the refund link below.','Inscrivez le montant reçu pour le comparer à votre avis. Si vous attendez encore, utilisez le lien de suivi ci-dessous.');
      if(wait.checked&&!qc)more=t('Check whether you asked the CRA to transfer your refund to your instalment account.','Vérifiez si vous avez demandé à l’ARC de transférer votre remboursement à vos acomptes provisionnels.');
      if(wait.checked)ask=t('My notice shows a refund of '+amount(notice)+'. When and how was it sent? Can you trace it?','Mon avis indique un remboursement de '+amount(notice)+'. Quand et comment a-t-il été envoyé? Pouvez-vous le retracer?');
    }else{
      title=first==='pair'?t('The payment matches your notice','Le versement correspond à votre avis'):t('All three amounts match','Les trois montants concordent');
      action=first==='pair'?t('Enter the refund from the return you filed to see whether it changed at assessment.','Ajoutez le remboursement de la déclaration que vous avez envoyée pour voir si le montant a changé à la cotisation.'):
       t('The refund stayed at '+amount(paid)+' from filing to payment.','Le remboursement est resté à '+amount(paid)+', de la déclaration au versement.');
    }
    if(small){
      if(first==='pending'||first==='payment'){action=smallNote;more='';}
      else more=smallNote;
    }
    if(payment)ask+=(ask?' ':'')+t('I received '+amount(paid)+' against a notice of '+amount(notice)+'. Could you check the payment history?','J’ai reçu '+amount(paid)+' alors que l’avis indique '+amount(notice)+'. Pourriez-vous vérifier l’historique des versements?');
    id('title').textContent=title;id('parts').replaceChildren();
    row(t('Return to notice','De la déclaration à l’avis'),assessment);
    row(t('Notice to payment','De l’avis au paiement'),payment);
    if(notice===null||assessment&&payment)row(t('Return to payment','De la déclaration au paiement'),net);
    id('action').textContent=action;id('more').textContent=more;id('prompt').textContent=ask;id('call').hidden=!ask;
    id('result').hidden=false;
    id('title').focus({preventScroll:true});id('title').scrollIntoView({block:'start',behavior:'instant'});
  }
  radios.forEach(r=>r.addEventListener('change',choose));
  fields.forEach(f=>{f.addEventListener('input',resetOutput);f.addEventListener('keydown',e=>{if(e.key==='Enter')display();});});
  wait.addEventListener('change',()=>{id('paid').disabled=wait.checked;resetOutput();});
  id('example').addEventListener('click',()=>{
    ['1200','1050','1050'].forEach((s,i)=>fields[i].value=s);
    display();
  });
  id('clear').addEventListener('click',()=>{
    drafts.clear();fields.forEach(f=>f.value='');wait.checked=false;id('paid').disabled=false;
    resetOutput();for(const part of ['title','parts','action','more','prompt'])id(part).replaceChildren();
    fields[0].focus();
  });
  id('run').addEventListener('click',display);
  choose();id('controls').hidden=false;
})();
