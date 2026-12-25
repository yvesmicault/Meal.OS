const vm=require('vm'),fs=require('fs'),assert=require('assert');const els={};
function el(s){return els[s]??(els[s]={innerHTML:'',value:'',classList:{add(){},remove(){}},addEventListener(){},showModal(){this.open=true},close(){this.open=false}})}
const store={};const context={console,document:{querySelector:el},location:{hash:'#accueil',protocol:'file:'},window:{addEventListener(){},scrollTo(){}},localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},navigator:{},setInterval:()=>1,clearInterval(){},setTimeout:()=>1,clearTimeout(){},Date,crypto:require('crypto').webcrypto,confirm:()=>true};
vm.createContext(context);const path=require('path').join(__dirname,'../');vm.runInContext(['recipes.js','guides.js','personal.js','planner.js','art.js','scenes.js','sides.js','motion.js','app.js','cook.js'].map(x=>fs.readFileSync(path+x,'utf8')).join('\n'),context);
function run(code){return vm.runInContext(code,context)}
assert(run('RECIPES.length')===20);
assert(run('RECIPES.every(r=>nutrition(r).kcal>=950&&nutrition(r).kcal<=1050)'));
run('location.hash="#recettes";render()');assert((els['#recipegrid'].innerHTML.match(/Voir la recette/g)||[]).length===20);
run('openRecipe("katsu");portions=4;recipeDetail()');assert(els['#modal'].innerHTML.includes('Démarrer la préparation'));
els['#comment']={value:'Test'};run('rate("katsu",5)');assert(run('state.ratings.katsu.stars')===5);
run('startCook("katsu",4);toggleIngredient("poulet")');assert(run('cook.checked.includes("poulet")'));assert(els['#modal'].innerHTML.includes('520 g'));
for(const id of run('RECIPES.map(r=>r.id)'))for(let i=0;i<6;i++)run('startCook("'+id+'",4);goStep('+i+')');
run('startCook("fish",4);goStep(3);adjustZone(0,"min",15);adjustZone(1,"min",25);goStep(4);toggleTimer()');assert(run('timerStatus(get(cook.id).zones[0],0).waiting')===10);assert(run('maxCook()')===25);assert(run('cook.start')>0);
run('goStep(5);finishCook()');els['#frozen']={value:'4'};run('recordCook()');assert(run('totalStock()')===4);
run('location.hash="#planning";render();autoPlan()');assert(run('new Set(planData()).size')===7);assert(run('planData().every(x=>planData().filter(y=>y===x).length===2)'));
assert(run('requirements().dishes.find(d=>d.id==="fish").make')===0);
run('let batchId=requirements().dishes.find(d=>d.make).id;let beforeCost=requirements().cost;setBatch(batchId,4)');assert(run('requirements().dishes.find(d=>d.id===batchId).extra')===2);assert(run('requirements().cost>beforeCost'));
run('let before=planData()[0];changeMeal(0,planData()[3])');assert(run('planData()[0]===before'));
run('location.hash="#suivi";render()');els['#weight']={value:'70'};els['#weightdate']={value:'2027-01-04'};run('addWeight()');assert(run('state.weights[0].kg')===70);
assert(JSON.parse(store['meal-os-v1']).weights[0].kg===70);
console.log('PASS: nutrition, catalogue, notes, 120 transitions de mode cuisine, ingrédients, 2 minuteurs SYNC, stock, planning 7×2, batch 4, estimation achat, déduction stock, suivi, persistance');
