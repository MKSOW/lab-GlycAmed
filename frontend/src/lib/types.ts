export type User = { id: string; firstName: string; lastName: string; email: string; };
export type AuthResponse = { token: string; user: User; };

export type Product = {
  id?: string;
  barcode?: string;
  name: string;
  brand?: string;
  imageUrl?: string;
  nutrientsPer100g: { sugars?: number; caffeine?: number; calories?: number; };
};

export type Consumption = {
  id: string;
  product: Product;
  qty: number; // en ml/g
  computed: { sugars?: number; caffeine?: number; calories?: number; };
  contributor: Pick<User,"id"|"firstName"|"lastName">;
  place?: string;
  notes?: string;
  when: string; // ISO date
};

export type DashboardToday = {
  totals: { sugars: number; caffeine: number; calories: number; };
  contributionsCount: number;
  alerts: { sugarExceeded: boolean; caffeineExceeded: boolean; bothExceeded: boolean; };
  recent: Array<{ id:string; text:string; when:string; product?: Product }>;
};
