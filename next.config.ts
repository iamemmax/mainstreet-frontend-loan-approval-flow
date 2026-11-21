import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    // Loan files (collateral photos, identity photos, documents) are stored on Cloudinary.
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
  },
}

export default nextConfig
