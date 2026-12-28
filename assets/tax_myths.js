/* Show only the federal bracket calculation. All amounts in this example are whole dollars. */
(() => {
  'use strict';
  function split(raise) {
    const first=Math.min(500,raise),second=raise-first;
    const a=first*14/100,b=second*205/1000;
    return {first,second,a,b,total:a+b};
  }
  if(typeof module!=='undefined')module.exports=split;
  if(typeof document==='undefined')return;
  const id=k=>document.getElementById('my-'+k),slider=id('raise');
  if(!slider)return;
  const fr=document.documentElement.lang.startsWith('fr');
  const money=n=>n.toLocaleString(fr?'fr-CA':'en-CA',{style:'currency',currency:'CAD',minimumFractionDigits:Number.isInteger(n)?0:2});
  function update(){
    const amount=Number(slider.value),s=split(amount);
    slider.setAttribute('aria-valuetext',money(amount));
    id('increase').textContent=money(amount);
    id('first').textContent=money(s.first)+(fr?' × 14 %':' × 14%');
    id('second').textContent=money(s.second)+(fr?' × 20,5 %':' × 20.5%');
    id('first').parentElement.nextElementSibling.textContent=money(s.a);
    id('second').parentElement.nextElementSibling.textContent=money(s.b);
    id('total').textContent=money(s.total);
    id('low').style.flexBasis=(100*s.first/amount)+'%';
  }
  slider.addEventListener('input',update);
  slider.hidden=false;update();
  function jump(){
    const target=document.getElementById(location.hash.slice(1));
    if(target?.matches('details.my-item')){
      target.open=true;
      target.scrollIntoView({block:'start'});
    }
  }
  jump();window.addEventListener('hashchange',jump);
})();
