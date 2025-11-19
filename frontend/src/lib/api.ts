// src/lib/api.ts

const BASE_URL = (import.meta.env.VITE_API_BASE_URL as string) || "";
const MOCK = import.meta.env.VITE_MOCK === "1";

/* -------------------- Helpers -------------------- */
function joinUrl(base: string, path: string) {
  return `${base.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
}
function hasToken() {
  return Boolean(localStorage.getItem("glycamed_token"));
}
function formatErrorMessage(status: number, rawBody: string | null) {
  const fallback = `HTTP ${status}`;
  if (!rawBody) return fallback;
  const text = rawBody.trim();
  if (!text) return fallback;

  try {
    const data = JSON.parse(text);

    if (typeof data === "string") {
      return data;
    }

    if (data && typeof data === "object") {
      if (typeof (data as any).message === "string") {
        return (data as any).message;
      }

      const errors = (data as any).errors;
      if (Array.isArray(errors)) {
        return errors.filter((msg) => typeof msg === "string").join("\n") || fallback;
      }
      if (errors && typeof errors === "object") {
        return (
          Object.values(errors)
            .filter((msg) => typeof msg === "string")
            .join("\n") || fallback
        );
      }
    }
  } catch {
    // le corps n'est pas un JSON : renvoyer le texte brut
  }

  return text;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("glycamed_token");
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const url = joinUrl(BASE_URL, path);
  const res = await fetch(url, { ...options, headers });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    if (res.status === 401) {
      // token invalide/expiré → purge
      localStorage.removeItem("glycamed_token");
    }
    throw new Error(formatErrorMessage(res.status, text));
  }
  return res.json() as Promise<T>;
}

/* -------------------- Types rapides -------------------- */
export type Summary = {
  totalSucre: number;
  totalCafeine: number;
  totalCalories: number;
  totalContributions: number;
  // champs facultatifs côté back : topProduct/topPlace/recent/alerts…
};

export type AuthUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  nom?: string;
  prenom?: string;
};

export type RecentContribution = {
  id: string;
  text: string;
  when: string;
  product?: string | null;
  place?: string | null;
  barcode?: string | null;
  contributor?: {
    id: string | null;
    firstName?: string | null;
    lastName?: string | null;
    email?: string | null;
    fullName?: string | null;
  };
};

export type DashboardToday = Summary & {
  contributionsCount?: number;
  topProduct?: string | null;
  topPlace?: string | null;
  alerts?: {
    sugarExceeded: boolean;
    caffeineExceeded: boolean;
    bothExceeded: boolean;
    goals?: { sugar_g: number; caffeine_mg: number };
  };
  recent?: RecentContribution[];
};

export type CreateConsumptionPayload = {
  barcode: string;
  lieu?: string;
  notes?: string;
  // facultatif côté front (ignoré par le back si non géré)
  qty?: number;
  unit?: "ml" | "g";
};

export type ProductHit = {
  id: string;
  name: string;
  brand: string;
  imageUrl: string;
  barcode: string;
  nutrientsPer100g: { sugars?: number; caffeine?: number; energy_kcal?: number };
};

/* -------------------- MOCK (maquette) -------------------- */
function delay<T>(data: T, ms = 400) {
  return new Promise<T>((resolve) => setTimeout(() => resolve(data), ms));
}
const mockUser = { id: "u_demo", firstName: "Amed", lastName: "Demo", email: "amed@example.com" };

const mockApi = {
  // Auth
  login: async (_e: string, _p: string) =>
    delay({
      token: "dev",
      user: { ...mockUser, nom: mockUser.lastName, prenom: mockUser.firstName },
    }),
  register: async (_d: any) => delay({ ok: true }),
  me: async () => delay(mockUser),
  updateProfile: async (payload: Partial<{ firstName: string; lastName: string; email: string; password: string }>) => {
    if (payload.firstName) mockUser.firstName = payload.firstName;
    if (payload.lastName) mockUser.lastName = payload.lastName;
    if (payload.email) mockUser.email = payload.email;
    return delay(mockUser);
  },

  // Dashboard & Stats
  getDashboardToday: async () =>
    delay<DashboardToday>({
      totalSucre: 35,
      totalCafeine: 90,
      totalCalories: 300,
      totalContributions: 4,
      contributionsCount: 4,
      recent: [],
    }),
  getWeeklyStats: async () =>
    delay<Summary>({ totalSucre: 120, totalCafeine: 420, totalCalories: 1800, totalContributions: 18 }),
  getMonthlyStats: async () =>
    delay<Summary>({ totalSucre: 520, totalCafeine: 1800, totalCalories: 7200, totalContributions: 78 }),

  // Historique & Conso
  listUserConsumptions: async () => delay<any[]>([]),
  createConsumption: async (_payload: CreateConsumptionPayload) => delay({ ok: true }),

  // Recherche produits
  searchProducts: async (_q: string, _barcode?: string) => delay<ProductHit[]>([]),
};

/* -------------------- API réelle -------------------- */
export const api = MOCK
  ? mockApi
  : {
      // --- Auth ---
      login: (email: string, password: string) =>
        request<{ token: string; user: AuthUser }>("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        }),

      register: (data: { firstName: string; lastName: string; email: string; password: string }) =>
        request("/api/auth/register", {
          method: "POST",
          body: JSON.stringify(data),
        }),

      me: () => request<AuthUser>("/api/auth/me", { method: "GET" }),
      updateProfile: (data: Partial<{ firstName: string; lastName: string; email: string; password: string }>) =>
        request<AuthUser>("/api/auth/me", {
          method: "PUT",
          body: JSON.stringify(data),
        }),

      // --- Dashboard & Stats ---
      getDashboardToday: () =>
        hasToken()
          ? request<DashboardToday>("/api/conso/summary/today")
          : request<DashboardToday>("/api/public/summary/today"),

      getWeeklyStats: () => request<Summary>("/api/conso/summary/week"),
      getMonthlyStats: () => request<Summary>("/api/conso/summary/month"),

      // --- Historique utilisateur ---
      listUserConsumptions: () => request<any[]>("/api/conso/user"),

      // --- Ajout conso ---
      createConsumption: (payload: CreateConsumptionPayload) =>
        request("/api/conso", {
          method: "POST",
          body: JSON.stringify(payload),
        }),

      // --- Recherche produits ---
      searchProducts: (q: string, barcode?: string) =>
        request<ProductHit[]>(
          `/api/products/search?${new URLSearchParams({ q, barcode: barcode ?? "" }).toString()}`
        ),
    };
