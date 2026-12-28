/* Interactive entry examples in Québec French; the underlying tax formulas are shared. */
(()=>{'use strict';
const box=document.querySelector('[data-entry-estimate]'), api=window.ECTBEstimate;
const cad=n=>new Intl.NumberFormat('fr-CA',{style:'currency',currency:'CAD',minimumFractionDigits:0,maximumFractionDigits:2}).format(n);
function number(s){const raw=String(s).trim().replace(/^\$\s*|\s*\$$/g,'').trim();if(!raw||!/^\d+(?:[ \u202f\xa0]\d{3})*(?:,\d{1,2}|\.\d{1,2})?$/.test(raw))return NaN;return Number(raw.replace(/[ \u202f\xa0]/g,'').replace(',','.'));}
if(box&&api){
const mode=box.dataset.entryEstimate,select=box.querySelector('[data-est-region]'), field=k=>box.querySelector('[data-est-field="'+k+'"]');
const output=box.querySelector('[data-est-result]'),details=box.querySelector('[data-est-explain]');
function update(){
 const a=field('amount'),i=field('income'),c=field('remaining');
 const r=api.calc(mode,select.value,number(a.value),i?number(i.value):0,c&&c.value.trim()?number(c.value):null);
 for(const f of [a,i,c].filter(Boolean)){const v=number(f.value);f.setAttribute('aria-invalid',String(!(f===c&&!f.value.trim())&&(!Number.isFinite(v)||v<0||v>1e8)));}
 if(!r){output.textContent='Entrez un montant entre 0 $ et 100 millions de dollars dans chaque champ demandé.';details.textContent='';return;}
 const joint=mode==='deduct'||mode==='interest',reg=select.value,territory=['Nunavut','Northwest Territories','Yukon'].includes(reg);
 const scope=joint&&reg?(territory?'d’impôt fédéral et territorial':'d’impôt fédéral et provincial'):'d’impôt fédéral';
 output.textContent=(joint?'Environ ':'Jusqu’à environ ')+cad(api.rounded(r.value,r.value>0&&r.value<1?2:0))+' '+scope+' en moins.';
 details.textContent=mode==='medical'?'Les premiers '+cad(r.threshold)+' de frais ne comptent pas. Pour chaque dollar qui dépasse ce seuil, l’économie fédérale peut atteindre '+(reg==='Quebec'?'environ 12 ¢ après l’abattement du Québec.':'14 ¢.'):mode==='interest'?'Il s’agit de l’impôt que vous évitez sur les intérêts.':mode==='deduct'?'Votre revenu imposable diminue de '+cad(r.used)+'.':'Montant retenu pour le crédit : '+cad(r.used)+'.'+(reg==='Quebec'?' L’estimation tient compte de l’abattement fédéral du Québec.':'');
}
function sync(v){select.value=Array.from(select.options).some(x=>x.value===v)?v:'';update();}
sync(window.ReaderProvince?.get?.());box.hidden=false;box.addEventListener('input',update);box.addEventListener('change',update);document.addEventListener('readerprovincechange',e=>sync(e.detail?.province));
}
for(const b of document.querySelectorAll('[data-fr-entry-print]')){if(typeof window.print==='function'){b.hidden=false;b.addEventListener('click',()=>window.print());}}
function province(name){for(const group of document.querySelectorAll('[data-entry-locations]')){let matched=false;for(const x of group.querySelectorAll('[data-entry-region]')){x.hidden=x.dataset.entryRegion!==name;if(!x.hidden)matched=true;}const base=group.querySelector('[data-entry-default]');if(base)base.hidden=matched;}}
province(window.ReaderProvince?.get?.());document.addEventListener('readerprovincechange',e=>province(e.detail?.province));
const speak=document.querySelector('[data-fr-entry-speak]');
if(speak&&window.speechSynthesis&&window.SpeechSynthesisUtterance){
 const synth=window.speechSynthesis,out=document.querySelector('[data-fr-entry-speech]');let active=false,version=0,utter=null;
 const voice=()=>{const vs=synth.getVoices().filter(v=>v.localService&&/^fr(?:$|[-_])/i.test(v.lang));return vs.find(v=>/^fr[-_]CA$/i.test(v.lang))||vs[0];};
 const finish=msg=>{active=false;utter=null;speak.textContent='Écouter le résumé';out.textContent=msg;};
 const stop=msg=>{if(!active)return;++version;synth.cancel();finish(msg);};
 const ready=()=>{try{speak.hidden=!voice();}catch{speak.hidden=true;}if(speak.hidden)stop('La voix française de cet appareil n’est plus disponible.');};
 ready();synth.addEventListener?.('voiceschanged',ready);
 speak.addEventListener('click',()=>{if(active){stop('Lecture arrêtée.');return;}const chosen=voice();if(!chosen)return;
   const entry=speak.closest('article'),parts=[...entry.querySelectorAll('h1,.lead,[aria-labelledby="eligibility"]>p,.ev-french-worth,.reader-steps p,.reader-first-step,.reader-keep,.entry-example-copy')].map(el=>el.innerText.trim()).filter(Boolean);
   const chunks=[],words=parts.join(' ').split(/\s+/);let b='';for(const w of words){if(b.length+w.length>145&&b){chunks.push(b);b='';}b+=(b?' ':'')+w;}if(b)chunks.push(b);
   const token=++version;active=true;speak.textContent='Arrêter la lecture';out.textContent='Lecture du résumé sur cet appareil.';
   const next=()=>{if(!active||token!==version)return;const text=chunks.shift();if(!text){finish('Lecture terminée.');return;}
   utter=new SpeechSynthesisUtterance(text);utter.lang=chosen.lang;utter.voice=chosen;utter.onend=next;utter.onerror=()=>{if(token===version)finish('Lecture interrompue.');};synth.speak(utter);};next();
 });window.addEventListener('pagehide',()=>stop(''));document.addEventListener('readerprovincechange',()=>stop('Lecture arrêtée. La province a changé.'));
}
const self=document.querySelector('[data-selfcheck]');if(self){const items=Array.from(self.querySelectorAll('input')),out=self.querySelector('[data-selfcheck-status]');const show=()=>{const n=items.filter(i=>i.checked).length;out.textContent=n===3?'Les trois énoncés s’appliquent à vous. Vérifiez les autres règles avant de demander le crédit ou la déduction.':n?n+' sur 3. Vous pouvez laisser le reste en blanc et consulter les règles ci-dessous.':'';};self.addEventListener('change',show);show();}
})();
