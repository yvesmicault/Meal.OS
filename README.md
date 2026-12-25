# MEAL.OS — V0.4
Application locale de meal prep, conçue pour iPhone/iPad et Ninja Dual Zone 9,5 L. Aucun abonnement, compte, serveur ou API payante requis pour l'application.

## Lancer
- Depuis ce dossier : `python3 -m http.server 8000`, puis ouvrir http://localhost:8000.
- Depuis GitHub Pages : Settings → Pages → Deploy from a branch → main / (root). Vérifier que le forfait GitHub permet Pages avec la visibilité choisie. Ne pas rendre le dépôt public automatiquement.
- Le site peut être public même si le dépôt est privé : **ne jamais versionner un export personnel**.
- PWA : HTTPS ou localhost; ajout à l'écran d'accueil sur iOS. Fonctionnement hors-ligne une fois toutes les ressources mises en cache.

## Gestes animés V0.4
- 20 recettes, 178 scènes schématiques : découpe, marinade, panure en trois bains, façonnage, pliage du cordon bleu, couches de lasagnes, sauces chaudes et froides, chargement et SYNC du Ninja, dressage de 1 à 4 portions.
- Lecture, pause, rejouer, curseur, balayage tactile, retour; « Images fixes » s’active seul si le système demande moins de mouvement.
- Chaque scène cite un extrait exact de recipes.js ou guides.js. Les points que la recette ne précise pas sont signalés « À confirmer ».
- Pour ajouter une recette : compléter SCENES dans scenes.js (la syntaxe est expliquée en tête de fichier), puis lancer `node tests/scenes.cjs`.

Captures avant/après : docs/v0.4/.

## Fonctions
- 20 recettes avec photos illustratives, nutrition et prix estimés par ingrédient, grammages 1–4 portions, notes personnelles.
- Mode cuisine grand écran : ingrédients cochables, gestes animés, sauce, réglages des deux tiroirs, chronologie SYNC, minuteurs ajustables, dressage et stockage. Indications visuelles et textes propres à chaque recette. Minuteurs informatifs uniquement; aucun contrôle matériel.
- Planning sur une semaine, sept recettes max deux fois chacune, choix des lots 1–4, portions supplémentaires de réserve, calcul du coût de production et liste de courses. Le stock réfrigéré n’est compté que pour une consommation le jour de préparation; les réservations entre semaines ne sont pas automatisées.
- Inventaire de portions, pesées, sport, dépenses réelles, export/import JSON local.

## Vie privée
Le stockage local conserve les données de l'appareil (localStorage, clé meal-os-v1 compatible avec V0.1). Exporter régulièrement. Pas de synchronisation automatique. Aucune donnée personnelle, export, identifiant ni token ne doit entrer dans le dépôt. Les objectifs génériques sont modifiables dans l'interface.

## Tests
`node tests/smoke.cjs` réalise un test de logique avec DOM simulé : catalogue, 120 transitions de cuisine, portions, avis, SYNC, stock, planning 7×2, budgets estimés et pesée. Ce n'est pas un test visuel ou matériel.

`node tests/scenes.cjs` vérifie la cohérence recette → guide → scènes : extraits exacts, tous les ingrédients montrés, ordre, quantités 1–4, SYNC, mouvement réduit et cache.

`node tests/visual.cjs [dossier]` (Playwright requis) parcourt l’application dans Chromium sur cinq formats iPhone/iPad et enregistre les captures.

 Vérifier également sur Safari iPhone/iPad.

## Limitations
Prix au prorata estimatifs hors conditionnement réel; certains plats apportent plus de protéines que la cible initiale. Durées et températures pas validées en cuisine réelle; adapter la charge, contrôler à cœur et respecter le manuel Ninja. Conserver et refroidir les plats conformément aux recommandations sanitaires. Sources : https://www.anses.fr/fr/content/eviter-les-toxi-infections-alimentaires-en-confinement-les-bonnes-pratiques ; https://www.food.gov.uk/safety-hygiene/home-food-fact-checker ; https://www.foodstandards.gov.scot/consumer-advice/food-safety/food-safety-in-the-kitchen/food-storage .

## Architecture
HTML/CSS/JavaScript sans dépendances. recipes.js contient les ingrédients et recettes; guides.js les scripts culinaires; scenes.js l’ordre des gestes par recette; art.js les dessins SVG; motion.js le moteur et le lecteur; cook.js le mode cuisine; app.js le catalogue, planning, stock et suivi. Le service worker met en cache les ressources. Aucun outil externe à l'exécution.

Voir CLAUDE.md pour le prochain cycle.

### V0.5 — accompagnements interchangeables
Les recettes d'origine ne changent pas. Les options compatibles sont disponibles sur la fiche et dans chaque case du planning : légumes vapeur (haricots verts, petits pois, carottes), légumes Ninja (carottes), riz/pâtes et potatoes/patates douces pour les plats concernés. La variante est un identifiant stable, utilisé pour ses quantités, son coût, ses apports, ses animations et son stock distinct. Les choix ne sont pas appliqués rétroactivement aux portions déjà cuisinées. Les photos sont des illustrations de la recette d’origine; une variante n'a pas encore de photo dédiée. Les durées et valeurs restent indicatives. Tests : `node tests/sides.cjs` en plus des tests V0.4.
