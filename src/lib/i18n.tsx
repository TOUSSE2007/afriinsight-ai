"use client";
import { createContext, useContext, useState, useEffect } from "react";

type Lang = "en" | "fr";
const dict: Record<Lang, Record<string, string>> = {
  en: {
    home: "Home",
    technology: "Technology",
    apply: "Apply for a loan",
    officer: "Officer Dashboard",
    fraud: "Fraud Monitor",
    analytics: "Analytics",
    login: "Login",
    register: "Register",
    logout: "Log out",
    welcome: "Welcome back to",
    hero1: "Banking intelligence, built for Africa",
    hero1t: "AfriInsight AI brings machine-learning credit scoring to every branch — decisions in seconds, not weeks.",
    hero2: "Know who will repay before you lend",
    hero2t: "Trained on 30,000 customer profiles, our model predicts repayment probability with explainable risk factors.",
    hero3: "Identity theft detected the moment it appears",
    hero3t: "A second neural scoring engine monitors KYC mismatch, new account maxing credit, BVN inconsistency in real time.",
  },
  fr: {
    home: "Accueil",
    technology: "Technologie",
    apply: "Demander un prêt",
    officer: "Tableau de bord Agent",
    fraud: "Centre Fraude",
    analytics: "Analytique",
    login: "Connexion",
    register: "Inscription",
    logout: "Déconnexion",
    welcome: "Bienvenue sur",
    hero1: "Intelligence bancaire, construite pour l'Afrique",
    hero1t: "AfriInsight AI apporte le scoring de crédit par IA à chaque agence — décisions en secondes, pas en semaines.",
    hero2: "Savoir qui va rembourser avant de prêter",
    hero2t: "Entraîné sur 30 000 profils clients, notre modèle prédit la probabilité de remboursement avec facteurs explicables.",
    hero3: "Vol d'identité détecté instantanément",
    hero3t: "Un second moteur neuronal surveille mismatch KYC, nouveau compte maxant crédit, incohérence BVN en temps réel.",
  },
};

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: string) => string }>({
  lang: "en",
  setLang: () => {},
  t: (k) => k,
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => {
    const saved = localStorage.getItem("afri_lang") as Lang;
    if (saved) setLang(saved);
  }, []);
  useEffect(() => {
    localStorage.setItem("afri_lang", lang);
  }, [lang]);
  const t = (k: string) => dict[lang][k] ?? k;
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}
export function useI18n() {
  return useContext(Ctx);
}
