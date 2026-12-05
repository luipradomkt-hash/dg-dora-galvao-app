"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Check, Heart, RotateCw, ShoppingBag } from "lucide-react";
import {
  Product,
  formatBRL,
  getDiscountPercent,
} from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  priority?: boolean;
}

export function ProductCard({
  product,
  onSelect,
  priority = false,
}: ProductCardProps) {
  const { isFavorite, isInBag, toggleFavorite, toggleBag } = useStore();
  const [showBack, setShowBack] = useState(false);

  const fav = isFavorite(product.id);
  const inBag = isInBag(product.id);
  const discount = getDiscountPercent(product.originalPrice, product.price);
  const activeSrc = showBack && product.backImage ? product.backImage : product.image;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-dg-border/70 bg-dg-surface shadow-[0_2px_10px_rgba(67,44,34,0.04)] transition-shadow hover:shadow-[0_6px_20px_rgba(67,44,34,0.08)]">
      {/* Image Stage */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-dg-stage">
        <button
          type="button"
          onClick={() => onSelect(product)}
          aria-label={`Ver detalhes de ${product.brand} — ${product.title}`}
          className="relative block h-full w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-dg-accent"
        >
          <Image
            src={activeSrc}
            alt={`${product.brand} — ${product.title}${showBack ? " (verso)" : ""}`}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 320px"
            priority={priority}
            className="object-contain p-1.5 transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </button>

        {/* Discount Badge */}
        <span className="pointer-events-none absolute top-2 left-2 rounded-full bg-dg-surface/90 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-dg-accent backdrop-blur-xs">
          -{discount}%
        </span>

        {/* Favorite Button (44px tap zone) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(product.id);
          }}
          aria-label={fav ? "Remover dos favoritos" : "Salvar nos favoritos"}
          aria-pressed={fav}
          className="absolute top-1 right-1 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-dg-surface/85 text-dg-ink shadow-xs backdrop-blur-xs transition active:scale-90"
        >
          <Heart
            className={`h-4 w-4 transition-colors ${
              fav ? "fill-dg-accent text-dg-accent" : "text-dg-ink"
            }`}
          />
        </button>

        {/* Front / Back View Pill */}
        {product.backImage ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowBack((prev) => !prev);
            }}
            className="absolute bottom-2 left-2 inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full bg-dg-ink/80 px-2.5 py-1 text-[10px] font-medium tracking-wide text-dg-on-accent backdrop-blur-xs transition active:scale-95"
          >
            <RotateCw className="h-3 w-3" />
            {showBack ? "Ver frente" : "Ver verso"}
          </button>
        ) : null}
      </div>

      {/* Product Info */}
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <button
          type="button"
          onClick={() => onSelect(product)}
          className="flex flex-1 cursor-pointer flex-col text-left"
        >
          <span className="text-[10px] font-semibold tracking-[0.16em] text-dg-muted uppercase">
            {product.brand}
          </span>
          <h3 className="mt-1 line-clamp-2 font-serif text-[17px] leading-snug text-dg-ink sm:text-[20px]">
            {product.title}
          </h3>
          <p className="mt-1 text-xs text-dg-muted">Tam. {product.size}</p>
          {product.pieces ? (
            <p className="mt-1 text-[10px] font-medium text-dg-accent">
              {product.pieces.map((p) => `${p.label} ${formatBRL(p.price)}`).join(" · ")}
            </p>
          ) : null}

          <div className="mt-2.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <del className="text-xs text-dg-muted/80">
              {formatBRL(product.originalPrice)}
            </del>
            <strong className="text-[17px] font-semibold text-dg-accent sm:text-[19px]">
              {formatBRL(product.price)}
            </strong>
          </div>
        </button>

        {/* Quick Bag CTA */}
        <button
          type="button"
          onClick={() => toggleBag(product.id)}
          className={`mt-3 flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[11px] font-semibold tracking-[0.06em] uppercase transition active:scale-[0.98] ${
            inBag
              ? "border border-dg-accent bg-dg-accent/10 text-dg-accent"
              : "bg-dg-accent text-dg-on-accent hover:bg-dg-accent-hover"
          }`}
        >
          {inBag ? (
            <>
              <Check className="h-3.5 w-3.5" />
              Na sacola
            </>
          ) : (
            <>
              <ShoppingBag className="h-3.5 w-3.5" />
              Adicionar
            </>
          )}
        </button>
      </div>
    </article>
  );
}
