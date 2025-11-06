// src/lib/api.ts
const BASE_URL = import.meta.env.VITE_API_BASE_URL as string;
const MOCK = import.meta.env.VITE_MOCK === "1";

/* ---------- MOCK (maquette) ---------- */
function delay<T>(data: T, ms = 400) {
  return new Promise<T>((resolve) => setTimeout(() => resolve(data), ms));
}
const mockUser = { id: "u_demo", firstName: "Amed", lastName: "Demo", email: "amed@example.com" };
const mockApi = {
  login: async (_e: string, _p: string) => delay({ token: "dev", user: mockUser }),
  register: async (_d: any) => delay({ ok: true }),
  me: async () => delay(mockUser),
  getDashboardToday: async () =>
    delay({ totalSucre: 35, totalCafeine: 90, totalCalories: 300, totalContributions: 4 }),
  // stubs utilisés par Stats/History si jamais MOCK=1
  getWeeklyStats: async () => delay({ totalSucre: 120, totalCafeine: 420, totalCalories: 1800, totalContributions: 18 }),
  getMonthlyStats: async () => delay({ totalSucre: 520, totalCafeine: 1800, totalCalories: 7200, totalContributions: 78 }),
  listUserConsumptions: async () => delay<any[]>([]),
  createConsumption: async (_payload: any) => delay({ ok: true }),
};

/* ---------- helper fetch ---------- */
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("glycamed_token");
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
  const url = `${BASE_URL.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;

  const res = await fetch(url, { ...options, headers });

  if (res.status === 401) {
    localStorage.removeItem("glycamed_token");
    throw new Error("Unauthorized");
  }
  if (!res.ok) throw new Error((await res.text()) || `HTTP ${res.status}`);

  return res.json() as Promise<T>;
}

/* ---------- types rapides ---------- */
export type Summary = {
  totalSucre: number;
  totalCafeine: number;
  totalCalories: number;
  totalContributions: number;
};
export type CreateConsumptionPayload = { barcode: string; lieu?: string; notes?: string };

/* ---------- API réelle ---------- */
export const api = MOCK
  ? mockApi
  : {
      // Auth
      login: (email: string, password: string) =>
        request<{ token: string; user: any }>("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        }),
      register: (data: { firstName: string; lastName: string; email: string; password: string }) =>
        request("/api/auth/register", { method: "POST", body: JSON.stringify(data) }),
      me: () => request("/api/auth/me", { method: "GET" }),

      // Dashboard & Stats
      getDashboardToday: () => request<Summary>("/api/conso/summary/today"),
      getWeeklyStats: () => request<Summary>("/api/conso/summary/week"),
      getMonthlyStats: () => request<Summary>("/api/conso/summary/month"),

      // Historique utilisateur
      listUserConsumptions: () => request<any[]>("/api/conso/user"),

      // Ajout conso (OpenFoodFacts côté back)
      createConsumption: (payload: CreateConsumptionPayload) =>
        request("/api/conso", { method: "POST", body: JSON.stringify(payload) }),

      // (facultatif si tu ajoutes un endpoint de recherche côté back)
      searchProducts: (q: string, barcode?: string) =>
        request(`/api/products/search?${new URLSearchParams({ q, barcode: barcode ?? "" })}`),
    };
