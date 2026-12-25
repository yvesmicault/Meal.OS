# MEAL.OS — V0.2
Application locale de meal prep, conçue pour iPhone/iPad et Ninja Dual Zone 9,5 L. Aucun abonnement, compte, serveur ou API payante requis pour l'application.

## Lancer
- Depuis ce dossier : `python3 -m http.server 8000`, puis ouvrir http://localhost:8000.
- Depuis GitHub Pages : Settings → Pages → Deploy from a branch → main / (root). Vérifier que le forfait GitHub permet Pages avec la visibilité choisie. Ne pas rendre le dépôt public automatiquement.
- Le site peut être public même si le dépôt est privé : **ne jamais versionner un export personnel**.
- PWA : HTTPS ou localhost; ajout à l'écran d'accueil sur iOS. Fonctionnement hors-ligne une fois toutes les ressources mises en cache.

## Fonctions V0.2
- 10 recettes avec photos illustratives, nutrition et prix estimés par ingrédient, grammages 1–4 portions, notes personnelles.
- Mode cuisine grand écran : ingrédients cochables, façonnage animé, sauce, réglages des deux tiroirs, chronologie SYNC, minuteurs ajustables, dressage et stockage. Indications visuelles et textes propres à chaque recette. Minuteurs informatifs uniquement; aucun contrôle matériel.
- Planning sur une semaine, sept recettes max deux fois chacune, choix des lots 1–4, portions supplémentaires de réserve, calcul du coût de production et liste de courses. Le stock réfrigéré n’est compté que pour une consommation le jour de préparation; les réservations entre semaines ne sont pas automatisées.
- Inventaire de portions, pesées, sport, dépenses réelles, export/import JSON local.

## Vie privée
Le stockage local conserve les données de l'appareil (localStorage, clé meal-os-v1 compatible avec V0.1). Exporter régulièrement. Pas de synchronisation automatique. Aucune donnée personnelle, export, identifiant ni token ne doit entrer dans le dépôt. Les objectifs génériques sont modifiables dans l'interface.

## Tests
`node tests/smoke.cjs` réalise un test de logique avec DOM simulé : catalogue, 60 transitions de cuisine, portions, avis, SYNC, stock, planning 7×2, budgets estimés et pesée. Ce n'est pas un test visuel ou matériel. Vérifier également sur Safari iPhone/iPad.

## Limitations
Prix au prorata estimatifs hors conditionnement réel; certains plats apportent plus de protéines que la cible initiale. Durées et températures pas validées en cuisine réelle; adapter la charge, contrôler à cœur et respecter le manuel Ninja. Conserver et refroidir les plats conformément aux recommandations sanitaires. Sources : https://www.anses.fr/fr/content/eviter-les-toxi-infections-alimentaires-en-confinement-les-bonnes-pratiques ; https://www.food.gov.uk/safety-hygiene/home-food-fact-checker ; https://www.foodstandards.gov.scot/consumer-advice/food-safety/food-safety-in-the-kitchen/food-storage .

## Architecture
HTML/CSS/JavaScript sans dépendances. recipes.js contient les ingrédients et recettes; guides.js les scripts culinaires; cook.js le mode cuisine; app.js le catalogue, planning, stock et suivi. Le service worker met en cache les ressources. Aucun outil externe à l'exécution.

Voir CLAUDE.md pour le prochain cycle.
