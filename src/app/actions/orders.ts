"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { mkdir, writeFile } from "fs/promises";
import { randomUUID } from "crypto";
import path from "path";
import { checkRateLimit } from "@/lib/rate-limit";
import { validateReceiptImage } from "@/lib/file-security";

async function notifyTelegram(text: string) {
  if (!process.env.TELEGRAM_BOT_TOKEN || !process.env.TELEGRAM_CHAT_ID) return;
  await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text }),
  }).catch(() => {});
}

export async function createOrder(formData: FormData) {
  const session = await auth();
  if (!session?.user?.email) throw new Error("Avval tizimga kiring");

  if (!checkRateLimit(`order:${session.user.email}`, 5, 10 * 60 * 1000)) {
    throw new Error("Juda ko‘p buyurtma yuborildi. 10 daqiqadan so‘ng urinib ko‘ring.");
  }

  const dbUser = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!dbUser) throw new Error("Foydalanuvchi topilmadi");

  const productId = String(formData.get("productId"));
  const locale = ["uz", "ru", "en"].includes(String(formData.get("locale"))) ? String(formData.get("locale")) : "uz";
  const mode = String(formData.get("mode") || "NEGOTIATE");
  const message = String(formData.get("message") || "").trim().slice(0, 2000);

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new Error("Mahsulot topilmadi");

  const isInstant = mode === "INSTANT" && !product.maxPriceUzs;

  const order = await prisma.order.create({
    data: {
      userId: dbUser.id,
      productId,
      status: isInstant ? "AWAITING_PAYMENT" : "NEGOTIATING",
      agreedPriceUzs: isInstant ? product.priceUzs : null,
      messages: message ? { create: { senderRole: "USER", text: message } } : undefined,
    },
  });

  await notifyTelegram(
    `🦊 Kitsune — Yangi so‘rov!\n👤 Mijoz: ${dbUser.name || dbUser.email}\n📦 Xizmat: ${product.titleUz}\n💬 Xabar: ${message || "To‘g‘ridan-to‘g‘ri xarid"}`
  );

  redirect(`/${locale}/dashboard/${order.id}`);
}

export async function createCustomOrder(formData: FormData) {
  const session = await auth();
  if (!session?.user?.email) throw new Error("Avval tizimga kiring");

  if (!checkRateLimit(`order:${session.user.email}`, 5, 10 * 60 * 1000)) {
    throw new Error("Juda ko‘p so‘rov yuborildi. Biroz kuting.");
  }

  const dbUser = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!dbUser) throw new Error("Foydalanuvchi topilmadi");

  const category = String(formData.get("category") || "OTHER").slice(0, 20);
  const locale = ["uz", "ru", "en"].includes(String(formData.get("locale"))) ? String(formData.get("locale")) : "uz";
  const message = String(formData.get("message") || "").trim().slice(0, 2000);
  if (!message) return;

  const baseProduct = await prisma.product.upsert({
    where: { id: "custom-request" },
    update: {},
    create: {
      id: "custom-request",
      category: "OTHER",
      titleUz: "Individual buyurtma",
      titleRu: "Индивидуальный заказ",
      titleEn: "Custom Order",
      descriptionUz: "Mijozning maxsus talabi asosidagi loyiha",
      descriptionRu: "Проект по индивидуальному запросу клиента",
      descriptionEn: "Project based on custom client requirements",
      priceUzs: 0,
      priceUsd: 0,
    },
  });

  const order = await prisma.order.create({
    data: {
      userId: dbUser.id,
      productId: baseProduct.id,
      status: "NEGOTIATING",
      messages: { create: { senderRole: "USER", text: `[${category}] ${message}` } },
    },
  });

  await notifyTelegram(
    `🦊 Kitsune — Yangi individual buyurtma!\n👤 Mijoz: ${dbUser.name || dbUser.email}\n📂 Bo‘lim: ${category}\n💬 Talab: ${message}`
  );

  redirect(`/${locale}/dashboard/${order.id}`);
}

export async function sendOrderMessage(formData: FormData) {
  const session = await auth();
  if (!session?.user?.email) throw new Error("Ruxsat yo‘q");

  if (!checkRateLimit(`msg:${session.user.email}`, 15, 60 * 1000)) {
    throw new Error("Xabar yuborish tezligi oshib ketdi. 1 daqiqa kuting.");
  }

  const orderId = String(formData.get("orderId"));
  const text = String(formData.get("text") || "").trim().slice(0, 2000);
  const locale = ["uz", "ru", "en"].includes(String(formData.get("locale"))) ? String(formData.get("locale")) : "uz";
  if (!text) return;

  const isAdmin = (session.user as { role?: string }).role === "ADMIN";

  // IDOR himoyasi: buyurtma egasi yoki Admin ekanini tekshirish
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { user: { select: { email: true } } },
  });
  if (!order) throw new Error("Buyurtma topilmadi");
  if (!isAdmin && order.user.email !== session.user.email) {
    throw new Error("Birovning buyurtmasiga xabar yozish taqiqlangan");
  }

  await prisma.orderMessage.create({
    data: { orderId, senderRole: isAdmin ? "ADMIN" : "USER", text },
  });

  if (!isAdmin) {
    await notifyTelegram(`💬 Kitsune — Buyurtma #${orderId.slice(-5)} bo‘yicha yangi xabar:\n${text}`);
  }

  revalidatePath(`/${locale}/dashboard/${orderId}`);
  revalidatePath(`/${locale}/admin`);
}

export async function approveAgreement(formData: FormData) {
  const session = await auth();
  if ((session?.user as { role?: string })?.role !== "ADMIN") throw new Error("Ruxsat yo‘q");

  const orderId = String(formData.get("orderId"));
  const agreedPriceUzs = Math.max(0, Number(formData.get("agreedPriceUzs")) || 0);
  const replyText = String(formData.get("replyText") || "").trim().slice(0, 2000);

  await prisma.order.update({
    where: { id: orderId },
    data: {
      status: "AWAITING_PAYMENT",
      agreedPriceUzs,
      ...(replyText ? { messages: { create: { senderRole: "ADMIN", text: replyText } } } : {}),
    },
  });

  revalidatePath("/uz/admin");
  revalidatePath(`/uz/dashboard/${orderId}`);
  revalidatePath(`/ru/dashboard/${orderId}`);
  revalidatePath(`/en/dashboard/${orderId}`);
}

export async function submitPaymentReceipt(formData: FormData) {
  const session = await auth();
  if (!session?.user?.email) throw new Error("Ruxsat yo‘q");

  if (!checkRateLimit(`receipt:${session.user.email}`, 4, 10 * 60 * 1000)) {
    throw new Error("Juda ko‘p urinish. Birozdan so‘ng qayta yuklang.");
  }

  const orderId = String(formData.get("orderId"));
  const locale = ["uz", "ru", "en"].includes(String(formData.get("locale"))) ? String(formData.get("locale")) : "uz";
  const file = formData.get("receipt") as File | null;
  if (!file || file.size === 0) return;

  // IDOR va holat tekshiruvi
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { user: { select: { email: true } } },
  });
  if (!order || order.user.email !== session.user.email) {
    throw new Error("Birovning buyurtmasiga chek yuklash taqiqlangan");
  }
  if (order.status !== "AWAITING_PAYMENT") {
    throw new Error("Bu buyurtma uchun to‘lov bosqichi ochilmagan");
  }

  // Magic Bytes tekshiruvi va xavfsiz UUID fayl nomi
  const { buffer, ext } = await validateReceiptImage(file);
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadsDir, { recursive: true });
  const safeName = `${randomUUID()}.${ext}`;
  await writeFile(path.join(uploadsDir, safeName), buffer);

  await prisma.order.update({
    where: { id: orderId },
    data: { receiptUrl: `/uploads/${safeName}`, status: "PAYMENT_REVIEW" },
  });

  await notifyTelegram(`💳 Kitsune — Buyurtma #${orderId.slice(-5)} uchun to‘lov cheki yuklandi!`);

  revalidatePath(`/${locale}/dashboard/${orderId}`);
  revalidatePath("/uz/admin");
}

export async function finalizeOrder(formData: FormData) {
  const session = await auth();
  if ((session?.user as { role?: string })?.role !== "ADMIN") throw new Error("Ruxsat yo‘q");

  const orderId = String(formData.get("orderId"));
  const status = String(formData.get("status"));
  const deliveryUrl = String(formData.get("deliveryUrl") || "").trim();

  await prisma.order.update({
    where: { id: orderId },
    data: {
      status,
      ...(deliveryUrl ? { deliveryUrl } : {}),
    },
  });

  revalidatePath("/uz/admin");
  revalidatePath(`/uz/dashboard/${orderId}`);
  revalidatePath(`/ru/dashboard/${orderId}`);
  revalidatePath(`/en/dashboard/${orderId}`);
}