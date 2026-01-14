// src/lib/api.ts

import { CONFIG } from "./config";
import { getToken, clearToken } from "./storage";

const BASE_URL = CONFIG.API_URL || "";
const MOCK = import.meta.env.VITE_MOCK === "1";

/* -------------------- Helpers -------------------- */
function joinUrl(base: string, path: string) {
  return `${base.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
}
function hasToken() {
  return Boolean(getToken());
}
function formatErrorMessage(status: number, rawBody: string | null) {
  const fallback = `HTTP ${status}`;
  if (!rawBody) return fallback;
  const text = rawBody.trim();
  if (!text) return fallback;

  try {
    const data: unknown = JSON.parse(text);

    if (typeof data === "string") {
      return data;
    }

    if (data && typeof data === "object") {
      const obj = data as Record<string, unknown>;
      const maybeMessage = obj.message;
      if (typeof maybeMessage === "string") {
        return maybeMessage;
      }

      const errors = obj.errors;
      if (Array.isArray(errors)) {
        return (errors as unknown[]).filter((msg) => typeof msg === "string").join("\n") || fallback;
      }
      if (errors && typeof errors === "object") {
        return (
          Object.values(errors as Record<string, unknown>)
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
  const token = getToken();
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
      clearToken();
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
  login: async (email: string, password: string) => {
    void password;
    return delay({
      // utilise (factice) l'email pour générer un token dans la mock pour éviter l'erreur "unused param"
      token: `dev-${email || "anon"}`,
      user: { ...mockUser, nom: mockUser.lastName, prenom: mockUser.firstName },
    });
  },
  register: async (_d: Record<string, unknown>) => {
    void _d;
    return delay({ ok: true });
  },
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
      alerts: {
        sugarExceeded: false,
        caffeineExceeded: false,
        bothExceeded: false,
      },
      recent: [],
    }),
  getWeeklyStats: async () =>
    delay<Summary>({ totalSucre: 120, totalCafeine: 420, totalCalories: 1800, totalContributions: 18 }),
  getMonthlyStats: async () =>
    delay<Summary>({ totalSucre: 520, totalCafeine: 1800, totalCalories: 7200, totalContributions: 78 }),

  // Historique & Conso
  listUserConsumptions: async () => delay<unknown[]>([]),
  createConsumption: async (payload: CreateConsumptionPayload) => {
    // référence le payload dans la mock pour éviter l'avertissement de variable non utilisée
    void payload;
    return delay({ ok: true });
  },

  // Recherche produits
  searchProducts: async (q: string, barcode?: string) => {
    // utilise les params pour éviter les warnings
    void q;
    void barcode;
    return delay<ProductHit[]>([]);
  },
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
  listUserConsumptions: () => request<unknown[]>("/api/conso/user"),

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
