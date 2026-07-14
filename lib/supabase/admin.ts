import "server-only";

import { createClient } from "@supabase/supabase-js";
import { getServiceRoleKey, publicEnv } from "@/lib/env";
import type { Database } from "./database.types";

/**
 * Service-role client — bypasses RLS. Use ONLY in trusted server code for
 * privileged operations (creating auth users, storage cleanup, demo seed).
 * Never import this from a Client Component.
 */
export function createAdminClient() {
  return createClient<Database>(publicEnv.supabaseUrl, getServiceRoleKey(), {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
