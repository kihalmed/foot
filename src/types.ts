export type Locale = "en" | "ar";
export type MatchStatus = "SCHEDULED" | "TIMED" | "IN_PLAY" | "PAUSED" | "FINISHED" | "POSTPONED" | "CANCELLED";
export interface Team { id: string; name: string; shortName?: string; tla?: string; }
export interface Match {
  id: string; utcDate: string; status: MatchStatus; homeTeam: Team; awayTeam: Team;
  homeScore: number | null; awayScore: number | null; competition?: string;
  matchday?: number | null; lastUpdated?: string | null;
}
export interface StandingRow {
  position: number; team: Team; playedGames: number; won: number; draw: number;
  lost: number; points: number; goalsFor: number; goalsAgainst: number;
}
