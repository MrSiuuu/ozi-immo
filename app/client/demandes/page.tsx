import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import Link from "next/link";
import { Badge } from "@/components/ui";
import { formatDate } from "@/lib/utils";

export default async function DemandesPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/client/demandes");
  }

  // Vérifier le rôle
  const { data: userData } = await supabase
    .from("users")
    .select("role")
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
    .order("created_at", { ascending: false });

  const statutLabels = {
    en_attente: "En attente",
    traitee: "Traitée",
    annulee: "Annulée",
  };

  const statutVariants = {
    en_attente: "warning" as const,
    traitee: "success" as const,
    annulee: "error" as const,
  };

  const typeLabels = {
    visite: "Visite",
    reservation: "Réservation",
    candidature: "Candidature",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container-custom mx-auto py-8">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold text-gray-900">Mes demandes</h1>
          <p className="text-gray-600">
            Consultez l'état de vos demandes de visite, réservation ou candidature
          </p>
        </div>

        {!demandes || demandes.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <div className="mb-4 text-6xl">📋</div>
                <h2 className="mb-2 text-xl font-semibold text-gray-900">
                  Aucune demande
                </h2>
                <p className="mb-6 text-gray-600">
                  Vous n'avez pas encore fait de demande. Parcourez le catalogue
                  pour trouver le bien de vos rêves !
                </p>
                <Link href="/biens">
                  <button className="rounded bg-blue-600 px-6 py-2 text-white hover:bg-blue-700">
                    Voir le catalogue
                  </button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {demandes.map((demande: any) => (
              <Card key={demande.id} hover>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="mb-2">
                        {demande.biens ? (
                          <Link
                            href={`/biens/${demande.biens.slug}`}
                            className="text-blue-600 hover:underline"
                          >
                            {demande.biens.titre}
                          </Link>
                        ) : (
                          "Bien supprimé"
                        )}
                      </CardTitle>
                      <div className="flex flex-wrap gap-2 mb-2">
                        <Badge variant="outline">
                          {typeLabels[demande.type as keyof typeof typeLabels]}
                        </Badge>
                        <Badge
                          variant={
                            statutVariants[
                              demande.statut as keyof typeof statutVariants
                            ]
                          }
                        >
                          {statutLabels[demande.statut as keyof typeof statutLabels]}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">
                        Demandée le {formatDate(demande.created_at)}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {demande.message && (
                    <p className="text-sm text-gray-700 mb-2">
                      <strong>Message :</strong> {demande.message}
                    </p>
                  )}
                  {demande.date_souhaitee && (
                    <p className="text-sm text-gray-700">
                      <strong>Date souhaitée :</strong>{" "}
                      {formatDate(demande.date_souhaitee)}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

