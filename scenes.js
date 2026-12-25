/* Storyboards V0.4 : l'ordre réel des gestes, recette par recette.
   Source de vérité : recipes.js et guides.js. Ce fichier ne contient aucun grammage.
   - Chaque scène cite dans « src » un extrait exact de la recette ou du guide (vérifié par tests/scenes.cjs).
   - 'poulet' = ingrédient ajouté à cette scène ; '*poulet' = déjà préparé plus tôt ;
     '~Eau' = élément sans quantité dans la recette ; '!Réduire' = action, sans ajout.
   - « gap » signale un point que la recette ne précise pas, au lieu de l'inventer en silence. */
const cut=(title,items,src,x={})=>({kind:'cut',title,items,src,...x});
const bowl=(title,items,to,src,x={})=>({kind:'vessel',v:'bowl',title,items,to,src,...x});
const pan=(title,items,to,src,x={})=>({kind:'vessel',v:'pan',heat:'feu',title,items,to,src,...x});
const boil=(k,title,src,x={})=>({kind:'vessel',v:'pot',heat:'feu',title,items:['~Eau',k,'!Cuire'],to:'#dcebea',src,note:['riz','pates','spaetzle'].includes(k)?'Temps du paquet':'Jusqu’à tendreté',...x});
const steamed=src=>({kind:'vessel',v:'steam',heat:'feu',title:'Cuire les brocolis à la vapeur',items:['~Eau','brocoli','!Vapeur'],to:'#cfe3e6',src});
const bread=(k,form,src,x={})=>({kind:'bread',title:'Paner : farine, œuf, chapelure',k,form,items:['farine','oeuf','chapelure'],src,...x});
const season=(title,on,items,src,x={})=>({kind:'season',title,on,items,src,...x});
const plate=(title,base,main,veg,sauce,src,x={})=>({kind:'plate',title,base,main,veg,sauce,items:[],src,...x});
const rice=src=>boil('riz','Cuire le riz',src);
const SCENES={
katsu:{load:[['poulet','pane','escalope']],prep:[
 {kind:'flatten',title:'Aplatir le poulet',items:['poulet'],src:['Parer le poulet et l’aplatir à épaisseur régulière.']},
 bread('poulet','escalope',['Préparer trois assiettes : farine, œuf battu, chapelure.','Fariner, tremper dans l’œuf, puis presser dans la chapelure.']),
 season('Huiler la panure',[['*poulet','pane','escalope']],['huile'],['Huiler légèrement.'])],
 sauce:[rice(['Cuire le riz à la casserole.']),
 cut('Tailler les légumes',[['oignon','emince'],['carotte','des']],['Émincer l’oignon et couper la carotte en petits dés.']),
 pan('Mijoter la sauce curry',['*oignon','*carotte','curry','~Fond d’eau','!Mijoter','creme'],'#d79a3c',['Faire revenir les légumes puis ajouter le curry et un fond d’eau.','Ajouter la crème et ajuster la consistance.'])],
 plate:[plate('Dresser le katsu',['riz','Riz'],['poulet','Poulet pané','pane','tranche'],null,['#d79a3c','Sauce curry','à côté'],['Couper le poulet cuit, dresser sur le riz et napper à côté pour garder le croustillant.'])]},
butter:{load:[['poulet','marine','','#e0a03a']],prep:[
 cut('Tailler le poulet en cubes',[['poulet','cubes']],['Tailler le poulet en cubes réguliers.']),
 bowl('Mariner au yaourt et aux épices',['yaourt','curry','huile','*poulet','!Enrober'],'#ecb95e',['mélanger avec yaourt, épices et huile.','Enrober le poulet; laisser mariner au frais si tu as le temps.'],{coat:1})],
 sauce:[rice(['Cuire le riz.']),
 cut('Émincer l’oignon',[['oignon','emince']],['Émincer l’oignon, faire revenir dans le beurre.']),
 pan('Réduire la sauce tomate',['beurre','*oignon','tomate','curry','!Réduire','creme'],'#df7f3f',['Ajouter tomate et curry, laisser réduire doucement.','Incorporer la crème; ajouter le poulet une fois cuit à cœur.'],{heat:'doux'})],
 plate:[pan('Napper le poulet cuit',['*Sauce','*poulet'],'#df7f3f',['Ajouter le poulet cuit à cœur dans la sauce'],{heat:'doux',cooked:1}),
 plate('Répartir les portions',['riz','Riz'],['poulet','Poulet en sauce','nappe','','#df7f3f'],null,null,['servir avec le riz.'])]},
swedish:{load:[['boeuf','raw','boulette']],prep:[
 cut('Émincer l’oignon finement',[['oignon','des']],['Émincer l’oignon finement.']),
 bowl('Lier la farce',['boeuf','oeuf','chapelure','*oignon','!Mélanger'],'#b0695a',['Mélanger le bœuf, l’œuf, la chapelure et l’oignon.'],{paste:1}),
 {kind:'shape',title:'Rouler les boulettes',form:'boulette',k:'boeuf',of:['boeuf','oeuf','chapelure','oignon'],items:[],src:['Former des boulettes régulières et les huiler légèrement.']},
 season('Huiler les boulettes',[['*boeuf','raw','boulette']],['huile'],['les huiler légèrement.'])],
 sauce:[cut('Couper les pommes de terre',[['pommes','cubes']],['Éplucher et couper les pommes de terre']),
 boil('*pommes','Cuire les pommes de terre',['cuire à l’eau'],{note:'Jusqu’à tendreté'}),
 {kind:'vessel',v:'pot',title:'Écraser la purée',items:['*pommes','lait','beurre','!Écraser'],to:'#f3dc93',mash:1,src:['puis écraser avec lait et beurre.']},
 pan('Chauffer la sauce',['creme','moutarde','~Un peu d’eau','!Mélanger'],'#ecd08f',['Chauffer la crème et la moutarde doucement; allonger avec un peu d’eau si besoin.'],{heat:'doux'}),
 steamed(['Cuire les brocolis à la vapeur ou à l’eau.'])],
 plate:[plate('Dresser sur la purée',['puree','Purée'],['boeuf','Boulettes','cuit','boulette'],['brocoli','Brocolis'],['#ecd08f','Sauce crème','à part'],['Servir les boulettes bien cuites à cœur sur la purée, sauce à part.'])]},
stroganoff:{load:[['champignon','raw']],prep:[
 cut('Émincer champignons et oignon',[['champignon','emince'],['oignon','emince']],['Émincer les champignons et l’oignon.']),
 season('Huiler les champignons',[['*champignon','raw']],['huile'],['Huiler légèrement les champignons.'])],
 sauce:[boil('pates','Cuire les tagliatelles',['Cuire les pâtes.']),
 pan('Cuire le bœuf, lier la sauce',['huile','*oignon','boeuf','!Cuire à cœur','moutarde','creme','~Eau de cuisson'],'#d8b184',['Faire revenir l’oignon et cuire complètement le bœuf haché.','Ajouter la moutarde, la crème et une cuillère d’eau de cuisson.'])],
 plate:[pan('Incorporer champignons et pâtes',['*Sauce au bœuf','*champignon','*pates'],'#d8b184',['Incorporer les champignons cuits; mélanger avec les tagliatelles.'],{heat:'doux',cooked:1}),
 plate('Répartir les portions',['pates','Tagliatelles'],['boeuf','Bœuf en sauce','nappe','','#d8b184'],['champignon','Champignons'],null,['Incorporer les champignons cuits et servir sur les pâtes.'])]},
korean:{load:[['poulet','pane'],['brocoli','raw']],prep:[
 cut('Tailler poulet et brocolis',[['poulet','cubes'],['brocoli','fleurettes']],['Tailler le poulet en morceaux réguliers et séparer les fleurettes de brocoli.']),
 bread('poulet','cube',['Préparer la farine, l’œuf battu et la chapelure dans trois assiettes.']),
 season('Répartir l’huile',[['*poulet','pane'],['*brocoli','raw']],['huile'],['répartir l’huile entre le poulet et les brocolis.'])],
 sauce:[rice(['Cuire le riz.']),
 pan('Épaissir la glace gochujang',['soja','miel','gochujang','~Un peu d’eau','!Épaissir'],'#8f2a17',['Mélanger sauce soja, miel et gochujang.','Faire épaissir doucement avec un peu d’eau.'],{heat:'doux'})],
 plate:[plate('Dresser et glacer',['riz','Riz'],['poulet','Poulet pané','pane'],['brocoli','Brocolis'],['#8f2a17','Glace pimentée','à part ou en nappage'],['Enrober le poulet après cuisson ou servir la sauce à part pour préserver le croustillant.'])]},
fish:{load:[['colin','pane','escalope'],['pommes','raw']],prep:[
 cut('Tailler les potatoes',[['pommes','quartiers']],['Tailler les pommes de terre en quartiers réguliers et les sécher.']),
 {kind:'dry',title:'Sécher pommes de terre et colin',on:[['*pommes','raw'],['colin','raw','escalope']],items:['colin'],src:['en quartiers réguliers et les sécher.','Éponger le colin']},
 bread('colin','escalope',['Éponger le colin, préparer farine, œuf et chapelure.']),
 season('Répartir l’huile',[['*colin','pane','escalope'],['*pommes','raw']],['huile'],['Paner le poisson et répartir l’huile entre les quartiers et le poisson.'])],
 sauce:[bowl('Mélanger la sauce citron, à froid',['yaourt','creme','citron','cornichons','!Mélanger'],'#f8f1cf',['Mélanger yaourt, crème, citron et cornichons hachés.','garder la sauce au réfrigérateur.']),
 steamed(['Cuire les brocolis à la vapeur à côté.'])],
 plate:[plate('Dresser le fish & chips',['pommes','Potatoes'],['colin','Colin pané','pane','escalope'],['brocoli','Brocolis'],['#f8f1cf','Sauce citron','à part'],['servir sauce à part.'])]},
cajun:{load:[['poulet','marine','','#b8622f'],['poivron','raw']],prep:[
 cut('Tailler poulet et poivrons',[['poulet','cubes'],['poivron','lamelles']],['Couper le poulet et les poivrons en morceaux réguliers.']),
 season('Enrober séparément',[['*poulet','raw','','#b8622f'],['*poivron','raw']],['huile','epices'],['Mélanger l’huile et les épices cajun; enrober séparément le poulet et les poivrons.'])],
 sauce:[boil('pates','Cuire les pâtes',['Cuire les pâtes à la casserole.']),
 cut('Émincer l’oignon',[['oignon','emince']],['Faire revenir l’oignon émincé.']),
 pan('Fondre la sauce au fromage',['*oignon','creme','fromage','~Eau de cuisson','!Mélanger'],'#f0cf85',['Ajouter crème et fromage, chauffer doucement.','Détendre avec l’eau de cuisson des pâtes'],{heat:'doux'})],
 plate:[pan('Réunir pâtes et garniture',['*Sauce','*poulet','*poivron','*pates'],'#f0cf85',['Ajouter le poulet cuit et les poivrons à la sauce, mélanger avec les pâtes.'],{heat:'doux',cooked:1}),
 plate('Répartir les portions',['pates','Pâtes en sauce'],['poulet','Poulet cajun','marine','','#b8622f'],['poivron','Poivrons'],null,['mélanger avec les pâtes.'])]},
mustard:{load:[['poulet','raw','escalope'],['pommes','raw']],prep:[
 cut('Tailler les potatoes',[['pommes','quartiers']],['Couper les pommes de terre en cubes ou en quartiers; sécher.']),
 season('Assaisonner et répartir l’huile',[['poulet','raw','escalope'],['*pommes','raw']],['huile'],['Assaisonner le poulet et répartir l’huile entre les deux préparations.'])],
 sauce:[cut('Émincer l’oignon',[['oignon','emince']],['Émincer l’oignon, le faire revenir doucement.']),
 pan('Chauffer la sauce moutarde',['*oignon','creme','moutarde','!Mélanger'],'#e8c56c',['Ajouter crème et moutarde; mélanger et chauffer sans forte ébullition.'],{heat:'doux'}),
 steamed(['Cuire les brocolis à la vapeur; servir la sauce à part.'])],
 plate:[plate('Dresser, sauce à part',['pommes','Potatoes'],['poulet','Poulet','cuit','escalope'],['brocoli','Brocolis'],['#e8c56c','Sauce moutarde','à part'],['servir la sauce à part.'])]},
lasagna:{load:[['lasagne','plat']],prep:[
 pan('Cuire la bolognaise',['huile','oignon','boeuf','!Cuire à cœur','tomate','!Mélanger'],'#a63f2a',['Cuire le bœuf haché et l’oignon complètement à la poêle; ajouter tomate.']),
 pan('Lier la béchamel',['beurre','farine','!Mélanger','lait','!Épaissir'],'#f8ecc8',['Faire fondre le beurre, ajouter farine, puis lait progressivement pour la béchamel.']),
 {kind:'layers',title:'Monter les couches',items:['lasagne','fromage'],src:['alterner bolognaise, feuilles et béchamel; terminer par le fromage.']}],
 sauce:[steamed(['Cuire les brocolis à la vapeur à côté.'])],
 plate:[{kind:'portion',title:'Laisser reposer, puis portionner',items:[],src:['Laisser reposer avant de portionner.']}]},
mushroom:{load:[['poulet','raw'],['champignon','raw']],prep:[
 cut('Détailler poulet et champignons',[['poulet','cubes'],['champignon','emince']],['Détailler le poulet en morceaux d’épaisseur régulière.','Émincer les champignons.']),
 season('Répartir l’huile',[['*poulet','raw'],['*champignon','raw']],['huile'],['Assaisonner puis répartir l’huile entre poulet et champignons.'])],
 sauce:[rice(['Cuire le riz.']),
 cut('Émincer l’oignon',[['oignon','emince']],['Faire revenir l’oignon émincé.']),
 pan('Fondre crème et fromage',['*oignon','creme','fromage','!Mélanger'],'#f1dfb0',['Ajouter la crème et le fromage à feu doux.'],{heat:'doux'})],
 plate:[pan('Incorporer les champignons cuits',['*Sauce','*champignon'],'#ead3a0',['Incorporer les champignons cuits; servir avec le poulet et le riz.'],{heat:'doux',cooked:1}),
 plate('Dresser les portions',['riz','Riz'],['poulet','Poulet','cuit'],['champignon','Champignons','#ead3a0'],null,['Disposer le poulet cuit à cœur, le riz et la sauce aux champignons.'])]},
gyros:{load:[['poulet','marine','lamelle','#c98a3a'],['pommes','raw']],prep:[
 cut('Tailler lamelles et quartiers',[['poulet','lamelles'],['pommes','quartiers']],['Tailler le poulet en lamelles et les pommes de terre en quartiers.']),
 bowl('Mariner au citron et aux épices',['citron','epices','huile','*poulet','!Enrober'],'#d9a24d',['Mariner le poulet avec citron, épices et une partie de l’huile.'],{coat:1,form:'lamelle'}),
 season('Huiler les potatoes',[['*pommes','raw']],['huile'],['une partie de l’huile.'],{gap:'La recette réserve une partie de l’huile sans préciser son usage ; elle est montrée ici sur les potatoes.'})],
 sauce:[{kind:'grate',title:'Râper et essorer le concombre',items:['concombre'],src:['Râper et essorer le concombre']},
 bowl('Mélanger le tzatziki, à froid',['*concombre','yaourt','~Sel','citron','oignon','!Mélanger'],'#f4f7e6',['mélanger avec yaourt, sel, citron et oignon haché.'])],
 plate:[plate('Dresser, tzatziki à part',['pommes','Potatoes'],['poulet','Poulet gyros','marine','lamelle','#c98a3a'],null,['#f4f7e6','Tzatziki','à part'],['dresser avec potatoes et tzatziki à part.'],{items:['fromage'],gap:'Le fromage figure dans les ingrédients, mais la recette ne dit pas quand l’ajouter ; il est proposé au dressage.'})]},
teriyaki:{load:[['saumon','raw'],['brocoli','raw']],prep:[
 cut('Séparer les fleurettes',[['brocoli','fleurettes']],['couper les brocolis en fleurettes']),
 season('Assaisonner et huiler',[['saumon','raw'],['*brocoli','raw']],['epices','huile'],['Assaisonner le saumon, couper les brocolis en fleurettes et huiler légèrement.'])],
 sauce:[rice(['Cuire le riz.']),
 pan('Réduire le glaçage teriyaki',['soja','miel','~Un peu d’eau','!Réduire'],'#5b2c12',['Réduire soja et miel avec un peu d’eau'])],
 plate:[plate('Napper et dresser',['riz','Riz'],['saumon','Saumon','cuit'],['brocoli','Brocolis'],['#5b2c12','Glaçage','sur le saumon'],['napper du glaçage et dresser.','réserver le yaourt pour une touche fraîche.'],{items:['yaourt']})]},
falafel:{load:[['poisChiches','raw','galette'],['carotte','raw']],prep:[
 {kind:'dry',title:'Égoutter et sécher les pois chiches',on:[['poisChiches','raw']],items:['poisChiches'],src:['Égoutter et sécher les pois chiches']},
 {kind:'blend',title:'Mixer grossièrement',items:['*poisChiches','oignon','farine','epices','!Mixer'],src:['mixer grossièrement avec oignon, farine et épices']},
 {kind:'shape',title:'Façonner les galettes',form:'galette',k:'poisChiches',of:['poisChiches','oignon','farine','epices'],items:[],src:['former des petites galettes huilées.']},
 cut('Tailler les carottes',[['carotte','des']],['Servir les falafels bien chauds avec semoule, carottes et sauce.'],{gap:'La taille des carottes n’est pas précisée dans la recette ; des morceaux réguliers sont montrés.'}),
 season('Huiler les galettes',[['*poisChiches','raw','galette']],['huile'],['former des petites galettes huilées.'])],
 sauce:[bowl('Hydrater la semoule',['semoule','~Eau du paquet','!Gonfler'],'#efd894',['Hydrater la semoule selon son paquet.'],{note:'Selon le paquet'}),
 bowl('Lier la sauce tahini, à froid',['tahini','yaourt','citron','~Un peu d’eau','!Mélanger'],'#eddfc0',['Mélanger tahini, yaourt, citron et un peu d’eau.'])],
 plate:[plate('Dresser les falafels',['semoule','Semoule'],['poisChiches','Falafels','cuit','galette'],['carotte','Carottes'],['#eddfc0','Sauce tahini','à part'],['Servir les falafels bien chauds avec semoule, carottes et sauce.'])]},
cordon:{load:[['poulet','pane','escalope'],['pommes','raw']],prep:[
 {kind:'flatten',title:'Aplatir le poulet',items:['poulet'],src:['Aplatir le poulet']},
 {kind:'fold',title:'Garnir, replier, sceller',items:['jambon','fromage'],src:['garnir de jambon et fromage, refermer.']},
 bread('poulet','escalope',['Fariner, passer dans l’œuf et la chapelure']),
 cut('Tailler les potatoes',[['pommes','quartiers']],['dresser avec potatoes, brocolis et sauce.'],{gap:'La découpe des potatoes n’est pas détaillée dans cette fiche ; des quartiers sont montrés.'}),
 season('Huiler légèrement',[['*poulet','pane','escalope'],['*pommes','raw']],['huile'],['huiler légèrement.'])],
 sauce:[steamed(['Cuire les brocolis à la vapeur.']),
 pan('Chauffer la crème poivrée',['creme','~Poivre','~Un peu d’eau','!Mélanger'],'#f6e8c6',['Chauffer la crème à feu doux avec poivre et un peu d’eau.'],{heat:'doux'})],
 plate:[plate('Contrôler le cœur, dresser',['pommes','Potatoes'],['poulet','Cordon bleu','pane','escalope'],['brocoli','Brocolis'],['#f6e8c6','Sauce crème','à part'],['Vérifier 74 °C à cœur du poulet, dresser avec potatoes, brocolis et sauce.'])]},
schnitzel:{load:[['porc','pane','escalope'],['champignon','raw']],prep:[
 {kind:'flatten',title:'Aplatir l’escalope',items:['porc'],src:['Aplatir l’escalope']},
 bread('porc','escalope',['fariner, passer dans l’œuf puis la chapelure.']),
 cut('Émincer les champignons',[['champignon','emince']],['émincer les champignons.']),
 season('Huiler légèrement',[['*porc','pane','escalope'],['*champignon','raw']],['huile'],['Huiler légèrement; émincer les champignons.'])],
 sauce:[boil('spaetzle','Réchauffer les spätzle',['Réchauffer les spätzle selon le paquet.'],{gap:'La méthode (eau ou poêle) dépend du paquet ; la casserole est un exemple.'}),
 pan('Préparer la crème',['oignon','!Faire revenir','creme','!Mélanger'],'#ead3a0',['Faire revenir l’oignon, ajouter crème et champignons cuits.'])],
 plate:[pan('Ajouter les champignons cuits',['*Crème','*champignon'],'#e3c792',['ajouter crème et champignons cuits.'],{heat:'doux',cooked:1}),
 plate('Dresser, panure au sec',['spaetzle','Spätzle'],['porc','Escalope panée','pane','escalope'],['champignon','Champignons','#e3c792'],null,['napper les spätzle de sauce et garder l’escalope croustillante.'])]},
tofu:{load:[['tofu','farine'],['brocoli+poivron','raw']],prep:[
 {kind:'press',title:'Presser le tofu',items:['tofu'],src:['Presser le tofu']},
 cut('Couper le tofu en dés',[['*tofu','cubes']],['couper en dés']),
 bowl('Enrober les dés',['*tofu','farine','soja','huile','!Enrober'],'#d8b98a',['enrober de farine, soja et un peu d’huile.'],{coat:1}),
 cut('Préparer les légumes',[['brocoli','fleurettes'],['poivron','lamelles']],['Préparer les légumes.'])],
 sauce:[boil('pates','Cuire les nouilles',['Cuire les nouilles.']),
 pan('Fondre la sauce satay',['cacahuete','coco','soja','~Un peu d’eau','!Mélanger'],'#c08a50',['Chauffer beurre de cacahuète et lait de coco avec un peu de sauce soja et d’eau.'])],
 plate:[pan('Enrober les nouilles',['*Sauce satay','*pates'],'#c08a50',['Mélanger nouilles et sauce'],{heat:'doux',cooked:1}),
 plate('Dresser les portions',['pates','Nouilles satay'],['tofu','Tofu croustillant','cuit'],['brocoli','Légumes','','poivron'],null,['servir avec tofu croustillant et légumes.'])]},
tikka:{load:[['poulet','marine','','#d9902f'],['brocoli','raw']],prep:[
 cut('Tailler le poulet',[['poulet','cubes']],['le poulet en morceaux']),
 bowl('Mariner au yaourt et au curry',['yaourt','curry','huile','*poulet','!Enrober'],'#e8ab4b',['Mariner le poulet en morceaux avec yaourt, curry et huile'],{coat:1}),
 cut('Préparer les brocolis',[['brocoli','fleurettes']],['préparer les brocolis.'])],
 sauce:[rice(['Cuire le riz.']),
 pan('Mijoter la sauce masala',['oignon','tomate','curry','creme','!Mijoter'],'#d9743a',['Faire revenir l’oignon, ajouter tomate, épices et crème; laisser mijoter à feu doux.'],{heat:'doux'})],
 plate:[pan('Napper le poulet cuit',['*Sauce masala','*poulet'],'#d9743a',['Vérifier le poulet à cœur, mélanger à la sauce et servir.'],{heat:'doux',cooked:1}),
 plate('Répartir les portions',['riz','Riz'],['poulet','Poulet en sauce','nappe','','#d9743a'],['brocoli','Brocolis'],null,['mélanger à la sauce et servir.'])]},
burrito:{load:[['poivron','raw']],prep:[
 cut('Tailler les poivrons',[['poivron','lamelles']],['Tailler les poivrons']),
 season('Huiler les poivrons',[['*poivron','raw']],['huile'],['huiler légèrement et enfourner au Ninja.'])],
 sauce:[rice(['Cuire le riz.']),
 pan('Cuire le bœuf aux haricots',['boeuf','!Cuire à cœur','epices','tomate','haricots','!Mélanger'],'#9c4030',['Cuire complètement le bœuf haché à la poêle avec épices, tomates et haricots.'])],
 plate:[plate('Composer le bowl',['riz','Riz'],['boeuf','Bœuf + haricots','nappe','','#9c4030','haricots'],['poivron','Poivrons'],null,['Assembler riz, bœuf, poivrons et avocat; napper au yaourt.'],{items:['avocat','yaourt']})]},
lemonfish:{load:[['colin','pane','escalope']],prep:[
 {kind:'dry',title:'Éponger le colin',on:[['colin','raw','escalope']],items:['colin'],src:['Éponger le colin']},
 bread('colin','escalope',['le fariner puis le passer dans l’œuf et la chapelure aux herbes.'],{title:'Paner aux herbes',items:['farine','oeuf','chapelure','epices'],herbs:1}),
 season('Huiler la panure',[['*colin','pane','escalope']],['huile'],['Huiler légèrement.'])],
 sauce:[boil('pommes','Cuire les pommes de terre',['Cuire les pommes de terre']),
 {kind:'vessel',v:'pot',title:'Écraser la purée',items:['*pommes','lait','beurre','!Écraser'],to:'#f3dc93',mash:1,src:['écraser avec lait et beurre.']},
 boil('pois','Cuire les petits pois',['Cuire les petits pois.']),
 pan('Chauffer la crème citronnée',['creme','citron','!Mélanger'],'#f8ecb4',['Chauffer crème et citron doucement.'],{heat:'doux'})],
 plate:[plate('Dresser, sauce à part',['puree','Purée'],['colin','Colin pané','pane','escalope'],['pois','Petits pois'],['#f8ecb4','Crème citron','à part'],['servir avec purée, petits pois et sauce à part.'])]},
sweet:{load:[['poulet','pane'],['poivron+oignon','raw']],prep:[
 cut('Couper le poulet',[['poulet','cubes']],['Couper le poulet en morceaux']),
 bread('poulet','cube',['fariner, passer dans l’œuf puis la chapelure.']),
 cut('Tailler poivrons et oignon',[['poivron','lamelles'],['oignon','emince']],['Tailler les poivrons et l’oignon']),
 season('Répartir l’huile',[['*poulet','pane'],['*poivron+oignon','raw']],['huile'],['répartir l’huile.'],{gap:'La cuisson de l’oignon n’est pas précisée ; il est montré avec les poivrons.'})],
 sauce:[rice(['Cuire le riz.']),
 pan('Détendre la sauce chili',['sauceChili','~Fond d’eau','!Chauffer'],'#cf4a26',['Chauffer la sauce sweet chili avec un fond d’eau; garder le yaourt frais.'])],
 plate:[plate('Enrober et dresser',['riz','Riz'],['poulet','Poulet pané','pane'],['poivron','Poivrons, oignon','','oignon'],['#cf4a26','Sauce chili','en léger nappage'],['enrober légèrement de sauce, dresser avec riz et légumes.','garder le yaourt frais.'],{items:['yaourt']})]}
};
