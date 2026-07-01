"use client";

import { FormEvent, useState } from "react";
import { ApiClientError, ApiEnvelope, apiClient, assertApiEnvelopeOk } from "@/lib/api";

type GiftCardStatus = "ACTIVE" | "USED" | "EXPIRED" | "CANCELLED";

type GiftCardValidationResult = {
  found: boolean;
  code?: string;
  status?: GiftCardStatus;
  balance?: number;
  currency?: string;
  expiresAt?: string | null;
  isValidForUse?: boolean;
  message?: string;
};

function formatMoney(value: number, currency: string) {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

function statusLabel(status: GiftCardStatus) {
  if (status === "ACTIVE") return "Activa";
  if (status === "USED") return "Usada";
  if (status === "EXPIRED") return "Vencida";
  return "Cancelada";
}

function statusClass(status: GiftCardStatus) {
  if (status === "ACTIVE") return "border-green-200 bg-green-50 text-green-700";
  if (status === "USED") return "border-blue-200 bg-blue-50 text-blue-700";
  if (status === "EXPIRED") return "border-yellow-200 bg-yellow-50 text-yellow-700";
  return "border-red-200 bg-red-50 text-red-700";
}

export default function GiftCardValidator() {
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<GiftCardValidationResult | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);

    try {
      const payload = await apiClient.post<ApiEnvelope<GiftCardValidationResult>>("/api/giftcards/validate", {
        code,
      });
      const validationResult = assertApiEnvelopeOk(payload, "No se pudo validar la gift card.");
      setResult(validationResult);
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "No se pudo validar la gift card en este momento.";
      setResult({ found: false, message });
    }

    setIsLoading(false);
  }

  return (
    <div className="rounded-xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
      <h3 className="text-sm font-semibold text-white">Validar Gift Card</h3>
      <p className="mt-1 text-xs text-white/80">
        Ingresa el código para revisar si está activa y su saldo disponible.
      </p>

      <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder="RET-ABC-123-XYZ"
          className="h-10 w-full rounded-md border border-white/35 bg-white/90 px-3 text-sm text-zinc-900 outline-none transition focus:border-[#a8d5b5]"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex h-10 items-center justify-center rounded-md bg-white px-4 text-sm font-semibold text-[#355241] transition-colors hover:bg-[#e7f3ec] disabled:opacity-60"
        >
          {isLoading ? "Validando..." : "Validar"}
        </button>
      </form>

      {result && (
        <div className="mt-3 rounded-lg border border-white/25 bg-white/95 p-3 text-sm text-zinc-700">
          {!result.found ? (
            <p className="text-red-600">{result.message}</p>
          ) : (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-zinc-900">{result.code}</span>
                {result.status && (
                  <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold ${statusClass(result.status)}`}>
                    {statusLabel(result.status)}
                  </span>
                )}
              </div>

              <p>
                Saldo disponible:{" "}
                <span className="font-semibold text-zinc-900">
                  {formatMoney(result.balance ?? 0, result.currency ?? "CLP")}
                </span>
              </p>

              {result.expiresAt && (
                <p>
                  Vence: {new Date(result.expiresAt).toLocaleDateString("es-CL")}
                </p>
              )}

              <p className={result.isValidForUse ? "text-green-700" : "text-zinc-600"}>
                {result.message}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
