/* Parcours réel dans Chromium (facultatif) : node tests/visual.cjs [dossier-captures]
   Nécessite Playwright ; sert l'application lui-même, sur un port libre. */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),out=process.argv[2];if(out)fs.mkdirSync(out,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=http.createServer((q,s)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(root)||!fs.existsSync(f)){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
const SIZES={iphone:{width:390,height:844},'iphone-se':{width:375,height:667},'iphone-paysage':{width:844,height:390},ipad:{width:820,height:1180},'ipad-paysage':{width:1180,height:820}};
(async()=>{
 await new Promise(r=>server.listen(0,r));const url='http://localhost:'+server.address().port+'/';
 const browser=await chromium.launch(),errors=[];
 const open=async(size,opt={})=>{const c=await browser.newContext({viewport:SIZES[size],hasTouch:true,deviceScaleFactor:2,serviceWorkers:'block',...opt}),p=await c.newPage();p.on('pageerror',e=>errors.push(size+' '+e.message));p.on('console',m=>m.type()==='error'&&errors.push(size+' '+m.text()));await p.goto(url);return p};
 const shot=async(p,n)=>out&&p.screenshot({path:path.join(out,n+'.png')});
 const show=(p,id,n,step,scene,t)=>p.evaluate(([id,n,step,scene,t])=>{startCook(id,n);goStep(step);if(scene)goScene(scene);if(t!==undefined)scrubScene(t*1000)},[id,n,step,scene,t]);
 // 1. Aucun débordement, cibles tactiles suffisantes, sur tous les gestes et formats.
 await Promise.all(Object.keys(SIZES).map(async size=>{const p=await open(size);const bad=await p.evaluate(()=>{const bad=[];for(const r of RECIPES)for(let s=0;s<6;s++){startCook(r.id,4);goStep(s);const N=Math.max(1,stepScenes(r.id,s).length);for(let i=0;i<N;i++){if(i)goScene(i);if(modal.scrollWidth>modal.clientWidth+1)bad.push(r.id+s+'.'+i+' déborde');for(const b of modal.querySelectorAll('.player button,.cook-footer button,.portion-picker button')){const q=b.getBoundingClientRect();if(q.height<40||q.width<40)bad.push(r.id+s+' cible '+b.textContent)}
   const f=modal.querySelector('#stage svg');if(f)for(const t of f.querySelectorAll('text')){const q=t.getBBox();if(q.x<-1||q.x+q.width>361)bad.push(r.id+s+'.'+i+' texte coupé '+t.textContent)}}}return [...new Set(bad)]});assert.deepEqual(bad,[],size);await p.close()}));
 // 2. Lecture, pause, avance, rejouer, balayage.
 let p=await open('iphone');await show(p,'katsu',2,1);await p.waitForTimeout(900);let t=await p.evaluate(()=>player.t);assert(t>.05,'lecture automatique');
 await p.click('#play');t=await p.evaluate(()=>player.t);await p.waitForTimeout(400);assert.equal(await p.evaluate(()=>player.t),t,'pause');
 await p.locator('#scrub').fill('500');assert.equal(await p.evaluate(()=>player.t),.5);await p.click('#replay');await p.waitForTimeout(200);assert(await p.evaluate(()=>player.t<.5&&player.playing));
 await p.evaluate(()=>{player.t=.985});await p.waitForTimeout(500);assert.equal(await p.textContent('#play'),'Revoir');
 const swipe=(a,b)=>p.evaluate(([a,b])=>{const el=document.querySelector('.stage'),q=el.getBoundingClientRect(),T=x=>new Touch({identifier:1,target:el,clientX:x,clientY:q.y+60});el.dispatchEvent(new TouchEvent('touchstart',{touches:[T(a)],changedTouches:[T(a)],bubbles:true}));el.dispatchEvent(new TouchEvent('touchend',{touches:[],changedTouches:[T(b)],bubbles:true}))},[a,b]);
 await swipe(300,100);assert.equal(await p.evaluate(()=>cook.scene),1);await swipe(100,300);assert.equal(await p.evaluate(()=>cook.scene),0);
 await p.click('#portion-4');assert((await p.textContent('.scene-qty')).includes('520 g'));await p.close();
 // 3. Mouvement réduit demandé par le système.
 p=await open('iphone',{reducedMotion:'reduce'});await show(p,'cordon',2,1,1);assert(await p.locator('.stills li').count()>=4);await shot(p,'iphone-mouvement-reduit-cordon');await p.close();
 // 4. Minuteurs : les paniers suivent la recette, SYNC décale le départ.
 p=await open('ipad');await show(p,'fish',2,4);await p.click('text=Lancer les minuteurs');await p.evaluate(()=>{cook.start-=18*60000});await p.waitForTimeout(1200);assert((await p.textContent('#machine')).includes('Cuisson')||(await p.textContent('#machine')).includes('mi-cuisson'));await shot(p,'ipad-fish-cuisson');await p.close();
 // 5. Planning, courses, stock, suivi restent fonctionnels.
 p=await open('ipad');await p.evaluate(()=>{location.hash='#planning'});await p.waitForTimeout(200);await p.evaluate(()=>generateWeek());assert.equal(await p.evaluate(()=>new Set(planData()).size),7);await shot(p,'ipad-planning');
 for(const h of ['accueil','recettes','stock','suivi']){await p.evaluate(h=>{location.hash='#'+h},h);await p.waitForTimeout(100);assert((await p.textContent('#app')).length>50,h)}await p.close();
 // 5 bis. Pack Notion fictif importé localement, présent dans l'export, notation conservée.
 p=await open('ipad');const n=await p.evaluate(async()=>{const pack={type:'meal-os-recipe-pack',version:1,recipes:[{id:'notion-exemple-1',name:'Fiche fictive',family:'Test',tools:['Four'],ingredientsText:'exemple',stepsText:'exemple'}]};await importNotionPack(new File([JSON.stringify(pack)],'pack.json'));location.hash='#recettes';render();let blob=null;const old=URL.createObjectURL;URL.createObjectURL=b=>{blob=b;return old.call(URL,b)};exportData();return [state.privateRecipes.length,JSON.parse(await blob.text()).privateRecipes[0].name,document.querySelector('#app').textContent.includes('Fiche fictive')]});assert.deepEqual(n,[1,'Fiche fictive',true]);await p.close();
 // 6. Hors ligne : le mode cuisine s'ouvre sans réseau.
 {const c=await browser.newContext({viewport:SIZES.iphone});p=await c.newPage();p.on('pageerror',e=>errors.push('hors-ligne '+e.message));await p.goto(url);await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();await c.setOffline(true);await p.reload();await p.evaluate(()=>{startCook('lasagna',2);goStep(1);goScene(2)});assert(await p.locator('#stage svg').count()===1,'hors ligne');await c.close()}
 if(out)await Promise.all(['iphone','ipad'].map(async size=>{const p=await open(size);for(const [n,...a] of [['katsu-aplatir','katsu',2,1,0,.5],['katsu-panure','katsu',2,1,1,.52],['katsu-sauce','katsu',2,2,2,.7],['katsu-dressage','katsu',2,5,0,1],['cordon-pliage','cordon',2,1,1,.66],['falafel-mixage','falafel',2,1,1,.8],['falafel-faconnage','falafel',2,1,2,.42],['lasagnes-couches','lasagna',2,1,2,.6],['butter-marinade','butter',2,1,1,.75],['butter-reduction','butter',2,2,2,.72],['fish-sauce-froide','fish',2,2,0,.75],['fish-sync','fish',2,3,1,.75],['ingredients','katsu',2,0,0]]){await show(p,...a);await p.waitForTimeout(300);await shot(p,size+'-'+n)}await p.close()}));
 await browser.close();server.close();assert.deepEqual(errors,[]);console.log('PASS: 5 formats sans débordement, lecteur, balayage, mouvement réduit, minuteurs, planning, import privé et export, pages, hors ligne');
})().catch(e=>{console.error(e);process.exit(1)});
