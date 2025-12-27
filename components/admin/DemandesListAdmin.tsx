"use client";

import Link from "next/link";
import { formatDate } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui";
import { Badge, Button } from "@/components/ui";

interface DemandeWithBien {
  id: string;
  type: "visite" | "reservation" | "candidature";
  nom: string;
  email: string;
  telephone: string;
  message?: string;
  date_souhaitee?: string;
  statut: "en_attente" | "traitee" | "annulee";
  created_at: string;
  biens: {
    titre: string;
    slug: string;
    type: string;
    prix: number;
  } | null;
}

interface DemandesListAdminProps {
  demandes: DemandeWithBien[];
}

export function DemandesListAdmin({ demandes }: DemandesListAdminProps) {
  const typeLabels = {
    visite: "Visite",
    reservation: "Réservation",
    candidature: "Candidature",
  };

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

  if (demandes.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-12">
            <div className="mb-4 text-6xl">📋</div>
            <h2 className="mb-2 text-xl font-semibold text-gray-900">
              Aucune demande
            </h2>
            <p className="text-gray-600">
              Il n'y a pas encore de demande enregistrée.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {demandes.map((demande) => (
        <Card key={demande.id} hover>
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="mb-3 flex items-start justify-between">
                  <div>
                    <h3 className="mb-1 text-lg font-semibold text-gray-900">
                      {demande.nom}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {demande.email} • {demande.telephone}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge
                      variant={
                        statutVariants[demande.statut]
                      }
                    >
                      {statutLabels[demande.statut]}
                    </Badge>
                    <Badge variant="outline">
                      {typeLabels[demande.type]}
                    </Badge>
                  </div>
                </div>

                {demande.biens ? (
                  <div className="mb-3">
                    <Link
                      href={`/biens/${demande.biens.slug}`}
                      className="text-blue-600 hover:underline"
                    >
                      <strong>{demande.biens.titre}</strong>
                    </Link>
                  </div>
                ) : (
                  <div className="mb-3 text-sm text-gray-500">
                    Bien supprimé
                  </div>
                )}

                {demande.message && (
                  <p className="mb-2 text-sm text-gray-700">
                    <strong>Message :</strong> {demande.message}
                  </p>
                )}

                {demande.date_souhaitee && (
                  <p className="mb-2 text-sm text-gray-700">
                    <strong>Date souhaitée :</strong> {formatDate(demande.date_souhaitee)}
                  </p>
                )}

                <p className="text-xs text-gray-500">
                  Demandée le {formatDate(demande.created_at)}
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <Link href={`/admin/demandes/${demande.id}`}>
                  <Button variant="primary" size="sm">
                    Voir détails
                  </Button>
                </Link>
                <a
                  href={`https://wa.me/${demande.telephone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(`Bonjour ${demande.nom}, concernant votre demande...`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="secondary" size="sm">
                    📱 WhatsApp
                  </Button>
                </a>
                <a href={`mailto:${demande.email}`}>
                  <Button variant="outline" size="sm">
                    ✉️ Email
                  </Button>
                </a>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

