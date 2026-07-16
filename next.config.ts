import type { NextConfig } from "next";

// Invoice files upload directly to Supabase Storage from the browser, so no
// large binary passes through a Server Action. The default body limit is fine.
const nextConfig: NextConfig = {};

export default nextConfig;
