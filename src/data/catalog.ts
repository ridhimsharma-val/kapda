export type FitCategory = 'tops' | 'trousers';

export type EditorialSeries =
  | 'ESSENTIALS DROP'
  | 'OUTERWEAR LAB'
  | 'DENIM ARCHIVE'
  | 'UTILITY SERIES';

export const COLLECTION_FILTERS: Array<{ id: 'ALL' | EditorialSeries; label: string }> = [
  { id: 'ALL', label: 'ALL PIECES' },
  { id: 'ESSENTIALS DROP', label: 'ESSENTIALS DROP' },
  { id: 'OUTERWEAR LAB', label: 'OUTERWEAR LAB' },
  { id: 'DENIM ARCHIVE', label: 'DENIM ARCHIVE' },
  { id: 'UTILITY SERIES', label: 'UTILITY SERIES' },
];

export interface ColorwayOption {
  name: string;
  hex: string;
  cssFilter: string;
}

export interface FabricSpecs {
  gsm: string;
  composition: string;
  weave: string;
  care: string;
}

export interface Product {
  id: string;
  name: string;
  collection: string;
  series: EditorialSeries;
  fitTag: string;
  description: string;
  editorialNote: string;
  price: number;
  msrp: number;
  colorName: string;
  colorHex: string;
  colorways: ColorwayOption[];
  fabricSpecs: FabricSpecs;
  studioBg: string;
  sizes: string[];
  defaultSize: string;
  fitCategory: FitCategory;
  image: string;
  fallbackImage: string;
  materialWeight: string;
  origin: string;
  pairedWith: string[];
}

function createGarmentPlaceholderSvg(
  silhouette: 'crewneck' | 'jacket' | 'trench' | 'shirt' | 'trouser' | 'tunic' | 'hoodie',
  colorHex: string,
  label: string
): string {
  const shapes: Record<typeof silhouette, string> = {
    crewneck:
      'M130 92 C145 106 175 106 190 92 L248 118 L278 242 L236 254 L218 164 L218 332 L102 332 L102 164 L84 254 L42 242 L72 118 Z',
    jacket:
      'M126 88 L160 112 L194 88 L246 116 L278 250 L236 260 L218 168 L218 338 L102 338 L102 168 L84 260 L42 250 L74 116 Z',
    trench:
      'M128 76 L160 104 L192 76 L244 108 L274 262 L234 270 L216 172 L228 386 L92 386 L104 172 L86 270 L46 262 L76 108 Z',
    shirt:
      'M130 88 L160 110 L190 88 L244 118 L276 252 L236 262 L218 168 L218 334 L102 334 L102 168 L84 262 L44 252 L76 118 Z',
    trouser:
      'M98 74 L222 74 L242 388 L174 388 L160 186 L146 388 L78 388 Z',
    tunic:
      'M134 86 C150 96 170 96 186 86 L244 118 L274 258 L234 266 L216 172 L222 356 L98 356 L104 172 L86 266 L46 258 L76 118 Z',
    hoodie:
      'M124 72 C142 54 178 54 196 72 L206 100 L250 124 L278 250 L236 260 L218 170 L218 338 L102 338 L102 170 L84 260 L42 250 L70 124 L114 100 Z',
  };

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 420" width="320" height="420">
    <path d="${shapes[silhouette]}" fill="${colorHex}" stroke="#111111" stroke-opacity="0.14" stroke-width="2" stroke-linejoin="round"/>
    <text x="160" y="406" text-anchor="middle" font-family="sans-serif" font-size="10" letter-spacing="3" fill="#111111" fill-opacity="0.35">${label}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const CATALOG: Product[] = [
  {
    id: '01',
    name: 'Raw Bouclé Crewneck',
    collection: 'KNITWEAR COLLECTION',
    series: 'ESSENTIALS DROP',
    fitTag: 'RELAXED FIT',
    description:
      '100% organic cotton bouclé spun in small batches. Dropped shoulder with ribbed cuffs.',
    editorialNote:
      'Lofty looped yarn creates tactile depth while remaining breathable across transitional climates. Finished with a double-ribbed collar that holds clean architectural form.',
    price: 9800,
    msrp: 12400,
    colorName: 'Oatmeal Mélange',
    colorHex: '#CEC3B4',
    colorways: [
      { name: 'Oatmeal Mélange', hex: '#CEC3B4', cssFilter: 'none' },
      {
        name: 'Warm Espresso',
        hex: '#5E4E43',
        cssFilter: 'brightness(0.56) sepia(0.26) contrast(1.06)',
      },
      {
        name: 'Ash Slate',
        hex: '#9BA0A6',
        cssFilter: 'grayscale(0.9) brightness(0.86) contrast(1.04)',
      },
    ],
    fabricSpecs: {
      gsm: '420 GSM Heavy Gauge',
      composition: '100% Organic Long-Staple Cotton',
      weave: '7-Gauge Looped Bouclé Knit',
      care: 'Cold hand wash flat; dry away from direct sunlight',
    },
    studioBg: '#faf7f3',
    sizes: ['S', 'M', 'L', 'XL'],
    defaultSize: 'M',
    fitCategory: 'tops',
    image: '/products/item-1.png',
    fallbackImage: createGarmentPlaceholderSvg('crewneck', '#CEC3B4', '01 · KNITWEAR'),
    materialWeight: '420 GSM Organic Bouclé',
    origin: 'Knit in Tiruppur, India',
    pairedWith: ['05', '02'],
  },
  {
    id: '02',
    name: 'Selvedge Atelier Chore Jacket',
    collection: 'DENIM COLLECTION',
    series: 'DENIM ARCHIVE',
    fitTag: 'BOXY WORKWEAR FIT',
    description:
      '13.5oz rope-dyed unwashed selvedge denim. Tonal topstitching with matte corozo buttons.',
    editorialNote:
      'Cut with generous box volume for effortless layering over knits or shirting. Three reinforced utility patch pockets mould gradually to daily wear.',
    price: 14200,
    msrp: 17500,
    colorName: 'Deep Raw Indigo',
    colorHex: '#1D2939',
    colorways: [
      { name: 'Deep Raw Indigo', hex: '#1D2939', cssFilter: 'none' },
      {
        name: 'Washed Slate',
        hex: '#4F5B69',
        cssFilter: 'brightness(1.32) saturate(0.55) contrast(0.95)',
      },
      {
        name: 'Sumi Ink',
        hex: '#1E1E20',
        cssFilter: 'grayscale(0.95) brightness(0.82) contrast(1.08)',
      },
    ],
    fabricSpecs: {
      gsm: '455 GSM (13.5 oz/yd²)',
      composition: '100% Unsanforized Shuttle Cotton',
      weave: '3×1 Right-Hand Red-Line Selvedge',
      care: 'Cold soak inside out; hang dry in shade',
    },
    studioBg: '#f4f6f9',
    sizes: ['S', 'M', 'L', 'XL'],
    defaultSize: 'M',
    fitCategory: 'tops',
    image: '/products/item-2.png',
    fallbackImage: createGarmentPlaceholderSvg('jacket', '#1D2939', '02 · DENIM'),
    materialWeight: '13.5 oz Shuttle-Loomed Selvedge',
    origin: 'Woven in Ahmedabad, India',
    pairedWith: ['04', '05'],
  },
  {
    id: '03',
    name: 'Belted Merino Wool Trench',
    collection: 'OUTERWEAR COLLECTION',
    series: 'OUTERWEAR LAB',
    fitTag: 'TAILORED DRAPE FIT',
    description:
      'Double-faced virgin merino and cashmere twill. Storm flap with detachable waist tie.',
    editorialNote:
      'Unlined hand-split seams yield fluid movement without bulk. Engineered with deep welt pockets and tailored cuff straps for crisp winter layering.',
    price: 22500,
    msrp: 27000,
    colorName: 'Warm Charcoal',
    colorHex: '#323336',
    colorways: [
      { name: 'Warm Charcoal', hex: '#323336', cssFilter: 'none' },
      {
        name: 'Loden Olive',
        hex: '#464D3E',
        cssFilter: 'sepia(0.28) hue-rotate(42deg) saturate(0.95) brightness(0.98)',
      },
      {
        name: 'Deep Espresso',
        hex: '#3C3028',
        cssFilter: 'sepia(0.35) brightness(0.92) contrast(1.02)',
      },
    ],
    fabricSpecs: {
      gsm: '540 GSM Double-Faced',
      composition: '85% Virgin Merino · 15% Recycled Cashmere',
      weave: 'Hand-Split Diagonal Melton Twill',
      care: 'Specialist dry clean only; steam lightly on reverse',
    },
    studioBg: '#f7f7f8',
    sizes: ['S', 'M', 'L', 'XL'],
    defaultSize: 'M',
    fitCategory: 'tops',
    image: '/products/item-3.png',
    fallbackImage: createGarmentPlaceholderSvg('trench', '#323336', '03 · OUTERWEAR'),
    materialWeight: '540 GSM Double-Faced Merino',
    origin: 'Tailored in Bengaluru, India',
    pairedWith: ['01', '05'],
  },
  {
    id: '04',
    name: 'Handloom Khadi Poplin Shirt',
    collection: 'SHIRTING COLLECTION',
    series: 'ESSENTIALS DROP',
    fitTag: 'ARCHITECTURAL FIT',
    description:
      '120-count hand-spun Bengal khadi cotton. Crisp architectural pleat with shell buttons.',
    editorialNote:
      'Unbleached fibres preserve subtle slub irregularities unique to hand-charkha spinning, softening effortlessly with every wash.',
    price: 6400,
    msrp: 7900,
    colorName: 'Unbleached Ecru',
    colorHex: '#E8DEC9',
    colorways: [
      { name: 'Unbleached Ecru', hex: '#E8DEC9', cssFilter: 'none' },
      {
        name: 'Mineral Chalk',
        hex: '#E4E6E8',
        cssFilter: 'grayscale(0.85) brightness(1.02)',
      },
      {
        name: 'Muted Sand',
        hex: '#CBB99F',
        cssFilter: 'brightness(0.91) sepia(0.18) saturate(1.12)',
      },
    ],
    fabricSpecs: {
      gsm: '135 GSM Featherweight',
      composition: '100% Hand-Spun Bengal Khadi Cotton',
      weave: '120s Plain Pit-Loom Poplin',
      care: 'Gentle cold wash with mild soap; steam damp',
    },
    studioBg: '#faf8f4',
    sizes: ['S', 'M', 'L', 'XL'],
    defaultSize: 'M',
    fitCategory: 'tops',
    image: '/products/item-4.png',
    fallbackImage: createGarmentPlaceholderSvg('shirt', '#E8DEC9', '04 · SHIRTING'),
    materialWeight: '135 GSM Hand-Spun Khadi',
    origin: 'Loomed in Murshidabad, India',
    pairedWith: ['05', '03'],
  },
  {
    id: '05',
    name: 'Wide-Leg Pleated Trouser',
    collection: 'TAILORING COLLECTION',
    series: 'UTILITY SERIES',
    fitTag: 'WIDE PLEATED FIT',
    description:
      'High-twist tropical wool suiting. Deep double front pleats with an elongated drape.',
    editorialNote:
      'Extended inner waist tab and horn-button fly keep the front profile completely flat. Pressed vertical creases lengthen the leg silhouette.',
    price: 11200,
    msrp: 13800,
    colorName: 'Obsidian Slate',
    colorHex: '#25272A',
    colorways: [
      { name: 'Obsidian Slate', hex: '#25272A', cssFilter: 'none' },
      {
        name: 'Midnight Navy',
        hex: '#1F2838',
        cssFilter: 'sepia(0.2) hue-rotate(175deg) saturate(1.35) brightness(0.98)',
      },
      {
        name: 'Warm Taupe',
        hex: '#6D655D',
        cssFilter: 'brightness(1.48) sepia(0.16) contrast(0.92)',
      },
    ],
    fabricSpecs: {
      gsm: '280 GSM Breathable Suiting',
      composition: '100% High-Twist Australian Merino Wool',
      weave: 'Crisp Open-Pore Fresco Plain Weave',
      care: 'Dry clean or air out after wear; low-heat press',
    },
    studioBg: '#f5f6f8',
    sizes: ['S', 'M', 'L', 'XL'],
    defaultSize: 'M',
    fitCategory: 'trousers',
    image: '/products/item-5.png',
    fallbackImage: createGarmentPlaceholderSvg('trouser', '#25272A', '05 · TAILORING'),
    materialWeight: '280 GSM High-Twist Wool',
    origin: 'Tailored in Mumbai, India',
    pairedWith: ['04', '01'],
  },
  {
    id: '06',
    name: 'Belted Raw Linen Tunic',
    collection: 'LINEN COLLECTION',
    series: 'UTILITY SERIES',
    fitTag: 'CINCHED TUNIC FIT',
    description:
      'Enzyme-washed mineral-dyed Belgian flax linen. Mandarin collar with self-fabric belt.',
    editorialNote:
      'Airy long-line cut balances tailored shoulder seams with an adjustable cinched silhouette and subtle side hem vents.',
    price: 8600,
    msrp: 10500,
    colorName: 'Terracotta Clay',
    colorHex: '#9C5443',
    colorways: [
      { name: 'Terracotta Clay', hex: '#9C5443', cssFilter: 'none' },
      {
        name: 'Umber Ochre',
        hex: '#8C663E',
        cssFilter: 'hue-rotate(24deg) saturate(0.88) brightness(0.98)',
      },
      {
        name: 'Charred Fig',
        hex: '#544042',
        cssFilter: 'brightness(0.68) saturate(0.55) contrast(1.06)',
      },
    ],
    fabricSpecs: {
      gsm: '195 GSM Mid-Weight',
      composition: '100% Long-Line Belgian Flax Linen',
      weave: 'Enzyme-Softened Slub Plain Weave',
      care: 'Cold machine gentle cycle; line dry to retain grain',
    },
    studioBg: '#fbf6f4',
    sizes: ['S', 'M', 'L', 'XL'],
    defaultSize: 'M',
    fitCategory: 'tops',
    image: '/products/item-6.png',
    fallbackImage: createGarmentPlaceholderSvg('tunic', '#9C5443', '06 · LINEN'),
    materialWeight: '195 GSM Mineral-Dyed Flax',
    origin: 'Crafted in Jaipur, India',
    pairedWith: ['05', '03'],
  },
  {
    id: '07',
    name: 'Heavyweight Loopback Hoodie',
    collection: 'ESSENTIAL JERSEY COLLECTION',
    series: 'ESSENTIALS DROP',
    fitTag: 'OVERSIZED JERSEY FIT',
    description:
      '480gsm organic French terry jersey. Drawstring-free double hood with ribbed cuffs.',
    editorialNote:
      'Garment-dyed in mineral sage for muted tonal depth, with wide ribbed cuffs and a subtle stitched kangaroo pocket.',
    price: 7900,
    msrp: 9600,
    colorName: 'Sage Ash',
    colorHex: '#828C7E',
    colorways: [
      { name: 'Sage Ash', hex: '#828C7E', cssFilter: 'none' },
      {
        name: 'Faded Mineral',
        hex: '#6F7780',
        cssFilter: 'hue-rotate(85deg) saturate(0.75) brightness(0.95)',
      },
      {
        name: 'Stone Grey',
        hex: '#9A9A98',
        cssFilter: 'grayscale(0.92) brightness(1.02)',
      },
    ],
    fabricSpecs: {
      gsm: '480 GSM Heavy Loopback',
      composition: '100% Combed Organic Cotton Terry',
      weave: '3-End Dry-Hand Loopback Jersey',
      care: 'Cold wash with like tones; dry flat',
    },
    studioBg: '#f5f7f5',
    sizes: ['S', 'M', 'L', 'XL'],
    defaultSize: 'M',
    fitCategory: 'tops',
    image: '/products/item-7.png',
    fallbackImage: createGarmentPlaceholderSvg('hoodie', '#828C7E', '07 · JERSEY'),
    materialWeight: '480 GSM Organic Loopback',
    origin: 'Knit in Tiruppur, India',
    pairedWith: ['05', '02'],
  },
];

export const SIZE_GUIDE_DATA: Record<
  FitCategory,
  {
    subtitle: string;
    columns: string[];
    rows: string[][];
    fitNote: string;
  }
> = {
  tops: {
    subtitle: 'Relaxed studio block — take your regular size for intended drape.',
    columns: ['Size', 'Chest (in)', 'Shoulder (in)', 'Length (in)'],
    rows: [
      ['S', '42.5', '19.3', '27.3'],
      ['M', '44.5', '20.1', '28.1'],
      ['L', '46.5', '20.9', '28.9'],
      ['XL', '49.0', '21.7', '29.7'],
    ],
    fitNote: 'Garment measurements laid flat (chest doubled). Tolerance ±0.4 in due to handloom finishing.',
  },
  trousers: {
    subtitle: 'High-rise wide-leg block — sits comfortably at the natural waist.',
    columns: ['Size', 'Waist (in)', 'Hip (in)', 'Inseam (in)'],
    rows: [
      ['S', '30.5', '41.5', '31.0'],
      ['M', '32.5', '43.5', '31.5'],
      ['L', '34.5', '45.5', '32.0'],
      ['XL', '36.5', '47.5', '32.0'],
    ],
    fitNote: 'Includes a 2-inch interior hem allowance for bespoke length tailoring.',
  },
};
