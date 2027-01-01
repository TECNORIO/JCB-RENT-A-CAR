// Ficheiros privados (documentos, contratos, inspeções). Com Supabase: bucket privado;
// sem Supabase (dev): pasta .data/<bucket>/ fora do git.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

export type Bucket = "documents" | "contracts" | "inspections" | "invoices" | "fleet";

function hasSupabase(): boolean {
  return Boolean(process.env["SUPABASE_URL"] && process.env["SUPABASE_SERVICE_ROLE_KEY"]);
}

export async function putFile(
  bucket: Bucket,
  key: string,
  bytes: Uint8Array,
  mime: string,
): Promise<string> {
  if (hasSupabase()) {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.storage
      .from(bucket)
      .upload(key, bytes, { contentType: mime, upsert: true });
    if (error) throw new Error(`storage_upload: ${error.message}`);
    return `${bucket}/${key}`;
  }
  const file = path.join(process.cwd(), ".data", bucket, key);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, bytes);
  return `${bucket}/${key}`;
}

export async function getFile(storagePath: string): Promise<Uint8Array> {
  const [bucket, ...rest] = storagePath.split("/");
  const key = rest.join("/");
  if (hasSupabase()) {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.storage.from(bucket!).download(key);
    if (error || !data) throw new Error(`storage_download: ${error?.message}`);
    return new Uint8Array(await data.arrayBuffer());
  }
  return new Uint8Array(await readFile(path.join(process.cwd(), ".data", bucket!, key)));
}

export async function deleteFile(storagePath: string): Promise<void> {
  const [bucket, ...rest] = storagePath.split("/");
  const key = rest.join("/");
  if (hasSupabase()) {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.storage.from(bucket!).remove([key]);
    return;
  }
  await rm(path.join(process.cwd(), ".data", bucket!, key), { force: true });
}
