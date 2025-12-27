"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Media } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { Button, Input } from "@/components/ui";
import { uploadMedia, deleteMedia, updateMediaOrder } from "@/app/actions/medias";
import { useRouter } from "next/navigation";

interface GestionMediasProps {
  bienId: string;
  medias: Media[];
}

export function GestionMedias({ bienId, medias: initialMedias }: GestionMediasProps) {
  const router = useRouter();
  const [medias, setMedias] = useState<Media[]>(initialMedias);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMedias(initialMedias);
  }, [initialMedias]);

  const photos = medias.filter((m) => m.type === "photo").sort((a, b) => a.ordre - b.ordre);
  const videos = medias.filter((m) => m.type === "video");

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: "photo" | "video") => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validation
    if (type === "photo" && !file.type.startsWith("image/")) {
      setError("Veuillez sélectionner une image");
      return;
    }

    if (type === "video" && !file.type.startsWith("video/")) {
      setError("Veuillez sélectionner une vidéo");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Le fichier ne doit pas dépasser 10 MB");
      return;
    }

    setUploading(true);
    setError(null);

    // Déterminer l'ordre
    const maxOrdre = type === "photo" 
      ? Math.max(...photos.map(p => p.ordre), -1)
      : Math.max(...videos.map(v => v.ordre), -1);
    const ordre = maxOrdre + 1;

    const { data, error } = await uploadMedia(bienId, file, type, ordre);

    setUploading(false);

    if (error) {
      setError(error);
    } else if (data) {
      setMedias([...medias, data]);
      router.refresh();
    }

    // Reset input
    e.target.value = "";
  };

  const handleDelete = async (mediaId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce média ?")) {
      return;
    }

    setDeletingId(mediaId);
    setError(null);

    const { error } = await deleteMedia(mediaId, bienId);

    setDeletingId(null);

    if (error) {
      setError(error);
    } else {
      setMedias(medias.filter((m) => m.id !== mediaId));
      router.refresh();
    }
  };

  const handleOrderChange = async (mediaId: string, newOrdre: number) => {
    const mediaOrders = photos.map((p, index) => ({
      id: p.id,
      ordre: p.id === mediaId ? newOrdre : index,
    }));

    const { error } = await updateMediaOrder(bienId, mediaOrders);

    if (error) {
      setError(error);
    } else {
      router.refresh();
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Gestion des médias</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Photos */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold">Photos ({photos.length}/10)</h3>
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload(e, "photo")}
                disabled={uploading || photos.length >= 10}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploading || photos.length >= 10}
                onClick={() => {}}
              >
                {uploading ? "Upload..." : photos.length >= 10 ? "Maximum atteint" : "+ Ajouter photo"}
              </Button>
            </label>
          </div>

          {photos.length === 0 ? (
            <p className="text-sm text-gray-500">Aucune photo</p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {photos.map((photo, index) => (
                <div key={photo.id} className="relative group">
                  <div className="relative aspect-square overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
                    <Image
                      src={photo.url}
                      alt={`Photo ${index + 1}`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    />
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <Input
                      type="number"
                      value={photo.ordre}
                      onChange={(e) =>
                        handleOrderChange(photo.id, Number(e.target.value))
                      }
                      className="h-8 w-16 text-xs"
                      min={0}
                    />
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(photo.id)}
                      disabled={deletingId === photo.id}
                    >
                      {deletingId === photo.id ? "..." : "×"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Vidéos */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold">Vidéos ({videos.length}/1)</h3>
            <label className="cursor-pointer">
              <input
                type="file"
                accept="video/*"
                onChange={(e) => handleFileUpload(e, "video")}
                disabled={uploading || videos.length >= 1}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploading || videos.length >= 1}
                onClick={() => {}}
              >
                {uploading ? "Upload..." : videos.length >= 1 ? "Maximum atteint" : "+ Ajouter vidéo"}
              </Button>
            </label>
          </div>

          {videos.length === 0 ? (
            <p className="text-sm text-gray-500">Aucune vidéo</p>
          ) : (
            <div className="space-y-4">
              {videos.map((video) => (
                <div key={video.id} className="relative">
                  <div className="relative aspect-video overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
                    <video src={video.url} controls className="h-full w-full object-cover" />
                  </div>
                  <div className="mt-2">
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(video.id)}
                      disabled={deletingId === video.id}
                    >
                      {deletingId === video.id ? "Suppression..." : "Supprimer la vidéo"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

