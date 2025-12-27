import { Suspense } from "react";
import { BiensList } from "@/components/public/BiensList";
import { Filtres } from "@/components/public/Filtres";
import { Tri } from "@/components/public/Tri";
import { getBiensPublic, getVilles, getQuartiers } from "@/lib/supabase/biens";
import { FiltresRecherche } from "@/types";

interface BiensPageProps {
  searchParams: Promise<{
    type?: string;
    ville?: string;
    quartier?: string;
    prix_min?: string;
    prix_max?: string;
    chambres?: string;
    superficie_min?: string;
    premium?: string;
    tri?: string;
    page?: string;
  }>;
}

export default async function BiensPage({ searchParams }: BiensPageProps) {
  const params = await searchParams;

  // Convertir les paramètres URL en filtres
  const filtres: FiltresRecherche = {
    type: params.type as "vente" | "location" | "sejour" | undefined,
    ville: params.ville,
    quartier: params.quartier,
    prix_min: params.prix_min ? Number(params.prix_min) : undefined,
    prix_max: params.prix_max ? Number(params.prix_max) : undefined,
    chambres: params.chambres ? Number(params.chambres) : undefined,
    superficie_min: params.superficie_min
      ? Number(params.superficie_min)
      : undefined,
    premium: params.premium === "true",
    tri: (params.tri as FiltresRecherche["tri"]) || "recent",
  };

  const page = params.page ? Number(params.page) : 1;
  const limit = 12;
  const offset = (page - 1) * limit;

  // Récupérer les villes et quartiers pour les filtres
  const { data: villes } = await getVilles();
  const { data: quartiers } = await getQuartiers(filtres.ville);

  // Récupérer les biens avec filtres
  const { data: biens, error } = await getBiensPublic(filtres, limit, offset);
  
  // Compter le total de résultats (approximatif basé sur la page actuelle)
  const totalResults = biens ? biens.length : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="container-custom mx-auto flex items-center justify-between py-4">
          <div className="text-2xl font-bold text-blue-600">
            <a href="/">OZ immo</a>
          </div>
          <nav className="flex items-center gap-4">
            <a href="/login">
              <button className="rounded px-4 py-2 text-gray-700 hover:bg-gray-100">
                Se connecter
              </button>
            </a>
            <a href="/signup">
              <button className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
                Créer un compte
              </button>
            </a>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="container-custom mx-auto py-8">
        {/* Titre */}
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold text-gray-900">
            Catalogue des biens
          </h1>
          <p className="text-gray-600">
            Découvrez notre sélection de biens immobiliers
          </p>
        </div>

        {/* Filtres */}
        <div className="mb-6">
          <Suspense fallback={<div className="rounded-lg border border-gray-200 bg-white p-4">Chargement des filtres...</div>}>
            <Filtres villes={villes || []} quartiers={quartiers || []} />
          </Suspense>
        </div>

        {/* Tri et compteur */}
        <div className="mb-6">
          <Tri totalResults={totalResults} />
        </div>

        {/* Liste des biens */}
        {error ? (
          <div className="py-12 text-center">
            <div className="mb-4 text-6xl">⚠️</div>
            <h3 className="mb-2 text-xl font-semibold text-gray-900">
              Erreur de chargement
            </h3>
            <p className="text-gray-600">
              Une erreur est survenue lors du chargement des biens
            </p>
          </div>
        ) : (
          <Suspense fallback={<BiensList isLoading />}>
            <BiensList biens={biens || []} />
          </Suspense>
        )}

        {/* Pagination */}
        {biens && biens.length === limit && (
          <div className="mt-8 flex justify-center">
            <a
              href={`/biens?${(() => {
                const params = new URLSearchParams();
                if (filtres.type) params.set("type", filtres.type);
                if (filtres.ville) params.set("ville", filtres.ville);
                if (filtres.quartier) params.set("quartier", filtres.quartier);
                if (filtres.prix_min) params.set("prix_min", filtres.prix_min.toString());
                if (filtres.prix_max) params.set("prix_max", filtres.prix_max.toString());
                if (filtres.chambres) params.set("chambres", filtres.chambres.toString());
                if (filtres.superficie_min) params.set("superficie_min", filtres.superficie_min.toString());
                if (filtres.premium) params.set("premium", "true");
                if (filtres.tri && filtres.tri !== "recent") params.set("tri", filtres.tri);
                params.set("page", (page + 1).toString());
                return params.toString();
              })()}`}
              className="rounded bg-blue-600 px-6 py-2 text-white hover:bg-blue-700"
            >
              Voir plus
            </a>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-8">
        <div className="container-custom mx-auto text-center text-gray-600">
          <p>© 2024 OZ immo - Tous droits réservés</p>
        </div>
      </footer>
    </div>
  );
}

