import { createClient } from "../server";
import { Bien } from "@/types";
import { slugify } from "@/lib/utils";

/**
 * Récupère tous les biens pour l'admin (avec tous les statuts)
 */
export async function getBiensAdmin(filtres?: {
  type?: string;
  statut?: string;
  en_ligne?: boolean;
  premium?: boolean;
  search?: string;
}) {
  const supabase = await createClient();

  let query = supabase.from("biens").select("*");

  if (filtres?.type) {
    query = query.eq("type", filtres.type);
  }

  if (filtres?.statut) {
    query = query.eq("statut", filtres.statut);
  }

  if (filtres?.en_ligne !== undefined) {
    query = query.eq("en_ligne", filtres.en_ligne);
  }

  if (filtres?.premium !== undefined) {
    query = query.eq("premium", filtres.premium);
  }

  if (filtres?.search) {
    query = query.or(
      `titre.ilike.%${filtres.search}%,ville.ilike.%${filtres.search}%,quartier.ilike.%${filtres.search}%`
    );
  }

  query = query.order("created_at", { ascending: false });

  const { data, error } = await query;

  if (error) {
    return { data: [], error };
  }

  return { data: data as Bien[], error: null };
}

/**
 * Récupère un bien par ID pour l'admin
 */
export async function getBienByIdAdmin(id: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("biens")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    return { data: null, error };
  }

  return { data: data as Bien, error: null };
}

/**
 * Crée un nouveau bien
 */
export async function createBienAdmin(bienData: {
  titre: string;
  description: string;
  type: "vente" | "location" | "sejour";
  prix: number;
  ville: string;
  quartier: string;
  adresse?: string;
  superficie?: number;
  pieces: number;
  chambres: number;
  salles_de_bain?: number;
  statut?: "disponible" | "loue" | "vendu";
  premium?: boolean;
  en_ligne?: boolean;
  latitude?: number;
  longitude?: number;
  created_by: string;
}) {
  const supabase = await createClient();

  // Générer le slug à partir du titre
  const baseSlug = slugify(bienData.titre);
  let slug = baseSlug;
  let counter = 1;

  // Vérifier l'unicité du slug
  while (true) {
    const { data: existing } = await supabase
      .from("biens")
      .select("id")
      .eq("slug", slug)
      .single();

    if (!existing) {
      break;
    }

    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  const { data, error } = await supabase
    .from("biens")
    .insert({
      ...bienData,
      slug,
    })
    .select()
    .single();

  if (error) {
    return { data: null, error };
  }

  return { data: data as Bien, error: null };
}

/**
 * Met à jour un bien
 */
export async function updateBienAdmin(
  id: string,
  updates: Partial<{
    titre: string;
    description: string;
    type: "vente" | "location" | "sejour";
    prix: number;
    ville: string;
    quartier: string;
    adresse?: string;
    superficie?: number;
    pieces: number;
    chambres: number;
    salles_de_bain?: number;
    statut: "disponible" | "loue" | "vendu";
    premium: boolean;
    en_ligne: boolean;
    latitude?: number;
    longitude?: number;
  }>
) {
  const supabase = await createClient();

  // Si le titre change, mettre à jour le slug
  if (updates.titre) {
    const baseSlug = slugify(updates.titre);
    let slug = baseSlug;
    let counter = 1;

    while (true) {
      const { data: existing } = await supabase
        .from("biens")
        .select("id")
        .eq("slug", slug)
        .neq("id", id)
        .single();

      if (!existing) {
        break;
      }

      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    updates = { ...updates, slug } as any;
  }

  const { data, error } = await supabase
    .from("biens")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return { data: null, error };
  }

  return { data: data as Bien, error: null };
}

/**
 * Supprime un bien et ses médias associés
 */
export async function deleteBienAdmin(id: string) {
  const supabase = await createClient();

  // Supprimer les médias associés (cascade dans la BDD)
  // Note: Les fichiers dans Storage devront être supprimés séparément
  const { error } = await supabase.from("biens").delete().eq("id", id);

  if (error) {
    return { error };
  }

  return { error: null };
}

