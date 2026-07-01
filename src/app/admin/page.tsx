"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiEnvelope, apiClient, assertApiEnvelopeOk, getApiBaseUrl } from "@/lib/api";
import AdminCommentsPanel from "./components/AdminCommentsPanel";
import AdminGiftCardsPanel from "./components/AdminGiftCardsPanel";
import AdminRecuerdaPanel from "./components/AdminRecuerdaPanel";
import AdminUsersPanel from "./components/AdminUsersPanel";

type MeUser = {
  id: number;
  name: string;
  email: string;
  role: string;
};

function toMeUser(input: unknown): MeUser | null {
  if (!input || typeof input !== "object") {
    return null;
  }

  const raw = input as Record<string, unknown>;
  const nested =
    (raw.user && typeof raw.user === "object" ? (raw.user as Record<string, unknown>) : null) ||
    (raw.admin && typeof raw.admin === "object" ? (raw.admin as Record<string, unknown>) : null) ||
    raw;

  const idValue = nested.id;
  const id =
    typeof idValue === "number"
      ? idValue
      : typeof idValue === "string" && idValue.trim()
        ? Number.parseInt(idValue, 10)
        : 0;

  const name =
    typeof nested.name === "string" && nested.name.trim()
      ? nested.name.trim()
      : typeof nested.fullName === "string" && nested.fullName.trim()
        ? nested.fullName.trim()
        : "Sin nombre";

  const email =
    typeof nested.email === "string" && nested.email.trim()
      ? nested.email.trim()
      : "Sin email";

  const role =
    typeof nested.role === "string" && nested.role.trim()
      ? nested.role.trim()
      : "ADMIN";

  return {
    id: Number.isFinite(id) ? id : 0,
    name,
    email,
    role,
  };
}

type AdminTab = "comments" | "recuerda" | "giftcard" | "users";

const ADMIN_TABS: Array<{ id: AdminTab; label: string; description: string; backendPath: string }> = [
  {
    id: "comments",
    label: "Comentarios",
    description: "Moderación de comentarios y estado de aprobación.",
    backendPath: "/admin/comments",
  },
  {
    id: "recuerda",
    label: "Recuerda",
    description: "Gestión de imágenes y contenido de la sección Recuerda.",
    backendPath: "/admin/recuerda",
  },
  {
    id: "giftcard",
    label: "GiftCard",
    description: "Emisión, consulta y administración de gift cards.",
    backendPath: "/admin/giftcards",
  },
  {
    id: "users",
    label: "Usuarios",
    description: "Administración de usuarios y permisos del panel.",
    backendPath: "/admin/users",
  },
];

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<MeUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>("comments");
  const backendBaseUrl = getApiBaseUrl();

  const selectedTab = ADMIN_TABS.find((tab) => tab.id === activeTab) ?? ADMIN_TABS[0];
  const selectedTabUrl = `${backendBaseUrl}${selectedTab.backendPath}`;

  useEffect(() => {
    async function loadSession() {
      setIsLoading(true);
      setError("");

      try {
        const payload = await apiClient.get<ApiEnvelope<MeUser>>("/api/auth/me");
        const meData = assertApiEnvelopeOk<unknown>(payload as ApiEnvelope<unknown>, "No se pudo validar la sesion.");
        const sessionUser = toMeUser(meData);

        if (!sessionUser) {
          throw new Error("La sesión no contiene datos de usuario válidos.");
        }

        setUser(sessionUser);
      } catch {
        router.replace("/login?from=/admin");
        return;
      }

      setIsLoading(false);
    }

    loadSession();
  }, [router]);

  async function handleLogout() {
    setIsLoggingOut(true);
    setError("");

    try {
      const payload = await apiClient.post<ApiEnvelope<null>>("/api/auth/logout");
      assertApiEnvelopeOk(payload, "No se pudo cerrar sesion.");
      router.replace("/login");
      router.refresh();
      return;
    } catch (logoutError) {
      const message =
        logoutError instanceof Error ? logoutError.message : "No se pudo cerrar sesion.";
      setError(message);
      setIsLoggingOut(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4">
        <p className="text-sm text-zinc-600">Validando sesion...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50">
      <header className="w-full border-b border-zinc-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="Ir al sitio">
            <Image
              src="/logo.png"
              alt="Retela Moda Circular"
              width={120}
              height={40}
              className="h-9 w-auto object-contain"
              priority
            />
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-zinc-200 bg-white p-8">
          <p className="text-xs font-semibold tracking-[0.16em] text-[#41664f] uppercase">
            Panel interno
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-zinc-900">
            Panel de administración
          </h1>
          <p className="mt-2 text-zinc-500">
            Tu sesión está activa. Selecciona una pestaña para gestionar cada módulo.
          </p>

          {user && (
            <div className="mt-4 rounded-lg border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-700">
              <p><strong>Nombre:</strong> {user.name}</p>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Rol:</strong> {user.role}</p>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            {ADMIN_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex h-10 items-center rounded-md px-4 text-sm font-semibold transition-colors ${
                  activeTab === tab.id
                    ? "bg-[#41664f] text-white"
                    : "border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {selectedTab.id === "comments" ? (
            <AdminCommentsPanel />
          ) : selectedTab.id === "giftcard" ? (
            <AdminGiftCardsPanel />
          ) : selectedTab.id === "recuerda" ? (
            <AdminRecuerdaPanel />
          ) : selectedTab.id === "users" ? (
            <AdminUsersPanel />
          ) : (
            <section className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-5">
              <h2 className="text-lg font-semibold text-zinc-900">{selectedTab.label}</h2>
              <p className="mt-1 text-sm text-zinc-600">{selectedTab.description}</p>
              <p className="mt-2 text-xs text-zinc-500">
                Esta sección se gestiona en el backend externo.
              </p>
              <a
                href={selectedTabUrl}
                className="mt-4 inline-flex h-10 items-center rounded-md bg-[#41664f] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#355241]"
              >
                Abrir {selectedTab.label} en backend
              </a>
            </section>
          )}

          {error && (
            <p className="mt-6 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-[#41664f] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#355241] disabled:opacity-60"
          >
            {isLoggingOut ? "Cerrando sesion..." : "Cerrar sesion"}
          </button>
        </div>
      </main>
    </div>
  );
}
