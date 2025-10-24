const BASE_URL = import.meta.env.VITE_API_BASE_URL as string;
const MOCK = import.meta.env.VITE_MOCK === "1";

// -------- MOCK API --------
function delay<T>(data: T, ms = 400) {
  return new Promise<T>(res => setTimeout(() => res(data), ms));
}

const mockUser = { id: "u_demo", firstName: "Amed", lastName: "Demo", email: "amed@example.com" };

const mockApi = {
  // Auth simulée
  login: async (_email: string, _password: string) => delay({ token: "dev", user: mockUser }),
  register: async (_d: any) => delay({ ok: true }),
  me: async () => delay(mockUser),

  // Dashboard today
  getDashboardToday: async () => delay({
    totals: { sugars: 62.5, caffeine: 180, calories: 450 },
    contributionsCount: 7,
    alerts: { sugarExceeded: true, caffeineExceeded: false, bothExceeded: false },
    topProduct: "Red Bull 250ml",
    topPlace: "BU",
    recent: [
      { id: "a1", text: "Thomas a ajouté Red Bull 250ml • BU", when: new Date().toISOString() },
      { id: "a2", text: "Sarah a ajouté Monster 500ml • Distributeur", when: new Date(Date.now()-5e6).toISOString() }
    ]
  }),

  // Produits (maquette)
  searchProducts: async (q: string, barcode?: string) => delay([
    { id: "p1", barcode: "9002490100070", name: "Red Bull 250ml", brand: "Red Bull", imageUrl: "", nutrientsPer100g: { sugars: 11, caffeine: 32, calories: 45 } },
    { id: "p2", barcode: "0070847811329", name: "Monster 500ml", brand: "Monster", imageUrl: "", nutrientsPer100g: { sugars: 11, caffeine: 30, calories: 42 } },
  ].filter(p => !q || p.name.toLowerCase().includes(q.toLowerCase()) || (barcode && p.barcode === barcode))),

  // Consommations (stubs)
  listConsumptions: async (_params: Record<string,string>) => delay({
    items: [{
      id: "c1",
      product: { id:"p1", name:"Red Bull 250ml", brand:"Red Bull", imageUrl:"", nutrientsPer100g:{ sugars:11, caffeine:32, calories:45 } },
      qty: 250, unit:"ml",
      computed: { sugars: 27.5, caffeine: 80, calories: 112.5 },
      contributor: { id:"u2", firstName:"Thomas", lastName:"D" },
      place:"BU", notes:"", when: new Date().toISOString()
    }],
    total: 1, page: 1, limit: 20
  }),
  createConsumption: async (_payload: any) => delay({ ok: true }),
};

// -------- REAL API --------
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("glycamed_token");
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };
  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  if (!res.ok) throw new Error((await res.text()) || `HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

export const api = MOCK ? mockApi : {
  login: (email: string, password: string) =>
    request<{ token: string; user: any }>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  register: (data: { firstName:string; lastName:string; email:string; password:string }) =>
    request("/auth/register", { method: "POST", body: JSON.stringify(data) }),
  me: () => request("/me", { method: "GET" }),
  getDashboardToday: () => request("/dashboard/today"),
  searchProducts: (q: string, barcode?: string) =>
    request(`/products/search?${new URLSearchParams({ q, barcode: barcode ?? "" })}`),
  listConsumptions: (params: Record<string,string>) =>
    request(`/consumptions?${new URLSearchParams(params)}`),
  createConsumption: (payload: any) =>
    request("/consumptions", { method: "POST", body: JSON.stringify(payload) }),
};
