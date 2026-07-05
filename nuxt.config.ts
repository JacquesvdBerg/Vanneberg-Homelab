import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
  },

  runtimeConfig: {
    supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    n8nApiKey: process.env.N8N_API_KEY || '',
    homelabSshHost: process.env.HOMELAB_SSH_HOST || '',
    homelabSshPort: process.env.HOMELAB_SSH_PORT || '22',
    homelabSshUser: process.env.HOMELAB_SSH_USER || '',
    homelabSshPrivateKey: process.env.HOMELAB_SSH_PRIVATE_KEY || '',
    public: {
      supabaseUrl: process.env.NUXT_PUBLIC_SUPABASE_URL || 'https://iypqcjkkafttiyvaaxta.supabase.co',
      supabaseKey: process.env.NUXT_PUBLIC_SUPABASE_ANON_KEY || '',
      appName: 'Vanneberg Hub',
    },
  },

  app: {
    head: {
      title: 'Vanneberg Hub',
      htmlAttrs: { class: 'dark', lang: 'en' },
      meta: [
        { name: 'description', content: 'Private productivity and homelab operating system' },
        { name: 'theme-color', content: '#06060b' },
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap',
        },
      ],
    },
  },

  typescript: {
    strict: true,
  },

  components: [
    {
      path: '~/components/ui',
      pathPrefix: false,
    },
  ],

  routeRules: {
    '/docs': { ssr: false },
  },
})
