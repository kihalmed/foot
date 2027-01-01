/// <reference types="@cloudflare/workers-types" />
interface Env { FOOTBALL_DATA_TOKEN?: string; }
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const code = new URL(request.url).searchParams.get("competition") || "";
  if (!/^[A-Z0-9]{2,8}$/.test(code)) return Response.json({ error: "Invalid competition code." }, { status: 400 });
  if (!env.FOOTBALL_DATA_TOKEN) return Response.json({ standings: [], source: "empty", updatedAt: null });
  try {
    const res = await fetch(`https://api.football-data.org/v4/competitions/${code}/standings`, {
      headers: { "X-Auth-Token": env.FOOTBALL_DATA_TOKEN }, cf: { cacheTtl: 900, cacheEverything: true }
    });
    if (!res.ok) return Response.json({ standings: [], source: "empty", error: `Provider status ${res.status}` }, { status: 502 });
    const json: any = await res.json();
    const table = json.standings?.find((s: any) => s.type === "TOTAL")?.table || [];
    const standings = table.map((r: any) => ({
      position: r.position, team: { id: String(r.team.id), name: r.team.name, tla: r.team.tla },
      playedGames: r.playedGames, won: r.won, draw: r.draw, lost: r.lost,
      points: r.points, goalsFor: r.goalsFor, goalsAgainst: r.goalsAgainst
    }));
    return Response.json({ standings, source: "provider", updatedAt: new Date().toISOString(), delayed: true }, { headers: { "cache-control": "public, max-age=300, s-maxage=900" } });
  } catch { return Response.json({ standings: [], source: "empty", error: "Provider unavailable." }, { status: 503 }); }
};
