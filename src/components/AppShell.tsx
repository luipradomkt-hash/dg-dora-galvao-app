"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  Home,
  LayoutGrid,
  MessageCircle,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  CATEGORIES,
  Category,
  PRODUCTS,
  Product,
  buildBagWhatsAppUrl,
  buildSingleProductWhatsAppUrl,
  formatBRL,
} from "@/data/catalog";
import { CustomerProfile, useStore } from "@/context/StoreContext";
import { ProductCard } from "./ProductCard";
import { ProductSheet } from "./ProductSheet";
import {
  LeadCaptureModal,
  WhatsAppInquiryIntent,
} from "./LeadCaptureModal";

type TabId = "inicio" | "colecao" | "favoritos" | "sacola";

const TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "inicio", label: "Início", icon: Home },
  { id: "colecao", label: "Coleção", icon: LayoutGrid },
  { id: "favoritos", label: "Favoritos", icon: Heart },
  { id: "sacola", label: "Sacola", icon: ShoppingBag },
];

export function AppShell() {
  const {
    favorites,
    bag,
    customerProfile,
    hydrated,
    removeFromBag,
    clearBag,
    toggleBag,
    setCustomerProfile,
  } = useStore();
  const [activeTab, setActiveTab] = useState<TabId>("inicio");
  const [selectedCategory, setSelectedCategory] = useState<Category>("Todas");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [pendingIntent, setPendingIntent] =
    useState<WhatsAppInquiryIntent | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const favoriteProducts = useMemo(
    () => PRODUCTS.filter((p) => favorites.includes(p.id)),
    [favorites]
  );

  const bagProducts = useMemo(
    () => PRODUCTS.filter((p) => bag.includes(p.id)),
    [bag]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      const matchesCategory =
        selectedCategory === "Todas" || product.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        product.brand.toLowerCase().includes(q) ||
        product.title.toLowerCase().includes(q) ||
        product.size.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  const bagTotal = useMemo(
    () => bagProducts.reduce((sum, item) => sum + item.price, 0),
    [bagProducts]
  );

  const bagSavings = useMemo(
    () =>
      bagProducts.reduce(
        (sum, item) => sum + (item.originalPrice - item.price),
        0
      ),
    [bagProducts]
  );

  const switchTab = (tab: TabId) => {
    setActiveTab(tab);
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    });
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const dispatchInquiry = async (
    profile: CustomerProfile,
    intent: WhatsAppInquiryIntent
  ) => {
    try {
      await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          name: profile.name,
          email: profile.email,
          marketingOptIn: profile.marketingOptIn,
          source: intent.source,
          primaryItemIds: intent.primaryItemIds,
          favoriteItemIds: favorites,
        }),
      });
    } catch {
      // Never block WhatsApp checkout if email endpoint fails
    }
  };

  const openWhatsApp = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const triggerWhatsAppInquiry = (
    intent: WhatsAppInquiryIntent,
    forceModal = false
  ) => {
    if (customerProfile && !forceModal) {
      void dispatchInquiry(customerProfile, intent);
      showToast("Seleção enviada à curadoria! Abrindo WhatsApp...");
      openWhatsApp(intent.whatsappUrl);
      return;
    }
    setPendingIntent(intent);
  };

  const handleBagWhatsAppClick = (forceModal = false) => {
    triggerWhatsAppInquiry(
      {
        source: "sacola",
        primaryItemIds: bagProducts.map((p) => p.id),
        whatsappUrl: buildBagWhatsAppUrl(bagProducts),
      },
      forceModal
    );
  };

  const handleProductWhatsAppClick = (product: Product) => {
    triggerWhatsAppInquiry({
      source: "produto",
      primaryItemIds: [product.id],
      whatsappUrl: buildSingleProductWhatsAppUrl(product),
    });
  };

  const handleSubmitLeadProfile = async (profile: CustomerProfile) => {
    if (!pendingIntent) return;
    setCustomerProfile(profile);
    const intent = pendingIntent;
    await dispatchInquiry(profile, intent);
    setPendingIntent(null);
    showToast("Seleção enviada à curadoria! Abrindo WhatsApp...");
    openWhatsApp(intent.whatsappUrl);
  };

  const handleSkipLeadModal = () => {
    if (!pendingIntent) return;
    const url = pendingIntent.whatsappUrl;
    setPendingIntent(null);
    openWhatsApp(url);
  };

  const secondaryFavoritesCount = useMemo(() => {
    if (!pendingIntent) return 0;
    const primarySet = new Set(pendingIntent.primaryItemIds);
    return favorites.filter((id) => !primarySet.has(id)).length;
  }, [pendingIntent, favorites]);

  return (
    <div className="flex min-h-dvh flex-col bg-dg-bg text-dg-ink">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 border-b border-dg-border/70 bg-dg-bg/92 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 md:h-16 md:px-6">
          <button
            type="button"
            onClick={() => switchTab("inicio")}
            className="flex cursor-pointer items-center gap-2.5 text-left"
          >
            <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-dg-border/60 bg-dg-accent">
              <Image
                src="/images/dg-icon.png"
                alt="DG Dora Galvão"
                fill
                sizes="36px"
                className="object-cover"
              />
            </span>
            <div className="leading-tight">
              <span className="block font-serif text-lg font-medium tracking-wide text-dg-ink">
                Dora Galvão
              </span>
              <span className="block text-[9px] font-semibold tracking-[0.22em] text-dg-muted uppercase">
                Curadoria Premium
              </span>
            </div>
          </button>

          {/* Desktop Tab Bar */}
          <nav
            aria-label="Navegação principal"
            className="hidden items-center gap-1 md:flex"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const count =
                tab.id === "favoritos"
                  ? favorites.length
                  : tab.id === "sacola"
                    ? bag.length
                    : 0;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchTab(tab.id)}
                  className={`relative flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-xs font-semibold tracking-wider uppercase transition ${
                    isActive
                      ? "bg-dg-accent text-dg-on-accent"
                      : "text-dg-ink/80 hover:bg-dg-stage/70 hover:text-dg-ink"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                  {hydrated && count > 0 ? (
                    <span
                      className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                        isActive
                          ? "bg-dg-on-accent text-dg-accent"
                          : "bg-dg-accent text-dg-on-accent"
                      }`}
                    >
                      {count}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Concierge WhatsApp Shortcut */}
          <a
            href={buildBagWhatsAppUrl([])}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Atendimento via WhatsApp"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-dg-accent/30 bg-dg-surface px-3 text-[11px] font-semibold tracking-wide text-dg-accent transition hover:bg-dg-accent hover:text-dg-on-accent"
          >
            <MessageCircle className="h-4 w-4" />
            <span className="hidden sm:inline">Concierge</span>
          </a>
        </div>
      </header>

      {/* Main Content Area (padded for mobile bottom tab bar) */}
      <main className="mx-auto w-full max-w-5xl flex-1 pb-24 md:pb-12">
        {/* ================= INÍCIO TAB ================= */}
        {activeTab === "inicio" ? (
          <div className="space-y-8">
            {/* Editorial Hero */}
            <section className="overflow-hidden md:mt-5 md:rounded-2xl md:border md:border-dg-border/70">
              {/* Mobile Hero Image — entire banner + baked-in SHOP NOW > opens Coleção */}
              <button
                type="button"
                onClick={() => switchTab("colecao")}
                aria-label="Shop now — explorar coleção completa"
                className="relative block aspect-[3/4] w-full cursor-pointer bg-dg-stage sm:hidden"
              >
                <Image
                  src="/images/hero-mobile.jpg"
                  alt="Dora Galvão — Curadoria de moda premium"
                  fill
                  priority
                  sizes="100vw"
                  className="object-cover"
                />
              </button>

              {/* Desktop / Tablet Hero Image */}
              <button
                type="button"
                onClick={() => switchTab("colecao")}
                aria-label="Shop now — explorar coleção completa"
                className="relative hidden aspect-[16/9] w-full cursor-pointer bg-dg-stage sm:block"
              >
                <Image
                  src="/images/hero-desktop.jpg"
                  alt="Dora Galvão — Curadoria de moda premium"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 1024px"
                  className="object-cover"
                />
              </button>

              <div className="flex flex-col items-center gap-3 bg-dg-bg px-4 pt-3 pb-1 sm:flex-row sm:justify-between sm:px-5 sm:py-3">
                <p className="text-center text-[11px] text-dg-muted sm:text-left">
                  Campanha editorial ilustrativa criada com IA.
                </p>
                <button
                  type="button"
                  onClick={() => switchTab("colecao")}
                  className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-dg-accent px-5 text-xs font-semibold tracking-[0.12em] text-dg-on-accent uppercase transition hover:bg-dg-accent-hover active:scale-[0.98] sm:w-auto"
                >
                  Explorar coleção ({PRODUCTS.length} peças)
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </section>

            {/* Brand Values Strip */}
            <section className="px-4 md:px-6">
              <div className="grid grid-cols-3 gap-2.5 rounded-2xl border border-dg-border/70 bg-dg-surface p-3.5 text-center sm:p-5">
                <div>
                  <p className="font-serif text-lg text-dg-accent sm:text-xl">
                    Exclusivas
                  </p>
                  <p className="mt-0.5 text-[11px] text-dg-muted">
                    Peças únicas
                  </p>
                </div>
                <div className="border-x border-dg-border/60 px-2">
                  <p className="font-serif text-lg text-dg-accent sm:text-xl">
                    Premium
                  </p>
                  <p className="mt-0.5 text-[11px] text-dg-muted">
                    Nacionais &amp; intl.
                  </p>
                </div>
                <div>
                  <p className="font-serif text-lg text-dg-accent sm:text-xl">
                    2° Hand
                  </p>
                  <p className="mt-0.5 text-[11px] text-dg-muted">
                    Novas e semi novas
                  </p>
                </div>
              </div>
            </section>

            {/* Featured Edit */}
            <section className="space-y-4 px-4 md:px-6">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <span className="text-[10px] font-semibold tracking-[0.2em] text-dg-accent uppercase">
                    The DG Edit
                  </span>
                  <h1 className="mt-0.5 font-serif text-2xl text-dg-ink sm:text-3xl">
                    Peças selecionadas
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => switchTab("colecao")}
                  className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1 text-xs font-semibold tracking-wider text-dg-accent uppercase"
                >
                  Ver todas
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
                {PRODUCTS.slice(0, 4).map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelect={setActiveProduct}
                    priority={index < 2}
                  />
                ))}
              </div>
            </section>

            {/* Editorial Mosaic Banner */}
            <section className="px-4 md:px-6">
              <div className="overflow-hidden rounded-2xl border border-dg-border/70 bg-dg-surface">
                <div className="relative aspect-[4/3] w-full sm:aspect-[16/9]">
                  <Image
                    src="/images/mosaic.jpg"
                    alt="O bom gosto é atemporal — estilo, experiência, autenticidade"
                    fill
                    sizes="(max-width: 768px) 100vw, 960px"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-col items-center justify-between gap-3 p-5 text-center sm:flex-row sm:text-left">
                  <div>
                    <p className="font-serif text-xl text-dg-ink">
                      Atendimento personalizado via WhatsApp
                    </p>
                    <p className="mt-0.5 text-xs text-dg-muted">
                      Consulte medidas, detalhes e reserve suas peças favoritas.
                    </p>
                  </div>
                  <a
                    href={buildBagWhatsAppUrl([])}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-dg-accent px-5 text-xs font-semibold tracking-wider text-dg-on-accent uppercase transition hover:bg-dg-accent-hover"
                  >
                    Falar agora
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </section>
          </div>
        ) : null}

        {/* ================= COLEÇÃO TAB ================= */}
        {activeTab === "colecao" ? (
          <section className="space-y-4 px-4 pt-5 md:px-6">
            <div className="space-y-1">
              <span className="text-[10px] font-semibold tracking-[0.2em] text-dg-accent uppercase">
                The DG Edit
              </span>
              <h1 className="font-serif text-3xl text-dg-ink">
                Coleção completa
              </h1>
              <p className="text-xs text-dg-muted">
                Descubra a curadoria. Toque em uma peça para ver detalhes ou
                adicione à sua sacola.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-dg-muted" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar marca, peça ou tamanho..."
                aria-label="Buscar na coleção"
                className="min-h-11 w-full rounded-xl border border-dg-border bg-dg-surface py-2.5 pr-10 pl-10 text-sm text-dg-ink placeholder:text-dg-muted/70 focus:border-dg-accent focus:outline-none"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Limpar busca"
                  className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-dg-muted hover:bg-dg-stage"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </div>

            {/* Category Filter Chips */}
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`min-h-10 cursor-pointer rounded-full px-3.5 text-xs font-semibold tracking-wide transition ${
                      active
                        ? "bg-dg-accent text-dg-on-accent"
                        : "border border-dg-border bg-dg-surface text-dg-ink/80 hover:border-dg-accent/50"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* Results Counter */}
            <p className="text-xs text-dg-muted">
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1
                ? "peça encontrada"
                : "peças encontradas"}
            </p>

            {/* Product Grid */}
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelect={setActiveProduct}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dg-border/70 bg-dg-surface p-8 text-center">
                <p className="font-serif text-xl text-dg-ink">
                  Nenhuma peça encontrada
                </p>
                <p className="mt-1 text-xs text-dg-muted">
                  Tente outro termo ou limpe os filtros selecionados.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("Todas");
                    setSearchQuery("");
                  }}
                  className="mt-4 inline-flex min-h-11 cursor-pointer items-center rounded-xl bg-dg-accent px-5 text-xs font-semibold tracking-wider text-dg-on-accent uppercase"
                >
                  Mostrar toda a coleção
                </button>
              </div>
            )}
          </section>
        ) : null}

        {/* ================= FAVORITOS TAB ================= */}
        {activeTab === "favoritos" ? (
          <section className="space-y-4 px-4 pt-5 md:px-6">
            <div className="space-y-1">
              <span className="text-[10px] font-semibold tracking-[0.2em] text-dg-accent uppercase">
                Sua seleção
              </span>
              <h1 className="font-serif text-3xl text-dg-ink">Favoritos</h1>
              <p className="text-xs text-dg-muted">
                Salve as peças que mais combinam com você para consultar depois.
              </p>
            </div>

            {favoriteProducts.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
                {favoriteProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelect={setActiveProduct}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center rounded-2xl border border-dg-border/70 bg-dg-surface px-6 py-12 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-dg-bg text-dg-accent">
                  <Heart className="h-6 w-6" />
                </span>
                <h2 className="mt-4 font-serif text-2xl text-dg-ink">
                  Nenhum favorito ainda
                </h2>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-dg-muted">
                  Toque no coração em qualquer peça da curadoria para salvá-la
                  aqui.
                </p>
                <button
                  type="button"
                  onClick={() => switchTab("colecao")}
                  className="mt-5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-dg-accent px-6 text-xs font-semibold tracking-wider text-dg-on-accent uppercase transition hover:bg-dg-accent-hover"
                >
                  Explorar coleção
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </section>
        ) : null}

        {/* ================= SACOLA / WHATSAPP TAB ================= */}
        {activeTab === "sacola" ? (
          <section className="space-y-5 px-4 pt-5 md:px-6">
            <div className="flex items-end justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-semibold tracking-[0.2em] text-dg-accent uppercase">
                  Atendimento WhatsApp
                </span>
                <h1 className="font-serif text-3xl text-dg-ink">Sua sacola</h1>
              </div>
              {bagProducts.length > 0 ? (
                <button
                  type="button"
                  onClick={clearBag}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1 text-xs font-medium text-dg-muted hover:text-dg-accent"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Limpar
                </button>
              ) : null}
            </div>

            {bagProducts.length > 0 ? (
              <div className="grid gap-5 md:grid-cols-[1.4fr_1fr] md:items-start">
                {/* Bag Items */}
                <ul className="space-y-3">
                  {bagProducts.map((item) => (
                    <li
                      key={item.id}
                      className="flex gap-3.5 rounded-2xl border border-dg-border/70 bg-dg-surface p-3"
                    >
                      <button
                        type="button"
                        onClick={() => setActiveProduct(item)}
                        className="relative h-24 w-20 shrink-0 cursor-pointer overflow-hidden rounded-xl bg-dg-stage"
                      >
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          sizes="80px"
                          className="object-contain p-1"
                        />
                      </button>

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <span className="text-[10px] font-semibold tracking-[0.16em] text-dg-muted uppercase">
                            {item.brand}
                          </span>
                          <h2 className="truncate font-serif text-lg text-dg-ink">
                            {item.title}
                          </h2>
                          <p className="text-xs text-dg-muted">
                            Tam. {item.size}
                          </p>
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-baseline gap-2">
                            <strong className="text-base font-semibold text-dg-accent">
                              {formatBRL(item.price)}
                            </strong>
                            <del className="text-xs text-dg-muted/75">
                              {formatBRL(item.originalPrice)}
                            </del>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeFromBag(item.id)}
                            aria-label={`Remover ${item.title} da sacola`}
                            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-dg-muted transition hover:bg-dg-stage hover:text-dg-accent"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Summary & WhatsApp Checkout Card */}
                <div className="space-y-4 rounded-2xl border border-dg-border/80 bg-dg-surface p-5 shadow-xs">
                  <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-dg-ink uppercase">
                    <Sparkles className="h-4 w-4 text-dg-accent" />
                    Resumo da consulta
                  </div>

                  <div className="space-y-2 border-y border-dg-border/60 py-3.5 text-sm">
                    <div className="flex justify-between text-dg-muted">
                      <span>
                        Peças selecionadas ({bagProducts.length})
                      </span>
                      <span>{formatBRL(bagTotal)}</span>
                    </div>
                    <div className="flex justify-between text-xs text-dg-accent">
                      <span>Economia na curadoria</span>
                      <span>-{formatBRL(bagSavings)}</span>
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-medium text-dg-ink">
                      Total estimado
                    </span>
                    <strong className="font-serif text-2xl font-semibold text-dg-accent">
                      {formatBRL(bagTotal)}
                    </strong>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleBagWhatsAppClick(false)}
                    className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-dg-accent px-4 text-xs font-semibold tracking-wider text-dg-on-accent uppercase transition hover:bg-dg-accent-hover active:scale-[0.98]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Consultar no WhatsApp
                    <ArrowUpRight className="h-4 w-4" />
                  </button>

                  {hydrated && customerProfile ? (
                    <div className="flex items-center justify-between rounded-lg bg-dg-bg/70 px-3 py-2 text-[11px] text-dg-muted">
                      <span className="truncate">
                        {customerProfile.name} ({customerProfile.email})
                      </span>
                      <button
                        type="button"
                        onClick={() => handleBagWhatsAppClick(true)}
                        className="ml-2 shrink-0 cursor-pointer font-semibold text-dg-accent hover:underline"
                      >
                        Editar
                      </button>
                    </div>
                  ) : null}

                  <p className="text-center text-[11px] leading-relaxed text-dg-muted">
                    Sua lista será enviada formatada diretamente para o
                    WhatsApp da Dora Galvão para confirmar disponibilidade e
                    envio.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center rounded-2xl border border-dg-border/70 bg-dg-surface px-6 py-12 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-dg-bg text-dg-accent">
                  <ShoppingBag className="h-6 w-6" />
                </span>
                <h2 className="mt-4 font-serif text-2xl text-dg-ink">
                  Sua sacola está vazia
                </h2>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-dg-muted">
                  Adicione uma ou mais peças da curadoria para consultar todas
                  juntas pelo WhatsApp.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => switchTab("colecao")}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-dg-accent px-5 text-xs font-semibold tracking-wider text-dg-on-accent uppercase transition hover:bg-dg-accent-hover"
                  >
                    Ver coleção
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <a
                    href={buildBagWhatsAppUrl([])}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-dg-accent/40 bg-dg-surface px-5 text-xs font-semibold tracking-wider text-dg-accent uppercase transition hover:bg-dg-bg"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Falar no WhatsApp
                  </a>
                </div>

                {/* Quick Suggestions */}
                <div className="mt-8 w-full max-w-md border-t border-dg-border/60 pt-5 text-left">
                  <p className="mb-3 text-center text-[10px] font-semibold tracking-[0.18em] text-dg-muted uppercase">
                    Sugestões rápidas
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {PRODUCTS.slice(0, 2).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-2.5 rounded-xl border border-dg-border/60 bg-dg-bg/60 p-2"
                      >
                        <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-lg bg-dg-stage">
                          <Image
                            src={item.image}
                            alt={item.title}
                            fill
                            sizes="40px"
                            className="object-contain"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium text-dg-ink">
                            {item.brand}
                          </p>
                          <p className="text-xs font-semibold text-dg-accent">
                            {formatBRL(item.price)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleBag(item.id)}
                          aria-label={`Adicionar ${item.title} à sacola`}
                          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-dg-accent text-dg-on-accent"
                        >
                          +
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>
        ) : null}
      </main>

      {/* Desktop Footer */}
      <footer className="hidden border-t border-dg-border/60 bg-dg-accent py-6 text-center text-xs tracking-wide text-dg-on-accent md:block">
        DORA GALVÃO · CURADORIA — Atendimento personalizado via WhatsApp
      </footer>

      {/* Mobile Bottom Tab Navigation */}
      <nav
        aria-label="Navegação inferior do aplicativo"
        className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-dg-border/80 bg-dg-surface/95 backdrop-blur-md md:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-4">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const count =
              tab.id === "favoritos"
                ? favorites.length
                : tab.id === "sacola"
                  ? bag.length
                  : 0;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchTab(tab.id)}
                aria-current={isActive ? "page" : undefined}
                className={`relative flex min-h-14 cursor-pointer flex-col items-center justify-center gap-1 pt-1.5 transition ${
                  isActive ? "text-dg-accent" : "text-dg-muted"
                }`}
              >
                {isActive ? (
                  <span className="absolute top-0 h-0.5 w-10 rounded-full bg-dg-accent" />
                ) : null}
                <span className="relative">
                  <Icon
                    className={`h-5 w-5 ${
                      isActive && tab.id === "favoritos" ? "fill-dg-accent" : ""
                    }`}
                  />
                  {hydrated && count > 0 ? (
                    <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-dg-accent px-1 text-[9px] font-bold text-dg-on-accent">
                      {count}
                    </span>
                  ) : null}
                </span>
                <span className="text-[10px] font-semibold tracking-wide">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Product Detail Bottom Sheet */}
      <ProductSheet
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onWhatsAppClick={handleProductWhatsAppClick}
      />

      {/* Concierge Lead Capture Modal */}
      <LeadCaptureModal
        intent={pendingIntent}
        secondaryFavoritesCount={secondaryFavoritesCount}
        initialProfile={customerProfile}
        onClose={() => setPendingIntent(null)}
        onSubmitProfile={handleSubmitLeadProfile}
        onSkip={handleSkipLeadModal}
      />

      {/* Subtle Confirmation Toast */}
      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-dg-ink px-4 py-2.5 text-xs font-medium text-dg-on-accent shadow-lg md:bottom-6"
        >
          {toastMessage}
        </div>
      ) : null}
    </div>
  );
}
