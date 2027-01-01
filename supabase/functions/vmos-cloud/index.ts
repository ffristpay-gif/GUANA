const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const accessKey = Deno.env.get("VMOS_ACCESS_KEY_ID");
  const secretKey = Deno.env.get("VMOS_SECRET_ACCESS_KEY");
  if (!accessKey || !secretKey) {
    return json({
      error: "VMOS não configurado. Define VMOS_ACCESS_KEY_ID e VMOS_SECRET_ACCESS_KEY nos Secrets das Supabase Edge Functions.",
      configured: false,
    }, 503);
  }

  try {
    const input = await req.json().catch(() => ({}));
    if (input.action !== "list") return json({ error: "Acção não suportada." }, 400);

    const path = "/vcpcloud/api/padApi/userPadList";
    const body = JSON.stringify({
      page: Number.isInteger(input.page) && input.page > 0 ? input.page : 1,
      rows: 100,
    });
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const signSource = new TextEncoder().encode(secretKey + timestamp + path + body);
    const digest = await crypto.subtle.digest("SHA-256", signSource);
    const signature = Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");

    const upstream = await fetch("https://api.vmoscloud.com" + path, {
      method: "POST",
      headers: {
        "X-Access-Key": accessKey,
        "X-Timestamp": timestamp,
        "X-Sign": signature,
        "Content-Type": "application/json",
        "Accept-Language": "en",
      },
      body,
    });

    const result = await upstream.json().catch(() => null);
    if (!upstream.ok) {
      return json({ error: "VMOS respondeu com HTTP " + upstream.status, details: result }, 502);
    }
    if (!result || result.code !== 200) {
      return json({ error: result?.msg || "A API VMOS não confirmou a consulta.", details: result }, 502);
    }
    return json({ configured: true, ...result });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Erro interno ao consultar VMOS." }, 500);
  }
});
