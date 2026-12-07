import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function createSafeSupabaseClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    console.warn("[AI Studio] Supabase not configured — using mock");
    const mockBucket = {
      upload: async () => ({ data: null, error: new Error("Supabase not configured") }),
      download: async () => ({ data: null, error: new Error("Supabase not configured") }),
      remove: async () => ({ data: null, error: null }),
      createSignedUrl: async () => ({ data: null, error: new Error("Supabase not configured") }),
    };
    return {
      rpc: async () => ({ data: null, error: null }),
      storage: { from: () => mockBucket },
    } as unknown as SupabaseClient;
  }
  return createClient(url, key);
}

export const supabase = createSafeSupabaseClient();