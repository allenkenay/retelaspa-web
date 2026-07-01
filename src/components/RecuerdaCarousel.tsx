"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { apiRequestFirstAvailable } from "@/lib/api";

type ImagesResponse = string[] | { images?: string[]; data?: string[] };

function normalizeImages(payload: ImagesResponse): string[] {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(payload.images)) {
    return payload.images;
  }

  if (Array.isArray(payload.data)) {
    return payload.data;
  }

  return [];
}

export default function RecuerdaCarousel() {
  const [images, setImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    async function loadImages() {
      setIsLoading(true);
      try {
        const payload = await apiRequestFirstAvailable<ImagesResponse>([
          "/api/recuerda/images",
          "/api/recuerda",
          "/recuerda/images",
          "/recuerda",
        ]);
        setImages(normalizeImages(payload));
      } catch {
        setImages([]);
      }
      setIsLoading(false);
    }

    loadImages();
  }, []);

  const itemsPerSlide = 3;
  const totalSlides = Math.ceil(images.length / itemsPerSlide);
  const visibleIndex = totalSlides === 0 ? 0 : current % totalSlides;

  useEffect(() => {
    if (totalSlides <= 1) return;

    const intervalId = setInterval(() => {
      setCurrent((prev) => (prev >= totalSlides - 1 ? 0 : prev + 1));
    }, 10000);

    return () => clearInterval(intervalId);
  }, [totalSlides]);

  if (isLoading || images.length === 0) {
    return null;
  }

  const goToPrevious = () => {
    setCurrent((prev) => (prev === 0 ? totalSlides - 1 : prev - 1));
  };

  const goToNext = () => {
    setCurrent((prev) => (prev === totalSlides - 1 ? 0 : prev + 1));
  };

  const startIndex = visibleIndex * itemsPerSlide;
  const visibleImages = Array.from({ length: itemsPerSlide }, (_, offset) => {
    const index = (startIndex + offset) % images.length;
    return images[index];
  });

  return (
    <section className="mx-auto mt-8 w-full max-w-7xl px-4 pb-14 sm:mt-10 sm:px-6 sm:pb-16 lg:mt-12 lg:px-8">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 lg:p-10">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-[#41664f] uppercase">
            Recuerda
          </p>
          <h2 className="mt-2 text-3xl font-semibold text-zinc-900 sm:text-4xl">
            Momentos de la comunidad
          </h2>
          <p className="mt-3 max-w-2xl text-zinc-600">
            Imágenes compartidas para mantener viva la historia de Retela Moda Circular.
          </p>
        </div>

        <div className="mt-8">
          <div
            key={current}
            className="recuerda-fade-slide grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {visibleImages.map((imageUrl, index) => (
              <article
                key={`${imageUrl}-${index}-${current}`}
                className="recuerda-fade-card overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50"
                style={{ animationDelay: `${index * 130}ms` }}
              >
                <div className="relative aspect-4/5 w-full">
                  <Image
                    src={imageUrl}
                    alt="Imagen de Recuerda"
                    fill
                    className="object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                </div>
              </article>
            ))}
          </div>

          {totalSlides > 1 && (
            <>
              <div className="mt-5 flex items-center justify-between px-1 sm:px-2">
                <button
                  onClick={goToPrevious}
                  type="button"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-300 bg-white text-zinc-700 transition-colors hover:bg-zinc-50"
                  aria-label="Anterior"
                >
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                </button>

                <button
                  onClick={goToNext}
                  type="button"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-300 bg-white text-zinc-700 transition-colors hover:bg-zinc-50"
                  aria-label="Siguiente"
                >
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </button>
              </div>

              <div className="mt-6 flex justify-center gap-2">
                {Array.from({ length: totalSlides }).map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrent(index)}
                    type="button"
                    className={`h-2 rounded-full transition-all ${
                      index === visibleIndex
                        ? "w-8 bg-[#41664f]"
                        : "w-2 bg-zinc-300 hover:bg-zinc-400"
                    }`}
                    aria-label={`Ir a diapositiva ${index + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
