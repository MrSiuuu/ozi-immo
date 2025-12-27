# 🚀 Commandes Git pour envoyer sur GitHub

## ✅ Vérifications avant de commiter

### 1. Vérifier que .env n'est pas commité
```bash
git status
```

Si vous voyez `.env` dans les fichiers à commiter, **NE LE COMMITEZ PAS** ! Il contient vos clés secrètes.

### 2. Vérifier les fichiers ignorés
```bash
git status --ignored
```

Vous devriez voir :
- `node_modules/`
- `.next/`
- `.env`
- etc.

---

## 📤 Commandes pour envoyer sur GitHub

### Option 1 : Si Git n'est pas encore initialisé

```bash
# 1. Initialiser Git
git init

# 2. Ajouter le remote GitHub
git remote add origin https://github.com/MrSiuuu/ozi-immo.git

# 3. Vérifier les fichiers à commiter
git status

# 4. Ajouter tous les fichiers (sauf ceux dans .gitignore)
git add .

# 5. Faire le premier commit
git commit -m "Initial commit - OZ immo MVP complet

- Espace public : Catalogue, filtres, fiche bien détaillée
- Espace client : Authentification, demandes
- Espace admin : CRUD biens, gestion médias, gestion demandes
- Base de données : Schéma complet avec RLS
- Infrastructure : Next.js 16, TypeScript, TailwindCSS, Supabase"

# 6. Renommer la branche en main
git branch -M main

# 7. Pousser vers GitHub
git push -u origin main
```

### Option 2 : Si Git est déjà initialisé

```bash
# 1. Vérifier le remote actuel
git remote -v

# 2. Si le remote n'est pas le bon, le remplacer
git remote remove origin
git remote add origin https://github.com/MrSiuuu/ozi-immo.git

# 3. Vérifier les fichiers modifiés
git status

# 4. Ajouter les fichiers
git add .

# 5. Commit
git commit -m "Initial commit - OZ immo MVP complet"

# 6. Pousser
git push -u origin main
```

---

## 📋 Fichiers qui SERONT commités

✅ **Code source**
- `/app/` - Toutes les pages Next.js
- `/components/` - Tous les composants React
- `/lib/` - Utilitaires et helpers
- `/hooks/` - Custom hooks
- `/types/` - Types TypeScript
- `/public/` - Assets statiques

✅ **Configuration**
- `package.json` - Dépendances
- `tsconfig.json` - Configuration TypeScript
- `next.config.ts` - Configuration Next.js
- `tailwind.config.*` - Configuration TailwindCSS
- `postcss.config.mjs` - Configuration PostCSS
- `eslint.config.mjs` - Configuration ESLint
- `.prettierrc.json` - Configuration Prettier
- `.prettierignore` - Ignore Prettier

✅ **Documentation**
- `README.md`
- `plan-de-developpement.md`
- `cahier des charges.md`
- `RECAPITULATIF-PROJET.md`
- `GIT-SETUP.md`

✅ **Base de données**
- `/database/*.sql` - Scripts SQL (schema, bucket, etc.)

✅ **Templates**
- `.env.local.example` - Template pour variables d'environnement

---

## ❌ Fichiers qui NE SERONT PAS commités

❌ **Sensibles**
- `.env` - Clés API (NE JAMAIS COMMITER)
- `*.pem`, `*.key` - Certificats

❌ **Dépendances**
- `node_modules/` - Packages npm

❌ **Build**
- `.next/` - Build Next.js
- `/out/` - Export Next.js
- `*.tsbuildinfo` - Cache TypeScript

❌ **IDE & Système**
- `.vscode/` (sauf settings.json si nécessaire)
- `.idea/`
- `.DS_Store`
- `Thumbs.db`

❌ **Logs & Cache**
- `*.log`
- `.cache/`
- `.temp/`

---

## 🔒 Sécurité

### ⚠️ IMPORTANT : Vérifier avant chaque commit

```bash
# Vérifier que .env n'est pas dans le commit
git status | grep .env

# Si vous voyez .env, annulez l'ajout
git reset HEAD .env
```

### Si vous avez déjà commité .env par erreur

```bash
# 1. Supprimer .env de Git (mais garder le fichier local)
git rm --cached .env

# 2. Commit la suppression
git commit -m "Remove .env from repository"

# 3. Pousser
git push

# 4. IMPORTANT : Changez vos clés API dans Supabase !
```

---

## 📝 Commandes utiles

### Voir ce qui sera commité
```bash
git status
git diff --cached
```

### Voir les fichiers ignorés
```bash
git status --ignored
```

### Vérifier le remote
```bash
git remote -v
```

### Changer le message du dernier commit (si pas encore pushé)
```bash
git commit --amend -m "Nouveau message"
```

---

## 🎯 Checklist avant de push

- [ ] `.env` n'est PAS dans `git status`
- [ ] `node_modules/` est ignoré
- [ ] `.next/` est ignoré
- [ ] Le remote GitHub est correct
- [ ] Le message de commit est clair
- [ ] Tous les fichiers importants sont ajoutés

---

**Bon push ! 🚀**

