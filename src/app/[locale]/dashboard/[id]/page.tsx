import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { sendOrderMessage, submitPaymentReceipt } from "@/app/actions/orders";
import { LiveSync } from "@/components/LiveSync";
import { OrderProgressBar } from "@/components/OrderProgressBar";
import { Locale } from "@/dictionaries";
import { Download, Send, UploadCloud, ExternalLink } from "lucide-react";

async function OrderDetailContent({ params }: { params: Promise<{ locale: string; id: string }> }) {
  await connection();
  const { locale, id } = await params;
  const currentLocale = (["uz", "ru", "en"].includes(locale) ? locale : "uz") as Locale;

  const session = await auth();
  if (!session?.user?.email) redirect(`/${currentLocale}`);

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user: { select: { email: true } },
      product: true,
      messages: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!order) notFound();

  const isAdmin = (session.user as { role?: string }).role === "ADMIN";
  if (!isAdmin && order.user.email !== session.user.email) {
    notFound();
  }

  const title =
    currentLocale === "ru"
      ? order.product.titleRu
      : currentLocale === "en"
      ? order.product.titleEn
      : order.product.titleUz;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 space-y-6">
      <LiveSync />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-xs text-zinc-500">#{order.id.slice(-6).toUpperCase()}</span>
          <h1 className="text-2xl font-extrabold">{title}</h1>
        </div>
        {order.agreedPriceUzs !== null && order.agreedPriceUzs > 0 && (
          <div className="rounded-xl border border-orange-500/30 bg-orange-500/10 px-4 py-2 text-right">
            <span className="block text-[11px] text-zinc-500">Kelishilgan narx</span>
            <span className="text-base font-extrabold text-orange-500">
              {order.agreedPriceUzs.toLocaleString()} UZS
            </span>
          </div>
        )}
      </div>

      {/* 4 bosqichli Progress Bar */}
      <OrderProgressBar status={order.status} locale={currentLocale} />

      {/* To'lov cheki yuklash oynasi (2-bosqichda ochiladi) */}
      {order.status === "AWAITING_PAYMENT" && (
        <form
          action={submitPaymentReceipt}
          className="rounded-2xl border border-orange-500/40 bg-orange-500/5 p-5 space-y-3"
        >
          <input type="hidden" name="orderId" value={order.id} />
          <input type="hidden" name="locale" value={currentLocale} />
          <h2 className="text-sm font-bold text-orange-500">To‘lov chekini yuklang</h2>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            Kelishilgan summani o‘tkazgach, chek rasmini (JPG, PNG yoki WebP, max 5 MB) yuklang.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="file"
              name="receipt"
              accept="image/jpeg,image/png,image/webp"
              required
              className="text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-orange-500 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-orange-600"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600 transition"
            >
              <UploadCloud className="h-4 w-4" /> Chekni yuborish
            </button>
          </div>
        </form>
      )}

      {order.receiptUrl && (
        <div className="flex items-center justify-between rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-xs">
          <span className="font-medium text-blue-400">To‘lov cheki yuborilgan</span>
          <a
            href={order.receiptUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-bold text-blue-400 hover:underline"
          >
            Chekni ko‘rish <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      )}

      {/* Tayyor ishni yuklab olish (4-bosqichda ochiladi) */}
      {order.status === "APPROVED" && order.deliveryUrl && (
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="block font-bold text-emerald-500">Ishingiz tayyor!</span>
            <span className="text-xs text-zinc-500">Quyidagi tugma orqali faylni olishingiz mumkin.</span>
          </div>
          <a
            href={order.deliveryUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition"
          >
            <Download className="h-4 w-4" /> Faylni yuklab olish
          </a>
        </div>
      )}

      {/* Jonli chat */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/75 dark:bg-zinc-900/60 p-5 space-y-4">
        <h2 className="text-sm font-bold">Muloqot tarixi</h2>
        <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
          {order.messages.length === 0 ? (
            <p className="text-xs text-zinc-500">Hozircha xabarlar yo‘q.</p>
          ) : (
            order.messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-xl p-3 text-xs leading-relaxed ${
                  m.senderRole === "ADMIN"
                    ? "bg-orange-500/10 border border-orange-500/20 ml-6"
                    : "bg-zinc-100 dark:bg-zinc-800/80 mr-6"
                }`}
              >
                <span className="block font-bold mb-0.5 text-[11px] text-orange-500">
                  {m.senderRole === "ADMIN" ? "Kitsune Studio" : "Siz"}
                </span>
                {m.text}
              </div>
            ))
          )}
        </div>

        {order.status !== "REJECTED" && (
          <form action={sendOrderMessage} className="flex gap-2 pt-2">
            <input type="hidden" name="orderId" value={order.id} />
            <input type="hidden" name="locale" value={currentLocale} />
            <input
              name="text"
              required
              placeholder="Xabar yozing..."
              className="flex-1 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent px-3.5 py-2.5 text-xs focus:border-orange-500 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-orange-600 transition"
            >
              <Send className="h-3.5 w-3.5" /> Yuborish
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function DashboardOrderPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-zinc-500">Yuklanmoqda...</div>}>
      <OrderDetailContent params={params} />
    </Suspense>
  );
}