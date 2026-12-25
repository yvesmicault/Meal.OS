# Mission — MEAL.OS
Tu reprends un prototype opérationnel. Ne reconstruis pas toute l'application; développe par petits commits testés et PR. Ne modifie jamais Portfolio ni ARCHI.OS. Garde la V0.2 utilisable.

## Produit
Un assistant de cuisine tactile, plaisir avant productivité : plats onctueux, croustillants, saveurs variées; pas de sardines. Repas principaux autour de 1 000 kcal (estimations), deux repas par jour et petit-déjeuner configurable. Maximum deux consommations du même repas par semaine; production jusqu'à quatre portions. Budget alimentaire configurable (base générique 80 €/sem). Le suivi sert à observer des tendances, jamais à garantir un objectif de poids.

## Priorités suivantes
1. Ouvrir la version réelle sur iPhone/iPad Safari; corriger lisibilité, gestes, navigation et mode plein écran.
2. Enrichir les animations en conservant une distinction exacte entre préparation, sauce, réglages, cuisson, dressage. Les illustrations doivent expliquer la manipulation, pas jouer un spectacle décoratif. Préférer des vues type cuisine éditoriale + dessins techniques lisibles.
3. Améliorer le catalogue progressivement (20 recettes, plus de légumineuses/poisson et légumes, sauces variées). Tester les recettes grandeur réelle et vérifier la nutrition/les coûts avec les données des emballages et tickets.
4. Mettre en place un vrai planning de batch sur plusieurs semaines, réservation FIFO des lots, suivi de la consommation réelle, quantités par conditionnement et ingrédients de placard. Préserver la limite de deux répétitions.
5. Sauvegarde durable (migration IndexedDB envisagée, export/import et validation; synchronisation seulement avec consentement et sans publication de données personnelles).
6. Tests de non-régression et mode hors-ligne PWA.

## Questions non résolues
- Taille réelle des portions de shaker, place au congélateur, micro-ondes au travail.
- Charge maximale par tiroir et temps de cuisson réalistes pour 4 portions.
- Choix et budget des ingrédients au magasin.
- Pages compatible avec dépôt privé ? Laisser le propriétaire décider. Ne jamais rendre le dépôt public de ta propre initiative.

## Qualité
Conserve un historique Git. Des notes de dégustation doivent pouvoir être modifiées. Toute donnée simulée/prix/temps non confirmé doit être identifiable. Aucune donnée privée dans les sources, ni dans les captures ou exports versionnés.

## Passation V0.3 — mission pour Claude Code
État : 20 recettes publiques, import local d'un pack Notion (33 fiches; ne jamais mettre le pack privé dans Git), filtres outils/familles/apports, générateur hebdomadaire, courses agrégées avec shaker et cases persistantes. Tests : `node tests/smoke.cjs`. 
Mission prioritaire : **motion design culinaire pédagogique**. Prendre `motion.js`, `cook.js`, `guides.js` et les recettes comme source de vérité. Revoir visuellement les gestes : coupe (séparer les pièces), panure (3 bains), marinade (ingrédients visibles), cordon bleu (garniture puis pliage), falafels (mixage, façonnage), lasagnes (couches alternées), sauce chaude (réduction) et sauce froide (mélange hors feu). Produire des scènes spécifiques à chaque recette, cohérentes avec les étapes et le matériel. L'utilisateur doit pouvoir avancer, revenir, mettre en pause et voir les quantités. Pas de vidéo générique, pas d'API payante, aucune animation décorative superflue. Préférer SVG/CSS léger et test responsive iPhone/iPad. Vérifier mode mouvement réduit, contraste, commandes des minuteurs, état local et affichage hors ligne. Livrer via une branche et une PR, avec captures des scènes avant/après et tests. Ne jamais modifier main sans validation.
Deuxième mission : créer un éditeur de quantités structurées pour les recettes Notion, afin qu'elles deviennent planifiables après validation des ingrédients, portions, apports et coûts; aucune estimation inventée pour les fiches non calibrées. Ne pas synchroniser avec Notion via token exposé dans un site statique.
