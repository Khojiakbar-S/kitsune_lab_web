import { Suspense } from "react";
import { HeroSection } from "@/components/HeroSection";
import { Locale } from "@/dictionaries";

async function HomeContent({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const currentLocale = (["uz", "ru", "en"].includes(locale) ? locale : "uz") as Locale;
  return <HeroSection locale={currentLocale} />;
}

export default function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  return (
    <Suspense fallback={null}>
      <HomeContent params={params} />
    </Suspense>
  );
}