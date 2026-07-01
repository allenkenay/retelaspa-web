"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";

import { ApiClientError, ApiEnvelope, apiClient, assertApiEnvelopeOk } from "@/lib/api";

type UserRole = "ADMIN" | "CUSTOMER" | "VENDEDOR";

type User = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  active: number | boolean;
  createdAt: string;
  updatedAt: string;
};

type PaginatedUsers = {
  data: unknown[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

function normalizeUser(value: unknown): User | null {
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
    email: String(raw.email ?? ""),
    role: String(raw.role ?? "CUSTOMER") as UserRole,
    active: typeof raw.active === "boolean" ? raw.active : Number(raw.active ?? 1) === 1,
    createdAt: String(raw.createdAt ?? raw.created_at ?? ""),
    updatedAt: String(raw.updatedAt ?? raw.updated_at ?? ""),
  };
}

function toBoolean(value: unknown) {
  return value === true || value === 1 || value === "1";
}

export default function AdminUsersPanel() {
  const [users, setUsers] = useState<User[]>([]);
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
    name: "",
    email: "",
    password: "",
    role: "CUSTOMER" as UserRole,
    active: true,
  });

  async function loadUsers(targetPage = page) {
    setIsLoading(true);
    setError("");

    try {
      const payload = await apiClient.get<ApiEnvelope<PaginatedUsers>>(
        `/api/admin/users?page=${targetPage}&limit=${limit}`
      );
      const data = assertApiEnvelopeOk<unknown>(
        payload as ApiEnvelope<unknown>,
        "No se pudieron cargar los usuarios."
      );

      if (!data || typeof data !== "object" || !Array.isArray((data as PaginatedUsers).data)) {
        throw new Error("Formato inválido de usuarios en backend.");
      }

      const paginated = data as PaginatedUsers;
      const normalized = paginated.data
        .map((item) => normalizeUser(item))
        .filter((item): item is User => item !== null);

      setUsers(normalized);
      setTotalPages(paginated.totalPages || 1);
      if (targetPage > (paginated.totalPages || 1)) {
        setPage(Math.max(1, paginated.totalPages || 1));
      }
    } catch (loadError) {
      const message =
        loadError instanceof ApiClientError
          ? `Backend respondió ${loadError.status}: ${loadError.message}`
          : "No se pudieron cargar los usuarios.";
      setError(message);
    }

    setIsLoading(false);
  }

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadUsers();
    }, 0);

    return () => window.clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return users;

    return users.filter((user) => {
      return [user.name, user.email, user.role]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [users, query]);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreateLoading(true);
    setError("");

    try {
      const body = {
        name: createForm.name.trim(),
        email: createForm.email.trim(),
        password: createForm.password,
        role: createForm.role,
        active: createForm.active,
      };

      const payload = await apiClient.post<ApiEnvelope<unknown>>("/api/admin/users", body);
      assertApiEnvelopeOk(payload, "No se pudo crear el usuario.");

      setCreateOpen(false);
      setCreateForm({
        name: "",
        email: "",
        password: "",
        role: "CUSTOMER",
        active: true,
      });
      await loadUsers(page);
      await Swal.fire({
        title: "¡Creado!",
        text: "El usuario fue creado correctamente.",
        icon: "success",
        confirmButtonColor: "#16a34a",
      });
    } catch (createError) {
      const message =
        createError instanceof ApiClientError
          ? createError.message
          : "No se pudo crear el usuario.";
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

  async function handleDelete(user: User) {
    const result = await Swal.fire({
      title: "¿Eliminar usuario?",
      text: `¿Estás seguro de eliminar a ${user.name}? Esta acción es irreversible.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#d1d5db",
    });

    if (!result.isConfirmed) return;

    setActionId(user.id);
    setError("");

    try {
      const payload = await apiClient.delete<ApiEnvelope<unknown>>(`/api/admin/users/${user.id}`);
      assertApiEnvelopeOk(payload, "No se pudo eliminar el usuario.");
      await loadUsers(page);
      await Swal.fire({
        title: "¡Eliminado!",
        text: "El usuario fue eliminado correctamente.",
        icon: "success",
        confirmButtonColor: "#16a34a",
      });
    } catch (deleteError) {
      const message =
        deleteError instanceof ApiClientError
          ? deleteError.message
          : "No se pudo eliminar el usuario.";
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

  return (
    <section className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900">Usuarios</h2>
          <p className="mt-1 text-sm text-zinc-600">
            Administración de usuarios y permisos del panel.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex h-10 items-center rounded-md border border-[#41664f] bg-[#41664f] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#355241]"
          >
            Nuevo usuario
          </button>
          <button
            type="button"
            onClick={() => loadUsers(page)}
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
          placeholder="Buscar por nombre, email o rol"
          className="h-10 w-full rounded-md border border-zinc-300 px-3 text-sm text-zinc-800 outline-none transition focus:border-[#41664f] md:max-w-md"
        />
      </div>

      {error && (
        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {isLoading ? (
        <p className="mt-4 text-sm text-zinc-600">Cargando usuarios...</p>
      ) : error ? (
        <p className="mt-4 text-sm text-zinc-600">
          No se pudo obtener el listado desde /api/admin/users. Revisa backend/logs de BD.
        </p>
      ) : filteredUsers.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-600">No hay usuarios para los filtros seleccionados.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-zinc-200 rounded-lg border bg-white">
            <thead>
              <tr>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">ID</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">Nombre</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">Email</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">Rol</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">Estado</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">Creado</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-700">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="border-b last:border-b-0">
                  <td className="px-4 py-2 text-xs">{user.id}</td>
                  <td className="px-4 py-2 text-xs font-medium">{user.name}</td>
                  <td className="px-4 py-2 text-xs">{user.email}</td>
                  <td className="px-4 py-2 text-xs">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${
                        user.role === "ADMIN"
                          ? "border-purple-200 bg-purple-50 text-purple-700"
                          : "border-zinc-200 bg-zinc-50 text-zinc-700"
                      }`}
                    >
                      {user.role === "ADMIN" ? "Admin" : user.role === "VENDEDOR" ? "Vendedor" : "Cliente"}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-xs">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${
                        toBoolean(user.active)
                          ? "border-green-200 bg-green-50 text-green-700"
                          : "border-red-200 bg-red-50 text-red-700"
                      }`}
                    >
                      {toBoolean(user.active) ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-xs">{new Date(user.createdAt).toLocaleString("es-CL")}</td>
                  <td className="px-4 py-2 text-xs">
                    <button
                      type="button"
                      onClick={() => handleDelete(user)}
                      disabled={actionId === user.id}
                      className="inline-flex h-8 items-center rounded-md bg-red-600 px-2 text-xs font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
                    >
                      {actionId === user.id ? "Eliminando..." : "Eliminar"}
                    </button>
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
                void loadUsers(newPage);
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
                void loadUsers(newPage);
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
            <h3 className="text-lg font-semibold text-zinc-900">Nuevo usuario</h3>
            <form onSubmit={handleCreate} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Nombre</label>
                <input
                  required
                  minLength={2}
                  maxLength={120}
                  type="text"
                  value={createForm.name}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, name: event.target.value }))}
                  className="mt-1 h-10 w-full rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-[#41664f]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Email</label>
                <input
                  required
                  type="email"
                  value={createForm.email}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, email: event.target.value }))}
                  className="mt-1 h-10 w-full rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-[#41664f]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Contraseña</label>
                <input
                  required
                  minLength={8}
                  type="password"
                  value={createForm.password}
                  onChange={(event) => setCreateForm((prev) => ({ ...prev, password: event.target.value }))}
                  className="mt-1 h-10 w-full rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-[#41664f]"
                />
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">Rol</label>
                  <select
                    value={createForm.role}
                    onChange={(event) => setCreateForm((prev) => ({ ...prev, role: event.target.value as UserRole }))}
                    className="mt-1 h-10 w-full rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-[#41664f]"
                  >
                    <option value="CUSTOMER">Cliente</option>
                    <option value="VENDEDOR">Vendedor</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700">Estado</label>
                  <select
                    value={createForm.active ? "1" : "0"}
                    onChange={(event) => setCreateForm((prev) => ({ ...prev, active: event.target.value === "1" }))}
                    className="mt-1 h-10 w-full rounded-md border border-zinc-300 px-3 text-sm outline-none focus:border-[#41664f]"
                  >
                    <option value="1">Activo</option>
                    <option value="0">Inactivo</option>
                  </select>
                </div>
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
    </section>
  );
}
