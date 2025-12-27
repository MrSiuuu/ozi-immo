"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createBrowserClient } from "@/lib/supabase";
import { Button, Input, Textarea, Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui";
import { useAuth } from "@/hooks/useAuth";
// Note: getBienById sera utilisé côté client directement

const demandeSchema = z.object({
  nom: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
  email: z.string().email("Email invalide"),
  telephone: z.string().min(8, "Le téléphone doit contenir au moins 8 caractères"),
  message: z.string().optional(),
  date_souhaitee: z.string().optional(),
});

type DemandeFormData = z.infer<typeof demandeSchema>;

export default function NouvelleDemandePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  
  const bienId = searchParams.get("bien");
  const typeParam = searchParams.get("type") as "visite" | "reservation" | "candidature" | null;

  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [bien, setBien] = useState<any>(null);
  const [loadingBien, setLoadingBien] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<DemandeFormData>({
    resolver: zodResolver(demandeSchema),
  });

  // Charger les informations du bien
  useEffect(() => {
    if (!bienId) {
      setError("Aucun bien spécifié");
      setLoadingBien(false);
      return;
    }

    const loadBien = async () => {
      try {
        const supabase = createBrowserClient();
        const { data, error } = await supabase
          .from("biens")
          .select("*")
          .eq("id", bienId)
          .eq("en_ligne", true)
          .single();

        if (error || !data) {
          setError("Bien introuvable");
          setLoadingBien(false);
          return;
        }

        setBien(data);
        setLoadingBien(false);
      } catch (err) {
        setError("Erreur lors du chargement du bien");
        setLoadingBien(false);
      }
    };

    loadBien();
  }, [bienId]);

  // Pré-remplir les champs si l'utilisateur est connecté
  useEffect(() => {
    if (user && !authLoading) {
      const loadUserData = async () => {
        const supabase = createBrowserClient();
        const { data: userData } = await supabase
          .from("users")
          .select("nom, email, telephone")
          .eq("id", user.id)
          .single();

        if (userData) {
          if (userData.nom) setValue("nom", userData.nom);
          if (userData.email) setValue("email", userData.email);
          if (userData.telephone) setValue("telephone", userData.telephone);
        }
      };

      loadUserData();
    }
  }, [user, authLoading, setValue]);

  const onSubmit = async (data: DemandeFormData) => {
    if (!bienId || !typeParam) {
      setError("Informations manquantes");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const supabase = createBrowserClient();
      
      // Créer la demande
      const { data: demandeData, error: demandeError } = await supabase
        .from("demandes")
        .insert({
          bien_id: bienId,
          client_id: user?.id || null,
          type: typeParam,
          nom: data.nom,
          email: data.email,
          telephone: data.telephone,
          message: data.message || null,
          date_souhaitee: data.date_souhaitee || null,
          statut: "en_attente",
        })
        .select()
        .single();

      if (demandeError) {
        setError(demandeError.message || "Erreur lors de la création de la demande");
        setIsLoading(false);
        return;
      }

      // Rediriger vers la page de succès
      router.push(`/client/demandes/succes?id=${demandeData.id}`);
    } catch (err) {
      setError("Une erreur est survenue. Veuillez réessayer.");
      setIsLoading(false);
    }
  };

  const typeLabels = {
    visite: "Demander une visite",
    reservation: "Réserver",
    candidature: "Postuler",
  };

  const typeDescriptions = {
    visite: "Demandez à visiter ce bien immobilier",
    reservation: "Réservez ce bien pour un séjour",
    candidature: "Postulez pour louer ce bien",
  };

  if (authLoading || loadingBien) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 text-4xl">⏳</div>
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!bienId || !typeParam) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="mb-4 text-4xl">⚠️</div>
              <h2 className="mb-2 text-xl font-semibold">Informations manquantes</h2>
              <p className="mb-4 text-gray-600">
                Veuillez sélectionner un bien depuis le catalogue.
              </p>
              <Button onClick={() => router.push("/biens")}>
                Voir le catalogue
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!bien) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="mb-4 text-4xl">❌</div>
              <h2 className="mb-2 text-xl font-semibold">Bien introuvable</h2>
              <p className="mb-4 text-gray-600">
                Le bien demandé n'existe pas ou n'est plus disponible.
              </p>
              <Button onClick={() => router.push("/biens")}>
                Retour au catalogue
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container-custom mx-auto max-w-2xl px-4">
        {/* En-tête */}
        <div className="mb-6">
          <h1 className="mb-2 text-3xl font-bold text-gray-900">
            {typeLabels[typeParam]}
          </h1>
          <p className="text-gray-600">{typeDescriptions[typeParam]}</p>
        </div>

        {/* Informations du bien */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>{bien.titre}</CardTitle>
            <CardDescription>
              {bien.quartier}, {bien.ville}
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Formulaire */}
        <Card>
          <CardHeader>
            <CardTitle>Vos informations</CardTitle>
            <CardDescription>
              {user
                ? "Vos informations sont pré-remplies. Vous pouvez les modifier si nécessaire."
                : "Remplissez le formulaire ci-dessous. Vous pouvez également créer un compte pour suivre vos demandes."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {error && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <Input
                label="Nom complet"
                {...register("nom")}
                error={errors.nom?.message}
                required
              />

              <Input
                label="Email"
                type="email"
                {...register("email")}
                error={errors.email?.message}
                required
              />

              <Input
                label="Téléphone"
                type="tel"
                {...register("telephone")}
                error={errors.telephone?.message}
                required
              />

              {(typeParam === "visite" || typeParam === "reservation") && (
                <Input
                  label="Date souhaitée (optionnel)"
                  type="date"
                  {...register("date_souhaitee")}
                  error={errors.date_souhaitee?.message}
                  min={new Date().toISOString().split("T")[0]}
                />
              )}

              <Textarea
                label="Message (optionnel)"
                {...register("message")}
                error={errors.message?.message}
                placeholder={
                  typeParam === "candidature"
                    ? "Expliquez pourquoi vous souhaitez louer ce bien..."
                    : "Ajoutez des informations complémentaires..."
                }
                rows={5}
              />

              <div className="flex gap-4">
                <Button
                  type="submit"
                  className="flex-1"
                  isLoading={isLoading}
                >
                  Envoyer la demande
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                >
                  Annuler
                </Button>
              </div>

              {!user && (
                <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
                  💡 <strong>Astuce :</strong> Créez un compte pour suivre vos
                  demandes et recevoir des mises à jour.
                  <a
                    href="/signup"
                    className="ml-1 font-semibold underline"
                  >
                    Créer un compte
                  </a>
                </div>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

