"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createBrowserClient } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui";
import { Button } from "@/components/ui";
import Link from "next/link";

export default function DemandeSuccesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const demandeId = searchParams.get("id");

  const [demande, setDemande] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!demandeId) {
      setLoading(false);
      return;
    }

    const loadDemande = async () => {
      try {
        const supabase = createBrowserClient();
        const { data, error } = await supabase
          .from("demandes")
          .select("*, biens(titre, slug)")
          .eq("id", demandeId)
          .single();

        if (!error && data) {
          setDemande(data);
        }
        setLoading(false);
      } catch (err) {
        setLoading(false);
      }
    };

    loadDemande();
  }, [demandeId]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 text-4xl">⏳</div>
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6">
          <div className="text-center">
            <div className="mb-4 text-6xl">✅</div>
            <CardTitle className="mb-2 text-2xl">
              Demande envoyée avec succès !
            </CardTitle>
            <CardDescription className="mb-6">
              {demande?.biens ? (
                <>
                  Votre demande concernant <strong>{demande.biens.titre}</strong>{" "}
                  a été enregistrée. Nous vous contacterons sous peu.
                </>
              ) : (
                <>
                  Votre demande a été enregistrée. Nous vous contacterons sous
                  peu.
                </>
              )}
            </CardDescription>

            <div className="space-y-3">
              <Button
                onClick={() => router.push("/biens")}
                className="w-full"
                variant="primary"
              >
                Voir d'autres biens
              </Button>
              <Link href="/client/demandes" className="block">
                <Button variant="outline" className="w-full">
                  Mes demandes
                </Button>
              </Link>
              <Link href="/" className="block">
                <Button variant="ghost" className="w-full">
                  Retour à l'accueil
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

