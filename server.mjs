import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(root, "dist");
const port = Number(process.env.PORT || 10000);
const footballToken = process.env.FOOTBALL_DATA_TOKEN;

const jsonHeaders = {
  "content-type": "application/json; charset=utf-8",
};

function sendJson(response, status, body, extraHeaders = {}) {
  response.writeHead(status, { ...jsonHeaders, ...extraHeaders });
  response.end(JSON.stringify(body));
}

async function getKooraksaMatches(date) {
  const matchUrl =
    date && /^\d{4}-\d{2}-\d{2}$/.test(date)
      ? `https://kooraksa.com/matches/${date}/`
      : "https://kooraksa.com/today-matches/";
  const upstream = await fetch(matchUrl, {
    headers: { "User-Agent": "Football-Live.com/1.0" },
  });
  if (!upstream.ok) throw new Error(`Match source status ${upstream.status}`);

  const html = await upstream.text();
  const cards =
    html.match(/<a\b[^>]*class="[^"]*\bfc\b[^"]*"[^>]*>[\s\S]*?<\/a>/g) || [];
  const matches = cards
    .map((card, index) => {
      const attr = (name) =>
        card.match(new RegExp(`\\b${name}="([^"]*)"`, "i"))?.[1] || "";
      const decode = (value) =>
        value
          .replace(/&amp;/g, "&")
          .replace(/&quot;/g, '"')
          .replace(/&#039;|&apos;/g, "'")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/<[^>]+>/g, "")
          .trim();
      const teamNames = Array.from(
        card.matchAll(/class="tm(?: h)?">[\s\S]*?<span>([^<]+)<\/span>/g),
        (item) => decode(item[1]),
      );
      if (teamNames.length < 2) return null;

      const timestamp = Number(attr("data-ts"));
      const utcDate =
        Number.isFinite(timestamp) && timestamp > 0
          ? new Date(timestamp * 1000).toISOString()
          : new Date().toISOString();
      const sourceStatus = attr("data-st");
      const status =
        sourceStatus === "live"
          ? "IN_PLAY"
          : sourceStatus === "end"
            ? "FINISHED"
            : "SCHEDULED";
      const homeScore = attr("data-hs") ? Number(attr("data-hs")) : null;
      const awayScore = attr("data-as") ? Number(attr("data-as")) : null;

      return {
        id: attr("data-id") || `koora-${timestamp}-${index}`,
        utcDate,
        status,
        homeTeam: {
          id: attr("data-id") ? `${attr("data-id")}-home` : `home-${index}`,
          name: teamNames[0],
          tla: teamNames[0].slice(0, 3).toUpperCase(),
        },
        awayTeam: {
          id: attr("data-id") ? `${attr("data-id")}-away` : `away-${index}`,
          name: teamNames[1],
          tla: teamNames[1].slice(0, 3).toUpperCase(),
        },
        homeScore: Number.isFinite(homeScore) ? homeScore : null,
        awayScore: Number.isFinite(awayScore) ? awayScore : null,
        competition: decode(attr("data-lg")) || "Football",
        matchday: null,
        lastUpdated: new Date().toISOString(),
      };
    })
    .filter(Boolean);

  return { matches, source: "provider", updatedAt: new Date().toISOString(), delayed: true, sourceName: "Kooraksa" };
}

async function handleMatches(requestUrl, response) {
  const date = requestUrl.searchParams.get("date");
  const cacheHeaders = {
    "cache-control": "public, max-age=60, s-maxage=120",
  };

  if (!footballToken) {
    try {
      const payload = await getKooraksaMatches(date);
      sendJson(response, 200, payload, cacheHeaders);
    } catch (error) {
      sendJson(response, 503, {
        matches: [],
        source: "empty",
        delayed: true,
        error: "Match source temporarily unavailable.",
      }, cacheHeaders);
    }
    return;
  }

  const endpoint = new URL("https://api.football-data.org/v4/matches");
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    endpoint.searchParams.set("dateFrom", date);
    endpoint.searchParams.set("dateTo", date);
  }

  try {
    const upstream = await fetch(endpoint, {
      headers: { "X-Auth-Token": footballToken },
    });
    if (!upstream.ok) {
      sendJson(response, 502, {
        matches: [],
        source: "empty",
        delayed: true,
        error: `Provider status ${upstream.status}`,
      }, cacheHeaders);
      return;
    }

    const json = await upstream.json();
    const matches = (json.matches || []).map((match) => ({
      id: String(match.id),
      utcDate: match.utcDate,
      status: match.status,
      homeTeam: {
        id: String(match.homeTeam?.id || ""),
        name: match.homeTeam?.name || "TBD",
        tla: match.homeTeam?.tla,
      },
      awayTeam: {
        id: String(match.awayTeam?.id || ""),
        name: match.awayTeam?.name || "TBD",
        tla: match.awayTeam?.tla,
      },
      homeScore: match.score?.fullTime?.home ?? null,
      awayScore: match.score?.fullTime?.away ?? null,
      competition: match.competition?.name || "",
      matchday: match.matchday ?? null,
      lastUpdated: match.lastUpdated || null,
    }));
    sendJson(response, 200, {
      matches,
      source: "provider",
      updatedAt: new Date().toISOString(),
      delayed: true,
    }, cacheHeaders);
  } catch {
    sendJson(response, 503, {
      matches: [],
      source: "empty",
      delayed: true,
      error: "Provider temporarily unavailable.",
    }, cacheHeaders);
  }
}

async function handleStandings(requestUrl, response) {
  const code = requestUrl.searchParams.get("competition") || "";
  if (!/^[A-Z0-9]{2,8}$/.test(code)) {
    sendJson(response, 400, { error: "Invalid competition code." });
    return;
  }
  if (!footballToken) {
    sendJson(response, 200, { standings: [], source: "empty", updatedAt: null });
    return;
  }

  try {
    const upstream = await fetch(
      `https://api.football-data.org/v4/competitions/${code}/standings`,
      { headers: { "X-Auth-Token": footballToken } },
    );
    if (!upstream.ok) {
      sendJson(response, 502, {
        standings: [],
        source: "empty",
        error: `Provider status ${upstream.status}`,
      });
      return;
    }

    const json = await upstream.json();
    const table =
      json.standings?.find((standing) => standing.type === "TOTAL")?.table || [];
    const standings = table.map((row) => ({
      position: row.position,
      team: {
        id: String(row.team.id),
        name: row.team.name,
        tla: row.team.tla,
      },
      playedGames: row.playedGames,
      won: row.won,
      draw: row.draw,
      lost: row.lost,
      points: row.points,
      goalsFor: row.goalsFor,
      goalsAgainst: row.goalsAgainst,
    }));
    sendJson(response, 200, {
      standings,
      source: "provider",
      updatedAt: new Date().toISOString(),
      delayed: true,
    }, { "cache-control": "public, max-age=300, s-maxage=900" });
  } catch {
    sendJson(response, 503, {
      standings: [],
      source: "empty",
      error: "Provider unavailable.",
    });
  }
}

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

async function serveStatic(requestUrl, response) {
  let pathname;
  try {
    pathname = decodeURIComponent(requestUrl.pathname);
  } catch {
    response.writeHead(400).end("Bad request");
    return;
  }

  const candidate = path.normalize(path.join(distDir, pathname));
  if (!candidate.startsWith(distDir)) {
    response.writeHead(403).end("Forbidden");
    return;
  }

  let file = candidate === distDir ? path.join(distDir, "index.html") : candidate;
  try {
    const fileStat = await stat(file);
    if (fileStat.isDirectory()) file = path.join(file, "index.html");
  } catch {
    file = path.join(distDir, "index.html");
  }

  try {
    const content = await readFile(file);
    const extension = path.extname(file);
    response.writeHead(200, {
      "content-type": mimeTypes[extension] || "application/octet-stream",
    });
    response.end(content);
  } catch {
    response.writeHead(404).end("Not found");
  }
}

const server = http.createServer(async (request, response) => {
  const requestUrl = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);

  if (request.method !== "GET") {
    response.writeHead(405).end("Method not allowed");
    return;
  }
  if (requestUrl.pathname === "/health") {
    response.writeHead(200, { "content-type": "text/plain" }).end("ok");
    return;
  }
  if (requestUrl.pathname === "/api/matches") {
    await handleMatches(requestUrl, response);
    return;
  }
  if (requestUrl.pathname === "/api/standings") {
    await handleStandings(requestUrl, response);
    return;
  }
  await serveStatic(requestUrl, response);
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Football Live listening on port ${port}`);
});
