import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // The audit log was replaced by the activity log, which now has its own page for every role.
      { source: "/admin/audit", destination: "/activity", permanent: false },
      { source: "/admin/activity", destination: "/activity", permanent: false },
      // Loans waiting to be paid out are under Applications now ("Waiting on you" for disbursement).
      { source: "/handover", destination: "/applications", permanent: false },
    ]
  },
  images: {
    // Loan files (collateral photos, identity photos, documents) are stored on Cloudinary.
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
  },
}

export default nextConfig
