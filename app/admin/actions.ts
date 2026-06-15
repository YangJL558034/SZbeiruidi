"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminSession, destroyAdminSession, requireAdmin, verifyPassword } from "@/lib/auth";
import { getBlock, getEmailSettings, getSiteSettings, updateBlock, updateEmailSettings, updatePage, updateSiteSettings } from "@/lib/db";
import { sendTestNotification } from "@/lib/mailer";
import { saveUploadedFile } from "@/lib/upload-storage";

const publicPaths = ["/", "/product", "/specifications", "/about", "/pricing", "/contact"];

function revalidatePublicSite() {
  for (const path of publicPaths) {
    revalidatePath(path);
  }
}

type JsonPrimitive = string | number | boolean | null;
type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };
type PathSegment = string | number;

function isRecord(value: unknown): value is { [key: string]: JsonValue } {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeActionValue(value: unknown): JsonValue {
  if (value === null) return null;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return value;
  if (Array.isArray(value)) return value.map(normalizeActionValue);
  if (typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, normalizeActionValue(child)]));
  }
  return "";
}

function getAtPath(value: JsonValue, path: PathSegment[]): JsonValue | undefined {
  return path.reduce<JsonValue | undefined>((current, segment) => {
    if (current === undefined) return undefined;
    if (Array.isArray(current)) return current[Number(segment)];
    if (isRecord(current)) return current[String(segment)];
    return undefined;
  }, value);
}

function updateAtPath(value: JsonValue, path: PathSegment[], nextValue: JsonValue): JsonValue {
  if (path.length === 0) return nextValue;
  const [segment, ...rest] = path;
  if (Array.isArray(value)) {
    const copy = [...value];
    copy[Number(segment)] = updateAtPath(copy[Number(segment)] ?? "", rest, nextValue);
    return copy;
  }
  const copy = isRecord(value) ? { ...value } : {};
  copy[String(segment)] = updateAtPath(copy[String(segment)] ?? "", rest, nextValue);
  return copy;
}

function makeEmptyValue(sample: JsonValue | undefined): JsonValue {
  if (Array.isArray(sample)) return sample.length > 0 ? sample.map(makeEmptyValue) : [];
  if (isRecord(sample)) {
    return Object.fromEntries(Object.entries(sample).map(([key, value]) => [key, makeEmptyValue(value)]));
  }
  if (typeof sample === "number") return 0;
  if (typeof sample === "boolean") return false;
  return "";
}

function makeNewArrayItem(segment: PathSegment | undefined, path: PathSegment[], sample: JsonValue | undefined): JsonValue {
  const key = String(segment ?? path[path.length - 1] ?? "").toLowerCase();
  if (sample !== undefined) {
    const empty = makeEmptyValue(sample);
    if (isRecord(empty) && (key === "images" || key.includes("image"))) {
      return { src: "", alt: "", ...empty };
    }
    return empty;
  }
  if (key === "images" || key.includes("image")) return { src: "", alt: "" };
  if (key === "rows") return ["", ""];
  if (key === "parts") return { text: "" };
  if (key === "posts") return { title: "", date: "", image: "", href: "" };
  if (key === "fields") return { label: "", name: "", type: "text" };
  return { title: "", description: "" };
}

function parseArrayIntent(arrayIntent: string) {
  try {
    const intent = JSON.parse(arrayIntent || "{}") as { path?: string; index?: number };
    const path = String(intent.path ?? "")
      .split(".")
      .filter(Boolean)
      .map((part) => (/^\d+$/.test(part) ? Number(part) : part));
    return { path, index: typeof intent.index === "number" ? intent.index : undefined };
  } catch {
    return { path: [] as PathSegment[], index: undefined };
  }
}

function parseFieldPath(pathValue: string) {
  return pathValue
    .split(".")
    .filter(Boolean)
    .map((part) => (/^\d+$/.test(part) ? Number(part) : part));
}

function blockContentPath(formData: FormData, fallbackPage: string) {
  const returnPage = String(formData.get("returnPage") ?? fallbackPage);
  return `/admin/content?page=${encodeURIComponent(returnPage || fallbackPage)}`;
}

function parseSubmittedBlockData(formData: FormData, fallback: unknown) {
  const raw = String(formData.get("data") ?? "");
  try {
    return normalizeActionValue(JSON.parse(raw));
  } catch {
    return normalizeActionValue(fallback);
  }
}

function coerceSubmittedFieldValue(currentValue: JsonValue | undefined, value: FormDataEntryValue): JsonValue {
  const text = String(value ?? "");
  if (typeof currentValue === "boolean") return text === "true" || text === "on";
  if (typeof currentValue === "number") {
    const nextNumber = Number(text);
    return Number.isFinite(nextNumber) ? nextNumber : 0;
  }
  return text;
}

function applySubmittedFields(data: JsonValue, formData: FormData) {
  let nextData = data;

  for (const [key, value] of formData.entries()) {
    if (!key.startsWith("field:")) continue;
    const path = parseFieldPath(key.slice("field:".length));
    if (path.length === 0) continue;
    const currentValue = getAtPath(nextData, path);
    nextData = updateAtPath(nextData, path, coerceSubmittedFieldValue(currentValue, value));
  }

  return nextData;
}

function applySubmittedSettingsFields(data: JsonValue, formData: FormData) {
  let nextData = data;

  for (const [key, value] of formData.entries()) {
    if (!key.startsWith("setting:")) continue;
    const path = parseFieldPath(key.slice("setting:".length));
    if (path.length === 0) continue;
    const currentValue = getAtPath(nextData, path);
    nextData = updateAtPath(nextData, path, coerceSubmittedFieldValue(currentValue, value));
  }

  return nextData;
}

async function applySubmittedMediaUploads(data: JsonValue, formData: FormData) {
  let nextData = data;

  for (const [key, value] of formData.entries()) {
    if (!key.startsWith("mediaUpload:")) continue;
    if (!(value instanceof File)) continue;
    if (!value.name || value.size === 0) continue;

    const upload = await saveUploadedFile(value);
    const path = parseFieldPath(key.slice("mediaUpload:".length));
    if (path.length > 0) {
      nextData = updateAtPath(nextData, path, upload.url);
    }
  }

  return nextData;
}

function revalidateBlockPage(pageSlug: string) {
  if (pageSlug === "shared") {
    revalidatePublicSite();
  } else {
    revalidatePath(`/${pageSlug === "home" ? "" : pageSlug}`);
  }
  revalidatePath("/admin/content");
}

export async function loginAction(formData: FormData) {
  const identifier = String(formData.get("email") ?? "").trim();
  const email = identifier.toLowerCase() === "user" ? "admin@example.com" : identifier;
  const password = String(formData.get("password") ?? "");
  const user = verifyPassword(email, password);
  if (!user) {
    redirect("/admin/login?error=1");
  }

  await createAdminSession(user.id);
  redirect("/admin");
}

export async function logoutAction() {
  await destroyAdminSession();
  redirect("/admin/login");
}

export async function updateSettingsAction(formData: FormData) {
  await requireAdmin();
  const raw = String(formData.get("settings") ?? "");
  try {
    const parsed = raw ? JSON.parse(raw) : getSiteSettings();
    let settings = applySubmittedSettingsFields(normalizeActionValue(parsed), formData);
    const logoFile = formData.get("settingsLogoUpload");
    if (logoFile instanceof File && logoFile.name && logoFile.size > 0) {
      const upload = await saveUploadedFile(logoFile);
      settings = updateAtPath(settings, ["logo", "src"], upload.url);
    }
    updateSiteSettings(settings);
  } catch {
    redirect("/admin/settings?error=json");
  }

  revalidatePublicSite();
  revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=1");
}

export async function updateNavigationSettingsAction(formData: FormData) {
  await requireAdmin();
  const raw = String(formData.get("settings") ?? "");
  try {
    updateSiteSettings(JSON.parse(raw));
  } catch {
    redirect("/admin/navigation?error=json");
  }

  revalidatePublicSite();
  revalidatePath("/admin/navigation");
  redirect("/admin/navigation?saved=1");
}

export async function updateEmailSettingsAction(formData: FormData) {
  await requireAdmin();
  const current = getEmailSettings();
  const port = Number(formData.get("port"));
  const encryption = String(formData.get("encryption") ?? "starttls");
  const password = String(formData.get("password") ?? "");

  updateEmailSettings({
    ...current,
    enabled: formData.get("enabled") === "on",
    host: String(formData.get("host") ?? "").trim(),
    port: Number.isFinite(port) && port > 0 ? port : 587,
    encryption: ["none", "starttls", "ssl"].includes(encryption) ? encryption : "starttls",
    username: String(formData.get("username") ?? "").trim(),
    password: password || current.password,
    fromName: String(formData.get("fromName") ?? "").trim(),
    fromEmail: String(formData.get("fromEmail") ?? "").trim(),
    notifyTo: String(formData.get("notifyTo") ?? "").trim(),
    subject: String(formData.get("subject") ?? "").trim(),
  });

  revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=email");
}

export async function sendTestEmailAction() {
  await requireAdmin();
  const result = await sendTestNotification();
  const settings = getEmailSettings();
  updateEmailSettings({
    ...settings,
    lastStatus:
      result.status === "sent" ? "测试发送成功" : result.status === "disabled" ? "邮箱通知未启用" : "测试发送失败",
    lastError: result.error ?? "",
    lastSentAt: new Date().toISOString(),
  });

  revalidatePath("/admin/settings");
  redirect(`/admin/settings?mail=${result.status}`);
}

export async function updatePageAction(formData: FormData) {
  await requireAdmin();
  const slug = String(formData.get("slug") ?? "");
  const returnPage = String(formData.get("returnPage") ?? slug);
  const title = String(formData.get("title") ?? "");
  const description = String(formData.get("description") ?? "");
  updatePage(slug, title, description);
  revalidatePath("/admin/content");
  redirect(`/admin/content?page=${encodeURIComponent(returnPage || slug)}&saved=page`);
}

export async function updateBlockAction(formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const raw = String(formData.get("data") ?? "");
  const block = getBlock(id);
  if (!block) redirect("/admin/content?error=missing");
  const returnPage = String(formData.get("returnPage") ?? block.page_slug);
  const contentPath = `/admin/content?page=${encodeURIComponent(returnPage || block.page_slug)}`;

  try {
    const submittedData = applySubmittedFields(normalizeActionValue(JSON.parse(raw)), formData);
    const data = await applySubmittedMediaUploads(submittedData, formData);
    updateBlock(id, data);
  } catch {
    redirect(`${contentPath}&error=json#block-${id}`);
  }

  if (block.page_slug === "shared") {
    revalidatePublicSite();
  } else {
    revalidatePath(`/${block.page_slug === "home" ? "" : block.page_slug}`);
  }
  revalidatePath("/admin/content");
  redirect(`${contentPath}&saved=block#block-${id}`);
}

export async function addBlockArrayItemAction(arrayIntent: string, formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const block = getBlock(id);
  if (!block) redirect("/admin/content?error=missing");

  const contentPath = blockContentPath(formData, block.page_slug);
  const submittedData = applySubmittedFields(parseSubmittedBlockData(formData, block.data), formData);
  const data = await applySubmittedMediaUploads(submittedData, formData);
  const intent = parseArrayIntent(arrayIntent);
  const current = getAtPath(data, intent.path);

  if (!Array.isArray(current)) {
    redirect(`${contentPath}&error=array#block-${id}`);
  }

  const segment = intent.path[intent.path.length - 1];
  const sample = current[0] ?? current[current.length - 1];
  const nextData = updateAtPath(data, intent.path, [...current, makeNewArrayItem(segment, intent.path, sample)]);

  updateBlock(id, nextData);
  revalidateBlockPage(block.page_slug);
  redirect(`${contentPath}&saved=added#block-${id}`);
}

export async function removeBlockArrayItemAction(arrayIntent: string, formData: FormData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const block = getBlock(id);
  if (!block) redirect("/admin/content?error=missing");

  const contentPath = blockContentPath(formData, block.page_slug);
  const submittedData = applySubmittedFields(parseSubmittedBlockData(formData, block.data), formData);
  const data = await applySubmittedMediaUploads(submittedData, formData);
  const intent = parseArrayIntent(arrayIntent);
  const current = getAtPath(data, intent.path);

  if (!Array.isArray(current) || intent.index === undefined || intent.index < 0 || intent.index >= current.length) {
    redirect(`${contentPath}&error=array#block-${id}`);
  }

  const nextData = updateAtPath(
    data,
    intent.path,
    current.filter((_, currentIndex) => currentIndex !== intent.index),
  );

  updateBlock(id, nextData);
  revalidateBlockPage(block.page_slug);
  redirect(`${contentPath}&saved=deleted#block-${id}`);
}
