import { Link } from "react-router-dom";
import type { Match, Locale } from "../types";
export default function MatchCard({ match, locale }: { match: Match; locale: Locale }) {
  const finished = match.status === "FINISHED";
  const live = ["IN_PLAY","PAUSED"].includes(match.status);
  const score = (n: number | null) => n === null ? "–" : n;
  return <Link className="match-card" to={`/${locale}/match/${match.id}`}>
    <div className="match-meta"><span>{match.competition || "Football"}</span><span className={live ? "live-tag" : "status-tag"}>{live ? "● LIVE" : finished ? "FT" : new Date(match.utcDate).toLocaleTimeString(locale === "ar" ? "ar" : "en-GB",{hour:"2-digit",minute:"2-digit"})}</span></div>
    <div className="match-teams">
      <div className="team-name"><span className="team-badge">{match.homeTeam.tla || match.homeTeam.name.slice(0,2).toUpperCase()}</span><b>{match.homeTeam.name}</b></div>
      <strong className="score">{score(match.homeScore)} <i>:</i> {score(match.awayScore)}</strong>
      <div className="team-name"><span className="team-badge">{match.awayTeam.tla || match.awayTeam.name.slice(0,2).toUpperCase()}</span><b>{match.awayTeam.name}</b></div>
    </div>
    <div className="match-foot">{live ? "In progress" : finished ? "Full time" : new Date(match.utcDate).toLocaleDateString(locale)}</div>
  </Link>;
}
