# Commandes Git pour envoyer le projet sur GitHub

## Étapes pour envoyer votre code

### 1. Vérifier si Git est déjà initialisé
```bash
git status
```

Si vous voyez une erreur "not a git repository", passez à l'étape 2.
Sinon, passez directement à l'étape 3.

### 2. Initialiser Git (si pas déjà fait)
```bash
git init
```

### 3. Ajouter le remote GitHub
```bash
git remote add origin https://github.com/MrSiuuu/ozi-immo.git
```

### 4. Vérifier que le .gitignore est correct
Le fichier `.gitignore` doit exclure :
- `.env` (vos clés API)
- `node_modules/`
- `.next/`
- etc.

### 5. Ajouter tous les fichiers
```bash
git add .
```

### 6. Faire le premier commit
```bash
git commit -m "Initial commit - OZ immo MVP"
```

### 7. Renommer la branche principale en main (si nécessaire)
```bash
git branch -M main
```

### 8. Pousser vers GitHub
```bash
git push -u origin main
```

---

## Si vous avez déjà un repo Git local

Si Git est déjà initialisé, vérifiez le remote actuel :
```bash
git remote -v
```

Si le remote n'est pas le bon, supprimez-le et ajoutez le nouveau :
```bash
git remote remove origin
git remote add origin https://github.com/MrSiuuu/ozi-immo.git
```

Puis poussez :
```bash
git push -u origin main
```

---

## Commandes complètes (copier-coller)

```bash
# Initialiser Git (si nécessaire)
git init

# Ajouter le remote
git remote add origin https://github.com/MrSiuuu/ozi-immo.git

# Ajouter tous les fichiers
git add .

# Commit
git commit -m "Initial commit - OZ immo MVP"

# Renommer branche en main
git branch -M main

# Pousser vers GitHub
git push -u origin main
```

---

## ⚠️ IMPORTANT : Vérifier avant de push

Assurez-vous que votre fichier `.env` n'est PAS commité (il doit être dans `.gitignore`).

Vérifiez avec :
```bash
git status
```

Si `.env` apparaît, ne le commitez PAS ! Il contient vos clés secrètes.

