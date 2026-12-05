"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  Check,
  Heart,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import {
  Product,
  formatBRL,
  getDiscountPercent,
} from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

interface ProductSheetProps {
  product: Product | null;
  onClose: () => void;
  onWhatsAppClick: (product: Product) => void;
}

export function ProductSheet({
  product,
  onClose,
  onWhatsAppClick,
}: ProductSheetProps) {
  const { isFavorite, isInBag, toggleFavorite, toggleBag } = useStore();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const images = product.backImage
    ? [
        { src: product.image, label: "Frente" },
        { src: product.backImage, label: "Verso" },
      ]
    : [{ src: product.image, label: "Frente" }];

  const fav = isFavorite(product.id);
  const inBag = isInBag(product.id);
  const discount = getDiscountPercent(product.originalPrice, product.price);
  const savings = product.originalPrice - product.price;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-dg-ink/50 backdrop-blur-[2px] md:items-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-sheet-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-dg-surface shadow-2xl md:max-h-[88dvh] md:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle (mobile) & Header */}
        <div className="flex items-center justify-between border-b border-dg-border/60 px-4 py-3">
          <span className="text-[11px] font-semibold tracking-[0.18em] text-dg-muted uppercase">
            {product.brand}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => toggleFavorite(product.id)}
              aria-label={fav ? "Remover dos favoritos" : "Salvar nos favoritos"}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-dg-ink transition hover:bg-dg-stage"
            >
              <Heart
                className={`h-5 w-5 ${
                  fav ? "fill-dg-accent text-dg-accent" : "text-dg-ink"
                }`}
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar detalhes"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-dg-ink transition hover:bg-dg-stage"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Gallery */}
          <div className="relative aspect-[4/5] w-full bg-dg-stage">
            <Image
              src={images[activeIndex].src}
              alt={`${product.brand} — ${product.title} (${images[activeIndex].label})`}
              fill
              sizes="(max-width: 768px) 100vw, 512px"
              className="object-contain p-3"
              priority
            />
            <span className="absolute top-3 left-3 rounded-full bg-dg-accent px-2.5 py-1 text-[11px] font-semibold tracking-wider text-dg-on-accent">
              -{discount}% OFF
            </span>
          </div>

          {/* Front / Back Switcher */}
          {images.length > 1 ? (
            <div className="flex justify-center gap-2 border-b border-dg-border/50 bg-dg-bg/60 px-4 py-2.5">
              {images.map((img, idx) => (
                <button
                  key={img.label}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`min-h-9 cursor-pointer rounded-full px-4 text-xs font-medium transition ${
                    activeIndex === idx
                      ? "bg-dg-ink text-dg-on-accent"
                      : "bg-dg-surface text-dg-muted hover:text-dg-ink"
                  }`}
                >
                  {img.label}
                </button>
              ))}
            </div>
          ) : null}

          {/* Details */}
          <div className="space-y-4 p-5">
            <div>
              <h2
                id="product-sheet-title"
                className="font-serif text-2xl leading-tight text-dg-ink sm:text-3xl"
              >
                {product.title}
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-dg-bg px-2.5 py-1 text-xs font-medium text-dg-ink">
                  Tam. {product.size}
                </span>
                <span className="rounded-md bg-dg-bg px-2.5 py-1 text-xs text-dg-muted">
                  {product.category}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-baseline gap-3 border-y border-dg-border/60 py-3.5">
              <strong className="text-2xl font-semibold text-dg-accent">
                {formatBRL(product.price)}
              </strong>
              <del className="text-sm text-dg-muted">
                {formatBRL(product.originalPrice)}
              </del>
              <span className="ml-auto text-xs font-medium text-dg-accent">
                Economize {formatBRL(savings)}
              </span>
            </div>

            {product.pieces ? (
              <div className="space-y-2 rounded-xl border border-dg-border/70 bg-dg-bg/60 p-3.5">
                <p className="text-[10px] font-semibold tracking-[0.16em] text-dg-muted uppercase">
                  Valores individuais do conjunto
                </p>
                <div className="divide-y divide-dg-border/50">
                  {product.pieces.map((piece) => (
                    <div
                      key={piece.label}
                      className="flex items-center justify-between py-2 first:pt-0 last:pb-0"
                    >
                      <span className="text-xs font-medium text-dg-ink">
                        {piece.label}
                      </span>
                      <div className="flex items-baseline gap-2">
                        <del className="text-[11px] text-dg-muted">
                          {formatBRL(piece.originalPrice)}
                        </del>
                        <strong className="text-sm font-semibold text-dg-accent">
                          {formatBRL(piece.price)}
                        </strong>
                        <span className="rounded bg-dg-surface px-1.5 py-0.5 text-[10px] font-semibold text-dg-accent">
                          -{getDiscountPercent(piece.originalPrice, piece.price)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {product.note ? (
              <div className="flex items-start gap-2.5 rounded-xl bg-dg-bg/80 p-3.5 text-xs leading-relaxed text-dg-muted">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-dg-accent" />
                <p>
                  <strong className="font-semibold text-dg-ink">
                    Curadoria DG:
                  </strong>{" "}
                  {product.note} Consulte disponibilidade e medidas exatas via
                  WhatsApp.
                </p>
              </div>
            ) : null}
          </div>
        </div>

        {/* Sticky Bottom Actions */}
        <div className="pb-safe flex gap-2.5 border-t border-dg-border/70 bg-dg-surface px-4 pt-3">
          <button
            type="button"
            onClick={() => toggleBag(product.id)}
            className={`flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-xs font-semibold tracking-wider uppercase transition active:scale-[0.98] ${
              inBag
                ? "border border-dg-accent bg-dg-accent/10 text-dg-accent"
                : "border border-dg-ink bg-dg-surface text-dg-ink hover:bg-dg-bg"
            }`}
          >
            {inBag ? (
              <>
                <Check className="h-4 w-4" />
                Na sacola
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" />
                Sacola
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onWhatsAppClick(product)}
            className="flex min-h-12 flex-[1.3] cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-dg-accent px-4 text-xs font-semibold tracking-wider text-dg-on-accent uppercase transition hover:bg-dg-accent-hover active:scale-[0.98]"
          >
            WhatsApp
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
