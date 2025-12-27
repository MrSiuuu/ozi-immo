"use client";

import Link from "next/link";
import { Bien } from "@/types";
import { formatPrice, formatDate } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui";
import { Badge, Button } from "@/components/ui";
import { deleteBien } from "@/app/actions/biens";
import { useState } from "react";
import { useRouter } from "next/navigation";

interface BiensListAdminProps {
  biens: Bien[];
}

export function BiensListAdmin({ biens }: BiensListAdminProps) {
  const router = useRouter();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (confirmDelete !== id) {
      setConfirmDelete(id);
      return;
    }

    setDeletingId(id);
    const { error } = await deleteBien(id);
    setDeletingId(null);
    setConfirmDelete(null);

    if (error) {
      alert(`Erreur : ${error}`);
    } else {
      router.refresh();
    }
  };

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

  if (biens.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-12">
            <div className="mb-4 text-6xl">🏠</div>
            <h2 className="mb-2 text-xl font-semibold text-gray-900">
              Aucun bien
            </h2>
            <p className="mb-6 text-gray-600">
              Commencez par créer votre premier bien immobilier.
            </p>
            <Link href="/admin/biens/nouveau">
              <Button>Créer un bien</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {biens.map((bien) => (
        <Card key={bien.id} hover>
          <CardContent className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="mb-2 flex items-start justify-between">
                  <div>
                    <h3 className="mb-1 text-lg font-semibold text-gray-900">
                      {bien.titre}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {bien.quartier}, {bien.ville}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-blue-600">
                      {formatPrice(bien.prix)}
                    </div>
                  </div>
                </div>

                <div className="mb-3 flex flex-wrap gap-2">
                  <Badge variant="outline">{typeLabels[bien.type]}</Badge>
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
                  {bien.premium && <Badge variant="premium">Premium</Badge>}
                  {bien.en_ligne ? (
                    <Badge variant="success">En ligne</Badge>
                  ) : (
                    <Badge variant="secondary">Hors ligne</Badge>
                  )}
                </div>

                <div className="mb-2 flex flex-wrap gap-4 text-sm text-gray-600">
                  <span>🛏️ {bien.chambres} ch.</span>
                  <span>🚪 {bien.pieces} pièces</span>
                  {bien.superficie && <span>📐 {bien.superficie} m²</span>}
                </div>

                <p className="text-xs text-gray-500">
                  Créé le {formatDate(bien.created_at)}
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <Link href={`/admin/biens/${bien.id}/modifier`}>
                  <Button variant="outline" size="sm">
                    Modifier
                  </Button>
                </Link>
                <Link href={`/biens/${bien.slug}`} target="_blank">
                  <Button variant="ghost" size="sm">
                    Voir
                  </Button>
                </Link>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(bien.id)}
                  disabled={deletingId === bien.id}
                  isLoading={deletingId === bien.id}
                >
                  {confirmDelete === bien.id ? "Confirmer ?" : "Supprimer"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

