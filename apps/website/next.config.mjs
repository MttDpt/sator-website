/** @type {import('next').NextConfig} */
// allowedDevOrigins lets a phone on the same Wi-Fi load the dev server (otherwise Next blocks its scripts and the page stays static).
export default {
  agentRules: false,
  allowedDevOrigins: ['192.168.*.*', '10.*.*.*', '172.*.*.*', '*.local'],
  async redirects() {
    return process.env.SATOR_PUBLIC_SITE === '1'
      ? [{ source: '/review/:path*', destination: '/', permanent: false }]
      : [];
  },
};
