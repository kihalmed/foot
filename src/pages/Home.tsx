import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, ChevronRight, CircleDot, Newspaper, Trophy } from "lucide-react";
import { Link } from "react-router-dom";
import MatchCard from "../components/MatchCard";
import { getMatches } from "../services/football";
import { t } from "../lib/i18n";
import type { Locale, Match } from "../types";
export default function Home({locale}:{locale:Locale}) {
  const [matches,setMatches]=useState<Match[]>([]);
  const [source,setSource]=useState("empty");
  const [updated,setUpdated]=useState<string|null>(null);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{getMatches().then(r=>{setMatches(r.data);setSource(r.source);setUpdated(r.updatedAt)}).finally(()=>setLoading(false));},[]);
  const live=matches.filter(m=>["IN_PLAY","PAUSED"].includes(m.status));
  const upcoming=matches.filter(m=>!["FINISHED","CANCELLED","POSTPONED","IN_PLAY","PAUSED"].includes(m.status));
  const finished=matches.filter(m=>m.status==="FINISHED");
  const dateLabel=updated?new Date(updated).toLocaleString(locale):"";
  return <div className="home-page">
    <section className="hero"><div className="hero-copy"><div className="eyebrow"><span className="pulse-dot"/> FOOTBALL, WITHOUT THE NOISE</div><h1>{t(locale,"hero")}</h1><p>{t(locale,"heroSub")}</p><div className="hero-actions"><Link className="btn-primary" to={`/${locale}/live`}>{t(locale,"live")} <ArrowRight size={17}/></Link><Link className="btn-secondary" to={`/${locale}/competitions`}>{t(locale,"competitions")}</Link></div></div><div className="hero-visual"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-ball">⚽</div><div className="hero-stat"><span>01</span><small>THE BEAUTIFUL GAME</small></div></div></section>
    {source==="demo"&&<div className="notice demo-notice">DEMO DATA — illustrative fixtures only; not real scores.</div>}
    {source==="empty"&&<div className="notice"><CircleDot size={17}/> Football data is not connected yet. Configure the server-side provider token to load fixtures. No scores are fabricated.</div>}
    <div className="content-grid"><div className="primary-column">
      <section className="section-block"><div className="section-heading"><div><div className="section-kicker"><CircleDot size={13}/> MATCH CENTRE</div><h2>{t(locale,"live")}</h2></div><Link to={`/${locale}/live`} className="view-link">{t(locale,"viewAll")} <ChevronRight size={16}/></Link></div>
        {loading?<div className="empty-card">Loading matches…</div>:live.length?<div className="match-grid">{live.map(m=><MatchCard key={m.id} match={m} locale={locale}/>)}</div>:<div className="empty-card"><CircleDot size={22}/><b>{t(locale,"noLive")}</b><span>Live availability depends on your data provider plan.</span></div>}
      </section>
      <section className="section-block"><div className="section-heading"><div><div className="section-kicker"><CalendarDays size={13}/> FIXTURES</div><h2>{t(locale,"today")}</h2></div><Link to={`/${locale}/fixtures`} className="view-link">{t(locale,"viewAll")} <ChevronRight size={16}/></Link></div>
        {upcoming.length?<div className="match-grid">{upcoming.slice(0,6).map(m=><MatchCard key={m.id} match={m} locale={locale}/>)}</div>:<div className="empty-card">{t(locale,"noMatches")}</div>}
      </section>
      <section className="section-block"><div className="section-heading"><div><div className="section-kicker"><Trophy size={13}/> FULL TIME</div><h2>{t(locale,"latest")}</h2></div><Link to={`/${locale}/results`} className="view-link">{t(locale,"viewAll")} <ChevronRight size={16}/></Link></div>
        {finished.length?<div className="match-grid">{finished.slice(0,4).map(m=><MatchCard key={m.id} match={m} locale={locale}/>)}</div>:<div className="empty-card">{t(locale,"noMatches")}</div>}
      </section>
      <div className="ad-slot"><span>ADVERTISEMENT</span><b>Advertising space available</b><small>Direct sponsorship opportunities · <Link to={`/${locale}/contact`}>Contact us</Link></small></div>
    </div><aside className="sidebar"><section className="side-panel"><div className="side-title"><Trophy size={17}/><h3>{t(locale,"competitions")}</h3></div>{["Premier League","La Liga","Bundesliga","Serie A","Ligue 1","UEFA Champions League","UEFA Europa League"].map((c,i)=><Link className="competition-row" key={c} to={`/${locale}/competition/${["premier-league","la-liga","bundesliga","serie-a","ligue-1","champions-league","europa-league"][i]}`}><span className="comp-mark">{["PL","LL","BL","SA","L1","CL","EL"][i]}</span>{c}<ChevronRight size={14}/></Link>)}</section><section className="side-panel"><div className="side-title"><Newspaper size={17}/><h3>{t(locale,"news")}</h3></div><div className="side-empty">Football news publishing is managed from the admin CMS. No articles have been published yet.</div><Link className="view-link" to={`/${locale}/news`}>{t(locale,"viewAll")} <ArrowRight size={15}/></Link></section><div className="data-note"><b>{t(locale,"updated")}</b><span>{dateLabel || "Not synchronized"}</span><small>{source==="provider"?t(locale,"delayed"):"Provider not connected"}</small></div></aside></div>
  </div>;
}
