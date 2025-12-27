import Link from "next/link";
import Image from "next/image";
import { Bien } from "@/types";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui";
import { Card, CardContent } from "@/components/ui";

interface BienCardProps {
  bien: Bien & {
    image_principale_url?: string; // URL de l'image principale depuis la vue SQL
  };
}

export function BienCard({ bien }: BienCardProps) {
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
    <Link href={`/biens/${bien.slug}`}>
      <Card hover className="h-full overflow-hidden transition-transform hover:scale-[1.02]">
        {/* Image principale */}
        <div className="relative h-64 w-full overflow-hidden bg-gray-200">
          {bien.image_principale_url ? (
            <Image
              src={bien.image_principale_url}
              alt={bien.titre}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-gray-400">
              <span className="text-4xl">🏠</span>
            </div>
          )}
          
          {/* Badge Premium */}
          {bien.premium && (
            <div className="absolute right-2 top-2">
              <Badge variant="premium">Premium</Badge>
            </div>
          )}
          
          {/* Badge Statut */}
          <div className="absolute left-2 top-2">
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

        <CardContent className="p-4">
          {/* Type */}
          <div className="mb-2">
            <Badge variant="outline">{typeLabels[bien.type]}</Badge>
          </div>

          {/* Titre */}
          <h3 className="mb-2 line-clamp-2 text-lg font-semibold text-gray-900">
            {bien.titre}
          </h3>

          {/* Prix */}
          <div className="mb-3 text-2xl font-bold text-blue-600">
            {formatPrice(bien.prix)}
            {bien.type === "location" && (
              <span className="text-sm font-normal text-gray-600">/mois</span>
            )}
            {bien.type === "sejour" && (
              <span className="text-sm font-normal text-gray-600">/nuit</span>
            )}
          </div>

          {/* Localisation */}
          <div className="mb-3 flex items-center gap-1 text-sm text-gray-600">
            <span>📍</span>
            <span>
              {bien.quartier}, {bien.ville}
            </span>
          </div>

          {/* Caractéristiques */}
          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
            {bien.chambres > 0 && (
              <div className="flex items-center gap-1">
                <span>🛏️</span>
                <span>{bien.chambres} chambre{bien.chambres > 1 ? "s" : ""}</span>
              </div>
            )}
            {bien.pieces > 0 && (
              <div className="flex items-center gap-1">
                <span>🚪</span>
                <span>{bien.pieces} pièce{bien.pieces > 1 ? "s" : ""}</span>
              </div>
            )}
            {bien.superficie && (
              <div className="flex items-center gap-1">
                <span>📐</span>
                <span>{bien.superficie} m²</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

