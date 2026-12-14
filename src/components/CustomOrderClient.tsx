"use client";

import { useState, useRef } from "react";
import { createCustomOrder } from "@/app/actions/orders";
import { PriceCalculator } from "@/components/PriceCalculator";
import { Send } from "lucide-react";

export function CustomOrderClient({ locale }: { locale: string }) {
  const [category, setCategory] = useState("DEV");
  const [message, setMessage] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleApplyCalculation = (selectedCat: string, summary: string) => {
    setCategory(selectedCat);
    setMessage(summary);
    textareaRef.current?.focus();
  };

  return (
    <div className="space-y-8">
      <PriceCalculator onApply={handleApplyCalculation} />

      <form
        action={createCustomOrder}
        className="space-y-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/60 p-6"
      >
        <input type="hidden" name="locale" value={locale} />

        <div>
          <label className="block text-xs font-bold mb-1.5">Xizmat yo‘nalishi</label>
          <select
            name="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent p-3 text-sm"
          >
            <option value="DEV" className="dark:bg-zinc-900">Dasturlash va Telegram Botlar</option>
            <option value="SLIDES" className="dark:bg-zinc-900">Taqdimot va Slaydlar</option>
            <option value="AI" className="dark:bg-zinc-900">Sun’iy Intellekt (AI)</option>
            <option value="OTHER" className="dark:bg-zinc-900">Boshqa raqamli xizmat</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold mb-1.5">Loyiha tavsifi va talablaringiz</label>
          <textarea
            ref={textareaRef}
            name="message"
            required
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Nima yasash kerakligini batafsil yozing..."
            className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent p-3 text-sm focus:border-orange-500 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-600 transition"
        >
          <Send className="h-4 w-4" /> Buyurtma yuborish
        </button>
      </form>
    </div>
  );
}