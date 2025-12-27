"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { updateDemandeStatutAdmin } from "@/lib/supabase/admin/demandes";

/**
 * Server Action : Mettre à jour le statut d'une demande
 */
export async function updateDemandeStatut(
  demandeId: string,
  statut: "en_attente" | "traitee" | "annulee"
) {
  const supabase = await createClient();

  // Vérifier que l'utilisateur est admin
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Non authentifié" };
  }

  const { data: userData } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!userData || userData.role !== "admin") {
    return { error: "Accès refusé" };
  }

  const { data, error } = await updateDemandeStatutAdmin(demandeId, statut);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/demandes");
  revalidatePath(`/admin/demandes/${demandeId}`);

  return { data, error: null };
}

