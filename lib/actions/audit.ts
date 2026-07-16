import "server-only";

import type { Json } from "@/lib/supabase/database.types";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

export async function writeAudit(
  supabase: SupabaseClient<Database>,
  input: {
    organizationId: string;
    actorProfileId: string;
    action: string;
    entityType: string;
    entityId?: string | null;
    metadata?: Json;
  },
) {
  const { error } = await supabase.from("audit_logs").insert({
    organization_id: input.organizationId,
    actor_profile_id: input.actorProfileId,
    action: input.action,
    entity_type: input.entityType,
    entity_id: input.entityId,
    metadata: input.metadata ?? {},
  });
  if (error) throw new Error(`No se pudo registrar la auditoría: ${error.message}`);
}
