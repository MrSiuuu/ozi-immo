import { Bien } from "@/types";
import { BienCard } from "./BienCard";

interface BiensListProps {
  biens: (Bien & { image_principale_url?: string })[];
  isLoading?: boolean;
}

export function BiensList({ biens, isLoading }: BiensListProps) {
  if (isLoading) {
    return <BiensListSkeleton />;
  }

  if (biens.length === 0) {
    return (
      <div className="py-12 text-center">
        <div className="mb-4 text-6xl">🔍</div>
        <h3 className="mb-2 text-xl font-semibold text-gray-900">
          Aucun bien trouvé
        </h3>
        <p className="text-gray-600">
          Essayez de modifier vos critères de recherche
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {biens.map((bien) => (
        <BienCard key={bien.id} bien={bien} />
      ))}
    </div>
  );
}

function BiensListSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className="h-96 animate-pulse rounded-lg border border-gray-200 bg-gray-100"
        >
          <div className="h-64 bg-gray-200" />
          <div className="p-4">
            <div className="mb-2 h-4 w-20 rounded bg-gray-200" />
            <div className="mb-2 h-6 w-3/4 rounded bg-gray-200" />
            <div className="mb-3 h-8 w-1/2 rounded bg-gray-200" />
            <div className="mb-3 h-4 w-2/3 rounded bg-gray-200" />
            <div className="flex gap-4">
              <div className="h-4 w-16 rounded bg-gray-200" />
              <div className="h-4 w-16 rounded bg-gray-200" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

