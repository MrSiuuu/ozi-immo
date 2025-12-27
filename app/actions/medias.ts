"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

/**
 * Server Action : Upload un média
 */
export async function uploadMedia(
  bienId: string,
  file: File,
  type: "photo" | "video",
  ordre: number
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

  // Vérifier les limites
  if (type === "photo") {
    const { data: photos } = await supabase
      .from("medias")
      .select("id")
      .eq("bien_id", bienId)
      .eq("type", "photo");

    if (photos && photos.length >= 10) {
      return { error: "Maximum 10 photos par bien" };
    }
  } else if (type === "video") {
    const { data: videos } = await supabase
      .from("medias")
      .select("id")
      .eq("bien_id", bienId)
      .eq("type", "video");

    if (videos && videos.length >= 1) {
      return { error: "Maximum 1 vidéo par bien" };
    }
  }

  // Générer un nom de fichier unique
  const fileExt = file.name.split(".").pop();
  const fileName = `${bienId}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

  // Upload vers Supabase Storage
  const { data: uploadData, error: uploadError } = await supabase.storage
    .from("biens-media")
    .upload(fileName, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    return { error: uploadError.message };
  }

  // Récupérer l'URL publique
  const {
    data: { publicUrl },
  } = supabase.storage.from("biens-media").getPublicUrl(fileName);

  // Enregistrer en BDD
  const { data, error } = await supabase
    .from("medias")
    .insert({
      bien_id: bienId,
      type,
      url: publicUrl,
      ordre,
    })
    .select()
    .single();

  if (error) {
    // Supprimer le fichier uploadé en cas d'erreur
    await supabase.storage.from("biens-media").remove([fileName]);
    return { error: error.message };
  }

  revalidatePath(`/admin/biens/${bienId}/modifier`);
  revalidatePath(`/biens/${bienId}`);

  return { data, error: null };
}

/**
 * Server Action : Supprimer un média
 */
export async function deleteMedia(mediaId: string, bienId: string) {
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

  // Récupérer l'URL du média pour supprimer le fichier
  const { data: media } = await supabase
    .from("medias")
    .select("url")
    .eq("id", mediaId)
    .single();

  if (media) {
    // Extraire le nom du fichier de l'URL
    const urlParts = media.url.split("/");
    const fileName = urlParts.slice(-2).join("/"); // bienId/filename

    // Supprimer le fichier du Storage
    await supabase.storage.from("biens-media").remove([fileName]);
  }

  // Supprimer de la BDD
  const { error } = await supabase.from("medias").delete().eq("id", mediaId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/admin/biens/${bienId}/modifier`);
  revalidatePath(`/biens/${bienId}`);

  return { error: null };
}

/**
 * Server Action : Mettre à jour l'ordre des médias
 */
export async function updateMediaOrder(
  bienId: string,
  mediaOrders: { id: string; ordre: number }[]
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

  // Mettre à jour chaque média
  for (const { id, ordre } of mediaOrders) {
    const { error } = await supabase
      .from("medias")
      .update({ ordre })
      .eq("id", id);

    if (error) {
      return { error: error.message };
    }
  }

  revalidatePath(`/admin/biens/${bienId}/modifier`);
  revalidatePath(`/biens/${bienId}`);

  return { error: null };
}

