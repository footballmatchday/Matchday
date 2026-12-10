// MATCHDAY - API-Football proxy. Keep API_FOOTBALL_KEY in Supabase secrets only.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const cache = new Map<string, { expires: number; value: unknown }>();
const TOP_LEAGUES = [
  "premier league", "la liga", "laliga", "serie a", "bundesliga", "ligue 1",
  "uefa champions league", "champions league"
];
const json = (body: unknown, status = 200, extraHeaders: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", ...extraHeaders },
  });

function getPublishableKey() {
  const legacyKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (legacyKey) return legacyKey;
  try {
    const keys = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") || "{}");
    return typeof keys.default === "string" ? keys.default : null;
  } catch {
    return null;
  }
}

async function consumeRateLimit(authorization: string, requestCost: number) {
  const url = Deno.env.get("SUPABASE_URL");
  const publishableKey = getPublishableKey();
  if (!url || !publishableKey) throw new Error("No se pudo inicializar la protección de uso.");
  const response = await fetch(url.replace(/\/$/, "") + "/rest/v1/rpc/matchday_consume_api_rate_limit", {
    method: "POST",
    headers: {
      "apikey": publishableKey,
      "Authorization": authorization,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ p_cost: requestCost }),
  });
  if (!response.ok) {
    console.error("No se pudo comprobar el límite de uso:", response.status);
    throw new Error("No se pudo comprobar el límite de uso.");
  }
  return await response.json();
}

async function api(path: string) {
  const key = Deno.env.get("API_FOOTBALL_KEY");
  if (!key) throw new Error("Falta configurar API_FOOTBALL_KEY en los secretos de Supabase.");
  const cached = cache.get(path);
  if (cached && cached.expires > Date.now()) return cached.value;
  const response = await fetch("https://v3.football.api-sports.io/" + path, {
    headers: { "x-apisports-key": key },
  });
  if (!response.ok) throw new Error("API-Football respondió HTTP " + response.status);
  const payload = await response.json();
  if (payload.errors && Object.keys(payload.errors).length) {
    throw new Error("API-Football devolvió un error en la consulta.");
  }
  cache.set(path, { expires: Date.now() + 10 * 60 * 1000, value: payload });
  return payload;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);

  const authorization = req.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return json({ error: "Se necesita una sesión válida." }, 401);
  }

  try {
    const contentLength = Number(req.headers.get("Content-Length") || 0);
    if (contentLength > 4096) return json({ error: "Solicitud demasiado grande." }, 413);

    // Enforce the limit while reading, including requests without Content-Length.
    const reader = req.body?.getReader();
    if (!reader) return json({ error: "Solicitud no válida." }, 400);
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > 4096) {
        await reader.cancel();
        return json({ error: "Solicitud demasiado grande." }, 413);
      }
      chunks.push(value);
    }
    const rawBody = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      rawBody.set(chunk, offset);
      offset += chunk.byteLength;
    }

    let body: any;
    try {
      body = JSON.parse(new TextDecoder().decode(rawBody));
    } catch {
      return json({ error: "Solicitud no válida." }, 400);
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return json({ error: "Solicitud no válida." }, 400);
    }

    let requestPath = "";
    if (body.action === "fixtures") {
      const date = String(body.date || "");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return json({ error: "Fecha no válida" }, 400);
      }
      const parsedDate = new Date(date + "T00:00:00.000Z");
      if (!Number.isFinite(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
        return json({ error: "Fecha no válida" }, 400);
      }
      requestPath = "fixtures?date=" + encodeURIComponent(date);
    } else if (body.action === "details") {
      const fixtureId = Number(body.fixtureId);
      if (!Number.isSafeInteger(fixtureId) || fixtureId <= 0) {
        return json({ error: "Identificador no válido" }, 400);
      }
      requestPath = "details?fixture=" + fixtureId;
    } else {
      return json({ error: "Acción no reconocida" }, 400);
    }

    // The database derives auth.uid() from the verified caller JWT.
    // If the database check is unavailable, fail closed before contacting API-Football.
    const quota = await consumeRateLimit(authorization, body.action === "details" ? 3 : 1);
    if (!quota?.allowed) {
      const retryAfter = Math.max(1, Number(quota?.retry_after_seconds) || 60);
      return json(
        { error: "Has alcanzado el límite temporal de consultas. Inténtalo más tarde.", retryAfterSeconds: retryAfter },
        429,
        { "Retry-After": String(retryAfter) },
      );
    }

    if (body.action === "fixtures") {
      const payload = await api(requestPath);
      const fixtures = (payload.response || []).filter((item: any) => {
        const name = String(item.league?.name || "").toLowerCase();
        return TOP_LEAGUES.includes(name);
      });
      return json({ response: fixtures });
    }

    const fixtureId = Number(body.fixtureId);
    const [statistics, lineups, events] = await Promise.all([
      api("fixtures/statistics?fixture=" + fixtureId),
      api("fixtures/lineups?fixture=" + fixtureId),
      api("fixtures/events?fixture=" + fixtureId),
    ]);
    return json({
      statistics: statistics.response || [],
      lineups: lineups.response || [],
      events: events.response || [],
    });
  } catch (error) {
    console.error("Error en matchday-football-data:", error);
    return json({ error: "No se pudieron consultar los datos futbolísticos. Inténtalo más tarde." }, 502);
  }
});
