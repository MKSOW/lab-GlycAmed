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
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("glycamed_token");
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const url = joinUrl(BASE_URL, path);
  const res = await fetch(url, { ...options, headers });

  if (res.status === 401) {
    // token invalide/expiré → purge
    localStorage.removeItem("glycamed_token");
    throw new Error("Unauthorized");
  }
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `HTTP ${res.status}`);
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
  login: async (_e: string, _p: string) => delay({ token: "dev", user: mockUser }),
  register: async (_d: any) => delay({ ok: true }),
  me: async () => delay(mockUser),

  // Dashboard & Stats
  getDashboardToday: async () =>
    delay<Summary>({ totalSucre: 35, totalCafeine: 90, totalCalories: 300, totalContributions: 4 }),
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
      /* Auth */
      login: (email: string, password: string) =>
        request<{ token: string; user: any }>("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        }),

      register: (data: { firstName: string; lastName: string; email: string; password: string }) =>
        request("/api/auth/register", {
          method: "POST",
          body: JSON.stringify(data),
        }),

      me: () => request("/api/auth/me", { method: "GET" }),

      /* Dashboard & Stats
         - public si pas de token
         - privé si connecté
      */
      getDashboardToday: () =>
        hasToken()
          ? request<Summary>("/api/conso/summary/today")
          : request<Summary>("/api/public/summary/today"),

      getWeeklyStats: () => request<Summary>("/api/conso/summary/week"),
      getMonthlyStats: () => request<Summary>("/api/conso/summary/month"),

      /* Historique utilisateur (aligné avec ton routeur: /api/conso/ByUser) */
      listUserConsumptions: () => request<any[]>("/api/conso/ByUser"),

      /* Ajout conso (OpenFoodFacts côté back) */
      createConsumption: (payload: CreateConsumptionPayload) =>
        request("/api/conso", {
          method: "POST",
          body: JSON.stringify(payload),
        }),

      /* Recherche produits (aligné: /api/product/search) */
      searchProducts: (q: string, barcode?: string) =>
        request<ProductHit>(`/api/product/search?${new URLSearchParams({ q, barcode: barcode ?? "" }) as any}`),
    };
