// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2024-04-03",
  modules: [
    "@nuxt/ui",
    "@nuxtjs/tailwindcss",
    "@nuxt/icon",
    "@prisma/nuxt",
    "nuxt-auth-utils",
    "notivue/nuxt",
    "@nuxt/image",
  ],
  devtools: { enabled: true },
  css: [
    "~/assets/style.css",
    "notivue/notification.css",
    "notivue/animations.css",
  ],
  runtimeConfig: {
    oauth: {
      google: {
        clientId: "",
        clientSecret: "",
      },
      facebook: {
        clientId: "",
        clientSecret: "",
      },
      instagram: {
        clientId: "",
        clientSecret: "",
      },
    },
  },
  app: {
    head: {
      title: "Pretty Girl",
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width,initial-scale=1" },
      ],
      link: [
        {
          rel: "icon",
          type: "image/x-icon",
          href: "/logo.webp",
        },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Nunito+Sans:ital,opsz,wght@0,6..12,200..1000;1,6..12,200..1000&display=swap",
        },
      ],
    },
  },
  notivue: {
    limit: 3,
    avoidDuplicates: true,
    notifications: {
      global: {
        duration: 5000,
      },
    },
  },
});
