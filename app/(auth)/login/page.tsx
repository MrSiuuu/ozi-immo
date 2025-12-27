"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createBrowserClient } from "@/lib/supabase";
import { Button, Input, Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui";

const loginSchema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      const supabase = createBrowserClient();
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (authError) {
        setError(authError.message || "Erreur de connexion");
        setIsLoading(false);
        return;
      }

      if (authData.user) {
        setIsLoading(false);
        
        // Attendre un peu pour que la session soit bien établie
        await new Promise((resolve) => setTimeout(resolve, 200));

        // Vérifier le rôle de l'utilisateur
        const { data: userData, error: userError } = await supabase
          .from("users")
          .select("role")
          .eq("id", authData.user.id)
          .single();

        console.log("User data:", userData);
        console.log("User error:", userError);

        // Déterminer la route de redirection
        let redirectPath = "/";
        
        if (userError) {
          console.error("Erreur récupération rôle:", userError);
          // Si erreur, essayer quand même de rediriger selon le rôle par défaut
          redirectPath = "/client"; // Par défaut, on assume client
        } else if (userData?.role === "admin") {
          redirectPath = "/admin";
        } else if (userData?.role === "client") {
          redirectPath = "/client";
        }

        // Rediriger avec window.location.href pour forcer un rechargement complet
        window.location.href = redirectPath;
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
          <CardTitle className="text-2xl">Connexion</CardTitle>
          <CardDescription>
            Connectez-vous à votre compte OZ immo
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

            <Button type="submit" className="w-full" isLoading={isLoading}>
              Se connecter
            </Button>

            <div className="text-center text-sm text-gray-600">
              Pas encore de compte ?{" "}
              <a href="/signup" className="text-blue-600 hover:underline">
                Créer un compte
              </a>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

