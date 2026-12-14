import { Suspense } from "react";
import { connection } from "next/server";
import { auth, signIn } from "@/auth";
import { CustomOrderClient } from "@/components/CustomOrderClient";
import { LogIn } from "lucide-react";

async function CustomOrderContent({ params }: { params: Promise<{ locale: string }> }) {
  await connection();
  const { locale } = await params;
  const session = await auth();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">Individual buyurtma va narx hisoblash</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Kalkulyator yordamida taxminiy narxni hisoblang va talablaringizni yuboring.
        </p>
      </div>

      {!session?.user ? (
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6 text-center">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Buyurtma yuborish uchun avval Google akkaunt orqali tizimga kiring.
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
        <CustomOrderClient locale={locale} />
      )}
    </div>
  );
}

export default function CustomOrderPage({ params }: { params: Promise<{ locale: string }> }) {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-zinc-500">Yuklanmoqda...</div>}>
      <CustomOrderContent params={params} />
    </Suspense>
  );
}