const vm=require('vm'),fs=require('fs'),path=require('path'),assert=require('assert');const els={},el=s=>els[s]??(els[s]={innerHTML:'',value:'',classList:{add(){},remove(){}},addEventListener(){},showModal(){this.open=true},close(){this.open=false}});
const store={},ctx={console,document:{querySelector:el},location:{hash:'#recettes',protocol:'file:'},window:{addEventListener(){},scrollTo(){}},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},navigator:{},setInterval:()=>1,clearInterval(){},setTimeout:()=>1,clearTimeout(){},Date,crypto:require('crypto').webcrypto,confirm:()=>true};
vm.createContext(ctx);const root=path.join(__dirname,'..'),scripts=[...fs.readFileSync(root+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);vm.runInContext(scripts.map(f=>fs.readFileSync(root+'/'+f,'utf8')).join('\n'),ctx);const run=c=>vm.runInContext(c,ctx);
const variants=run('Object.values(SIDE_VARIANTS)'),scenes=run('SCENES'),guides=run('GUIDES'),sceneAdds=run('sceneAdds');let frames=0;
for(const r of variants){
 const base=run('sideBase('+JSON.stringify(r.id)+')');for(const [k,v] of Object.entries(r.choices)){if(k!==v){assert(!r.ingredients[k],r.id);assert.equal(r.ingredients[v],base.ingredients[k],r.id)}}
 const text=[r.prep,r.side,r.finish,...guides[r.id].prep,...guides[r.id].sauce].join(' ');
 const used=new Set();for(const sect of ['prep','sauce','plate'])for(const x of scenes[r.id][sect]){for(const k of sceneAdds(x)){assert(r.ingredients[k],r.id+' '+k);used.add(k)}for(const q of x.src||[])assert(text.includes(q),r.id+' missing '+q)}
 for(const k of Object.keys(r.ingredients))assert(used.has(k),r.id+' unused '+k);
 run('startCook('+JSON.stringify(r.id)+',4)');for(const step of [1,2,3,5]){const n=run('stepScenes(cook.id,'+step+').length');for(let i=0;i<n;i++){run('cook.step='+step+';cook.scene='+i);const f=run('sceneFrame(stepScenes(cook.id,cook.step)[cook.scene],.6,sceneCtx())');assert(!/NaN|undefined|null|Infinity/.test(f),r.id+' '+step+'.'+i+' '+(f.match(/.{30}(NaN|undefined|null|Infinity).{20}/)||[])[0]);frames++}}
}
run('openRecipe("cordon");recipeSide("brocoli","haricotsVerts");recipeSide("pommes","patateDouce")');assert(els['#modal'].innerHTML.includes('Haricots verts')&&els['#modal'].innerHTML.includes('Patate douce'));assert(run('!selectedRecipe.ingredients.brocoli&&!selectedRecipe.ingredients.pommes'));
run('changeMeal(0,selectedRecipe.id);changeMeal(1,"cordon");changeMeal(2,"cordon")');assert.equal(run('planData()[2]'),'');assert(run('requirements().amounts.haricotsVerts>0&&requirements().amounts.patateDouce>0'));
run('changeMeal(1,"");let testId=planData()[0];startCook(testId,1);goStep(5);finishCook()');els['#frozen']={value:'1'};run('recordCook()');assert(run('state.stock.at(-1).id===testId'));assert.equal(run('requirements().dishes[0].make'),0);
run('location.hash="#planning";render()');assert(els['#app'].innerHTML.includes('side-compact'));assert(run('JSON.parse(localStorage.getItem("meal-os-v1")).plan[week][0]===testId'));
console.log('PASS: '+variants.length+' variantes, '+frames+' scènes recalculées, quantités, sources, courses, stock distinct, limite de deux repas et sauvegarde.');
