"use client";

import { FormEvent, useEffect, useState } from "react";
import Swal from "sweetalert2";

import { ApiClientError, ApiEnvelope, apiClient, assertApiEnvelopeOk, getApiBaseUrl } from "@/lib/api";

export default function AdminRecuerdaPanel() {
  const [images, setImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionUrl, setActionUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  async function loadImages() {
    setIsLoading(true);
    setError("");

    try {
      const payload = await apiClient.get<ApiEnvelope<string[]>>("/api/admin/recuerda/images");
      const data = assertApiEnvelopeOk<unknown>(payload as ApiEnvelope<unknown>, "No se pudieron cargar las imágenes.");

      if (!Array.isArray(data)) {
        throw new Error("Formato inválido de imágenes en backend.");
      }

      setImages(data.filter((item): item is string => typeof item === "string"));
    } catch (loadError) {
      const message =
        loadError instanceof ApiClientError
          ? `Backend respondió ${loadError.status}: ${loadError.message}`
          : "No se pudieron cargar las imágenes.";
      setError(message);
    }

    setIsLoading(false);
  }

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadImages();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedFile) return;

    setIsUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("image", selectedFile);

      const response = await fetch(`${getApiBaseUrl()}/api/admin/recuerda/upload`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      const payload = (await response.json()) as ApiEnvelope<unknown>;
      assertApiEnvelopeOk(payload, "No se pudo subir la imagen.");

      setSelectedFile(null);
      await loadImages();
      await Swal.fire({
        title: "¡Subida!",
        text: "La imagen se subió correctamente.",
        icon: "success",
        confirmButtonColor: "#16a34a",
      });
    } catch (uploadError) {
      const message =
        uploadError instanceof ApiClientError
          ? uploadError.message
          : "No se pudo subir la imagen.";
      setError(message);
      await Swal.fire({
        title: "Error",
        text: message,
        icon: "error",
        confirmButtonColor: "#dc2626",
      });
    }

    setIsUploading(false);
  }

  async function handleDelete(imageUrl: string) {
    const filename = imageUrl.split("/").pop();
    if (!filename) return;

    const result = await Swal.fire({
      title: "¿Eliminar imagen?",
      text: "¿Estás seguro de eliminar esta imagen? Esta acción es irreversible.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#d1d5db",
    });

    if (!result.isConfirmed) return;

    setActionUrl(imageUrl);
    setError("");

    try {
      const payload = await apiClient.delete<ApiEnvelope<unknown>>(`/api/admin/recuerda/${filename}`);
      assertApiEnvelopeOk(payload, "No se pudo eliminar la imagen.");
      await loadImages();
      await Swal.fire({
        title: "¡Eliminada!",
        text: "La imagen fue eliminada correctamente.",
        icon: "success",
        confirmButtonColor: "#16a34a",
      });
    } catch (deleteError) {
      const message =
        deleteError instanceof ApiClientError
          ? deleteError.message
          : "No se pudo eliminar la imagen.";
      setError(message);
      await Swal.fire({
        title: "Error",
        text: message,
        icon: "error",
        confirmButtonColor: "#dc2626",
      });
    }

    setActionUrl(null);
  }

  function getFilenameFromUrl(url: string) {
    return url.split("/").pop() || url;
  }

  return (
    <section className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900">Recuerda</h2>
          <p className="mt-1 text-sm text-zinc-600">
            Gestión de imágenes de la sección Recuerda.
          </p>
        </div>
        <button
          type="button"
          onClick={loadImages}
          disabled={isLoading}
          className="inline-flex h-10 items-center rounded-md border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-60"
        >
          {isLoading ? "Actualizando..." : "Actualizar"}
        </button>
      </div>

      <form onSubmit={handleUpload} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="block text-xs font-semibold text-zinc-700">Subir nueva imagen</label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp,image/avif"
            onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
            className="mt-1 block w-full text-sm text-zinc-700 file:mr-3 file:rounded-md file:border-0 file:bg-[#41664f] file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-[#355241]"
          />
        </div>
        <button
          type="submit"
          disabled={!selectedFile || isUploading}
          className="inline-flex h-10 items-center rounded-md border border-[#41664f] bg-[#41664f] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#355241] disabled:opacity-60"
        >
          {isUploading ? "Subiendo..." : "Subir"}
        </button>
      </form>

      {error && (
        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {isLoading ? (
        <p className="mt-4 text-sm text-zinc-600">Cargando imágenes...</p>
      ) : images.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-600">No hay imágenes en la galería Recuerda.</p>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((imageUrl) => (
            <div
              key={imageUrl}
              className="rounded-xl border border-zinc-200 bg-white p-2"
            >
              <a href={imageUrl} target="_blank" rel="noopener noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageUrl}
                  alt={getFilenameFromUrl(imageUrl)}
                  className="h-64 w-full rounded-lg bg-zinc-100 object-cover sm:h-72 lg:h-80"
                />
              </a>
              <div className="mt-2 flex items-center justify-between">
                <p className="truncate text-xs text-zinc-600">{getFilenameFromUrl(imageUrl)}</p>
                <button
                  type="button"
                  onClick={() => handleDelete(imageUrl)}
                  disabled={actionUrl === imageUrl}
                  className="inline-flex h-8 items-center rounded-md bg-red-600 px-2 text-xs font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
                >
                  {actionUrl === imageUrl ? "Eliminando..." : "Eliminar"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
