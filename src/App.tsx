import { Navigate, Route, Routes, useParams } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Admin from "./pages/Admin";
import { Competition, Competitions, ContentPage, MatchDetail, MatchList, SearchPage } from "./pages/Pages";
import type { Locale } from "./types";
function LocaleLayout(){const {locale}=useParams();if(locale!=="en"&&locale!=="ar")return <Navigate to="/en" replace/>;return <Layout locale={locale as Locale}/>;}
function HomeRoute(){const {locale}=useParams();return <Home locale={locale as Locale}/>;}
function ListRoute({kind}:{kind:"live"|"fixtures"|"results"}){const {locale}=useParams();return <MatchList locale={locale as Locale} kind={kind}/>;}
function CompRoute(){const {locale}=useParams();return <Competitions locale={locale as Locale}/>;}
function CompetitionRoute(){const {locale}=useParams();return <Competition locale={locale as Locale}/>;}
function MatchRoute(){const {locale}=useParams();return <MatchDetail locale={locale as Locale}/>;}
function SearchRoute(){const {locale}=useParams();return <SearchPage locale={locale as Locale}/>;}
function ContentRoute({kind}:{kind:string}){const {locale}=useParams();return <ContentPage locale={locale as Locale} kind={kind}/>;}
export default function App(){return <Routes><Route path="/" element={<Navigate to="/en" replace/>}/><Route path="/admin" element={<Admin/>}/><Route path="/:locale" element={<LocaleLayout/>}><Route index element={<HomeRoute/>}/><Route path="live" element={<ListRoute kind="live"/>}/><Route path="fixtures" element={<ListRoute kind="fixtures"/>}/><Route path="results" element={<ListRoute kind="results"/>}/><Route path="competitions" element={<CompRoute/>}/><Route path="competition/:slug" element={<CompetitionRoute/>}/><Route path="match/:id" element={<MatchRoute/>}/><Route path="search" element={<SearchRoute/>}/><Route path="news" element={<ContentRoute kind="news"/>}/><Route path="teams" element={<ContentRoute kind="teams"/>}/><Route path="players" element={<ContentRoute kind="players"/>}/><Route path="about" element={<ContentRoute kind="about"/>}/><Route path="contact" element={<ContentRoute kind="contact"/>}/><Route path="privacy" element={<ContentRoute kind="privacy"/>}/><Route path="terms" element={<ContentRoute kind="terms"/>}/><Route path="legal" element={<ContentRoute kind="legal"/>}/></Route><Route path="*" element={<div className="not-found"><h1>404</h1><p>Page not found.</p><a href="/en">Back home</a></div>}/></Routes>;}
