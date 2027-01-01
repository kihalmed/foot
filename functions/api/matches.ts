/// <reference types="@cloudflare/workers-types" />
interface Env { FOOTBALL_DATA_TOKEN?: string; }
const headers = { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=60, s-maxage=120" };
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const date = url.searchParams.get("date");
  if (!env.FOOTBALL_DATA_TOKEN) {
    try {
      const matchUrl = date && /^\d{4}-\d{2}-\d{2}$/.test(date)
        ? `https://kooraksa.com/matches/${date}/`
        : "https://kooraksa.com/today-matches/";
      const upstream = await fetch(matchUrl, {
        headers: { "User-Agent": "Football-Live.com/1.0" },
        cf: { cacheTtl: 60, cacheEverything: true }
      });
      if (!upstream.ok) throw new Error(`Match source status ${upstream.status}`);
      const html = await upstream.text();
      const cards = html.match(/<a\b[^>]*class="[^"]*\bfc\b[^"]*"[^>]*>[\s\S]*?<\/a>/g) || [];
      const matches = cards.map((card, index) => {
        const attr = (name: string) => card.match(new RegExp(`\\b${name}="([^"]*)"`, "i"))?.[1] || "";
        const decode = (value: string) => value
          .replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#039;|&apos;/g, "'")
          .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#(\d+);/g, (_, n: string) => String.fromCharCode(Number(n)))
          .replace(/<[^>]+>/g, "").trim();
        const teamNames = Array.from(card.matchAll(/class="tm(?: h)?">[\s\S]*?<span>([^<]+)<\/span>/g), item => decode(item[1]));
        if (teamNames.length < 2) return null;
        const timestamp = Number(attr("data-ts"));
        const utcDate = Number.isFinite(timestamp) && timestamp > 0
          ? new Date(timestamp * 1000).toISOString()
          : new Date().toISOString();
        const sourceStatus = attr("data-st");
        const status = sourceStatus === "live" ? "IN_PLAY" : sourceStatus === "end" ? "FINISHED" : "SCHEDULED";
        const homeScore = attr("data-hs") ? Number(attr("data-hs")) : null;
        const awayScore = attr("data-as") ? Number(attr("data-as")) : null;
        return {
          id: attr("data-id") || `koora-${timestamp}-${index}`,
          utcDate,
          status,
          homeTeam: { id: attr("data-id") ? `${attr("data-id")}-home` : `home-${index}`, name: teamNames[0], tla: teamNames[0].slice(0, 3).toUpperCase() },
          awayTeam: { id: attr("data-id") ? `${attr("data-id")}-away` : `away-${index}`, name: teamNames[1], tla: teamNames[1].slice(0, 3).toUpperCase() },
          homeScore: Number.isFinite(homeScore) ? homeScore : null,
          awayScore: Number.isFinite(awayScore) ? awayScore : null,
          competition: decode(attr("data-lg")) || "Football",
          matchday: null,
          lastUpdated: new Date().toISOString()
        };
      }).filter(Boolean);
      return Response.json({ matches, source: "provider", updatedAt: new Date().toISOString(), delayed: true, sourceName: "Kooraksa" }, { headers });
    } catch (error) {
      return Response.json({ matches: [], source: "empty", delayed: true, error: "Match source temporarily unavailable." }, { status: 503, headers });
    }
  }
  const endpoint = new URL("https://api.football-data.org/v4/matches");
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) { endpoint.searchParams.set("dateFrom", date); endpoint.searchParams.set("dateTo", date); }
  try {
    const upstream = await fetch(endpoint.toString(), { headers: { "X-Auth-Token": env.FOOTBALL_DATA_TOKEN }, cf: { cacheTtl: 60, cacheEverything: true } });
    if (!upstream.ok) return Response.json({ matches: [], source: "empty", delayed: true, error: `Provider status ${upstream.status}` }, { status: 502, headers });
    const json: any = await upstream.json();
    const matches = (json.matches || []).map((m: any) => ({
      id: String(m.id), utcDate: m.utcDate, status: m.status,
      homeTeam: { id: String(m.homeTeam?.id || ""), name: m.homeTeam?.name || "TBD", tla: m.homeTeam?.tla },
      awayTeam: { id: String(m.awayTeam?.id || ""), name: m.awayTeam?.name || "TBD", tla: m.awayTeam?.tla },
      homeScore: m.score?.fullTime?.home ?? null, awayScore: m.score?.fullTime?.away ?? null,
      competition: m.competition?.name || "", matchday: m.matchday ?? null, lastUpdated: m.lastUpdated || null
    }));
    return Response.json({ matches, source: "provider", updatedAt: new Date().toISOString(), delayed: true }, { headers });
  } catch {
    return Response.json({ matches: [], source: "empty", delayed: true, error: "Provider temporarily unavailable." }, { status: 503, headers });
  }
};
