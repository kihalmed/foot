import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Menu, Search, Trophy, X } from "lucide-react";
import { t } from "../lib/i18n";
import type { Locale } from "../types";
export default function Layout({ locale }: { locale: Locale }) {
  const [open,setOpen] = useState(false);
  const [query,setQuery] = useState("");
  const rtl = locale === "ar";
  const loc = useLocation();
  const navigate = useNavigate();
  const other = locale === "en" ? "ar" : "en";
  const links = [["home",`/${locale}`],["live",`/${locale}/live`],["fixtures",`/${locale}/fixtures`],["results",`/${locale}/results`],["competitions",`/${locale}/competitions`],["news",`/${locale}/news`]] as const;
  const switchPath = loc.pathname.replace(/^\/(en|ar)/, `/${other}`) || `/${other}`;
  return <div className="site-shell" dir={rtl ? "rtl" : "ltr"}>
    <header className="topbar"><div className="topbar-inner">
      <button className="icon-btn mobile-only" onClick={()=>setOpen(!open)} aria-label="Toggle menu">{open?<X/>:<Menu/>}</button>
      <Link to={`/${locale}`} className="brand"><span className="brand-icon"><Trophy size={20}/></span><span>FOOTBALL<span className="brand-accent">-LIVE</span><small>.COM</small></span></Link>
      <nav className="desktop-nav">{links.map(([key,path])=><NavLink key={key} to={path} end={key==="home"}>{t(locale,key)}</NavLink>)}</nav>
      <form className="header-actions" onSubmit={e=>{e.preventDefault();navigate(`/${locale}/search?q=${encodeURIComponent(query)}`)}}><div className="search-box"><Search size={16}/><input aria-label={t(locale,"search")} placeholder={t(locale,"search")} value={query} onChange={e=>setQuery(e.target.value)}/></div><Link className="lang-btn" to={switchPath}>{t(locale,"language")}</Link></form>
    </div>{open&&<nav className="mobile-nav">{links.map(([key,path])=><NavLink onClick={()=>setOpen(false)} key={key} to={path}>{t(locale,key)}</NavLink>)}</nav>}</header>
    <main className="main-container"><Outlet/></main>
    <footer className="footer"><div className="footer-inner"><div><Link to={`/${locale}`} className="brand footer-brand">FOOTBALL<span className="brand-accent">-LIVE</span><small>.COM</small></Link><p>{t(locale,"heroSub")}</p></div><div className="footer-links"><Link to={`/${locale}/about`}>{t(locale,"about")}</Link><Link to={`/${locale}/contact`}>{t(locale,"contact")}</Link><Link to={`/${locale}/privacy`}>{t(locale,"privacy")}</Link><Link to={`/${locale}/terms`}>{t(locale,"terms")}</Link><Link to={`/${locale}/legal`}>{t(locale,"legal")}</Link><Link to="/admin">{t(locale,"admin")}</Link></div></div><div className="copyright">© {new Date().getFullYear()} Football-Live.com · {t(locale,"dataBy")}</div></footer>
  </div>;
}
