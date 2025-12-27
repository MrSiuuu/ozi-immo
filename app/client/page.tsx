import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui";
import Link from "next/link";
import { Button } from "@/components/ui";

export default async function ClientDashboard() {
  const supabase = await createClient();
  
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/client");
  }

  // Vérifier le rôle
  const { data: userData } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!userData || userData.role !== "client") {
    redirect("/");
  }

  // Récupérer les demandes du client
  const { data: demandes } = await supabase
    .from("demandes")
    .select("*, biens(titre, slug)")
    .eq("client_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="container-custom mx-auto flex items-center justify-between py-4">
          <div className="text-2xl font-bold text-blue-600">OZ immo</div>
          <div className="flex items-center gap-4">
            <span className="text-gray-700">
              Bonjour, {userData.nom || userData.email}
            </span>
            <Link href="/">
              <Button variant="ghost">Accueil</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container-custom mx-auto py-8">
        <h1 className="mb-8 text-3xl font-bold text-gray-900">
          Mon espace client
        </h1>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Card: Voir les biens */}
          <Card hover>
            <CardHeader>
              <CardTitle>Consulter les biens</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4 text-gray-600">
                Découvrez notre catalogue de biens immobiliers
              </p>
              <Link href="/biens">
                <Button className="w-full">Voir les biens</Button>
              </Link>
            </CardContent>
          </Card>

          {/* Card: Mes demandes */}
          <Card hover>
            <CardHeader>
              <CardTitle>Mes demandes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4 text-gray-600">
                {demandes && demandes.length > 0
                  ? `${demandes.length} demande(s) récente(s)`
                  : "Aucune demande pour le moment"}
              </p>
              {demandes && demandes.length > 0 && (
                <div className="mb-4 space-y-2">
                  {demandes.map((demande: any) => (
                    <div
                      key={demande.id}
                      className="rounded bg-gray-50 p-2 text-sm"
                    >
                      <div className="font-medium">{demande.type}</div>
                      <div className="text-gray-600">
                        {demande.biens?.titre || "Bien supprimé"}
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(demande.created_at).toLocaleDateString("fr-FR")}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <Link href="/client/demandes">
                <Button variant="outline" className="w-full">
                  Voir toutes mes demandes
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Card: Mon profil */}
          <Card hover>
            <CardHeader>
              <CardTitle>Mon profil</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-4 space-y-2 text-sm">
                <div>
                  <span className="font-medium">Email:</span> {userData.email}
                </div>
                {userData.nom && (
                  <div>
                    <span className="font-medium">Nom:</span> {userData.nom}
                  </div>
                )}
                {userData.telephone && (
                  <div>
                    <span className="font-medium">Téléphone:</span>{" "}
                    {userData.telephone}
                  </div>
                )}
              </div>
              <Link href="/client/profil">
                <Button variant="outline" className="w-full">
                  Modifier mon profil
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

