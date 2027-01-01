import type { Locale } from "../types";
export const messages = {
  en: {
    home:"Home", live:"Live scores", fixtures:"Fixtures", results:"Results", competitions:"Competitions",
    news:"News", search:"Search", admin:"Admin", today:"Today's matches", upcoming:"Upcoming",
    latest:"Latest results", standings:"Standings", viewAll:"View all", noMatches:"No matches available",
    noLive:"No live matches right now", demo:"DEMO DATA", delayed:"Delayed data", updated:"Last updated",
    dataBy:"Match data provided by public football data feeds", hero:"Every match. Every moment.",
    heroSub:"Scores, fixtures, tables and football stories from around the world.",
    about:"About", contact:"Contact", privacy:"Privacy", terms:"Terms", legal:"Legal notice",
    signIn:"Sign in", email:"Email", password:"Password", signOut:"Sign out", dashboard:"Dashboard",
    matchCentre:"Match centre", teams:"Teams", players:"Players", language:"العربية"
  },
  ar: {
    home:"الرئيسية", live:"مباشر", fixtures:"المباريات", results:"النتائج", competitions:"البطولات",
    news:"الأخبار", search:"بحث", admin:"الإدارة", today:"مباريات اليوم", upcoming:"القادمة",
    latest:"آخر النتائج", standings:"الترتيب", viewAll:"عرض الكل", noMatches:"لا توجد مباريات متاحة",
    noLive:"لا توجد مباريات مباشرة حالياً", demo:"بيانات تجريبية", delayed:"بيانات متأخرة",
    updated:"آخر تحديث", dataBy:"بيانات المباريات مقدمة من مصادر كرة القدم العامة",
    hero:"كل مباراة. كل لحظة.", heroSub:"النتائج والمباريات والترتيب وأخبار كرة القدم من جميع أنحاء العالم.",
    about:"من نحن", contact:"اتصل بنا", privacy:"الخصوصية", terms:"الشروط", legal:"إشعار قانوني",
    signIn:"تسجيل الدخول", email:"البريد الإلكتروني", password:"كلمة المرور", signOut:"تسجيل الخروج",
    dashboard:"لوحة التحكم", matchCentre:"مركز المباراة", teams:"الفرق", players:"اللاعبون", language:"English"
  }
} as const;
export function t(locale: Locale, key: keyof typeof messages.en): string {
  return messages[locale][key] || messages.en[key];
}
