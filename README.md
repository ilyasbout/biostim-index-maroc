# Biostim Index Maroc

Répertoire indépendant de nutrition végétale au Maroc par Ilyas Boutamart.
Les sources et limites de couverture figurent dans le catalogue. La présence d’une référence ne garantit pas sa disponibilité ni son homologation.

## Mise en ligne

Publier le contenu du dossier à la racine de la branche main du dépôt biostim-index-maroc. Dans Settings → Pages, choisir Deploy from a branch, main et / (root), puis Save. Aucun serveur applicatif ni clé API nécessaire.

## Maintenance

- index.html et style.css contiennent l’interface.
- list.js contient les fiches avec leurs identifiants et leurs sources. Conserver les identifiants lors des corrections.
- guide.js construit les index. app.js gère la recherche, les favoris et les comparaisons.
- brands.js contient les domaines des marques. archive.jpeg est le logo.
- Les favoris restent dans le navigateur et sont propres au domaine.
- Test local avec python3 -m http.server 8000 depuis ce dossier.
