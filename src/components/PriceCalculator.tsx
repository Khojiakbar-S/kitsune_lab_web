"use client";

import { useState } from "react";
import { Calculator, Sparkles, ArrowDownToLine, Zap } from "lucide-react";

type ServiceCategory = "DEV" | "SLIDES" | "AI" | "OTHER";

export function PriceCalculator({
  onApply,
}: {
  onApply: (category: ServiceCategory, summary: string) => void;
}) {
  const [category, setCategory] = useState<ServiceCategory>("DEV");
  const [devTier, setDevTier] = useState<"BASIC" | "PRO" | "COMPLEX">("BASIC");
  const [devAdmin, setDevAdmin] = useState(false);
  const [devPayment, setDevPayment] = useState(false);

  const [slidesCount, setSlidesCount] = useState(12);
  const [slidesDesign, setSlidesDesign] = useState(true);

  const [aiType, setAiType] = useState<"BOT" | "MEDIA" | "CUSTOM">("BOT");
  const [urgent, setUrgent] = useState(false);

  // Taxminiy narx hisoblash (UZS va USD)
  let totalUzs = 0;
  let totalUsd = 0;
  const details: string[] = [];

  if (category === "DEV") {
    if (devTier === "BASIC") {
      totalUzs += 100000;
      totalUsd += 8;
      details.push("Oddiy Telegram bot / skript");
    } else if (devTier === "PRO") {
      totalUzs += 250000;
      totalUsd += 20;
      details.push("O‘rta murakkablikdagi bot (baza + mantiq)");
    } else {
      totalUzs += 500000;
      totalUsd += 40;
      details.push("Murakkab tizim / veb-ilova");
    }
    if (devAdmin) {
      totalUzs += 80000;
      totalUsd += 7;
      details.push("Admin panel");
    }
    if (devPayment) {
      totalUzs += 100000;
      totalUsd += 8;
      details.push("To‘lov tizimi integratsiyasi");
    }
  } else if (category === "SLIDES") {
    totalUzs += slidesCount * 8000;
    totalUsd += Math.round(slidesCount * 0.7);
    details.push(`${slidesCount} ta slayd`);
    if (slidesDesign) {
      totalUzs += 40000;
      totalUsd += 3;
      details.push("Maxsus animatsiya va infografika");
    }
  } else if (category === "AI") {
    if (aiType === "BOT") {
      totalUzs += 200000;
      totalUsd += 16;
      details.push("AI Chatbot / Assistent");
    } else if (aiType === "MEDIA") {
      totalUzs += 150000;
      totalUsd += 12;
      details.push("AI video / ovoz / kontent");
    } else {
      totalUzs += 400000;
      totalUsd += 32;
      details.push("Maxsus AI integratsiya");
    }
  } else {
    totalUzs += 120000;
    totalUsd += 10;
    details.push("Maxsus raqamli loyiha");
  }

  if (urgent) {
    totalUzs = Math.round(totalUzs * 1.3);
    totalUsd = Math.round(totalUsd * 1.3);
    details.push("Tezkor (24 soat ichida)");
  }

  const handleTransfer = () => {
    const summaryText = `Kalkulyator hisob-kitobi:\n• Tanlangan parametrlar: ${details.join(", ")}\n• Taxminiy byudjet: ~${totalUzs.toLocaleString()} UZS ($${totalUsd})\n\nQo‘shimcha tafsilotlar: `;
    onApply(category, summaryText);
  };

  return (
    <div className="rounded-2xl border border-orange-500/30 bg-white/80 dark:bg-zinc-900/65 backdrop-blur-md p-6 space-y-5 shadow-lg shadow-orange-500/5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-extrabold">
          <Calculator className="h-5 w-5 text-orange-500" />
          Taxminiy narx kalkulyatori
        </h2>
        <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-500">
          <Sparkles className="h-3.5 w-3.5" /> Interaktiv
        </span>
      </div>

      {/* Yo'nalish tanlash */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { key: "DEV", label: "Bot / Kod" },
          { key: "SLIDES", label: "Slaydlar" },
          { key: "AI", label: "Sun’iy Intellekt" },
          { key: "OTHER", label: "Boshqa" },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setCategory(item.key as ServiceCategory)}
            className={`rounded-xl py-2.5 text-xs font-bold transition ${
              category === item.key
                ? "bg-orange-500 text-white shadow-md shadow-orange-500/20"
                : "border border-zinc-200 dark:border-zinc-800 hover:border-orange-500/50"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tanlangan yo'nalish sozlamalari */}
      {category === "DEV" && (
        <div className="space-y-3">
          <div className="grid gap-2 sm:grid-cols-3">
            {[
              { key: "BASIC", title: "Oddiy", price: "100,000 UZS" },
              { key: "PRO", title: "O‘rta (Bazali)", price: "250,000 UZS" },
              { key: "COMPLEX", title: "Murakkab", price: "500,000 UZS" },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setDevTier(t.key as "BASIC" | "PRO" | "COMPLEX")}
                className={`rounded-xl border p-3 text-left transition ${
                  devTier === t.key
                    ? "border-orange-500 bg-orange-500/10"
                    : "border-zinc-200 dark:border-zinc-800"
                }`}
              >
                <div className="text-xs font-bold">{t.title}</div>
                <div className="text-[11px] text-orange-500 font-semibold mt-0.5">{t.price}</div>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={devAdmin}
                onChange={(e) => setDevAdmin(e.target.checked)}
                className="accent-orange-500"
              />
              Admin panel (+80,000 UZS)
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={devPayment}
                onChange={(e) => setDevPayment(e.target.checked)}
                className="accent-orange-500"
              />
              To‘lov tizimi (+100,000 UZS)
            </label>
          </div>
        </div>
      )}

      {category === "SLIDES" && (
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span>Slaydlar soni:</span>
              <span className="text-orange-500">{slidesCount} ta sahifa</span>
            </div>
            <input
              type="range"
              min={5}
              max={40}
              value={slidesCount}
              onChange={(e) => setSlidesCount(Number(e.target.value))}
              className="w-full accent-orange-500"
            />
          </div>
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={slidesDesign}
              onChange={(e) => setSlidesDesign(e.target.checked)}
              className="accent-orange-500"
            />
            Maxsus infografika va animatsiyalar (+40,000 UZS)
          </label>
        </div>
      )}

      {category === "AI" && (
        <div className="grid gap-2 sm:grid-cols-3">
          {[
            { key: "BOT", title: "AI Assistent", price: "200,000 UZS" },
            { key: "MEDIA", title: "AI Video / Ovoz", price: "150,000 UZS" },
            { key: "CUSTOM", title: "Maxsus AI tizim", price: "400,000 UZS" },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setAiType(t.key as "BOT" | "MEDIA" | "CUSTOM")}
              className={`rounded-xl border p-3 text-left transition ${
                aiType === t.key
                  ? "border-orange-500 bg-orange-500/10"
                  : "border-zinc-200 dark:border-zinc-800"
              }`}
            >
              <div className="text-xs font-bold">{t.title}</div>
              <div className="text-[11px] text-orange-500 font-semibold mt-0.5">{t.price}</div>
            </button>
          ))}
        </div>
      )}

      {/* Shoshilinch buyurtma */}
      <div className="border-t border-zinc-200/70 dark:border-zinc-800/70 pt-3">
        <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={urgent}
            onChange={(e) => setUrgent(e.target.checked)}
            className="accent-orange-500"
          />
          <Zap className="h-3.5 w-3.5 text-amber-500" />
          Tezkor bajarish — 24 soat ichida (+30%)
        </label>
      </div>

      {/* Yakuniy hisob va formaga o'tkazish tugmasi */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-zinc-100/80 dark:bg-zinc-950/70 p-4">
        <div>
          <span className="block text-[11px] text-zinc-500">Taxminiy qiymat:</span>
          <span className="text-xl font-extrabold text-orange-500">
            ~{totalUzs.toLocaleString()} UZS
          </span>
          <span className="ml-2 text-xs text-zinc-400">(${totalUsd})</span>
        </div>

        <button
          type="button"
          onClick={handleTransfer}
          className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-orange-600 transition"
        >
          <ArrowDownToLine className="h-4 w-4" /> Buyurtmaga o‘tkazish
        </button>
      </div>
    </div>
  );
}