"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const SLIDES = [
  {
    img: "/images/hero1.jpg",
    tag: "Afriland First Bank",
    title: "Banking intelligence, built for Africa",
    text: "AfriInsight AI brings machine-learning credit scoring to every branch — decisions in seconds, not weeks.",
  },
  {
    img: "/images/hero2.jpg",
    tag: "AI Loan Approval",
    title: "Know who will repay before you lend",
    text: "Trained on 30,000 customer profiles, our model predicts repayment probability with explainable risk factors.",
  },
  {
    img: "/images/hero3.jpg",
    tag: "Fraud Intelligence",
    title: "Fraud detected the moment it appears",
    text: "A second neural scoring engine monitors identity, device and transaction anomalies in real time.",
  },
];

export function Hero() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % SLIDES.length), 5500);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="relative h-[88vh] min-h-[560px] w-full overflow-hidden bg-black">
      {SLIDES.map((s, idx) => (
        <div
          key={s.img}
          className={`absolute inset-0 transition-opacity duration-1000 ${idx === i ? "opacity-100" : "opacity-0"}`}
        >
          <Image src={s.img} alt={s.title} fill priority={idx === 0} className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/30" />
        </div>
      ))}

      <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-center px-6">
        <div key={i} className="max-w-2xl animate-[fadeUp_0.8s_ease]">
          <span className="inline-block rounded-full border border-red-600 px-4 py-1 text-xs font-bold uppercase tracking-widest text-red-500">
            {SLIDES[i].tag}
          </span>
          <h1 className="mt-6 text-4xl font-black leading-tight text-white md:text-6xl">{SLIDES[i].title}</h1>
          <p className="mt-5 max-w-xl text-lg text-neutral-300">{SLIDES[i].text}</p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link href="/apply" className="rounded-xl bg-red-600 px-7 py-3 font-bold text-white shadow-lg shadow-red-900/40 hover:bg-red-700">
              Apply for a loan
            </Link>
            <Link href="/register" className="rounded-xl border border-neutral-500 px-7 py-3 font-bold text-white hover:border-red-600 hover:text-red-500">
              Open an account
            </Link>
          </div>
        </div>

        <div className="absolute bottom-10 left-6 flex gap-3">
          {SLIDES.map((s, idx) => (
            <button
              key={s.img}
              onClick={() => setI(idx)}
              aria-label={`slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all ${idx === i ? "w-12 bg-red-600" : "w-6 bg-neutral-600"}`}
            />
          ))}
        </div>
      </div>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}`}</style>
    </section>
  );
}
