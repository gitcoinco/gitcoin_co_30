import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    dangerouslyAllowSVG: false,
    dangerouslyAllowLocalIP: false,
    maximumRedirects: 0,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'none'; script-src 'none'; sandbox;",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "raw.githubusercontent.com",
        port: "",
        pathname: "/gitcoinco/gitcoin_co_30/**",
        search: "",
      },
      // GitHub-hosted issue attachment images (used in preview page)
      {
        protocol: "https",
        hostname: "user-images.githubusercontent.com",
        port: "",
        pathname: "/**",
        search: "",
      },
      {
        protocol: "https",
        hostname: "github-production-user-asset-6210df.s3.amazonaws.com",
        port: "",
        pathname: "/**",
        search: "",
      },
    ],
  },

  // Prevent large packages from being bundled into serverless functions
  serverExternalPackages: ["three", "@react-three/fiber", "@react-three/drei"],

  experimental: {
    // outputFileTracingExcludes is valid but missing from the TS types
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ...({
      outputFileTracingExcludes: {
        // Exclude the banner images and three.js from all serverless function
        // bundles — they are served as static files and don't need to be
        // bundled into functions like opengraph-image routes
        "**": [
          "./**/*.pdf",
          "public/content-images/**",
          "node_modules/three/**",
          "node_modules/@react-three/**",
        ],
      },
    } as any),
  },

  async headers() {
    return [
      {
        source: "/content-images/:path*.svg",
        headers: [
          { key: "Content-Security-Policy", value: "sandbox" },
          { key: "Content-Disposition", value: "attachment" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },

  async redirects() {
    return [
      {
        source: "/whitepaper",
        destination: "https://transmission.gitcoin.co/",
        permanent: false,
      },
      {
        source: "/whitepaper/:path*",
        destination: "https://transmission.gitcoin.co/",
        permanent: false,
      },
      {
        source: "/privacy",
        destination: "/privacy-policy",
        permanent: true,
      },
      {
        source: "/contact",
        destination: "/partner",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/generator/:path*",
        destination: "https://octaviaan.github.io/Chladni-Particles/:path*",
      },
      // gitcoin.co rewrites
      // medium - on webflow
      {
        source: "/blog",
        destination: "https://app.gitcoin.co/blog",
      },
      {
        source: "/blog/:path*",
        destination: "https://app.gitcoin.co/blog/:path*",
      },
      {
        source: "/blog/tag/:path*",
        destination: "https://app.gitcoin.co/blog/tag/:path*",
      },

    ];
  },
};

export default nextConfig;
