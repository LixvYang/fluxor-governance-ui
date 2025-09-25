// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  modules: ["@nuxtjs/tailwindcss"],
  runtimeConfig: {
    public: {
      apiBaseUrl:
        process.env.NUXT_PUBLIC_API_BASE_URL || "http://localhost:9020",
      mixinClientId:
        process.env.NUXT_PUBLIC_MIXIN_CLIENT_ID ||
        "30aad5a5-e5f3-4824-9409-c2ff4152724e",
    },
  },
  tailwindcss: {
    config: {
      plugins: [require("@tailwindcss/forms")],
    },
  },
});
