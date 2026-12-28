/* Calendar dates use local civil time. No date of birth is requested or saved. */
(()=>{
  const iso=day=>[day.getFullYear(),String(day.getMonth()+1).padStart(2,'0'),String(day.getDate()).padStart(2,'0')].join('-');
  const upcoming=(dates,day)=>dates.find(date=>date>=iso(day));
  function explain(fr,age,month){
    const names=fr?'janvier février mars avril mai juin juillet août septembre octobre novembre décembre':'January February March April May June July August September October November December';
    const months=names.split(' '),now=months[month],next=months[(month+1)%12];
    if(age===18)return fr?'Dernier mois pour cet enfant en '+now+'. Dès '+next+', le calcul exclut cet enfant.':'The last eligible month for this child is '+now+'. Starting in '+next+', the calculation excludes this child.';
    return fr?'Le taux des moins de 6 ans s’applique encore en '+now+'. Le taux des 6 à 17 ans s’applique dès '+next+'.':'The under-6 rate still applies in '+now+'. The 6-to-17 rate starts in '+next+'.';
  }
  if(typeof module!=='undefined')module.exports={upcoming,explain};
  if(typeof document==='undefined')return;
  const root=document.getElementById('child-payments');if(!root)return;
  const fr=document.documentElement.lang.startsWith('fr'),node=id=>document.getElementById(id);
  const dates=Array.from(root.querySelectorAll('time[datetime]'));
  function refresh(){
    const label=node('family-next'),next=upcoming(dates.map(x=>x.dateTime),new Date());
    label.hidden=!next;
    label.querySelector('strong').textContent=dates.find(x=>x.dateTime===next)?.textContent||'';
    dates.forEach(x=>x.classList.toggle('upcoming',x.dateTime===next));
  }
  const age=node('family-age'),month=node('family-month');
  const draw=()=>node('family-change').textContent=explain(fr,Number(age.value),Number(month.value));
  month.value=String(new Date().getMonth());
  for(const field of [age,month])field.addEventListener('change',draw);
  refresh();draw();node('birthday-check').hidden=false;
  document.addEventListener('visibilitychange',refresh);window.addEventListener('pageshow',refresh);
})();
