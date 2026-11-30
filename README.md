# Portfolio

Site statique (HTML / CSS / JS), aucune dépendance ni étape de build.

## Personnaliser
- **index.html** : remplace `Prénom Nom`, `PN`, les textes, les projets, ton email et tes liens.
- **style.css** : les couleurs sont dans `:root` en haut du fichier (`--accent-1`, `--accent-2`, `--accent-3`).
- **Images de projets** : crée un dossier `images/` et remplace les dégradés `.v1`…`.v4` par
  `background: url("images/projet1.jpg") center/cover;`

## Tester en local
Ouvre simplement `index.html` dans ton navigateur.

## Déployer sur Vercel
**Option 1 — via GitHub (recommandé)**
1. Crée un dépôt GitHub et pousses-y ces fichiers.
2. Sur https://vercel.com → *Add New… → Project* → importe le dépôt.
3. Framework Preset : **Other**. Laisse le reste par défaut → **Deploy**.
   Chaque `git push` redéploiera automatiquement le site.

**Option 2 — en ligne de commande**
```bash
npm i -g vercel
cd portfolio
vercel        # aperçu
vercel --prod # mise en production
```
