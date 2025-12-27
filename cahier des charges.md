## Cahier des charges (version optimisée) — OZ immo

### 1. Contexte & objectif

Créer une **application web immobilière responsive** destinée à une agence (Oz immo) pour :

- permettre à l’administrateur de **gérer des annonces** (vente, location, courte durée)
- permettre aux clients de **consulter** les biens et de **faire des demandes** (visite / réservation / candidature
- permettre un **contact direct** via **email** et **WhatsApp (wa.me)**

### 1.1 Public cible

- Clients en Côte d’Ivoire (Abidjan…)
- Diaspora ivoirienne (France, USA…)
- Jeunes actifs, familles, voyageurs (courte durée)

### 1.2 Contraintes de plateforme

- **Web uniquement (pas d’app mobile native)**
- **Mobile-first** + desktop
- Optimisé pour **4G** (CI) : pages rapides, images optimisées, peu de JS lourd
- Langue : **Français**
## 2. Périmètre fonctionnel (MVP)

L’application comporte 2 espaces :
1. **Espace public + client
2. **Espace admin** (back-office)

> ✅ Le MVP vise : annonces + filtres + fiche bien + demandes + admin + notifications.

---

## 3. Espace Admin

### 3.1 Authentification

- Connexion **email + mot de passe**
    
- Rôle : `admin` (un seul compte admin au départ)
    
 3.2 Gestion des biens

L’admin peut :

- Créer / modifier / supprimer un bien
- Mettre un bien **en ligne / hors ligne**
- Marquer **Premium**
- Mettre statut **Disponible / Loué / Vendu**
- Gérer médias : **jusqu’à 10 photos** + 1 vidéo (optionnelle)
- Voir la liste des demandes (visite / réservation / candidature)
 3.3 Tableau de bord (simple MVP)

- Nombre total de biens
- Nombre en ligne
- Nombre premium
- Nombre de demandes (7 jours / 30 jours)
- Voir tout les statistiques possibles 
## 4. Espace Client (public + compte)
 4.1 Accès

- Visiteur peut :
    - consulter catalogue + fiche bien
    - filtrer / trier
        
- Client connecté peut :
    
    - faire une **demande** (visite / réservation / candidature)
    - cliquer sur un lien contacter via WhatsApp (wa.me) / email
    - cliquer sur contater par mail 
    - cliquer sur postuler et remplir un formulaire
    - suivre ses demandes (option “plus tard”, non MVP si délai serré)


### 4.2 Auth client (MVP)

- Création de compte **email + mot de passe**
- Vérification email : **optionnelle** (si rapide), sinon simple signup

## 5. Fonctionnalités détaillées

### 5.1 Catalogue / Recherche

- Page catalogue avec cards annonces
    
- Filtres :
    
    - type : Vente / Location / Séjour
    - ville/quartier
    - prix min/max
    - chambres
    - superficie min (optionnel)
- Tri :
    - plus récent
    - prix croissant / décroissant
    - premium d’abord (toggle)

### 5.2 Fiche bien

Contenu :

- Galerie photos (lazy load)
- Prix, type, localisation (ville/quartier)
- Caractéristiques (surface, pièces, chambres…)
- Description
- Carte (voir section maps)
- Boutons CTA :
    
    - **Demander une visite**
    - **Postuler / Réserver**
    - **WhatsApp** (wa.me + message prérempli avec le lien du bien)
    - Partage : WhatsApp / Facebook

### 5.3 Demande de visite / réservation / candidature

Processus :
1. Client connecté ouvre un formulaire
2. Champs 
    - Nom (pré-rempli si connu)
    - Email (pré-rempli)
    - Téléphone(pré-rempli)
    - Message
    - Date souhaitée (optionnelle)
        
3. Validation + enregistrement
    
4. Notifications :
    
    - Admin reçoit **email**
    - Admin a aussi un bouton “contacter via WhatsApp” dans l’admin (wa.me)
        
5. Client reçoit un email de confirmation (si email provider configuré), sinon message “demande envoyée” (MVP minimal)
## 7. Non-fonctionnel

### 7.1 Performance

- Objectif : pages < 5s en 4G (CI)
    
- Images :
    
    - compression + formats modernes (WebP/AVIF)
    - lazy-loading
        
- Pagination / infinite scroll léger

### 7.2 Sécurité

- HTTPS
    
- Auth sécurisée
    
- Droits :
    
    - seuls admins peuvent CRUD annonces
        
    - demandes visibles seulement par admin
        

### 7.3 SEO (important)

- Pages indexables :
    
    - catalogue
        
    - fiche bien (URL propre `/biens/<slug>`)
        
- Meta tags / OpenGraph (partage WhatsApp/Facebook)

## 8. Choix techniques (stack figée)

### 8.1 Frontend

- **Next.js (React) + TypeScript**
    
- UI : **TailwindCSS**
    
- Formulaires : React Hook Form + Zod
    
- Déploiement : coolify    

### 8.2 Backend / BDD / Auth / Storage

- **Supabase**
    
    - Postgres (BDD)
        
    - Auth (email + password)
        
    - Storage (photos)
        
    - RLS (policies)
        

### 8.3 Email

- MVP : envoi via **Supabase Edge Function** + provider (Resend / SMTP)    

### 8.4 Maps

- MVP recommandé (gratuit & simple) :
    
    - **Leaflet + OpenStreetMap**
        
- Alternative (si besoin précis/Google) :
    
    - Google Maps API (attention coût + clé)
        

### 8.5 WhatsApp (important)

- ✅ **wa.me uniquement**
    
- Génération du lien :
    
    - `https://wa.me/<NUMERO>?text=<MESSAGE_ENCODE>`
        
- Message prérempli contient :
    
    - nom du bien
        
    - prix
        
    - lien de la fiche
        
    - type de demande (visite/réservation)
        

❌ Pas de WhatsApp Business API dans le MVP.
