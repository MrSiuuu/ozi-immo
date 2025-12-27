"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Media } from "@/types";

interface GaleriePhotosProps {
  medias: Media[];
  titre: string;
}

export function GaleriePhotos({ medias, titre }: GaleriePhotosProps) {
  const [imageActive, setImageActive] = useState(0);
  const photos = medias.filter((m) => m.type === "photo");
  const videos = medias.filter((m) => m.type === "video");

  // Si pas de médias, afficher un placeholder
  if (photos.length === 0 && videos.length === 0) {
    return (
      <div className="relative h-96 w-full overflow-hidden rounded-lg bg-gray-200">
        <div className="flex h-full items-center justify-center text-gray-400">
          <div className="text-center">
            <span className="text-6xl">🏠</span>
            <p className="mt-2 text-sm">Aucune photo disponible</p>
          </div>
        </div>
      </div>
    );
  }

  // Navigation clavier
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" && imageActive > 0) {
        setImageActive(imageActive - 1);
      } else if (e.key === "ArrowRight" && imageActive < photos.length - 1) {
        setImageActive(imageActive + 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [imageActive, photos.length]);

  const imageActuelle = photos[imageActive];

  return (
    <div className="space-y-4">
      {/* Image principale */}
      <div className="relative h-96 w-full overflow-hidden rounded-lg bg-gray-200">
        {imageActuelle ? (
          <Image
            src={imageActuelle.url}
            alt={`${titre} - Photo ${imageActive + 1}`}
            fill
            className="object-cover"
            sizes="100vw"
            priority={imageActive === 0}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-400">
            <span className="text-6xl">🏠</span>
          </div>
        )}

        {/* Navigation flèches */}
        {photos.length > 1 && (
          <>
            {imageActive > 0 && (
              <button
                onClick={() => setImageActive(imageActive - 1)}
                className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white transition hover:bg-black/70"
                aria-label="Photo précédente"
              >
                <svg
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </button>
            )}
            {imageActive < photos.length - 1 && (
              <button
                onClick={() => setImageActive(imageActive + 1)}
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white transition hover:bg-black/70"
                aria-label="Photo suivante"
              >
                <svg
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            )}
          </>
        )}

        {/* Compteur */}
        {photos.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/50 px-3 py-1 text-sm text-white">
            {imageActive + 1} / {photos.length}
          </div>
        )}
      </div>

      {/* Miniatures */}
      {photos.length > 1 && (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-8">
          {photos.map((photo, index) => (
            <button
              key={photo.id}
              onClick={() => setImageActive(index)}
              className={`relative h-20 overflow-hidden rounded-lg border-2 transition ${
                index === imageActive
                  ? "border-blue-600 ring-2 ring-blue-200"
                  : "border-transparent hover:border-gray-300"
              }`}
            >
              <Image
                src={photo.url}
                alt={`${titre} - Miniature ${index + 1}`}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 25vw, (max-width: 1024px) 16vw, 12vw"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}

      {/* Vidéos */}
      {videos.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Vidéos</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {videos.map((video) => (
              <div
                key={video.id}
                className="relative aspect-video overflow-hidden rounded-lg bg-gray-200"
              >
                <video
                  src={video.url}
                  controls
                  className="h-full w-full object-cover"
                >
                  Votre navigateur ne supporte pas la lecture de vidéos.
                </video>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

