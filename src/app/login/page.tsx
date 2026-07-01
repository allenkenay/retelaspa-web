"use client";

import { FormEvent, Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ApiClientError, ApiEnvelope, apiClient, assertApiEnvelopeOk, getApiBaseUrl } from "@/lib/api";

type AuthUser = {
  id: number;
  name: string;
  email: string;
  role: string;
};

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [debugError, setDebugError] = useState("");
  const loginEndpoint = `${getApiBaseUrl()}/api/auth/login`;

  function isBackendOfflineError(error: unknown) {
    if (!(error instanceof Error)) {
      return false;
    }

    const msg = error.message.toLowerCase();
    return (
      msg.includes("failed to fetch") ||
      msg.includes("networkerror") ||
      msg.includes("err_connection_refused")
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setDebugError("");
    setIsSubmitting(true);

    try {
      const payload = await apiClient.post<ApiEnvelope<AuthUser>>("/api/auth/login", {
        email: email.trim(),
        password,
      });
      assertApiEnvelopeOk(payload, "No se pudo autenticar. Verifica tus credenciales.");

      const from = searchParams.get("from");
      const destination = from && from.startsWith("/") ? from : "/admin";
      router.replace(destination);
      router.refresh();
    } catch (loginError) {
      if (loginError instanceof ApiClientError) {
        setError(loginError.message || "No se pudo autenticar. Verifica tus credenciales.");
        setDebugError(`status=${loginError.status} endpoint=${loginEndpoint} message=${loginError.message}`);
      } else if (isBackendOfflineError(loginError)) {
        setError("No hay conexion con el backend. Verifica que este levantado en http://localhost:4000.");
        const technicalMessage =
          loginError instanceof Error ? loginError.message : "Error desconocido en cliente.";
        setDebugError(`endpoint=${loginEndpoint} error=${technicalMessage}`);
      } else {
        setError("No se pudo conectar con el backend de autenticacion.");
        const technicalMessage =
          loginError instanceof Error ? loginError.message : "Error desconocido en cliente.";
        setDebugError(`endpoint=${loginEndpoint} error=${technicalMessage}`);
      }
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Link href="/" aria-label="Ir al inicio">
            <Image
              src="/logo.png"
              alt="Retela Moda Circular"
              width={140}
              height={48}
              className="h-12 w-auto object-contain"
              priority
            />
          </Link>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-semibold text-zinc-900">Iniciar sesión</h1>

          <form onSubmit={handleSubmit} className="mt-6 space-y-3">
            <div>
              <label htmlFor="email" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Correo
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="h-11 w-full rounded-lg border border-zinc-300 px-3 text-sm text-zinc-800 outline-none transition focus:border-[#41664f]"
                placeholder="admin@retelamodacircular.cl"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1 block text-xs font-semibold uppercase tracking-wide text-zinc-500">
                Contraseña
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="h-11 w-full rounded-lg border border-zinc-300 px-3 text-sm text-zinc-800 outline-none transition focus:border-[#41664f]"
                placeholder="Tu contraseña"
              />
            </div>

            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}

            {debugError && process.env.NODE_ENV !== "production" && (
              <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 break-all">
                Debug: {debugError}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#41664f] text-sm font-semibold text-white transition-colors hover:bg-[#355241] disabled:opacity-60"
            >
              {isSubmitting ? "Validando..." : "Ingresar"}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-zinc-400">
          <Link href="/" className="hover:text-zinc-600 transition-colors">
            ← Volver al sitio
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4">
          <p className="text-sm text-zinc-600">Cargando login...</p>
        </div>
      }
    >
      <LoginPageContent />
    </Suspense>
  );
}
