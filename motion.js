/* Moteur V0.4 : chaque geste est une fonction du temps t (0→1).
   Pause, retour, images fixes et tests utilisent donc exactement le même dessin. */
const LIQUID=new Set(['creme','coco','lait','yaourt','oeuf','huile','moutarde','soja','miel','gochujang','tahini','cacahuete','sauceChili','citron','tomate','beurre','eau']);
const POWDER=new Set(['farine','chapelure','curry','epices']);
const SMALL={boeuf:26,riz:46,semoule:80,pois:44,poisChiches:34,haricots:20,oignon:15,carotte:18,poivron:13,champignon:12,concombre:20,cornichons:16,pates:22,spaetzle:26,pommes:11,brocoli:11,haricotsVerts:18,poulet:10,tofu:13,fromage:16};
const baseKey=x=>/^[*~!]/.test(x)?null:x;
/* Ingrédients ajoutés dans une scène (hors éléments déjà préparés). */
function sceneAdds(s){
 const list=s.kind==='cut'?s.items.map(x=>x[0]):[...(s.on||[]).map(x=>x[0]),...(s.items||[])];
 return [...new Set(list.flatMap(x=>baseKey(x)?x.split('+'):[]))];
}
const partScenes=(id,part)=>part==='load'?[{kind:'load',title:SCENES[id].load[0][1]==='plat'?'Glisser le plat dans le tiroir':'Remplir en une seule couche',items:[]},{kind:'panel',title:'Régler et synchroniser',items:[]}]:SCENES[id]?.[part]||[];
const sceneShares=(id,k)=>['prep','sauce','plate'].flatMap(p=>partScenes(id,p)).filter(s=>sceneAdds(s).includes(k)).length;
const grams=(r,k,n)=>Math.round(r.ingredients[k]*n)+' g';
const splitNote=(r,k)=>sceneShares(r.id,k)>1?' au total':'';

/* File d'ingrédients : nom et quantité, dans l'ordre d'ajout. */
function queueRows(s,c){return s.items.map(x=>{const h=x[0];
 if(h==='!')return {act:x.slice(1),name:x.slice(1),sub:s.note&&/Cuire|Gonfler/.test(x)?s.note:'action'};
 if(h==='~')return {k:'eau',pseudo:x.slice(1),name:x.slice(1),sub:'à ajuster'};
 if(h==='*'){const k=x.slice(1);return ING[k]?{k,done:1,name:shortName(k).replace(/ s(ec|èches)$/,''),sub:s.cooked?'cuisson faite':'déjà en place'}:{k:'sauce',done:1,name:k,sub:'déjà en place'}}
 return {k:x,name:shortName(x),sub:grams(c.r,x,c.n)+splitNote(c.r,x)}})}
function drawQueue(rows,active,color){const h=Math.min(35,222/rows.length);return rows.map((q,i)=>{const y=10+i*h,on=i===active,past=i<active;
 return fade(on?1:past?.82:1,R(8,y,116,h-3,8,on?'#26443a':'#fffaf0',on?null:'#d9cfb8',1)+(q.act?L('M15 '+f1(y+h/2-1.5)+'h8m-3.5 -3.5l3.5 3.5l-3.5 3.5',on?'#f3c58f':'#a5522a',2):O(19.5,y+h/2-1.5,5.5,q.pseudo&&!/eau/i.test(q.pseudo)?'#8c8476':q.k==='sauce'?color:COL[q.k]||'#ccc','rgba(60,45,25,.45)',1))
 +T(30,y+h/2-3,q.name,{size:q.name.length>15?9.8:11.6,fill:on?'#fffaf0':'#26342b'})+T(30,y+h/2+9.4,q.sub,{size:h<32&&q.sub.length>13?10:11,w:q.done||q.pseudo||q.act?500:800,fill:on?'#f6d3a5':past?'#4e5a50':'#8a431f'}))+(past&&!q.act?T(121,y+h/2-3,'✓',{size:10,fill:'#2f6b4a',a:'end'}):'')}).join('')}
const queuePhases=(s,c)=>{const rows=queueRows(s,c),m=rows.length;return rows.map((q,i)=>[i/m*.9,q.act?q.act+(s.note&&q.sub===s.note?' · '+s.note.toLowerCase():''):q.done?q.name+' : '+q.sub:q.pseudo?q.name:shortName(q.k)+' · '+q.sub]).concat([[.93,s.mash?'Purée lisse':s.kind==='blend'?'Texture encore grossière':s.coat?'Tous les morceaux sont enrobés':s.v==='pot'?'Prêt à égoutter':s.v==='steam'?'Vérifier la tendreté':'Mélange prêt']])};
function queueState(s,t){const m=s.items.length,x=clamp(t/.9)*m,i=Math.min(m-1,Math.floor(x));return {m,i:t>=.93?m:i,local:i<m?clamp(x-i):1,seg:j=>clamp(x-j)}}

const HEAT={doux:'Feu doux',feu:'Sur le feu'};
const PIECES=(k,n)=>({'escalope':n,'saumon':n,'boulette':Math.min(12,4*n),'galette':Math.min(12,4*n)}[k]||Math.min(12,3+3*n));
function trayGrid(on,x,y,w,h,num,o={}){const [k,st,form,tint]=on,keys=k.replace('*','').split('+'),cols=form==='escalope'?(num>2?2:1):Math.max(2,Math.ceil(Math.sqrt(num*w/h))),rows=Math.ceil(num/cols),s=Math.min(form==='escalope'||keys[0]==='saumon'?1.35:1.5,w/cols/(form==='escalope'||keys[0]==='saumon'?70:29),h/rows/(form==='escalope'||keys[0]==='saumon'?42:27));let d='';
 for(let i=0;i<num;i++){const key=keys[i%keys.length],a=o.appear?ramp(o.appear(i),0,1):1;d+=fade(a,at(x+w*(i%cols+.5)/cols,y+h*(Math.floor(i/cols)+.5)/rows-(1-a)*26,piece(key,{st:st==='farine'?'raw':st,form,tint,b:o.b||0}),s*.94,form==='escalope'?-4:(i*37%24)-12))}return d}

const KINDS={
/* Découpe : la forme entière est réellement tranchée en cellules qui s'écartent. */
cut:{view:'Vue de dessus',dur:7,
 phases:(s,c)=>s.items.flatMap(([k,style],i)=>{const q=k.replace('*',''),z=s.items.length,a=i/z,label={emince:'Trancher finement',des:'Lanières, puis petits dés',cubes:'Lanières, puis cubes réguliers',lamelles:'Tailler en lamelles',quartiers:'Couper en quartiers réguliers',fleurettes:'Détacher les fleurettes'}[style];return [[a,shortName(q)+' · '+grams(c.r,q,c.n)],[a+.14/z,label],[a+.82/z,'Morceaux de taille régulière']]}),
 draw(s,t,c){const z=s.items.length,bh=z>1?98:196;let d=board(14,14,332,212);if(z>1)d+=L('M28 120H332','#b88a51',1.2,' stroke-dasharray="4 5"');
 s.items.forEach(([key,style],i)=>{const k=key.replace('*',''),tt=clamp(t*z-i),cy=14+bh*(i+.5)+(z>1?i*8+2:0),sc=z>1?1.25:1.75,cx=z>1?218:232;d+=T(28,cy-8,shortName(k),{size:12.5,w:750})+T(28,cy+9,grams(c.r,k,c.n),{size:14,w:800,fill:'#7a3514'});d+=at(cx,cy,cutShape(k,style,tt),sc);if(tt>.1&&tt<.86)d+=cutKnife(k,style,tt,cx,cy,sc,z>1?.85:1.15)});return d}},
/* Bols, poêles, casseroles, vapeur : les ingrédients entrent dans l'ordre. */
vessel:{view:'Vue de dessus',dur:s=>Math.max(6,2+s.items.length*1.55),phases:queuePhases,
 draw(s,t,c){const q=queueState(s,t),rows=queueRows(s,c),cx=236,cy=124,rad=74,hot=s.heat,spin=t*s.items.length*2.1;
 let d=vessel(s.v,cx,cy,rad,hot),mixc=null,w=0,liquid=0,reduce=0,mash=0,finish=0,solids='';
 rows.forEach((x,j)=>{const p=q.seg(j);if(p<=0)return;
  if(x.act){if(/Rédui|Épaiss|Mijot/.test(x.act))reduce=/Épaiss/.test(x.act)?reduce:ramp(p,0,1);if(/Écraser/.test(x.act))mash=ramp(p,0,.9);finish=Math.max(finish,p);return}
  if(LIQUID.has(x.k)||POWDER.has(x.k)||x.k==='sauce'){const col=x.k==='sauce'?s.to:(x.pseudo&&!/eau/i.test(x.pseudo)?null:COL[x.k]);if(col){const m=ramp(p,.35,1),wt=x.k==='sauce'?3:/^(creme|yaourt|tomate|lait|coco|semoule)$/.test(x.k)?2:x.k==='huile'||x.k==='beurre'?.4:x.k==='eau'?(s.v==='bowl'||s.v==='pan'?.35:3):1;mixc=mixc?blend(mixc,col,m*wt/(w+wt)):col;w+=wt*m;liquid=wt===.4?Math.max(liquid,.12*ramp(p,.25,.8)):Math.max(liquid,x.k==='eau'||wt>1?ramp(p,.25,.8):Math.max(liquid,ramp(p,.25,.8)*(liquid?1:.72)))}}});
 const end=ramp(t,.86,.98);if(mixc&&s.v!=='steam')mixc=blend(mixc,s.to,Math.max(end,finish*.7));if(s.coat&&mixc)liquid*=.92;
 const LR=(rad-6)*(.55+.45*liquid)*(1-reduce*.13);
 if(s.v==='steam'){d+=O(cx,cy,rad-6,'#cfe3e6','#a9c6ca');d+=O(cx,cy,rad-10,'#b9c3bf','#87938e',2);for(let a=0;a<18;a++)d+=O(cx+Math.cos(a*2.4)*Math.sqrt(a/18)*60,cy+Math.sin(a*2.4)*Math.sqrt(a/18)*60,3,'#7f8c87')}
 else if(mixc)d+=O(cx,cy,LR,mixc,shade(mixc,.16),1.5)+(s.v==='pot'&&!s.mash?'':at(cx,cy,L('M-40 -14Q-10 -36 28 -24M-34 20Q4 40 40 12',blend(mixc,'#ffffff',.35),3),LR/74,spin*40));
 rows.forEach((x,j)=>{const p=q.seg(j);if(p<=0||x.act||LIQUID.has(x.k)||x.k==='sauce'||x.pseudo)return;const land=ramp(p,0,.45),m=clamp(p);
  if(POWDER.has(x.k)){if(p<1)solids+=fade(1-ramp(p,.55,1),scatter('_',26,cx,cy,44,j+2,{tint:COL[x.k]},.55,land));return}
  const n=Math.round((SMALL[x.k]||12)*(['riz','semoule'].includes(x.k)||s.cooked?1:1)),cooked=s.cooked||(hot&&s.v==='pan'?clamp(q.seg(j)*.35+(t-j/q.m)*.8):0),swell=s.v==='pot'&&x.k!=='pommes'?1+(x.k==='riz'?.45:.12)*ramp(t,.5,.95):x.k==='semoule'?1+.8*ramp(t,.45,.95):1;
  const tint=s.coat?(end||finish?blend(COL[x.k],s.to,Math.max(end,finish)):null):s.cooked||(hot&&s.v==='pan'&&!['haricots'].includes(x.k)&&end>.4)?s.to:null;
  const meltS=s.mash?1-mash:s.paste&&x.k!=='oignon'?1-.75*Math.max(finish,end):x.k==='fromage'&&hot?1-ramp(t,(j+1)/q.m*.9,.97):1;
  if(meltS<=.02)return;const pc=x.k==='fromage'?null:x.k;
  solids+=fade((s.v==='steam'?1:meltS),at(cx,cy,pc?scatter(pc,n,0,0,rad*(s.cooked&&rows.length>3?.72:.74),j*3+1,{b:s.v==='pan'?cooked:0,tint,form:s.form&&x.k==='poulet'?s.form:''},(x.k==='poulet'||x.k==='brocoli'||x.k==='pommes'?1.15:1)*swell*(s.mash?.6+.4*meltS:1),land):at(0,0,whole('fromage'),1.25*land),1,s.v==='steam'?0:spin*22))});
 if(s.paste&&(finish>0||end>0)){const a=Math.max(finish,end);solids+=fade(a,P('M'+(cx-46)+' '+(cy+6)+'q-4 -34 30 -40q42 -8 58 18q14 32 -14 46q-52 20 -74 -24z',s.to,shade(s.to,.25),2)+scatter('oignon',12,cx,cy,34,4,{},.55)+scatter('_',14,cx,cy,38,7,{tint:COL.chapelure},.4))}
 if(s.mash&&mash>0)solids+=fade(mash,O(cx,cy,rad-8,s.to,'#cfae55',2)+[52,38,24,11].map((r,i)=>L('M'+(cx-r)+' '+cy+'a'+r+' '+(r*.8)+' 0 0 1 '+(2*r)+' 0','#fff3c6',4)+L('M'+(cx-r+4)+' '+(cy+9)+'a'+r+' '+(r*.8)+' 0 0 0 '+(2*r-8)+' 0','#e6cb7c',3)).join(''));
 d+=solids;
 const cur=rows[q.i];
 if(cur&&!cur.act&&q.local<.5){const col=cur.k==='sauce'?s.to:cur.pseudo&&!/eau/i.test(cur.pseudo)?'#8c8476':COL[cur.k],p=q.local/.5,x0=150,y0=26;d+=at(lerp(140,cx-40,ramp(p,0,.3)),lerp(24,34,ramp(p,0,.3)),O(0,0,17,'#fffdf7','#b9b3a2',2)+O(0,0,12.5,col,shade(col,.2),1),1);if(LIQUID.has(cur.k)||cur.k==='sauce')d+=L('M'+(cx-32)+' 44Q'+(cx-14)+' 58 '+(cx-8)+' '+f1(lerp(50,cy,p)),shade(col,.08),7);else for(let i=0;i<7;i++){const f=(p*1.6+i*.14)%1;d+=O(cx-32+f*26+(i%3)*5,44+f*62,2.6,col,shade(col,.3),.8)}}
 if(cur&&(cur.act||q.local>.5)&&s.v!=='steam'&&!(s.v==='pot'&&!s.mash))d+=s.mash&&cur.act?at(cx+Math.sin(spin*3)*22,cy+Math.cos(spin*7)*12,masher(),1,28):at(cx+Math.cos(spin*2.4)*26,cy+Math.sin(spin*2.4)*20,spoon(),1,32);
 if(hot&&t>.12){for(let i=0;i<8;i++){const p=(t*7+i*.37)%1,a=i*2.4;if(s.v!=='steam'&&(liquid||mixc))d+=fade((1-p)*.8,O(cx+Math.cos(a)*48,cy+Math.sin(a)*46,2+p*4,'none',shade(mixc||'#eee',.25),1.3))}d+=steam(cx+6,40,t)}
 if(reduce>0||rows.some(x=>/Rédui|Mijot/.test(x.act||''))){const h=lerp(30,/Rédui/.test(rows.map(x=>x.act).join())?13:20,reduce);d+=R(300,176,54,54,9,'#fffaf0','#d9cfb8',1)+L('M308 186V219H346V186','#39423d',2.6)+R(309.5,217.5-h,35,h,1,mixc||'#ddd')+L('M305 '+187.5+'h5M344 187.5h6','#a5522a',2)+(reduce>.05?arrow(327,184,327,Math.max(192,214-h),'#a5522a'):'')+T(327,227.5,'niveau',{size:8,a:'middle'})}
 return d+drawQueue(rows,q.i,s.to)+chip(352,8,hot?HEAT[hot]:'Hors feu',hot?'#9a3f16':'#2d5b66')}},
/* Panure : trois bains, la surface de la pièce change à chaque passage. */
bread:{view:'Vue de dessus',dur:9,phases:(s,c)=>[[0,'1 · Farine '+grams(c.r,'farine',c.n)],[.18,'Voile fin, secouer l’excédent'],[.32,'2 · Œuf battu '+grams(c.r,'oeuf',c.n)],[.5,'Laisser égoutter'],[.64,'3 · Chapelure '+(s.herbs?'+ épices ':'')+grams(c.r,'chapelure',c.n)],[.8,'Presser pour faire adhérer'],[.94,'Pièce entièrement panée']],
 draw(s,t,c){const xs=[64,180,296],keys=['farine','oeuf','chapelure'],k=s.k;let d='';const seg=Math.min(2,Math.floor(t/.315)),p=clamp((t-seg*.315)/.315),r=rng(4);
 xs.forEach((x,i)=>{const on=i===seg&&t<.95;d+=shadow(x+3,147,54,50)+O(x,140,52,'#fffdf7',on?'#a5522a':'#c5bda9',on?3.5:2)+O(x,140,43,i===1?'#f3bd3c':i?'#dba75b':'#fbf7ec',i===1?'#c98f22':i?'#a8712c':'#ddd2ba',1.5);
  if(i===1)d+=L('M'+(x-24)+' 128Q'+(x-6)+' 112 '+(x+18)+' 118','#ffe594',4);else for(let j=0;j<26;j++){const a=r()*7,q=Math.sqrt(r())*39;d+=O(x+Math.cos(a)*q,140+Math.sin(a)*q,1.6,i?(s.herbs&&j%3===0?'#5f8a3e':j%2?'#f4d08d':'#b07a35'):'#e5dac3')}
  d+=O(x-44,92,11,on?'#a5522a':'#26443a')+T(x-44,96.4,String(i+1),{size:12,w:800,fill:'#fff',a:'middle'})+T(x,211,shortName(keys[i])+(i===2&&s.herbs?' + épices':''),{size:11.5,a:'middle'})+T(x,227,grams(c.r,keys[i],c.n)+(i===2&&s.herbs?' + '+grams(c.r,'epices',c.n):''),{size:13.5,w:800,fill:'#7a3514',a:'middle'})});
 d+=arrow(118,72,128,72)+arrow(234,72,244,72);
 const st=['raw','farine','oeuf','pane'],state=p>.45?st[seg+1]:st[seg],down=ramp(p,0,.25)-ramp(p,.7,.88),move=seg<2?ramp(p,.86,1):0,x=lerp(xs[seg],xs[Math.min(2,seg+1)],move),y=lerp(46,138,down),flip=p>.3&&p<.62?Math.cos((p-.3)/.32*Math.PI*2):1,sy=Math.max(.14,Math.abs(flip));
 const item=(s.form==='escalope'?slab(k,state):[[-24,4],[1,-7],[24,6]].map(([a,b])=>at(a,b,piece(k,{st:state}).replace(/#efb39b/g,state==='farine'?'#fbf6ea':state==='oeuf'?'#f3c04a':'#efb39b'),1.15)).join(''));
 d+=E(x+4,y+lerp(26,12,down),34,8,'rgba(68,52,30,.18)')+at(x,y,item,s.form==='escalope'?.82:1,0,(s.form==='escalope'?.82:1)*sy);
 if(p>.62&&p<.86)for(let i=0;i<6;i++){const f=((p-.62)*5+i*.17)%1;d+=seg===1?drop(x-22+i*9,y+22+f*36,'#f3bd3c',.75*(1-f*.4)):O(x-24+i*10,y+20+f*38,1.8,seg?'#c98f45':'#fff','#cdbf9f',.6)}
 if(seg===2&&p>.3&&p<.66)d+=at(x+12,y-10-Math.abs(Math.sin(p*20))*7,hand(),.9,-24);
 return d}},
/* Aplatissement en coupe, avec cote d'épaisseur. */
flatten:{view:'Vue en coupe',dur:6,phases:(s,c)=>[[0,shortName(s.items[0])+' · '+grams(c.r,s.items[0],c.n)],[.15,'Aplatir du centre vers les bords'],[.8,'Épaisseur régulière = cuisson régulière']],
 draw(s,t,c){const k=s.items[0],q=ramp(t,.14,.8),y=184,w=lerp(64,112,q),hl=lerp(26,20,q),hc=lerp(66,21,q),col=COL[k],cx=180,e=shade(col,.32);
 let d=R(26,y,308,20,6,'#d9b27d','#b88a51',2)+R(40,y+20,20,14,3,'#b88a51')+R(300,y+20,20,14,3,'#b88a51');
 d+=fade(q*.75*(1-ramp(t,.8,.88)),L('M'+(cx-64)+' '+(y-2)+'C'+(cx-70)+' '+(y-34)+' '+(cx-30)+' '+(y-66)+' '+cx+' '+(y-66)+'C'+(cx+34)+' '+(y-64)+' '+(cx+74)+' '+(y-24)+' '+(cx+64)+' '+(y-2),'#a5522a',1.6,' stroke-dasharray="5 5"'));
 d+=P('M'+f1(cx-w)+' '+(y-1)+'C'+f1(cx-w-10)+' '+f1(y-hl)+' '+f1(cx-w*.5)+' '+f1(y-hc)+' '+cx+' '+f1(y-hc)+'C'+f1(cx+w*.5)+' '+f1(y-hc)+' '+f1(cx+w+10)+' '+f1(y-hl)+' '+f1(cx+w)+' '+(y-1)+'Z',col,e,2.2);
 for(let i=-2;i<3;i++)d+=L('M'+f1(cx+i*w*.3-14)+' '+f1(y-hc*.42)+'q14 -5 28 0',blend(col,'#fff',.5),2.2);
 const roll=t>.12&&t<.84?Math.sin((t-.12)*22):0,rx=cx+roll*w*.62,lift=t<.12?50*(1-t/.12)+8:t>.84?ramp(t,.84,.95)*60:0,ry=y-lerp(hc,hl,Math.abs(roll)*.5)-20-lift;
 d+=fade(1-ramp(t,.88,.97),O(rx,ry,20,'#c99a66','#8a6036',2)+O(rx,ry,8,'#8a6036')+L('M'+f1(rx-12)+' '+f1(ry-9)+'q6 -7 15 -6','#ecc79a',3)+(t>.12&&t<.84?arrow(rx-34,ry-26,rx+34,ry-26)+L('M'+f1(rx-34)+' '+f1(ry-26)+'l7 -4M'+f1(rx-34)+' '+f1(ry-26)+'l7 4','#a5522a',2):''));
 if(t>.8)d+=fade(ramp(t,.9,.96),[-.7,0,.7].map(f=>L('M'+f1(cx+f*w)+' '+(y-22-24)+'v16m-4 -5l4 5l4 -5','#26443a',2)).join('')+T(cx,y-58,'même épaisseur partout',{size:13,w:750,fill:'#26443a',a:'middle'}));
 return d+T(20,30,shortName(k),{size:13,w:750})+T(20,48,grams(c.r,k,c.n),{size:15,w:800,fill:'#7a3514'})+T(20,65,'pour '+c.n+' portion'+(c.n>1?'s':''),{size:10.5,w:500})}},
/* Cordon bleu : garniture sur une moitié, pliage, bords scellés. */
fold:{view:'Vue en coupe',dur:9,phases:(s,c)=>[[0,'Poulet aplati, bien à plat'],[.12,'Jambon · '+grams(c.r,'jambon',c.n)+' sur une seule moitié'],[.32,'Fromage · '+grams(c.r,'fromage',c.n)+' au centre, bords libres'],[.52,'Rabattre l’autre moitié'],[.76,'Presser les bords pour sceller'],[.92,'Garniture enfermée, prête à paner']],
 draw(s,t,c){const y=176,col=COL.poulet,e=shade(col,.32),ham=ramp(t,.12,.27),ch=ramp(t,.32,.47),f=ramp(t,.52,.74),seal=ramp(t,.77,.9);
 let d=R(26,y+2,308,18,6,'#d9b27d','#b88a51',2)+R(40,y+20,20,14,3,'#b88a51')+R(300,y+20,20,14,3,'#b88a51');
 if(t<.52)d+=L('M180 '+(y-34)+'V'+(y+16),'#a5522a',1.6,' stroke-dasharray="4 4"')+T(180,y-40,'pliure',{size:10.5,fill:'#8a431f',a:'middle'});
 d+=P('M178 '+(y-16)+'H300Q'+(312)+' '+(y-8)+' 300 '+y+'H178Z',col,e,2)+L('M196 '+(y-8)+'h22M240 '+(y-7)+'h30',blend(col,'#fff',.5),2.2);
 if(ham>0)d+=fade(ham,at(0,lerp(-70,0,ham),P('M190 '+(y-17)+'H290V'+(y-24)+'H190Z',COL.jambon,'#cf7673',1.6)));
 if(ch>0)d+=fade(ch,at(0,lerp(-70,0,ch),R(200,y-36,78,12,3,COL.fromage,'#c9951f',1.6)+O(218,y-30,2,'#fbe08e')+O(246,y-29,2.4,'#fbe08e')+O(263,y-31,1.6,'#fbe08e')));
 const ang=f*180,hy=lerp(y-8,y-45,f),slabp=P('M2 8H-118Q-130 0 -118 -8H2Z',col,e,2)+L('M-22 -1h-24M-66 1h-30',blend(col,'#fff',.5),2.2);
 d+=at(180,hy,slabp,1,ang)+(f>.02?P('M184 '+(y-16)+'H180Q'+f1(180-20*f)+' '+f1((y+hy-8)/2)+' 180 '+f1(hy+8)+'H184V'+f1(hy-8)+'H178Q'+f1(178-38*f)+' '+f1((y+hy-8)/2)+' 178 '+y+'H184Z',col,e,1.6)+R(180,y-15,12,14,0,col)+(f>.95?R(180,hy-7,12,14,0,col):''):'');
 if(f>.03&&f<.99)d+=L('M96 104A86 80 0 0 1 258 100','#a5522a',2.2,' stroke-dasharray="6 5"')+arrow(254,94,260,104);
 if(seal>0){d+=fade(seal*2,P('M288 '+(y-53)+'H300Q'+f1(lerp(306,328,seal))+' '+f1(lerp(y-46,y-24,seal))+' 304 '+y+'H288V'+(y-16)+'Q'+f1(lerp(288,300,seal))+' '+(y-26)+' 288 '+(y-37)+'Z',col,e,1.8)+[0,1,2].map(i=>L('M'+(303+i*4)+' '+(y-34+i*3)+'v'+(17-i*6),e,1.5)).join(''));if(t<.92)d+=arrow(300,y-92+seal*8,300,y-62+seal*6)}
 const tag=(x,yy,n,k,o,tx,ty)=>fade(o,R(x,yy,104,36,9,'#fffaf0','#d9cfb8',1)+T(x+10,yy+15,n,{size:11.5})+T(x+10,yy+30,grams(c.r,k,c.n),{size:13,w:800,fill:'#7a3514'})+(f<.05?L('M'+tx+' '+ty,'#8c8476',1.2):''));
 return d+tag(14,14,'1 · Jambon','jambon',ham,'118 32L206 150','')+tag(242,14,'2 · Fromage','fromage',ch,'290 50L250 138','')}},
/* Lasagnes : la coupe montre l'ordre exact des couches. */
layers:{view:'Vue en coupe',dur:11,phases:()=>[0,1,2].flatMap(i=>[[i*.26,'Tour '+(i+1)+' · bolognaise'],[i*.26+.09,'Tour '+(i+1)+' · feuilles, sans trou'],[i*.26+.17,'Tour '+(i+1)+' · béchamel jusqu’aux bords']]).concat([[.8,'Terminer par le fromage'],[.94,'Montage prêt pour le Ninja']]),
 draw(s,t,c){const x=146,w=196,bot=206;let d=shadow(244,218,112,8),y=bot;const active=t>=.94?-1:t>=.8?3:Math.floor((t%.26)/.0867)%3;
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){const p=ramp(t,i*.26+j*.0867,i*.26+j*.0867+.075),h=[21,8,13][j];if(p<=0)continue;y-=h;const yy=y-(1-p)*46;let q='';
  if(j===0){q=R(x,yy,w,h+1,4,'#a63f2a','#7c2c1c',1);const r=rng(i+2);for(let n=0;n<22;n++)q+=O(x+6+r()*(w-12),yy+4+r()*(h-8),2+r()*1.8,n%3?'#7f3930':'#d3694b')}
  if(j===1)q=P('M'+x+' '+(yy+1)+Array.from({length:7},()=>'q14 -3 28 0').join('')+'v6'+Array.from({length:7},()=>'q-14 -3 -28 0').join('')+'Z','#f3d68a','#c79f4c',1.3);
  if(j===2)q=P('M'+x+' '+(yy+2)+Array.from({length:7},(_,n)=>'q14 '+(n%2?4:-3)+' 28 0').join('')+'V'+(yy+h+1)+'H'+x+'Z','#fbf1d2','#dcc994',1.2);
  d+=fade(p,q)}
 const ch=ramp(t,.8,.92);if(ch>0){const r=rng(8);for(let i=0;i<54;i++){const f=clamp(ch*1.8-i/54*.8);if(f>0)d+=fade(f,at(x+6+r()*(w-12),y-1-r()*8-(1-f)*46,R(-7,-1.6,14,3.2,1.6,i%2?'#f4c651':'#fbdd86','#d29d2c',.5),1,r()*60-30));else{r();r();r()}}}
 d+=L('M'+(x-6)+' 72V'+(bot+3)+'H'+(x+w+6)+'V72','#6d7d78',5)+L('M'+(x-14)+' 71h10M'+(x+w+4)+' 71h10','#6d7d78',5);
 const g=[['Bolognaise','préparée','#a63f2a'],['Feuilles',grams(c.r,'lasagne',c.n),'#f3d68a'],['Béchamel','préparée','#fbf1d2'],['Fromage',grams(c.r,'fromage',c.n),'#f4c651']];
 g.forEach(([n,q,cc],i)=>{const on=i===active,yy=14+i*42;d+=R(10,yy,116,37,9,on?'#26443a':'#fffaf0',on?null:'#d9cfb8',1)+R(17,yy+9,14,19,4,cc,'rgba(60,45,25,.4)',1)+T(38,yy+16,n,{size:11.5,fill:on?'#fffaf0':'#26342b'})+T(38,yy+30,q,{size:11,w:/g$/.test(q)?800:500,fill:on?'#f6d3a5':'#7a3514'})});
 return d+T(10,199,'Répartir en 3 tours',{size:11,w:700})+T(10,213,'(nombre indicatif)',{size:9.5,w:500})+T(244,34,active===-1?'Montage terminé':active===3?'Dernière couche':'Tour '+(Math.min(2,Math.floor(t/.26))+1)+' / 3',{size:14,w:800,a:'middle',fill:'#26443a'})}},
/* Façonnage : la masse diminue pendant que les pièces s'alignent. */
shape:{view:'Vue de dessus',dur:8,phases:(s,c)=>[[0,'Prélever des quantités égales'],[.1,s.form==='boulette'?'Rouler entre les paumes':'Rouler, puis aplatir en galette'],[.86,'Pièces régulières, espacées']],
 draw(s,t,c){const num=PIECES(s.form,c.n),x=clamp((t-.06)/.8)*num,i=Math.min(num-1,Math.floor(x)),p=t>=.86?1:clamp(x-i),mass=s.of.reduce((a,k)=>a+c.r.ingredients[k]*c.n,0),left=1-(t>=.86?1:clamp((i+Math.min(1,p*4))/num)),col=s.form==='boulette'?'#b0695a':'#c9a25a';
 let d=vessel('bowl',62,86,44)+(left>.02?at(62,86,P('M-30 4q-4 -26 20 -28q28 -6 38 14q8 22 -10 30q-34 14 -48 -16z',col,shade(col,.3),2)+scatter('_',12,0,0,22,3,{tint:s.form==='boulette'?COL.chapelure:'#ecd094'},.45),Math.sqrt(left)):'');
 d+=T(62,154,Math.round(mass)+' g',{size:15,w:800,fill:'#7a3514',a:'middle'})+T(62,169,'de préparation crue',{size:10,w:500,a:'middle'})+T(62,190,'soit '+Math.round(mass/c.n)+' g',{size:12,w:750,a:'middle'})+T(62,204,'par portion',{size:10,w:500,a:'middle'});
 d+=board(220,14,128,212);const cols=num>8?3:2,rows=Math.ceil(num/cols),pos=j=>[220+128*(j%cols+.5)/cols,14+212*(Math.floor(j/cols)+.5)/rows],done=t>=.86?num:i+(p>.9?1:0),sz=num>8?1.25:1.6;
 for(let j=0;j<done;j++)d+=at(...pos(j),piece('boeuf',{form:s.form,tint:s.form==='boulette'?col:null}),sz);
 if(t>.06&&t<.86){const [px,py]=pos(i),m=ramp(p,.72,.92),bx=lerp(164,px,m),by=lerp(118,py,m),roll=ramp(p,.12,.25)*(1-ramp(p,.62,.72)),flat=s.form==='galette'?ramp(p,.5,.68):1;
 if(p<.14)d+=arrow(108,92,136,106);d+=fade(roll,at(164,118+20+Math.cos(p*40)*0,hand(),1.05,Math.sin(p*38)*8+180));
 d+=at(bx,by,s.form==='galette'&&flat<.6?O(0,0,11,col,shade(col,.3))+L('M-6 -4Q-2 -8 3 -7','#ecd094',2.4):piece('boeuf',{form:s.form,tint:s.form==='boulette'?col:null}),sz*1.15*(1-.13*m));
 d+=fade(roll*.94,at(164+Math.sin(p*38)*12,118-22+(s.form==='galette'?ramp(p,.45,.6)*8:0),hand(),1.05,Math.sin(p*38)*6))}
 return d}},
/* Mixage en coupe : grains entiers → pâte grossière. */
blend:{view:'Vue en coupe',dur:9,phases:queuePhases,draw(s,t,c){const q=queueState(s,t),rows=queueRows(s,c),cx=238,last=rows.length-1,mx=ramp(q.seg(last),0,.95);
 let d=shadow(cx,226,66,7)+R(cx-46,196,92,28,8,'#39423d','#1c2420',2)+O(cx,210,6,mx>0&&t<.93?'#e88b45':'#7c8785')+P('M'+(cx-64)+' 48H'+(cx+64)+'L'+(cx+50)+' 196H'+(cx-50)+'Z','#f4f8f6','#8fa09a',3);
 const r=rng(6),shake=mx>0&&t<.93?1:0;let y=0;
 rows.forEach((x,j)=>{const p=q.seg(j);if(p<=0||x.act)return;const N={poisChiches:46,oignon:12,farine:30,epices:26}[x.k];for(let i=0;i<N;i++){const land=ramp(p,i/N*.5,i/N*.5+.4),layer={poisChiches:0,oignon:58,farine:70,epices:74}[x.k],row=Math.floor(i/9),bx=(i%9-4)*9.6+(r()-.5)*5,by=188-(x.k==='poisChiches'?row*10+5:layer+r()*9),z=1-mx*.55;d+=fade(land*(1-mx*(x.k==='farine'?1:.45)),at(cx+bx+shake*Math.sin(t*240+i)*5,lerp(20,by+mx*(x.k==='poisChiches'?14-row*2:44+r()*0),land)+shake*Math.cos(t*200+i*2)*4,x.k==='poisChiches'||x.k==='oignon'?piece(x.k):O(0,0,2,COL[x.k],shade(COL[x.k],.2),.6),(x.k==='poisChiches'?1:.75)*z))}});
 if(mx>0){d+=fade(mx,P('M'+(cx-50)+' '+f1(lerp(150,146,mx))+'q25 -9 50 0t50 -2L'+(cx+47)+' 194H'+(cx-47)+'Z','#c9a25a','#9c7a3a',1.5)+Array.from({length:40},()=>O(cx-42+r()*84,152+r()*38,1.4+r()*2,['#ecd094','#efe3ee','#e8d9c0','#a5502a'][Math.floor(r()*4)])).join(''))}
 d+=at(cx,186,P('M-3 -14H3V8H-3Z','#7c8785')+at(0,-6,P('M-34 0Q-14 -8 0 0Q14 8 34 0Q14 -6 0 -2Q-14 6 -34 0Z','#dfe4e2','#7c8785',1.3),shake?Math.max(.15,Math.abs(Math.cos(t*160))):1,0,1));
 d+=R(cx-68,38,136,12,5,mx>0?'#39423d':'none',mx>0?'#1c2420':'#8fa09a',2);if(shake)d+=L('M'+(cx-78)+' 96q-8 10 0 20M'+(cx+78)+' 96q8 10 0 20','#a5522a',2.4);
 return d+drawQueue(rows,q.i,'#c9a25a')}},
/* Pressage du tofu. */
press:{view:'Vue en coupe',dur:6,phases:(s,c)=>[[0,'Tofu · '+grams(c.r,'tofu',c.n)],[.15,'Envelopper, poser un poids stable'],[.4,'L’eau s’écoule dans le linge'],[.85,'Plus sec = plus croustillant']],
 draw(s,t){const p=ramp(t,.15,.35),q=ramp(t,.35,.85),h=lerp(54,46,q),y=186,off=ramp(t,.88,.97);let d=R(26,y,308,18,6,'#d9b27d','#b88a51',2)+R(96,y-9,168,9,4,blend('#fffdf7','#cfe0e0',q),'#b9b3a2',1.6)+R(116,y-9-h,128,h,5,COL.tofu,'#cdbb8c',2)+L('M132 '+(y-40)+'h18M176 '+(y-26)+'h24M212 '+(y-44)+'h14','#e6d9b0',2.4);
 d+=fade(p,R(96,y-18-h-(1-p)*50-off*46,168,9,4,blend('#fffdf7','#cfe0e0',q),'#b9b3a2',1.6)+R(128,y-60-h-(1-p)*80-off*46,104,42,8,'#59635d','#2f3934',2)+T(180,y-34-h-(1-p)*80-off*46,'poids',{size:13,w:750,fill:'#fff',a:'middle'}));
 if(t>.38&&t<.88)for(let i=0;i<8;i++){const f=(t*4+i*.29)%1,l=i%2?-1:1;d+=fade(1-f,drop(180+l*(68+f*34),y-14-h*.4*(i%3)/2+f*10,'#8fc3cc',.9))}
 if(t>.2&&t<.86)d+=arrow(84,y-104,84,y-66)+arrow(276,y-104,276,y-66);return d}},
/* Séchage au linge. */
dry:{view:'Vue de dessus',dur:6,phases:(s,c)=>[[0,sceneAdds(s).map(k=>shortName(k)+' · '+grams(c.r,k,c.n)).join(' · ')||'Surface humide'],[.2,'Tamponner sans écraser'],[.85,'Surface sèche : la croûte adhère mieux']],
 draw(s,t,c){const z=s.on.length;let d='';s.on.forEach((on,i)=>{const w=z>1?158:310,x=14+i*(w+16),k=on[0].replace('*',''),bulk=k==='poisChiches',cx=x+w/2,tt=clamp((t-.12)*1.3);d+=board(x,40,w,170)+(bulk?scatter(k,46,cx,125,66,2,{},1.5):trayGrid(on,x+8,50,w-16,150,PIECES(on[2]||k,c.n)));const pos=clamp(tt)*3,ph=pos%1;
 for(let j=0;j<14;j++){const a=j*2.4,o=1-ramp(tt,j/14*.8,j/14*.8+.2);d+=fade(o,drop(cx+Math.cos(a)*(18+j*3.4),125+Math.sin(a)*(14+j*3.4),'#8fc3cc',.9))}
 if(tt>0&&tt<1){const px=cx+(Math.floor(pos)-1)*w*.24,py=125-Math.sin(ph*Math.PI*4)*8;d+=fade(.93,at(px,py,R(-38,-46,76,92,6,'#fffdf7','#cfc6b2',1.6)+L('M-28 -46V46M0 -46V46M28 -46V46','#d8e3e0',2)+at(4,4,hand(),1),.95,-6))}
 d+=T(cx,30,shortName(k)+(baseKey(on[0])?' · '+grams(c.r,k,c.n):''),{size:13,w:750,a:'middle'})});return d}},
/* Huile et épices : brillance et grains apparaissent au passage. */
season:{view:'Vue de dessus',dur:s=>4+s.items.length*2.2,phases:(s,c)=>s.items.map((k,i)=>[i/s.items.length*.88,shortName(k)+' · '+grams(c.r,k,c.n)+splitNote(c.r,k)+(s.on.length>1?', à répartir':'')]).concat([[.9,'Voile fin et uniforme']]),
 draw(s,t,c){const z=s.on.length,m=s.items.length,w=z>1?106:220,x=clamp(t/.88)*m,i=Math.min(m-1,Math.floor(x)),p=clamp(x-i),rows=queueRows(s,c);let d='';
 s.on.forEach((on,a)=>{const bx=134+a*(w+8);d+=board(bx,42,w,184)+trayGrid(on,bx+5,50,w-10,168,PIECES(on[2]||on[0].replace('*','').split('+')[0],c.n));const names={boulette:'Boulettes',galette:'Falafels'}[on[2]]||on[0].replace('*','').split('+').map(shortName).join(' + ');d+=T(bx+w/2,34,names+(baseKey(on[0])?' '+grams(c.r,on[0],c.n):''),{size:names.length>16?9.5:11.5,w:750,a:'middle'})});
 const X0=140,W=z>1?212:208,r=rng(12);s.items.forEach((k,j)=>{const cov=clamp(x-j);for(let n=0;n<46;n++){const u=r(),v=r(),rr=r();if(u<cov&&!(z>1&&u*W>98&&u*W<122))d+=k==='huile'?fade(.75,E(X0+u*W,54+v*158,3+rr*4,2+rr*2,'#f6d65a99')):O(X0+u*W,54+v*158,1.5,'#7c3517')}});
 if(t<.9){const px=X0+p*W,py=112+Math.sin(p*26)*42,k=s.items[i];d+=k==='huile'?at(px,py-34,P('M-9 -40H9V-20Q17 -14 17 0V26H-17V0Q-17 -14 -9 -20Z','#d8b43ccc','#8d741d',1.8)+R(-6,-50,12,11,3,'#39423d')+R(-12,2,24,16,2,'#fffaf0'),.62,150)+[0,1,2].map(j=>drop(px-9+j*3,py-6+((t*22+j*.33)%1)*22,COL.huile,.7)).join(''):at(px,py-34,R(-12,-22,24,34,6,'#fffaf0','#8c8476',1.8)+R(-12,10,24,9,3,'#8c8476')+R(-8,-12,16,14,2,COL[k]),.85,Math.sin(t*90)*12)+[0,1,2,3,4].map(j=>O(px-10+j*5,py-14+((t*20+j*.23)%1)*26,1.5,COL[k])).join('')}
 return d+drawQueue(rows,t>=.9?m:i,'#ccc')}},
/* Concombre : râper puis essorer. */
grate:{view:'Vue de dessus',dur:8,phases:(s,c)=>[[0,'Concombre · '+grams(c.r,'concombre',c.n)],[.1,'Râper'],[.55,'Rassembler dans un linge'],[.66,'Presser : l’eau s’en va'],[.92,'Concombre essoré, sauce plus épaisse']],
 draw(s,t){const a=ramp(t,.08,.52),b=ramp(t,.54,.66),sq=ramp(t,.66,.9);let d=board(14,20,150,200);d+=fade(1-b*.5,R(58,38,62,164,8,'#c9d1cc','#7d8984',2)+Array.from({length:40},(_,i)=>E(68+(i%5)*10.5,54+Math.floor(i/5)*18.5,2.6,1.8,'#59635d')).join('')+R(72,24,34,14,5,'#39423d'));
 if(t<.54)d+=at(90,112+Math.sin(t*70)*42*(t>.08?1:0),at(0,0,whole('concombre'),(1-a*.72)*.95,0,1.25)+at(6,-14,hand(),.8,-50));
 d+=vessel('bowl',262,150,58)+(t<.66?scatter('concombre',Math.round(30*a),262,150,40,3,{},1.05):'');if(t>.08&&t<.52)for(let i=0;i<5;i++){const f=(t*12+i*.2)%1;d+=at(lerp(124,250,f),lerp(120,146,f)-Math.sin(f*3.1)*34,piece('concombre'),.9,f*200)}
 if(b>0){d+=fade(b,O(262,150,48,'#d5e8dd','#a9c6ba',1.4));const w=lerp(1,.68,sq),y=74;d+=fade(b,at(262,y,P('M-34 4C-36 -18 -12 -30 -5 -32L-9 -50Q0 -54 9 -50L5 -32C12 -30 36 -18 34 4C30 30 -30 30 -34 4Z','#fffdf7','#b9b3a2',2)+L('M-18 -12Q-22 6 -12 18M0 -26V20M18 -12Q22 6 12 18','#d8e3d0',2)+fade(.45,E(0,4,22,15,'#a9cf86')),w,sq*18));if(sq>0&&sq<1)d+=arrow(214,y,228,y)+arrow(310,y,296,y)+Array.from({length:6},(_,i)=>{const f=(t*9+i*.17)%1;return fade(1-f*.5,drop(246+i*6.5,y+26+f*56,'#8fc3a8',.9))}).join('')}
 return d}},
/* Ninja : chargement réel des tiroirs. */
load:{view:'Vue de dessus',dur:7,phases:(s,c)=>[...c.r.zones.map((z,i)=>z&&[i*.42,'Tiroir '+(i+1)+' · '+zoneName(z)]).filter(Boolean),[.88,SCENES[c.r.id].load[0][1]==='plat'?'Plat de taille adaptée au tiroir':c.n>2?c.n+' portions : fractionner si les pièces se chevauchent':'Une seule couche, l’air circule']],
 draw(s,t,c){const two=c.r.zones.filter(Boolean).length>1,load=SCENES[c.r.id].load;let d=R(8,6,344,228,24,'#39423d','#1c2420',2)+T(180,24,'DUAL ZONE · 9,5 L',{size:9.5,w:700,fill:'#b9c4bd',a:'middle'});
 c.r.zones.forEach((z,i)=>{const x=20+i*164,tt=two?clamp(t/.42-i):clamp(t/.8),out=z?(1-ramp(t,.86,.98)):0;d+=basket(x,34+out*7,156,150,z,z?load[i]:null,PIECES(load[i]?.[2]||load[i]?.[0]||'',c.n),{appear:tt,b:0})+R(x+56,190+out*7,44,15,6,'#7d8984','#1c2420')+T(x+78,222,z?(i+1)+' · '+zoneName(z):(i+1)+' · libre',{size:12,w:750,fill:z?'#fff3dc':'#93a099',a:'middle'})});return d}},
/* Panneau : réglages réels de l'utilisateur, puis départs décalés. */
panel:{view:'Panneau schématique',dur:9,phases:(s,c)=>{const zs=c.r.zones.map((z,i)=>z&&i).filter(i=>i!==null&&i!==false),two=zs.length>1,mx=Math.max(...zs.map(i=>c.mins[i])),short=zs.find(i=>c.mins[i]<mx);return [...zs.map((i,j)=>[j*.22,'Tiroir '+(i+1)+' : '+c.temps[i]+' °C · '+c.mins[i]+' min']),...(two?[[.46,'Activer SYNC : fin au même moment']]:[[.4,'Un seul tiroir : SYNC inutile']]),[.62,two&&short!==undefined?'Départ · le tiroir '+(short+1)+' attend '+(mx-c.mins[short])+' min':two?'Départ · les deux tiroirs démarrent ensemble':'Départ'],[.94,two?'Les deux tiroirs finissent ensemble':'Fin · contrôler la cuisson']]},
 draw(s,t,c){const zs=c.r.zones,two=zs.filter(Boolean).length>1,mx=Math.max(...zs.map((z,i)=>z?c.mins[i]:0)),run=clamp((t-.62)/.32),now=run*mx;let d=R(8,6,344,140,22,'#39423d','#1c2420',2)+R(22,18,316,84,12,'#0f1613','#59635d',1.5);
 zs.forEach((z,i)=>{const cx=101+i*158,a=z?ramp(t,(two?i*.22:0)+.02,(two?i*.22:0)+.14):0,on=z&&t>=(two?i*.22:0)&&t<(two?i*.22:0)+.22&&t<.44;d+=on?R(26+i*158,22,150,76,9,'#22352c','#e8a765',2):'';d+=T(cx,37,'TIROIR '+(i+1),{size:9.5,w:700,fill:'#9db0a5',a:'middle'});if(!z){d+=T(cx,68,'libre',{size:14,fill:'#6f8077',a:'middle'});return}
 const wait=mx-c.mins[i],temp=Math.round(lerp(150,c.temps[i],a)/5)*5,shown=a>=1?c.temps[i]:temp,left=t<.62?Math.round(c.mins[i]*a):now<wait?c.mins[i]:Math.max(0,Math.ceil(mx-now));d+=T(cx,62,shown+' °C',{size:20,w:750,fill:'#ffd9a8',a:'middle'})+T(cx,83,left+' min',{size:17,w:700,fill:'#d8efdd',a:'middle'})+T(cx,95,t>=.62?now<wait?'en attente':run>=1?'terminé':'cuisson':/BAKE/.test(z.name)?'BAKE':'AIR FRY',{size:8.8,w:700,fill:'#9db0a5',a:'middle'})});
 if(two)d+=L('M180 26V94','#59635d',1);const sy=two&&t>=.46,go=t>=.6;d+=R(70,111,96,24,12,sy?'#e8a765':'#59635d','#1c2420')+T(118,127.5,two?'SYNC':'SYNC inutile',{size:11,w:800,fill:sy?'#26180c':'#d4ddd7',a:'middle'})+R(194,111,96,24,12,go?'#7fb38c':'#59635d','#1c2420')+T(242,127.5,'DÉPART',{size:11,w:800,fill:go?'#10261a':'#d4ddd7',a:'middle'});
 const tap=(x,q)=>{const p=1-Math.abs(clamp((t-q)/.06)*2-1);return p>0?fade(p,O(x,123,17,'none','#fff3dc',2.5)):''};d+=(two?tap(118,.45):'')+tap(242,.59);
 zs.forEach((z,i)=>{if(!z)return;const y=156+(two?i:.5)*30,w0=(mx-c.mins[i])/mx,a=ramp(t,.44,.58);d+=T(12,y+16,'T'+(i+1),{size:12,w:800})+R(36,y,308,24,7,'#fffaf0','#d9cfb8',1);if(a>0){d+=fade(a,R(36+308*w0,y,308*(1-w0),24,7,'#9dbb9f','#5e8468',1)+(now/mx>w0?R(36+308*w0,y,308*(run-w0),24,7,'#dd9550'):''));d+=T(36+308*(w0+(1-w0)/2),y+16,c.mins[i]+' min',{size:11.5,w:800,fill:'#1c3326',a:'middle'});if(w0>.2)d+=T(36+154*w0,y+16,'attente '+(mx-c.mins[i])+' min',{size:9.5,a:'middle',fill:'#5d5140'})}});
 if(t>.6)d+=L('M'+f1(36+308*run)+' 150V218','#a5522a',2.4);
 return d+T(36,230,'Départ',{size:10})+T(344,230,'Fin · '+mx+' min',{size:10,w:800,a:'end'})}},
/* Dressage : de 1 à 4 boîtes, composant par composant. */
plate:{view:'Vue de dessus',dur:8,phases:(s,c)=>plateParts(s,c).map((p,i,a)=>[i/a.length*.9,p.name+' · '+p.sub]).concat([[.93,c.n+' portion'+(c.n>1?'s identiques':' prête')]]),
 draw(s,t,c){const parts=plateParts(s,c),m=parts.length,x=clamp(t/.9)*m,i=t>=.93?m:Math.min(m-1,Math.floor(x)),h=Math.min(38,204/m);let d='';
 parts.forEach((p,j)=>{const y=12+j*h,on=j===i;d+=R(8,y,122,h-4,9,on?'#26443a':'#fffaf0',on?null:'#d9cfb8',1)+T(16,y+h/2-3,p.name,{size:p.name.length>17?9.3:11,fill:on?'#fffaf0':'#26342b'})+T(16,y+h/2+9,p.sub,{size:p.sub.length>19?9:10,w:750,fill:on?'#f6d3a5':'#7a3514'})});
 const n=c.n,G=[[[138,14,214,212]],[[138,14,214,102],[138,124,214,102]],[[138,14,103,102],[249,14,103,102],[138,124,103,102]],[[138,14,103,102],[249,14,103,102],[138,124,103,102],[249,124,103,102]]][n-1];
 G.forEach(([bx,by,w,hh],b)=>{d+=R(bx+3,by+4,w,hh,14,'rgba(68,52,30,.18)')+R(bx,by,w,hh,14,'#c3cec6','#7f9187',2)+R(bx+6,by+6,w-12,hh-12,9,'#e6ece6','#a9b6ad',1);const ix=bx+9,iy=by+9,iw=w-18,ih=hh-18,z=n===1?1.45:n===2?1.05:.8,delay=b*.09;
 parts.forEach((p,j)=>{const q=ramp(clamp(x-j),.08+delay,.55+delay);if(q<=0)return;d+=fade(q,at(0,-(1-q)*16,platePart(p,s,ix,iy,iw,ih,z),1))});d+=O(bx+w-3,by+3,9,'#26443a')+T(bx+w-3,by+7,String(b+1),{size:10.5,w:800,fill:'#fff',a:'middle'})});return d}},
/* Lasagnes : repos puis découpe en n parts. */
portion:{view:'Vue de dessus',dur:7,phases:(s,c)=>[[0,'Gratin doré, feuilles tendres'],[.15,'Laisser reposer : les couches se tiennent'],[.45,c.n===1?'Une portion':'Découper en '+c.n+' parts égales'],[.86,SIDE_LABEL[c.r.choices?.brocoli||'brocoli']+' · '+grams(c.r,c.r.choices?.brocoli||'brocoli',1)+' cru / portion']],
 draw(s,t,c){const n=c.n,q=ramp(t,.62,.82),cols=n===4?2:n,rows=n===4?2:1,x=60,y=34,w=240,h=150;let d=shadow(184,196,150,14)+R(x-14,y-14,w+28,h+28,18,'#8d9893','#59635d',2.5)+R(x-5,y-5,w+10,h+10,10,'#6b7772');const r=rng(3);
 for(let i=0;i<n;i++){const cx=i%cols,cy=Math.floor(i/cols),pw=w/cols,ph=h/rows,gx=x+cx*pw+q*3,gy=y+cy*ph+q*3,W=pw-q*6,H=ph-q*6;d+=R(gx,gy,W,H,q*6,'#e9b04a','#a9661f',1.6);for(let j=0;j<Math.round(46/n)+6;j++)d+=O(gx+6+r()*(W-12),gy+6+r()*(H-12),2+r()*5,['#f7d27a','#c9772c','#b5482f','#fbe3a0'][Math.floor(r()*4)]);if(t>.84)d+=fade(ramp(t,.84,.92),O(gx+W/2,gy+H/2,14,'#26443a')+T(gx+W/2,gy+H/2+5,String(i+1),{size:14,w:800,fill:'#fff',a:'middle'}))}
 if(t<.45)d+=steam(180,60,t,'#fff')+(t>.13?R(120,94,120,30,15,'#26443a')+T(180,113.5,'Laisser reposer',{size:11,fill:'#fff8ea',a:'middle'}):'');
 if(t>.45&&t<.66&&n>1){const p=(t-.45)/.21;d+=n===4&&p>.5?at(lerp(70,290,(p-.5)*2),y+h/2,knife(),1.1,90):at(x+w/(n===3?3:2)*(n===3&&p>.5?2:1),lerp(50,160,n===3||n===4?(p*2)%1:p),knife(),1.1)}
 return d+at(26,218,piece(c.r.choices?.brocoli||'brocoli'),.9)+T(42,222,SIDE_LABEL[c.r.choices?.brocoli||'brocoli']+' : '+grams(c.r,c.r.choices?.brocoli||'brocoli',1)+' cru par portion',{size:11.5})}}
};
const zoneName=z=>z.name.replace(' · BAKE','');
function basket(x,y,w,h,z,load,num,{appear=1,b=0}={}){let d=R(x,y,w,h,13,'#1c2420','#59635d',2)+R(x+7,y+7,w-14,h-14,8,'#2b332f');for(let i=0;i<48;i++)d+=O(x+17+(i%8)*(w-34)/7,y+16+Math.floor(i/8)*(h-32)/5,1.7,'#111714');
 if(!z)return d+T(x+w/2,y+h/2+4,'vide',{size:12,fill:'#7d8984',a:'middle'});
 if(load[1]==='plat')return d+fade(ramp(appear,0,.7),at(0,-(1-ramp(appear,0,.7))*20,R(x+18,y+22,w-36,h-44,10,'#8d9893','#c9d1cc',2)+R(x+25,y+29,w-50,h-58,6,blend('#f6dc93','#dd9a3c',b),'#a9661f')+at(x+w/2,y+h/2,whole('fromage'),1.35)));
 return d+trayGrid(load,x+9,y+11,w-18,h-22,num,{appear:i=>clamp(appear*1.25*num-i),b})}
function plateParts(s,c){const per=k=>grams(c.r,k,1),side=GUIDES[c.r.id].sideKey,a=[];const raw=k=>k==='puree'?per('pommes'):per(k);
 a.push({t:'base',k:s.base[0],name:s.base[1],sub:raw(s.base[0])+' cru / portion'});
 if(!['riz','pates','pommes','patateDouce','puree'].includes(s.base[0]))a[0].sub=raw(s.base[0])+' / portion';
 a.push({t:'main',k:s.main[0],name:s.main[1],sub:s.main[5]?raw(s.main[0])+' + '+per(s.main[5]):raw(s.main[0])+(s.main[0]==='poisChiches'?' pois chiches / p.':['tofu'].includes(s.main[0])?' / portion':' cru / portion')});
 if(s.veg)a.push({t:'veg',k:s.veg[0],name:s.veg[1],sub:s.veg[3]?per(s.veg[0])+' + '+per(s.veg[3])+' cru':per(s.veg[0])+' cru / portion'});
 if(s.sauce)a.push({t:'sauce',name:s.sauce[1],sub:s.sauce[2]+(c.n>1&&s.sauce[2].length<12?' · ÷ '+c.n:'')});
 s.items.forEach((k,i)=>a.push({t:'top',k,i,name:shortName(k),sub:per(k)+' / portion'}));return a}
function platePart(p,s,x,y,w,h,z){const rw=w*.4,lw=w-rw-4,veg=s.veg,side=s.sauce&&/part|côté/.test(s.sauce[2]),mh=veg?h*.54:h;
 if(p.t==='base')return fill(p.k,x,y,lw,h,{},z*(['pommes'].includes(p.k)?.72:.8));
 if(p.t==='main'){const [k,,st,form,tint]=s.main,o={st:st==='pane'?'pane':'raw',b:.55,form:form==='tranche'?'escalope':form||'',tint:st==='nappe'?tint:tint||null};let d=R(x+lw+4,y,rw,mh,8,st==='nappe'?tint:'#f6efe0','#d9cfb8',1);const mx=x+lw+4+rw/2,my=y+mh/2;
  if(form==='escalope'||form==='tranche'||k==='saumon'){const sc=Math.min(rw/72,mh/40,1.7);d+=at(mx,my,piece(k,o),sc,veg?0:-8);if(form==='tranche')for(let i=-2;i<3;i++)d+=L('M'+f1(mx+i*10*sc)+' '+f1(my-13*sc)+'l'+f1(4*sc)+' '+f1(26*sc),'#fbe9d2',2.6*z)}
  else{const sc=(k==='boeuf'&&!form?1.5:.95)*z,num=k==='boeuf'&&!form?14:Math.max(4,Math.min(9,Math.floor(rw*mh/(420*z*z)))),cols=Math.max(2,Math.round(Math.sqrt(num*rw/mh))),rows=Math.ceil(num/cols);for(let i=0;i<num;i++)d+=at(x+lw+4+rw*(i%cols+.5)/cols,y+mh*(Math.floor(i/cols)+.5)/rows,piece(k,o),Math.min(sc,rw/cols/(form==='lamelle'?37:24),mh/rows/21),i*47%40-20)}return d}
 if(p.t==='veg'){const tint=veg[2]?.[0]==='#'?veg[2]:null,vy=y+mh+4,vh=h-mh-4;let d=fill(p.k,x+lw+4,vy,rw,vh,{tint:tint?blend(COL[p.k],tint,.4):null,b:.25},z*.85);if(tint)d+=fade(.4,R(x+lw+4,vy,rw,vh,8,tint));if(veg[3])d+=scatter(veg[3],7,x+lw+4+rw/2,vy+vh/2,Math.min(rw,vh)*.42,2,{b:.25},z*.8);return d}
 if(p.t==='sauce'){const c=s.sauce[0];if(!side)return P('M'+f1(x+lw+8)+' '+f1(y+mh*.45)+'q'+f1(rw*.2)+' '+f1(-mh*.2)+' '+f1(rw*.4)+' 0t'+f1(rw*.4)+' 0',"none",c,7*z,' opacity=".85"');const r=Math.min(w,h)*.2;return at(x+r+6,y+h-r-6,O(1.5,2.5,r+3,'rgba(68,52,30,.25)')+O(0,0,r+3,'#fffdf7','#9d9686',1.6)+O(0,0,r-1,c,shade(c,.2),1.2)+L('M'+f1(-r*.5)+' '+f1(-r*.35)+'Q0 '+f1(-r*.8)+' '+f1(r*.45)+' '+f1(-r*.45),blend(c,'#fff',.5),2.4))}
 const tx=x+lw*(.3+p.i*.4),ty=y+h*.24;return p.k==='avocat'?[-9,0,9].map(d=>at(tx+d*z,ty,piece('avocat'),z,14)).join(''):p.k==='fromage'?at(tx,ty,whole('fromage'),.62*z):P('M'+f1(tx-15*z)+' '+f1(ty)+'q'+7*z+' '+(-13*z)+' '+f1(16*z)+' '+(-6*z)+'q'+f1(17*z)+' '+f1(4*z)+' '+f1(6*z)+' '+f1(13*z)+'q'+(-16*z)+' '+f1(9*z)+' '+(-22*z)+' '+(-7*z)+'z','#ffffff','#cfc6b2',1.4)}
/* Découpage : positions des cellules et du couteau. */
const CUTS={emince:[8,1],lamelles:[6,1],cubes:[4,2],des:[7,3]};
function cutShape(k,style,t){
 if(style==='fleurettes'){const p=clamp((t-.12)/.68);return at(0,0,P('M-8 0L-10 27Q0 32 10 27L8 0Z','#a9c777','#6f9448',1.5))+FLORETS.map(([x,y,r],i)=>{const q=ramp(p,i/7,i/7+.14),a=i*Math.PI*2/7-1.4;return at(lerp(x,Math.cos(a)*54,q),lerp(y,Math.sin(a)*24,q),floret(r))}).join('')}
 const p1=clamp((t-.12)/(style==='cubes'||style==='des'?.4:.68)),base=whole(k,t>.12),raw=whole(k,false);if(t<=.12)return raw;const id='k'+(++artUid);let defs='',d='';
 if(style==='quartiers'){for(let i=0;i<6;i++){const a=i*Math.PI/3,b=a+Math.PI/3,m=(a+b)/2,q=ramp(t,.62,.84)*9+ramp(t,.12+(i%3)*.16,.28+(i%3)*.16)*3;defs+='<clipPath id="'+id+i+'"><path d="M0 0L'+f1(Math.cos(a)*90)+' '+f1(Math.sin(a)*90)+'L'+f1(Math.cos(m)*110)+' '+f1(Math.sin(m)*110)+'L'+f1(Math.cos(b)*90)+' '+f1(Math.sin(b)*90)+'Z"/></clipPath>';d+=at(Math.cos(m)*q,Math.sin(m)*q*.8,'<g clip-path="url(#'+id+i+')">'+(t<.7?raw:'')+fade(ramp(t,.6,.7),base)+'</g>')}return defs+d}
 const [nx,ny]=CUTS[style],W=104,H={carotte:28,concombre:28,tofu:50}[k]||58,cw=W/nx,ch=H/ny,gap=style==='emince'?3.2:style==='des'?3:5,p2=clamp((t-.54)/.28);
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const cutx=Math.floor(p1*nx+.001),sx=(i-(nx-1)/2)*gap*(i<cutx||p1>=1?1:.0)+(i>=cutx&&p1<1?(cutx-(nx-1)/2)*gap:0),sy=ny>1?(j-(ny-1)/2)*gap*1.2*ramp(p2,j/ny*.8,j/ny*.8+.3):0;defs+='<clipPath id="'+id+i+'_'+j+'"><rect x="'+f1(-W/2-(i?0:30)+i*cw)+'" y="'+f1(-H/2+j*ch-(j?0:30))+'" width="'+f1(cw+(i?0:30)+(i===nx-1?30:0))+'" height="'+f1(ch+(j?0:30)+(j===ny-1?30:0))+'"/></clipPath>';d+=at(p1<=0?0:sx,sy,'<g clip-path="url(#'+id+i+'_'+j+')">'+(i<cutx||p1>=1?base:raw)+'</g>')}
 return defs+d}
function cutKnife(k,style,t,cx,cy,sc,z){const saw=Math.sin(t*95)*5;if(style==='fleurettes'){const i=clamp((t-.12)/.68)*7,j=Math.min(6,Math.floor(i)),[x,y]=FLORETS[j];return at(cx+x*sc*.6,cy+y*sc*.4+saw+18,knife(),z*.8,20)}
 if(style==='quartiers'){const j=Math.min(2,Math.floor((t-.12)/.16));return t<.62?at(cx,cy+saw,knife(),z*1.05,[90,150,30][j]):''}
 const two=style==='cubes'||style==='des',[nx,ny]=CUTS[style];if(two&&t>.54){const p=clamp((t-.54)/.28);return at(cx+saw,cy+(-33+66*(Math.floor(p*(ny-1)+.2)+1)/ny)*sc*.9,knife(),z*1.35,90)}
 const p=clamp((t-.12)/(two?.4:.68)),q=Math.min(nx,Math.floor(p*nx)+1);return at(cx+(-52+104*q/nx)*sc,cy+saw+12,knife(),z)}

/* ---- Lecteur ---- */
const STEP_PART={1:'prep',2:'sauce',3:'load',5:'plate'};
let player=null;
const stepScenes=(id,step)=>STEP_PART[step]?partScenes(id,STEP_PART[step]):[];
const sceneCtx=()=>({r:get(cook.id),n:cook.n,temps:cook.temps,mins:cook.mins});
const sceneDur=s=>{const d=KINDS[s.kind].dur;return typeof d==='function'?d(s):d};
const reducedMotion=()=>typeof state.stillFrames==='boolean'?state.stillFrames:!!(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const scenePhases=(s,c)=>KINDS[s.kind].phases(s,c);
const phaseAt=(ph,t)=>ph.reduce((a,p,i)=>t+1e-6>=p[0]?i:a,0);
function sceneFrame(s,t,c){return backdrop()+KINDS[s.kind].draw(s,clamp(t),c)}
const sceneSvg=(s,t,c,label)=>'<svg viewBox="0 0 360 240" role="img" aria-label="'+esc(label)+'"><g class="frame">'+sceneFrame(s,t,c)+'</g></svg>';
/* Images fixes : une par phase, juste avant la fin de celle-ci. */
function stillFrames(s,c){const ph=scenePhases(s,c);return '<ol class="stills">'+ph.map(([a,l],i)=>{const b=ph[i+1]?.[0]??1;return '<li>'+sceneSvg(s,i===ph.length-1?1:a+(b-a)*.8,c,l)+'<span><b>'+(i+1)+'</b>'+esc(l)+'</span></li>'}).join('')+'</ol>'}
function sceneIndex(){let before=0,total=0;for(const k of [1,2,3,5]){const n=stepScenes(cook.id,k).length;total+=n;if(k<cook.step)before+=n}return {i:before+cook.scene+1,total}}
function playerMarkup(){
 const list=stepScenes(cook.id,cook.step);if(!list.length)return '';
 const c=sceneCtx(),s=list[cook.scene=clamp(cook.scene||0,0,list.length-1)],ph=scenePhases(s,c),still=reducedMotion(),ix=sceneIndex(),adds=sceneAdds(s);
 player={s,c,ph,t:0,playing:!still,still,last:0,phase:-1};
 return '<section class="player" aria-label="Gestes en images"><div class="scene-tabs" role="group" aria-label="Gestes de cette étape">'+list.map((x,i)=>'<button type="button" id="scene-tab-'+i+'" class="'+(i===cook.scene?'current':i<cook.scene?'done':'')+'" aria-current="'+(i===cook.scene?'step':'false')+'" onclick="goScene('+i+')"><b>'+(i+1)+'</b><span>'+esc(x.title)+'</span></button>').join('')+'</div>'
 +'<div class="scene-head"><div><div class="eyebrow">Geste '+ix.i+' sur '+ix.total+' · '+esc(KINDS[s.kind].view)+'</div><h3>'+esc(s.title)+'</h3></div></div>'
 +(still?stillFrames(s,c):'<div class="stage" id="stage">'+sceneSvg(s,0,c,s.title+' : '+ph.map(p=>p[1]).join(', '))+'<div class="caption" id="caption">'+esc(ph[0][1])+'</div></div>')
 +'<div class="scene-controls">'+(still?'':'<button type="button" id="play" onclick="togglePlay()">Pause</button><button type="button" class="ghost" id="replay" onclick="replayScene()">Rejouer</button><input type="range" id="scrub" min="0" max="1000" value="0" step="1" aria-label="Avancer ou reculer dans le geste" oninput="scrubScene(this.value)">')
 +'<button type="button" class="ghost" id="stillbtn" aria-pressed="'+still+'" onclick="toggleStills()">'+(still?'Animer':'Images fixes')+'</button></div>'
 +(adds.length?'<ul class="scene-qty" aria-label="Quantités de ce geste">'+adds.map(k=>'<li>'+esc(ING[k][0])+' <strong>'+grams(c.r,k,c.n)+'</strong>'+(splitNote(c.r,k)?' <em>au total, réparti sur '+sceneShares(c.r.id,k)+' gestes</em>':'')+'</li>').join('')+'</ul>':'')
 +(s.src?'<blockquote class="scene-src">'+s.src.map(esc).join(' … ')+'</blockquote>':'')
 +(s.gap?'<p class="scene-gap"><strong>À confirmer.</strong> '+esc(s.gap)+'</p>':'')
 +'<p class="scene-legal">Dessin schématique : formes, vitesse et nombre de pièces indicatifs. Les grammes viennent de la recette.</p></section>';
}
function paintScene(){
 const g=$('#stage .frame');if(!g||!player)return false;
 g.innerHTML=sceneFrame(player.s,player.t,player.c);
 const i=phaseAt(player.ph,player.t);if(i!==player.phase){player.phase=i;$('#caption').textContent=player.ph[i][1]}
 const r=$('#scrub');if(r){r.value=Math.round(player.t*1000);r.setAttribute('aria-valuetext',player.ph[i][1])}
 return true;
}
function playLabel(){const b=$('#play');if(b)b.textContent=player.playing?'Pause':player.t>=1?'Revoir':'Lecture'}
/* ~30 images/s ; la boucle s'arrête d'elle-même en fin de geste, en pause ou à la fermeture. */
function tick(now){
 const p=player;if(!p||!p.playing||!modal.open){if(p)p.raf=0;return}
 if(!p.last)p.last=now;const dt=now-p.last;
 if(dt>=32){p.last=now;p.t=Math.min(1,p.t+Math.min(dt,120)/1000/sceneDur(p.s));if(!paintScene()){p.raf=0;return}if(p.t>=1){p.playing=false;playLabel();p.raf=0;return}}
 p.raf=requestAnimationFrame(tick);
}
function startPlayer(){if(typeof requestAnimationFrame!=='function'||!player||player.still||!stepScenes(cook.id,cook.step).length)return;paintScene();playLabel();if(player.playing&&!player.raf){player.last=0;player.raf=requestAnimationFrame(tick)}}
function togglePlay(){if(!player)return;if(player.t>=1)player.t=0;player.playing=!player.playing;startPlayer()}
function replayScene(){if(!player)return;player.t=0;player.playing=true;startPlayer()}
function scrubScene(v){if(!player)return;player.playing=false;player.t=clamp(Number(v)/1000);paintScene();playLabel()}
function stopPlayer(){if(player){player.playing=false;player=null}}
function toggleStills(){state.stillFrames=!reducedMotion();save();cookScreen()}
