/* Bibliothèque de dessins culinaires (SVG pur, sans dépendance).
   Aucune donnée de recette ici : seulement des formes, des couleurs et des transformations. */
const NAMES={poulet:'Poulet',boeuf:'Bœuf haché',poisChiches:'Pois chiches',tomate:'Tomate',creme:'Crème',oeuf:'Œuf battu',riz:'Riz sec',pates:'Pâtes sèches',curry:'Curry',lasagne:'Feuilles',huile:'Huile',lait:'Lait',yaourt:'Yaourt',jambon:'Jambon',cacahuete:'Beurre cacah.',haricots:'Haricots',sauceChili:'Sweet chili',semoule:'Semoule',tofu:'Tofu',porc:'Porc',epices:'Épices',fromage:'Fromage',brocoli:'Brocolis',spaetzle:'Spätzle',pommes:'Pommes de t.',champignon:'Champignons',poivron:'Poivrons',carotte:'Carottes'};
const shortName=k=>NAMES[k]||ING[k][0];
const COL={poulet:'#efb39b',boeuf:'#a9534a',porc:'#eca596',colin:'#f5efe3',saumon:'#ef8a60',tofu:'#f8efd6',jambon:'#f0a09d',pommes:'#efd07f',carotte:'#e8853a',oignon:'#efe3ee',brocoli:'#5f9a4c',poivron:'#d2473a',champignon:'#dcc8ae',concombre:'#a9cf86',cornichons:'#7f9a3f',avocat:'#b9cf6c',tomate:'#c9432e',pois:'#7fb54a',poisChiches:'#e3c07c',haricots:'#8e2f35',citron:'#f2d64b',riz:'#fbf7ea',pates:'#ecc873',spaetzle:'#efd487',semoule:'#ecd08a',lasagne:'#f0d48b',farine:'#fbf8f1',chapelure:'#d9a354',oeuf:'#f3bd3c',huile:'#e2b93b',creme:'#fdf5e2',coco:'#fbf8ef',lait:'#fdfcf7',beurre:'#f6d873',yaourt:'#ffffff',moutarde:'#d9a520',soja:'#4b2a1c',miel:'#dc9420',gochujang:'#b0281e',curry:'#cf8a1d',epices:'#a5502a',fromage:'#f4c651',tahini:'#d8b98a',cacahuete:'#b67a3e',sauceChili:'#d9502c',eau:'#cfe3e6'};
let artUid=0;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
/* Progression 0→1 de t entre a et b, adoucie. */
const ramp=(t,a,b)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x)};
const lerp=(a,b,x)=>a+(b-a)*x;
const f1=n=>Math.round(n*10)/10;
const hex6=h=>h.length===4?'#'+[...h.slice(1)].map(c=>c+c).join(''):h;
function blend(a,b,x){a=hex6(a);b=hex6(b);const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(lerp(v,B[i],clamp(x))).toString(16).padStart(2,'0')).join('')}
const shade=(c,x)=>blend(c,'#3a2413',x);
function rng(seed){let s=seed*7919+13;return()=>{s=(s*16807+11)%2147483647;return s/2147483647}}
const at=(x,y,inner,s=1,rot=0,sy=s)=>'<g transform="translate('+f1(x)+' '+f1(y)+') rotate('+f1(rot)+') scale('+Math.round(s*1000)/1000+' '+Math.round(sy*1000)/1000+')">'+inner+'</g>';
const fade=(o,inner)=>o<=0?'':'<g opacity="'+Math.round(clamp(o)*100)/100+'">'+inner+'</g>';
const P=(d,fill,stroke,w=1.5,x='')=>'<path d="'+d+'" fill="'+fill+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"':'')+x+'/>';
const L=(d,stroke,w=1.5,x='')=>P(d,'none',stroke,w,x);
const O=(x,y,r,fill,stroke,w=1.5)=>'<circle cx="'+f1(x)+'" cy="'+f1(y)+'" r="'+f1(Math.max(0,r))+'" fill="'+fill+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+w+'"':'')+'/>';
const E=(x,y,rx,ry,fill,stroke,w=1.5)=>'<ellipse cx="'+f1(x)+'" cy="'+f1(y)+'" rx="'+f1(Math.max(0,rx))+'" ry="'+f1(Math.max(0,ry))+'" fill="'+fill+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+w+'"':'')+'/>';
const R=(x,y,w,h,r,fill,stroke,sw=1.5)=>'<rect x="'+f1(x)+'" y="'+f1(y)+'" width="'+f1(Math.max(0,w))+'" height="'+f1(Math.max(0,h))+'" rx="'+r+'" fill="'+fill+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+sw+'"':'')+'/>';
const T=(x,y,s,{size=11.5,w=600,fill='#26342b',a='start'}={})=>'<text x="'+f1(x)+'" y="'+f1(y)+'" font-size="'+size+'" font-weight="'+w+'" fill="'+fill+'" text-anchor="'+a+'">'+esc(s)+'</text>';
const chip=(x,y,s,fill='#26342b',ink='#fff8ea')=>{const w=s.length*5.9+16;return R(x-w,y,w,20,10,fill)+T(x-w/2,y+14,s,{size:10.5,w:700,fill:ink,a:'middle'})};

/* ---- Aliments entiers, dessinés dans un cadre d'environ 100 × 64 centré sur 0,0 ---- */
const FILLET='M-49 6C-52 -16 -28 -29 0 -28C25 -27 51 -18 50 0C49 13 28 15 11 22C-10 31 -46 27 -49 6Z';
const SLAB={poulet:FILLET,porc:'M-46 8C-52 -14 -34 -28 -8 -26C10 -31 44 -26 48 -4C51 16 30 27 6 25C-14 29 -40 26 -46 8Z',colin:'M-50 -8C-34 -26 10 -27 50 -12C44 -2 44 6 49 15C12 26 -32 25 -50 9C-54 4 -54 -3 -50 -8Z'};
/* La viande cuite n'est jamais représentée rosée : le rose signifie « cru ». */
const cookedTone=(k,c,b)=>b>0&&['poulet','porc'].includes(k)?blend(c,'#dca055',b*1.9):c;
function slab(k,st='raw',b=0){
 const base={raw:cookedTone(k,COL[k],b),farine:'#faf6ec',oeuf:'#f3c04a',pane:'#e0ab5c'}[st],c=blend(base,'#a8642a',b*.55),edge=shade(c,st==='farine'?.22:.32),r=rng(5);
 let d=P(SLAB[k]||FILLET,c,edge,2);
 if(st==='raw')d+=k==='colin'?L('M-32 -14Q-24 0 -32 14M-14 -19Q-5 0 -14 18M6 -19Q15 0 6 18M25 -15Q33 0 25 14','#d8cdb8',2):k==='porc'?L('M-40 -8C-32 -22 -14 -24 2 -23','#fbe5da',5)+L('M-20 6Q0 -4 26 4','#d98a7c',1.5):L('M-34 -4Q-10 -17 22 -13M-28 8Q-4 -4 34 -2','#f9d6c6',2.5);
 if(st==='farine')for(let i=0;i<16;i++)d+=O(lerp(-38,38,r()),lerp(-17,15,r()),1.6+r()*2,'#ffffff','#e6dcc8',.7);
 if(st==='oeuf')d+=L('M-32 -6Q-10 -18 16 -15','#fff0b8',5)+L('M24 -10l10 3','#fff0b8',4);
 if(st==='pane')for(let i=0;i<46;i++){const x=lerp(-43,43,r()),y=lerp(-21,20,r());if(Math.abs(x)/47+Math.abs(y)/34<1.12)d+=P('M'+f1(x)+' '+f1(y)+'l'+f1(2+r()*3)+' '+f1(-2+r()*3)+'l-1 3z',blend(i%3?'#f4cf8c':'#b87a33','#8a4d1c',b*.5))}
 return d;
}
const FLORETS=[[0,-19,13],[-19,-13,12],[19,-13,12],[-30,1,11],[30,1,11],[-11,-3,12],[12,-3,12]];
const floret=(r,b=0)=>P('M'+f1(-r*.3)+' '+f1(r*.3)+'L'+f1(-r*.22)+' '+f1(r*1.35)+'H'+f1(r*.22)+'L'+f1(r*.3)+' '+f1(r*.3)+'Z',blend('#a9c777','#a98d4b',b*.4),'#6f9448',1)+[[0,-.35,.62],[-.55,.05,.5],[.55,.05,.5],[0,.2,.5]].map(([x,y,s],i)=>O(x*r,y*r,s*r,blend(i%2?'#69a553':'#4f8a43','#6b5a26',b*.4),'#3f7237',.9)).join('')+O(-r*.15,-r*.5,r*.14,'#8fc177')+O(r*.4,-r*.05,r*.12,'#8fc177');
const mushroom=(cut)=>cut?P('M-15 0C-17 -17 17 -17 15 0C14 5 6 3 5 4L6 15Q0 18 -6 15L-5 4C-6 3 -14 5 -15 0Z','#f4e9d8','#a98d6c',1.4)+L('M-10 -1Q0 -6 10 -1','#c9ae8d',1.6):P('M-6 0L-7 15Q0 19 7 15L6 0Z','#efe3cf','#a98d6c',1.4)+P('M-17 2C-18 -19 18 -19 17 2Q0 9 -17 2Z','#cfb291','#94775a',1.4)+L('M-9 -7Q-3 -13 5 -12','#ead7bf',2.5);
function whole(k,cut=false){switch(k){
 case 'poulet':case 'porc':case 'colin':return slab(k);
 case 'saumon':return P('M-44 -20Q0 -27 44 -20Q49 0 44 20Q0 26 -44 20Q-49 0 -44 -20Z',COL.saumon,'#bf5a36',2)+L('M-30 -20Q-18 0 -30 20M-13 -22Q-1 0 -13 22M5 -22Q17 0 5 22M22 -21Q34 0 22 21','#fbc7a6',3);
 case 'tofu':return R(-42,-24,84,48,5,COL.tofu,'#cdbb8c',2)+L('M-28 -10h14M4 8h18M18 -12h8M-20 12h8','#e6d9b0',2);
 case 'pommes':return P('M-42 4C-46 -18 -20 -28 4 -26C30 -26 48 -12 44 6C40 24 14 27 -8 25C-28 25 -40 20 -42 4Z',cut?'#f4dc90':'#c99a5b',cut?'#b9853f':'#8f653a',cut?3:2)+(cut?L('M-22 -4Q0 -15 24 -6','#fbeebb',3):L('M-20 -8l4 2M8 -14l4 1M20 6l5 -1M-10 12l4 1','#8f653a',2.4));
 case 'patateDouce':return P('M-42 2Q-34 -21 5 -19Q31 -18 44 -1Q33 18 2 21Q-29 21 -42 2Z','#db985c','#995931',2)+L('M-22 -8l7 -2M10 10l8 -3','#b36a3c',2);
 case 'carotte':return P('M-48 0C-46 -7 10 -15 32 -13Q42 -11 42 0Q42 11 32 13C10 15 -46 7 -48 0Z',COL.carotte,'#b45c1d',2)+L('M-22 -5l2 6M0 -8l2 7M20 4l2 6','#c96a26',2)+(cut?'':L('M42 0Q50 -10 56 -14M42 0H58M42 0Q50 9 56 13','#5d8f45',4));
 case 'oignon':return P('M-32 0C-32 -20 -12 -28 6 -26C24 -25 38 -13 38 0C38 14 24 25 6 26C-12 28 -32 20 -32 0Z',cut?'#f7ecf2':'#d39a62',cut?'#b58aa6':'#9d6535',2)+(cut?[25,18,11,5].map(r=>E(5,0,r*1.08,r*.86,'none','#c9a3bd',1.6)).join(''):L('M-31 0Q0 -22 37 -2M-31 0Q0 20 37 3M-31 0H37','#b87a45',1.4)+P('M-30 -4L-46 -1L-30 5Z','#d39a62','#9d6535',1.4));
 case 'haricotsVerts':return [-20,-10,0,10,20].map((x,i)=>at(x,0,L('M-28 3Q0 -13 28 3',COL.haricotsVerts,6)+L('M-21 1Q0 -9 21 1','#94be74',1.5),1,i*5-10)).join('');
 case 'brocoli':return P('M-8 0L-10 27Q0 32 10 27L8 0Z','#a9c777','#6f9448',1.5)+FLORETS.map(([x,y,r])=>at(x,y,floret(r))).join('');
 case 'poivron':return P('M-38 -4C-40 -24 -18 -27 -6 -20C6 -28 38 -26 42 -4C44 14 26 26 10 22C-4 27 -34 24 -38 -4Z',COL.poivron,'#94271f',2)+(cut?'':P('M-38 -5q-12 -1 -15 -9l7 -3q3 7 9 7Z','#5b8a3f','#3f6a2c',1.4))+L('M-24 -12Q-14 -20 -4 -15M12 -16Q26 -18 32 -7','#f09a85',4);
 case 'champignon':return [-34,0,34].map((x,i)=>at(x,-2+(i%2)*3,mushroom(cut),.98)).join('');
 case 'concombre':return R(-49,-13,98,26,13,'#5d9147','#3c6b30',2)+L('M-38 -5H38M-34 4H34','#88b56c',2);
 case 'avocat':return P('M-44 2C-44 -10 -20 -12 -4 -20C18 -30 44 -20 44 1C44 22 18 29 -4 20C-20 13 -44 14 -44 2Z','#cfdd86','#4f6a2c',4)+O(16,0,12,'#8a5a34','#6b4224',1.5)+L('M10 -5q4 -4 8 -3','#c89468',2);
 case 'jambon':return P('M-40 -16Q-10 -26 38 -18Q46 0 38 18Q0 26 -40 17Q-46 0 -40 -16Z',COL.jambon,'#cf7673',2)+L('M-28 -6Q-8 -14 8 -7M2 8Q18 2 30 7','#f9cdc9',2.5);
 case 'citron':return P('M-36 0Q-30 -5 -25 -12C-14 -26 16 -26 26 -11Q30 -5 38 0Q30 5 26 11C16 26 -14 26 -25 12Q-30 5 -36 0Z',COL.citron,'#bf9a1c',2)+L('M-12 -13Q0 -18 12 -13','#fbf0a8',4);
 case 'cornichons':return [-22,0,22].map((x,i)=>at(x,0,R(-8,-20,16,40,8,COL.cornichons,'#55702a',1.6)+O(-2,-8,1.6,'#b3c878')+O(3,3,1.6,'#b3c878'),1,12-i*10)).join('');
 case 'oeuf':return E(0,0,27,21,'#e9b98f','#b98457',2)+L('M-14 -8Q-6 -15 4 -14','#fbe4cd',4);
 case 'beurre':return P('M-34 -8L18 -18L36 -6L-14 6Z','#fbe79a','#cfa73c',1.6)+P('M-34 -8L-14 6V22L-34 8Z','#eecb58','#cfa73c',1.6)+P('M-14 6L36 -6V10L-14 22Z','#f6d873','#cfa73c',1.6);
 case 'fromage':return Array.from({length:22},(_,i)=>{const r=rng(i+3);return at(lerp(-30,30,r()),lerp(-12,16,r())*.9,R(-8,-1.8,16,3.6,1.8,i%3?'#f4c651':'#fbdd86','#d29d2c',.6),1,r()*180)}).join('');
 case 'lasagne':return [-9,0,9].map(y=>P('M-42 '+(y-6)+'q7 -5 14 0t14 0t14 0t14 0t14 0t14 0v12q-7 5 -14 0t-14 0t-14 0t-14 0t-14 0t-14 0Z',COL.lasagne,'#c79f4c',1.2)).join('');
 case 'pates':case 'spaetzle':return Array.from({length:11},(_,i)=>L('M-42 '+(-15+i*3)+'Q0 '+(-22+i*4)+' 42 '+(-13+i*2.6),i%2?'#e9c066':'#d9a94a',2.6)).join('');
 case 'boeuf':return [[-22,4,17],[0,-8,19],[22,3,17],[-6,12,16],[12,13,14]].map(([x,y,r],i)=>O(x,y,r,i%2?'#b05a50':'#a14a43','#7f3732',1)).join('')+L('M-24 0q8 -7 14 0M4 -8q8 -5 14 2M-8 14q9 -6 16 0','#cf8278',3);
 case 'riz':case 'semoule':case 'pois':case 'poisChiches':case 'haricots':return ramekin('#cfd8cb')+scatter(k,24,0,-1,21,k.length);
 default:return ramekin(COL[k]||'#ddd',true);
}}
/* Petit contenant pour liquides et poudres. */
function ramekin(c,smooth){return O(0,0,30,'#fffdf7','#b9b3a2',2)+O(0,0,24,c,shade(c,.18),1.4)+(smooth?L('M-13 -9Q-3 -17 10 -13',blend(c,'#ffffff',.55),3.5):'')}

/* ---- Morceaux : environ 24 px ---- */
function piece(k,{st='raw',b=0,form='',tint=null}={}){
 let c=COL[k]||'#ccaaaa';const crumb=st==='pane';
 if(form==='escalope')return at(0,0,slab(k,st,b),.62);
 if(k==='saumon')return at(0,0,whole('saumon')+(tint?R(-45,-22,90,44,10,tint+'88'):'')+(b?R(-45,-22,90,44,10,'rgba(190,96,40,'+f1(b*.45)+')'):''),.62);
 if(!crumb)c=cookedTone(k,c,b);if(crumb)c='#e0ab5c';if(tint)c=blend(c,tint,.6);
 const cook=x=>blend(x,'#9a5a26',b*.55),e=shade(cook(c),.3);
 switch(form||k){
 case 'boulette':return O(0,0,11,cook(c),e)+L('M-6 -4Q-2 -8 3 -7',blend(cook(c),'#fff',.35),2.4)+O(3,3,1.2,e)+O(-3,5,1,e);
 case 'galette':return O(0,0,13,cook('#c9a25a'),shade(cook('#c9a25a'),.3))+[[-5,-4],[4,-6],[6,3],[-2,5],[-8,3],[0,-1]].map(([x,y],i)=>O(x,y,1.5,i%2?'#a5602c':'#ecd094')).join('');
 case 'lamelle':return P('M-17 -4Q0 -9 17 -4Q19 2 15 5Q0 2 -15 6Q-20 1 -17 -4Z',cook(c),e)+L('M-10 -2Q0 -5 10 -2',blend(cook(c),'#fff',.4),1.6);
 case 'poulet':case 'porc':case 'tofu':case 'cube':{let d=P(k==='tofu'?'M-10 -9L9 -10L10 9L-9 10Z':'M-11 -7Q-3 -12 9 -9Q13 0 9 9Q-1 12 -10 8Q-13 0 -11 -7Z',cook(c),e)+L('M-6 -5Q0 -8 6 -5',blend(cook(c),'#ffffff',.45),2);if(crumb){const r=rng(9);for(let i=0;i<10;i++)d+=P('M'+f1(lerp(-8,7,r()))+' '+f1(lerp(-7,7,r()))+'l3 -1l-1 3z',i%2?'#f6d696':'#b87a33')}return d}
 case 'boeuf':return P('M-5 -3Q0 -7 5 -3Q8 1 4 4Q-1 7 -5 4Q-8 1 -5 -3Z',blend(cook(c),'#7a4a30',.15),e,1);
 case 'patateDouce':return P('M-15 5Q-10 -10 3 -10Q14 -8 16 5Q0 11 -15 5Z',blend('#f5ab55','#c66b29',b*.6),'#a6612d',1.8)+L('M-8 0Q0 -5 8 -1','#fbd497',1.8);
 case 'pommes':return P('M-15 5Q-10 -10 3 -10Q14 -8 16 5Q0 11 -15 5Z',blend('#f4dc90','#d08a34',b*.6),blend('#b9853f','#7d4a1c',b*.5),1.8)+L('M-8 0Q0 -5 8 -1','#fbeebb',1.8);
 case 'des':return R(-6,-6,12,12,2.5,cook(c),e,1.2)+L('M-3 -3h5',blend(cook(c),'#fff',.45),1.4);
 case 'carotte':return R(-6,-5.5,12,11,3,cook(c),e,1.2)+L('M-3 -2.5h5','#f9b67f',1.5);
 case 'haricotsVerts':return L('M-13 2Q0 -7 13 2',cook(c),5)+L('M-9 0Q0 -4 9 0','#a0c47d',1.2);
 case 'brocoli':return at(0,-3,floret(11,b));
 case 'poivron':return P('M-14 1Q-8 -8 0 -7Q9 -7 14 1Q9 6 6 1Q0 -2 -6 2Q-10 7 -14 1Z',cook(c),e,1.2)+L('M-7 -3Q0 -6 6 -3','#f09a85',1.6);
 case 'champignon':return at(0,-2,mushroom(true)+(b?P('M-15 0C-17 -17 17 -17 15 0C14 5 -14 5 -15 0Z','rgba(150,90,40,'+f1(b*.4)+')'):''),.78);
 case 'oignon':return L('M-9 4Q0 -9 9 4',tint?blend('#d9b6cc',tint,.5):'#c9a3bd',4.6)+L('M-9 4Q0 -9 9 4',tint?blend('#fbf3f8',tint,.45):'#fbf3f8',2.4);
 case 'concombre':return L('M-9 1Q0 -5 9 2','#8fbb6b',3.4)+L('M-9 1Q0 -5 9 2','#d3e8bb',1.4);
 case 'cornichons':return R(-4,-3,8,6,2,c,'#55702a',1);
 case 'avocat':return P('M-12 4Q0 -13 12 4Q0 -3 -12 4Z','#d6e18f','#6f8a3a',1.5);
 case 'pois':return O(0,0,4,c,'#578c2c',1)+O(-1.2,-1.3,1.1,'#c5e39a');
 case 'poisChiches':return O(0,0,5,c,'#ab8440',1.1)+L('M-2 -2q2 -2 4 0','#f8e5b8',1.4);
 case 'haricots':return P('M-6 -2Q-3 -6 2 -4Q8 -2 6 3Q3 5 1 2Q-3 1 -5 3Q-8 1 -6 -2Z',c,'#5d1b20',1)+L('M-3 -2q3 -2 5 0','#cf7d82',1.3);
 case 'riz':return E(0,0,4.6,1.9,tint?blend('#fffdf4',tint,.5):'#fffdf4','#cbbf9d',.8);
 case 'spaetzle':return L('M-7 1Q-2 -5 2 1T8 0','#cfa548',4.6)+L('M-7 1Q-2 -5 2 1T8 0','#f5dd97',3);
 case 'pates':return L('M-19 2Q-8 -11 2 1T19 -2',tint?blend('#c79a40',tint,.4):'#c79a40',4.4)+L('M-19 2Q-8 -11 2 1T19 -2',tint?blend('#f1d183',tint,.5):'#f1d183',2.8);
 case 'semoule':return O(0,0,1.9,'#f4dc9c','#c9a650',.7);
 case 'lasagne':return at(0,0,whole('lasagne'),.8);
 default:return O(0,0,5,c,shade(c,.25),1);
 }}
/* Répartition régulière (spirale) déterministe dans un disque. */
function scatter(k,n,cx,cy,rad,seed=1,opt={},s=1,grow=1){const r=rng(seed);let d='';for(let i=0;i<n;i++){const a=i*2.39996+seed,q=Math.sqrt((i+.5)/n)*rad*grow;d+=at(cx+Math.cos(a)*q+(r()-.5)*3,cy+Math.sin(a)*q+(r()-.5)*3,piece(k,opt),s,r()*360)}return d}
/* Contenu en vrac pour boîtes et assiettes, dans un rectangle. Mémorisé : il est redessiné à l'identique. */
const fillCache=new Map();
function fill(...a){const key=JSON.stringify(a);if(!fillCache.has(key)){if(fillCache.size>150)fillCache.clear();fillCache.set(key,drawFill(...a))}return fillCache.get(key)}
/* Grains et pâtes : un tracé unique (contour + cœur) au lieu de centaines d'éléments. */
const STRANDS={riz:{step:6.4,w:3.6,edge:'#cbbf9d',core:'#fffdf4',d:[[-2.6,0],[5.2,0]]},semoule:{step:4.8,w:3.6,edge:'#c9a650',core:'#f4dc9c',d:[[0,0],[.1,0]]},pates:{step:12,w:4.4,edge:'#c79a40',core:'#f1d183',d:[[-19,2],[11,-13,21,-1],[19,-3]]},spaetzle:{step:10,w:4.6,edge:'#cfa548',core:'#f5dd97',d:[[-7,1],[5,-6,9,0],[6,-1]]}};
function drawFill(k,x,y,w,h,opt={},s=1){
 const id='c'+(++artUid),r=rng(k.length+3),clip='<clipPath id="'+id+'"><rect x="'+f1(x)+'" y="'+f1(y)+'" width="'+f1(w)+'" height="'+f1(h)+'" rx="9"/></clipPath>',g='<g clip-path="url(#'+id+')">';
 if(k==='puree'){let d=R(x,y,w,h,9,'#f6e2a0','#d3b661');for(let i=0;i<4;i++){const yy=y+h*(i+1)/5;d+=L('M'+f1(x+8)+' '+f1(yy)+'q'+f1((w-16)/4)+' -7 '+f1((w-16)/2)+' 0t'+f1((w-16)/2)+' 0','#fff4cb',3)}return d}
 let d=R(x,y,w,h,9,{riz:'#efe7cf',semoule:'#e3c376',pates:'#dcb35c',spaetzle:'#e0bd69'}[k]||'#f3ecdc','#d9cfb8');
 const each=(step,draw)=>{for(let yy=y+step*s*.5;yy<y+h;yy+=step*s)for(let xx=x+step*s*.5;xx<x+w;xx+=step*s*1.15)draw(xx+(r()-.5)*4,yy+(r()-.5)*3)};
 const st=STRANDS[k];
 if(st){let p='';each(st.step,(px,py)=>{const a=r()*7,c=Math.cos(a)*s,q=Math.sin(a)*s,rot=(u,v)=>f1(u*c-v*q)+' '+f1(u*q+v*c),[m,...seg]=st.d,o=rot(...m).split(' ');p+='M'+f1(px+ +o[0])+' '+f1(py+ +o[1])+seg.map(z=>z.length===4?'q'+rot(z[0],z[1])+' '+rot(z[2],z[3]):'l'+rot(...z)).join('')});
  return clip+g+d+L(p,st.edge,f1(st.w*s))+L(p,st.core,f1(st.w*s*.62))+'</g>'}
 each({pois:9,brocoli:20,poivron:17,champignon:19,carotte:14,pommes:24,oignon:14}[k]||22,(px,py)=>{d+=at(px,py,piece(k,opt),s,['pommes','brocoli','champignon'].includes(k)?(r()-.5)*50:r()*360)});
 return clip+g+d+'</g>';
}

/* ---- Ustensiles et décor ---- */
const ART_W=360,ART_H=240;
const backdrop=()=>R(0,0,ART_W,ART_H,0,'#efe8da')+L('M0 61H360M0 122H360M0 183H360','#e7dfce',1);
const shadow=(x,y,rx,ry)=>E(x,y,rx,ry,'rgba(68,52,30,.16)');
const board=(x,y,w,h)=>R(x+3,y+5,w,h,13,'rgba(68,52,30,.16)')+R(x,y,w,h,13,'#d9b27d','#b88a51',2)+L('M'+(x+14)+' '+(y+h*.22)+'h'+(w-28)+'M'+(x+14)+' '+(y+h*.5)+'h'+(w-28)+'M'+(x+14)+' '+(y+h*.78)+'h'+(w-28),'#cfa56d',1.4);
/* Couteau vu de dessus : la pointe est vers le haut, le tranchant à x = 0. */
const knife=()=>P('M-1 -46Q9 -30 9 0V26H-1Z','#dfe4e2','#7c8785',1.4)+L('M5 -26V20','#ffffff',1.6)+R(-2,26,13,40,5,'#2f3934','#1d2521',1.2)+O(4.5,37,1.6,'#c9b98e')+O(4.5,54,1.6,'#c9b98e');
const spoon=()=>P('M-4 -9H4L6 -86Q0 -91 -6 -86Z','#b98a57','#8a6036',1.4)+E(0,0,13,17,'#c99a66','#8a6036',1.5)+E(0,1,8,11,'#b98a57');
const masher=()=>R(-4,-88,8,76,4,'#2f3934')+L('M-22 0V-14H22V0','#aab3b0',4)+[-22,-11,0,11,22].map(x=>L('M'+x+' -5V7','#8d9794',4)).join('');
const drop=(x,y,c,s=1)=>at(x,y,P('M0 -6Q5 1 4 4A4 4 0 0 1 -4 4Q-5 1 0 -6Z',c,shade(c,.25),.8),s);
const hand=()=>P('M-30 8Q-34 -8 -20 -12L18 -15Q27 -14 27 -9L30 -8Q34 -4 31 0Q34 5 29 8Q30 13 24 14L-16 17Q-27 17 -30 8Z','#e4b595','#b98261',1.8)+L('M4 -6H27M6 1H30M5 8H27','#c9947480',1.6);
function steam(x,y,t,c='#9fb0a8'){return [-16,0,16].map((d,i)=>{const p=(t*3+i*.33)%1;return fade(Math.sin(p*Math.PI)*.75,L('M'+f1(x+d)+' '+f1(y-p*22)+'q6 -7 0 -13t0 -13',c,3))}).join('')}
const arrow=(x1,y1,x2,y2,c='#a5522a')=>{const a=Math.atan2(y2-y1,x2-x1),h=(q)=>f1(x2-7*Math.cos(a+q))+' '+f1(y2-7*Math.sin(a+q));return L('M'+f1(x1)+' '+f1(y1)+'L'+f1(x2)+' '+f1(y2)+'M'+h(.5)+'L'+f1(x2)+' '+f1(y2)+'L'+h(-.5),c,2)};
function vessel(type,cx,cy,rad,heat){
 let d=shadow(cx+4,cy+8,rad+8,rad+6);
 if(heat)for(let i=0;i<24;i++){const a=i*Math.PI/12;d+=L('M'+f1(cx+Math.cos(a)*(rad+7))+' '+f1(cy+Math.sin(a)*(rad+7))+'L'+f1(cx+Math.cos(a)*(rad+(heat==='doux'?11:14)))+' '+f1(cy+Math.sin(a)*(rad+(heat==='doux'?11:14))),heat==='doux'?'#e3a15f':'#d9672c',3)}
 if(type==='pan')return d+at(cx,cy,R(rad-4,-8,54,16,8,'#2f3934','#1c2420',1.5),1,-42)+O(cx,cy,rad+4,'#39423d','#1c2420',2)+O(cx,cy,rad-2,'#59635d','#454e49',2);
 if(type==='pot'||type==='steam')return d+R(cx-rad-15,cy-13,14,26,6,'#8d9893','#68736e')+R(cx+rad+1,cy-13,14,26,6,'#8d9893','#68736e')+O(cx,cy,rad+4,'#c9d1cc','#7d8984',2)+O(cx,cy,rad-2,'#aab5b0','#8c9893',1.5);
 return d+O(cx,cy,rad+5,'#fffdf7','#c5bda9',2)+O(cx,cy,rad-2,'#f1ebdd','#ddd4c0',2);
}
