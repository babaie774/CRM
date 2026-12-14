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
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: isDevelopment ? undefined : 'standalone',
  reactStrictMode: true,
  compress: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
