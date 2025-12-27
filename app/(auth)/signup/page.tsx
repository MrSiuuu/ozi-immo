"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createBrowserClient } from "@/lib/supabase";
import { Button, Input, Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui";

const signupSchema = z
  .object({
    email: z.string().email("Email invalide"),
    password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères"),
    confirmPassword: z.string(),
    nom: z.string().min(2, "Le nom doit contenir au moins 2 caractères").optional(),
    telephone: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
  });

type SignupFormData = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (data: SignupFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      const supabase = createBrowserClient();
      
      // Créer le compte
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
      });

      if (authError) {
        setError(authError.message || "Erreur lors de la création du compte");
        setIsLoading(false);
        return;
      }

      if (authData.user) {
        setIsLoading(false);
        
        // Mettre à jour le profil utilisateur avec nom et téléphone
        if (data.nom || data.telephone) {
          const { error: updateError } = await supabase
            .from("users")
            .update({
              nom: data.nom || null,
              telephone: data.telephone || null,
            })
            .eq("id", authData.user.id);

          if (updateError) {
            console.error("Erreur mise à jour profil:", updateError);
          }
        }

        // Attendre un peu pour que la session soit bien établie
        await new Promise((resolve) => setTimeout(resolve, 200));

        // Rediriger vers le dashboard client
        window.location.href = "/client";
      }
    } catch (err) {
      setError("Une erreur est survenue. Veuillez réessayer.");
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Créer un compte</CardTitle>
          <CardDescription>
            Inscrivez-vous pour accéder à tous les services OZ immo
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
              label="Email"
              type="email"
              {...register("email")}
              error={errors.email?.message}
              required
            />

            <Input
              label="Mot de passe"
              type="password"
              {...register("password")}
              error={errors.password?.message}
              required
            />

            <Input
              label="Confirmer le mot de passe"
              type="password"
              {...register("confirmPassword")}
              error={errors.confirmPassword?.message}
              required
            />

            <Input
              label="Nom (optionnel)"
              {...register("nom")}
              error={errors.nom?.message}
            />

            <Input
              label="Téléphone (optionnel)"
              type="tel"
              {...register("telephone")}
              error={errors.telephone?.message}
            />

            <Button type="submit" className="w-full" isLoading={isLoading}>
              Créer mon compte
            </Button>

            <div className="text-center text-sm text-gray-600">
              Déjà un compte ?{" "}
              <a href="/login" className="text-blue-600 hover:underline">
                Se connecter
              </a>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

