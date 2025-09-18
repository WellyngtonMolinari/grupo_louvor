import withPWA from 'next-pwa';

const nextConfig = {
  // your Next.js config
};

export default withPWA({
  dest: 'public',
  register: true,
  skipWaiting: true,
})(nextConfig);


