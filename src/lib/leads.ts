import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

export interface LeadRecord {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  marketingOptIn: boolean;
  source: "sacola" | "produto";
  primaryItemIds: string[];
  secondaryFavoriteIds: string[];
  primaryTotalBRL: number;
}

const DATA_DIR = path.join(process.cwd(), "data");
const LEADS_FILE = path.join(DATA_DIR, "leads.json");

export async function saveLead(record: LeadRecord): Promise<{
  savedLocally: boolean;
  webhookForwarded: boolean;
}> {
  let savedLocally = false;
  let webhookForwarded = false;

  // 1. Local JSON persistence (works in local dev; skipped gracefully on read-only serverless fs)
  try {
    await mkdir(DATA_DIR, { recursive: true });
    let existing: LeadRecord[] = [];
    try {
      const raw = await readFile(LEADS_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) existing = parsed;
    } catch {
      // File doesn't exist yet
    }
    existing.unshift(record);
    await writeFile(LEADS_FILE, JSON.stringify(existing, null, 2), "utf-8");
    savedLocally = true;
  } catch {
    // Expected on Vercel read-only filesystem — rely on webhook or email record
  }

  // 2. Optional external CRM / Google Sheets / Supabase webhook for Vercel production
  const webhookUrl = process.env.LEADS_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
      });
      webhookForwarded = res.ok;
    } catch {
      webhookForwarded = false;
    }
  }

  return { savedLocally, webhookForwarded };
}
