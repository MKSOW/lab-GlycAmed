import { create } from "zustand";
import { setToken, clearToken, getToken } from "../../lib/storage";
import { api } from "../../lib/api";
type AuthState = {
  user: any | null;
  token: string | null;
  loading: boolean;
  login: (email:string, password:string)=>Promise<void>;
  register: (d:{firstName:string;lastName:string;email:string;password:string})=>Promise<void>;
  logout: ()=>void;
  hydrate: ()=>Promise<void>;
};
export const useAuth = create<AuthState>((set)=>({
  user: null, token: getToken(), loading: false,
  login: async (email, password)=> {
    set({loading:true});
    const { token, user } = await api.login(email, password);
    setToken(token); set({ user, token, loading:false });
  },
  register: async (d)=> {
    set({loading:true});
    await api.register(d);
    const { token, user } = await api.login(d.email, d.password);
    setToken(token); set({ user, token, loading:false });
  },
  logout: ()=> { clearToken(); set({ user:null, token:null }); },
  hydrate: async ()=> {
    const token = getToken(); if(!token) return;
    try { const user = await api.me(); set({ user, token }); } catch { clearToken(); }
  }
}));
