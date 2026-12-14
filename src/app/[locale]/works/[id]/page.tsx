import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth, signIn } from "@/auth";
import { createOrder } from "@/app/actions/orders";
import { ExternalLink, LogIn, MessageSquare, Zap } from "lucide-react";

function getYoutubeEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) {
      const id = u.pathname.slice(1);
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (u.hostname.includes("youtube.com")) {
      if (u.pathname.startsWith("/shorts/")) {
        const id = u.pathname.split("/shorts/")[1]?.split("/")[0];
        return id ? `https://www.youtube.com/embed/${id}` : null;
      }
      const id = u.searchParams.get("v");
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
  } catch {
    return null;
  }
  return null;
}

async function WorkDetailContent({ params }: { params: Promise<{ locale: string; id: string }> }) {
  await connection();
  const { locale, id } = await params;
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product || product.id === "custom-request") notFound();

  const session = await auth();
  const title = locale === "ru" ? product.titleRu : locale === "en" ? product.titleEn : product.titleUz;
  const desc = locale === "ru" ? product.descriptionRu : locale === "en" ? product.descriptionEn : product.descriptionUz;

  const sampleUrl = product.demoUrl || product.fileUrl;
  const youtubeEmbed = sampleUrl ? getYoutubeEmbedUrl(sampleUrl) : null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 space-y-8">
      <div>
        <span className="text-xs font-bold uppercase text-orange-500">{product.category}</span>
        <h1 className="mt-1 text-3xl font-extrabold">{title}</h1>
        <p className="mt-3 text-zinc-600 dark:text-zinc-400 leading-relaxed">{desc}</p>
      </div>

      {/* Portfolio namunasi: YouTube video yoki tashqi havola */}
      {youtubeEmbed && (
        <div className="aspect-video overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800">
          <iframe src={youtubeEmbed} title={title} className="h-full w-full" allowFullScreen />
        </div>
      )}

      {sampleUrl && !youtubeEmbed && (
        <div>
          <a
            href={sampleUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-orange-500/40 bg-orange-500/10 px-5 py-3 text-sm font-semibold text-orange-500 hover:bg-orange-500 hover:text-white transition"
          >
            <ExternalLink className="h-4 w-4" /> Portfolio namunasini ko‘rish
          </a>
        </div>
      )}

      {product.imageUrl && (
        <img
          src={product.imageUrl}
          alt={title}
          className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 object-cover max-h-96"
        />
      )}

      <div className="rounded-2xl border border-orange-500/30 bg-orange-500/5 p-5">
        <p className="text-xs text-zinc-500">Taxminiy / belgilangan narx:</p>
        <p className="text-xl font-extrabold text-orange-500">
          {product.maxPriceUzs
            ? `${product.priceUzs.toLocaleString()} – ${product.maxPriceUzs.toLocaleString()} UZS ($${product.priceUsd} – $${product.maxPriceUsd})`
            : `${product.priceUzs.toLocaleString()} UZS ($${product.priceUsd})`}
        </p>
      </div>

      {!session?.user ? (
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 text-center">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Buyurtma berish va kelishish uchun avval Google akkaunt orqali kiring.
          </p>
          <form
            action={async () => {
              "use server";
              await signIn("google");
            }}
            className="mt-4"
          >
            <button className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white">
              <LogIn className="h-4 w-4" /> Google orqali kirish
            </button>
          </form>
        </div>
      ) : (
        <form action={createOrder} className="space-y-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6">
          <input type="hidden" name="productId" value={product.id} />
          <input type="hidden" name="locale" value={locale} />

          <label className="block text-sm font-semibold">
            Talabingizni yozing yoki narx taklif qiling (avval kelishib olamiz):
          </label>
          <textarea
            name="message"
            rows={4}
            placeholder="Masalan: Menga shunday loyiha kerak (tafsilotlari...), narxini kelishsak bo‘ladimi?"
            className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-transparent p-3 text-sm focus:border-orange-500 focus:outline-none"
          />

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              name="mode"
              value="NEGOTIATE"
              className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-600 transition"
            >
              <MessageSquare className="h-4 w-4" /> Xabar yuborish va kelishish
            </button>

            {!product.maxPriceUzs && (
              <button
                type="submit"
                name="mode"
                value="INSTANT"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-5 py-3 text-sm font-semibold text-emerald-500 hover:bg-emerald-500/20 transition"
              >
                <Zap className="h-4 w-4" /> Kelishuvsiz to‘g‘ridan-to‘g‘ri sotib olish ({product.priceUzs.toLocaleString()} UZS)
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}

export default function WorkDetailPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-zinc-500">Yuklanmoqda...</div>}>
      <WorkDetailContent params={params} />
    </Suspense>
  );
}