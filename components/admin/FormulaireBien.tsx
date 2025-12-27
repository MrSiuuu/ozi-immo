"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Bien } from "@/types";
import { Button, Input, Textarea, Select, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { createBien, updateBien } from "@/app/actions/biens";

const bienFormSchema = z.object({
  titre: z.string().min(3, "Le titre doit contenir au moins 3 caractères"),
  description: z.string().min(10, "La description doit contenir au moins 10 caractères"),
  type: z.enum(["vente", "location", "sejour"]),
  prix: z.string().refine((val) => !isNaN(Number(val)) && Number(val) >= 0, {
    message: "Le prix doit être un nombre positif",
  }),
  ville: z.string().min(1, "La ville est requise"),
  quartier: z.string().min(1, "Le quartier est requis"),
  adresse: z.string().optional(),
  superficie: z.string().optional().refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
    message: "La superficie doit être un nombre positif",
  }),
  pieces: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
    message: "Le nombre de pièces doit être un nombre positif",
  }),
  chambres: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
    message: "Le nombre de chambres doit être un nombre positif",
  }),
  salles_de_bain: z.string().optional().refine((val) => !val || (!isNaN(Number(val)) && Number(val) >= 0), {
    message: "Le nombre de salles de bain doit être un nombre positif",
  }),
  statut: z.enum(["disponible", "loue", "vendu"]),
  premium: z.boolean(),
  en_ligne: z.boolean(),
  latitude: z.string().optional().refine((val) => !val || !isNaN(Number(val)), {
    message: "La latitude doit être un nombre",
  }),
  longitude: z.string().optional().refine((val) => !val || !isNaN(Number(val)), {
    message: "La longitude doit être un nombre",
  }),
});

type BienFormData = z.infer<typeof bienFormSchema>;

interface FormulaireBienProps {
  mode: "create" | "edit";
  bien?: Bien;
  userId: string;
}

export function FormulaireBien({ mode, bien, userId }: FormulaireBienProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<BienFormData>({
    resolver: zodResolver(bienFormSchema),
    defaultValues: bien
      ? {
          titre: bien.titre,
          description: bien.description,
          type: bien.type,
          prix: bien.prix.toString(),
          ville: bien.ville,
          quartier: bien.quartier,
          adresse: bien.adresse || "",
          superficie: bien.superficie?.toString() || "",
          pieces: bien.pieces.toString(),
          chambres: bien.chambres.toString(),
          salles_de_bain: bien.salles_de_bain?.toString() || "",
          statut: bien.statut,
          premium: bien.premium,
          en_ligne: bien.en_ligne,
          latitude: bien.latitude?.toString() || "",
          longitude: bien.longitude?.toString() || "",
        }
      : {
          type: "vente",
          statut: "disponible",
          premium: false,
          en_ligne: false,
        },
  });

  const onSubmit = async (data: BienFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          formData.append(key, value.toString());
        }
      });

      if (mode === "create") {
        const result = await createBien(formData);
        if (result?.error) {
          setError(result.error);
          setIsLoading(false);
        }
        // createBien redirige automatiquement
      } else if (mode === "edit" && bien) {
        const result = await updateBien(bien.id, formData);
        if (result?.error) {
          setError(result.error);
          setIsLoading(false);
        } else {
          router.refresh();
          setError(null);
        }
      }
    } catch (err) {
      setError("Une erreur est survenue. Veuillez réessayer.");
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Colonne principale */}
        <div className="lg:col-span-2 space-y-6">
          {/* Informations principales */}
          <Card>
            <CardHeader>
              <CardTitle>Informations principales</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                label="Titre *"
                {...register("titre")}
                error={errors.titre?.message}
                required
                placeholder="Ex: Appartement 3 pièces à Cocody"
              />

              <Textarea
                label="Description *"
                {...register("description")}
                error={errors.description?.message}
                required
                rows={6}
                placeholder="Décrivez le bien en détail..."
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label="Type *"
                  {...register("type")}
                  error={errors.type?.message}
                  options={[
                    { value: "vente", label: "À vendre" },
                    { value: "location", label: "À louer" },
                    { value: "sejour", label: "Séjour" },
                  ]}
                  required
                />

                <Input
                  label="Prix (FCFA) *"
                  type="number"
                  {...register("prix")}
                  error={errors.prix?.message}
                  required
                  min={0}
                  step="1000"
                />
              </div>
            </CardContent>
          </Card>

          {/* Localisation */}
          <Card>
            <CardHeader>
              <CardTitle>Localisation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Ville *"
                  {...register("ville")}
                  error={errors.ville?.message}
                  required
                />

                <Input
                  label="Quartier *"
                  {...register("quartier")}
                  error={errors.quartier?.message}
                  required
                />
              </div>

              <Input
                label="Adresse complète (optionnel)"
                {...register("adresse")}
                error={errors.adresse?.message}
                placeholder="Ex: Rue de la Paix, Cocody"
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Latitude (optionnel)"
                  type="number"
                  step="any"
                  {...register("latitude")}
                  error={errors.latitude?.message}
                  placeholder="Ex: 5.3600"
                />

                <Input
                  label="Longitude (optionnel)"
                  type="number"
                  step="any"
                  {...register("longitude")}
                  error={errors.longitude?.message}
                  placeholder="Ex: -4.0083"
                />
              </div>
            </CardContent>
          </Card>

          {/* Caractéristiques */}
          <Card>
            <CardHeader>
              <CardTitle>Caractéristiques</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <Input
                  label="Nombre de pièces *"
                  type="number"
                  {...register("pieces")}
                  error={errors.pieces?.message}
                  required
                  min={1}
                />

                <Input
                  label="Nombre de chambres *"
                  type="number"
                  {...register("chambres")}
                  error={errors.chambres?.message}
                  required
                  min={1}
                />

                <Input
                  label="Salles de bain (optionnel)"
                  type="number"
                  {...register("salles_de_bain")}
                  error={errors.salles_de_bain?.message}
                  min={0}
                />
              </div>

              <Input
                label="Superficie (m²) (optionnel)"
                type="number"
                {...register("superficie")}
                error={errors.superficie?.message}
                min={0}
                step="0.01"
              />
            </CardContent>
          </Card>
        </div>

        {/* Colonne latérale */}
        <div className="space-y-6">
          {/* Statut et options */}
          <Card>
            <CardHeader>
              <CardTitle>Statut et options</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select
                label="Statut *"
                {...register("statut")}
                error={errors.statut?.message}
                options={[
                  { value: "disponible", label: "Disponible" },
                  { value: "loue", label: "Loué" },
                  { value: "vendu", label: "Vendu" },
                ]}
                required
              />

              <div className="space-y-3">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    {...register("premium")}
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    Bien Premium
                  </span>
                </label>

                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    {...register("en_ligne")}
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    Mettre en ligne
                  </span>
                </label>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardContent className="pt-6">
              {error && (
                <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <Button
                  type="submit"
                  className="w-full"
                  isLoading={isLoading}
                  disabled={isLoading}
                >
                  {mode === "create" ? "Créer le bien" : "Enregistrer les modifications"}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => router.back()}
                  disabled={isLoading}
                >
                  Annuler
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}

