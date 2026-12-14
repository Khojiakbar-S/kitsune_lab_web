"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

async function checkAdmin() {
  const session = await auth();
  if ((session?.user as { role?: string })?.role !== "ADMIN") {
    throw new Error("Ruxsat berilmagan");
  }
}

export async function createProduct(formData: FormData) {
  await checkAdmin();

  const maxUzs = Number(formData.get("maxPriceUzs"));
  const maxUsd = Number(formData.get("maxPriceUsd"));

  await prisma.product.create({
    data: {
      category: String(formData.get("category") || "AI"),
      titleUz: String(formData.get("titleUz") || ""),
      titleRu: String(formData.get("titleRu") || ""),
      titleEn: String(formData.get("titleEn") || ""),
      descriptionUz: String(formData.get("descriptionUz") || ""),
      descriptionRu: String(formData.get("descriptionRu") || ""),
      descriptionEn: String(formData.get("descriptionEn") || ""),
      priceUzs: Number(formData.get("priceUzs")) || 0,
      maxPriceUzs: maxUzs > 0 ? maxUzs : null,
      priceUsd: Number(formData.get("priceUsd")) || 0,
      maxPriceUsd: maxUsd > 0 ? maxUsd : null,
      imageUrl: String(formData.get("imageUrl") || "") || null,
      demoUrl: String(formData.get("demoUrl") || "") || null,
      fileUrl: String(formData.get("fileUrl") || "") || null,
    },
  });

  revalidatePath("/uz/works");
  revalidatePath("/ru/works");
  revalidatePath("/en/works");
  revalidatePath("/uz/admin");
}

export async function deleteProduct(formData: FormData) {
  await checkAdmin();
  const id = String(formData.get("id"));
  await prisma.product.delete({ where: { id } });

  revalidatePath("/uz/works");
  revalidatePath("/ru/works");
  revalidatePath("/en/works");
  revalidatePath("/uz/admin");
}