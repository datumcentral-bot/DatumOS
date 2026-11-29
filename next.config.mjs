import { realpathSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const webpackModule = require("next/dist/compiled/webpack/webpack");
webpackModule.init();
const webpack = webpackModule.webpack;

if (process.platform === "win32") {
  const cwd = process.cwd();
  const isJunction = cwd.toLowerCase().startsWith("c:\\datumos");
  if (!isJunction) {
    try {
      const canonical = realpathSync.native(cwd);
      if (canonical && canonical !== cwd) {
        process.chdir(canonical);
        console.log(`[next.config] cwd canonicalized to ${canonical}`);
      }
    } catch {
      // non-fatal
    }
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep the local demonstration cache separate from other build processes.
  distDir: process.env.DATUM_DEMO_ISOLATED === "1" ? ".next-live-demo" : ".next",
  reactStrictMode: true,
  allowedDevOrigins: ["*.trycloudflare.com", "trycloudflare.com"],
  eslint: { ignoreDuringBuilds: false },
  typescript: { ignoreBuildErrors: false },
  experimental: {
    workerThreads: false,
    cpus: 1,
  },
  // ── BATCH 13: SECURITY HEADERS ──────────────────────────────────────────
  // CSP is REPORT-ONLY (non-blocking) so existing functionality is preserved.
  // Promote to enforced only after browser evidence shows no violations.
  async headers() {
    const isProdHttps = process.env.VERCEL === "1" && process.env.NODE_ENV === "production";

    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' data: https://fonts.gstatic.com",
      "img-src 'self' data: blob: https:",
      "connect-src 'self' https://api.openai.com https://connect.trimble.com https://hooks.zapier.com https://www.googleapis.com ws: wss:",
      "frame-src 'self' https://*.livekit.cloud https://livekit.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self'",
    ].join("; ");

    const base = [
      { key: "Content-Security-Policy-Report-Only", value: csp },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=()" },
    ];

    if (isProdHttps) {
      base.push({
        key: "Strict-Transport-Security",
        value: "max-age=63072000; includeSubDomains",
      });
    }

    return [{ source: "/:path*", headers: base }];
  },
  webpack(config) {
    if (process.platform === "win32") {
      // Narrow guard (2026-09-28). The two replacement rules this replaces were
      // unanchored, so they matched ANY request path containing the project
      // folder name - including Next.js's own files under node_modules/next/dist.
      // Because the replacement string itself contained "DATUM INITIATIVE 2026",
      // a second match pass re-wrote the already-rewritten string, producing the
      // observed doubled path and corrupting BOTH the production build and
      // `next dev`. The predicate below restricts the rewrite to app source only.
      const projectRoot = realpathSync.native(process.cwd());
      const srcRoot = path.join(projectRoot, "src") + path.sep;
      config.plugins.push({
        apply(compiler) {
          const NormalModuleReplacementPlugin =
            compiler.webpack.NormalModuleReplacementPlugin;
          compiler.hooks.normalModuleFactory.tap("DatumOsPathRewriteGuard", (nmf) => {
            nmf.hooks.beforeResolve.tap("DatumOsPathRewriteGuard", (result) => {
              const request = result.request;
              if (typeof request !== "string") return;
              // Never touch dependencies, Next.js internals, or build output.
              const posix = request.split(path.sep).join("/");
              if (
                posix.includes("/node_modules/") ||
                posix.startsWith("next/") ||
                posix.startsWith("@") ||
                posix.includes("/.next/")
              ) {
                return;
              }
              // Only apply the original rewrite to requests inside app src.
              if (request.startsWith(srcRoot)) {
                result.request = request.replace(
                  /DATUM INITIATIVE 2026[\\/]DATUMOS/g,
                  "DATUM INITIATIVE 2026/DatumOS"
                );
              }
            });
          });
        },
      });
    }
    return config;
  },
};

export default nextConfig;