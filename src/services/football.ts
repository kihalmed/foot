import type { Match, StandingRow } from "../types";
const demo = import.meta.env.VITE_DEMO_MODE === "true";
export interface FootballResponse<T> { data: T; source: "provider" | "demo" | "empty"; updatedAt: string | null; delayed: boolean; }
export async function getMatches(date?: string): Promise<FootballResponse<Match[]>> {
  try {
    const query = date ? `?date=${encodeURIComponent(date)}` : "";
    const response = await fetch(`/api/matches${query}`);
    if (!response.ok) throw new Error(`Football API returned ${response.status}`);
    const payload = await response.json();
    return { data: payload.matches || [], source: payload.source || "provider", updatedAt: payload.updatedAt || null, delayed: payload.delayed !== false };
  } catch (error) {
    console.error("Could not load football matches", error);
    return { data: demo ? demoMatches() : [], source: demo ? "demo" : "empty", updatedAt: null, delayed: true };
  }
}
export async function getStandings(code: string): Promise<FootballResponse<StandingRow[]>> {
  try {
    const response = await fetch(`/api/standings?competition=${encodeURIComponent(code)}`);
    if (!response.ok) throw new Error(`Standings API returned ${response.status}`);
    const payload = await response.json();
    return { data: payload.standings || [], source: payload.source || "provider", updatedAt: payload.updatedAt || null, delayed: true };
  } catch (error) {
    console.error("Could not load standings", error);
    return { data: [], source: "empty", updatedAt: null, delayed: true };
  }
}
function demoMatches(): Match[] {
  const today = new Date();
  const at = (hour: number) => { const d = new Date(today); d.setHours(hour, 0, 0, 0); return d.toISOString(); };
  return [
    {id:"demo-1",utcDate:at(18),status:"SCHEDULED",homeTeam:{id:"a",name:"North London FC",tla:"NLF"},awayTeam:{id:"b",name:"Manchester Blue",tla:"MBC"},homeScore:null,awayScore:null,competition:"DEMO LEAGUE"},
    {id:"demo-2",utcDate:at(20),status:"SCHEDULED",homeTeam:{id:"c",name:"Madrid Athletic",tla:"MAD"},awayTeam:{id:"d",name:"Catalonia FC",tla:"CAT"},homeScore:null,awayScore:null,competition:"DEMO LEAGUE"}
  ];
}
