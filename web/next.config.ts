import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep the dev-mode route indicator away from the mobile bottom tab bar,
  // which otherwise sits in the same bottom-left corner during local testing.
  devIndicators: {
    position: "top-right",
  },
};

export default nextConfig;
