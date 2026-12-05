"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpRight, Heart, Loader2, Mail, ShoppingBag, X } from "lucide-react";
import { CustomerProfile } from "@/context/StoreContext";

export interface WhatsAppInquiryIntent {
  source: "sacola" | "produto";
  primaryItemIds: string[];
  whatsappUrl: string;
}

interface LeadCaptureModalProps {
  intent: WhatsAppInquiryIntent | null;
  secondaryFavoritesCount: number;
  initialProfile: CustomerProfile | null;
  onClose: () => void;
  onSubmitProfile: (profile: CustomerProfile) => Promise<void>;
  onSkip: () => void;
}

export function LeadCaptureModal({
  intent,
  secondaryFavoritesCount,
  initialProfile,
  onClose,
  onSubmitProfile,
  onSkip,
}: LeadCaptureModalProps) {
  const [name, setName] = useState(initialProfile?.name ?? "");
  const [email, setEmail] = useState(initialProfile?.email ?? "");
  const [marketingOptIn, setMarketingOptIn] = useState(
    initialProfile?.marketingOptIn ?? true
  );
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (intent) {
      setName(initialProfile?.name ?? "");
      setEmail(initialProfile?.email ?? "");
      setMarketingOptIn(initialProfile?.marketingOptIn ?? true);
      setError("");
      setSubmitting(false);
    }
  }, [intent, initialProfile]);

  useEffect(() => {
    if (!intent) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [intent, submitting, onClose]);

  if (!intent) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      setError("Por favor, informe seu nome.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Por favor, informe um e-mail válido.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      await onSubmitProfile({
        name: cleanName,
        email: cleanEmail,
        marketingOptIn,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-dg-ink/55 backdrop-blur-[2px] md:items-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-modal-title"
      onClick={() => {
        if (!submitting) onClose();
      }}
    >
      <div
        className="pb-safe w-full max-w-md overflow-hidden rounded-t-3xl bg-dg-surface shadow-2xl md:rounded-2xl md:pb-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-dg-border/60 px-5 py-4">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.18em] text-dg-accent uppercase">
              Atendimento Personalizado
            </span>
            <h2
              id="lead-modal-title"
              className="mt-0.5 font-serif text-2xl text-dg-ink"
            >
              Antes de abrir o WhatsApp
            </h2>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Fechar"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-dg-ink transition hover:bg-dg-stage disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <p className="text-xs leading-relaxed text-dg-muted">
            Deixe seu nome e e-mail para enviarmos sua seleção completa à
            curadoria da Dora Galvão antes de iniciar o atendimento.
          </p>

          {/* Selection Summary Pill */}
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-dg-bg px-3.5 py-2.5 text-[11px] font-medium text-dg-ink">
            <span className="inline-flex items-center gap-1.5">
              <ShoppingBag className="h-3.5 w-3.5 text-dg-accent" />
              {intent.primaryItemIds.length}{" "}
              {intent.primaryItemIds.length === 1 ? "peça" : "peças"} em
              consulta
            </span>
            {secondaryFavoritesCount > 0 ? (
              <span className="inline-flex items-center gap-1 text-dg-muted">
                · <Heart className="h-3 w-3 fill-dg-accent text-dg-accent" />
                {secondaryFavoritesCount}{" "}
                {secondaryFavoritesCount === 1 ? "curtida" : "curtidas"}
              </span>
            ) : null}
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="lead-name"
                className="mb-1 block text-xs font-semibold text-dg-ink"
              >
                Seu nome *
              </label>
              <input
                id="lead-name"
                type="text"
                required
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Maria Clara"
                className="min-h-11 w-full rounded-xl border border-dg-border bg-dg-bg/40 px-3.5 text-sm text-dg-ink placeholder:text-dg-muted/60 focus:border-dg-accent focus:bg-dg-surface focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="lead-email"
                className="mb-1 block text-xs font-semibold text-dg-ink"
              >
                Seu e-mail *
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-dg-muted" />
                <input
                  id="lead-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@email.com"
                  className="min-h-11 w-full rounded-xl border border-dg-border bg-dg-bg/40 py-2.5 pr-3.5 pl-10 text-sm text-dg-ink placeholder:text-dg-muted/60 focus:border-dg-accent focus:bg-dg-surface focus:outline-none"
                />
              </div>
            </div>

            {/* LGPD Opt-in */}
            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-dg-border/60 bg-dg-bg/40 p-3 text-xs leading-relaxed text-dg-muted">
              <input
                type="checkbox"
                checked={marketingOptIn}
                onChange={(e) => setMarketingOptIn(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#914827]"
              />
              <span>
                Quero receber novidades e novas curadorias da{" "}
                <strong className="font-semibold text-dg-ink">
                  Dora Galvão
                </strong>{" "}
                por e-mail (LGPD).
              </span>
            </label>
          </div>

          {error ? (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-dg-accent px-4 text-xs font-semibold tracking-wider text-dg-on-accent uppercase transition hover:bg-dg-accent-hover active:scale-[0.98] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Enviando...
              </>
            ) : (
              <>
                Enviar e abrir WhatsApp
                <ArrowUpRight className="h-4 w-4" />
              </>
            )}
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={onSkip}
            className="flex min-h-10 w-full cursor-pointer items-center justify-center text-xs font-medium text-dg-muted underline-offset-4 hover:text-dg-ink hover:underline"
          >
            Continuar direto para o WhatsApp sem cadastro
          </button>
        </form>
      </div>
    </div>
  );
}
