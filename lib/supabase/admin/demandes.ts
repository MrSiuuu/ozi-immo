import { createClient } from "../server";
import { Demande } from "@/types";

/**
 * Récupère toutes les demandes pour l'admin
 */
export async function getDemandesAdmin(filtres?: {
  type?: string;
  statut?: string;
  bien_id?: string;
}) {
  const supabase = await createClient();

  let query = supabase
    .from("demandes")
    .select("*, biens(titre, slug, type, prix)")
    .order("created_at", { ascending: false });

  if (filtres?.type) {
    query = query.eq("type", filtres.type);
  }

  if (filtres?.statut) {
    query = query.eq("statut", filtres.statut);
  }

  if (filtres?.bien_id) {
    query = query.eq("bien_id", filtres.bien_id);
  }

  const { data, error } = await query;

  if (error) {
    return { data: [], error };
  }

  return { data: data as any[], error: null };
}

/**
 * Récupère une demande par ID
 */
export async function getDemandeByIdAdmin(id: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("demandes")
    .select("*, biens(*)")
    .eq("id", id)
    .single();

  if (error) {
    return { data: null, error };
  }

  return { data: data as any, error: null };
}

/**
 * Met à jour le statut d'une demande
 */
export async function updateDemandeStatutAdmin(
  id: string,
  statut: "en_attente" | "traitee" | "annulee"
) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("demandes")
    .update({ statut })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return { data: null, error };
  }

  return { data: data as Demande, error: null };
}

