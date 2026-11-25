import type { SupabaseClient } from "@supabase/supabase-js";

export type ImageBucket =
  | "profile-images"
  | "project-images"
  | "certificate-images";

export const IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

function sanitizeFilename(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "image";
  return base
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9.\-_]/g, "")
    .slice(-80);
}

export interface UploadResult {
  url: string;
  path: string;
}

export async function uploadImage(
  supabase: SupabaseClient,
  bucket: ImageBucket,
  userId: string,
  file: File
): Promise<UploadResult> {
  if (!file || file.size === 0) {
    throw new Error("File tidak ditemukan.");
  }
  if (!IMAGE_MIME_TYPES.includes(file.type)) {
    throw new Error("Tipe file tidak diizinkan. Gunakan JPG, PNG, WEBP, atau GIF.");
  }
  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error("Ukuran gambar maksimal 5 MB.");
  }

  const filename = `${Date.now()}-${sanitizeFilename(file.name)}`;
  const path = `${userId}/${filename}`;
  const bytes = new Uint8Array(await file.arrayBuffer());

  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, bytes, { contentType: file.type, upsert: false });

  if (error) {
    throw new Error(`Upload gagal: ${error.message}`);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return { url: data.publicUrl, path };
}

export async function removeImage(
  supabase: SupabaseClient,
  bucket: ImageBucket,
  publicUrl: string
): Promise<void> {
  const marker = `/object/public/${bucket}/`;
  const index = publicUrl.indexOf(marker);
  if (index === -1) return;
  const path = decodeURIComponent(publicUrl.slice(index + marker.length));
  await supabase.storage.from(bucket).remove([path]);
}
