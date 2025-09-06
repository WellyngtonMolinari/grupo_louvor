import withPWA from 'next-pwa';

const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['fra.cloud.appwrite.io'], // caso use storage do Appwrite
  },
};

export default withPWA({
  dest: 'public',
  register: true,
  skipWaiting: true,
  runtimeCaching: [
    {
      // Requisições ao Appwrite sempre vão direto para a rede
      urlPattern: /^https:\/\/fra\.cloud\.appwrite\.io\/v1\/.*$/,
      handler: 'NetworkOnly',
      options: {
        cacheName: 'appwrite-cache',
      },
    },
    {
      // Assets estáticos do Next.js (JS, CSS)
      urlPattern: /^\/_next\/.*$/,
      handler: 'StaleWhileRevalidate',
      options: {
        cacheName: 'static-resources',
        expiration: {
          maxEntries: 50,
          maxAgeSeconds: 7 * 24 * 60 * 60, // 7 dias
        },
      },
    },
    {
      // Imagens e fontes
      urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp|woff2?|eot|ttf|otf)$/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'images-fonts',
        expiration: {
          maxEntries: 100,
          maxAgeSeconds: 30 * 24 * 60 * 60, // 30 dias
        },
      },
    },
    {
      // Páginas HTML estáticas
      urlPattern: /^\/$/,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'html-cache',
        networkTimeoutSeconds: 5,
        expiration: {
          maxEntries: 10,
          maxAgeSeconds: 24 * 60 * 60, // 1 dia
        },
      },
    },
  ],
})(nextConfig);
