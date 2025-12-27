"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { Badge, Button } from "@/components/ui";
import { formatDate } from "@/lib/utils";
import { updateDemandeStatut } from "@/app/actions/demandes";
import Link from "next/link";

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
    id: string;
    titre: string;
    slug: string;
    type: string;
    prix: number;
  } | null;
}

interface DemandeDetailsAdminProps {
  demande: DemandeWithBien;
}

export function DemandeDetailsAdmin({ demande }: DemandeDetailsAdminProps) {
  const router = useRouter();
  const [statut, setStatut] = useState(demande.statut);
  const [isUpdating, setIsUpdating] = useState(false);

  const typeLabels = {
    visite: "Demande de visite",
    reservation: "Réservation",
    candidature: "Candidature",
  };

  const statutLabels = {
    en_attente: "En attente",
    traitee: "Traitée",
    annulee: "Annulée",
  };

  const handleStatutChange = async (newStatut: "en_attente" | "traitee" | "annulee") => {
    setIsUpdating(true);
    const { error } = await updateDemandeStatut(demande.id, newStatut);
    setIsUpdating(false);

    if (error) {
      alert(`Erreur : ${error}`);
    } else {
      setStatut(newStatut);
      router.refresh();
    }
  };

  const whatsappNumber = demande.telephone.replace(/[^0-9]/g, "");
  const whatsappMessage = encodeURIComponent(
    `Bonjour ${demande.nom}, concernant votre demande${demande.biens ? ` pour "${demande.biens.titre}"` : ""}...`
  );

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="mb-2 text-3xl font-bold text-gray-900">
            {typeLabels[demande.type]}
          </h1>
          <p className="text-gray-600">
            Demandée le {formatDate(demande.created_at)}
          </p>
        </div>
        <Badge
          variant={
            statut === "en_attente"
              ? "warning"
              : statut === "traitee"
              ? "success"
              : "error"
          }
          className="text-lg px-4 py-2"
        >
          {statutLabels[statut]}
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Colonne principale */}
        <div className="lg:col-span-2 space-y-6">
          {/* Informations client */}
          <Card>
            <CardHeader>
              <CardTitle>Informations client</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <strong className="text-gray-700">Nom :</strong> {demande.nom}
              </div>
              <div>
                <strong className="text-gray-700">Email :</strong>{" "}
                <a href={`mailto:${demande.email}`} className="text-blue-600 hover:underline">
                  {demande.email}
                </a>
              </div>
              <div>
                <strong className="text-gray-700">Téléphone :</strong>{" "}
                <a
                  href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  {demande.telephone}
                </a>
              </div>
            </CardContent>
          </Card>

          {/* Bien concerné */}
          {demande.biens && (
            <Card>
              <CardHeader>
                <CardTitle>Bien concerné</CardTitle>
              </CardHeader>
              <CardContent>
                <Link
                  href={`/biens/${demande.biens.slug}`}
                  className="text-blue-600 hover:underline font-semibold text-lg"
                >
                  {demande.biens.titre}
                </Link>
                <p className="text-sm text-gray-600 mt-1">
                  {demande.biens.type} • {new Intl.NumberFormat("fr-CI", {
                    style: "currency",
                    currency: "XOF",
                  }).format(demande.biens.prix)}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Message */}
          {demande.message && (
            <Card>
              <CardHeader>
                <CardTitle>Message</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 whitespace-pre-wrap">{demande.message}</p>
              </CardContent>
            </Card>
          )}

          {/* Date souhaitée */}
          {demande.date_souhaitee && (
            <Card>
              <CardHeader>
                <CardTitle>Date souhaitée</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700">{formatDate(demande.date_souhaitee)}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Colonne latérale */}
        <div className="space-y-6">
          {/* Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <a
                href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <Button variant="secondary" className="w-full">
                  📱 Contacter par WhatsApp
                </Button>
              </a>
              <a href={`mailto:${demande.email}`} className="block">
                <Button variant="outline" className="w-full">
                  ✉️ Envoyer un email
                </Button>
              </a>
            </CardContent>
          </Card>

          {/* Changer statut */}
          <Card>
            <CardHeader>
              <CardTitle>Changer le statut</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant={statut === "en_attente" ? "primary" : "outline"}
                className="w-full"
                onClick={() => handleStatutChange("en_attente")}
                disabled={isUpdating || statut === "en_attente"}
              >
                Marquer en attente
              </Button>
              <Button
                variant={statut === "traitee" ? "secondary" : "outline"}
                className="w-full"
                onClick={() => handleStatutChange("traitee")}
                disabled={isUpdating || statut === "traitee"}
              >
                Marquer traitée
              </Button>
              <Button
                variant={statut === "annulee" ? "danger" : "outline"}
                className="w-full"
                onClick={() => handleStatutChange("annulee")}
                disabled={isUpdating || statut === "annulee"}
              >
                Annuler
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

