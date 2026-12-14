"use client";

import { useState } from "react";
import { ImagePlus, Upload, CheckCircle2 } from "lucide-react";
import { submitPaymentReceipt } from "@/app/actions/orders";

const labels = {
  uz: {
    pickBtn: "Chek rasmini tanlang",
    hint: "PNG, JPG yoki skrinshot yuklang",
    selected: "Tanlangan fayl:",
    submit: "Chekni yuborish",
  },
  ru: {
    pickBtn: "Выберите фото чека",
    hint: "Загрузите PNG, JPG или скриншот",
    selected: "Выбранный файл:",
    submit: "Отправить чек",
  },
  en: {
    pickBtn: "Choose receipt image",
    hint: "Upload PNG, JPG, or screenshot",
    selected: "Selected file:",
    submit: "Submit receipt",
  },
};

export function ReceiptUploadForm({
  orderId,
  locale,
}: {
  orderId: string;
  locale: string;
}) {
  const [fileName, setFileName] = useState<string | null>(null);
  const lang = (["uz", "ru", "en"].includes(locale) ? locale : "uz") as "uz" | "ru" | "en";
  const t = labels[lang];

  return (
    <form action={submitPaymentReceipt} className="space-y-4">
      <input type="hidden" name="orderId" value={orderId} />
      <input type="hidden" name="locale" value={locale} />

      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-orange-500/40 bg-white/60 dark:bg-zinc-900/60 p-5 text-center hover:border-orange-500 hover:bg-orange-500/5 transition">
        <span className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 dark:bg-zinc-800 px-4 py-2 text-xs font-semibold text-white shadow-sm">
          <ImagePlus className="h-4 w-4 text-orange-400" />
          {t.pickBtn}
        </span>

        {fileName ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {t.selected} {fileName}
          </span>
        ) : (
          <span className="text-xs text-zinc-500">{t.hint}</span>
        )}

        <input
          type="file"
          name="receipt"
          accept="image/*"
          required
          onChange={(e) => setFileName(e.target.files?.[0]?.name || null)}
          className="sr-only"
        />
      </label>

      <button
        type="submit"
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 transition"
      >
        <Upload className="h-4 w-4" />
        {t.submit}
      </button>
    </form>
  );
}