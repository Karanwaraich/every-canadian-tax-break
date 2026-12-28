/* Calendar days in the visitor's time zone. No time, identifier or tax data
   enters the URL. All links are copied from the static, translated guide. */
(() => {
  'use strict';
  const day = 86400000;
  function isoToday(date) {
    return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  }
  function followUp(office,stage,method,raw,today,fr) {
    const t=(a,b)=>fr?b:a, rq=office==='rq', help=rq?'contact':'refund';
    const label=ms=>new Intl.DateTimeFormat(fr?'fr-CA':'en-CA',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}).format(ms);
    const result=(title,text,link=office,extra='')=>({title,text,link,extra});
    if(stage==='missing')return result(t('Check before you file again','Vérifiez avant de renvoyer la déclaration'),
      t('Look in your software’s filing history or ask your preparer for proof of acceptance. If you mailed it, check delivery and the status in your tax account.',
        'Consultez l’historique du logiciel ou demandez la preuve de transmission à la personne qui a fait vos impôts. Pour un envoi postal, vérifiez la livraison et votre dossier fiscal.'),'confirm');
    if(stage==='review')return result(t('Check the deadline in the letter','Repérez la date limite dans la lettre'),
      t('Read the request in your account. Send the documents the way the letter specifies, include its reference number and keep your receipt.',
        'Consultez la demande dans votre dossier. Suivez les consignes de la lettre, indiquez le numéro de référence et gardez votre preuve d’envoi.'));
    if(stage==='assessed')return result(t('Look for the refund on your notice','Vérifiez le remboursement sur votre avis'),
      t('Compare the amount with your return. Check for an explanation of changes or a payment applied to a debt. If the notice shows a payment, look for the issue date and payment method.',
        'Comparez le montant à votre déclaration. Cherchez une modification ou une somme appliquée à une dette. Si le paiement est indiqué, vérifiez sa date et son mode de versement.'),'compare',
      rq?t('Revenu Québec does not issue refunds under $2.','Revenu Québec ne verse pas les remboursements de moins de 2 $.'):'');
    if(stage==='amount')return result(t('Find where the amount changed','Repérez où le montant a changé'),
      t('Use the refund on your return, the amount on your notice and the deposit for the same tax year and tax office.',
        'Prenez le remboursement demandé, le montant sur votre avis et le dépôt pour la même année et la même administration fiscale.'),'compare');
    if(stage==='bank')return result(t('Check the payment date and account','Vérifiez la date et le compte du dépôt'),
      t('If the payment date has passed, check with your bank. Still missing? Ask the tax office to trace the deposit. Have the date, amount and assessment handy.',
        'Si la date du versement est passée, vérifiez auprès de votre banque. Toujours rien? Demandez à l’administration fiscale de retracer le dépôt. Ayez la date, le montant et l’avis en main.'),help,
      rq?'':t('The CRA uses the banking details it had when you filed. If you changed banks later, check the old account too.',
               'L’ARC utilise les coordonnées bancaires au moment de l’envoi de la déclaration. Si vous avez changé de banque depuis, vérifiez aussi l’ancien compte.'));
    if(stage==='mail')return result(t('Confirm the mailing address','Vérifiez l’adresse postale'),
      rq?t('Check the issue date and address in your file. If the cheque is missing, ask Revenu Québec what it needs to replace it.',
           'Vérifiez la date d’émission et l’adresse au dossier. Si le chèque est introuvable, demandez à Revenu Québec comment le faire remplacer.')
        :t('If you lost your cheque or it was stolen, call the CRA. For uncashed cheques at least six months old, you can also request a replacement in your CRA account.',
           'En cas de perte ou de vol, appelez l’ARC. Pour un chèque non encaissé datant d’au moins six mois, vous pouvez aussi demander un remplacement dans votre compte de l’ARC.'),rq?'contact':'cheque');
    const late=()=>result(t('Check the status in your account','Vérifiez l’état du traitement dans votre dossier'),
      t('Open your 2025 return and look for a request for information. Late returns or several years filed together can take longer. Check each year separately.',
        'Ouvrez votre déclaration de 2025 et vérifiez si on vous demande des renseignements. Le traitement peut être plus long en cas de retard ou d’envoi de plusieurs déclarations. Vérifiez chaque année séparément.'));
    if(method==='other')return late();
    const days=rq?(method==='paper'?28:14):({online:14,paper:84,abroad:112})[method];
    const duration=rq?t(days+' days',days+' jours'):t(days/7+' weeks',days/7+' semaines');
    const basis=rq?t('for a return with no errors','pour une déclaration sans erreur'):t('from receipt of an on-time return','après réception d’une déclaration envoyée à temps');
    if(!raw)return result(t('Usual wait of '+duration,'Délai habituel de '+duration),
      t('That’s the target '+basis+'. Look for a received date or a notice in your account.','C’est le délai visé '+basis+'. Cherchez une date de réception ou un avis dans votre dossier.'));
    const date=Date.parse(raw+'T00:00:00Z'), now=Date.parse(today+'T00:00:00Z');
    if(!/^2026-\d{2}-\d{2}$/.test(raw)||!Number.isFinite(date)||new Date(date).toISOString().slice(0,10)!==raw||date>now)
      return {error:t('Use a real date in 2026, no later than today.','Entrez une date valide de 2026, au plus tard aujourd’hui.')};
    if(method==='online'&&raw<'2026-02-23')return {error:t('Online filing for 2025 opened on February 23, 2026. Check the date on your confirmation.','La transmission par Internet pour 2025 a commencé le 23 février 2026. Vérifiez la date de confirmation.')};
    if(!rq&&raw>'2026-06-15')return late();
    const early=rq&&raw<'2026-03-01',target=date+days*day;
    let note='';
    if(rq){
      if(raw<='2026-03-31')note=t('Revenu Québec asks you to wait until early April 2026 before calling.','Revenu Québec demande d’attendre début avril 2026 avant de téléphoner.');
      else{
        const call=label(date+28*day);
        note=t('For a status call, Revenu Québec asks you to wait four weeks, until '+call+'.','Pour un suivi téléphonique, Revenu Québec demande d’attendre quatre semaines, soit jusqu’au '+call+'.');
      }
    }else if(raw>'2026-04-30'){
      note=t('Only use this estimate if the CRA received your return by your own filing deadline. If you filed late, check your account instead.',
        'Utilisez cette estimation seulement si l’ARC a reçu votre déclaration dans le délai qui s’applique à vous. En cas de retard, consultez votre dossier.');
    }
    if(early)return result(t('Processing starts in early March','Le traitement commence début mars'),
      t('An early return can sit in the queue until March. Check your Québec account for the actual status.',
        'Une déclaration envoyée tôt peut rester en attente jusqu’en mars. Vérifiez l’état du traitement dans votre dossier du Québec.'),office,note);
    const benchmark=t('The target is '+duration+' '+basis+'.','Le délai visé est de '+duration+' '+basis+'.');
    const passed=now>=target;
    const title=passed?t('Check your account now','Vérifiez votre dossier maintenant'):t('Check again around '+label(target),'Vérifiez de nouveau vers le '+label(target));
    const text=passed?t('You reached that point on '+label(target)+'. Look for an assessment or a request for documents before calling.',
                        'Ce délai est atteint depuis le '+label(target)+'. Cherchez un avis de cotisation ou une demande de documents avant de téléphoner.')
                     :t('The actual deposit or cheque can arrive later.','Le dépôt ou le chèque peut arriver plus tard.');
    return result(title,benchmark+' '+text,office,note);
  }
  if(typeof module!=='undefined')module.exports={followUp,isoToday};
  if(typeof document==='undefined')return;
  const get=id=>document.getElementById('rt-'+id);
  const panel=get('panel');
  if(!panel)return;
  const fr=panel.lang.startsWith('fr'),t=(en,f)=>fr?f:en;
  const stage=get('stage'),method=get('method'),date=get('date'),rq=get('rq'),cra=get('cra');
  const clear=()=>{
    get('result').hidden=true;
    get('error').textContent='';
    date.removeAttribute('aria-invalid');
  };
  function update(){
    clear();
    get('timing').hidden=stage.value!=='pending';
    get('international').disabled=get('international').hidden=rq.checked;
    if(rq.checked&&method.value==='abroad')method.value='online';
    get('calendar').hidden=method.value==='other';
    get('date-label').textContent=method.value==='online'?t('Date accepted online','Date de confirmation en ligne'):
        rq.checked?t('Date you mailed it','Date de l’envoi postal'):t('Date the CRA received it','Date de réception par l’ARC');
    get('hint').textContent=method.value!=='online'&&!rq.checked?t('Use the delivery date. If you only know the mailing date, leave this blank.',
         'Utilisez la date de livraison. Si vous connaissez seulement la date d’envoi, laissez la case vide.'):t('Leave blank if you’re unsure.','En cas de doute, laissez la case vide.');
    date.min=method.value==='online'?'2026-02-23':'2026-01-01';
    const today=isoToday(new Date());
    date.max=today<'2026-12-31'?today:'2026-12-31';
  }
  for(const el of [cra,rq,method])el.addEventListener('change',()=>{date.value='';update();});
  stage.addEventListener('change',update);
  date.addEventListener('input',clear);
  date.addEventListener('change',clear);
  get('reset').addEventListener('click',()=>{
    cra.checked=true;rq.checked=false;stage.value='pending';method.value='online';date.value='';update();cra.focus();
  });
  get('run').addEventListener('click',()=>{
    clear();
    const raw=date.validity?.badInput?'invalid':date.value;
    const result=followUp(rq.checked?'rq':'cra',stage.value,method.value,raw,isoToday(new Date()),fr);
    if(result.error){get('error').textContent=result.error;date.setAttribute('aria-invalid','true');date.focus();return;}
    get('heading').textContent=result.title;
    get('advice').textContent=result.text;
    get('when').textContent=result.extra;
    get('when').hidden=!result.extra;
    const source=get('link-'+result.link),link=document.createElement('a');
    link.href=source.href;link.textContent=source.textContent;
    get('next').replaceChildren(link);
    get('result').hidden=false;
    get('heading').focus();
  });
  update();get('check').hidden=false;
})();
