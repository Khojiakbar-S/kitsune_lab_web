"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Inbox,
  MessageSquare,
  CheckCircle2,
  PlusCircle,
  LayoutGrid,
  Check,
  X,
  Trash2,
  ExternalLink,
  Receipt,
} from "lucide-react";
import { createProduct, deleteProduct } from "@/app/actions/products";
import { sendOrderMessage, approveAgreement, finalizeOrder } from "@/app/actions/orders";

type ProductType = {
  id: string;
  category: string;
  titleUz: string;
  priceUzs: number;
  maxPriceUzs: number | null;
  priceUsd: number;
};

type OrderType = {
  id: string;
  status: string;
  agreedPriceUzs: number | null;
  receiptUrl: string | null;
  deliveryUrl: string | null;
  user: { name: string | null; email: string };
  product: { titleUz: string; priceUzs: number };
  messages: { id: string; senderRole: string; text: string }[];
};

type TabKey = "NEW" | "ACTIVE" | "DONE" | "ADD" | "SHOWCASE";

export function AdminDashboard({
  products,
  orders,
  locale,
}: {
  products: ProductType[];
  orders: OrderType[];
  locale: string;
}) {
  const [activeTab, setActiveTab] = useState<TabKey>("NEW");

  const newOrders = orders.filter(
    (o) => o.status === "NEGOTIATING" && !o.messages.some((m) => m.senderRole === "ADMIN")
  );
  const activeOrders = orders.filter(
    (o) =>
      (o.status === "NEGOTIATING" && o.messages.some((m) => m.senderRole === "ADMIN")) ||
      o.status === "AWAITING_PAYMENT" ||
      o.status === "PAYMENT_REVIEW"
  );
  const doneOrders = orders.filter((o) => o.status === "APPROVED" || o.status === "REJECTED");

  const tabs: { key: TabKey; label: string; count?: number; icon: React.ElementType }[] = [
    { key: "NEW", label: "Yangi buyurtmalar", count: newOrders.length, icon: Inbox },
    { key: "ACTIVE", label: "Kelishuvda", count: activeOrders.length, icon: MessageSquare },
    { key: "DONE", label: "Tugallangan", count: doneOrders.length, icon: CheckCircle2 },
    { key: "ADD", label: "Yangi xizmat", icon: PlusCircle },
    { key: "SHOWCASE", label: "Vitrina", count: products.length, icon: LayoutGrid },
  ];

  const visibleOrders =
    activeTab === "NEW" ? newOrders : activeTab === "ACTIVE" ? activeOrders : doneOrders;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      <div className="flex flex-wrap gap-2 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/60 backdrop-blur-md p-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`relative flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition ${
                isSelected
                  ? "text-white"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              }`}
            >
              {isSelected && (
                <motion.span
                  layoutId="adminActiveTab"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-xl bg-orange-500 shadow-md shadow-orange-500/25"
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                <Icon className="h-4 w-4" />
                {tab.label}
                {typeof tab.count === "number" && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {(activeTab === "NEW" || activeTab === "ACTIVE" || activeTab === "DONE") && (
        <div className="space-y-4">
          {visibleOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 p-12 text-center text-sm text-zinc-500">
              Bu bo‘limda hozircha buyurtmalar yo‘q.
            </div>
          ) : (
            visibleOrders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/60 backdrop-blur-md p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold">{order.product.titleUz}</span>
                      <span className="rounded-full bg-orange-500/15 px-2.5 py-0.5 text-xs font-bold text-orange-500">
                        {order.status}
                      </span>
                      {order.status === "PAYMENT_REVIEW" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-2.5 py-0.5 text-xs font-bold text-blue-500">
                          <Receipt className="h-3 w-3" /> Yangi chek yuklandi!
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-500 mt-1">
                      Mijoz: <strong>{order.user.name}</strong> ({order.user.email})
                      {order.agreedPriceUzs ? ` • Kelishilgan: ${order.agreedPriceUzs.toLocaleString()} UZS` : ""}
                    </p>
                  </div>

                  {order.receiptUrl && (
                    <a
                      href={order.receiptUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-blue-500/30 bg-blue-500/10 px-3 py-1.5 text-xs font-bold text-blue-500 hover:bg-blue-500/20 transition"
                    >
                      Chekni ko‘rish <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>

                <div className="space-y-2 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 p-3.5 text-xs max-h-52 overflow-y-auto">
                  {order.messages.map((m) => (
                    <p key={m.id} className="leading-relaxed">
                      <strong className={m.senderRole === "ADMIN" ? "text-orange-500" : "text-blue-400"}>
                        {m.senderRole === "ADMIN" ? "Siz" : "Mijoz"}:
                      </strong>{" "}
                      {m.text}
                    </p>
                  ))}
                </div>

                {activeTab !== "DONE" && (
                  <>
                    <form action={sendOrderMessage} className="flex gap-2">
                      <input type="hidden" name="orderId" value={order.id} />
                      <input type="hidden" name="locale" value={locale} />
                      <input
                        name="text"
                        required
                        placeholder="Mijozga xabar yoki savol yozish..."
                        className="flex-1 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-xs"
                      />
                      <button className="rounded-xl border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-xs font-semibold hover:border-orange-500 transition">
                        Yuborish
                      </button>
                    </form>

                    <form action={approveAgreement} className="flex flex-wrap gap-2">
                      <input type="hidden" name="orderId" value={order.id} />
                      <input
                        type="number"
                        name="agreedPriceUzs"
                        defaultValue={order.agreedPriceUzs || order.product.priceUzs}
                        placeholder="Kelishilgan narx (UZS)"
                        required
                        className="w-44 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        name="replyText"
                        placeholder="Javob (masalan: Kelishdik, to‘lov qilishingiz mumkin)"
                        className="flex-1 min-w-[200px] rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-xs"
                      />
                      <button className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600 transition">
                        Narxni tasdiqlash (To‘lov ochish)
                      </button>
                    </form>

                    <div className="flex flex-wrap items-center gap-2 border-t border-zinc-100 dark:border-zinc-800 pt-3">
                      <form action={finalizeOrder} className="flex flex-1 flex-wrap gap-2">
                        <input type="hidden" name="orderId" value={order.id} />
                        <input type="hidden" name="status" value="APPROVED" />
                        <input
                          type="text"
                          name="deliveryUrl"
                          defaultValue={order.deliveryUrl || ""}
                          placeholder="Tayyor fayl havolasi (faqat shu mijozga ochiladi)"
                          className="flex-1 min-w-[220px] rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-xs"
                        />
                        <button className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition">
                          <Check className="h-3.5 w-3.5" /> Topshirish (Tugallash)
                        </button>
                      </form>

                      <form action={finalizeOrder}>
                        <input type="hidden" name="orderId" value={order.id} />
                        <input type="hidden" name="status" value="REJECTED" />
                        <button className="inline-flex items-center gap-1 rounded-xl bg-red-600/15 px-3 py-2 text-xs font-semibold text-red-500 hover:bg-red-600 hover:text-white transition">
                          <X className="h-3.5 w-3.5" /> Bekor qilish
                        </button>
                      </form>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "ADD" && (
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/60 backdrop-blur-md p-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-orange-500" />
            Vitrinaga yangi xizmat yoki ish qo‘shish
          </h2>

          <form
            action={async (fd) => {
              await createProduct(fd);
              setActiveTab("SHOWCASE");
            }}
            className="mt-5 grid gap-4 sm:grid-cols-2"
          >
            <select name="category" className="rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent p-2.5 text-sm">
              <option value="AI" className="dark:bg-zinc-900">Sun’iy Intellekt (AI)</option>
              <option value="DEV" className="dark:bg-zinc-900">Dasturlash va Botlar</option>
              <option value="SLIDES" className="dark:bg-zinc-900">Taqdimot va Slaydlar</option>
              <option value="OTHER" className="dark:bg-zinc-900">Boshqa raqamli ishlar</option>
            </select>

            <input
              name="demoUrl"
              placeholder="Portfolio / YouTube video havolasi (ixtiyoriy)"
              className="rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent p-2.5 text-sm"
            />

            <div className="grid grid-cols-2 gap-2">
              <input name="priceUzs" type="number" placeholder="Min narx (UZS)" required className="rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent p-2.5 text-sm" />
              <input name="maxPriceUzs" type="number" placeholder="Max narx (ixtiyoriy)" className="rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent p-2.5 text-sm" />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input name="priceUsd" type="number" placeholder="Min narx (USD)" required className="rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent p-2.5 text-sm" />
              <input name="maxPriceUsd" type="number" placeholder="Max USD (ixtiyoriy)" className="rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent p-2.5 text-sm" />
            </div>

            <input name="titleUz" placeholder="Nomi (O'zbekcha)" required className="rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent p-2.5 text-sm" />
            <input name="titleRu" placeholder="Название (Русский)" required className="rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent p-2.5 text-sm" />
            <input name="titleEn" placeholder="Title (English)" required className="rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent p-2.5 text-sm" />
            <input name="imageUrl" placeholder="Muqova rasmi havolasi (ixtiyoriy URL)" className="rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent p-2.5 text-sm" />

            <textarea name="descriptionUz" placeholder="Tavsif (O'zbekcha)" required rows={2} className="rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent p-2.5 text-sm" />
            <textarea name="descriptionRu" placeholder="Описание (Русский)" required rows={2} className="rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent p-2.5 text-sm" />
            <textarea name="descriptionEn" placeholder="Description (English)" required rows={2} className="sm:col-span-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent p-2.5 text-sm" />

            <button type="submit" className="sm:col-span-2 rounded-xl bg-orange-500 py-3 text-sm font-semibold text-white hover:bg-orange-600 transition">
              Vitrinaga joylash
            </button>
          </form>
        </div>
      )}

      {activeTab === "SHOWCASE" && (
        <div className="space-y-3">
          {products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 p-12 text-center text-sm text-zinc-500">
              Vitrinada hozircha xizmatlar yo‘q.
            </div>
          ) : (
            products.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/60 p-4"
              >
                <div>
                  <span className="text-xs font-bold text-orange-500">{item.category}</span>
                  <h3 className="font-bold">{item.titleUz}</h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {item.maxPriceUzs
                      ? `${item.priceUzs.toLocaleString()} – ${item.maxPriceUzs.toLocaleString()} UZS`
                      : `${item.priceUzs.toLocaleString()} UZS`}{" "}
                    / ${item.priceUsd}
                  </p>
                </div>
                <form action={deleteProduct}>
                  <input type="hidden" name="id" value={item.id} />
                  <button type="submit" className="rounded-xl p-2.5 text-red-500 hover:bg-red-500/10 transition">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </form>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}