/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    const api = process.env.API_URL || "http://localhost:3001";
    return {
      beforeFiles: [
        { source: "/", destination: "/index.html" },
        { source: "/products", destination: "/products.html" },
        { source: "/product-detail", destination: "/product-detail.html" },
        { source: "/checkout", destination: "/checkout.html" },
        { source: "/loyalty-club", destination: "/loyalty-club.html" },
        { source: "/magazine", destination: "/magazine.html" },
        { source: "/about", destination: "/about.html" },
        { source: "/contact", destination: "/contact.html" },
        { source: "/design-system", destination: "/design-system.html" },
      ],
      afterFiles: [
        { source: "/backend/:path*", destination: `${api}/api/v1/:path*` },
      ],
    };
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com data:",
              "img-src 'self' data: blob: https:",
              "connect-src 'self' http://localhost:3000 http://localhost:3001 http://127.0.0.1:3000 http://127.0.0.1:3001",
              "frame-ancestors 'none'",
              "form-action 'self'",
              "base-uri 'self'",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
