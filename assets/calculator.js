/* A comparison of two alternatives. Never sends or stores entered amounts. */
(()=>{
 const api=(amount,rate,year,quebec=false,available=null)=>{
  if(!Number.isFinite(amount)||amount<0||amount>1e8||!Number.isFinite(rate)||rate<0||rate>100||!['2025','2026'].includes(String(year))||available!==null&&(!Number.isFinite(available)||available<0||available>1e8))return null;
  const federal=String(year)==='2025'?14.5:14,adjust=quebec?.835:1;
  // Inputs accept cents and hundredths of one percentage point. Keep the
  // half-cent decision in integer arithmetic (e.g. $121.075 rounds to $121.08).
  const scaled=v=>BigInt(Math.round(v*100)),round=(v,den)=>Number((v+den/2n)/den)/100;
  const principal=scaled(amount),fed=BigInt(Math.round(federal*100));
  let nominal=principal*fed;if(available!==null&&scaled(available)*10000n<nominal)nominal=scaled(available)*10000n;
  return {deduction:amount*rate/100,credit:Math.min(amount*federal/100,available??Infinity)*adjust,federal,adjust,
   displayDeduction:round(principal*scaled(rate),10000n),displayCredit:round(nominal*(quebec?835n:1000n),10000000n)};

 };
 const cents=(amount,rate,result)=>amount>0&&result?{ded:rate,credit:Math.min(100,Math.max(0,result.credit*100/amount))}:null;
 // Accept currency symbols and Canadian, French and English digit grouping. Retain cents.
 const parse=(raw,fr=false,percent=false)=>{
   if(typeof raw!=='string'||raw.length>32)return NaN;
   let s=raw.trim();s=percent?s.replace(/\s*%\s*$/,''):s.replace(/^(?:CAD\s*\$?|CA\$|\$)\s*|\s*(?:\$\s*(?:CAD?)?|CAD)$/ig,'');s=s.trim().replace(/[\u00a0\u202f]/g,' ');
   if(/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(s))s=s.replace(/,/g,'');
   else if(/^\d{1,3}(?: \d{3})+(?:[.,]\d{1,2})?$/.test(s))s=s.replace(/ /g,'').replace(',','.');
   else if(fr&&/^(?:\d+|),\d{1,2}$/.test(s))s=s.replace(',','.');
   return /^(?:\d+|\d*\.\d{1,2})$/.test(s)?Number(s):NaN;
 };
 if(typeof module!=='undefined'&&module.exports)module.exports={compare:api,cents,parse};
 if(typeof document==='undefined')return;
 const by=id=>document.getElementById(id),f=by('compare');if(!f)return;
 const fr=document.documentElement?.lang?.startsWith('fr')||false,t=(en,fc)=>fr?fc:en;
 const nf=(n,opt={})=>new Intl.NumberFormat(fr?'fr-CA':'en-CA',opt).format(n);
 const money=n=>nf(n,{style:'currency',currency:'CAD',minimumFractionDigits:n%1===0?0:2,maximumFractionDigits:2});
 const fmt=n=>nf(n,{maximumFractionDigits:2}),perc=n=>fmt(n)+t('%',' %'),cent=n=>fmt(n)+t('¢',' ¢');
 const value=(id,percent=false)=>parse(by(id).value,fr,percent);
 let last=null;
 function update(){
  const n=value('eligible'),m=value('marginal',true),fix=by('cavailable'),cap=fix.value.trim()===''&&!fix.validity?.badInput?null:value('cavailable');
  const r=api(n,m,by('ctaxyear').value,by('cqc').checked,cap);last=r;
  for(const [id,ok] of [['eligible',Number.isFinite(n)&&n>=0&&n<=1e8],['marginal',Number.isFinite(m)&&m>=0&&m<=100],['cavailable',cap===null||Number.isFinite(cap)&&cap>=0&&cap<=1e8]]){if(by(id).setAttribute)by(id).setAttribute('aria-invalid',String(!ok));}
  by('dedout').textContent=r?money(r.displayDeduction):'—';by('credout').textContent=r?money(r.displayCredit):'—';
  const cv=by('cv-status');
  if(cv){
   const share=cents(n,m,r);
   for(const k of ['ded','credit']){
    by('cv-'+k).textContent=share?cent(share[k]):'—';
    by('cv-'+k+'-arc').setAttribute('stroke-dasharray',(share?share[k]:0)+' 100');
   }
   cv.textContent=!share?(r?t('Enter an amount above $0 to compare the saving on each dollar.','Entrez un montant supérieur à 0 $ pour comparer l’économie par dollar.'):t('Check the amounts above to compare the saving on each dollar.','Vérifiez les montants ci-dessus pour comparer l’économie par dollar.')):
    t('Using the '+perc(m)+' tax rate you entered, each $1 taken off your income saves '+cent(share.ded)+'. For '+by('ctaxyear').value+', the federal credit saves about '+cent(share.credit)+' per eligible dollar on this claim'+(by('cqc').checked?' after Quebec’s federal tax adjustment':' outside Quebec')+(cap!==null?' with the federal tax available that you entered.':' if you owe enough tax.'),
    'Au taux de '+perc(m)+', chaque dollar déduit de votre revenu réduit votre impôt de '+cent(share.ded)+'. Pour '+by('ctaxyear').value+', le crédit fédéral donne environ '+cent(share.credit)+' par dollar admissible'+(by('cqc').checked?' après l’abattement du Québec':' à l’extérieur du Québec')+(cap!==null?', compte tenu de l’impôt fédéral restant que vous avez indiqué.':', si vous avez assez d’impôt à payer.'));
  }
  by('dedformula').textContent=r?money(n)+' × '+perc(m):t('Check the eligible amount, tax rate and remaining federal tax.','Vérifiez le montant admissible, le taux et l’impôt fédéral restant.');
  by('credformula').textContent=r?(cap!==null?t('Lower of ','Le moindre de ')+money(cap)+t(' and (',' et (')+money(n)+' × '+perc(r.federal)+')':money(n)+' × '+perc(r.federal))+(r.adjust!==1?t(', then × 83.5%',', puis × 83,5 %'):''):'';
  if(by('compare-save'))by('compare-save').disabled=!r;
  if(by('compare-feedback'))by('compare-feedback').textContent='';
 }
 f.querySelectorAll('[data-compare-control]').forEach(x=>x.disabled=false);
 const qc=by('cqc');let hasShared=false;
 if(typeof window!=='undefined'){
  const p=new URLSearchParams(location.hash.slice(1));for(const id of ['eligible','marginal','ctaxyear','cavailable'])if(p.has(id)&&p.get(id).length<=32){const input=by(id);if(id!=='ctaxyear'||['2025','2026'].includes(p.get(id)))input.value=p.get(id);}
  window.ECTBSavedTools?.clearLegacyAddress?.();
  hasShared=p.has('qc');
  if(hasShared)qc.checked=p.get('qc')==='1';else if(window.ReaderProvince?.get)qc.checked=window.ReaderProvince.get()==='Quebec';
  document.addEventListener('readerprovincechange',()=>{qc.checked=window.ReaderProvince?.get?.()==='Quebec';update();});
 }
 const actions=by('compare-save')?.parentElement;
 if(actions){
  actions.hidden=false;
  by('compare-save').addEventListener('click',()=>{if(!last)return;
   const d=last.displayDeduction,c=last.displayCredit,en=n=>new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD'}).format(n),fc=n=>new Intl.NumberFormat('fr-CA',{style:'currency',currency:'CAD'}).format(n);
   const ok=window.ECTBSavedTools?.save({tool:'compare',title:{en:'Deduction or tax credit?',fr:'Déduction ou crédit d’impôt?'},label:{en:'Estimated tax saved',fr:'Économie d’impôt estimée'},path:{en:'/compare/',fr:'/fr/comparer/'},text:{en:'Deduction '+en(d)+' · credit '+en(c),fr:'Déduction '+fc(d)+' · crédit '+fc(c)}});
   const el=by('compare-feedback');el.textContent=ok?t('Comparison saved in this browser. ','Comparaison enregistrée dans ce navigateur. '):t('This browser could not save the comparison.','Ce navigateur n’a pas pu enregistrer la comparaison.');
   if(ok){const l=document.createElement('a');l.href=fr?'../favoris/':'../saved/';l.textContent=t('See saved estimates','Voir les estimations enregistrées');el.append(l);}
  });
 }
 f.addEventListener('input',update);f.addEventListener('change',update);f.addEventListener('submit',e=>e.preventDefault());update();
})();
