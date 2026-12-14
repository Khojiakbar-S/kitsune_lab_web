"use client";

import Link from "next/link";
import { signIn, signOut, useSession } from "next-auth/react";
import { LogIn, LogOut, Shield, Package } from "lucide-react";
import { Locale, dictionaries } from "@/dictionaries";

export function AuthButton({ locale }: { locale: Locale }) {
  const { data: session, status } = useSession();
  const t = dictionaries[locale] || dictionaries.uz;
  const isAdmin = (session?.user as { role?: string })?.role === "ADMIN";

  if (status === "loading") {
    return <div className="h-9 w-20 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />;
  }

  if (!session?.user) {
    return (
      <button
        onClick={() => signIn("google")}
        className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-600 transition"
      >
        <LogIn className="h-3.5 w-3.5" />
        {t.nav.login}
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href={`/${locale}/dashboard`}
        className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-800 px-2.5 py-1.5 text-xs font-medium hover:border-orange-500 transition"
      >
        <Package className="h-3.5 w-3.5 text-orange-500" />
        <span className="hidden sm:inline">Kabinet</span>
      </Link>
      {isAdmin && (
        <Link
          href={`/${locale}/admin`}
          className="inline-flex items-center gap-1 rounded-lg bg-orange-500/15 px-2.5 py-1.5 text-xs font-semibold text-orange-500 hover:bg-orange-500/25 transition"
        >
          <Shield className="h-3.5 w-3.5" />
          Admin
        </Link>
      )}
      <button
        onClick={() => signOut()}
        title="Chiqish"
        className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-2 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition"
      >
        <LogOut className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}