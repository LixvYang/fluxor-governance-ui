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
        "",
    },
  },
  tailwindcss: {
    config: {
      plugins: [require("@tailwindcss/forms")],
    },
  },
});
