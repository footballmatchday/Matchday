import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigins = new Set([
  "https://footballmatchday.github.io",
  "capacitor://localhost",
  "http://localhost",
  "https://localhost",
  "http://127.0.0.1",
]);

function corsHeaders(origin: string | null) {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  if (origin && allowedOrigins.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

function json(body: Record<string, unknown>, status: number, origin: string | null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders(origin),
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}

function hasRecentPasswordAuthentication(token: string, now: number): boolean {
  try {
    const payload = token.split(".")[1];
    if (!payload) return false;
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const claims = JSON.parse(atob(padded));
    if (!Array.isArray(claims.amr)) return false;

    return claims.amr.some((entry: unknown) => {
      if (!entry || typeof entry !== "object") return false;
      const method = (entry as { method?: unknown }).method;
      const timestamp = (entry as { timestamp?: unknown }).timestamp;
      return method === "password"
        && Number.isFinite(timestamp)
        && Number(timestamp) <= now + 30
        && now - Number(timestamp) <= 5 * 60;
    });
  } catch {
    return false;
  }
}

async function listAllUserFiles(admin: ReturnType<typeof createClient>, prefix: string): Promise<string[]> {
  const paths: string[] = [];
  let offset = 0;
  const pageSize = 100;

  while (true) {
    const { data, error } = await admin.storage.from("matchday-media").list(prefix, {
      limit: pageSize,
      offset,
      sortBy: { column: "name", order: "asc" },
    });
    if (error) throw new Error("No se pudieron enumerar los archivos privados del usuario.");

    const entries = data || [];
    for (const entry of entries) {
      const path = prefix ? prefix + "/" + entry.name : entry.name;
      if (entry.id === null) {
        paths.push(...await listAllUserFiles(admin, path));
      } else {
        paths.push(path);
      }
    }

    if (entries.length < pageSize) break;
    offset += entries.length;
  }

  return paths;
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") {
    if (origin && !allowedOrigins.has(origin)) return new Response("Origen no permitido", { status: 403 });
    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  }
  if (req.method !== "POST") return json({ error: "Método no permitido." }, 405, origin);
  if (origin && !allowedOrigins.has(origin)) return json({ error: "Origen no permitido." }, 403, origin);

  try {
    const authorization = req.headers.get("authorization") || "";
    const tokenMatch = authorization.match(/^Bearer\\s+(.+)$/i);
    if (!tokenMatch) return json({ error: "Se necesita una sesión iniciada." }, 401, origin);
    const accessToken = tokenMatch[1];

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      return json({ error: "El servicio de eliminación no está configurado correctamente." }, 500, origin);
    }

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: "Bearer " + accessToken } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: userData, error: userError } = await userClient.auth.getUser(accessToken);
    if (userError || !userData.user) return json({ error: "La sesión no es válida. Vuelve a iniciar sesión." }, 401, origin);

    // iat only proves that a token was issued recently; a refreshed stolen
    // session can also receive a new iat. Require Supabase's signed AMR claim
    // to show a recent password authentication instead.
    const now = Math.floor(Date.now() / 1000);
    if (!hasRecentPasswordAuthentication(accessToken, now)) {
      return json({ error: "Por seguridad, vuelve a confirmar tu contraseña e inténtalo otra vez." }, 401, origin);
    }

    const body = await req.json().catch(() => ({}));
    if (body?.confirmation !== "ELIMINAR") {
      return json({ error: "Falta la confirmación explícita de eliminación." }, 400, origin);
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // Only delete files in the authenticated user's own top-level folder.
    const userPrefix = userData.user.id;
    const paths = await listAllUserFiles(admin, userPrefix);
    for (let i = 0; i < paths.length; i += 1000) {
      const { error } = await admin.storage.from("matchday-media").remove(paths.slice(i, i + 1000));
      if (error) {
        return json({ error: "No se pudieron eliminar todos los archivos. La cuenta sigue activa; puedes volver a intentarlo." }, 500, origin);
      }
    }

    // matches and plans reference auth.users with ON DELETE CASCADE.
    // Supabase Auth deletion is performed only after Storage is empty.
    const { error: deleteError } = await admin.auth.admin.deleteUser(userPrefix);
    if (deleteError) {
      return json({ error: "Los archivos se han eliminado, pero no se pudo eliminar la cuenta. Contacta con soporte para completar la solicitud." }, 500, origin);
    }

    return json({ success: true }, 200, origin);
  } catch (error) {
    console.error("delete-account failed:", error);
    return json({ error: "No se pudo completar la eliminación. La cuenta no se ha confirmado como eliminada; inténtalo de nuevo o contacta con soporte." }, 500, origin);
  }
});
