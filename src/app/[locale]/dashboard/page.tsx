import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { MessageSquare } from "lucide-react";

const statusLabels: Record<string, string> = {
  NEGOTIATING: "Kelishilmoqda (Chat)",
  AWAITING_PAYMENT: "To‘lov kutilmoqda",
  PAYMENT_REVIEW: "Chek tekshirilmoqda",
  APPROVED: "Tayyor / Tasdiqlandi",
  REJECTED: "Rad etildi",
};

async function DashboardContent({ params }: { params: Promise<{ locale: string }> }) {
  await connection();
  const { locale } = await params;
  const session = await auth();
  if (!session?.user?.email) redirect(`/${locale}`);

  const orders = await prisma.order.findMany({
    where: { user: { email: session.user.email } },
    include: { product: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-6">
      <h1 className="text-2xl font-bold">Mening buyurtmalarim</h1>

      {orders.length === 0 ? (
        <p className="text-sm text-zinc-500">Sizda hali buyurtmalar yo‘q.</p>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/${locale}/dashboard/${order.id}`}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 hover:border-orange-500/60 transition"
            >
              <div>
                <h2 className="font-bold">{order.product.titleUz}</h2>
                <p className="text-xs text-zinc-500 mt-1">
                  {order.agreedPriceUzs ? `Kelishilgan narx: ${order.agreedPriceUzs.toLocaleString()} UZS` : "Narx kelishilmoqda"}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 px-3 py-1 text-xs font-semibold text-orange-500">
                <MessageSquare className="h-3.5 w-3.5" />
                {statusLabels[order.status] || order.status}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-zinc-500">Yuklanmoqda...</div>}>
      <DashboardContent params={params} />
    </Suspense>
  );
}