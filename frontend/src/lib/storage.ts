import { CONFIG } from "./config";

const TOKEN_KEY = CONFIG.STORAGE_KEYS.TOKEN;
export const setToken = (t: string) => localStorage.setItem(TOKEN_KEY, t);
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);
