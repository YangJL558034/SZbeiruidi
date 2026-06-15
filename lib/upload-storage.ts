import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const allowedTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "video/mp4",
  "video/webm",
  "video/ogg",
  "video/quicktime",
]);

const extensionByType: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/ogg": ".ogv",
  "video/quicktime": ".mov",
};

export function validateUploadFile(file: File) {
  if (!allowedTypes.has(file.type)) {
    return "只支持 jpg、png、webp、gif、svg、mp4、webm、ogg、mov 文件";
  }

  const maxBytes = file.type.startsWith("video/") ? 100 * 1024 * 1024 : 12 * 1024 * 1024;
  if (file.size > maxBytes) {
    return file.type.startsWith("video/") ? "视频不能超过 100MB" : "图片不能超过 12MB";
  }

  return "";
}

export async function saveUploadedFile(file: File) {
  const error = validateUploadFile(file);
  if (error) {
    throw new Error(error);
  }

  const now = new Date();
  const folder = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const extension = extensionByType[file.type] ?? path.extname(file.name).toLowerCase() ?? "";
  const filename = `${randomUUID()}${extension}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(uploadDir, { recursive: true });

  const bytes = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(uploadDir, filename), bytes);

  return {
    name: file.name,
    type: file.type,
    url: `/uploads/${folder}/${filename}`,
  };
}
