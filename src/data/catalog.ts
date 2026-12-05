export type Category =
  | "Todas"
  | "Vestidos"
  | "Blusas"
  | "Camisas"
  | "Saias"
  | "Blazers"
  | "Calças"
  | "Conjuntos";

export interface ProductPiece {
  label: string;
  originalPrice: number;
  price: number;
}

export interface Product {
  id: string;
  brand: string;
  title: string;
  size: string;
  category: Exclude<Category, "Todas">;
  originalPrice: number;
  price: number;
  image: string;
  backImage?: string;
  pieces?: ProductPiece[];
  note?: string;
}

export const WHATSAPP_NUMBER = "5511999477207";

export const CATEGORIES: Category[] = [
  "Todas",
  "Vestidos",
  "Blusas",
  "Camisas",
  "Saias",
  "Blazers",
  "Calças",
  "Conjuntos",
];

export const PRODUCTS: Product[] = [
  // Slide 1
  {
    id: "isabela-capeto-vestido-onca",
    brand: "Isabela Capeto",
    title: "Vestido onça",
    size: "38",
    category: "Vestidos",
    originalPrice: 2800,
    price: 610,
    image: "/images/isabela-capeto-vestido-onca.jpg",
    note: "Peça única selecionada pela curadoria DG.",
  },
  {
    id: "bdln-blusa-seda-marinho",
    brand: "BDLN",
    title: "Blusa de seda marinho com bordado",
    size: "P",
    category: "Blusas",
    originalPrice: 2300,
    price: 530,
    image: "/images/bdln-blusa-seda-marinho.jpg",
    note: "Seda com acabamento bordado de alta costura.",
  },

  // Slide 2
  {
    id: "alix-blusa-seda-onca-pink",
    brand: "ALIX",
    title: "Blusa de seda transpassada onça pink",
    size: "P",
    category: "Blusas",
    originalPrice: 2900,
    price: 490,
    image: "/images/alix-blusa-seda-onca-pink.jpg",
    note: "Modelagem transpassada em seda fluida.",
  },
  {
    id: "marni-blusa-seda-estampada",
    brand: "MARNI",
    title: "Blusa de seda estampada",
    size: "42",
    category: "Blusas",
    originalPrice: 1800,
    price: 530,
    image: "/images/marni-blusa-seda-estampada.jpg",
    note: "Design italiano exclusivo em seda estampada.",
  },

  // Slide 3
  {
    id: "linho1-camisa-branca",
    brand: "LINHO 1",
    title: "Camisa branca",
    size: "M",
    category: "Camisas",
    originalPrice: 890,
    price: 360,
    image: "/images/linho1-camisa-branca-frente.jpg",
    backImage: "/images/linho1-camisa-branca-verso.jpg",
    note: "Clássico atemporal em linho com detalhe nas costas.",
  },

  // Slide 4
  {
    id: "alix-vestido-linho-marinha",
    brand: "ALIX",
    title: "Vestido de linho com estampa marinha",
    size: "PP",
    category: "Vestidos",
    originalPrice: 2300,
    price: 470,
    image: "/images/alix-vestido-linho-marinha.jpg",
    note: "Linho natural leve com estampa exclusiva.",
  },
  {
    id: "angela-motta-saia-preta",
    brand: "Angela Motta",
    title: "Saia preta estampada",
    size: "G",
    category: "Saias",
    originalPrice: 600,
    price: 270,
    image: "/images/angela-motta-saia-preta.jpg",
    note: "Caimento elegante e versátil para dia ou noite.",
  },

  // Slide 5
  {
    id: "cris-barros-vestido-preto",
    brand: "Cris Barros",
    title: "Vestido preto bordado",
    size: "40",
    category: "Vestidos",
    originalPrice: 1700,
    price: 480,
    image: "/images/cris-barros-vestido-preto-frente.jpg",
    backImage: "/images/cris-barros-vestido-preto-verso.jpg",
    note: "Bordado artesanal com acabamento primoroso frente e verso.",
  },

  // Slide 6
  {
    id: "zimmermann-conjunto-onca",
    brand: "ZIMMERMANN",
    title: "Conjunto túnica e calça onça",
    size: "2 (médio)",
    category: "Conjuntos",
    originalPrice: 4200,
    price: 890,
    image: "/images/zimmermann-conjunto-onca.jpg",
    note: "Conjunto icônico internacional de curadoria premium.",
  },

  // Slide 7
  {
    id: "lu-lima-conjunto-seda-estampada",
    brand: "LU LIMA",
    title: "Conjunto túnica e calça | seda estampada",
    size: "2 (médio)",
    category: "Conjuntos",
    originalPrice: 4000,
    price: 800,
    image: "/images/lu-lima-conjunto-seda-estampada.jpg",
    pieces: [
      { label: "Blusa", originalPrice: 2200, price: 440 },
      { label: "Calça", originalPrice: 1800, price: 360 },
    ],
    note: "Conjunto em seda estampada — consulte também disponibilidade das peças avulsas.",
  },

  // Slide 8
  {
    id: "linho1-conjunto-seda-estampada",
    brand: "LINHO 1",
    title: "Conjunto túnica e calça | seda estampada",
    size: "M",
    category: "Conjuntos",
    originalPrice: 4000,
    price: 830,
    image: "/images/linho1-conjunto-seda-estampada.png",
    pieces: [
      { label: "Blusa", originalPrice: 2200, price: 470 },
      { label: "Calça", originalPrice: 1800, price: 360 },
    ],
    note: "Conjunto em seda estampada — consulte também disponibilidade das peças avulsas.",
  },
  {
    id: "alix-conjunto-seda-estampada",
    brand: "ALIX",
    title: "Conjunto túnica e calça | seda estampada",
    size: "M",
    category: "Conjuntos",
    originalPrice: 5300,
    price: 1010,
    image: "/images/alix-conjunto-seda-estampada.png",
    pieces: [
      { label: "Túnica", originalPrice: 3500, price: 650 },
      { label: "Calça", originalPrice: 1800, price: 360 },
    ],
    note: "Conjunto em seda estampada — consulte também disponibilidade das peças avulsas.",
  },

  // Slide 9
  {
    id: "egrey-blazer-marinho",
    brand: "EGREY",
    title: "Blazer marinho | lã fria",
    size: "42",
    category: "Blazers",
    originalPrice: 2900,
    price: 630,
    image: "/images/egrey-blazer-marinho.png",
    note: "Alfaiataria impecável em lã fria marinho.",
  },
  {
    id: "egrey-calca-marinho",
    brand: "EGREY",
    title: "Calça marinho | crepe",
    size: "42",
    category: "Calças",
    originalPrice: 1800,
    price: 440,
    image: "/images/egrey-calca-marinho.png",
    note: "Corte clássico em crepe marinho — combina com o blazer EGREY.",
  },

  // Slide 10
  {
    id: "bdln-tunica-calca-voil",
    brand: "BDLN",
    title: "Túnica e calça | voil de algodão",
    size: "M",
    category: "Conjuntos",
    originalPrice: 3200,
    price: 800,
    image: "/images/bdln-tunica-calca-voil.png",
    pieces: [
      { label: "Túnica", originalPrice: 2100, price: 440 },
      { label: "Calça", originalPrice: 1100, price: 360 },
    ],
    note: "Conjunto leve em voil de algodão — consulte também opções avulsas.",
  },
  {
    id: "bdln-blazer-calca-seda",
    brand: "BDLN",
    title: "Blazer e calça | de seda estampada",
    size: "42",
    category: "Conjuntos",
    originalPrice: 4900,
    price: 990,
    image: "/images/bdln-blazer-calca-seda.png",
    pieces: [
      { label: "Blazer", originalPrice: 3100, price: 630 },
      { label: "Calça", originalPrice: 1800, price: 360 },
    ],
    note: "Conjunto sofisticado em seda estampada — consulte também opções avulsas.",
  },

  // Slide 11
  {
    id: "marisa-ribeiro-blusa-tricoline",
    brand: "MARISA RIBEIRO",
    title: "Blusa tricoline",
    size: "P",
    category: "Blusas",
    originalPrice: 1500,
    price: 290,
    image: "/images/marisa-ribeiro-blusa-tricoline.png",
    note: "Peça única selecionada pela curadoria DG.",
  },
  {
    id: "bdln-saia-seda",
    brand: "BDLN",
    title: "Saia seda",
    size: "G",
    category: "Saias",
    originalPrice: 2800,
    price: 440,
    image: "/images/bdln-saia-seda.png",
    note: "Saia em seda fluida de acabamento refinado.",
  },

  // Slide 12
  {
    id: "linho1-blusa-shantung-seda",
    brand: "LINHO 1",
    title: "Blusa shantung seda",
    size: "P",
    category: "Blusas",
    originalPrice: 1500,
    price: 290,
    image: "/images/linho1-blusa-shantung-seda.png",
    note: "Textura nobre em shantung de seda.",
  },
  {
    id: "bdln-saia-pareo-seda",
    brand: "BDLN",
    title: "Saia pareô seda",
    size: "G",
    category: "Saias",
    originalPrice: 2800,
    price: 440,
    image: "/images/bdln-saia-pareo-seda.png",
    note: "Modelagem pareô elegante em seda.",
  },

  // Slide 13
  {
    id: "bdln-blusa-seda-listras",
    brand: "BDLN",
    title: "Blusa seda listras",
    size: "P",
    category: "Blusas",
    originalPrice: 2200,
    price: 380,
    image: "/images/bdln-blusa-seda-listras.png",
    note: "Blusa em seda com estampa de listras.",
  },
  {
    id: "bdln-blusa-seda-m",
    brand: "BDLN",
    title: "Blusa seda",
    size: "M",
    category: "Blusas",
    originalPrice: 2200,
    price: 380,
    image: "/images/bdln-blusa-seda-m.png",
    note: "Peça única selecionada pela curadoria DG.",
  },

  // Slide 14
  {
    id: "bdln-blusa-seda-estampada",
    brand: "BDLN",
    title: "Blusa seda estampada",
    size: "M",
    category: "Blusas",
    originalPrice: 2600,
    price: 380,
    image: "/images/bdln-blusa-seda-estampada.png",
    note: "Seda estampada exclusiva da curadoria DG.",
  },
  {
    id: "bdln-blusa-seda-m-2",
    brand: "BDLN",
    title: "Blusa seda",
    size: "M",
    category: "Blusas",
    originalPrice: 2200,
    price: 380,
    image: "/images/bdln-blusa-seda-m-2.png",
    note: "Peça única selecionada pela curadoria DG.",
  },
];

export function formatBRL(value: number): string {
  return `R$ ${value.toLocaleString("pt-BR")}`;
}

export function getDiscountPercent(originalPrice: number, price: number): number {
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function buildSingleProductWhatsAppUrl(product: Product): string {
  const piecesText = product.pieces
    ? ` (${product.pieces.map((p) => `${p.label} ${formatBRL(p.price)}`).join(" + ")})`
    : "";
  const text = `Olá Dora! Tenho interesse na peça ${product.brand} – ${product.title}, tamanho ${product.size}, por ${formatBRL(product.price)}${piecesText}. Está disponível?`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export function buildBagWhatsAppUrl(items: Product[]): string {
  if (items.length === 0) {
    const text = "Olá Dora! Gostaria de falar com a curadoria DG | Dora Galvão.";
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  }

  const lines = items.map(
    (item, idx) =>
      `${idx + 1}. ${item.brand} – ${item.title} (Tam. ${item.size}) — ${formatBRL(item.price)}`
  );
  const total = items.reduce((sum, item) => sum + item.price, 0);
  const text = `Olá Dora! Gostaria de consultar a disponibilidade destas peças da curadoria DG:\n\n${lines.join("\n")}\n\nTotal estimado: ${formatBRL(total)}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
