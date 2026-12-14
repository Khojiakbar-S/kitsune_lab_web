import { Suspense } from "react";
import { connection } from "next/server";
import { CatalogSection } from "@/components/CatalogSection";
import { prisma } from "@/lib/prisma";
import { Locale } from "@/dictionaries";

async function WorksContent({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ cat?: string }>;
}) {
  await connection();
  const [{ locale }, { cat }] = await Promise.all([params, searchParams]);
  const currentLocale = (["uz", "ru", "en"].includes(locale) ? locale : "uz") as Locale;
  const products = await prisma.product.findMany({ 
    where: { id: { not: "custom-request" } },
    orderBy: { createdAt: "desc" }, 
});
  const initialCategory = cat && ["AI", "DEV", "SLIDES", "OTHER"].includes(cat) ? cat : "ALL";

  return <CatalogSection products={products} locale={currentLocale} initialCategory={initialCategory} />;
}

export default function WorksPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ cat?: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-zinc-500">Yuklanmoqda...</div>}>
      <WorksContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}