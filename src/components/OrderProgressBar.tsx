"use client";

import { motion } from "framer-motion";
import { MessageSquare, CreditCard, Clock, CheckCircle2, XCircle } from "lucide-react";
import { Locale } from "@/dictionaries";

const stagesByLocale = {
  uz: [
    { key: "NEGOTIATING", title: "1. Kelishuv", desc: "Talab va narx muhokamasi" },
    { key: "AWAITING_PAYMENT", title: "2. To‘lov", desc: "Chekni yuklash kutilmoqda" },
    { key: "PAYMENT_REVIEW", title: "3. Jarayonda", desc: "To‘lov tasdiqlandi, ish bajarilmoqda" },
    { key: "APPROVED", title: "4. Tayyor", desc: "Fayl yuklab olishga ochiq" },
  ],
  ru: [
    { key: "NEGOTIATING", title: "1. Обсуждение", desc: "Согласование деталей и цены" },
    { key: "AWAITING_PAYMENT", title: "2. Оплата", desc: "Ожидается загрузка чека" },
    { key: "PAYMENT_REVIEW", title: "3. В работе", desc: "Проверка и выполнение заказа" },
    { key: "APPROVED", title: "4. Готово", desc: "Файл доступен для скачивания" },
  ],
  en: [
    { key: "NEGOTIATING", title: "1. Agreement", desc: "Discussing scope & price" },
    { key: "AWAITING_PAYMENT", title: "2. Payment", desc: "Waiting for receipt upload" },
    { key: "PAYMENT_REVIEW", title: "3. In Progress", desc: "Verifying & building project" },
    { key: "APPROVED", title: "4. Completed", desc: "Ready for download" },
  ],
};

const stageIcons = [MessageSquare, CreditCard, Clock, CheckCircle2];

export function OrderProgressBar({ status, locale }: { status: string; locale: Locale }) {
  const stages = stagesByLocale[locale] || stagesByLocale.uz;

  if (status === "REJECTED") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500">
        <XCircle className="h-5 w-5 shrink-0" />
        <span className="font-semibold">
          {locale === "ru"
            ? "Заказ отменён администратором."
            : locale === "en"
            ? "This order was cancelled."
            : "Ushbu buyurtma bekor qilingan."}
        </span>
      </div>
    );
  }

  const currentIndex = Math.max(
    0,
    stages.findIndex((s) => s.key === status)
  );
  const progressPercent = (currentIndex / (stages.length - 1)) * 100;

  return (
    <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white/75 dark:bg-zinc-900/60 backdrop-blur-md p-6">
      {/* Umumiy progress chizig'i */}
      <div className="relative mb-6 hidden sm:block">
        <div className="h-1.5 w-full rounded-full bg-zinc-200 dark:bg-zinc-800" />
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="absolute top-0 left-0 h-1.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 shadow-[0_0_12px_rgba(249,115,22,0.5)]"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        {stages.map((stage, idx) => {
          const Icon = stageIcons[idx];
          const isCompleted = idx < currentIndex;
          const isCurrent = idx === currentIndex;

          return (
            <div
              key={stage.key}
              className={`rounded-xl border p-3.5 transition ${
                isCurrent
                  ? "border-orange-500/60 bg-orange-500/10 shadow-sm"
                  : isCompleted
                  ? "border-emerald-500/30 bg-emerald-500/5"
                  : "border-zinc-200/60 dark:border-zinc-800/60 opacity-55"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                    isCurrent
                      ? "bg-orange-500 text-white"
                      : isCompleted
                      ? "bg-emerald-500/20 text-emerald-500"
                      : "bg-zinc-200 dark:bg-zinc-800 text-zinc-500"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                {isCurrent && (
                  <span className="h-2 w-2 animate-ping rounded-full bg-orange-500" />
                )}
              </div>
              <h3 className="mt-3 text-xs font-bold sm:text-sm">{stage.title}</h3>
              <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">{stage.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}