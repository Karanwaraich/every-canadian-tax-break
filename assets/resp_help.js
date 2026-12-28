(() => {
  'use strict';
  function cents(raw) {
    let v=String(raw).trim().replace(/^\$\s*|\s*\$$/,'');
    if(/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(v))v=v.replace(/,/g,'');
    if(!/^(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?:[.,]\d{1,2})?$/.test(v))return null;
    const [n,f='']=v.replace(/\s/g,'').split(/[.,]/);
    const value=Number(n)*100+Number(f.padEnd(2,'0'));
    return Number.isSafeInteger(value)&&value<=99999999999?value:null;
  }
  function breakdown(original,eap){
    const a=cents(original),b=cents(eap);
    if(a===null||b===null)return {error:'amount',bad:[a===null,b===null]};
    if(!a&&!b)return {error:'zero',bad:[true,true]};
    return {total:a+b,returned:a,income:b};
  }
  if(typeof module!=='undefined')module.exports=breakdown;
  if(typeof document==='undefined')return;
  const el=name=>document.getElementById('resp-'+name);
  if(!el('tax'))return;
  const fr=document.documentElement.lang.startsWith('fr');
  const say=(a,b)=>fr?b:a;
  const format=n=>new Intl.NumberFormat(fr?'fr-CA':'en-CA',{style:'currency',currency:'CAD',minimumFractionDigits:n%100?2:0}).format(n/100);
  const inputs=[el('original'),el('eap')],editor=el('editor'),button=el('edit'),err=el('error');
  const buttonLabel=button.textContent;
  function render(){
    const example=editor.hidden;
    const values=example?['4000','2000']:inputs.map(input=>input.value);
    const result=breakdown(...values);
    inputs.forEach((input,i)=>input.setAttribute('aria-invalid',String(!!result.bad?.[i])));
    el('breakdown').hidden=!!result.error;
    err.hidden=!result.error;
    if(result.error){
      err.textContent=result.error==='zero'?
        say('Enter a withdrawal greater than zero.', 'Le montant du retrait doit dépasser zéro.') :
        say('Enter both amounts in dollars, using 0 for a part you didn’t receive. Use at most two decimal places.', 'Entrez les deux montants en dollars, avec au plus deux décimales. Inscrivez 0 pour une part que vous n’avez pas reçue.');
      return;
    }
    err.textContent='';
    el('scenario').textContent=example?say('Example withdrawal','Exemple de retrait'):say('Total withdrawal','Retrait total');
    for(const key of ['total','returned','income'])el(key).textContent=format(result[key]);
    el('share').style.width=(100*result.returned/result.total)+'%';
  }
  button.addEventListener('click',()=>{
    editor.hidden=!editor.hidden;
    for(const input of inputs)input.value='';
    button.setAttribute('aria-expanded',String(!editor.hidden));
    button.textContent=editor.hidden?buttonLabel:say('Restore example','Revoir l’exemple');
    if(editor.hidden){render();return;}
    el('breakdown').hidden=true;
    err.hidden=true;
    inputs[0].focus();
  });
  inputs.forEach(input=>input.addEventListener('input',render));
  button.hidden=false;
})();
