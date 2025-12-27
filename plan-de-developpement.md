# Plan de développement — OZ immo

## Vue d'ensemble

Ce document détaille le plan de développement complet de l'application web immobilière OZ immo, organisé en 6 phases progressives.

**Durée totale estimée :** 17-22 jours  
**Approche :** Développement par phases  
**Objectif :** MVP complet avec toutes les fonctionnalités du cahier des charges

---

## Phase 1 : Fondations & Infrastructure

**Durée estimée :** 2-3 jours  
**Objectif :** Mettre en place l'environnement de développement et les bases techniques

### 1.1 Setup du projet Next.js

**Tâches :**
- Initialiser le projet Next.js avec TypeScript
- Configuration du `tsconfig.json` (strict mode)
- Structure de dossiers :
  ```
  /app              # App Router Next.js
    /(auth)         # Routes d'authentification
    /admin          # Routes admin protégées
    /biens          # Pages publiques biens
    /api            # API routes si nécessaire
  /components       # Composants React réutilisables
    /ui             # Composants UI de base
    /admin          # Composants spécifiques admin
    /public         # Composants spécifiques public
  /lib              # Utilitaires et helpers
  /hooks            # Custom React hooks
  /types            # Types TypeScript
  /public           # Assets statiques
  ```
- Configuration ESLint + Prettier
- Fichier `.env.local.example` avec les variables nécessaires

**Livrables :**
- Projet Next.js fonctionnel
- Structure de dossiers organisée
- Configuration TypeScript stricte

### 1.2 Configuration TailwindCSS

**Tâches :**
- Installation et configuration TailwindCSS
- Configuration du `tailwind.config.js` avec thème personnalisé
- Création d'un système de design basique (couleurs, typographie, espacements)
- Configuration des breakpoints responsive (mobile-first)
- Création de composants UI de base (Button, Card, Input, etc.)

**Livrables :**
- TailwindCSS configuré et fonctionnel
- Composants UI de base réutilisables
- Design system initial

### 1.3 Configuration Supabase

**Tâches :**
- Installation du client Supabase (`@supabase/supabase-js`)
- Configuration des variables d'environnement :
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY` (pour les opérations admin côté serveur)
- Création d'un helper `lib/supabase.ts` pour les clients (client-side et server-side)
- Configuration des types TypeScript générés depuis Supabase

**Livrables :**
- Client Supabase configuré
- Helpers pour accès BDD
- Types TypeScript synchronisés avec la BDD

### 1.4 Schéma de base de données

**Tâches :**
- Création des tables dans Supabase :

#### Table `users` (étendue depuis auth.users)
- `id` (UUID, référence auth.users)
- `email` (text)
- `role` (enum: 'admin' | 'client')
- `nom` (text, nullable)
- `telephone` (text, nullable)
- `created_at` (timestamp)
- `updated_at` (timestamp)

#### Table `biens`
- `id` (UUID, primary key)
- `titre` (text)
- `slug` (text, unique) — pour URLs propres
- `description` (text)
- `type` (enum: 'vente' | 'location' | 'sejour')
- `prix` (numeric)
- `ville` (text)
- `quartier` (text)
- `adresse` (text, nullable)
- `superficie` (numeric, nullable) — en m²
- `pieces` (integer) — nombre total de pièces
- `chambres` (integer)
- `salles_de_bain` (integer, nullable)
- `statut` (enum: 'disponible' | 'loue' | 'vendu')
- `premium` (boolean, default false)
- `en_ligne` (boolean, default false)
- `latitude` (numeric, nullable) — pour la carte
- `longitude` (numeric, nullable) — pour la carte
- `created_at` (timestamp)
- `updated_at` (timestamp)
- `created_by` (UUID, référence users.id)

#### Table `medias`
- `id` (UUID, primary key)
- `bien_id` (UUID, référence biens.id, on delete cascade)
- `type` (enum: 'photo' | 'video')
- `url` (text) — URL Supabase Storage
- `ordre` (integer) — pour ordonner les médias
- `created_at` (timestamp)

#### Table `demandes`
- `id` (UUID, primary key)
- `bien_id` (UUID, référence biens.id)
- `client_id` (UUID, référence users.id, nullable) — peut être anonyme
- `type` (enum: 'visite' | 'reservation' | 'candidature')
- `nom` (text)
- `email` (text)
- `telephone` (text)
- `message` (text, nullable)
- `date_souhaitee` (date, nullable)
- `statut` (enum: 'en_attente' | 'traitee' | 'annulee', default 'en_attente')
- `created_at` (timestamp)
- `updated_at` (timestamp)

- Création des index pour performance :
  - `biens.slug` (unique)
  - `biens.type`
  - `biens.ville`
  - `biens.en_ligne`
  - `biens.premium`
  - `demandes.bien_id`
  - `demandes.client_id`
  - `demandes.created_at`

- Configuration Row Level Security (RLS) :
  - `biens` : lecture publique si `en_ligne = true`, écriture admin uniquement
  - `demandes` : lecture admin uniquement, écriture authentifiée ou publique (pour formulaires)
  - `medias` : lecture publique, écriture admin uniquement
  - `users` : lecture/écriture selon rôle

**Livrables :**
- Schéma BDD complet et documenté
- Politiques RLS configurées
- Index pour optimisation

### 1.5 Configuration Supabase Storage

**Tâches :**
- Création du bucket `biens-media` dans Supabase Storage
- Configuration des politiques de stockage :
  - Lecture publique pour les médias
  - Écriture admin uniquement
- Configuration de la compression automatique si possible

**Livrables :**
- Bucket configuré
- Politiques de sécurité en place

### 1.6 Authentification de base

**Tâches :**
- Configuration Supabase Auth
- Création des pages :
  - `/login` (admin + client)
  - `/signup` (client uniquement)
- Création du middleware pour protection des routes admin
- Création d'un hook `useAuth()` pour gérer l'état d'authentification
- Gestion des sessions (cookies sécurisés)

**Livrables :**
- Système d'authentification fonctionnel
- Protection des routes admin
- Pages login/signup basiques

---

## Phase 2 : Espace Public — Catalogue & Recherche

**Durée estimée :** 3-4 jours  
**Objectif :** Permettre aux visiteurs de consulter et rechercher les biens

### 2.1 Page catalogue principale

**Tâches :**
- Création de la route `/` (page d'accueil avec catalogue)
- Composant `BiensList` pour afficher les biens
- Composant `BienCard` pour chaque bien :
  - Image principale (lazy loading)
  - Badge "Premium" si applicable
  - Titre
  - Type (Vente/Location/Séjour)
  - Prix formaté
  - Localisation (ville/quartier)
  - Caractéristiques essentielles (chambres, superficie)
  - Lien vers fiche détaillée
- Pagination ou infinite scroll léger
- État de chargement (skeleton loaders)
- Gestion des erreurs

**Livrables :**
- Page catalogue fonctionnelle
- Composants réutilisables
- Affichage optimisé des biens

### 2.2 Système de filtres

**Tâches :**
- Composant `Filtres` avec :
  - Sélecteur type (Vente/Location/Séjour)
  - Sélecteur ville/quartier (dynamique depuis BDD)
  - Input prix min/max (avec validation)
  - Sélecteur nombre de chambres
  - Input superficie min (optionnel)
  - Toggle "Premium d'abord"
- Composant `Tri` :
  - Plus récent
  - Prix croissant
  - Prix décroissant
  - Premium d'abord (toggle)
- Synchronisation des filtres avec l'URL (query params) pour partage
- Réinitialisation des filtres
- Compteur de résultats

**Livrables :**
- Système de filtres complet
- Tri fonctionnel
- URL partageable avec filtres

### 2.3 Page fiche bien détaillée

**Tâches :**
- Route dynamique `/biens/[slug]`
- Récupération du bien par slug
- Composant `GaleriePhotos` :
  - Galerie principale avec image principale
  - Miniatures cliquables
  - Navigation clavier (flèches)
  - Lazy loading des images
  - Support vidéo si présente
- Affichage des informations :
  - Titre
  - Prix (formaté)
  - Type et statut
  - Localisation complète
  - Caractéristiques détaillées (tableau)
  - Description (formatée)
- Composant `Carte` avec Leaflet + OpenStreetMap :
  - Marqueur sur la carte
  - Coordonnées latitude/longitude
- Boutons CTA :
  - "Demander une visite" (redirige vers formulaire si connecté)
  - "Postuler / Réserver" (selon type de bien)
  - "Contacter par WhatsApp" (lien wa.me avec message prérempli)
  - "Contacter par email" (lien mailto)
  - Partage social (WhatsApp, Facebook)
- Gestion 404 si bien inexistant ou hors ligne

**Livrables :**
- Page fiche bien complète
- Galerie photos optimisée
- Carte interactive
- Boutons d'action fonctionnels

### 2.4 Optimisations SEO

**Tâches :**
- Meta tags dynamiques pour chaque fiche bien :
  - Title (titre + prix + localisation)
  - Description
  - OpenGraph (image, titre, description)
  - Twitter Cards
- Sitemap dynamique (`/sitemap.xml`)
- URLs propres et descriptives (`/biens/[slug]`)
- Schema.org markup (JSON-LD) pour les biens immobiliers
- Meta tags pour la page catalogue

**Livrables :**
- SEO optimisé
- Partage social fonctionnel
- Sitemap généré automatiquement

### 2.5 Optimisation des images

**Tâches :**
- Configuration Next.js Image Optimization
- Conversion automatique en WebP/AVIF
- Lazy loading sur toutes les images
- Placeholders blur pour meilleure UX
- Tailles responsives (srcset)

**Livrables :**
- Images optimisées et performantes
- Chargement rapide

---

## Phase 3 : Authentification Client & Demandes

**Durée estimée :** 3-4 jours  
**Objectif :** Permettre aux clients de créer un compte et faire des demandes

### 3.1 Authentification client complète

**Tâches :**
- Page `/signup` :
  - Formulaire (email, mot de passe, confirmation)
  - Validation avec React Hook Form + Zod
  - Messages d'erreur clairs
  - Redirection après inscription
- Page `/login` :
  - Formulaire (email, mot de passe)
  - Gestion "Se souvenir de moi"
  - Lien "Mot de passe oublié" (optionnel MVP)
- Hook `useAuth()` amélioré :
  - État utilisateur (chargé, connecté, admin/client)
  - Fonctions login/logout/signup
  - Refresh automatique de session
- Middleware de protection :
  - Routes publiques
  - Routes client (demandes)
  - Routes admin
- Vérification email (optionnelle selon timing) :
  - Page de confirmation
  - Email de vérification via Supabase

**Livrables :**
- Système d'authentification client complet
- Gestion de session robuste
- UX fluide

### 3.2 Système de demandes

**Tâches :**
- Création des formulaires de demande :

#### Formulaire "Demander une visite"
- Route `/biens/[slug]/visite`
- Champs :
  - Nom (pré-rempli si connecté)
  - Email (pré-rempli si connecté)
  - Téléphone (pré-rempli si connecté)
  - Message (textarea)
  - Date souhaitée (date picker, optionnel)
- Validation React Hook Form + Zod
- Soumission et enregistrement en BDD
- Message de succès

#### Formulaire "Réserver"
- Route `/biens/[slug]/reservation`
- Mêmes champs que visite + champs spécifiques si nécessaire
- Validation des dates
- Enregistrement avec type 'reservation'

#### Formulaire "Postuler / Candidature"
- Route `/biens/[slug]/candidature`
- Champs :
  - Nom, Email, Téléphone
  - Message de motivation
  - Documents joints (optionnel, MVP minimal)
- Enregistrement avec type 'candidature'

- Gestion des utilisateurs non connectés :
  - Possibilité de faire une demande sans compte
  - Suggestion de créer un compte pour suivre

**Livrables :**
- Formulaires de demande complets
- Validation robuste
- Enregistrement en BDD

### 3.3 Intégration WhatsApp

**Tâches :**
- Fonction utilitaire pour générer les liens `wa.me` :
  ```typescript
  generateWhatsAppLink(telephone: string, message: string): string
  ```
- Message prérempli incluant :
  - Nom du bien
  - Prix
  - Type
  - Lien de la fiche
  - Type de demande (visite/réservation)
- Boutons WhatsApp :
  - Sur la fiche bien (CTA principal)
  - Dans les formulaires de demande (optionnel)
  - Dans l'espace admin (pour contacter les clients)
- Encodage URL correct du message

**Livrables :**
- Intégration WhatsApp complète
- Liens fonctionnels sur toutes les plateformes

### 3.4 Intégration email

**Tâches :**
- Liens mailto pour contact direct :
  - Format : `mailto:admin@ozimmo.ci?subject=...&body=...`
  - Sujet et corps préremplis avec infos du bien
- Notifications admin par email :
  - Création Supabase Edge Function pour envoi d'emails
  - Configuration provider email (Resend recommandé)
  - Trigger sur création de demande :
    - Email à l'admin avec détails de la demande
    - Lien vers l'espace admin
    - Bouton WhatsApp pour contacter le client
- Email de confirmation client (optionnel MVP) :
  - Confirmation de réception de la demande
  - Informations de suivi

**Livrables :**
- Système d'email fonctionnel
- Notifications automatiques
- Contact direct opérationnel

---

## Phase 4 : Espace Admin — Gestion des Biens

**Durée estimée :** 4-5 jours  
**Objectif :** Permettre à l'admin de gérer complètement les annonces

### 4.1 Dashboard admin

**Tâches :**
- Route `/admin` (protégée, admin uniquement)
- Layout admin avec sidebar/navigation
- Composant `DashboardStats` :
  - Card "Total biens" (nombre)
  - Card "Biens en ligne" (nombre + pourcentage)
  - Card "Biens premium" (nombre)
  - Card "Demandes 7 jours" (nombre)
  - Card "Demandes 30 jours" (nombre)
  - Graphiques (optionnel) :
    - Évolution des biens dans le temps
    - Répartition par type
    - Répartition par ville
    - Demandes par type
- Requêtes optimisées pour les stats
- Rafraîchissement automatique (optionnel)

**Livrables :**
- Dashboard complet avec statistiques
- Vue d'ensemble claire

### 4.2 Liste des biens (admin)

**Tâches :**
- Route `/admin/biens`
- Tableau des biens avec :
  - Colonnes : Image, Titre, Type, Prix, Statut, Premium, En ligne, Actions
  - Filtres rapides (type, statut, en ligne)
  - Recherche par titre/ville
  - Pagination
- Actions rapides :
  - Toggle "En ligne" (switch)
  - Toggle "Premium" (switch)
  - Changer statut (dropdown)
  - Bouton "Modifier"
  - Bouton "Supprimer" (avec confirmation)
- Tri par colonnes
- Export (optionnel MVP)

**Livrables :**
- Interface de gestion des biens
- Actions rapides fonctionnelles

### 4.3 Création d'un bien

**Tâches :**
- Route `/admin/biens/nouveau`
- Formulaire complet avec sections :
  - **Informations générales** :
    - Titre (required)
    - Slug (auto-généré depuis titre, éditable)
    - Type (select: vente/location/séjour)
    - Description (textarea riche ou markdown)
  - **Prix & Localisation** :
    - Prix (number, required)
    - Ville (select ou input avec autocomplete)
    - Quartier (input)
    - Adresse complète (textarea)
    - Coordonnées GPS (latitude/longitude) — avec carte pour sélection
  - **Caractéristiques** :
    - Superficie (m²)
    - Nombre de pièces
    - Nombre de chambres
    - Nombre de salles de bain
  - **Statut & Options** :
    - Statut (disponible/loué/vendu)
    - Premium (checkbox)
    - En ligne (checkbox)
- Validation complète avec React Hook Form + Zod
- Prévisualisation avant sauvegarde (optionnel)
- Sauvegarde en BDD
- Redirection vers liste ou édition

**Livrables :**
- Formulaire de création complet
- Validation robuste
- Enregistrement fonctionnel

### 4.4 Modification d'un bien

**Tâches :**
- Route `/admin/biens/[id]/modifier`
- Formulaire pré-rempli avec données existantes
- Même structure que création
- Gestion des médias existants
- Sauvegarde des modifications
- Historique des modifications (optionnel MVP)

**Livrables :**
- Édition de biens fonctionnelle
- Mise à jour en temps réel

### 4.5 Gestion des médias

**Tâches :**
- Composant `MediaUpload` :
  - Upload multiple (jusqu'à 10 photos)
  - Upload vidéo (1 max, optionnel)
  - Drag & drop
  - Prévisualisation avant upload
  - Barre de progression
  - Compression côté client (si possible)
- Stockage Supabase Storage :
  - Upload dans le bucket `biens-media`
  - Organisation par bien (`biens/{bien_id}/`)
  - Noms de fichiers uniques
- Gestion des médias existants :
  - Galerie avec miniatures
  - Réordonner (drag & drop)
  - Définir image principale
  - Supprimer (avec confirmation)
  - Limite de 10 photos respectée
- Optimisation automatique :
  - Compression lors de l'upload
  - Génération de thumbnails
  - Formats modernes (WebP)

**Livrables :**
- Système d'upload complet
- Gestion des médias intuitive
- Stockage optimisé

### 4.6 Suppression d'un bien

**Tâches :**
- Modal de confirmation avant suppression
- Suppression en cascade :
  - Suppression du bien
  - Suppression des médias associés (BDD + Storage)
  - Suppression des demandes associées (ou archivage)
- Message de succès
- Redirection vers liste

**Livrables :**
- Suppression sécurisée
- Nettoyage complet

---

## Phase 5 : Espace Admin — Gestion des Demandes

**Durée estimée :** 2 jours  
**Objectif :** Permettre à l'admin de voir et gérer les demandes clients

### 5.1 Liste des demandes

**Tâches :**
- Route `/admin/demandes`
- Tableau des demandes avec :
  - Colonnes : Date, Type, Bien, Client, Contact, Statut, Actions
  - Filtres :
    - Par type (visite/réservation/candidature)
    - Par statut (en attente/traitée/annulée)
    - Par date (7j, 30j, personnalisé)
    - Par bien (select)
  - Recherche par nom/email/téléphone
  - Tri par date (plus récent d'abord)
  - Pagination
- Badges colorés pour types et statuts
- Indicateur visuel pour nouvelles demandes

**Livrables :**
- Interface de gestion des demandes
- Filtres et recherche fonctionnels

### 5.2 Détails d'une demande

**Tâches :**
- Route `/admin/demandes/[id]` ou modal
- Affichage complet :
  - Informations demande (type, date, statut)
  - Informations bien (lien vers fiche)
  - Informations client (nom, email, téléphone)
  - Message du client
  - Date souhaitée (si applicable)
- Actions :
  - Changer statut (dropdown)
  - Bouton "Contacter par WhatsApp" (wa.me avec numéro client)
  - Bouton "Contacter par email" (mailto)
  - Bouton "Voir le bien" (lien vers fiche)
  - Bouton "Marquer comme traitée"
- Historique des modifications (optionnel)

**Livrables :**
- Vue détaillée complète
- Actions de contact intégrées

### 5.3 Notifications admin

**Tâches :**
- Badge de notification dans le header admin (nombre nouvelles demandes)
- Toast/notification lors de nouvelle demande (si admin connecté)
- Email de notification (déjà fait Phase 3)
- Marquer comme lues

**Livrables :**
- Système de notifications fonctionnel
- Admin informé en temps réel

---

## Phase 6 : Optimisations & Finitions

**Durée estimée :** 3-4 jours  
**Objectif :** Finaliser, optimiser et déployer l'application

### 6.1 Optimisations performance

**Tâches :**
- Audit de performance :
  - Lighthouse score
  - Temps de chargement
  - Taille des bundles
- Optimisations :
  - Code splitting (routes, composants lourds)
  - Lazy loading des composants
  - Optimisation des requêtes BDD (index, jointures)
  - Mise en cache (Next.js ISR pour catalogue)
  - Compression des assets
- Vérification temps de chargement < 5s en 4G (simulation)
- Optimisation images (déjà fait Phase 2, vérifier)

**Livrables :**
- Application performante
- Scores Lighthouse optimaux
- Chargement rapide même en 4G

### 6.2 SEO avancé

**Tâches :**
- Vérification meta tags sur toutes les pages
- OpenGraph images pour chaque bien
- Schema.org markup complet
- Sitemap dynamique vérifié
- Robots.txt configuré
- URLs canoniques
- Redirections 301 si nécessaire
- Test partage social (WhatsApp, Facebook)

**Livrables :**
- SEO optimisé
- Partage social fonctionnel
- Indexation Google prête

### 6.3 UX/UI finalisation

**Tâches :**
- Design responsive complet :
  - Mobile (< 640px)
  - Tablet (640px - 1024px)
  - Desktop (> 1024px)
- Tests sur différents appareils et navigateurs
- Amélioration des formulaires :
  - Messages d'erreur clairs
  - Validation en temps réel
  - États de chargement
  - Messages de succès
- Amélioration navigation :
  - Breadcrumbs
  - Menu mobile hamburger
  - Footer avec liens utiles
- Accessibilité de base :
  - Contraste des couleurs
  - Navigation clavier
  - Labels ARIA
- Animations légères (transitions, hover)

**Livrables :**
- Design moderne et responsive
- UX fluide et intuitive
- Accessibilité améliorée

### 6.4 Sécurité

**Tâches :**
- Vérification RLS (Row Level Security) :
  - Tests d'accès non autorisés
  - Vérification politiques Supabase
- Validation côté serveur :
  - API routes protégées
  - Validation des données
  - Sanitization des inputs
- Protection CSRF
- Headers de sécurité (CSP, HSTS)
- Vérification HTTPS
- Gestion des erreurs (pas d'exposition de données sensibles)

**Livrables :**
- Application sécurisée
- Tests de sécurité passés

### 6.5 Gestion des erreurs

**Tâches :**
- Pages d'erreur personnalisées :
  - 404 (bien non trouvé)
  - 500 (erreur serveur)
  - 403 (accès interdit)
- Gestion des erreurs dans les composants :
  - Try/catch appropriés
  - Messages d'erreur utilisateur-friendly
  - Logging des erreurs (optionnel)
- États de chargement partout
- Fallbacks pour données manquantes

**Livrables :**
- Gestion d'erreurs robuste
- UX même en cas d'erreur

### 6.6 Tests fonctionnels

**Tâches :**
- Tests manuels des parcours utilisateur :
  - Parcours client : consultation → demande
  - Parcours admin : connexion → création bien → gestion demandes
- Tests des fonctionnalités critiques :
  - Authentification
  - CRUD biens
  - Filtres et recherche
  - Formulaires de demande
  - Upload médias
  - Intégrations WhatsApp/Email
- Tests de régression
- Correction des bugs trouvés

**Livrables :**
- Application testée
- Bugs critiques corrigés

### 6.7 Déploiement

**Tâches :**
- Configuration Coolify :
  - Création du projet
  - Configuration du repository Git
  - Variables d'environnement
  - Configuration du domaine
- Build de production :
  - Vérification du build local
  - Optimisation production
  - Vérification des assets
- Déploiement :
  - Premier déploiement
  - Vérification en production
  - Configuration HTTPS/SSL
- Tests en production :
  - Vérification de toutes les fonctionnalités
  - Performance en conditions réelles
  - Corrections si nécessaire
- Documentation déploiement :
  - Guide de déploiement
  - Variables d'environnement nécessaires
  - Procédure de rollback

**Livrables :**
- Application déployée et accessible
- Documentation de déploiement

### 6.8 Documentation

**Tâches :**
- README.md complet :
  - Description du projet
  - Installation locale
  - Configuration
  - Scripts disponibles
  - Structure du projet
- Documentation technique :
  - Architecture
  - Schéma BDD
  - API (si applicable)
  - Composants principaux
- Guide utilisateur admin (optionnel)
- Commentaires dans le code (pour parties complexes)

**Livrables :**
- Documentation complète
- Code maintenable

---

## Checklist globale

### Fonctionnalités MVP
- [ ] Authentification admin et client
- [ ] CRUD biens complet
- [ ] Catalogue public avec filtres
- [ ] Fiche bien détaillée
- [ ] Système de demandes (visite/réservation/candidature)
- [ ] Intégration WhatsApp
- [ ] Intégration email
- [ ] Dashboard admin avec stats
- [ ] Gestion des médias (10 photos + vidéo)
- [ ] Carte interactive (Leaflet)
- [ ] SEO optimisé
- [ ] Design responsive

### Techniques
- [ ] Next.js + TypeScript configuré
- [ ] TailwindCSS configuré
- [ ] Supabase configuré (BDD + Auth + Storage)
- [ ] RLS configuré
- [ ] Performance optimisée
- [ ] Sécurité vérifiée
- [ ] Déploiement sur Coolify

---

## Notes importantes

- **Priorité mobile-first** : Tous les développements doivent être pensés mobile d'abord
- **Performance 4G** : Optimiser pour connexions lentes (Côte d'Ivoire)
- **Langue française** : Tous les textes en français
- **Pas d'app native** : Web uniquement, responsive
- **MVP complet** : Toutes les fonctionnalités du cahier des charges doivent être présentes

---

## Prochaines étapes

1. Valider ce plan
2. Commencer Phase 1 : Setup projet
3. Itérer rapidement avec feedback continu

