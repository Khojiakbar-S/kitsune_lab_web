import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Kitsune — AI, Dasturlash, Telegram Botlar va Slaydlar Studiyasi",
    template: "%s | Kitsune",
  },
  description:
    "Sun’iy intellekt (AI) yechimlari, veb-saytlar, Telegram botlar yaratish va professional taqdimot slaydlarini tayyorlash xizmati.",
  keywords: [
    "Kitsune",
    "AI xizmatlar",
    "Telegram bot yasash",
    "sayt yaratish",
    "slayd tayyorlash",
    "taqdimot",
    "разработка сайтов",
    "создание презентаций",
  ],
  openGraph: {
    title: "Kitsune — AI, Coding & Digital Studio",
    description: "Sun’iy intellekt yechimlari, dasturlash, botlar va zamonaviy slaydlar.",
    url: siteUrl,
    siteName: "Kitsune",
    type: "website",
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" suppressHydrationWarning>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}