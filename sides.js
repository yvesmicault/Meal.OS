/* Curated substitutions: only independent sides, never a sauce or a filling.
   The variant ID records the actual ingredients in each meal and stock lot. */
ING.haricotsVerts=["Haricots verts",31,1.8,3.2];
NAMES.haricotsVerts="Haricots verts";COL.haricotsVerts="#62964d";
ING.patateDouce=["Patate douce",86,1.6,3];NAMES.patateDouce="Patate douce";COL.patateDouce="#e99a46";
const SIDE_VARIANTS={};
const BASE_IDS=new Set(RECIPES.map(r=>r.id));
const baseId=id=>String(id||'').split('--')[0];
const sideBase=id=>RECIPES.find(r=>r.id===baseId(id));
const sideGet=id=>SIDE_VARIANTS[id]||sideBase(id)&&BASE_IDS.has(id)&&sideBase(id)||undefined;
const SIDE_LABEL={brocoli:'Brocolis',carotte:'Carottes',pois:'Petits pois',haricotsVerts:'Haricots verts',riz:'Riz basmati',pates:'Pâtes',pommes:'Potatoes',patateDouce:'Patate douce'};
function sideGroups(r){
 const base=sideBase(r.id),groups=[];
 if(base.ingredients.brocoli){
  const fryer=SCENES[base.id].load.some(z=>z?.[0]?.split('+').includes('brocoli'));
  const opts=fryer?['brocoli','carotte']:['brocoli','haricotsVerts','pois','carotte'];
  groups.push({k:'brocoli',label:'Légumes',opts:opts.filter(k=>k==='brocoli'||!base.ingredients[k]),fryer});
 }
 if(base.ingredients.riz&&!base.ingredients.pates)groups.push({k:'riz',label:'Féculent',opts:['riz','pates']});
 if(base.ingredients.pommes&&SCENES[base.id].load.some(z=>z?.[0]==='pommes'))groups.push({k:'pommes',label:'Féculent',opts:['pommes','patateDouce']});
 return groups;
}
const variantId=(id,choices)=>baseId(id)+Object.entries(choices).filter(([a,b])=>a!==b).sort(([a],[b])=>a.localeCompare(b)).map(([a,b])=>'--'+a+'-'+b).join('');
function replaceWords(s,k,v){
 if(k==='pommes')return s.replace(/\bPommes de terre\b/g,'Patates douces').replace(/\bpommes de terre\b/g,'patates douces').replace(/\bPotatoes\b/g,'Patates douces').replace(/\bpotatoes\b/g,'patates douces');
 if(k==='riz'){
  return s.replace(/\bRiz basmati(?: sec)?\b/g,'Pâtes').replace(/\briz basmati(?: sec)?\b/g,'pâtes').replace(/\bdu riz\b/g,'des pâtes').replace(/\ble riz\b/g,'les pâtes').replace(/\bde riz\b/g,'de pâtes').replace(/\bRiz\b/g,'Pâtes').replace(/\briz\b/g,'pâtes');
 }
 const lower=SIDE_LABEL[v].toLowerCase(),upper=SIDE_LABEL[v];
 return s.replace(/séparer les fleurettes de brocoli/gi,'tailler les '+lower+' en petits dés')
 .replace(/couper les brocolis en fleurettes/gi,'tailler les '+lower+' en petits dés')
 .replace(/Séparer les fleurettes/g,'Tailler les '+lower+' en petits dés')
 .replace(/fleurettes de brocoli/gi,'petits dés de '+lower)
 .replace(/\bBrocolis?\b/g,upper).replace(/\bbrocolis?\b/g,lower);
}
function deepSide(o,k,v){
 if(Array.isArray(o))return o.map(x=>deepSide(x,k,v));
 if(o&&typeof o==='object')return Object.fromEntries(Object.entries(o).map(([a,x])=>[a,deepSide(x,k,v)]));
 if(typeof o!=='string')return o;
 if(o===k||o==='*'+k)return o.replace(k,v);
 if(o.includes('+')&&o.split('+').includes(k))return o.split('+').map(x=>x===k?v:x).join('+');
 return replaceWords(o,k,v);
}
function makeVariant(base,choices){
 const id=variantId(base.id,choices);if(id===base.id)return;
 let r=JSON.parse(JSON.stringify(base)),g=JSON.parse(JSON.stringify(GUIDES[base.id])),s=JSON.parse(JSON.stringify(SCENES[base.id]));
 for(const [k,v] of Object.entries(choices)){if(k===v)continue;
  const amount=r.ingredients[k];delete r.ingredients[k];r.ingredients[v]=amount;
  // Same raw weight; actual nutrition and shopping are recomputed by nutrition().
  for(const field of ['desc','prep','side','finish'])r[field]=replaceWords(r[field],k,v);
  g=deepSide(g,k,v);s=deepSide(s,k,v);
  if(k==='brocoli'){
   // Art and geometry for carrots must use a real slicing style, not broccoli florets.
   for(const part of ['prep','sauce','plate'])for(const x of s[part])if(x.kind==='cut')for(const item of x.items)if(item[0]===v&&item[1]==='fleurettes')item[1]='des';
   for(let i=0;i<base.zones.length;i++)if(base.zones[i]&&SCENES[base.id].load[i]?.[0].split('+').includes(k)){
    r.zones[i]={...base.zones[i],name:replaceWords(base.zones[i].name,k,v),min:15,temp:185,action:'Remuer à mi-cuisson; vérifier la tendreté des petits dés de carottes.'};
   }
   if(!base.zones.some((z,i)=>z&&SCENES[base.id].load[i]?.[0].split('+').includes(k))){
    const instruction='Cuire les '+SIDE_LABEL[v].toLowerCase()+' à la vapeur ou à l’eau jusqu’à tendreté (suivre le paquet si surgelés).';
    r.side+=' '+instruction;g.sauce.push(instruction);
   }
  }
  if(k==='pommes'){for(let i=0;i<base.zones.length;i++)if(base.zones[i]&&SCENES[base.id].load[i]?.[0]==='pommes'){r.zones[i]={...base.zones[i],name:'Patates douces',min:22,temp:190,action:'Secouer à mi-cuisson; contrôler la tendreté à cœur.'}}}
  if(k==='riz'){const instruction='Cuire les pâtes selon le temps indiqué sur le paquet, puis égoutter.';r.side+=' '+instruction;g.sauce.push(instruction);}
 }
 r.id=id;r.baseId=base.id;r.choices={...choices};r.variantLabel=Object.entries(choices).filter(([a,b])=>a!==b).map(([a,b])=>SIDE_LABEL[b]).join(' + ');r.name=base.name+' · '+r.variantLabel;
 SIDE_VARIANTS[id]=r;GUIDES[id]=g;SCENES[id]=s;
}
for(const base of RECIPES){
 const gs=sideGroups(base);
 const walk=(i,ch)=>{if(i===gs.length){makeVariant(base,ch);return}for(const v of gs[i].opts)walk(i+1,{...ch,[gs[i].k]:v})};
 if(gs.length)walk(0,{});
}
function sidePicker(r,idx=null){
 const groups=sideGroups(r);if(!groups.length)return '';
 const b=sideBase(r.id),ch=r.choices||{};
 return '<div class="side-picker '+(idx!==null?'side-compact':'')+'">'+(idx===null?'<h3>Accompagnements</h3><p class="smalltext">Change les sides selon tes envies. Les grammages et apports sont recalculés pour la variante.</p>':'')+groups.map(g=>'<label>'+g.label+'<select aria-label="'+g.label+' pour '+esc(b.name)+'" onchange="'+(idx===null?'recipeSide':'mealSide')+'('+(idx===null?'':idx+',')+'\''+g.k+'\',this.value)">'+g.opts.map(v=>'<option value="'+v+'" '+((ch[g.k]||g.k)===v?'selected':'')+'>'+SIDE_LABEL[v]+'</option>').join('')+'</select></label>').join('')+(idx===null&&r.variantLabel?'<div class="smalltext">Variante · '+esc(r.variantLabel)+'. Photo de la recette d’origine, voir la liste exacte des ingrédients.</div>':'')+'</div>';
}
function changeSide(r,k,v){const g=sideGroups(r).find(g=>g.k===k);if(!g||!g.opts.includes(v))return r;return sideGet(variantId(r.id,{...r.choices,[k]:v}))||r}
function recipeSide(k,v){const old=selectedRecipe;selectedRecipe=changeSide(old,k,v);recipeDetail()}
function mealSide(i,k,v){const r=get(planData()[i]);if(r){const next=changeSide(r,k,v);if(next.id===r.id)return;const checks=state.shoppingChecks[week]||{};for(const key of new Set([...Object.keys(r.ingredients),...Object.keys(next.ingredients)]))if(r.ingredients[key]!==next.ingredients[key])delete checks[key];changeMeal(i,next.id)}}
function planSelected(){const i=Number($('#side-slot').value);if(!Number.isInteger(i)||i<0||i>13||planData()[i])return;if(!changeMeal(i,selectedRecipe.id))return;modal.close();location.hash='#planning';render();toast('Repas ajouté à la semaine')}
function recipePlanPicker(){const free=planData().map((id,i)=>id?null:i).filter(i=>i!==null);return free.length?'<div class="side-plan"><label>Planifier cette version<select id="side-slot">'+free.map(i=>'<option value="'+i+'">'+dayLabels[Math.floor(i/2)]+' '+(i%2?'Soir':'Midi')+'</option>').join('')+'</select></label><button class="ghost" onclick="planSelected()">Ajouter à la semaine</button></div>':'<p class="smalltext">Semaine complète : modifie un repas depuis le planning.</p>'}
function allStockRecipes(){return [...RECIPES,...Object.values(SIDE_VARIANTS)]}

function cardSides(r){const groups=sideGroups(r);if(!groups.length)return '';return '<div class="smalltext card-sides">Avec : '+groups.map(g=>SIDE_LABEL[r.choices?.[g.k]||g.k]).join(' · ')+'</div>'}
