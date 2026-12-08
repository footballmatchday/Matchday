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
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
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
  if (payload.errors && Object.keys(payload.errors).length) throw new Error("API-Football: " + JSON.stringify(payload.errors));
  cache.set(path, { expires: Date.now() + 10 * 60 * 1000, value: payload });
  return payload;
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);
  try {
    const body = await req.json();
    if (body.action === "fixtures") {
      const date = String(body.date || "");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json({ error: "Fecha no válida" }, 400);
      const payload = await api("fixtures?date=" + encodeURIComponent(date));
      const fixtures = (payload.response || []).filter((item: any) => {
        const name = String(item.league?.name || "").toLowerCase();
        return TOP_LEAGUES.includes(name);
      });
      return json({ response: fixtures });
    }
    if (body.action === "details") {
      const fixtureId = Number(body.fixtureId);
      if (!Number.isSafeInteger(fixtureId) || fixtureId <= 0) return json({ error: "Identificador no válido" }, 400);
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
    }
    return json({ error: "Acción no reconocida" }, 400);
  } catch (error) {
    return json({ error: String(error?.message || error) }, 502);
  }
});
