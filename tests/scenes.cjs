/* Cohérence recette → guide → scènes, sans navigateur. */
const vm=require('vm'),fs=require('fs'),path=require('path'),assert=require('assert');
const els={},el=s=>els[s]??(els[s]={innerHTML:'',value:'',textContent:'',classList:{add(){},remove(){}},addEventListener(){},setAttribute(){},focus(){},scrollIntoView(){},showModal(){this.open=true},close(){this.open=false}});
let reduce=false;const store={};
const ctx={console,document:{querySelector:el},location:{hash:'#accueil',protocol:'file:'},window:{addEventListener(){},scrollTo(){}},matchMedia:()=>({matches:reduce}),localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},navigator:{},setInterval:()=>1,clearInterval(){},setTimeout:()=>1,clearTimeout(){},Date,crypto:require('crypto').webcrypto,confirm:()=>true};
vm.createContext(ctx);const root=path.join(__dirname,'..');
const scripts=[...fs.readFileSync(root+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
vm.runInContext(scripts.map(f=>fs.readFileSync(root+'/'+f,'utf8')).join('\n'),ctx);
const run=c=>vm.runInContext(c,ctx),PARTS=['prep','sauce','plate'];
const recipes=run('RECIPES'),SCENES=run('SCENES'),GUIDES=run('GUIDES'),KINDS=run('KINDS'),adds=run('sceneAdds');
assert.deepEqual(Object.keys(SCENES).filter(id=>!id.includes('--')).sort(),recipes.map(r=>r.id).sort());
const flat=l=>l.join(' ');let scenes=0,frames=0;
for(const r of recipes){
 const s=SCENES[r.id],text=flat([r.prep,r.side,r.finish,...GUIDES[r.id].prep,...GUIDES[r.id].sauce]),used=new Set();
 const parts=PARTS.flatMap(p=>s[p]);
 for(const x of parts){
  assert(KINDS[x.kind],r.id+' '+x.kind);assert(x.src?.length,r.id+' « '+x.title+' » sans source');
  for(const q of x.src)assert(text.includes(q),r.id+' : extrait absent de la recette → '+q);
  for(const k of adds(x)){assert(r.ingredients[k],r.id+' : ingrédient hors recette → '+k);used.add(k)}
 }
 for(const k of Object.keys(r.ingredients))assert(used.has(k),r.id+' : ingrédient jamais montré → '+k);
 // Un ingrédient « déjà en place » doit réellement avoir été ajouté plus tôt.
 const seen=new Set();for(const x of parts){for(const it of [...(x.items||[]),...(x.on||[])].map(i=>Array.isArray(i)?i[0]:i))if(it[0]==='*')for(const k of it.slice(1).split('+'))if(r.ingredients[k])assert(seen.has(k),r.id+' : '+k+' utilisé avant préparation');adds(x).forEach(k=>seen.add(k))}
 // Panure toujours dans l'ordre farine → œuf → chapelure, présente si et seulement si la recette a une chapelure panée.
 for(const x of parts.filter(x=>x.kind==='bread'))assert.deepEqual([...x.items].slice(0,3),['farine','oeuf','chapelure']);
 r.zones.forEach((z,i)=>assert(!z||s.load[i],r.id+' : tiroir '+(i+1)+' non illustré'));
 for(let n=1;n<=4;n++){run(`startCook("${r.id}",${n})`);for(const step of [1,2,3,5]){const N=run(`stepScenes("${r.id}",${step}).length`);assert(N>0);for(let i=0;i<N;i++){
  run(`cook.step=${step};cook.scene=${i}`);const res=run(`(()=>{const c=sceneCtx(),s=stepScenes(cook.id,cook.step)[cook.scene],ph=scenePhases(s,c);return {ph,svg:[0,.2,.4,.6,.8,1].map(t=>sceneFrame(s,t,c)),again:sceneFrame(s,.4,c)}})()`);
  assert(res.ph[0][0]===0&&res.ph.every((p,j)=>!j||p[0]>res.ph[j-1][0]),r.id+' phases');
  for(const f of res.svg){assert(!/NaN|undefined|null|Infinity/.test(f),r.id+' '+step+'.'+i+' n='+n+' : '+(f.match(/.{40}(NaN|undefined|null|Infinity).{20}/)||[])[0]);frames++}
  const norm=x=>x.replace(/[ck]\d+(_\d+)?/g,'');assert(norm(res.svg[2])===norm(res.again),'rendu non déterministe');
  if(n===1)scenes++;
 }}}
}
// Quantités : l'affichage suit le nombre de portions.
run('startCook("katsu",1);goStep(1)');assert(els['#modal'].innerHTML.includes('130 g'));
run('setCookPortions(4)');assert(els['#modal'].innerHTML.includes('520 g')&&run('cook.step===1'));
run('setCookPortions(5)');assert(run('cook.n')===4);
// Fil chronologique : avancer jusqu'au bout puis revenir passe par les mêmes gestes.
run('startCook("cordon",2)');const trail=[];for(let i=0;i<60;i++){trail.push(run('cook.step+"."+cook.scene'));if(run('cook.step===5&&lastScene()'))break;run('cookNext()')}
assert(new Set(trail).size===trail.length);for(const t of [...trail].reverse()){assert(run('cook.step+"."+cook.scene')===t);if(t!=='0.0')run('cookPrev()')}
run('goStep(5,true);cookNextScene()');assert(run('cook.finished')===false&&els['#modal'].innerHTML.includes('Enregistrer les portions'));
// Le panneau reprend les réglages modifiés et le décalage SYNC.
run('startCook("fish",2);goStep(3);adjustZone(0,"min",15);adjustZone(0,"temp",185);goScene(1)');
const panel=run('scenePhases(stepScenes("fish",3)[1],sceneCtx()).map(p=>p[1]).join("|")');assert(panel.includes('Tiroir 1 : 185 °C · 15 min')&&panel.includes('le tiroir 1 attend 10 min'),panel);
run('goStep(4);toggleTimer();setCookPortions(1)');assert(run('cook.n')===2,'portions verrouillées pendant la cuisson');
// Mouvement réduit : images fixes, aucune lecture automatique ; choix manuel mémorisé.
reduce=true;run('startCook("katsu",2);goStep(1)');assert(els['#modal'].innerHTML.includes('class="stills"')&&!run('player.playing'));
run('toggleStills()');assert(run('state.stillFrames')===false&&els['#modal'].innerHTML.includes('id="stage"'));
// Hors ligne : chaque script et style de la page est mis en cache.
const sw=fs.readFileSync(root+'/sw.js','utf8');for(const f of [...scripts,'style.css'])assert(sw.includes("'./"+f+"'"),f+' absent du cache');
console.log('PASS: '+scenes+' scènes, '+frames+' images calculées (1–4 portions), sources textuelles exactes, tous les ingrédients montrés, ordre, retour, SYNC, mouvement réduit, cache');
