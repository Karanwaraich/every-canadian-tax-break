(() => {
  'use strict';
  const day=86400000;
  // Count the start as day 1. Use civil dates throughout, even across DST.
  function check(start,reg,fr){
    const t=(en,f)=>fr?f:en;
    const first=Date.parse(start+'T00:00:00Z');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(start)||!Number.isFinite(first)||new Date(first).toISOString().slice(0,10)!==start||start<'1900-01-01'||start>'2026-12-31'){
      return {error:t('Enter the date care started, on or before December 31, 2026.','Inscrivez la date de début des soins, au plus tard le 31 décembre 2026.')};
    }
    const end=Date.UTC(2026,11,31),days=(end-first)/day+1,day91=first+90*day;
    const label=new Intl.DateTimeFormat(fr?'fr-CA':'en-CA',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'}).format(day91);
    const title=t('Day 91 falls on '+label,'Le 91ᵉ jour tombe le '+label);
    const dateCount=t('That gives you '+days+(days===1?' day':' days')+' by December 31, 2026. ',
                      'Au 31 décembre 2026, cela donne '+days+(days===1?' jour. ':' jours. '));
    let text;
    if(days<90){
      text=dateCount+t('Check the 2027 return if care continues. Your count carries over into January.',
                       'Si les soins se poursuivent, vérifiez la déclaration de 2027. Le compte se poursuit en janvier.');
    }else if(days===90){
      text=dateCount+t('Manitoba’s form asks for more than 90 days. The CRA’s 2025 guide says at least 90. Check with Manitoba Finance at 1-800-782-0771 before claiming for 2026.',
                       'Le formulaire du Manitoba exige plus de 90 jours. Le guide de l’ARC de 2025 indique au moins 90 jours. Vérifiez auprès de Finances Manitoba au 1 800 782-0771 avant de demander le crédit pour 2026.');
    }else if((reg==='old'&&start>'2023-12-31')||(/^202[456]$/.test(reg)&&reg<start.slice(0,4))){
      text=t('Your registration predates the care you entered. Check the start date and the tax year on your form for this person.',
             'Votre inscription précède les soins indiqués. Vérifiez la date de début et l’année du formulaire pour cette personne.');
    }else if(/^202[456]$/.test(reg)){
      text=t('A registration for '+reg+' can cover 2026 if care continues. Renew for '+(+reg+3)+' if you keep providing care. Check the remaining conditions before you claim on MB479.',
             'Une inscription pour '+reg+' peut couvrir 2026 si les soins se poursuivent. Renouvelez-la pour '+(+reg+3)+' si vous continuez. Vérifiez les autres conditions avant de remplir le formulaire MB479.');
    }else{
      const action=reg==='old'?t('Your registration has expired. Renew it','Votre inscription a expiré. Renouvelez-la'):
        reg==='unknown'?t('Check your copy. If your registration does not cover 2026, register','Vérifiez votre copie. Si elle ne couvre pas 2026, inscrivez-vous'):
        t('If the other conditions below apply, register','Si vous remplissez les autres conditions ci-dessous, inscrivez-vous');
      text=action+t(' for 2026 by April 30, 2027. Keep a copy and claim on MB479.',
                    ' pour 2026 au plus tard le 30 avril 2027. Gardez une copie et demandez le crédit sur le formulaire MB479.');
    }
    return {title,text,days,day91:new Date(day91).toISOString().slice(0,10)};
  }
  if(typeof module!=='undefined')module.exports=check;
  if(typeof document==='undefined')return;
  const get=k=>document.getElementById('mb-care-'+k);
  const section=get('dates');
  if(!section)return;
  const start=get('start'),reg=get('reg');
  function clear(){
    get('result').hidden=true;get('error').textContent='';start.removeAttribute('aria-invalid');
  }
  for(const node of [start,reg]){
    node.addEventListener('input',clear);node.addEventListener('change',clear);
  }
  get('run').addEventListener('click',()=>{
    clear();
    const result=check(start.value,reg.value,section.lang.startsWith('fr'));
    if(result.error){start.setAttribute('aria-invalid','true');get('error').textContent=result.error;start.focus();return;}
    get('heading').textContent=result.title;get('advice').textContent=result.text;
    get('result').hidden=false;get('heading').focus();
  });
  get('fields').hidden=false;
})();
