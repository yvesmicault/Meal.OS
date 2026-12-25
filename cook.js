// Interactive cooking experience; all clocks are advisory and do not control the appliance.
let wakeLock=null;
const COOK_STEPS=['Ingrédients','Façonnage','Sauce & accompagnement','Réglages Ninja','Cuisson','Dresser'];
function startCook(id,n){
  if(!get(id)||!Number.isInteger(n)||n<1||n>4)return;
  cook={id,n,step:0,scene:0,start:null,paused:null,finished:false,checked:[],temps:get(id).zones.map(z=>z?.temp||null),mins:get(id).zones.map(z=>z?.min||null)};
  modal.classList.add('cook-dialog');
  cookScreen();
}
/* Vignettes : le même dessin que dans les gestes animés, propre à chaque ingrédient. */
const ingredientGlyph=k=>'<svg viewBox="-60 -34 120 68" aria-hidden="true">'+whole(k)+'</svg>';
function ingredientCards(r,keys,check=false){return '<div class="ingredient-grid">'+keys.filter(k=>r.ingredients[k]).map(k=>'<'+(check?'button':'div')+' class="ingredient-tile '+(cook.checked.includes(k)&&check?'checked':'')+'" '+(check?'type="button" aria-pressed="'+cook.checked.includes(k)+'" onclick="toggleIngredient(\''+k+'\')"':'')+'>'+ingredientGlyph(k)+'<span>'+esc(ING[k][0])+'</span><strong>'+Math.round(r.ingredients[k]*cook.n)+' g</strong>'+(check?'<i>'+(cook.checked.includes(k)?'✓':'○')+'</i>':'')+'</'+(check?'button':'div')+'>').join('')+'</div>'}
function toggleIngredient(k){cook.checked=cook.checked.includes(k)?cook.checked.filter(x=>x!==k):[...cook.checked,k];cookScreen()}
function maxCook(){return Math.max(0,...cook.mins.filter(x=>x!==null))}
function elapsed(){return cook.start===null?0:Math.max(0,((cook.paused??Date.now())-cook.start)/60000)}
function safeClock(min){let s=Math.max(0,Math.ceil(min*60));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function timerStatus(z,i){
  if(!z)return {label:'—',status:'Libre',active:false,progress:0,waiting:0};
  const max=maxCook(),duration=cook.mins[i],wait=max-duration,t=elapsed();
  if(cook.start===null)return {label:safeClock(duration),status:'Prêt',active:false,progress:0,waiting:wait};
  if(t<wait)return {label:safeClock(wait-t),status:cook.paused?'Pause · attente':'Démarre dans',active:false,progress:0,waiting:wait};
  if(t>=max)return {label:'00:00',status:'Terminé · contrôler',active:false,progress:1,waiting:wait};
  return {label:safeClock(max-t),status:cook.paused?'En pause':(t-wait>=duration/2?'Contrôle à mi-cuisson':'Cuisson'),active:!cook.paused,progress:(t-wait)/duration,waiting:wait};
}
/* Le contenu du tiroir est celui de la recette et dore avec la progression. */
const basketView=(r,z,i,t)=>'<svg viewBox="0 0 156 110" aria-hidden="true">'+basket(1,1,154,108,z,z?SCENES[r.id].load[i]:null,z?PIECES(SCENES[r.id].load[i][2]||SCENES[r.id].load[i][0],cook.n):0,{b:t.progress})+'</svg>';
function machineMarkup(){const r=get(cook.id);return '<div class="machineheader">DUAL ZONE · 9,5 L</div><div class="drawers">'+r.zones.map((z,i)=>{const t=timerStatus(z,i);return '<div class="drawer '+(t.active?'active':'')+'"><div class="smalltext">TIROIR '+(i+1)+'</div><div class="basket">'+basketView(r,z,i,t)+'</div><div class="time">'+t.label+'</div><strong>'+esc(z?.name||'Libre')+'</strong><div class="smalltext">'+(z?cook.temps[i]+' °C · ':'')+t.status+'</div><div class="drawer-progress"><i style="width:'+Math.round(t.progress*100)+'%"></i></div><div class="handle"></div></div>'}).join('')+'</div>'}
function timelineMarkup(){const r=get(cook.id),max=maxCook(),t=Math.min(max,elapsed());return '<div class="sync-time"><div class="row"><strong>Fin synchronisée</strong><span>'+max+' min</span></div>'+r.zones.map((z,i)=>{if(!z)return '';let wait=max-cook.mins[i],pc=Math.round(wait/max*100),w=100-pc;return '<div class="sync-lane"><span>T'+(i+1)+'</span><div class="sync-track"><div class="sync-segment" style="left:'+pc+'%;width:'+w+'%"><span>'+cook.mins[i]+' min</span></div><i class="sync-cursor" style="left:'+Math.min(100,t/max*100)+'%"></i></div></div>'}).join('')+'<div class="row smalltext"><span>Départ</span><span>+ '+max+' min</span></div></div>'}
function adjustZone(i,type,value){const z=get(cook.id).zones[i];if(cook.start!==null||!z)return;let v=Number(value);if(!Number.isFinite(v))return;if(type==='temp')cook.temps[i]=Math.round(Math.max(80,Math.min(230,v)));else cook.mins[i]=Math.round(Math.max(1,Math.min(90,v)));cookScreen()}
const fullText=list=>'<details class="full-text" open><summary>Texte complet de la recette</summary><ol class="instruction-list">'+list.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol></details>';
function stepMarkup(){const r=get(cook.id),g=GUIDES[r.id],s=cook.step;
 if(s===0)return '<h2>Tout à portée de main.</h2><p>Coche chaque ingrédient au moment de le sortir. Les quantités sont calculées pour '+cook.n+' portions.</p><div class="check-count">'+cook.checked.length+' / '+Object.keys(r.ingredients).length+' ingrédients</div>'+ingredientCards(r,Object.keys(r.ingredients),true);
 if(s===1)return '<h2>Préparer les ingrédients.</h2>'+playerMarkup()+fullText(g.prep);
 if(s===2)return '<h2>Sauce & accompagnement.</h2>'+playerMarkup()+fullText(g.sauce);
 if(s===3)return '<h2>'+(r.zones.filter(Boolean).length>1?'Régler les deux tiroirs.':'Charger et régler le Ninja.')+'</h2>'+playerMarkup()+'<p>Choisis les paramètres directement sur ton Ninja. Les réglages proposés sont indicatifs et modifiables selon ton lot.</p><div class="zone-settings">'+r.zones.map((z,i)=>z?'<div><h3>Tiroir '+(i+1)+' · '+esc(z.name)+'</h3><div class="row"><label>Température (°C)<input type="number" min="80" max="230" step="5" value="'+cook.temps[i]+'" onchange="adjustZone('+i+',\'temp\',this.value)" '+(cook.start!==null?'disabled':'')+'></label><label>Durée (min)<input type="number" min="1" max="90" value="'+cook.mins[i]+'" onchange="adjustZone('+i+',\'min\',this.value)" '+(cook.start!==null?'disabled':'')+'></label></div><small>'+esc(z.action)+'</small></div>':'<div><h3>Tiroir '+(i+1)+'</h3><p>Libre pour ce plat.</p></div>').join('')+'</div><div id="timing">'+timelineMarkup()+'</div><div class="subtle">'+(r.zones.filter(Boolean).length>1?'Utilise SYNC pour terminer les deux cuissons au même moment.':'Un seul tiroir est utilisé : inutile d’activer SYNC.')+' Mode AIR FRY sauf indication BAKE. '+(cook.n>=3?'Avec '+cook.n+' portions, fractionne en plusieurs fournées si nécessaire et relance les minuteurs pour chaque lot.':'Ne surcharge pas les paniers.')+'</div>';
 if(s===4)return '<h2>Cuisson en temps réel.</h2><div class="machine" id="machine">'+machineMarkup()+'</div><div id="timing">'+timelineMarkup()+'</div><div class="row wrap timer-controls"><button onclick="toggleTimer()">'+(cook.start===null?'Lancer les minuteurs':cook.paused?'Reprendre':'Mettre en pause')+'</button><button class="ghost" onclick="resetTimer()">Réinitialiser</button></div><div class="instruction-list compact">'+r.zones.map((z,i)=>z?'<p><strong>Tiroir '+(i+1)+'</strong> · '+esc(z.action)+'</p>':'').join('')+'</div><div class="subtle">Le compteur ne pilote pas le Ninja. Contrôle le résultat à cœur avant de passer au dressage : volaille 74 °C, bœuf haché bien cuit, poisson cuit à cœur. Les temps dépendent de la taille et de la charge.</div>';
 return '<h2>Assembler les portions.</h2>'+playerMarkup()+'<p>'+esc(r.finish)+'</p><div class="subtle" style="margin-top:16px">Mettre la sauce séparément pour les plats croustillants. Refroidir et répartir vite. Riz cuit : refroidissement idéalement dans l’heure, réfrigérateur maximum 24 h; congeler les autres portions rapidement. Les plats maison ne doivent pas rester plus de deux heures à température ambiante.</div>';
}
async function toggleWake(){try{if(wakeLock){await wakeLock.release();wakeLock=null;toast('Veille normale rétablie')}else if(navigator.wakeLock){wakeLock=await navigator.wakeLock.request('screen');wakeLock.addEventListener('release',()=>{wakeLock=null});toast('Écran maintenu allumé')}else toast('Maintien de l’écran non disponible');}catch(e){toast('Maintien de l’écran indisponible')}}
function goStep(s,last=false){if(s<0||s>=COOK_STEPS.length)return;cook.step=s;cook.scene=last?Math.max(0,stepScenes(cook.id,s).length-1):0;cookScreen();modal.scrollTop=0}
function goScene(i){if(i<0||i>=stepScenes(cook.id,cook.step).length)return;cook.scene=i;cookScreen()}
/* Un seul fil chronologique : geste suivant, puis étape suivante. */
const lastScene=()=>cook.scene>=stepScenes(cook.id,cook.step).length-1;
function cookNext(){if(!lastScene())goScene(cook.scene+1);else if(cook.step===COOK_STEPS.length-1)finishCook();else goStep(cook.step+1)}
function cookPrev(){if(cook.scene>0)goScene(cook.scene-1);else goStep(cook.step-1,true)}
function setCookPortions(n){if(cook.start!==null||!Number.isInteger(n)||n<1||n>4)return;cook.n=n;cookScreen()}
const portionPicker=()=>'<div class="portion-picker" role="group" aria-label="Nombre de portions">'+[1,2,3,4].map(n=>'<button type="button" id="portion-'+n+'" aria-pressed="'+(n===cook.n)+'" aria-label="'+n+' portion'+(n>1?'s':'')+'" '+(cook.start!==null?'disabled':'')+' onclick="setCookPortions('+n+')">'+n+'</button>').join('')+'</div>';
function cookScreen(){
 const r=get(cook.id),s=cook.step,focus=document.activeElement?.id,top=modal.scrollTop;
 stopPlayer();modal.classList.add('cook-dialog');
 modal.innerHTML='<div class="cook-header"><div><div class="eyebrow">Mode cuisine · portions</div><h2>'+esc(r.name)+'</h2></div><div class="row cook-tools">'+portionPicker()+'<button class="ghost small" onclick="toggleWake()">Écran actif</button><button class="ghost small" aria-label="Fermer" onclick="modal.close()">×</button></div></div><div class="cook-progress" aria-label="Étapes">'+COOK_STEPS.map((label,i)=>'<button class="'+(s===i?'current':i<s?'done':'')+'" onclick="goStep('+i+')" aria-current="'+(s===i?'step':'false')+'"><span>'+(i<s?'✓':i+1)+'</span><small>'+label+'</small></button>').join('')+'</div><div class="cook-layout"><div class="cook-visual">'+photo(r,'big')+'<div class="cook-summary"><span>'+cook.n+' portions</span><span>'+nutrition(r).kcal+' kcal / portion</span><span>'+money(nutrition(r).cost*cook.n)+' ingrédients estimés</span></div></div><section class="cook-content" id="stepbody">'+stepMarkup()+'</section></div><div class="cook-footer"><button class="ghost" id="cook-prev" '+(s===0?'disabled':'')+' onclick="cookPrev()">← Précédent</button><span class="smalltext">'+COOK_STEPS[s]+'</span><button id="cook-next" onclick="cookNext()">'+(!lastScene()?'Geste suivant →':s===COOK_STEPS.length-1?'Enregistrer les portions':'Étape suivante →')+'</button></div>';
 if(!modal.open)modal.showModal();
 if(focus){$('#'+focus)?.focus?.({preventScroll:true})}modal.scrollTop=top;$('.scene-tabs .current')?.scrollIntoView?.({block:'nearest',inline:'center'});startPlayer();
 clearInterval(interval);
 interval=setInterval(()=>{let machine=$('#machine'),timing=$('#timing');if(!modal.open){clearInterval(interval);return}if(cook.step===4&&machine){machine.innerHTML=machineMarkup();if(timing)timing.innerHTML=timelineMarkup()}},1000);
}
function toggleTimer(){if(cook.start===null){cook.start=Date.now();cook.paused=null}else if(cook.paused){cook.start+=Date.now()-cook.paused;cook.paused=null}else cook.paused=Date.now();cookScreen()}
function resetTimer(){cook.start=null;cook.paused=null;cookScreen()}
/* Balayage horizontal sur la scène : geste suivant ou précédent. */
let swipe=null;
modal.addEventListener('touchstart',e=>{swipe=e.touches.length===1&&e.target.closest?.('.stage')?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
modal.addEventListener('touchend',e=>{if(!swipe||!cook)return;const dx=e.changedTouches[0].clientX-swipe[0],dy=e.changedTouches[0].clientY-swipe[1];swipe=null;if(Math.abs(dx)<50||Math.abs(dx)<Math.abs(dy)*1.5)return;dx<0?cookNextScene():cookPrev()},{passive:true});
/* Un balayage n'enregistre jamais de portions : seul le bouton le fait. */
function cookNextScene(){if(cook.step===COOK_STEPS.length-1&&lastScene())return;cookNext()}
modal.addEventListener('close',()=>{stopPlayer();if(wakeLock){wakeLock.release().catch(()=>{});wakeLock=null}});
