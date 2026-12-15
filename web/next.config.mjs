const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? '';
// A same-origin path such as /api is already covered by 'self'.
const apiOrigin = /^https?:\/\//.test(apiUrl) ? new URL(apiUrl).origin : '';
const isDevelopment = process.env.NODE_ENV !== 'production';

// A new script, font, image, frame or API origin is a security change:
// update this policy and say so in the task summary (security-env.mdc).
const csp = [
  "default-src 'self'",
  "font-src 'self' data:",
  "img-src 'self' data: blob:",
  `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  `connect-src 'self' ${apiOrigin}`.trim(),
  "base-uri 'self'",
  "form-action 'self'",
  "worker-src 'self'",
  "manifest-src 'self'",
];
const panelCsp = [...csp, "frame-ancestors 'self'"].join('; ');
// Public lead forms (/f/{token}) and the website chat box (/chat/{token})
// are embedded on the tenant's own website,
// so any site may frame them. They hold no session and no panel data.
const publicFormCsp = [...csp, 'frame-ancestors *'].join('; ');

const commonHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: isDevelopment ? undefined : 'standalone',
  reactStrictMode: true,
  compress: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        // The offline worker must be checked for a new version on every load.
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'no-cache' },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
      {
        source: '/((?!f/|chat/).*)',
        headers: [
          { key: 'Content-Security-Policy', value: panelCsp },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          ...commonHeaders,
        ],
      },
      {
        source: '/f/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: publicFormCsp },
          ...commonHeaders,
        ],
      },
      {
        source: '/chat/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: publicFormCsp },
          ...commonHeaders,
        ],
      },
    ];
  },
};

export default nextConfig;
