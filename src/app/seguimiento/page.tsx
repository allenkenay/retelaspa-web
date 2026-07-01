"use client";

import { useState } from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

type Carrier = {
  id: string;
  name: string;
  logo: string;
  buildUrl: (code: string) => string;
};

const carriers: Carrier[] = [
  {
    id: "starken",
    name: "Starken",
    logo: "S",
    buildUrl: (code) => `https://www.starken.cl/seguimiento?codigo=${encodeURIComponent(code)}`,
  },
  {
    id: "blueexpress",
    name: "Blue Express",
    logo: "B",
    buildUrl: (code) =>
      `https://www.blue.cl/enviar/seguimiento?n_seguimiento=${encodeURIComponent(code)}`,
  },
];

export default function SeguimientoPage() {
  const [selectedCarrier, setSelectedCarrier] = useState<string>("starken");
  const [trackingCode, setTrackingCode] = useState("");
  const [error, setError] = useState("");

  const carrier = carriers.find((c) => c.id === selectedCarrier)!;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const code = trackingCode.trim();
    if (!code) {
      setError("Ingresa tu número de seguimiento.");
      return;
    }
    setError("");
    window.open(carrier.buildUrl(code), "_blank", "noopener,noreferrer");
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50">
      <Navbar />

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
          <p className="text-xs font-semibold tracking-[0.16em] text-[#41664f] uppercase">
            Rastrea tu pedido
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-zinc-900 sm:text-4xl">
            Seguimiento de envío
          </h1>
          <p className="mt-3 text-zinc-600">
            Selecciona tu transportista, ingresa el número de seguimiento y abre
            el rastreo en el sitio oficial.
          </p>
        </header>

        <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">

            {/* Carrier selector */}
            <fieldset>
              <legend className="mb-3 text-sm font-semibold text-zinc-700">
                Transportista
              </legend>
              <div className="grid grid-cols-2 gap-3">
                {carriers.map((c) => (
                  <label
                    key={c.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors ${
                      selectedCarrier === c.id
                        ? "border-[#41664f] bg-[#edf5f0] text-[#41664f]"
                        : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="carrier"
                      value={c.id}
                      checked={selectedCarrier === c.id}
                      onChange={() => setSelectedCarrier(c.id)}
                      className="sr-only"
                    />
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                        selectedCarrier === c.id
                          ? "bg-[#41664f] text-white"
                          : "bg-zinc-200 text-zinc-600"
                      }`}
                    >
                      {c.logo}
                    </span>
                    <span className="text-sm font-semibold">{c.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {/* Tracking number */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="tracking-code"
                className="text-sm font-semibold text-zinc-700"
              >
                Número de seguimiento
              </label>
              <input
                id="tracking-code"
                type="text"
                inputMode="numeric"
                placeholder="Ej: 269494085"
                value={trackingCode}
                onChange={(e) => {
                  setTrackingCode(e.target.value);
                  if (error) setError("");
                }}
                className={`h-11 rounded-lg border px-4 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition-colors focus:ring-2 focus:ring-[#41664f]/30 ${
                  error ? "border-red-400 focus:border-red-400" : "border-zinc-300 focus:border-[#41664f]"
                }`}
              />
              {error && (
                <p className="text-xs text-red-500">{error}</p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#41664f] text-sm font-semibold text-white transition-colors hover:bg-[#355241] disabled:opacity-50"
              disabled={!trackingCode.trim()}
            >
              Rastrear en {carrier.name}
            </button>
          </form>
        </section>

        <p className="mt-4 text-center text-xs text-zinc-500">
          El seguimiento se abre en el sitio oficial del transportista.
        </p>
      </main>

      <Footer />
    </div>
  );
}
