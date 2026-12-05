import { Product, formatBRL } from "@/data/catalog";

export interface InquiryCustomer {
  name: string;
  email: string;
  marketingOptIn: boolean;
}

export interface InquiryEmailData {
  customer: InquiryCustomer;
  source: "sacola" | "produto";
  primaryItems: Product[];
  secondaryFavorites: Product[];
  timestampIso: string;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderItemRows(items: Product[]): string {
  return items
    .map((item) => {
      const piecesNote = item.pieces
        ? `<div style="font-size:11px;color:#914827;margin-top:2px;">${item.pieces
            .map((p) => `${escapeHtml(p.label)}: ${formatBRL(p.price)}`)
            .join(" &middot; ")}</div>`
        : "";
      return `
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid #e5d8c8;vertical-align:top;">
            <div style="font-size:10px;letter-spacing:1.6px;text-transform:uppercase;color:#766256;font-weight:600;">${escapeHtml(item.brand)}</div>
            <div style="font-family:Georgia,serif;font-size:16px;color:#432c22;margin-top:2px;">${escapeHtml(item.title)}</div>
            <div style="font-size:12px;color:#766256;margin-top:2px;">Tam. ${escapeHtml(item.size)} &middot; ${escapeHtml(item.category)}</div>
            ${piecesNote}
          </td>
          <td style="padding:12px 0 12px 16px;border-bottom:1px solid #e5d8c8;text-align:right;vertical-align:top;white-space:nowrap;">
            <div style="font-size:12px;color:#766256;text-decoration:line-through;">${formatBRL(item.originalPrice)}</div>
            <div style="font-size:16px;font-weight:700;color:#914827;">${formatBRL(item.price)}</div>
          </td>
        </tr>`;
    })
    .join("");
}

export function buildInquiryEmail(data: InquiryEmailData): {
  subject: string;
  html: string;
  text: string;
} {
  const primaryTotal = data.primaryItems.reduce((sum, i) => sum + i.price, 0);
  const formattedDate = new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(data.timestampIso));

  const favSuffix =
    data.secondaryFavorites.length > 0
      ? ` + ${data.secondaryFavorites.length} curtida(s)`
      : "";

  const subject = `[DG Curadoria] ${data.customer.name} — ${data.primaryItems.length} peça(s)${favSuffix}`;

  const primarySectionHtml =
    data.primaryItems.length > 0
      ? `
      <div style="margin-top:24px;">
        <h2 style="margin:0 0 8px;font-size:12px;letter-spacing:1.8px;text-transform:uppercase;color:#914827;">
          Interesse Principal (${data.source === "sacola" ? "Sacola" : "Peça consultada"})
        </h2>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
          ${renderItemRows(data.primaryItems)}
        </table>
        <div style="margin-top:12px;text-align:right;font-size:15px;color:#432c22;">
          Total estimado: <strong style="color:#914827;font-size:18px;">${formatBRL(primaryTotal)}</strong>
        </div>
      </div>`
      : "";

  const secondarySectionHtml =
    data.secondaryFavorites.length > 0
      ? `
      <div style="margin-top:28px;padding-top:20px;border-top:2px dashed #e5d8c8;">
        <h2 style="margin:0 0 4px;font-size:12px;letter-spacing:1.8px;text-transform:uppercase;color:#766256;">
          Interesse Secundário (Peças curtidas / Favoritos)
        </h2>
        <p style="margin:0 0 10px;font-size:12px;color:#766256;">
          A cliente também curtiu estas peças durante a navegação — ótima oportunidade para sugerir combinações.
        </p>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
          ${renderItemRows(data.secondaryFavorites)}
        </table>
      </div>`
      : "";

  const html = `<!doctype html>
<html lang="pt-BR">
<body style="margin:0;padding:24px 12px;background:#f7f1e8;font-family:Arial,Helvetica,sans-serif;color:#432c22;">
  <div style="max-width:600px;margin:0 auto;background:#fffdf9;border:1px solid #e5d8c8;border-radius:16px;overflow:hidden;">
    <div style="background:#914827;color:#fff8eb;padding:20px 24px;">
      <div style="font-size:10px;letter-spacing:2.2px;text-transform:uppercase;opacity:0.85;">DG | Dora Galvão · Curadoria</div>
      <h1 style="margin:6px 0 0;font-family:Georgia,serif;font-weight:normal;font-size:24px;">Nova consulta pelo App</h1>
    </div>

    <div style="padding:24px;">
      <div style="background:#f7f1e8;border-radius:12px;padding:16px;">
        <div style="font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#766256;margin-bottom:8px;">Dados da cliente</div>
        <div style="font-size:15px;font-weight:700;color:#432c22;">${escapeHtml(data.customer.name)}</div>
        <div style="font-size:14px;color:#914827;margin-top:3px;">
          <a href="mailto:${escapeHtml(data.customer.email)}" style="color:#914827;text-decoration:none;">${escapeHtml(data.customer.email)}</a>
        </div>
        <div style="font-size:12px;color:#766256;margin-top:8px;">
          E-mail marketing (LGPD): <strong style="color:#432c22;">${data.customer.marketingOptIn ? "Autorizado" : "Não autorizado"}</strong>
          &nbsp;&middot;&nbsp; ${escapeHtml(formattedDate)}
        </div>
      </div>

      ${primarySectionHtml}
      ${secondarySectionHtml}
    </div>

    <div style="background:#f0e5d8;padding:14px 24px;font-size:11px;color:#766256;text-align:center;">
      Enviado automaticamente pelo App DG | Dora Galvão. Responda este e-mail para falar diretamente com a cliente.
    </div>
  </div>
</body>
</html>`;

  const primaryText = data.primaryItems
    .map(
      (i, idx) =>
        `${idx + 1}. ${i.brand} – ${i.title} (Tam. ${i.size}) — ${formatBRL(i.price)} (Loja: ${formatBRL(i.originalPrice)})`
    )
    .join("\n");

  const secondaryText =
    data.secondaryFavorites.length > 0
      ? `\n\nINTERESSE SECUNDÁRIO (CURTIDAS / FAVORITOS):\n` +
        data.secondaryFavorites
          .map(
            (i, idx) =>
              `${idx + 1}. ${i.brand} – ${i.title} (Tam. ${i.size}) — ${formatBRL(i.price)}`
          )
          .join("\n")
      : "";

  const text = `DG | DORA GALVÃO — NOVA CONSULTA PELO APP

Cliente: ${data.customer.name}
E-mail: ${data.customer.email}
E-mail marketing (LGPD): ${data.customer.marketingOptIn ? "Autorizado" : "Não autorizado"}
Data: ${formattedDate}

INTERESSE PRINCIPAL (${data.source === "sacola" ? "SACOLA" : "PEÇA"}):
${primaryText}
Total estimado: ${formatBRL(primaryTotal)}${secondaryText}`;

  return { subject, html, text };
}
