import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

async function encryptionKey(secret: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret));
  return crypto.subtle.importKey("raw", digest, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const encryptionSecret = Deno.env.get("INTEGRATION_ENCRYPTION_KEY");
  if (!url || !anon || !service || !encryptionSecret) {
    return json({ error: "Configuração incompleta. Define INTEGRATION_ENCRYPTION_KEY nos Secrets do Supabase." }, 503);
  }
  const authHeader = req.headers.get("Authorization") || "";
  const userClient = createClient(url, anon, { global: { headers: { Authorization: authHeader } } });
  const { data: auth, error: authError } = await userClient.auth.getUser();
  if (authError || !auth.user) return json({ error: "Sessão inválida. Inicia sessão novamente." }, 401);

  const admin = createClient(url, service);
  try {
    const input = await req.json();
    if (input.action === "utmify-status") {
      const { data, error } = await admin.from("integration_secrets").select("provider").eq("provider", "utmify").maybeSingle();
      if (error) throw error;
      return json({ configured: Boolean(data) });
    }
    if (input.action !== "save-utmify" || typeof input.token !== "string" || input.token.trim().length < 8) {
      return json({ error: "Token UTMify inválido." }, 400);
    }
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await encryptionKey(encryptionSecret);
    const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(input.token.trim()));
    const toHex = (bytes: Uint8Array) => Array.from(bytes).map(v => v.toString(16).padStart(2, "0")).join("");
    const { error } = await admin.from("integration_secrets").upsert({
      provider: "utmify",
      ciphertext: toHex(new Uint8Array(encrypted)),
      iv: toHex(iv),
      updated_by: auth.user.id,
      updated_at: new Date().toISOString(),
    }, { onConflict: "provider" });
    if (error) throw error;
    return json({ saved: true });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Não foi possível guardar a integração." }, 500);
  }
});
