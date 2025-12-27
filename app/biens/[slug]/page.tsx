import { notFound } from "next/navigation";
import Link from "next/link";
import { getBienBySlug, getMediasByBienId } from "@/lib/supabase/biens";
import { GaleriePhotos } from "@/components/public/GaleriePhotos";
import { BoutonsCTA } from "@/components/public/BoutonsCTA";
import { Badge } from "@/components/ui";
import { formatPrice } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";

interface BienPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function BienPage({ params }: BienPageProps) {
  const { slug } = await params;

  // Récupérer le bien et ses médias
  const { data: bien, error: bienError } = await getBienBySlug(slug);
  const { data: medias } = bien
    ? await getMediasByBienId(bien.id)
    : { data: [] };

  // Si le bien n'existe pas ou n'est pas en ligne, 404
  if (bienError || !bien || !bien.en_ligne) {
    notFound();
  }

  const typeLabels = {
    vente: "À vendre",
    location: "À louer",
    sejour: "Séjour",
  };

  const statutLabels = {
    disponible: "Disponible",
    loue: "Loué",
    vendu: "Vendu",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="container-custom mx-auto flex items-center justify-between py-4">
          <Link href="/" className="text-2xl font-bold text-blue-600">
            OZ immo
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/biens">
              <button className="rounded px-4 py-2 text-gray-700 hover:bg-gray-100">
                Retour au catalogue
              </button>
            </Link>
            <Link href="/login">
              <button className="rounded px-4 py-2 text-gray-700 hover:bg-gray-100">
                Se connecter
              </button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="container-custom mx-auto py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Colonne principale */}
          <div className="lg:col-span-2 space-y-6">
            {/* Galerie */}
            <GaleriePhotos medias={medias || []} titre={bien.titre} />

            {/* Informations principales */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="mb-2 text-2xl">{bien.titre}</CardTitle>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline">{typeLabels[bien.type]}</Badge>
                      {bien.premium && <Badge variant="premium">Premium</Badge>}
                      <Badge
                        variant={
                          bien.statut === "disponible"
                            ? "success"
                            : bien.statut === "loue"
                            ? "warning"
                            : "secondary"
                        }
                      >
                        {statutLabels[bien.statut]}
                      </Badge>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold text-blue-600">
                      {formatPrice(bien.prix)}
                    </div>
                    {bien.type === "location" && (
                      <div className="text-sm text-gray-600">/mois</div>
                    )}
                    {bien.type === "sejour" && (
                      <div className="text-sm text-gray-600">/nuit</div>
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* Localisation */}
                <div>
                  <h3 className="mb-2 text-lg font-semibold text-gray-900">
                    📍 Localisation
                  </h3>
                  <p className="text-gray-700">
                    {bien.adresse && (
                      <>
                        {bien.adresse}
                        <br />
                      </>
                    )}
                    {bien.quartier}, {bien.ville}
                  </p>
                </div>

                {/* Caractéristiques */}
                <div>
                  <h3 className="mb-4 text-lg font-semibold text-gray-900">
                    Caractéristiques
                  </h3>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {bien.chambres > 0 && (
                      <div className="rounded-lg border border-gray-200 p-4 text-center">
                        <div className="text-2xl mb-1">🛏️</div>
                        <div className="text-sm text-gray-600">Chambres</div>
                        <div className="text-lg font-semibold">{bien.chambres}</div>
                      </div>
                    )}
                    {bien.pieces > 0 && (
                      <div className="rounded-lg border border-gray-200 p-4 text-center">
                        <div className="text-2xl mb-1">🚪</div>
                        <div className="text-sm text-gray-600">Pièces</div>
                        <div className="text-lg font-semibold">{bien.pieces}</div>
                      </div>
                    )}
                    {bien.salles_de_bain && (
                      <div className="rounded-lg border border-gray-200 p-4 text-center">
                        <div className="text-2xl mb-1">🚿</div>
                        <div className="text-sm text-gray-600">Salles de bain</div>
                        <div className="text-lg font-semibold">{bien.salles_de_bain}</div>
                      </div>
                    )}
                    {bien.superficie && (
                      <div className="rounded-lg border border-gray-200 p-4 text-center">
                        <div className="text-2xl mb-1">📐</div>
                        <div className="text-sm text-gray-600">Superficie</div>
                        <div className="text-lg font-semibold">{bien.superficie} m²</div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Description */}
                <div>
                  <h3 className="mb-2 text-lg font-semibold text-gray-900">
                    Description
                  </h3>
                  <div
                    className="prose prose-sm max-w-none text-gray-700"
                    dangerouslySetInnerHTML={{
                      __html: bien.description.replace(/\n/g, "<br />"),
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Colonne latérale */}
          <div className="space-y-6">
            {/* Boutons CTA */}
            <Card>
              <CardContent className="pt-6">
                <BoutonsCTA bien={bien} />
              </CardContent>
            </Card>

            {/* Carte (sera implémentée plus tard) */}
            {bien.latitude && bien.longitude && (
              <Card>
                <CardHeader>
                  <CardTitle>📍 Localisation</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 rounded-lg bg-gray-200 flex items-center justify-center text-gray-500">
                    <div className="text-center">
                      <span className="text-4xl mb-2 block">🗺️</span>
                      <p className="text-sm">Carte interactive</p>
                      <p className="text-xs mt-1">À venir</p>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-gray-600">
                    Coordonnées : {bien.latitude.toFixed(6)}, {bien.longitude.toFixed(6)}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-8 mt-12">
        <div className="container-custom mx-auto text-center text-gray-600">
          <p>© 2024 OZ immo - Tous droits réservés</p>
        </div>
      </footer>
    </div>
  );
}

