/** @type {import("next").NextConfig} */
const config = {
  output: "export",
  turbopack: { root: import.meta.dirname },
  agentRules: false,
  experimental: { agentUpgrade: false },
  images: { unoptimized: true },
  devIndicators: false,
};

export default config;
