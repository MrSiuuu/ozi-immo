/**
 * Types de base pour l'application OZ immo
 */

export type BienType = "vente" | "location" | "sejour";
export type BienStatut = "disponible" | "loue" | "vendu";
export type DemandeType = "visite" | "reservation" | "candidature";
export type DemandeStatut = "en_attente" | "traitee" | "annulee";
export type UserRole = "admin" | "client";
export type MediaType = "photo" | "video";

/**
 * Interface pour un bien immobilier
 */
export interface Bien {
  id: string;
  titre: string;
  slug: string;
  description: string;
  type: BienType;
  prix: number;
  ville: string;
  quartier: string;
  adresse?: string;
  superficie?: number;
  pieces: number;
  chambres: number;
  salles_de_bain?: number;
  statut: BienStatut;
  premium: boolean;
  en_ligne: boolean;
  latitude?: number;
  longitude?: number;
  created_at: string;
  updated_at: string;
  created_by: string;
}

/**
 * Interface pour un média (photo/vidéo)
 */
export interface Media {
  id: string;
  bien_id: string;
  type: MediaType;
  url: string;
  ordre: number;
  created_at: string;
}

/**
 * Interface pour une demande
 */
export interface Demande {
  id: string;
  bien_id: string;
  client_id?: string;
  type: DemandeType;
  nom: string;
  email: string;
  telephone: string;
  message?: string;
  date_souhaitee?: string;
  statut: DemandeStatut;
  created_at: string;
  updated_at: string;
}

/**
 * Interface pour un utilisateur
 */
export interface User {
  id: string;
  email: string;
  role: UserRole;
  nom?: string;
  telephone?: string;
  created_at: string;
  updated_at: string;
}

/**
 * Interface pour les filtres de recherche
 */
export interface FiltresRecherche {
  type?: BienType;
  ville?: string;
  quartier?: string;
  prix_min?: number;
  prix_max?: number;
  chambres?: number;
  superficie_min?: number;
  premium?: boolean;
  tri?: "recent" | "prix_croissant" | "prix_decroissant" | "premium";
}

