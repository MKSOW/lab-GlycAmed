// central configuration for the frontend app
export const CONFIG = {
  API_URL: (import.meta.env.VITE_API_BASE_URL as string) || "",

  STORAGE_KEYS: {
    TOKEN: (import.meta.env.VITE_STORAGE_TOKEN_KEY as string) || "glycamed_token",
    USER: (import.meta.env.VITE_STORAGE_USER_KEY as string) || "glycamed_user",
  },

  HEALTH_LIMITS: {
    SUGAR_MAX: Number(import.meta.env.VITE_HEALTH_SUGAR_MAX ?? 50),
    CAFFEINE_MAX: Number(import.meta.env.VITE_HEALTH_CAFFEINE_MAX ?? 400),
  },
};
