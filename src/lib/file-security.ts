const MAX_FILE_SIZE = 5 * 1024 * 1024; // Maksimal 5 MB

export async function validateReceiptImage(file: File): Promise<{ buffer: Buffer; ext: "jpg" | "png" | "webp" }> {
  if (file.size === 0 || file.size > MAX_FILE_SIZE) {
    throw new Error("Fayl hajmi 5 MB dan oshmasligi kerak");
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  // JPEG magic bytes: FF D8 FF
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { buffer, ext: "jpg" };
  }

  // PNG magic bytes: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { buffer, ext: "png" };
  }

  // WebP magic bytes: RIFF....WEBP
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return { buffer, ext: "webp" };
  }

  throw new Error("Faqat haqiqiy JPG, PNG yoki WebP rasm yuklash mumkin");
}