/* Calendar dates in UTC, money in integer cents. No storage, uploads or form submission. */
(() => {
  'use strict';
  const first='2024-01-02',last='2025-12-31';
  const iso=d=>d.toISOString().slice(0,10);
  function validDate(s){
    if(!/^202[45]-\d{2}-\d{2}$/.test(s)||s<first||s>last)return false;
    const day=new Date(s+'T00:00:00Z');
    return Number.isFinite(day.valueOf())&&iso(day)===s;
  }
  function cents(raw){
    let s=String(raw).trim().replace(/^\$\s*|\s*\$$/g,'');
    if(/^\d{1,3}(?:[ \u202f\u00a0]\d{3})+(?:[.,]\d{1,2})?$/.test(s))s=s.replace(/\s/g,'');
    if(/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(s))s=s.replace(/,/g,'');
    const m=/^(\d+)(?:[.,](\d{1,2}))?$/.exec(s);
    if(!m)return null;
    const result=Number(m[1])*100+Number((m[2]||'').padEnd(2,'0'));
    return Number.isSafeInteger(result)&&result>0?result:null;
  }
  // Each period is [same date one year before the exclusive end, exclusive end).
  // E.g. 2025-02-28 ends at midnight before March 1, so starts March 1, 2024.
  const windows=Array.from({length:365},(_,i)=>{
    const end=new Date(Date.UTC(2025,0,i+1)),next=new Date(Date.UTC(2025,0,i+2));
    const start=new Date(Date.UTC(next.getUTCFullYear()-1,next.getUTCMonth(),next.getUTCDate()));
    return {from:iso(start),to:iso(end),monthEnd:next.getUTCDate()===1};
  });
  const inside=(row,p)=>row.date>=p.from&&row.date<=p.to;
  function compare(rows){
    if(!rows.length)throw new RangeError('Empty receipt list');
    const payments=new Map();
    let max=0;
    for(const {date,amount} of rows){
      if(!validDate(date)||!Number.isSafeInteger(amount)||amount<=0||!Number.isSafeInteger(max+=amount))throw new RangeError('Invalid payment');
      payments.set(date,(payments.get(date)||0)+amount);
    }
    const ordered=Array.from(payments.keys()).sort(),values=[];
    let head=0,tail=0,sum=0,best=0;
    for(const [i,p] of windows.entries()){
      while(tail<ordered.length&&ordered[tail]<=p.to)sum+=payments.get(ordered[tail++]);
      while(head<tail&&ordered[head]<p.from)sum-=payments.get(ordered[head++]);
      values.push({...p,sum});
      // Prefer a month end in a tie, then the latest such period.
      if(sum>values[best].sum||(sum===values[best].sum&&(p.monthEnd||!windows[best].monthEnd)))best=i;
    }
    return {values,best,calendar:values[364].sum};
  }
  // CRA 2025 federal worksheet for line 33099, before applying the credit rate.
  function base(total,raw){
    const income=/^0+(?:[.,]00?)?$/.test(raw.trim())?0:cents(raw);
    if(income===null)return null;
    const threshold=Math.min(283400,Math.round(income*3/100));
    return {threshold,remaining:Math.max(0,total-threshold)};
  }
  if(typeof module!=='undefined')module.exports={compare,validDate,cents,inside,base};
  if(typeof document==='undefined')return;
  const root=document.getElementById('med-window');
  if(!root)return;
  const fr=root.lang.startsWith('fr'),t=(en,f)=>fr?f:en,locale=t('en-CA','fr-CA');
  const id=k=>root.querySelector('#mw-'+k),list=id('list'),slider=id('slider');
  const money=n=>(n/100).toLocaleString(locale,{style:'currency',currency:'CAD',minimumFractionDigits:n%100?2:0,maximumFractionDigits:2});
  const day=s=>new Date(s+'T00:00:00Z').toLocaleDateString(locale,{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'});
  const dateLabel=t('Date paid','Date du paiement'),amountLabel=t('Amount paid after insurance ($)','Montant après assurance ($)');
  const clearLabel=id('clear').textContent;
  let rows=[],analysis=null,demo=false;
  function make(tag,txt){
    const node=document.createElement(tag);
    if(txt)node.textContent=txt;
    return node;
  }
  function sync(){
    const filled=Array.from(list.querySelectorAll('input')).some(el=>el.value||el.validity.badInput);
    id('example').hidden=demo||filled;
    id('demo').hidden=!demo;
    id('clear').hidden=!demo&&!filled&&list.children.length===1;
    id('clear').textContent=demo?t('Use my own receipts','Utiliser mes reçus'):clearLabel;
    id('warning').textContent='';
    for(const el of list.querySelectorAll('[aria-invalid]'))el.removeAttribute('aria-invalid');
  }
  function add(date='',cost=''){
    const entry=make('div'),d=make('input'),a=make('input'),remove=make('button','×');
    entry.className='mw-grid mw-entry';
    d.type='date';d.min=first;d.max=last;d.value=date;d.autocomplete='off';
    a.type='text';a.inputMode='decimal';a.value=cost;a.autocomplete='off';a.placeholder=t('Paid ($)','Vos frais ($)');
    remove.type='button';
    entry.append(d,a,remove);list.append(entry);
    remove.addEventListener('click',()=>{
      const target=entry.nextElementSibling||entry.previousElementSibling;
      entry.remove();
      if(!target)add();
      reindex();sync();(target||list.firstElementChild).firstElementChild.focus();
    });
    reindex();sync();return d;
  }
  function reindex(){
    Array.from(list.children).forEach((r,i)=>{
      const suffix=t(', receipt ', ', reçu ')+(i+1);
      r.children[0].setAttribute('aria-label',dateLabel+suffix);
      r.children[1].setAttribute('aria-label',amountLabel+suffix);
      r.children[2].setAttribute('aria-label',t('Remove receipt ','Supprimer le reçu ')+(i+1));
    });
  }
  function error(el,msg){
    id('warning').textContent=msg;
    el.setAttribute('aria-invalid','true');el.focus();
  }
  function showBase(){
    if(!analysis)return;
    for(const k of ['own','other']){
      const field=id(k),amount=field.value.trim(),total=analysis.values[Number(slider.value)].sum,
            result=base(total,amount),out=id(k+'-result');
      out.textContent='';
      field.removeAttribute('aria-invalid');
      if(!amount)continue;
      if(!result){
        out.textContent=t('Use zero or a positive amount.','Entrez zéro ou un montant positif.');
        field.setAttribute('aria-invalid','true');continue;
      }
      const {threshold,remaining}=result;
      out.append(make('span',t('Threshold of ','Seuil de ')+money(threshold)),make('strong',money(remaining)+t(' counts',' admissibles')));
    }
  }
  id('income').addEventListener('input',showBase);
  function reset(){
    id('income').open=false;
    for(const k of ['own','other']){
      id(k).value='';id(k).removeAttribute('aria-invalid');id(k+'-result').textContent='';
    }
    demo=false;rows=[];analysis=null;list.replaceChildren();
    id('output').hidden=true;id('inputs').hidden=false;
    id('receipts').replaceChildren();id('warning').textContent='';
    slider.value='364';add().focus();
  }
  function run(){
    const input=[];
    for(const entry of list.children){
      const [d,a]=entry.children,amount=cents(a.value);
      if(!d.value&&!d.validity.badInput&&!a.value.trim())continue;
      if(!validDate(d.value))return error(d,t('Use a payment date from January 2, 2024 to December 31, 2025.','Indiquez une date de paiement du 2 janvier 2024 au 31 décembre 2025.'));
      if(!amount)return error(a,t('Enter a positive amount, like 125.50.','Inscrivez un montant positif, par exemple 125,50.'));
      input.push({date:d.value,amount});
    }
    if(!input.length)return error(list.querySelector('input'),t('Add a receipt or try the example.','Ajoutez un reçu ou essayez l’exemple.'));
    rows=input.sort((a,b)=>a.date.localeCompare(b.date));
    try{analysis=compare(rows);}catch(e){return error(list.querySelector('input[type=text]'),t('Check the amounts. The total is too large.','Vérifiez les montants. Le total est trop élevé.'));}
    id('dup').hidden=new Set(rows.map(r=>r.date+'/'+r.amount)).size===rows.length;
    id('inputs').hidden=true;id('example').hidden=true;id('output').hidden=false;
    id('again').textContent=demo?t('Use my own receipts','Utiliser mes reçus'):t('Edit receipts','Modifier les reçus');
    slider.value=String(analysis.best);
    id('receipts').replaceChildren();
    for(const item of rows){
      const li=make('li');li.append(make('span',day(item.date)),make('strong',money(item.amount)),make('span'));
      id('receipts').append(li);
    }
    show();id('title').focus();id('report').scrollIntoView({block:'start',behavior:'instant'});
  }
  function show(){
    const {values,best,calendar}=analysis,p=values[Number(slider.value)];
    const top=values[best].sum,delta=p.sum-calendar,isBest=p.sum===top;
    const range=day(p.from)+t(' to ',' au ')+day(p.to);
    id('title').textContent=(demo?t('Example · ','Exemple · '):'')+(isBest?t('Highest receipt total','Total le plus élevé'):t('Your selected period','Période choisie'));
    id('period').textContent=range;
    slider.setAttribute('aria-valuetext',range+', '+money(p.sum));
    id('total-label').textContent=t('Selected 12 months','Période de 12 mois');
    id('total').textContent=money(p.sum);
    id('calendar').textContent=money(calendar);
    id('bar').max=top;id('bar').value=p.sum;
    id('calendar-bar').max=top;id('calendar-bar').value=calendar;
    id('delta').textContent=delta===0?t('Same total as the calendar year.','Même total que pour l’année civile.'):
      money(Math.abs(delta))+(delta>0?t(' more in expenses than in 2025 alone.',' de frais de plus qu’en 2025 seulement.'):t(' less in expenses than in 2025 alone.',' de frais de moins qu’en 2025 seulement.'));
    id('best').hidden=Number(slider.value)===best;
    const amount=money(p.sum);
    id('next').textContent=p.sum?t('Use '+amount+' on federal line 33099 if you choose these dates. Your software then subtracts the income threshold to calculate the credit.','Si vous retenez ces dates, inscrivez '+amount+' à la ligne 33099 de votre déclaration fédérale. Votre logiciel soustraira ensuite le seuil lié au revenu pour calculer le crédit.'):t('No receipts fall in this period.','Aucun reçu pendant cette période.');
    let count=0;
    rows.forEach((r,i)=>{
      const used=inside(r,p),li=id('receipts').children[i];
      li.classList.toggle('mw-outside',!used);
      if(used)count++;
      li.lastElementChild.textContent=used?t('Included','Inclus'):t('Outside dates','Hors période');
    });
    showBase();
    id('count').textContent=t('Receipts included','Reçus inclus')+' · '+count+' / '+rows.length;
  }
  list.addEventListener('input',sync);
  list.addEventListener('keydown',ev=>{
    if(ev.key==='Enter'&&ev.target.type==='text'){ev.preventDefault();run();}
  });
  id('example').addEventListener('click',()=>{
    demo=true;list.replaceChildren();add('2024-11-01','1500');add('2025-01-10','1200');add('2025-12-20','200');run();
  });
  id('clear').addEventListener('click',reset);
  id('add').addEventListener('click',()=>add().focus());
  id('go').addEventListener('click',run);
  slider.addEventListener('input',show);
  id('best').addEventListener('click',()=>{slider.value=String(analysis.best);show();slider.focus();});
  id('again').addEventListener('click',()=>{
    if(demo)return reset();
    id('output').hidden=true;id('inputs').hidden=false;sync();list.querySelector('input').focus();
  });
  add();id('app').hidden=false;
})();
