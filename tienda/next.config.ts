import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  allowedDevOrigins: ["127.0.0.1"],
  // OAuth callback URLs contain ephemeral login parameters.
  logging: { incomingRequests: { ignore: [/^\/acceso-ensayo(?:[/?]|$)/] } },
};
export default config;
