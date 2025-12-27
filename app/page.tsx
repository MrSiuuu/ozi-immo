import Link from "next/link";
import { Button } from "@/components/ui";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm">
        <div className="container-custom mx-auto flex items-center justify-between py-4">
          <div className="text-2xl font-bold text-blue-600">OZ immo</div>
          <nav className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost">Se connecter</Button>
            </Link>
            <Link href="/signup">
              <Button>Créer un compte</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container-custom mx-auto py-16">
        <div className="text-center">
          <h1 className="mb-4 text-5xl font-bold text-gray-900">
            Trouvez votre bien immobilier idéal
          </h1>
          <p className="mb-8 text-xl text-gray-600">
            Découvrez notre sélection de biens à vendre et à louer en Côte d'Ivoire
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/biens">
              <Button size="lg">Voir le catalogue</Button>
            </Link>
            <Link href="/signup">
              <Button size="lg" variant="outline">
                Créer un compte
              </Button>
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="mt-24 grid gap-8 md:grid-cols-3">
          <div className="rounded-lg bg-white p-6 shadow-sm">
            <div className="mb-4 text-4xl">🏠</div>
            <h3 className="mb-2 text-xl font-semibold text-gray-900">Vente</h3>
            <p className="text-gray-600">
              Trouvez la maison ou l'appartement de vos rêves
            </p>
          </div>
          <div className="rounded-lg bg-white p-6 shadow-sm">
            <div className="mb-4 text-4xl">🔑</div>
            <h3 className="mb-2 text-xl font-semibold text-gray-900">Location</h3>
            <p className="text-gray-600">
              Louez un bien adapté à vos besoins
            </p>
          </div>
          <div className="rounded-lg bg-white p-6 shadow-sm">
            <div className="mb-4 text-4xl">🌴</div>
            <h3 className="mb-2 text-xl font-semibold text-gray-900">Séjour</h3>
            <p className="text-gray-600">
              Réservez pour vos vacances en Côte d'Ivoire
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-8">
        <div className="container-custom mx-auto text-center text-gray-600">
          <p>© 2024 OZ immo - Tous droits réservés</p>
        </div>
      </footer>
    </div>
  );
}
