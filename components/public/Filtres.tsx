"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Input, Select, Button } from "@/components/ui";
import { FiltresRecherche } from "@/types";

interface FiltresProps {
  villes: string[];
  quartiers: string[];
}

export function Filtres({ villes, quartiers }: FiltresProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [filtres, setFiltres] = useState<FiltresRecherche>({
    type: (searchParams.get("type") as FiltresRecherche["type"]) || undefined,
    ville: searchParams.get("ville") || undefined,
    quartier: searchParams.get("quartier") || undefined,
    prix_min: searchParams.get("prix_min") ? Number(searchParams.get("prix_min")) : undefined,
    prix_max: searchParams.get("prix_max") ? Number(searchParams.get("prix_max")) : undefined,
    chambres: searchParams.get("chambres") ? Number(searchParams.get("chambres")) : undefined,
    superficie_min: searchParams.get("superficie_min") ? Number(searchParams.get("superficie_min")) : undefined,
    premium: searchParams.get("premium") === "true",
    tri: (searchParams.get("tri") as FiltresRecherche["tri"]) || "recent",
  });

  const [quartiersFiltres, setQuartiersFiltres] = useState<string[]>(quartiers);
  const [isExpanded, setIsExpanded] = useState(false);

  // Filtrer les quartiers selon la ville sélectionnée
  useEffect(() => {
    if (filtres.ville) {
      fetch(`/api/quartiers?ville=${encodeURIComponent(filtres.ville)}`)
        .then((res) => res.json())
        .then(({ data }) => {
          setQuartiersFiltres(data || []);
        })
        .catch(() => {
          setQuartiersFiltres([]);
        });
    } else {
      setQuartiersFiltres(quartiers);
    }
  }, [filtres.ville, quartiers]);

  const handleChange = (name: keyof FiltresRecherche, value: any) => {
    setFiltres((prev) => ({ ...prev, [name]: value || undefined }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters();
  };

  const applyFilters = () => {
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
    
    router.push(`/biens?${params.toString()}`);
  };

  const resetFilters = () => {
    setFiltres({
      type: undefined,
      ville: undefined,
      quartier: undefined,
      prix_min: undefined,
      prix_max: undefined,
      chambres: undefined,
      superficie_min: undefined,
      premium: false,
      tri: "recent",
    });
    router.push("/biens");
  };

  const hasActiveFilters = 
    filtres.type ||
    filtres.ville ||
    filtres.quartier ||
    filtres.prix_min ||
    filtres.prix_max ||
    filtres.chambres ||
    filtres.superficie_min ||
    filtres.premium ||
    (filtres.tri && filtres.tri !== "recent");

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Filtres principaux (toujours visibles) */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Type */}
          <Select
            label="Type"
            value={filtres.type || ""}
            onChange={(e) => handleChange("type", e.target.value || undefined)}
            options={[
              { value: "", label: "Tous les types" },
              { value: "vente", label: "À vendre" },
              { value: "location", label: "À louer" },
              { value: "sejour", label: "Séjour" },
            ]}
          />

          {/* Ville */}
          <Select
            label="Ville"
            value={filtres.ville || ""}
            onChange={(e) => {
              handleChange("ville", e.target.value || undefined);
              handleChange("quartier", undefined); // Reset quartier si ville change
            }}
            options={[
              { value: "", label: "Toutes les villes" },
              ...villes.map((ville) => ({ value: ville, label: ville })),
            ]}
          />

          {/* Quartier */}
          <Select
            label="Quartier"
            value={filtres.quartier || ""}
            onChange={(e) => handleChange("quartier", e.target.value || undefined)}
            disabled={!filtres.ville}
            options={[
              { value: "", label: "Tous les quartiers" },
              ...quartiersFiltres.map((quartier) => ({
                value: quartier,
                label: quartier,
              })),
            ]}
          />

          {/* Chambres */}
          <Select
            label="Chambres"
            value={filtres.chambres?.toString() || ""}
            onChange={(e) =>
              handleChange("chambres", e.target.value ? Number(e.target.value) : undefined)
            }
            options={[
              { value: "", label: "Toutes" },
              { value: "1", label: "1 chambre" },
              { value: "2", label: "2 chambres" },
              { value: "3", label: "3 chambres" },
              { value: "4", label: "4 chambres" },
              { value: "5", label: "5+ chambres" },
            ]}
          />
        </div>

        {/* Filtres avancés (expandables) */}
        {isExpanded && (
          <div className="grid gap-4 border-t border-gray-200 pt-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Prix min */}
            <Input
              type="number"
              label="Prix min (FCFA)"
              value={filtres.prix_min?.toString() || ""}
              onChange={(e) =>
                handleChange("prix_min", e.target.value ? Number(e.target.value) : undefined)
              }
              placeholder="0"
              min={0}
            />

            {/* Prix max */}
            <Input
              type="number"
              label="Prix max (FCFA)"
              value={filtres.prix_max?.toString() || ""}
              onChange={(e) =>
                handleChange("prix_max", e.target.value ? Number(e.target.value) : undefined)
              }
              placeholder="Aucune limite"
              min={0}
            />

            {/* Superficie min */}
            <Input
              type="number"
              label="Superficie min (m²)"
              value={filtres.superficie_min?.toString() || ""}
              onChange={(e) =>
                handleChange(
                  "superficie_min",
                  e.target.value ? Number(e.target.value) : undefined
                )
              }
              placeholder="0"
              min={0}
            />

            {/* Premium */}
            <div className="flex items-end">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={filtres.premium || false}
                  onChange={(e) => handleChange("premium", e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">
                  Premium uniquement
                </span>
              </label>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-2">
            <Button type="submit" variant="primary">
              Appliquer les filtres
            </Button>
            {hasActiveFilters && (
              <Button type="button" variant="outline" onClick={resetFilters}>
                Réinitialiser
              </Button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-sm text-blue-600 hover:text-blue-700"
          >
            {isExpanded ? "Moins de filtres" : "Plus de filtres"}
          </button>
        </div>
      </form>
    </div>
  );
}

