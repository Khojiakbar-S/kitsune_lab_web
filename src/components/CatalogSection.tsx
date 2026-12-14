"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Eye, PlayCircle, Search } from "lucide-react";
import { Locale } from "@/dictionaries";
import { InteractiveTiltCard } from "@/components/InteractiveTiltCard";

type ProductItem = {
  id: string;
  category: string;
  titleUz: string;
  titleRu: string;
  titleEn: string;
  descriptionUz: string;
  descriptionRu: string;
  descriptionEn: string;
  priceUzs: number;
  maxPriceUzs: number | null;
  priceUsd: number;
  maxPriceUsd: number | null;
  imageUrl: string | null;
  demoUrl: string | null;
};

const labels = {
  uz: { heading: "Ishlar va xizmatlar vitrinasi", all: "Barchasi", view: "Ko‘rish / Buyurtma", empty: "Hech narsa topilmadi.", search: "Qidirish..." },
  ru: { heading: "Витрина работ и услуг", all: "Все", view: "Смотреть / Заказать", empty: "Ничего не найдено.", search: "Поиск..." },
  en: { heading: "Works & Services Showcase", all: "All", view: "View / Order", empty: "Nothing found.", search: "Search..." },
};

export function CatalogSection({
  products,
  locale,
  initialCategory = "ALL",
}: {
  products: ProductItem[];
  locale: Locale;
  initialCategory?: string;
}) {
  const [filter, setFilter] = useState(initialCategory);
  const [currency, setCurrency] = useState<"UZS" | "USD">("UZS");
  const [query, setQuery] = useState("");
  const t = labels[locale] || labels.uz;

  useEffect(() => {
    setFilter(initialCategory);
  }, [initialCategory]);

  const filtered = products.filter((p) => {
    const matchesCat = filter === "ALL" || p.category === filter;
    const text = `${p.titleUz} ${p.titleRu} ${p.titleEn} ${p.descriptionUz}`.toLowerCase();
    const matchesQuery = !query.trim() || text.includes(query.toLowerCase());
    return matchesCat && matchesQuery;
  });

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold sm:text-3xl">{t.heading}</h1>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.search}
              className="w-40 sm:w-52 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/60 pl-8 pr-3 py-1.5 text-xs focus:border-orange-500 focus:outline-none"
            />
          </div>

          <div className="flex rounded-lg border border-zinc-200 dark:border-zinc-800 p-0.5 text-xs font-semibold">
            {(["UZS", "USD"] as const).map((cur) => (
              <button
                key={cur}
                onClick={() => setCurrency(cur)}
                className={`rounded-md px-2.5 py-1 transition ${
                  currency === cur ? "bg-orange-500 text-white" : "text-zinc-500"
                }`}
              >
                {cur}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { key: "ALL", name: t.all },
          { key: "AI", name: "AI" },
          { key: "DEV", name: "Code / Bots" },
          { key: "SLIDES", name: "Slides" },
          { key: "OTHER", name: "Other" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              filter === tab.key
                ? "bg-orange-500 text-white shadow-md shadow-orange-500/20"
                : "border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 hover:border-orange-500/50"
            }`}
          >
            {tab.name}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="mt-12 text-center text-sm text-zinc-500">{t.empty}</p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const title = locale === "ru" ? item.titleRu : locale === "en" ? item.titleEn : item.titleUz;
            const desc = locale === "ru" ? item.descriptionRu : locale === "en" ? item.descriptionEn : item.descriptionUz;

            const priceLabel =
              currency === "UZS"
                ? item.maxPriceUzs
                  ? `${item.priceUzs.toLocaleString()} – ${item.maxPriceUzs.toLocaleString()} UZS`
                  : `${item.priceUzs.toLocaleString()} UZS`
                : item.maxPriceUsd
                ? `$${item.priceUsd} – $${item.maxPriceUsd}`
                : `$${item.priceUsd}`;

            return (
              <motion.div key={item.id} layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
                <InteractiveTiltCard className="h-full rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white/75 dark:bg-zinc-900/60 backdrop-blur-md shadow-sm hover:border-orange-500/50">
                  <div className="flex h-full flex-col justify-between p-5">
                    <div>
                      {item.imageUrl && (
                        <img src={item.imageUrl} alt={title} className="mb-4 h-44 w-full rounded-xl object-cover" />
                      )}
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-orange-500">{item.category}</span>
                        {item.demoUrl && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/10 px-2 py-0.5 text-[11px] font-medium text-orange-500">
                            <PlayCircle className="h-3 w-3" /> Demo
                          </span>
                        )}
                      </div>
                      <h2 className="mt-1.5 text-lg font-bold">{title}</h2>
                      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 line-clamp-3">{desc}</p>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-zinc-100 dark:border-zinc-800 pt-4">
                      <span className="text-sm font-extrabold">{priceLabel}</span>
                      <Link
                        href={`/${locale}/works/${item.id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-orange-600 transition"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        {t.view}
                      </Link>
                    </div>
                  </div>
                </InteractiveTiltCard>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}