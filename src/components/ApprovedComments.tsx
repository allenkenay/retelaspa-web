"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FaStar } from "react-icons/fa";
import { apiRequestFirstAvailable, assertApiEnvelopeOk } from "@/lib/api";

interface CommentDisplay {
  id: number;
  body: string;
  rating: number;
  name: string | null;
  createdAt: string;
}

type PaginatedComments = {
  data: unknown[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

function getInitials(name: string) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return initials || "CL";
}

export default function ApprovedComments() {
  const [comments, setComments] = useState<CommentDisplay[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    async function loadComments() {
      setIsLoading(true);
      try {
        const payload = await apiRequestFirstAvailable<
          CommentDisplay[] | PaginatedComments
        >(["/api/comments/approved", "/comments/approved"], {
          method: "GET",
          cache: "no-store",
        });

        const approvedComments = assertApiEnvelopeOk<
          CommentDisplay[] | PaginatedComments
        >(payload, "No se pudieron cargar los comentarios.");

        let items: CommentDisplay[] = [];
        if (Array.isArray(approvedComments)) {
          items = approvedComments;
        } else if (
          approvedComments &&
          typeof approvedComments === "object" &&
          Array.isArray(approvedComments.data)
        ) {
          items = approvedComments.data as CommentDisplay[];
        }

        setComments(items);
      } catch {
        setComments([]);
      }
      setIsLoading(false);
    }
    loadComments();
  }, []);

  const itemsPerSlide = 3;
  const totalSlides = Math.ceil(comments.length / itemsPerSlide);
  const visibleIndex = totalSlides === 0 ? 0 : current % totalSlides;

  useEffect(() => {
    if (totalSlides <= 1) return;

    const intervalId = setInterval(() => {
      setCurrent((prev) => (prev >= totalSlides - 1 ? 0 : prev + 1));
    }, 5000);

    return () => clearInterval(intervalId);
  }, [totalSlides]);

  if (isLoading || comments.length === 0) {
    return null;
  }

  const goToPrevious = () => {
    setCurrent((prev) => (prev === 0 ? totalSlides - 1 : prev - 1));
  };

  const goToNext = () => {
    setCurrent((prev) => (prev === totalSlides - 1 ? 0 : prev + 1));
  };

  const startIndex = visibleIndex * itemsPerSlide;
  const visibleComments = Array.from({ length: itemsPerSlide }, (_, offset) => {
    const index = (startIndex + offset) % comments.length;
    return comments[index];
  });

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-[#41664f] uppercase">
              Lo que dicen nuestros clientes
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-zinc-900 sm:text-4xl">
              Experiencias reales
            </h2>
            <p className="mt-3 max-w-2xl text-zinc-600">
              Aquí puedes leer los comentarios verificados de quienes ya han comprado con Retela.
            </p>
          </div>

          <Link
            href="/comentarios"
            className="inline-flex h-11 items-center justify-center rounded-md bg-[#41664f] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#355241]"
          >
            Dejar comentario
          </Link>
        </div>

        {/* Carrusel */}
        <div className="mt-8 relative">
          {/* Comentarios */}
          <div
            key={current}
            className="comments-slide-enter grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {visibleComments.map((comment, index) => {
              const name = comment.name?.trim() || "Cliente";
              const initials = getInitials(name);

              return (
                <div
                  key={`${comment.id}-${index}-${current}`}
                  className="comments-card-enter flex flex-col gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-5"
                  style={{ animationDelay: `${index * 90}ms` }}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#41664f] text-sm font-bold text-white">
                      {initials}
                    </div>
                    <p className="truncate text-sm font-semibold text-zinc-900">
                      {name}
                    </p>
                  </div>

                  {/* Calificación */}
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <FaStar
                        key={i}
                        className={`h-4 w-4 ${
                          i < comment.rating
                            ? "text-yellow-400"
                            : "text-zinc-300"
                        }`}
                      />
                    ))}
                  </div>

                  {/* Comentario */}
                  <p className="text-sm leading-relaxed text-zinc-700">
                    &ldquo;{comment.body}&rdquo;
                  </p>

                  {/* Fecha */}
                  <p className="text-xs text-zinc-500">
                    {new Date(comment.createdAt).toLocaleDateString("es-CL", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Controles de navegación */}
          {totalSlides > 1 && (
            <>
              {/* Botones prev/next */}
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

              {/* Indicadores (dots) */}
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
