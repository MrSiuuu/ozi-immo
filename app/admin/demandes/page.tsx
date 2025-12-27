import { Suspense } from "react";
import { getDemandesAdmin } from "@/lib/supabase/admin/demandes";
import { Card, CardContent } from "@/components/ui";
import { DemandesListAdmin } from "@/components/admin/DemandesListAdmin";
import { FiltresDemandesAdmin } from "@/components/admin/FiltresDemandesAdmin";

interface DemandesAdminPageProps {
  searchParams: Promise<{
    type?: string;
    statut?: string;
  }>;
}

export default async function DemandesAdminPage({
  searchParams,
}: DemandesAdminPageProps) {
  const params = await searchParams;

  const filtres = {
    type: params.type,
    statut: params.statut,
  };

  const { data: demandes } = await getDemandesAdmin(filtres);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container-custom mx-auto py-8">
        {/* En-tête */}
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold text-gray-900">
            Gestion des demandes
          </h1>
          <p className="text-gray-600">
            Consultez et gérez les demandes des clients
          </p>
        </div>

        {/* Filtres */}
        <div className="mb-6">
          <Suspense fallback={<div className="rounded-lg border border-gray-200 bg-white p-4">Chargement...</div>}>
            <FiltresDemandesAdmin />
          </Suspense>
        </div>

        {/* Liste des demandes */}
        <Suspense fallback={<div>Chargement...</div>}>
          <DemandesListAdmin demandes={demandes || []} />
        </Suspense>
      </div>
    </div>
  );
}

