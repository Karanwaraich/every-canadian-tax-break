/* Add a calendar hint to the static dates. Dates belong to the Toronto filing calendar. */
(function (root) {
 'use strict';
 let clock;
 function torontoDay(now) {
  if (!clock) clock=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',calendar:'gregory',numberingSystem:'latn',year:'numeric',month:'2-digit',day:'2-digit'});
  const p=Object.fromEntries(clock.formatToParts(new Date(now)).map(x=>[x.type,x.value]));
  return p.year+'-'+p.month+'-'+p.day;
 }
 function classify(dates, today) {
  const next=dates.findIndex(d=>d>=today);
  return {next, label:next<0?'':dates[next]===today?'Today':'Next date', finished:dates.length>0&&next<0};
 }
 function nextInstalment(times,today){
  const next=times.find(t=>t.dateTime>=today);
  for(const time of times)time.hidden=time!==next;
 }
 function render(section, today) {
  const fr=section.ownerDocument?.documentElement.lang.startsWith('fr');
  const quarterly=section.querySelector('.instalment');
  if(quarterly?.querySelectorAll)nextInstalment([...quarterly.querySelectorAll('time')],today);
  const stops=Array.from(section.querySelectorAll('[data-tax-date]'));
  const state=classify(stops.map(x=>x.dataset.taxDate),today);
  stops.forEach((el,i)=>{
   const mark=el.querySelector('.tax-timeline-marker'),picked=state.next===i;
   if (picked) el.dataset.position='next'; else delete el.dataset.position;
   if(mark){mark.hidden=!picked;mark.textContent=picked&&fr?(state.label==='Today'?'Aujourd’hui':'Prochaine date'):picked?state.label:'';}
   const link=el.querySelector('a');
   if(link){
    if(picked&&mark)link.setAttribute('aria-describedby',mark.id);else link.removeAttribute('aria-describedby');
    if(picked&&state.label==='Today')link.setAttribute('aria-current','date');else link.removeAttribute('aria-current');
   }
  });
  const end=section.querySelector('[data-tax-season-end]');if(end)end.hidden=!state.finished;
 }
 // Find the next Toronto midnight. DST makes a fixed 24-hour timer inaccurate.
 function nextDayAt(now) {
  const today=torontoDay(now);
  let lo=now,hi=now+27*3600000;
  while(hi-lo>1){const mid=lo+Math.floor((hi-lo)/2);if(torontoDay(mid)===today)lo=mid;else hi=mid;}
  return hi;
 }
 function attach(doc) {
  const sections=Array.from(doc.querySelectorAll('[data-tax-timeline]'));
  if(!sections.length)return;
  let timer;
  function sync(){
   root.clearTimeout(timer);
   const now=Date.now();
   try {const day=torontoDay(now);sections.forEach(s=>render(s,day));if(!doc.hidden)timer=root.setTimeout(sync,nextDayAt(now)-now+30);}
   catch(_){/* Date hints are optional. The links and full dates are server rendered. */}
  }
  doc.addEventListener('visibilitychange',sync);root.addEventListener('pageshow',sync);
  root.addEventListener('pagehide',()=>root.clearTimeout(timer));sync();
 }
 if(typeof module!=='undefined'&&module.exports)module.exports={torontoDay,classify,render,nextDayAt,nextInstalment};
 if(root.document)attach(root.document);
})(typeof window==='undefined'?globalThis:window);
