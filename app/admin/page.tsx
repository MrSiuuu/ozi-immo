import { createClient } from "@/lib/supabase/server";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui";
import Link from "next/link";
import { Button } from "@/components/ui";

export default async function AdminDashboard() {
  const supabase = await createClient();

  // Récupérer les statistiques
  const { data: stats } = await supabase.rpc("get_dashboard_stats");

  // Récupérer les dernières demandes
  const { data: demandes } = await supabase
    .from("demandes")
    .select("*, biens(titre, slug)")
    .order("created_at", { ascending: false })
    .limit(5);

  // Récupérer les biens récents
  const { data: biens } = await supabase
    .from("biens")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(5);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="container-custom mx-auto flex items-center justify-between py-4">
          <div className="text-2xl font-bold text-blue-600">OZ immo - Admin</div>
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost">Accueil</Button>
            </Link>
            <Link href="/admin/biens">
              <Button variant="outline">Gérer les biens</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container-custom mx-auto py-8">
        <h1 className="mb-8 text-3xl font-bold text-gray-900">
          Tableau de bord
        </h1>

        {/* Statistiques */}
        <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-gray-600">
                Total biens
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">
                {stats?.[0]?.total_biens || 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-gray-600">
                Biens en ligne
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">
                {stats?.[0]?.biens_en_ligne || 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-gray-600">
                Biens premium
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-yellow-600">
                {stats?.[0]?.biens_premium || 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-gray-600">
                Demandes (7j)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">
                {stats?.[0]?.demandes_7j || 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-gray-600">
                Demandes (30j)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-600">
                {stats?.[0]?.demandes_30j || 0}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Actions rapides */}
        <div className="mb-8 grid gap-6 md:grid-cols-3">
          <Card hover>
            <CardHeader>
              <CardTitle>Gérer les biens</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4 text-gray-600">
                Créer, modifier ou supprimer des biens immobiliers
              </p>
              <Link href="/admin/biens">
                <Button className="w-full">Gérer les biens</Button>
              </Link>
            </CardContent>
          </Card>

          <Card hover>
            <CardHeader>
              <CardTitle>Gérer les demandes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4 text-gray-600">
                Voir et traiter les demandes des clients
              </p>
              <Link href="/admin/demandes">
                <Button className="w-full">Voir les demandes</Button>
              </Link>
            </CardContent>
          </Card>

          <Card hover>
            <CardHeader>
              <CardTitle>Nouveau bien</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4 text-gray-600">
                Ajouter un nouveau bien immobilier
              </p>
              <Link href="/admin/biens/nouveau">
                <Button className="w-full">Créer un bien</Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Dernières demandes */}
        {demandes && demandes.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Dernières demandes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {demandes.map((demande: any) => (
                  <div
                    key={demande.id}
                    className="flex items-center justify-between rounded-lg border border-gray-200 p-4"
                  >
                    <div>
                      <div className="font-medium text-gray-900">
                        {demande.nom} - {demande.type}
                      </div>
                      <div className="text-sm text-gray-600">
                        {demande.biens?.titre || "Bien supprimé"}
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(demande.created_at).toLocaleDateString("fr-FR")}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          demande.statut === "en_attente"
                            ? "bg-yellow-100 text-yellow-800"
                            : demande.statut === "traitee"
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {demande.statut}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4">
                <Link href="/admin/demandes">
                  <Button variant="outline" className="w-full">
                    Voir toutes les demandes
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
