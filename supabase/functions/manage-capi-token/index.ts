// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
// Deno resolves npm: imports and runtime globals outside the app TypeScript config.
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Cache-Control": "no-store",
      "Content-Type": "application/json",
    },
  });
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "GET" && request.method !== "POST") {
    return jsonResponse({ success: false, error: "Method not allowed." }, 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    console.error("CAPI token function is missing required Supabase environment.");
    return jsonResponse(
      { success: false, error: "Token service is not configured." },
      500,
    );
  }

  const authorization = request.headers.get("Authorization");
  const accessToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!accessToken) {
    return jsonResponse({ success: false, error: "Authentication required." }, 401);
  }

  const authClient = createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: authData, error: authError } =
    await authClient.auth.getUser(accessToken);

  if (authError || !authData.user) {
    return jsonResponse({ success: false, error: "Invalid or expired session." }, 401);
  }

  const serviceClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: role, error: roleError } = await serviceClient
    .from("user_roles")
    .select("role")
    .eq("user_id", authData.user.id)
    .eq("role", "admin")
    .maybeSingle();

  if (roleError) {
    console.error("Could not verify CAPI token administrator role:", roleError.message);
    return jsonResponse(
      { success: false, error: "Could not verify administrator access." },
      500,
    );
  }

  if (!role) {
    return jsonResponse(
      { success: false, error: "Only administrators can manage the CAPI token." },
      403,
    );
  }

  const { data: profile, error: profileError } = await serviceClient
    .from("profiles")
    .select("is_active")
    .eq("user_id", authData.user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Could not verify CAPI token administrator status:", profileError.message);
    return jsonResponse(
      { success: false, error: "Could not verify administrator status." },
      500,
    );
  }

  if (!profile || profile.is_active === false) {
    return jsonResponse(
      { success: false, error: "An active administrator account is required." },
      403,
    );
  }

  if (request.method === "GET") {
    const { data, error } = await serviceClient
      .from("capi_secrets")
      .select("access_token, updated_at")
      .eq("id", "global")
      .maybeSingle();

    if (error) {
      console.error("Could not read CAPI token status:", error.message);
      return jsonResponse(
        {
          success: false,
          error: "Could not read token status. Check that the capi_secrets migration is applied.",
        },
        500,
      );
    }

    const token = data?.access_token || "";
    return jsonResponse({
      success: true,
      has_token: Boolean(token),
      masked: token ? `••••••••${token.slice(-4)}` : null,
      updated_at: data?.updated_at || null,
    });
  }

  let body: { access_token?: unknown };
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ success: false, error: "Invalid JSON request body." }, 400);
  }

  if (
    typeof body.access_token !== "string" ||
    !body.access_token.trim() ||
    body.access_token.length > 10_000
  ) {
    return jsonResponse({ success: false, error: "A valid access token is required." }, 400);
  }

  const { error: saveError } = await serviceClient.from("capi_secrets").upsert(
    {
      id: "global",
      access_token: body.access_token.trim(),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" },
  );

  if (saveError) {
    console.error("Could not save CAPI token:", saveError.message);
    return jsonResponse(
      {
        success: false,
        error: "Could not save token. Check that the capi_secrets migration is applied.",
      },
      500,
    );
  }

  return jsonResponse({ success: true });
});
