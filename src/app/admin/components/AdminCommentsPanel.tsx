
"use client";
import { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";

import InviteOpinionModal from "@/components/InviteOpinionModal";
import { ApiClientError, ApiEnvelope, apiClient, assertApiEnvelopeOk } from "@/lib/api";

type StatusFilter = "all" | "approved" | "pending" | "rejected";

type AdminComment = {
  id: number;
  name: string;
  body: string;
  rating: number;
  email: string;
  phone: string;
  approved: boolean;
  rejected: boolean;
  createdAt: string;
  updatedAt: string;
};

type PaginatedComments = {
  data: unknown[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

function toBoolean(value: unknown) {
  return value === true || value === 1 || value === "1";
}

function normalizeComment(value: unknown): AdminComment | null {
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
    name: String(raw.name ?? ""),
    body: String(raw.body ?? ""),
    rating: Number.parseInt(String(raw.rating ?? "0"), 10) || 0,
    email: String(raw.email ?? ""),
    phone: String(raw.phone ?? ""),
    approved: toBoolean(raw.approved),
    rejected: toBoolean(raw.rejected),
    createdAt: String(raw.createdAt ?? ""),
    updatedAt: String(raw.updatedAt ?? ""),
  };
}

function getStatus(comment: AdminComment) {
  if (comment.rejected) {
    return "rejected";
  }
  if (comment.approved) {
    return "approved";
  }
  return "pending";
}

function getStatusLabel(comment: AdminComment) {
  const status = getStatus(comment);
  if (status === "approved") return "Aprobado";
  if (status === "rejected") return "Rechazado";
  return "Pendiente";
}

function getStatusClass(comment: AdminComment) {
  const status = getStatus(comment);
  if (status === "approved") return "border-green-200 bg-green-50 text-green-700";
  if (status === "rejected") return "border-red-200 bg-red-50 text-red-700";
  return "border-yellow-200 bg-yellow-50 text-yellow-700";
}

export default function AdminCommentsPanel() {
  const [comments, setComments] = useState<AdminComment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionCommentId, setActionCommentId] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteLoading, setInviteLoading] = useState(false);
  const pageSize = 10;

  const filteredComments = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return comments.filter((comment) => {
      const status = getStatus(comment);
      const statusMatches = statusFilter === "all" || status === statusFilter;
      if (!statusMatches) return false;
      if (!normalizedQuery) return true;
      return [comment.body, comment.email, comment.phone]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [comments, query, statusFilter]);

  const pageCount = Math.ceil(filteredComments.length / pageSize);
  const paginatedComments = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredComments.slice(start, start + pageSize);
  }, [filteredComments, currentPage]);

  async function loadComments() {
    setIsLoading(true);
    setError("");

    try {
      // Solo usar credenciales de sesión admin reales
      const payload = await apiClient.get<ApiEnvelope<unknown>>(
        "/api/admin/comments"
      );
      const data = assertApiEnvelopeOk<unknown>(
        payload,
        "No se pudieron cargar los comentarios.",
      );

      let items: unknown[];
      if (Array.isArray(data)) {
        items = data;
      } else if (data && typeof data === "object" && Array.isArray((data as PaginatedComments).data)) {
        items = (data as PaginatedComments).data;
      } else {
        throw new Error("Formato inválido de comentarios en backend.");
      }

      const normalized = items
        .map((item) => normalizeComment(item))
        .filter((item): item is AdminComment => item !== null);

      normalized.sort((a, b) => {
        const aTime = new Date(a.createdAt).getTime();
        const bTime = new Date(b.createdAt).getTime();
        return bTime - aTime;
      });

      setComments(normalized);
    } catch (loadError) {
      const message =
        loadError instanceof ApiClientError
          ? `Backend respondió ${loadError.status}: ${loadError.message}`
          : "No se pudieron cargar los comentarios.";
      setError(message);
    }

    setIsLoading(false);
  }

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadComments();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  async function handleApprove(id: number) {
    const result = await Swal.fire({
      title: '¿Aprobar comentario?',
      text: '¿Estás seguro de aprobar este comentario? Esta acción es irreversible.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, aprobar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#16a34a',
      cancelButtonColor: '#d1d5db',
    });
    if (!result.isConfirmed) return;
    setActionCommentId(id);
    setError("");
    try {
      const payload = await apiClient.patch<ApiEnvelope<unknown>>(
        `/api/admin/comments/${id}/approve`
      );
      assertApiEnvelopeOk(payload, "No se pudo aprobar el comentario.");
      await loadComments();
      await Swal.fire({
        title: '¡Aprobado!',
        text: 'El comentario fue aprobado correctamente.',
        icon: 'success',
        confirmButtonColor: '#16a34a',
      });
    } catch (approveError) {
      const message =
        approveError instanceof ApiClientError
          ? approveError.message
          : "No se pudo aprobar el comentario.";
      setError(message);
      await Swal.fire({
        title: 'Error',
        text: message,
        icon: 'error',
        confirmButtonColor: '#dc2626',
      });
    }
    setActionCommentId(null);
  }

  async function handleReject(id: number) {
    const result = await Swal.fire({
      title: '¿Rechazar comentario?',
      text: '¿Estás seguro de rechazar este comentario? Esta acción es irreversible.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, rechazar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#d1d5db',
    });
    if (!result.isConfirmed) return;
    setActionCommentId(id);
    setError("");
    try {
      const payload = await apiClient.patch<ApiEnvelope<unknown>>(
        `/api/admin/comments/${id}/reject`
      );
      assertApiEnvelopeOk(payload, "No se pudo rechazar el comentario.");
      await loadComments();
      await Swal.fire({
        title: '¡Rechazado!',
        text: 'El comentario fue rechazado correctamente.',
        icon: 'success',
        confirmButtonColor: '#dc2626',
      });
    } catch (rejectError) {
      const message =
        rejectError instanceof ApiClientError
          ? rejectError.message
          : "No se pudo rechazar el comentario.";
      setError(message);
      await Swal.fire({
        title: 'Error',
        text: message,
        icon: 'error',
        confirmButtonColor: '#dc2626',
      });
    }
    setActionCommentId(null);
  }

  // filteredComments ya está definido antes, eliminar duplicado

  return (
    <section className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900">Comentarios</h2>
          <p className="mt-1 text-sm text-zinc-600">
            Gestiona aprobación y rechazo de comentarios públicos.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setInviteModalOpen(true)}
            className="inline-flex h-10 items-center rounded-md border border-blue-600 bg-blue-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
          >
            Invitar a dar opinión
          </button>
                {/* Modal de invitación */}
                <InviteOpinionModal
                  key={inviteModalOpen ? "open" : "closed"}
                  open={inviteModalOpen}
                  loading={inviteLoading}
                  onClose={() => {
                    if (!inviteLoading) setInviteModalOpen(false);
                  }}
                  onSend={async (email, note) => {
                    setInviteLoading(true);
                    try {
                      const res = await fetch(
                        `${process.env.NEXT_PUBLIC_FRONTEND_API_BASE_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/api/admin/comments/invite`,
                        {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          credentials: "include",
                          body: JSON.stringify({ email, note }),
                        }
                      );
                      if (res.ok) {
                        setInviteModalOpen(false);
                        await Swal.fire({
                          title: '¡Invitación enviada!',
                          html: `<b>${email}</b> recibirá un correo amigable invitándolo a dejar su opinión.<br><br>¡Gracias por ayudar a mejorar la experiencia de nuestros clientes!`,
                          icon: 'success',
                          confirmButtonColor: '#16a34a',
                        });
                      } else {
                        const data = await res.json().catch(() => ({}));
                        await Swal.fire({
                          title: 'Error',
                          text: data?.error || 'No se pudo enviar la invitación. Intenta nuevamente o revisa el backend.',
                          icon: 'error',
                          confirmButtonColor: '#dc2626',
                        });
                      }
                    } catch {
                      await Swal.fire({
                        title: 'Error',
                        text: 'No se pudo enviar la invitación. Intenta nuevamente o revisa el backend.',
                        icon: 'error',
                        confirmButtonColor: '#dc2626',
                      });
                    }
                    setInviteLoading(false);
                  }}
                />
          <button
            type="button"
            onClick={loadComments}
            disabled={isLoading}
            className="inline-flex h-10 items-center rounded-md border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-60"
          >
            {isLoading ? "Actualizando..." : "Actualizar"}
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por nombre, correo, teléfono o comentario"
          className="h-10 w-full rounded-md border border-zinc-300 px-3 text-sm text-zinc-800 outline-none transition focus:border-[#41664f]"
        />
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
          className="h-10 w-full rounded-md border border-zinc-300 px-3 text-sm text-zinc-800 outline-none transition focus:border-[#41664f]"
        >
          <option value="all">Todos los estados</option>
          <option value="pending">Pendientes</option>
          <option value="approved">Aprobados</option>
          <option value="rejected">Rechazados</option>
        </select>
      </div>

      {error && (
        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {isLoading ? (
        <p className="mt-4 text-sm text-zinc-600">Cargando comentarios...</p>
      ) : error ? (
        <p className="mt-4 text-sm text-zinc-600">
          No se pudo obtener el listado desde /api/admin/comments. Revisa backend/logs de BD.
        </p>
      ) : filteredComments.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-600">No hay comentarios para los filtros seleccionados.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-zinc-200 border rounded-lg bg-white">
            <thead>
              <tr>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">ID</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">Nombre</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">Comentario</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">Email</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">Teléfono</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">Calificación</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">Estado</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">Creado</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {paginatedComments.map((comment) => (
                <tr key={comment.id} className="border-b last:border-b-0">
                  <td className="px-4 py-2 text-xs">{comment.id}</td>
                  <td className="px-4 py-2 text-xs">{comment.name}</td>
                  <td className="px-4 py-2 text-xs max-w-xs wrap-break-word">{comment.body}</td>
                  <td className="px-4 py-2 text-xs">{comment.email}</td>
                  <td className="px-4 py-2 text-xs">{comment.phone}</td>
                  <td className="px-4 py-2 text-xs">{comment.rating}/5</td>
                  <td className="px-4 py-2 text-xs">
                    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusClass(comment)}`}>
                      {getStatusLabel(comment)}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-xs">{new Date(comment.createdAt).toLocaleString("es-CL")}</td>
                  <td className="px-4 py-2 text-xs">
                    <button
                      type="button"
                      onClick={() => handleApprove(comment.id)}
                      disabled={actionCommentId === comment.id}
                      className="mr-2 inline-flex h-8 items-center rounded-md bg-green-600 px-2 text-xs font-semibold text-white transition-colors hover:bg-green-700 disabled:opacity-60"
                    >
                      {actionCommentId === comment.id ? "Procesando..." : "Aprobar"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReject(comment.id)}
                      disabled={actionCommentId === comment.id}
                      className="inline-flex h-8 items-center rounded-md bg-red-600 px-2 text-xs font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
                    >
                      {actionCommentId === comment.id ? "Procesando..." : "Rechazar"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {/* Paginación */}
          <div className="flex justify-center items-center gap-2 mt-4">
            <button
              className="px-3 py-1 rounded border text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 disabled:opacity-50"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              Anterior
            </button>
            <span className="text-xs">Página {currentPage} de {pageCount}</span>
            <button
              className="px-3 py-1 rounded border text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 disabled:opacity-50"
              onClick={() => setCurrentPage((p) => Math.min(pageCount, p + 1))}
              disabled={currentPage === pageCount || pageCount === 0}
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
