"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Slide = {
  id: number;
  badge: string;
  title: string;
  description: string;
  ctaPrimary: { href: string; label: string };
  ctaSecondary: { href: string; label: string };
  backgroundClass: string;
};

const slides: Slide[] = [
  {
    id: 1,
    badge: "Ropa Americana y Europea",
    title: "Ropa reciclada con estilo y calidad",
    description:
      "Selección exclusiva de ropa americana y europea de primera calidad. Prendas cuidadosamente elegidas por su estilo, calidad y excelente estado, para darle una nueva vida a la moda que vale la pena usar ",
    ctaPrimary: { href: "#productos", label: "Ver coleccion" },
    ctaSecondary: { href: "#contacto", label: "Consultar disponibilidad" },
    backgroundClass:
      "bg-[url('/slider/1.jpeg')] bg-cover bg-center",
  },
  {
    id: 2,
    badge: "Envio A Todo Chile",
    title: "Compra Desde Casa Y Recibe En Tu Puerta",
    description:
      "Enviamos a todo Chile. Empaque seguro y seguimiento de tu compra.",
    ctaPrimary: { href: "#productos", label: "Ver opciones de envío" },
    ctaSecondary: { href: "#testimonios", label: "Leer reseñas" },
    backgroundClass:
      "bg-[url('/slider/2.jpeg')] bg-cover bg-center",
  },
  {
    id: 3,
    badge: "Aroma a nuevo comienzo",
    title: "Ropa lavada y clasificada",
    description:
      "Cada prenda pasa por un proceso de lavado y cuidado antes de llegar a tus manos. En Retela, recibes ropa limpia, fresca y lista para una nueva historia.",
    ctaPrimary: { href: "#productos", label: "Ver últimas llegadas" },
    ctaSecondary: { href: "https://www.instagram.com/retelamodacircular/", label: "Seguir en redes" },
    backgroundClass:
      "bg-[url('/slider/3.jpeg')] bg-cover bg-center",
  },
];

export default function Slider() {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) {
      return;
    }

    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [isPaused]);

  return (
    <section
      className="relative w-full overflow-hidden bg-black"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative h-[70vh] min-h-130 w-full sm:min-h-140">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 ${slide.backgroundClass} transition-opacity duration-700 ${
              index === current ? "opacity-100" : "opacity-0"
            }`}
          >
            <div className="absolute inset-0 bg-linear-to-r from-black/70 via-black/45 to-black/10" />
            <div className="relative mx-auto flex h-full max-w-7xl items-center px-6 py-16 sm:px-8 lg:px-10">
              <div className="max-w-3xl text-white">
                <span className="inline-flex rounded-full border border-white/30 bg-white/12 px-4 py-1 text-xs font-semibold tracking-[0.18em] uppercase">
                  {slide.badge}
                </span>
                <h1 className="mt-6 text-4xl leading-[1.05] font-semibold sm:text-5xl lg:text-7xl">
                  {slide.title}
                </h1>
                <p className="mt-5 max-w-xl text-sm text-white/85 sm:text-base lg:text-lg">
                  {slide.description}
                </p>
                <div className="mt-9 flex flex-wrap items-center gap-3">
                  <Link
                    href={slide.ctaPrimary.href}
                    className="inline-flex h-11 items-center rounded-md bg-white px-6 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-200"
                  >
                    {slide.ctaPrimary.label}
                  </Link>
                  <Link
                    href={slide.ctaSecondary.href}
                    target={slide.ctaSecondary.href.startsWith("http") ? "_blank" : undefined}
                    rel={slide.ctaSecondary.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="inline-flex h-11 items-center rounded-md border border-white/35 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/15"
                  >
                    {slide.ctaSecondary.label}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="absolute bottom-6 left-6 z-50 flex gap-2 sm:left-8 lg:left-10">
        <button
          type="button"
          onClick={() => setCurrent((p) => (p === 0 ? slides.length - 1 : p - 1))}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/35 bg-black/40 text-white hover:bg-black/60"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => setCurrent((p) => (p + 1) % slides.length)}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/35 bg-black/40 text-white hover:bg-black/60"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="absolute bottom-6 right-6 z-50 flex gap-1.5 sm:right-8 lg:right-10">
        {slides.map((_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setCurrent(index)}
            className={`h-2.5 rounded-full transition-all ${
              index === current ? "w-9 bg-white" : "w-2.5 bg-white/45 hover:bg-white/70"
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
