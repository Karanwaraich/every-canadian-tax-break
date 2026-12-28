// Compare one employer's slips. All arithmetic uses integer cents. Blank is different from zero.
(() => {
  'use strict';
  const pairs=[['14','A','10100'],['A','14','101'],['22','E','43700'],['E','22','451']];
  function cents(raw){
    let s=String(raw).trim().replace(/^\$\s*|\s*\$$/g,'');
    if(/^\d{1,3}(?:[ \u202f\u00a0]\d{3})+(?:[.,]\d{1,2})?$/.test(s))s=s.replace(/\s/g,'');
    if(/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(s))s=s.replace(/,/g,'');
    const m=/^(\d{1,11})(?:[.,](\d{1,2}))?$/.exec(s);
    return m?Number(m[1])*100+Number((m[2]||'').padEnd(2,'0')):null;
  }
  function compare(slip,entered={}){
    const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<1e13;
    if(!valid(slip['14'])||!valid(slip.A)||[...Object.values(slip),...Object.values(entered)].some(n=>!valid(n)))throw new RangeError('Invalid amount');
    const gap=slip.A-slip['14'],j=slip.J||0;
    const reason=j>slip.A?'verify':!gap?'same':!j?'check':gap===j?'health':'other';
    const lines=[];
    for(const [code,alt,line] of pairs){
      if(entered[line]===undefined)continue;
      const value=entered[line],expected=slip[code],second=slip[alt];
      if(expected===undefined)throw new RangeError('Missing box '+code);
      let issue='different';
      if(value===expected)issue='match';
      else if(value===0)issue='missing';
      else if(value===second)issue='swapped';
      else if(value===expected+second)issue='combined';
      else if(code==='A'&&j&&value===expected+j)issue='extraJ';
      else if(value===2*expected)issue='doubled';
      lines.push({code,line,expected,issue,difference:value-expected});
    }
    return {gap,reason,remainder:gap-j,lines};
  }
  if(typeof module!=='undefined')module.exports={cents,compare};
  if(typeof document==='undefined')return;
  const root=document.getElementById('qc-pair');if(!root)return;
  const fr=document.documentElement.lang.startsWith('fr'),t=(a,b)=>fr?b:a;
  const id=k=>root.querySelector('#qp-'+k),fields=[...root.querySelectorAll('input')];
  const money=n=>(Math.abs(n)/100).toLocaleString(t('en-CA','fr-CA'),{style:'currency',currency:'CAD',minimumFractionDigits:n%100?2:0,maximumFractionDigits:2});
  const name=code=>t('box ','la case ')+code+t(' on the ',' du ')+(/^\d+$/.test(code)?'T4':t('RL-1','relevé 1'));
  const make=(tag,txt)=>{const node=document.createElement(tag);node.textContent=txt;return node;};
  let demo=false;
  function reset(){
    id('results').hidden=true;id('error').textContent='';
    fields.forEach(f=>f.removeAttribute('aria-invalid'));
    for(const [c] of pairs){const el=id('value-'+c);el.hidden=true;el.textContent='';}
  }
  function error(input,text){
    const fold=input.closest('details');if(fold)fold.open=true;
    input.setAttribute('aria-invalid','true');
    id('error').textContent=input.getAttribute('aria-label')+' — '+text;
    input.focus();
  }
  function display(){
    reset();
    const slip={},entered={};
    for(const field of fields){
      const val=field.value.trim(),k=field.dataset.slip||field.dataset.return;
      if(!val&&k!=='14'&&k!=='A')continue;
      const n=cents(val);
      if(n===null)return error(field,t('Enter an amount like 50000 or 50000.25.','Inscrivez un montant comme 50 000 ou 50 000,25.'));
      (field.dataset.slip?slip:entered)[k]=n;
    }
    for(const [code,,line] of pairs){
      if(entered[line]!==undefined&&slip[code]===undefined)return error(id(code),t('Add this amount to check line '+line+'. Enter 0 if the box is empty.','Inscrivez ce montant pour vérifier la ligne '+line+'. Inscrivez 0 si la case est vide.'));
    }
    const {gap,reason,remainder,lines}=compare(slip,entered);
    for(const [code] of pairs){
      if(slip[code]===undefined)continue;
      const el=id('value-'+code);el.textContent=money(slip[code]);el.hidden=false;
    }
    const headline=gap>0?t('Box A is '+money(gap)+' higher','La case A dépasse la case 14 de '+money(gap)):
      gap<0?t('Box 14 is '+money(gap)+' higher','La case 14 dépasse la case A de '+money(gap)):
      t('The two income amounts match','Les deux revenus sont identiques');
    const guide={
      same:t('Use the amount once on each return. If you imported a slip, check that it appears only once.','Inscrivez le montant une seule fois par déclaration. Si vous avez importé un feuillet, vérifiez qu’il n’apparaît qu’une fois.'),
      health:t('The difference matches box J exactly. This often happens when your employer pays for health coverage. Keep each slip’s amount as printed. Box A already includes box J.','L’écart correspond exactement à la case J. C’est fréquent quand l’employeur paie une assurance maladie. Gardez le montant indiqué sur chaque feuillet. La case A comprend déjà la case J.'),
      check:t('Keep the amounts as printed. Check box J for employer-paid health coverage. If it’s empty, confirm the employer and year on both slips and ask payroll what explains the difference.','Gardez les montants indiqués. Vérifiez la case J pour l’assurance maladie payée par l’employeur. Si elle est vide, vérifiez l’employeur et l’année sur les deux feuillets, puis demandez une explication au service de la paie.'),
      verify:t('Box J is larger than box A. Check the decimal points and make sure the slips cover the same job. Ask payroll to confirm both amounts.','La case J dépasse la case A. Vérifiez les décimales et assurez-vous que les feuillets visent le même emploi. Demandez au service de la paie de confirmer les deux montants.'),
      other:t('Box J alone doesn’t explain the difference. After subtracting it from box A, the remaining gap is '+money(remainder)+'. Keep the original amounts and ask payroll which other adjustments apply.','La case J n’explique pas tout. Une fois ce montant soustrait de la case A, il reste un écart de '+money(remainder)+'. Gardez les montants d’origine et demandez au service de la paie quels autres ajustements s’appliquent.')
    };
    id('heading').textContent=headline;id('insurance').textContent=guide[reason];
    const list=id('findings');list.replaceChildren();
    const count=lines.filter(x=>x.issue!=='match').length;
    id('checked').hidden=!lines.length;
    id('status').textContent=count?(count===1?t('1 line to check','1 ligne à vérifier'):t(count+' lines to check',count+' lignes à vérifier')):t('The lines you entered match the slips','Les lignes saisies correspondent aux feuillets');
    for(const r of lines.filter(r=>r.issue!=='match')){
      const li=make('li',''),num=(t('Line ','Ligne ')+r.line);
      const label=['14','22'].includes(r.code)?t('Federal','Fédéral'):'Québec';
      li.append(make('b',label+' · '+num));
      const hints={
        combined:t('This looks like the sum of both slips. Check for a second entry.','Ce montant semble additionner les deux feuillets. Vérifiez si vous avez inscrit le même revenu ou la même retenue deux fois.'),
        doubled:t('This is twice the slip amount. Check whether you imported and typed the same slip.','Ce montant est le double de celui du feuillet. Vérifiez si vous l’avez importé puis saisi à la main.'),
        swapped:t('This matches the other slip. Check whether the amounts were switched.','Ce montant vient peut-être de l’autre feuillet. Vérifiez si les montants sont inversés.'),
        missing:t('This amount looks missing. Check the slip in your software.','Le montant semble absent. Vérifiez le feuillet dans votre logiciel.'),
        extraJ:t('Box J appears to have been added twice. Box A already includes it.','La case J semble avoir été comptée deux fois. La case A la comprend déjà.'),
        different:t('The difference is '+money(r.difference)+'. Check your entry and any other slips or adjustments on this line.','L’écart est de '+money(r.difference)+'. Vérifiez votre saisie et les autres feuillets ou ajustements à cette ligne.')
      };
      const hint=hints[r.issue]+t(' Compare with ',' Comparez avec ');
      li.append(make('p',hint+name(r.code)+' ('+money(r.expected)+').'));list.append(li);
    }
    id('demo').hidden=!demo;id('results').hidden=false;
    id('heading').focus({preventScroll:true});id('results').scrollIntoView({behavior:'instant',block:'start'});
  }
  for(const f of fields){
    f.addEventListener('input',()=>{demo=false;reset();});
    f.addEventListener('keydown',e=>{if(e.key==='Enter')display();});
  }
  id('compare').addEventListener('click',display);
  function clear(){
    fields.forEach(f=>f.value='');demo=false;reset();
    id('taxes').open=false;id('returns').open=false;id('copied').textContent='';
  }
  id('clear').addEventListener('click',()=>{clear();id('14').focus();});
  id('example').addEventListener('click',()=>{
    if(!demo&&fields.some(f=>f.value.trim())&&!window.confirm(t('Replace your amounts with the example?','Remplacer vos montants par ceux de l’exemple?')))return;
    clear();
    for(const [key,n] of Object.entries({'14':50000,A:51200,J:1200,'22':3800,E:4400,'10100':101200,'101':51200,'43700':3800,'451':4400}))id(key).value=String(n);
    demo=true;id('taxes').open=true;id('returns').open=true;display();
  });
  id('copy').addEventListener('click',async()=>{
    try{
      await navigator.clipboard.writeText(id('text').textContent);id('copied').textContent=t('Message copied.','Message copié.');
    }catch{
      const range=document.createRange();range.selectNodeContents(id('text'));
      const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
      id('copied').textContent=t('Copy the selected message.','Copiez le message sélectionné.');
    }
  });
  id('copy').hidden=false;id('fields').hidden=false;
})();
