/**
 * Types générés depuis Supabase
 * 
 * Pour générer automatiquement les types depuis votre BDD Supabase :
 * 1. Installer Supabase CLI : npm install -g supabase
 * 2. Se connecter : supabase login
 * 3. Lier le projet : supabase link --project-ref votre-project-ref
 * 4. Générer les types : supabase gen types typescript --linked > lib/supabase/types.ts
 * 
 * Pour l'instant, on utilise les types de base définis dans types/index.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          role: "admin" | "client";
          nom: string | null;
          telephone: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          role: "admin" | "client";
          nom?: string | null;
          telephone?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          role?: "admin" | "client";
          nom?: string | null;
          telephone?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      biens: {
        Row: {
          id: string;
          titre: string;
          slug: string;
          description: string;
          type: "vente" | "location" | "sejour";
          prix: number;
          ville: string;
          quartier: string;
          adresse: string | null;
          superficie: number | null;
          pieces: number;
          chambres: number;
          salles_de_bain: number | null;
          statut: "disponible" | "loue" | "vendu";
          premium: boolean;
          en_ligne: boolean;
          latitude: number | null;
          longitude: number | null;
          created_at: string;
          updated_at: string;
          created_by: string;
        };
        Insert: {
          id?: string;
          titre: string;
          slug: string;
          description: string;
          type: "vente" | "location" | "sejour";
          prix: number;
          ville: string;
          quartier: string;
          adresse?: string | null;
          superficie?: number | null;
          pieces: number;
          chambres: number;
          salles_de_bain?: number | null;
          statut?: "disponible" | "loue" | "vendu";
          premium?: boolean;
          en_ligne?: boolean;
          latitude?: number | null;
          longitude?: number | null;
          created_at?: string;
          updated_at?: string;
          created_by: string;
        };
        Update: {
          id?: string;
          titre?: string;
          slug?: string;
          description?: string;
          type?: "vente" | "location" | "sejour";
          prix?: number;
          ville?: string;
          quartier?: string;
          adresse?: string | null;
          superficie?: number | null;
          pieces?: number;
          chambres?: number;
          salles_de_bain?: number | null;
          statut?: "disponible" | "loue" | "vendu";
          premium?: boolean;
          en_ligne?: boolean;
          latitude?: number | null;
          longitude?: number | null;
          created_at?: string;
          updated_at?: string;
          created_by?: string;
        };
      };
      medias: {
        Row: {
          id: string;
          bien_id: string;
          type: "photo" | "video";
          url: string;
          ordre: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          bien_id: string;
          type: "photo" | "video";
          url: string;
          ordre: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          bien_id?: string;
          type?: "photo" | "video";
          url?: string;
          ordre?: number;
          created_at?: string;
        };
      };
      demandes: {
        Row: {
          id: string;
          bien_id: string;
          client_id: string | null;
          type: "visite" | "reservation" | "candidature";
          nom: string;
          email: string;
          telephone: string;
          message: string | null;
          date_souhaitee: string | null;
          statut: "en_attente" | "traitee" | "annulee";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          bien_id: string;
          client_id?: string | null;
          type: "visite" | "reservation" | "candidature";
          nom: string;
          email: string;
          telephone: string;
          message?: string | null;
          date_souhaitee?: string | null;
          statut?: "en_attente" | "traitee" | "annulee";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          bien_id?: string;
          client_id?: string | null;
          type?: "visite" | "reservation" | "candidature";
          nom?: string;
          email?: string;
          telephone?: string;
          message?: string | null;
          date_souhaitee?: string | null;
          statut?: "en_attente" | "traitee" | "annulee";
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      bien_type: "vente" | "location" | "sejour";
      bien_statut: "disponible" | "loue" | "vendu";
      demande_type: "visite" | "reservation" | "candidature";
      demande_statut: "en_attente" | "traitee" | "annulee";
      user_role: "admin" | "client";
      media_type: "photo" | "video";
    };
  };
}

