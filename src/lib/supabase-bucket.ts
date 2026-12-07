import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function createSafeBucketClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) {
    console.warn("[AI Studio] Supabase storage not configured — using mock");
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

export const supabase_bucket = createSafeBucketClient();

export const uploadToSupabase = async (
  videoName: string,
  file: any,
  userId: string,
) => {
  // Create Supabase client with service key

  // Set the user_id as a PostgreSQL setting
  await supabase_bucket.rpc("set_claim", { claim: "app.user_id", value: userId });

  const { data: uploadData, error } = await supabase_bucket.storage
    .from("yt_comment_bucket")
    .upload(`csv-files/${videoName}_${Date.now()}.csv`, file, {
      // cacheControl: '3600',
      // upsert: false,
      contentType: "text/csv",
    });

  if (error) {
    throw new Error();
  }

  return uploadData;
};
