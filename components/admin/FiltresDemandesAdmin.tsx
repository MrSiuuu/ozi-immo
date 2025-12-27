"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Select, Button } from "@/components/ui";

export function FiltresDemandesAdmin() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleFilter = (name: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    
    if (value === "" || value === "all") {
      params.delete(name);
    } else {
      params.set(name, value);
    }

    router.push(`/admin/demandes?${params.toString()}`);
  };

  const resetFilters = () => {
    router.push("/admin/demandes");
  };

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex-1 min-w-[200px]">
          <Select
            label="Type"
            value={searchParams.get("type") || "all"}
            onChange={(e) => handleFilter("type", e.target.value)}
            options={[
              { value: "all", label: "Tous les types" },
              { value: "visite", label: "Visite" },
              { value: "reservation", label: "Réservation" },
              { value: "candidature", label: "Candidature" },
            ]}
          />
        </div>

        <div className="flex-1 min-w-[200px]">
          <Select
            label="Statut"
            value={searchParams.get("statut") || "all"}
            onChange={(e) => handleFilter("statut", e.target.value)}
            options={[
              { value: "all", label: "Tous les statuts" },
              { value: "en_attente", label: "En attente" },
              { value: "traitee", label: "Traitée" },
              { value: "annulee", label: "Annulée" },
            ]}
          />
        </div>

        {(searchParams.get("type") || searchParams.get("statut")) && (
          <Button type="button" variant="outline" onClick={resetFilters}>
            Réinitialiser
          </Button>
        )}
      </div>
    </div>
  );
}

