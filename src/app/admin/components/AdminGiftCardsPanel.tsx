"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";

import { ApiClientError, ApiEnvelope, apiClient, assertApiEnvelopeOk } from "@/lib/api";

type GiftCardStatus = "ACTIVE" | "USED" | "EXPIRED" | "CANCELLED";

type GiftCard = {
  id: number;
  code: string;
  initialAmount: number;
  balance: number;
  currency: string;
  status: GiftCardStatus;
  recipientName: string | null;
  recipientEmail: string | null;
  message: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
};

type GiftCardTransaction = {
  id: number;
  type: "ISSUE" | "REDEEM" | "ADJUST" | "CANCEL";
  amount: number;
  note: string | null;
  orderRef: string | null;
  createdById: number | null;
  createdAt: string;
};

type PaginatedGiftCards = {
  data: unknown[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

function normalizeGiftCard(value: unknown): GiftCard | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const raw = value as Record<string, unknown>;
  const rawId = raw.id;
  const id =
    typeof rawId === "number"
      ? rawId
      : typeof rawId === "string"
        ? Number.parseInt(rawId, 10)
        : Number.NaN;

  if (!Number.isFinite(id)) {
    return null;
  }

  return {
    id,
    code: String(raw.code ?? ""),
    initialAmount: Number(raw.initial_amount ?? raw.initialAmount ?? 0),
    balance: Number(raw.balance ?? 0),
    currency: String(raw.currency ?? "CLP"),
    status: String(raw.status ?? "ACTIVE") as GiftCardStatus,
    recipientName: raw.recipient_name ? String(raw.recipient_name) : raw.recipientName ? String(raw.recipientName) : null,
    recipientEmail: raw.recipient_email ? String(raw.recipient_email) : raw.recipientEmail ? String(raw.recipientEmail) : null,
    message: raw.message ? String(raw.message) : null,
    expiresAt: raw.expires_at ? String(raw.expires_at) : raw.expiresAt ? String(raw.expiresAt) : null,
    createdAt: String(raw.created_at ?? raw.createdAt ?? ""),
    updatedAt: String(raw.updated_at ?? raw.updatedAt ?? ""),
  };
}

function normalizeTransaction(value: unknown): GiftCardTransaction | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const raw = value as Record<string, unknown>;
  const rawId = raw.id;
  const id =
    typeof rawId === "number"
      ? rawId
      : typeof rawId === "string"
        ? Number.parseInt(rawId, 10)
        : Number.NaN;

  if (!Number.isFinite(id)) {
    return null;
  }

  return {
    id,
    type: String(raw.type ?? "ISSUE") as GiftCardTransaction["type"],
    amount: Number(raw.amount ?? 0),
    note: raw.note ? String(raw.note) : null,
    orderRef: raw.orderRef ? String(raw.orderRef) : raw.order_ref ? String(raw.order_ref) : null,
    createdById: raw.createdById ? Number(raw.createdById) : raw.created_by_id ? Number(raw.created_by_id) : null,
    createdAt: String(raw.createdAt ?? raw.created_at ?? ""),
  };
}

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

function isValidStatusForActions(status: GiftCardStatus, balance: number) {
  return status === "ACTIVE" && balance > 0;
}

function generateGiftCardCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const segment = (length: number) =>
    Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return `RET-${segment(3)}-${segment(3)}-${segment(3)}`;
}

export default function AdminGiftCardsPanel() {
  const [giftCards, setGiftCards] = useState<GiftCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [createForm, setCreateForm] = useState({
    code: "",
    initialAmount: "",
    currency: "CLP",
    recipientName: "",
    recipientEmail: "",
    message: "",
    expiresAt: "",
  });

  const [redeemOpen, setRedeemOpen] = useState(false);
  const [redeemCard, setRedeemCard] = useState<GiftCard | null>(null);
  const [redeemLoading, setRedeemLoading] = useState(false);
  const [redeemForm, setRedeemForm] = useState({ amount: "", note: "", orderRef: "" });

  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyCard, setHistoryCard] = useState<GiftCard | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [history, setHistory] = useState<GiftCardTransaction[]>([]);

  async function loadGiftCards(targetPage = page) {
    setIsLoading(true);
    setError("");

    try {
      const payload = await apiClient.get<ApiEnvelope<PaginatedGiftCards>>(
        `/api/admin/giftcards?page=${targetPage}&limit=${limit}`
      );
      const data = assertApiEnvelopeOk<unknown>(
        payload as ApiEnvelope<unknown>,
        "No se pudieron cargar las gift cards."
      );

      if (!data || typeof data !== "object" || !Array.isArray((data as PaginatedGiftCards).data)) {
        throw new Error("Formato inválido de gift cards en backend.");
      }

      const paginated = data as PaginatedGiftCards;
      const normalized = paginated.data
        .map((item) => normalizeGiftCard(item))
        .filter((item): item is GiftCard => item !== null);

      setGiftCards(normalized);
      setTotalPages(paginated.totalPages || 1);
      if (targetPage > (paginated.totalPages || 1)) {
        setPage(Math.max(1, paginated.totalPages || 1));
      }
    } catch (loadError) {
      const message =
        loadError instanceof ApiClientError
          ? `Backend respondió ${loadError.status}: ${loadError.message}`
          : "No se pudieron cargar las gift cards.";
      setError(message);
    }

    setIsLoading(false);
  }

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadGiftCards();
    }, 0);

    return () => window.clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredCards = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return giftCards;

    return giftCards.filter((card) => {
      return [card.code, card.recipientName, card.recipientEmail, card.message]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [giftCards, query]);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreateLoading(true);
    setError("");

    try {
      const body = {
        code: createForm.code.trim(),
        initialAmount: Number(createForm.initialAmount),
        currency: createForm.currency.trim() || "CLP",
        recipientName: createForm.recipientName.trim() || undefined,
        recipientEmail: createForm.recipientEmail.trim() || undefined,
        message: createForm.message.trim() || undefined,
        expiresAt: createForm.expiresAt ? new Date(createForm.expiresAt).toISOString() : undefined,
      };

      const payload = await apiClient.post<ApiEnvelope<unknown>>("/api/admin/giftcards", body);
      assertApiEnvelopeOk(payload, "No se pudo crear la gift card.");

      setCreateOpen(false);
      setCreateForm({
        code: "",
        initialAmount: "",
        currency: "CLP",
        recipientName: "",
        recipientEmail: "",
        message: "",
        expiresAt: "",
      });
      await loadGiftCards(page);
      await Swal.fire({
        title: "¡Creada!",
        text: "La gift card fue creada correctamente.",
        icon: "success",
        confirmButtonColor: "#16a34a",
      });
    } catch (createError) {
      const message =
        createError instanceof ApiClientError
          ? createError.message
          : "No se pudo crear la gift card.";
      setError(message);
      await Swal.fire({
        title: "Error",
        text: message,
        icon: "error",
        confirmButtonColor: "#dc2626",
      });
    }

    setCreateLoading(false);
  }

  async function handleRedeem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!redeemCard) return;

    setRedeemLoading(true);
    setError("");

    try {
      const body = {
        amount: Number(redeemForm.amount),
        note: redeemForm.note.trim() || undefined,
        orderRef: redeemForm.orderRef.trim() || undefined,
      };

      const payload = await apiClient.post<ApiEnvelope<unknown>>(
        `/api/admin/giftcards/${redeemCard.id}/redeem`,
        body
      );
      assertApiEnvelopeOk(payload, "No se pudo cargar el consumo a la gift card.");

      setRedeemOpen(false);
      setRedeemCard(null);
      setRedeemForm({ amount: "", note: "", orderRef: "" });
      await loadGiftCards(page);
      await Swal.fire({
        title: "¡Redimida!",
        text: "El saldo fue descontado correctamente.",
        icon: "success",
        confirmButtonColor: "#16a34a",
      });
    } catch (redeemError) {
      const message =
        redeemError instanceof ApiClientError
          ? redeemError.message
          : "No se pudo cargar el consumo a la gift card.";
      setError(message);
      await Swal.fire({
        title: "Error",
        text: message,
        icon: "error",
        confirmButtonColor: "#dc2626",
      });
    }

    setRedeemLoading(false);
  }

  async function handleCancel(card: GiftCard) {
    const result = await Swal.fire({
      title: "¿Cancelar gift card?",
      text: `¿Estás seguro de cancelar la gift card ${card.code}? Esta acción es irreversible.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, cancelar",
      cancelButtonText: "No",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#d1d5db",
    });

    if (!result.isConfirmed) return;

    setActionId(card.id);
    setError("");

    try {
      const payload = await apiClient.post<ApiEnvelope<unknown>>(`/api/admin/giftcards/${card.id}/cancel`);
      assertApiEnvelopeOk(payload, "No se pudo cancelar la gift card.");
      await loadGiftCards(page);
      await Swal.fire({
        title: "¡Cancelada!",
        text: "La gift card fue cancelada correctamente.",
        icon: "success",
        confirmButtonColor: "#16a34a",
      });
    } catch (cancelError) {
      const message =
        cancelError instanceof ApiClientError
          ? cancelError.message
          : "No se pudo cancelar la gift card.";
      setError(message);
      await Swal.fire({
        title: "Error",
        text: message,
        icon: "error",
        confirmButtonColor: "#dc2626",
      });
    }

    setActionId(null);
  }

  async function loadHistory(card: GiftCard) {
    setHistoryCard(card);
    setHistoryOpen(true);
    setHistoryLoading(true);
    setHistory([]);

    try {
      const payload = await apiClient.get<ApiEnvelope<unknown[]>>(`/api/admin/giftcards/${card.id}/history`);
      const data = assertApiEnvelopeOk<unknown[]>(
        payload as ApiEnvelope<unknown[]>,
        "No se pudo cargar el historial."
      );

      const normalized = data
        .map((item) => normalizeTransaction(item))
        .filter((item): item is GiftCardTransaction => item !== null);

      setHistory(normalized);
    } catch (historyError) {
      const message =
        historyError instanceof ApiClientError
          ? historyError.message
          : "No se pudo cargar el historial.";
      setError(message);
    }

    setHistoryLoading(false);
  }

  function openRedeem(card: GiftCard) {
    setRedeemCard(card);
    setRedeemForm({ amount: "", note: "", orderRef: "" });
    setRedeemOpen(true);
  }

  return (
    <section className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900">Gift Cards</h2>
          <p className="mt-1 text-sm text-zinc-600">
            Emisión, consulta y administración de gift cards.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex h-10 items-center rounded-md border border-[#41664f] bg-[#41664f] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#355241]"
          >
            Nueva Gift Card
          </button>
          <button
            type="button"
            onClick={() => loadGiftCards(page)}
            disabled={isLoading}
            className="inline-flex h-10 items-center rounded-md border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-60"
          >
            {isLoading ? "Actualizando..." : "Actualizar"}
          </button>
        </div>
      </div>

      <div className="mt-4">
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por código, destinatario o email"
          className="h-10 w-full rounded-md border border-zinc-300 px-3 text-sm text-zinc-800 outline-none transition focus:border-[#41664f] md:max-w-md"
        />
      </div>

      {error && (
        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {isLoading ? (
        <p className="mt-4 text-sm text-zinc-600">Cargando gift cards...</p>
      ) : error ? (
        <p className="mt-4 text-sm text-zinc-600">
          No se pudo obtener el listado desde /api/admin/giftcards. Revisa backend/logs de BD.
        </p>
      ) : filteredCards.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-600">No hay gift cards para los filtros seleccionados.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-zinc-200 rounded-lg border bg-white">
            <thead>
              <tr>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">ID</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">Código</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">Monto inicial</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">Saldo</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">Estado</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">Destinatario</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">Email</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">Vence</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">Creado</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredCards.map((card) => (
                <tr key={card.id} className="border-b last:border-b-0">
                  <td className="px-4 py-2 text-xs">{card.id}</td>
                  <td className="px-4 py-2 text-xs font-medium">{card.code}</td>
                  <td className="px-4 py-2 text-xs">{formatMoney(card.initialAmount, card.currency)}</td>
                  <td className="px-4 py-2 text-xs">{formatMoney(card.balance, card.currency)}</td>
                  <td className="px-4 py-2 text-xs">
                    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${statusClass(card.status)}`}>
                      {statusLabel(card.status)}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-xs">{card.recipientName || "—"}</td>
                  <td className="px-4 py-2 text-xs">{card.recipientEmail || "—"}</td>
                  <td className="px-4 py-2 text-xs">
                    {card.expiresAt ? new Date(card.expiresAt).toLocaleDateString("es-CL") : "—"}
                  </td>
                  <td className="px-4 py-2 text-xs">{new Date(card.createdAt).toLocaleString("es-CL")}</td>
                  <td className="px-4 py-2 text-xs">
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => loadHistory(card)}
                        disabled={actionId === card.id}
                        className="inline-flex h-8 items-center rounded-md bg-zinc-600 px-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-700 disabled:opacity-60"
                      >
                        Historial
                      </button>
                      {isValidStatusForActions(card.status, card.balance) && (
                        <>
                          <button
                            type="button"
                            onClick={() => openRedeem(card)}
                            disabled={actionId === card.id}
                            className="inline-flex h-8 items-center rounded-md bg-[#41664f] px-2 text-xs font-semibold text-white transition-colors hover:bg-[#355241] disabled:opacity-60"
                          >
                            Cargos
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCancel(card)}
                            disabled={actionId === card.id}
                            className="inline-flex h-8 items-center rounded-md bg-red-600 px-2 text-xs font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
                          >
                            Cancelar
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-4 flex items-center justify-center gap-2">
            <button
              className="rounded border bg-zinc-100 px-3 py-1 text-xs font-semibold hover:bg-zinc-200 disabled:opacity-50"
              onClick={() => {
                const newPage = Math.max(1, page - 1);
                setPage(newPage);
                void loadGiftCards(newPage);
              }}
              disabled={page === 1}
            >
              Anterior
            </button>
            <span className="text-xs">
              Página {page} de {totalPages}
            </span>
            <button
              className="rounded border bg-zinc-100 px-3 py-1 text-xs font-semibold hover:bg-zinc-200 disabled:opacity-50"
              onClick={() => {
                const newPage = Math.min(totalPages, page + 1);
                setPage(newPage);
                void loadGiftCards(newPage);
              }}
              disabled={page === totalPages || totalPages === 0}
            >
              Siguiente
            </button>
          </div>
        </div>
      )}

      {/* Modal crear */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-zinc-900">Nueva Gift Card</h3>
            <form onSubmit={handleCreate} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Código</label>
                <div className="mt-1 flex gap-2">
                  <input
                    required
                    minLength={4}
                    maxLength={64}
                    type="text"
                    value={createForm.code}
                    onChange={(event) => setCreateForm((prev) => ({ ...prev, code: event.target.value }))}
                    className="h-10 flex-1 rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-[#41664f]"
                    placeholder="RET-ABC-123"
                  />
                  <button
                    type="button"
                    onClick={() => setCreateForm((prev) => ({ ...prev, code: generateGiftCardCode() }))}
                    className="inline-flex h-10 items-center rounded-md border border-zinc-300 bg-white px-3 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100"
                  >
                    Generar código
                  </button>
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">Monto inicial</label>
                  <input
                    required
                    min={1}
                    type="number"
                    value={createForm.initialAmount}
                    onChange={(event) => setCreateForm((prev) => ({ ...prev, initialAmount: event.target.value }))}
                    className="mt-1 h-10 w-full rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-[#41664f]"
                    placeholder="10000"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">Moneda</label>
                <input
                  required
                  type="text"
                  value={createForm.currency}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, currency: event.target.value }))}
                  className="mt-1 h-10 w-full rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-[#41664f]"
                />
              </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">Destinatario</label>
                  <input
                    type="text"
                    value={createForm.recipientName}
                    onChange={(event) => setCreateForm((prev) => ({ ...prev, recipientName: event.target.value }))}
                    className="mt-1 h-10 w-full rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-[#41664f]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">Email destinatario</label>
                  <input
                    type="email"
                    value={createForm.recipientEmail}
                    onChange={(event) => setCreateForm((prev) => ({ ...prev, recipientEmail: event.target.value }))}
                    className="mt-1 h-10 w-full rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-[#41664f]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Mensaje</label>
                <textarea
                  maxLength={1000}
                  value={createForm.message}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, message: event.target.value }))}
                  className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-[#41664f]"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Fecha de vencimiento</label>
                <input
                  type="datetime-local"
                  value={createForm.expiresAt}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, expiresAt: event.target.value }))}
                  className="mt-1 h-10 w-full rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-[#41664f]"
                />
              </div>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  disabled={createLoading}
                  className="inline-flex h-10 items-center rounded-md border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-60"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  className="inline-flex h-10 items-center rounded-md bg-[#41664f] px-4 text-sm font-semibold text-white hover:bg-[#355241] disabled:opacity-60"
                >
                  {createLoading ? "Creando..." : "Crear"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal cargos */}
      {redeemOpen && redeemCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-zinc-900">Cargos a Gift Card</h3>
            <p className="mt-1 text-sm text-zinc-600">
              Código: <strong>{redeemCard.code}</strong> — Saldo disponible:{" "}
              {formatMoney(redeemCard.balance, redeemCard.currency)}
            </p>
            <form onSubmit={handleRedeem} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Monto a cargar</label>
                <input
                  required
                  min={1}
                  max={redeemCard.balance}
                  type="number"
                  value={redeemForm.amount}
                  onChange={(event) => setRedeemForm((prev) => ({ ...prev, amount: event.target.value }))}
                  className="mt-1 h-10 w-full rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-[#41664f]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Nota</label>
                <input
                  type="text"
                  value={redeemForm.note}
                  onChange={(event) => setRedeemForm((prev) => ({ ...prev, note: event.target.value }))}
                  className="mt-1 h-10 w-full rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-[#41664f]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Referencia de orden</label>
                <input
                  type="text"
                  value={redeemForm.orderRef}
                  onChange={(event) => setRedeemForm((prev) => ({ ...prev, orderRef: event.target.value }))}
                  className="mt-1 h-10 w-full rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-[#41664f]"
                />
              </div>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRedeemOpen(false)}
                  disabled={redeemLoading}
                  className="inline-flex h-10 items-center rounded-md border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-60"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={redeemLoading}
                  className="inline-flex h-10 items-center rounded-md bg-[#41664f] px-4 text-sm font-semibold text-white hover:bg-[#355241] disabled:opacity-60"
                >
                  {redeemLoading ? "Cargando..." : "Cargar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal historial */}
      {historyOpen && historyCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-zinc-900">Historial de movimientos</h3>
            <p className="mt-1 text-sm text-zinc-600">
              Gift card: <strong>{historyCard.code}</strong>
            </p>

            {historyLoading ? (
              <p className="mt-4 text-sm text-zinc-600">Cargando historial...</p>
            ) : history.length === 0 ? (
              <p className="mt-4 text-sm text-zinc-600">No hay movimientos registrados.</p>
            ) : (
              <div className="mt-4 max-h-80 overflow-y-auto">
                <table className="min-w-full divide-y divide-zinc-200 rounded-lg border bg-white">
                  <thead>
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-zinc-700">ID</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-zinc-700">Tipo</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-zinc-700">Monto</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-zinc-700">Nota</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-zinc-700">Orden</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-zinc-700">Fecha</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((tx) => (
                      <tr key={tx.id} className="border-b last:border-b-0">
                        <td className="px-3 py-2 text-xs">{tx.id}</td>
                        <td className="px-3 py-2 text-xs">{tx.type}</td>
                        <td className="px-3 py-2 text-xs">{formatMoney(tx.amount, historyCard.currency)}</td>
                        <td className="px-3 py-2 text-xs">{tx.note || "—"}</td>
                        <td className="px-3 py-2 text-xs">{tx.orderRef || "—"}</td>
                        <td className="px-3 py-2 text-xs">{new Date(tx.createdAt).toLocaleString("es-CL")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                className="inline-flex h-10 items-center rounded-md border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
