import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { LiveSync } from "@/components/LiveSync";
import { AdminDashboard } from "@/components/AdminDashboard";

async function AdminContent({ params }: { params: Promise<{ locale: string }> }) {
  await connection();
  const { locale } = await params;
  const session = await auth();
  if ((session?.user as { role?: string })?.role !== "ADMIN") redirect(`/${locale || "uz"}`);

  const [products, orders] = await Promise.all([
    prisma.product.findMany({
      where: { id: { not: "custom-request" } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.findMany({
      include: {
        user: { select: { name: true, email: true } },
        product: { select: { titleUz: true, priceUzs: true } },
        messages: { orderBy: { createdAt: "asc" }, select: { id: true, senderRole: true, text: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <>
      <LiveSync />
      <AdminDashboard products={products} orders={orders} locale={locale} />
    </>
  );
}

export default function AdminPage({ params }: { params: Promise<{ locale: string }> }) {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-zinc-500">Tekshirilmoqda...</div>}>
      <AdminContent params={params} />
    </Suspense>
  );
}