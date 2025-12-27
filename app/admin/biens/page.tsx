import { Suspense } from "react";
import Link from "next/link";
import { getBiensAdmin } from "@/lib/supabase/admin/biens";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { Button, Badge } from "@/components/ui";
import { formatPrice, formatDate } from "@/lib/utils";
import { BiensListAdmin } from "@/components/admin/BiensListAdmin";
import { FiltresBiensAdmin } from "@/components/admin/FiltresBiensAdmin";

interface BiensAdminPageProps {
  searchParams: Promise<{
    type?: string;
    statut?: string;
    en_ligne?: string;
    premium?: string;
    search?: string;
  }>;
}

export default async function BiensAdminPage({
  searchParams,
}: BiensAdminPageProps) {
  const params = await searchParams;

  const filtres = {
    type: params.type,
    statut: params.statut,
    en_ligne: params.en_ligne === "true" ? true : params.en_ligne === "false" ? false : undefined,
    premium: params.premium === "true" ? true : params.premium === "false" ? false : undefined,
    search: params.search,
  };

  const { data: biens } = await getBiensAdmin(filtres);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container-custom mx-auto py-8">
        {/* En-tête */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="mb-2 text-3xl font-bold text-gray-900">
              Gestion des biens
            </h1>
            <p className="text-gray-600">
              Gérez vos biens immobiliers (créer, modifier, supprimer)
            </p>
          </div>
          <Link href="/admin/biens/nouveau">
            <Button variant="primary" size="lg">
              + Nouveau bien
            </Button>
          </Link>
        </div>

        {/* Filtres */}
        <div className="mb-6">
          <Suspense fallback={<div className="rounded-lg border border-gray-200 bg-white p-4">Chargement des filtres...</div>}>
            <FiltresBiensAdmin />
          </Suspense>
        </div>

        {/* Liste des biens */}
        <Suspense fallback={<div>Chargement...</div>}>
          <BiensListAdmin biens={biens || []} />
        </Suspense>
      </div>
    </div>
  );
}

