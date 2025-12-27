"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Select } from "@/components/ui";
import { FiltresRecherche } from "@/types";

interface TriProps {
  totalResults?: number;
}

export function Tri({ totalResults }: TriProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const triActuel = (searchParams.get("tri") as FiltresRecherche["tri"]) || "recent";

  const handleChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    
    if (value === "recent") {
      params.delete("tri");
    } else {
      params.set("tri", value);
    }

    router.push(`/biens?${params.toString()}`);
  };

  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-gray-200 bg-white p-4">
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-600">
          {totalResults !== undefined
            ? `${totalResults} bien${totalResults > 1 ? "s" : ""} trouvé${totalResults > 1 ? "s" : ""}`
            : "Chargement..."}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <label htmlFor="tri" className="text-sm font-medium text-gray-700">
          Trier par :
        </label>
        <Select
          id="tri"
          value={triActuel}
          onChange={(e) => handleChange(e.target.value)}
          options={[
            { value: "recent", label: "Plus récent" },
            { value: "prix_croissant", label: "Prix croissant" },
            { value: "prix_decroissant", label: "Prix décroissant" },
            { value: "premium", label: "Premium d'abord" },
          ]}
          className="w-48"
        />
      </div>
    </div>
  );
}

