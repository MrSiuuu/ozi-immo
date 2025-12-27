# OZ immo - Application Web Immobilière

Application web immobilière responsive pour l'agence OZ immo en Côte d'Ivoire.

## 🚀 Technologies

- **Next.js 16** avec App Router
- **TypeScript** (mode strict)
- **TailwindCSS 4**
- **Supabase** (BDD, Auth, Storage)
- **React Hook Form + Zod** (formulaires et validation)

## 📁 Structure du projet

```
/app
  /(auth)         # Routes d'authentification
  /admin          # Routes admin protégées
  /biens          # Pages publiques biens
  /api            # API routes
/components
  /ui             # Composants UI de base
  /admin          # Composants spécifiques admin
  /public         # Composants spécifiques public
/lib              # Utilitaires et helpers
/hooks            # Custom React hooks
/types            # Types TypeScript
/public           # Assets statiques
```

## 🛠️ Installation

1. Installer les dépendances :
```bash
npm install
```

2. Configurer les variables d'environnement :
```bash
cp .env.local.example .env.local
```

Puis remplir les valeurs dans `.env.local` :
- `NEXT_PUBLIC_SUPABASE_URL` : URL de votre projet Supabase
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` : Clé anonyme Supabase
- `SUPABASE_SERVICE_ROLE_KEY` : Clé service role Supabase

3. Lancer le serveur de développement :
```bash
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000) dans votre navigateur.

## 📜 Scripts disponibles

- `npm run dev` - Lance le serveur de développement
- `npm run build` - Build de production
- `npm run start` - Lance le serveur de production
- `npm run lint` - Vérifie le code avec ESLint
- `npm run lint:fix` - Corrige automatiquement les erreurs ESLint
- `npm run format` - Formate le code avec Prettier
- `npm run format:check` - Vérifie le formatage Prettier

## 📋 Fonctionnalités

### Espace Public
- Catalogue des biens avec filtres avancés
- Fiche bien détaillée avec galerie photos
- Carte interactive (Leaflet + OpenStreetMap)
- Système de demandes (visite/réservation/candidature)
- Intégration WhatsApp et email

### Espace Admin
- Dashboard avec statistiques
- Gestion complète des biens (CRUD)
- Upload de médias (10 photos + vidéo)
- Gestion des demandes clients
- Notifications par email

## 🔒 Sécurité

- Row Level Security (RLS) sur Supabase
- Authentification sécurisée
- Validation côté serveur
- Protection des routes admin

## 📱 Responsive

Application optimisée mobile-first pour :
- Mobile (< 640px)
- Tablet (640px - 1024px)
- Desktop (> 1024px)

## 🌍 Performance

Optimisé pour connexions 4G (Côte d'Ivoire) :
- Images optimisées (WebP/AVIF)
- Lazy loading
- Code splitting
- Temps de chargement < 5s

## 📚 Documentation

Voir le [plan de développement](./plan-de-developpement.md) pour les détails complets du projet.

## 📄 Licence

Propriétaire - OZ immo
