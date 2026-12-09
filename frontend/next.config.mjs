/** @type {import('next').NextConfig} */

/*
  BACKEND_URL = the Express API (../backend), e.g. http://localhost:5001
  The browser only ever talks to this website:
    /backend/*  -> BACKEND_URL/api/*      (public API + admin API)
    /uploads/*  -> BACKEND_URL/uploads/*  (uploaded images)
  So the admin login cookie stays first-party, httpOnly and SameSite=Strict.
  Without BACKEND_URL the site still works with its built-in content.
*/
const BACKEND_URL = (process.env.BACKEND_URL || "").replace(/\/$/, "");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

  async rewrites() {
    if (!BACKEND_URL) return [];
    return [
      { source: "/backend/:path*", destination: `${BACKEND_URL}/api/:path*` },
      { source: "/uploads/:path*", destination: `${BACKEND_URL}/uploads/:path*` },
    ];
  },

  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};

export default nextConfig;
