import { NextResponse } from "next/server";
import { PRODUCTS, Product } from "@/data/catalog";
import { buildInquiryEmail } from "@/lib/emailTemplate";
import { LeadRecord, saveLead } from "@/lib/leads";

interface InquiryRequestBody {
  name?: string;
  email?: string;
  marketingOptIn?: boolean;
  source?: "sacola" | "produto";
  primaryItemIds?: string[];
  favoriteItemIds?: string[];
}

const PRODUCT_MAP = new Map<string, Product>(PRODUCTS.map((p) => [p.id, p]));
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as InquiryRequestBody;
    const name = (body.name ?? "").trim();
    const email = (body.email ?? "").trim().toLowerCase();
    const marketingOptIn = Boolean(body.marketingOptIn);
    const source = body.source === "produto" ? "produto" : "sacola";

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Por favor, informe seu nome." },
        { status: 400 }
      );
    }

    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "Por favor, informe um e-mail válido." },
        { status: 400 }
      );
    }

    const primaryIds = Array.isArray(body.primaryItemIds)
      ? Array.from(new Set(body.primaryItemIds))
      : [];
    const primarySet = new Set(primaryIds);

    const favoriteIds = Array.isArray(body.favoriteItemIds)
      ? Array.from(new Set(body.favoriteItemIds)).filter(
          (id) => !primarySet.has(id)
        )
      : [];

    const primaryItems = primaryIds
      .map((id) => PRODUCT_MAP.get(id))
      .filter((p): p is Product => Boolean(p));

    const secondaryFavorites = favoriteIds
      .map((id) => PRODUCT_MAP.get(id))
      .filter((p): p is Product => Boolean(p));

    const timestampIso = new Date().toISOString();
    const primaryTotalBRL = primaryItems.reduce((sum, i) => sum + i.price, 0);

    // 1. Persist lead for future email marketing
    const leadRecord: LeadRecord = {
      id: `lead_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      createdAt: timestampIso,
      name,
      email,
      marketingOptIn,
      source,
      primaryItemIds: primaryItems.map((p) => p.id),
      secondaryFavoriteIds: secondaryFavorites.map((p) => p.id),
      primaryTotalBRL,
    };

    const storage = await saveLead(leadRecord);

    // 2. Build & send email via Resend API
    const { subject, html, text } = buildInquiryEmail({
      customer: { name, email, marketingOptIn },
      source,
      primaryItems,
      secondaryFavorites,
      timestampIso,
    });

    const resendApiKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.INQUIRY_TO_EMAIL || "doragalvao1955@gmail.com";
    const fromEmail =
      process.env.RESEND_FROM_EMAIL || "DG Curadoria <onboarding@resend.dev>";

    let emailSent = false;
    let emailMode: "resend" | "preview_only" = "preview_only";

    if (resendApiKey) {
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: email,
          subject,
          html,
          text,
        }),
      });

      if (!resendRes.ok) {
        const errText = await resendRes.text();
        console.error("[DG Inquiry] Resend API error:", errText);
      } else {
        emailSent = true;
        emailMode = "resend";
      }
    } else {
      console.info(
        `[DG Inquiry - Preview Mode] Set RESEND_API_KEY to send live emails to ${toEmail}.\nSubject: ${subject}\n${text}`
      );
    }

    return NextResponse.json({
      ok: true,
      leadId: leadRecord.id,
      emailSent,
      emailMode,
      storage,
    });
  } catch (error) {
    console.error("[DG Inquiry] Unexpected error:", error);
    return NextResponse.json(
      { error: "Não foi possível registrar a consulta." },
      { status: 500 }
    );
  }
}
