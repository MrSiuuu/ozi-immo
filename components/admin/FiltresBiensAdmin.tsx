"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Input, Select, Button } from "@/components/ui";

export function FiltresBiensAdmin() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleFilter = (name: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    
    if (value === "" || value === "all") {
      params.delete(name);
    } else {
      params.set(name, value);
    }

    router.push(`/admin/biens?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const search = formData.get("search") as string;
    
    const params = new URLSearchParams(searchParams.toString());
    if (search) {
      params.set("search", search);
    } else {
      params.delete("search");
    }

    router.push(`/admin/biens?${params.toString()}`);
  };

  const resetFilters = () => {
    router.push("/admin/biens");
  };

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <form onSubmit={handleSearch} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {/* Recherche */}
          <div className="lg:col-span-2">
            <Input
              name="search"
              placeholder="Rechercher (titre, ville, quartier)..."
              defaultValue={searchParams.get("search") || ""}
            />
          </div>

          {/* Type */}
          <Select
            value={searchParams.get("type") || "all"}
            onChange={(e) => handleFilter("type", e.target.value)}
            options={[
              { value: "all", label: "Tous les types" },
              { value: "vente", label: "À vendre" },
              { value: "location", label: "À louer" },
              { value: "sejour", label: "Séjour" },
            ]}
          />

          {/* Statut */}
          <Select
            value={searchParams.get("statut") || "all"}
            onChange={(e) => handleFilter("statut", e.target.value)}
            options={[
              { value: "all", label: "Tous les statuts" },
              { value: "disponible", label: "Disponible" },
              { value: "loue", label: "Loué" },
              { value: "vendu", label: "Vendu" },
            ]}
          />

          {/* En ligne */}
          <Select
            value={searchParams.get("en_ligne") || "all"}
            onChange={(e) => handleFilter("en_ligne", e.target.value)}
            options={[
              { value: "all", label: "Tous" },
              { value: "true", label: "En ligne" },
              { value: "false", label: "Hors ligne" },
            ]}
          />
        </div>

        <div className="flex gap-2">
          <Button type="submit" variant="primary">
            Rechercher
          </Button>
          {(searchParams.get("type") ||
            searchParams.get("statut") ||
            searchParams.get("en_ligne") ||
            searchParams.get("search")) && (
            <Button type="button" variant="outline" onClick={resetFilters}>
              Réinitialiser
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}

