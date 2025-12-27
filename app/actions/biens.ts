"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  createBienAdmin,
  updateBienAdmin,
  deleteBienAdmin,
} from "@/lib/supabase/admin/biens";
import { z } from "zod";

const bienSchema = z.object({
  titre: z.string().min(3, "Le titre doit contenir au moins 3 caractères"),
  description: z.string().min(10, "La description doit contenir au moins 10 caractères"),
  type: z.enum(["vente", "location", "sejour"]),
  prix: z.number().min(0, "Le prix doit être positif"),
  ville: z.string().min(1, "La ville est requise"),
  quartier: z.string().min(1, "Le quartier est requis"),
  adresse: z.string().optional(),
  superficie: z.number().positive().optional(),
  pieces: z.number().int().positive(),
  chambres: z.number().int().positive(),
  salles_de_bain: z.number().int().min(0).optional(),
  statut: z.enum(["disponible", "loue", "vendu"]).default("disponible"),
  premium: z.boolean().default(false),
  en_ligne: z.boolean().default(false),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

/**
 * Server Action : Créer un bien
 */
export async function createBien(formData: FormData) {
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

  // Extraire les données du formulaire
  const rawData = {
    titre: formData.get("titre") as string,
    description: formData.get("description") as string,
    type: formData.get("type") as "vente" | "location" | "sejour",
    prix: Number(formData.get("prix")),
    ville: formData.get("ville") as string,
    quartier: formData.get("quartier") as string,
    adresse: formData.get("adresse") as string | null,
    superficie: formData.get("superficie")
      ? Number(formData.get("superficie"))
      : undefined,
    pieces: Number(formData.get("pieces")),
    chambres: Number(formData.get("chambres")),
    salles_de_bain: formData.get("salles_de_bain")
      ? Number(formData.get("salles_de_bain"))
      : undefined,
    statut: (formData.get("statut") as "disponible" | "loue" | "vendu") || "disponible",
    premium: formData.get("premium") === "on",
    en_ligne: formData.get("en_ligne") === "on",
    latitude: formData.get("latitude") ? Number(formData.get("latitude")) : undefined,
    longitude: formData.get("longitude") ? Number(formData.get("longitude")) : undefined,
    created_by: user.id,
  };

  // Validation
  const validation = bienSchema.safeParse(rawData);
  if (!validation.success) {
    return { error: validation.error.errors[0].message };
  }

  // Créer le bien
  const { data, error } = await createBienAdmin(validation.data);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/biens");
  redirect(`/admin/biens/${data.id}/modifier`);
}

/**
 * Server Action : Mettre à jour un bien
 */
export async function updateBien(id: string, formData: FormData) {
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

  // Extraire les données
  const rawData: any = {
    titre: formData.get("titre") as string,
    description: formData.get("description") as string,
    type: formData.get("type") as "vente" | "location" | "sejour",
    prix: Number(formData.get("prix")),
    ville: formData.get("ville") as string,
    quartier: formData.get("quartier") as string,
    adresse: formData.get("adresse") as string | null,
    superficie: formData.get("superficie")
      ? Number(formData.get("superficie"))
      : null,
    pieces: Number(formData.get("pieces")),
    chambres: Number(formData.get("chambres")),
    salles_de_bain: formData.get("salles_de_bain")
      ? Number(formData.get("salles_de_bain"))
      : null,
    statut: formData.get("statut") as "disponible" | "loue" | "vendu",
    premium: formData.get("premium") === "on",
    en_ligne: formData.get("en_ligne") === "on",
    latitude: formData.get("latitude") ? Number(formData.get("latitude")) : null,
    longitude: formData.get("longitude") ? Number(formData.get("longitude")) : null,
  };

  // Validation
  const validation = bienSchema.partial().safeParse(rawData);
  if (!validation.success) {
    return { error: validation.error.errors[0].message };
  }

  // Mettre à jour
  const { data, error } = await updateBienAdmin(id, validation.data);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/biens");
  revalidatePath(`/admin/biens/${id}/modifier`);
  revalidatePath(`/biens/${data.slug}`);
  return { data, error: null };
}

/**
 * Server Action : Supprimer un bien
 */
export async function deleteBien(id: string) {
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

  const { error } = await deleteBienAdmin(id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/biens");
  redirect("/admin/biens");
}

