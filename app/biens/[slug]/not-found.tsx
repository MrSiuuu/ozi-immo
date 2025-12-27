import Link from "next/link";
import { Button } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="mb-4 text-6xl font-bold text-gray-900">404</h1>
        <h2 className="mb-4 text-2xl font-semibold text-gray-700">
          Bien introuvable
        </h2>
        <p className="mb-8 text-gray-600">
          Le bien que vous recherchez n'existe pas ou n'est plus disponible.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/biens">
            <Button>Voir le catalogue</Button>
          </Link>
          <Link href="/">
            <Button variant="outline">Retour à l'accueil</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

