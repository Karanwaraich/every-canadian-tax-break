/* Explicitly saved results only. Do not persist or reconstruct the inputs. */
(function(root){
'use strict';
const key='ectb.saved-calculator-results.v1',safePath=(s,lang)=>typeof s==='string'&&(s===(lang==='fr'?'/fr/comparer/':'/compare/')||(lang==='fr'?/^\/fr\/outils\/[a-z0-9-]+\/$/:/^\/tools\/[a-z0-9-]+\/$/).test(s));
const pair=(s,n=180)=>s&&typeof s.en==='string'&&typeof s.fr==='string'&&[s.en,s.fr].every(x=>x.length>0&&x.length<=n);
function normalize(data){
 if(!data||typeof data.tool!=='string'||!/^[-a-z0-9]{1,90}$/.test(data.tool)||!pair(data.title)||!pair(data.label)||!data.path||!safePath(data.path.en,'en')||!safePath(data.path.fr,'fr'))return null;
 const r={tool:data.tool,title:{en:data.title.en,fr:data.title.fr},path:{en:data.path.en,fr:data.path.fr},label:{en:data.label.en,fr:data.label.fr}};
 if(typeof data.amount==='number'&&Number.isFinite(data.amount)&&Math.abs(data.amount)<1e12)r.amount=Math.round(data.amount*100)/100;
 else if(pair(data.text,350))r.text={en:data.text.en,fr:data.text.fr};else return null;
 return r;
}
const read=()=>{try{const a=JSON.parse(root.localStorage.getItem(key)||'[]');return Array.isArray(a)?a.slice(0,30).map(normalize).filter(Boolean):[];}catch{return [];}};
const write=a=>{try{root.localStorage.setItem(key,JSON.stringify(a));root.dispatchEvent(new CustomEvent('saved-estimates-change'));return true;}catch{return false;}};
function save(data){const r=normalize(data);return r?write([r,...read().filter(x=>x.tool!==r.tool)].slice(0,30)):false;}
// Called after the form hydrates. Keep an ordinary section anchor; discard any old input payload.
function clearLegacyAddress(){
 if(!root.location||!root.history)return;
 const u=new URL(root.location.href);
 if(!u.search&&!u.hash.includes('='))return;
 const anchor=u.hash.includes('=')?'':u.hash;
 try{root.history.replaceState(root.history.state,'',u.pathname+anchor);}catch{}
}
root.ECTBSavedTools=Object.freeze({save,clearLegacyAddress});
if(typeof module==='object'&&module.exports)module.exports={normalize,clearLegacyAddress};
if(typeof document==='undefined'||!(/\/(?:saved|fr\/favoris)\/(?:index\.html)?$/.test(location.pathname)))return;
const lang=document.documentElement.lang.startsWith('fr')?'fr':'en',t=(a,b)=>lang==='fr'?b:a;
function mount(){const main=document.querySelector('main');if(!main)return;
 const section=document.createElement('section');section.className='saved-estimates';section.id='saved-estimates';section.setAttribute('aria-labelledby','saved-estimates-title');
 const header=main.querySelector('h1')?.parentElement; if(header&&header.parentElement===main)header.after(section);else main.prepend(section);
 function render(){const items=read();section.replaceChildren();if(!items.length){section.hidden=true;return;}section.hidden=false;
 const heading=document.createElement('h2');heading.id='saved-estimates-title';heading.tabIndex=-1;heading.textContent=t('Saved estimates','Estimations enregistrées');section.appendChild(heading);
 const list=document.createElement('ul');list.className='idx';const curr=new Intl.NumberFormat(lang==='fr'?'fr-CA':'en-CA',{style:'currency',currency:'CAD'});
 for(const r of items){const li=document.createElement('li'),link=document.createElement('a'),val=document.createElement('p'),del=document.createElement('button');
 link.href=(lang==='en'?'../':'../')+r.path[lang].split('/').filter(Boolean).slice(lang==='fr'?1:0).join('/')+'/';link.textContent=r.title[lang];li.appendChild(link);
 val.textContent=r.label[lang]+' · '+(r.amount!==undefined?curr.format(r.amount):r.text[lang]);li.appendChild(val);
 del.type='button';del.textContent=t('Remove','Retirer');del.setAttribute('aria-label',t('Remove saved estimate for ','Retirer l’estimation enregistrée pour ')+r.title[lang]);del.addEventListener('click',()=>{if(write(read().filter(x=>x.tool!==r.tool))){(section.hidden?main.querySelector('h1'):section.querySelector('h2'))?.focus();}});
 li.appendChild(del);list.appendChild(li);}section.appendChild(list);
 }
 render();root.addEventListener('saved-estimates-change',render);root.addEventListener('storage',e=>{if(e.key===null||e.key===key)render();});root.addEventListener('pageshow',render);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})(typeof window==='undefined'?globalThis:window);
