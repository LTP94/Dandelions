import "server-only";

import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

export type Organization =
  Database["public"]["Tables"]["organizations"]["Row"];

/** The current user's organization (RLS scopes to a single row). */
export const getOrganization = cache(async (): Promise<Organization | null> => {
  const supabase = await createClient();
  const { data } = await supabase.from("organizations").select("*").maybeSingle();
  return (data as Organization | null) ?? null;
});
