"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BrainCircuit, Code2, Presentation, Layers, MessageSquare, ShieldCheck, Rocket } from "lucide-react";
import { Locale, dictionaries } from "@/dictionaries";
import { KitsuneLogo } from "@/components/KitsuneLogo";
import { InteractiveTiltCard } from "@/components/InteractiveTiltCard";

const categoryKeys = ["AI", "DEV", "SLIDES", "OTHER"];
const categoryIcons = [BrainCircuit, Code2, Presentation, Layers];

const stepsMap = {
  uz: [
    { icon: MessageSquare, title: "1. Kelishuv", desc: "Talab va narxni sayt chatida kelishamiz" },
    { icon: ShieldCheck, title: "2. Xavfsiz to‘lov", desc: "Tasdiqlangach chek yuklaysiz" },
    { icon: Rocket, title: "3. Tayyor natija", desc: "Fayl shaxsiy kabinetingizda ochiladi" },
  ],
  ru: [
    { icon: MessageSquare, title: "1. Обсуждение", desc: "Согласуем детали и цену в чате" },
    { icon: ShieldCheck, title: "2. Оплата", desc: "Загружаете чек после согласования" },
    { icon: Rocket, title: "3. Результат", desc: "Файл откроется в личном кабинете" },
  ],
  en: [
    { icon: MessageSquare, title: "1. Agreement", desc: "Discuss scope and price in live chat" },
    { icon: ShieldCheck, title: "2. Payment", desc: "Upload receipt once price is confirmed" },
    { icon: Rocket, title: "3. Delivery", desc: "Download files directly in your dashboard" },
  ],
};

export function HeroSection({ locale }: { locale: Locale }) {
  const t = dictionaries[locale] || dictionaries.uz;
  const steps = stepsMap[locale] || stepsMap.uz;

  return (
    <section className="mx-auto max-w-6xl px-4 pt-12 pb-20 text-center">
      {/* Aylanuvchi nurli halqa ichidagi Kitsune logotipi */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        whileHover={{ scale: 1.08, rotate: [0, -4, 4, 0] }}
        className="relative mx-auto mb-6 flex h-24 w-24 cursor-pointer items-center justify-center rounded-3xl border border-orange-500/35 bg-gradient-to-b from-orange-500/20 to-transparent shadow-2xl shadow-orange-500/15"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
          className="pointer-events-none absolute inset-1.5 rounded-2xl border border-dashed border-orange-500/30"
        />
        <KitsuneLogo className="h-14 w-14 drop-shadow-[0_4px_14px_rgba(249,115,22,0.45)]" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-1 text-xs font-semibold text-orange-600 dark:text-orange-400"
      >
        <span className="h-1.5 w-1.5 animate-ping rounded-full bg-orange-500" />
        {t.hero.badge}
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.12 }}
        className="mx-auto mt-6 max-w-3xl bg-gradient-to-br from-zinc-950 via-zinc-800 to-orange-600 dark:from-white dark:via-zinc-100 dark:to-orange-400 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-6xl leading-[1.12]"
      >
        {t.hero.title}
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="mx-auto mt-5 max-w-2xl text-base text-zinc-600 dark:text-zinc-400 sm:text-lg"
      >
        {t.hero.subtitle}
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.28 }}
        className="mt-8 flex flex-wrap justify-center gap-3.5"
      >
        <Link
          href={`/${locale}/works`}
          className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 hover:brightness-110 transition"
        >
          {t.hero.cta}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
        <Link
          href={`/${locale}/custom`}
          className="rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white/60 dark:bg-zinc-900/60 backdrop-blur-md px-7 py-3.5 text-sm font-semibold hover:border-orange-500 hover:text-orange-500 transition"
        >
          {t.hero.order}
        </Link>
      </motion.div>

      {/* 3D Tilt Yo'nalish kartochkalari */}
      <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {t.categories.map((cat, idx) => {
          const Icon = categoryIcons[idx] || Layers;
          return (
            <motion.div
              key={cat}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 * idx }}
            >
              <InteractiveTiltCard className="h-full rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white/75 dark:bg-zinc-900/55 backdrop-blur-md shadow-sm hover:border-orange-500/60">
                <Link href={`/${locale}/works?cat=${categoryKeys[idx]}`} className="group block h-full p-6 text-left">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-orange-500">0{idx + 1}</span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500 group-hover:bg-orange-500 group-hover:text-white transition">
                      <Icon className="h-5 w-5" />
                    </span>
                  </div>
                  <h2 className="mt-5 text-lg font-bold group-hover:text-orange-500 transition">{cat}</h2>
                </Link>
              </InteractiveTiltCard>
            </motion.div>
          );
        })}
      </div>

      {/* Qanday ishlaydi? (3 bosqichli ko'rsatkich) */}
      <div className="mt-12 grid gap-3 rounded-2xl border border-zinc-200/70 dark:border-zinc-800/70 bg-white/40 dark:bg-zinc-900/35 backdrop-blur-md p-5 sm:grid-cols-3 text-left">
        {steps.map((s) => {
          const StepIcon = s.icon;
          return (
            <div key={s.title} className="flex items-start gap-3 rounded-xl p-2">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-500/15 text-orange-500">
                <StepIcon className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold">{s.title}</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{s.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}