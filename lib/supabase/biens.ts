import { createClient } from "./server";
import { Bien, FiltresRecherche } from "@/types";

/**
 * Récupère les biens en ligne avec leur média principal
 */
export async function getBiensPublic(
  filtres?: FiltresRecherche,
  limit = 12,
  offset = 0
) {
  const supabase = await createClient();

  // Utiliser la vue SQL qui inclut déjà le média principal
  let query = supabase
    .from("biens_avec_media_principal")
    .select("*")
    .eq("en_ligne", true)
    .eq("statut", "disponible");

  // Appliquer les filtres
  if (filtres?.type) {
    query = query.eq("type", filtres.type);
  }

  if (filtres?.ville) {
    query = query.eq("ville", filtres.ville);
  }

  if (filtres?.quartier) {
    query = query.eq("quartier", filtres.quartier);
  }

  if (filtres?.prix_min) {
    query = query.gte("prix", filtres.prix_min);
  }

  if (filtres?.prix_max) {
    query = query.lte("prix", filtres.prix_max);
  }

  if (filtres?.chambres) {
    query = query.eq("chambres", filtres.chambres);
  }

  if (filtres?.superficie_min) {
    query = query.gte("superficie", filtres.superficie_min);
  }

  if (filtres?.premium) {
    query = query.eq("premium", true);
  }

  // Appliquer le tri
  switch (filtres?.tri) {
    case "prix_croissant":
      query = query.order("prix", { ascending: true });
      break;
    case "prix_decroissant":
      query = query.order("prix", { ascending: false });
      break;
    case "premium":
      query = query.order("premium", { ascending: false }).order("created_at", { ascending: false });
      break;
    case "recent":
    default:
      query = query.order("created_at", { ascending: false });
      break;
  }

  // Pagination
  query = query.range(offset, offset + limit - 1);

  const { data, error } = await query;

  if (error) {
    console.error("Erreur lors de la récupération des biens:", error);
    return { data: [], error };
  }

  return { data: data as (Bien & { image_principale_url?: string })[], error: null };
}

/**
 * Récupère un bien par son slug
 */
export async function getBienBySlug(slug: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("biens")
    .select("*")
    .eq("slug", slug)
    .eq("en_ligne", true)
    .single();

  if (error) {
    return { data: null, error };
  }

  return { data: data as Bien, error: null };
}

/**
 * Récupère un bien par son ID (pour les formulaires de demande)
 */
export async function getBienById(id: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("biens")
    .select("*")
    .eq("id", id)
    .eq("en_ligne", true)
    .single();

  if (error) {
    return { data: null, error };
  }

  return { data: data as Bien, error: null };
}

/**
 * Récupère les médias d'un bien
 */
export async function getMediasByBienId(bienId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("medias")
    .select("*")
    .eq("bien_id", bienId)
    .order("ordre", { ascending: true });

  if (error) {
    return { data: [], error };
  }

  return { data: data || [], error: null };
}

/**
 * Récupère les villes disponibles (pour les filtres)
 */
export async function getVilles() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("biens")
    .select("ville")
    .eq("en_ligne", true)
    .eq("statut", "disponible");

  if (error) {
    return { data: [], error };
  }

  // Extraire les villes uniques et les trier
  const villes = [...new Set(data.map((b) => b.ville))].sort();

  return { data: villes, error: null };
}

/**
 * Récupère les quartiers disponibles pour une ville (pour les filtres)
 */
export async function getQuartiers(ville?: string) {
  const supabase = await createClient();

  let query = supabase
    .from("biens")
    .select("quartier")
    .eq("en_ligne", true)
    .eq("statut", "disponible");

  if (ville) {
    query = query.eq("ville", ville);
  }

  const { data, error } = await query;

  if (error) {
    return { data: [], error };
  }

  // Extraire les quartiers uniques et les trier
  const quartiers = [...new Set(data.map((b) => b.quartier))].sort();

  return { data: quartiers, error: null };
}

