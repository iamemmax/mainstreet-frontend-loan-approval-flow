import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Counter-offer emails link to the front end through the backend's COUNTER_OFFER_URL. Forward the plural and
  // "offers" spellings too, so a link written either way still opens the answer page.
  async redirects() {
    return [
      { source: "/counter-offers", destination: "/counter-offer", permanent: false },
      { source: "/counter-offers/:loanId", destination: "/counter-offer/:loanId", permanent: false },
      { source: "/offers/:token", destination: "/offer/:token", permanent: false },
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
