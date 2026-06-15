import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { adminSeed, blocksSeed, emailSettingsSeed, pagesSeed, settingsSeed } from "@/lib/seed";

export type PageRecord = {
  slug: string;
  title: string;
  description: string;
  sort_order: number;
};

export type BlockRecord = {
  id: number;
  page_slug: string;
  type: string;
  label: string;
  sort_order: number;
  data: string;
};

export type ParsedBlock<T = Record<string, unknown>> = Omit<BlockRecord, "data"> & {
  data: T;
};

export type SubmissionRecord = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  message: string;
  plan: string;
  notification_status: string;
  notification_error: string;
  notified_at: string;
  created_at: string;
};

export type EmailSettings = typeof emailSettingsSeed;

export type VisitorEventInput = {
  path: string;
  referrer?: string;
  userAgent?: string;
  country?: string;
  region?: string;
  city?: string;
  ip?: string;
};

export type AnalyticsSummary = {
  totalVisits: number;
  todayVisits: number;
  uniqueVisitors: number;
  submissions: number;
  pages: number;
  blocks: number;
  daily: Array<{ date: string; label: string; count: number }>;
  regions: Array<{ label: string; count: number; percentage: number }>;
  paths: Array<{ path: string; count: number; percentage: number }>;
};

const dbPath = path.join(process.cwd(), "data", "site.db");
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const globalForDb = globalThis as unknown as { sonicDb?: Database.Database };
const db = globalForDb.sonicDb ?? new Database(dbPath);

if (process.env.NODE_ENV !== "production") {
  globalForDb.sonicDb = db;
}

db.pragma("journal_mode = WAL");

function migrate() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS pages (
      slug TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS blocks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      page_slug TEXT NOT NULL,
      type TEXT NOT NULL,
      label TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      data TEXT NOT NULL,
      UNIQUE(page_slug, type, sort_order),
      FOREIGN KEY (page_slug) REFERENCES pages(slug) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS contact_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      plan TEXT NOT NULL DEFAULT '',
      notification_status TEXT NOT NULL DEFAULT 'pending',
      notification_error TEXT NOT NULL DEFAULT '',
      notified_at TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS visitor_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      path TEXT NOT NULL,
      referrer TEXT NOT NULL DEFAULT '',
      user_agent TEXT NOT NULL DEFAULT '',
      country TEXT NOT NULL DEFAULT '未知',
      region TEXT NOT NULL DEFAULT '未知',
      city TEXT NOT NULL DEFAULT '',
      ip_hash TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  db.exec(`
    DELETE FROM blocks
    WHERE id NOT IN (
      SELECT MIN(id)
      FROM blocks
      GROUP BY page_slug, type, sort_order
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_blocks_page_type_order
    ON blocks(page_slug, type, sort_order);

    CREATE INDEX IF NOT EXISTS idx_visitor_events_created_at
    ON visitor_events(created_at);

    CREATE INDEX IF NOT EXISTS idx_visitor_events_region
    ON visitor_events(country, region);
  `);

  const submissionColumns = db.prepare("PRAGMA table_info(contact_submissions)").all() as Array<{ name: string }>;
  const hasSubmissionColumn = (name: string) => submissionColumns.some((column) => column.name === name);
  if (!hasSubmissionColumn("notification_status")) {
    db.exec("ALTER TABLE contact_submissions ADD COLUMN notification_status TEXT NOT NULL DEFAULT 'pending'");
  }
  if (!hasSubmissionColumn("notification_error")) {
    db.exec("ALTER TABLE contact_submissions ADD COLUMN notification_error TEXT NOT NULL DEFAULT ''");
  }
  if (!hasSubmissionColumn("notified_at")) {
    db.exec("ALTER TABLE contact_submissions ADD COLUMN notified_at TEXT NOT NULL DEFAULT ''");
  }
}

function seed() {
  const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
  if (userCount.count === 0) {
    db.prepare("INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)").run(
      adminSeed.email,
      adminSeed.passwordHash,
      adminSeed.name,
    );
  }

  const settingsCount = db.prepare("SELECT COUNT(*) as count FROM settings").get() as { count: number };
  if (settingsCount.count === 0) {
    db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)").run("site", JSON.stringify(settingsSeed, null, 2));
  }

  const emailSettingsCount = db
    .prepare("SELECT COUNT(*) as count FROM settings WHERE key = ?")
    .get("email") as { count: number };
  if (emailSettingsCount.count === 0) {
    db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)").run(
      "email",
      JSON.stringify(emailSettingsSeed, null, 2),
    );
  }

  const insertPage = db.prepare(
    "INSERT OR IGNORE INTO pages (slug, title, description, sort_order) VALUES (?, ?, ?, ?)",
  );
  for (const page of pagesSeed) {
    insertPage.run(page.slug, page.title, page.description, page.sortOrder);
  }

  const insertBlock = db.prepare(
    "INSERT OR IGNORE INTO blocks (page_slug, type, label, sort_order, data) VALUES (?, ?, ?, ?, ?)",
  );
  for (const block of blocksSeed) {
    insertBlock.run(block.pageSlug, block.type, block.label, block.sortOrder, JSON.stringify(block.data, null, 2));
  }

  const visitorCount = db.prepare("SELECT COUNT(*) as count FROM visitor_events").get() as { count: number };
  if (visitorCount.count === 0) {
    const sampleRegions = [
      { country: "美国", region: "California", city: "San Francisco" },
      { country: "中国", region: "广东", city: "深圳" },
      { country: "中国", region: "上海", city: "上海" },
      { country: "日本", region: "Tokyo", city: "Tokyo" },
      { country: "德国", region: "Berlin", city: "Berlin" },
      { country: "英国", region: "London", city: "London" },
    ];
    const samplePaths = ["/", "/product", "/specifications", "/about", "/pricing", "/contact"];
    const insertVisit = db.prepare(
      `INSERT INTO visitor_events (path, referrer, user_agent, country, region, city, ip_hash, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );

    for (let dayOffset = 13; dayOffset >= 0; dayOffset -= 1) {
      const visits = 18 + ((13 - dayOffset) % 5) * 7 + (dayOffset % 3) * 3;
      for (let index = 0; index < visits; index += 1) {
        const region = sampleRegions[(index + dayOffset) % sampleRegions.length];
        const visitDate = new Date(Date.now() - dayOffset * 24 * 60 * 60 * 1000 + index * 37 * 60 * 1000);
        insertVisit.run(
          samplePaths[(index + dayOffset) % samplePaths.length],
          index % 4 === 0 ? "https://google.com" : "",
          "Seed visitor",
          region.country,
          region.region,
          region.city,
          createHash("sha256").update(`seed-${dayOffset}-${index}`).digest("hex"),
          visitDate.toISOString(),
        );
      }
    }
  }
}

migrate();
seed();

export function getDb() {
  return db;
}

export function parseJson<T>(value: string): T {
  return JSON.parse(value) as T;
}

export function getSiteSettings<T = typeof settingsSeed>() {
  const row = db.prepare("SELECT value FROM settings WHERE key = ?").get("site") as { value: string } | undefined;
  if (!row) return settingsSeed as T;
  return parseJson<T>(row.value);
}

export function updateSiteSettings(value: unknown) {
  db.prepare("UPDATE settings SET value = ?, updated_at = CURRENT_TIMESTAMP WHERE key = ?").run(
    JSON.stringify(value, null, 2),
    "site",
  );
}

export function getEmailSettings() {
  const row = db.prepare("SELECT value FROM settings WHERE key = ?").get("email") as { value: string } | undefined;
  if (!row) return emailSettingsSeed;
  return { ...emailSettingsSeed, ...parseJson<Partial<EmailSettings>>(row.value) };
}

export function updateEmailSettings(value: EmailSettings) {
  db.prepare(
    `INSERT INTO settings (key, value, updated_at)
     VALUES (?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP`,
  ).run("email", JSON.stringify(value, null, 2));
}

export function getPages() {
  return db.prepare("SELECT * FROM pages ORDER BY sort_order ASC").all() as PageRecord[];
}

export function getPage(slug: string) {
  return db.prepare("SELECT * FROM pages WHERE slug = ?").get(slug) as PageRecord | undefined;
}

export function updatePage(slug: string, title: string, description: string) {
  db.prepare("UPDATE pages SET title = ?, description = ? WHERE slug = ?").run(title, description, slug);
}

export function getBlocks(pageSlug: string) {
  const rows = db
    .prepare("SELECT * FROM blocks WHERE page_slug = ? ORDER BY sort_order ASC")
    .all(pageSlug) as BlockRecord[];
  return rows.map((row) => ({ ...row, data: parseJson(row.data) })) as ParsedBlock[];
}

export function getSharedBlock(type: string) {
  const row = db
    .prepare("SELECT * FROM blocks WHERE page_slug = ? AND type = ? ORDER BY sort_order ASC LIMIT 1")
    .get("shared", type) as BlockRecord | undefined;
  return row ? ({ ...row, data: parseJson(row.data) } as ParsedBlock) : undefined;
}

export function getAllBlocks() {
  const rows = db.prepare("SELECT * FROM blocks ORDER BY page_slug ASC, sort_order ASC").all() as BlockRecord[];
  return rows.map((row) => ({ ...row, data: parseJson(row.data) })) as ParsedBlock[];
}

export function getBlock(id: number) {
  return db.prepare("SELECT * FROM blocks WHERE id = ?").get(id) as BlockRecord | undefined;
}

export function updateBlock(id: number, data: unknown) {
  db.prepare("UPDATE blocks SET data = ? WHERE id = ?").run(JSON.stringify(data, null, 2), id);
}

export function createSubmission(input: {
  firstName: string;
  lastName: string;
  email: string;
  message: string;
  plan?: string;
}) {
  const result = db.prepare(
    "INSERT INTO contact_submissions (first_name, last_name, email, message, plan) VALUES (?, ?, ?, ?, ?)",
  ).run(input.firstName, input.lastName, input.email, input.message, input.plan ?? "");
  return Number(result.lastInsertRowid);
}

export function updateSubmissionNotification(id: number, status: string, error = "") {
  db.prepare(
    `UPDATE contact_submissions
     SET notification_status = ?,
         notification_error = ?,
         notified_at = CASE WHEN ? = 'sent' THEN CURRENT_TIMESTAMP ELSE notified_at END
     WHERE id = ?`,
  ).run(status, error.slice(0, 500), status, id);
}

export function getSubmissions() {
  return db
    .prepare("SELECT * FROM contact_submissions ORDER BY datetime(created_at) DESC")
    .all() as SubmissionRecord[];
}

export function createVisitorEvent(input: VisitorEventInput) {
  const ipHash = input.ip ? createHash("sha256").update(input.ip).digest("hex") : "";
  db.prepare(
    `INSERT INTO visitor_events (path, referrer, user_agent, country, region, city, ip_hash)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    input.path.slice(0, 250) || "/",
    (input.referrer ?? "").slice(0, 500),
    (input.userAgent ?? "").slice(0, 500),
    (input.country ?? "未知").slice(0, 80) || "未知",
    (input.region ?? "未知").slice(0, 80) || "未知",
    (input.city ?? "").slice(0, 80),
    ipHash,
  );
}

export function getAnalyticsSummary(): AnalyticsSummary {
  const totalVisits = (db.prepare("SELECT COUNT(*) as count FROM visitor_events").get() as { count: number }).count;
  const todayVisits = (
    db
      .prepare("SELECT COUNT(*) as count FROM visitor_events WHERE date(created_at) = date('now')")
      .get() as { count: number }
  ).count;
  const uniqueVisitors = (
    db.prepare("SELECT COUNT(DISTINCT ip_hash) as count FROM visitor_events WHERE ip_hash != ''").get() as {
      count: number;
    }
  ).count;
  const submissions = (db.prepare("SELECT COUNT(*) as count FROM contact_submissions").get() as { count: number }).count;
  const pages = (db.prepare("SELECT COUNT(*) as count FROM pages WHERE slug != 'shared'").get() as { count: number }).count;
  const blocks = (db.prepare("SELECT COUNT(*) as count FROM blocks").get() as { count: number }).count;

  const dailyRows = db
    .prepare(
      `SELECT date(created_at) as date, COUNT(*) as count
       FROM visitor_events
       WHERE datetime(created_at) >= datetime('now', '-13 days')
       GROUP BY date(created_at)
       ORDER BY date(created_at) ASC`,
    )
    .all() as Array<{ date: string; count: number }>;
  const dailyMap = new Map(dailyRows.map((row) => [row.date, row.count]));
  const daily = Array.from({ length: 14 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (13 - index));
    const key = date.toISOString().slice(0, 10);
    return {
      date: key,
      label: `${date.getMonth() + 1}/${date.getDate()}`,
      count: dailyMap.get(key) ?? 0,
    };
  });

  const regionRows = db
    .prepare(
      `SELECT
         CASE
           WHEN COALESCE(country, '') = '' AND COALESCE(region, '') = '' THEN '未知地区'
           WHEN COALESCE(region, '') = '' OR region = '未知' OR region = country THEN country
           ELSE country || ' / ' || region
         END as label,
         COUNT(*) as count
       FROM visitor_events
       GROUP BY label
       ORDER BY count DESC
       LIMIT 8`,
    )
    .all() as Array<{ label: string; count: number }>;
  const maxRegion = Math.max(1, ...regionRows.map((row) => row.count));
  const regions = regionRows.map((row) => ({
    label: row.label || "未知地区",
    count: row.count,
    percentage: Math.round((row.count / maxRegion) * 100),
  }));

  const pathRows = db
    .prepare(
      `SELECT path, COUNT(*) as count
       FROM visitor_events
       GROUP BY path
       ORDER BY count DESC
       LIMIT 6`,
    )
    .all() as Array<{ path: string; count: number }>;
  const maxPath = Math.max(1, ...pathRows.map((row) => row.count));
  const paths = pathRows.map((row) => ({
    path: row.path,
    count: row.count,
    percentage: Math.round((row.count / maxPath) * 100),
  }));

  return { totalVisits, todayVisits, uniqueVisitors, submissions, pages, blocks, daily, regions, paths };
}
