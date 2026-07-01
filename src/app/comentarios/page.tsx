"use client";

import { useRef, useState } from "react";
import Swal from "sweetalert2";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { apiRequestFirstAvailable } from "@/lib/api";

export default function ComentariosPage() {
  const [state, setState] = useState<{ error?: string; success?: boolean }>({});
  const [isPending, setIsPending] = useState(false);
  const submitConfirmedRef = useRef(false);

  async function handleBeforeSubmit(event: React.FormEvent<HTMLFormElement>) {
    const formElement = event.currentTarget;

    if (submitConfirmedRef.current) {
      submitConfirmedRef.current = false;
    } else {
      event.preventDefault();

      const result = await Swal.fire({
        title: "¿Enviar comentario?",
        text: "Tu opinión será enviada para revisión antes de publicarse.",
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "Sí, enviar",
        cancelButtonText: "Cancelar",
        confirmButtonColor: "#41664f",
        cancelButtonColor: "#6b7280",
      });

      if (!result.isConfirmed) {
        return;
      }

      submitConfirmedRef.current = true;
      formElement.requestSubmit();
      return;
    }

    setIsPending(true);
    setState({});

    const formData = new FormData(formElement);

    try {
      await apiRequestFirstAvailable(
        ["/api/comments"],
        {
          method: "POST",
          body: {
            name: String(formData.get("name") ?? ""),
            email: String(formData.get("email") ?? ""),
            phone: String(formData.get("phone") ?? ""),
            rating: Number.parseInt(String(formData.get("rating") ?? "5"), 10),
            body: String(formData.get("body") ?? ""),
          },
        },
      );

      formElement.reset();
      setState({ success: true });
    } catch {
      setState({ error: "No se pudo conectar con el backend de comentarios." });
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50">
      <Navbar />

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 mb-8">
          <p className="text-xs font-semibold tracking-[0.16em] text-[#41664f] uppercase">
            Tu voz importa
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-zinc-900 sm:text-4xl">
            Comparte tu experiencia
          </h1>
          <p className="mt-3 text-zinc-600">
            Cuéntanos qué te pareció Retela Moda Circular. Tus comentarios nos ayudan a mejorar.
          </p>
        </header>

        <section className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
          <form onSubmit={handleBeforeSubmit} className="flex flex-col gap-4">
            {/* Nombre (opcional) */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="name" className="text-sm font-medium text-zinc-700">
                Nombre (opcional)
              </label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="Tu nombre"
                className="h-11 rounded-lg border border-zinc-300 px-4 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition-colors focus:border-[#41664f] focus:ring-2 focus:ring-[#41664f]/20"
              />
            </div>

            {/* Correo */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-sm font-medium text-zinc-700">
                Correo electrónico *
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="tunombre@correo.com"
                required
                className="h-11 rounded-lg border border-zinc-300 px-4 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition-colors focus:border-[#41664f] focus:ring-2 focus:ring-[#41664f]/20"
              />
            </div>

            {/* Teléfono */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="phone" className="text-sm font-medium text-zinc-700">
                Teléfono *
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="+56 9 1234 5678"
                required
                className="h-11 rounded-lg border border-zinc-300 px-4 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition-colors focus:border-[#41664f] focus:ring-2 focus:ring-[#41664f]/20"
              />
            </div>

            {/* Calificación */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="rating" className="text-sm font-medium text-zinc-700">
                Calificación
              </label>
              <select
                id="rating"
                name="rating"
                defaultValue="5"
                className="h-11 rounded-lg border border-zinc-300 px-4 text-sm text-zinc-900 outline-none transition-colors focus:border-[#41664f] focus:ring-2 focus:ring-[#41664f]/20"
              >
                <option value="5">⭐ Excelente (5)</option>
                <option value="4">⭐ Muy bueno (4)</option>
                <option value="3">⭐ Bueno (3)</option>
                <option value="2">⭐ Regular (2)</option>
                <option value="1">⭐ Malo (1)</option>
              </select>
            </div>

            {/* Comentario */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="body" className="text-sm font-medium text-zinc-700">
                Tu comentario *
              </label>
              <textarea
                id="body"
                name="body"
                placeholder="Cuéntanos tu experiencia con Retela..."
                rows={6}
                required
                className="rounded-lg border border-zinc-300 px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition-colors focus:border-[#41664f] focus:ring-2 focus:ring-[#41664f]/20"
              />
            </div>

            {/* Error/Éxito */}
            {state.error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {state.error}
              </div>
            )}
            {state.success && (
              <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-600">
                ✅ ¡Gracias! Tu comentario será revisado y publicado pronto.
              </div>
            )}

            {/* Botón */}
            <button
              type="submit"
              disabled={isPending}
              className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#41664f] text-sm font-semibold text-white transition-colors hover:bg-[#355241] disabled:opacity-60"
            >
              {isPending ? "Enviando…" : "Enviar comentario"}
            </button>
          </form>
        </section>
      </main>

      <Footer />
    </div>
  );
}
