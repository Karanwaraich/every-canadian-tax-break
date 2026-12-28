/* Only the province and selected year persist. A shared link never changes these choices on its own. */
(() => {
  'use strict';
  const provinces=['Alberta','British Columbia','Manitoba','New Brunswick','Newfoundland and Labrador','Northwest Territories','Nova Scotia','Nunavut','Ontario','Prince Edward Island','Quebec','Saskatchewan','Yukon'];
  const key='ectb:province:v1',yk='ectb:filing-year:v1';let fallback=null,fallbackYear=null;
  const read=k=>{try{return localStorage.getItem(k);}catch{return null;}};
  const write=(k,v)=>{try{if(v)localStorage.setItem(k,v);else localStorage.removeItem(k);return true;}catch{return false;}};
  const get=()=>{const v=read(key)||fallback;return provinces.includes(v)?v:null;};
  const getYear=()=>{const v=read(yk)||fallbackYear;return ['2025','2026','all'].includes(v)?v:'2026';};
  function setYear(v){if(!['2025','2026','all'].includes(v))return false;fallbackYear=v;return write(yk,v);}
  function clear(){fallback=null;const ok=write(key,null);try{sessionStorage.removeItem(key);}catch{};document.dispatchEvent(new CustomEvent('readerprovincechange',{detail:{province:null}}));return ok;}
  function set(v){if(!v||['All','All jurisdictions','Federal'].includes(v))return clear();if(!provinces.includes(v))return false;
    fallback=v;const ok=write(key,v);document.dispatchEvent(new CustomEvent('readerprovincechange',{detail:{province:v}}));return ok;}
  window.ReaderProvince=Object.freeze({get,set,clear,getYear,setYear,provinces:Object.freeze(provinces)});
  function paint(){
    const p=get(),bar=document.getElementById('province-pref'),f=bar?.dataset.prefLang==='fr';
    if(bar){
      const select=bar.querySelector('select');select.value=p||'';
      const place=select.selectedOptions[0]?.textContent||p;
      bar.querySelector('[data-pref-summary]').textContent=p?(f?'Mon choix · '+place:'My selection · '+place):(f?'Toutes les provinces et tous les territoires':'All provinces and territories');
      bar.hidden=false;
      // An explicitly opened regional guide remains readable; explain the mismatch.
      const key=document.body.dataset.page;
      const slug=location.pathname.split('/').filter(Boolean).pop(),record=(key==='detail'||key==='fr-entry')&&window.DIRECTORY?.find(x=>x.id===slug);
      let note=bar.querySelector('[data-place-note]');
      if(record&&p&&record.jurisdiction!=='Federal'&&record.jurisdiction!==p){
        if(!note){note=document.createElement('p');note.dataset.placeNote='';bar.querySelector('.wrap').append(note);}
        note.textContent=f?'Cette fiche présente une mesure '+({'Quebec':'du Québec','Alberta':'de l’Alberta','British Columbia':'de la Colombie-Britannique','Manitoba':'du Manitoba','New Brunswick':'du Nouveau-Brunswick','Newfoundland and Labrador':'de Terre-Neuve-et-Labrador','Northwest Territories':'des Territoires du Nord-Ouest','Nova Scotia':'de la Nouvelle-Écosse','Nunavut':'du Nunavut','Ontario':'de l’Ontario','Prince Edward Island':'de l’Île-du-Prince-Édouard','Saskatchewan':'de la Saskatchewan','Yukon':'du Yukon'}[record.jurisdiction]||record.region_fr||record.jurisdiction)+'.':'This entry applies in '+record.jurisdiction+'. Your saved province is '+p+'.';
      } else if(note)note.remove();
    }
    for(const item of document.querySelectorAll('[data-reader-place]'))item.hidden=!!p&&item.dataset.readerPlace!==p;
    document.querySelectorAll('.idx').forEach(list=>{
      if(!list.querySelector('[data-reader-place]'))return;
      const section=list.closest('section[aria-labelledby]'),heading=section?.querySelector('h2[id^="letter-"]');
      if(heading){section.hidden=!!p&&[...list.children].every(item=>item.hidden);const jump=document.querySelector('a[href="#'+heading.id+'"]');if(jump)jump.hidden=section.hidden;}
    });
  }
  document.addEventListener('readerprovincechange',paint);
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null){fallback=null;document.dispatchEvent(new CustomEvent('readerprovincechange',{detail:{province:get()}}));}});
  function init(){paint();const sel=document.getElementById('reader-pref-select');sel?.addEventListener('change',()=>{
    set(sel.value);const details=sel.closest('details');details.open=false;details.querySelector('summary')?.focus();
  });}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
