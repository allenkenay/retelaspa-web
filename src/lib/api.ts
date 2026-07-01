const FALLBACK_API_URL = "http://localhost:4000";

export function getApiBaseUrl() {
  return (
    process.env.NEXT_PUBLIC_API_URL ||
    process.env.NEXT_PUBLIC_FRONTEND_API_BASE_URL ||
    FALLBACK_API_URL
  ).replace(/\/$/, "");
}

type ApiMethod = "GET" | "POST" | "PATCH" | "DELETE";

type ApiRequestOptions = {
  method?: ApiMethod;
  body?: unknown;
  headers?: Record<string, string>;
  cache?: RequestCache;
};

export type ApiEnvelope<T> = {
  ok?: boolean;
  success?: boolean;
  data?: T;
  result?: T;
  payload?: T;
  error?: string;
  message?: string;
};

export class ApiClientError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
  }
}

async function request<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const baseUrl = getApiBaseUrl();
  const method = options.method || "GET";
  const hasBody = typeof options.body !== "undefined";

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    credentials: "include",
    cache: options.cache || "no-store",
    headers: {
      ...(hasBody ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
    body: hasBody ? JSON.stringify(options.body) : undefined,
  });

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const payload = isJson ? await response.json() : null;

  if (!response.ok) {
    const message =
      (payload && typeof payload === "object" && "error" in payload && typeof payload.error === "string"
        ? payload.error
        : null) || `API error (${response.status})`;
    throw new ApiClientError(message, response.status);
  }

  return payload as T;
}

export function assertApiEnvelopeOk<T>(
  payload: ApiEnvelope<T> | T,
  fallbackMessage = "No se pudo completar la operación.",
): T {
  if (!payload || typeof payload !== "object") {
    return payload as T;
  }

  const envelope = payload as ApiEnvelope<T>;
  if (envelope.ok === false || envelope.success === false) {
    throw new Error(envelope.error || envelope.message || fallbackMessage);
  }

  if (typeof envelope.data !== "undefined") {
    return envelope.data;
  }

  if (typeof envelope.result !== "undefined") {
    return envelope.result;
  }

  if (typeof envelope.payload !== "undefined") {
    return envelope.payload;
  }

  return payload as T;
}

export async function apiRequestFirstAvailable<T>(
  paths: string[],
  options: ApiRequestOptions = {},
): Promise<T> {
  if (!Array.isArray(paths) || paths.length === 0) {
    throw new Error("No hay endpoints configurados para la solicitud API.");
  }

  let lastError: unknown;

  for (const path of paths) {
    try {
      return await request<T>(path, options);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("No se pudo completar la solicitud en ninguno de los endpoints.");
}

export const apiClient = {
  get<T>(path: string, options: Omit<ApiRequestOptions, "method" | "body"> = {}) {
    return request<T>(path, { ...options, method: "GET" });
  },
  post<T>(path: string, body?: unknown, options: Omit<ApiRequestOptions, "method" | "body"> = {}) {
    return request<T>(path, { ...options, method: "POST", body });
  },
  patch<T>(path: string, body?: unknown, options: Omit<ApiRequestOptions, "method" | "body"> = {}) {
    return request<T>(path, { ...options, method: "PATCH", body });
  },
  delete<T>(path: string, options: Omit<ApiRequestOptions, "method" | "body"> = {}) {
    return request<T>(path, { ...options, method: "DELETE" });
  },
};
