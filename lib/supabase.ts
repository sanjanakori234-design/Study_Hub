import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const NOTES_BUCKET = "notes";

export async function uploadNoteToSupabase(
  file: File | Buffer,
  fileName: string,
  contentType: string = "text/plain"
): Promise<{ path: string; url: string }> {
  const filePath = `uploads/${Date.now()}_${fileName}`;

  const { error } = await supabase.storage
    .from(NOTES_BUCKET)
    .upload(filePath, file, { contentType, upsert: false });

  if (error) throw new Error(`Supabase upload failed: ${error.message}`);

  const { data } = supabase.storage.from(NOTES_BUCKET).getPublicUrl(filePath);

  return { path: filePath, url: data.publicUrl };
}

export async function listUploadedNotes(): Promise<{ name: string; url: string; created_at: string | undefined }[]> {
  const { data, error } = await supabase.storage.from(NOTES_BUCKET).list("uploads/", {
    limit: 50,
    sortBy: { column: "created_at", order: "desc" },
  });

  if (error) throw new Error(`Supabase list failed: ${error.message}`);

  return (data ?? []).map((f: any) => ({
    name: f.name,
    url: supabase.storage.from(NOTES_BUCKET).getPublicUrl(`uploads/${f.name}`).data.publicUrl,
    created_at: f.created_at || undefined,
  }));
}
