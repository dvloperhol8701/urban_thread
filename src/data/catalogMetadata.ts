export type ColorKey =
  | 'charcoal'
  | 'beige'
  | 'grey'
  | 'white'
  | 'black'
  | 'olive'
  | 'light-blue'
  | 'navy';

export interface ColorMetadata {
  name: string;
  key: ColorKey;
  hex: string;
}

export type DepartmentKey =
  | 'men'
  | 'women'
  | 'shoes'
  | 'perfumes'
  | 'eyewear'
  | 'watches'
  | 'bags'
  | 'everyday-accessories';

export type GarmentType =
  | 'overcoat'
  | 'trench-coat'
  | 'crewneck-sweater'
  | 'blazer'
  | 'pleated-trousers'
  | 'oversized-tshirt'
  | 't-shirt'
  | 'oxford-shirt'
  | 'chelsea-boots'
  | 'penny-loafers'
  | 'eau-de-parfum'
  | 'extrait-de-parfum'
  | 'eau-de-toilette'
  | 'body-mist'
  | 'aviator-sunglasses'
  | 'sunglasses'
  | 'blue-light-glasses'
  | 'dress-watch'
  | 'minimalist-watch'
  | 'tote-bag'
  | 'handbag'
  | 'backpack'
  | 'sling-bag'
  | 'weekender-bag'
  | 'bifold-wallet'
  | 'zip-wallet'
  | 'belt'
  | 'cap'
  | 'keychain';

export type Gender = 'men' | 'women' | 'unisex';

export type Fit =
  | 'oversized'
  | 'relaxed'
  | 'boxy'
  | 'tailored'
  | 'wide-leg'
  | 'drop-shoulder';

export interface ProductMetadata {
  slug: string;
  sku: string;
  name: string;
  shortDesc: string;
  description: string;
  composition: string;
  price: number;
  category: 'men' | 'women' | 'shoes' | 'accessories';
  department: DepartmentKey;
  breadcrumbDeptLabel: string;
  breadcrumbDeptRoute: string;
  subCategory: string;
  subLabel: string;
  garmentType?: GarmentType;
  gender?: Gender;
  fit?: Fit;
  colorKey: ColorKey;
  colors: ColorMetadata[];
  sizes: string[];
  defaultSize: string;
  popularity: number;
  newest: number;
  searchKeywords: string;
  testingOnly?: boolean;
  featuredOnHome?: boolean;
  accessoryHighlight?: boolean;
}

export const CHARCOAL: ColorMetadata = { name: 'Charcoal Black', key: 'charcoal', hex: '#1A1C1B' };
export const BEIGE: ColorMetadata = { name: 'Warm Beige', key: 'beige', hex: '#D0C5B8' };
export const OATMEAL: ColorMetadata = { name: 'Oatmeal Beige', key: 'beige', hex: '#EDE1D3' };
export const SLATE: ColorMetadata = { name: 'Slate Grey', key: 'grey', hex: '#E3E2E0' };
export const WHITE: ColorMetadata = { name: 'White', key: 'white', hex: '#FFFFFF' };
export const TEE_CHARCOAL: ColorMetadata = { name: 'Charcoal', key: 'charcoal', hex: '#363739' };
export const OFF_WHITE: ColorMetadata = { name: 'Off-white', key: 'white', hex: '#F3F1EC' };
export const BLACK: ColorMetadata = { name: 'Black', key: 'black', hex: '#111111' };
export const STONE_BEIGE: ColorMetadata = { name: 'Stone Beige', key: 'beige', hex: '#C8BFB2' };
export const OLIVE: ColorMetadata = { name: 'Olive', key: 'olive', hex: '#55604A' };
export const HEATHER_GREY: ColorMetadata = { name: 'Heather Grey', key: 'grey', hex: '#A5A7A9' };
export const PURE_WHITE: ColorMetadata = { name: 'Pure White', key: 'white', hex: '#FFFFFF' };
export const LIGHT_BLUE: ColorMetadata = { name: 'Light Blue', key: 'light-blue', hex: '#BFD4E8' };
export const DEEP_NAVY: ColorMetadata = { name: 'Deep Navy Blue', key: 'navy', hex: '#1E3456' };

export const REGULAR_PRODUCT_METADATA: ProductMetadata[] = [
  {
    slug: 'double-breasted-wool-overcoat',
    sku: 'UT-AW26-014',
    name: 'Double-Breasted Wool Overcoat',
    shortDesc: 'Italian Virgin Wool · Charcoal',
    description:
      'Tailored from heavyweight double-faced Italian virgin wool for structured warmth without bulk. Features peak lapels, natural horn buttons, welt pockets, and a clean rear vent for fluid movement.',
    composition:
      '100% Virgin Wool (780gsm). Cupro-lined sleeves. Specialist dry clean only. Woven in Biella, Italy.',
    price: 34990,
    category: 'men',
    department: 'men',
    breadcrumbDeptLabel: 'Men',
    breadcrumbDeptRoute: '/men',
    subCategory: 'outerwear',
    subLabel: 'Outerwear',
    garmentType: 'overcoat',
    gender: 'men',
    fit: 'tailored',
    colorKey: 'charcoal',
    colors: [CHARCOAL, BEIGE, SLATE],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    defaultSize: 'L',
    popularity: 98,
    newest: 8,
    searchKeywords:
      'Double-Breasted Wool Overcoat Italian Virgin Wool Charcoal men outerwear charcoal black warm beige slate grey',
    featuredOnHome: true,
  },
  {
    slug: 'belted-gabardine-trench',
    sku: 'UT-AW26-019',
    name: 'Belted Gabardine Trench',
    shortDesc: 'Water-Repellent Cotton · Sand',
    description:
      'Cut in a generous architectural silhouette from densely woven organic cotton gabardine. Finished with tonal waist belt, storm flaps, and horn button cuffs.',
    composition:
      '100% Organic Cotton Gabardine. Water-repellent finish. Dry clean recommended. Tailored in Milan.',
    price: 31990,
    category: 'women',
    department: 'women',
    breadcrumbDeptLabel: 'Women',
    breadcrumbDeptRoute: '/women',
    subCategory: 'outerwear',
    subLabel: 'Outerwear',
    garmentType: 'trench-coat',
    gender: 'women',
    colorKey: 'beige',
    colors: [BEIGE, CHARCOAL],
    sizes: ['XS', 'S', 'M', 'L'],
    defaultSize: 'M',
    popularity: 95,
    newest: 7,
    searchKeywords:
      'Belted Gabardine Trench Coat Sand Beige women outerwear warm beige charcoal black',
    featuredOnHome: true,
  },
  {
    slug: 'relaxed-cashmere-crewneck',
    sku: 'UT-AW26-029',
    name: 'Relaxed Cashmere Crewneck',
    shortDesc: '100% Mongolian Cashmere · Oatmeal',
    description:
      'Knitted in a plush 7-gauge jersey stitch from pure Grade-A Mongolian cashmere. Designed with softly dropped shoulders and refined ribbed trims.',
    composition:
      '100% Grade-A Mongolian Cashmere. Hand wash cold with wool detergent and dry flat.',
    price: 19990,
    category: 'women',
    department: 'women',
    breadcrumbDeptLabel: 'Women',
    breadcrumbDeptRoute: '/women',
    subCategory: 'knitwear',
    subLabel: 'Knitwear',
    garmentType: 'crewneck-sweater',
    gender: 'women',
    fit: 'relaxed',
    colorKey: 'beige',
    colors: [OATMEAL, SLATE],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    defaultSize: 'M',
    popularity: 92,
    newest: 6,
    searchKeywords:
      'Relaxed Cashmere Crewneck Sweater Oatmeal women knitwear oatmeal beige slate grey',
    featuredOnHome: true,
  },
  {
    slug: 'architectural-leather-tote',
    sku: 'UT-AW26-041',
    name: 'Architectural Leather Tote',
    shortDesc: 'Full-Grain Calfskin · Charcoal',
    description:
      'A structured everyday carryall crafted from smooth full-grain Italian calfskin. Engineered with clean folded gussets, suede-lined interior, and reinforced flat handles.',
    composition:
      '100% Full-Grain Italian Calfskin. Cotton twill & suede lining. Wipe clean with soft dry cloth.',
    price: 24990,
    category: 'accessories',
    department: 'bags',
    breadcrumbDeptLabel: 'Bags & Backpacks',
    breadcrumbDeptRoute: '/bags',
    subCategory: 'travel',
    subLabel: 'Tote Bags',
    garmentType: 'tote-bag',
    colorKey: 'charcoal',
    colors: [CHARCOAL],
    sizes: ['One Size'],
    defaultSize: 'One Size',
    popularity: 90,
    newest: 3,
    searchKeywords: 'Architectural Leather Tote Bag Charcoal accessories bag charcoal black',
    featuredOnHome: true,
  },
  {
    slug: 'structured-wool-blazer',
    sku: 'UT-AW26-022',
    name: 'Structured Wool Blazer',
    shortDesc: 'Super 120s Wool · Slate Grey',
    description:
      'Single-breasted architectural blazer tailored from breathable Super 120s wool. Features softly roped shoulders, notched lapels, and genuine dark horn buttons.',
    composition:
      '100% Super 120s Merino Wool. Half-canvas chest construction. Specialist dry clean only.',
    price: 27490,
    category: 'men',
    department: 'men',
    breadcrumbDeptLabel: 'Men',
    breadcrumbDeptRoute: '/men',
    subCategory: 'outerwear',
    subLabel: 'Outerwear',
    garmentType: 'blazer',
    gender: 'men',
    fit: 'tailored',
    colorKey: 'grey',
    colors: [SLATE, CHARCOAL],
    sizes: ['S', 'M', 'L', 'XL'],
    defaultSize: 'L',
    popularity: 86,
    newest: 2,
    searchKeywords:
      'Structured Single-Breasted Wool Blazer Charcoal Slate Grey men outerwear charcoal black',
  },
  {
    slug: 'pleated-wide-leg-trousers',
    sku: 'UT-AW26-031',
    name: 'Pleated Wide-Leg Trousers',
    shortDesc: 'Twill Merino Wool · Charcoal',
    description:
      'Double-pleated tailored trousers crafted from fluid twill merino wool with an elongated wide-leg drape, side-adjuster waist tabs, and horn button closure.',
    composition:
      '100% Twill Merino Wool. Half-lined to the knee in Bemberg cupro. Dry clean only.',
    price: 17990,
    category: 'men',
    department: 'men',
    breadcrumbDeptLabel: 'Men',
    breadcrumbDeptRoute: '/men',
    subCategory: 'trousers',
    subLabel: 'Trousers',
    garmentType: 'pleated-trousers',
    gender: 'men',
    fit: 'wide-leg',
    colorKey: 'charcoal',
    colors: [CHARCOAL, SLATE],
    sizes: ['S', 'M', 'L', 'XL'],
    defaultSize: 'M',
    popularity: 84,
    newest: 5,
    searchKeywords: 'Pleated Wide-Leg Wool Trousers Charcoal men trousers charcoal black slate grey',
  },
  {
    slug: 'relaxed-linen-wool-blazer',
    sku: 'UT-AW26-026',
    name: 'Relaxed Linen-Wool Blazer',
    shortDesc: 'Belgian Linen Blend · Warm Beige',
    description:
      'An effortless tailored blazer woven from Belgian linen and crisp virgin wool. Designed with relaxed proportions, single-button closure, and patch pockets.',
    composition:
      '55% Belgian Linen, 45% Virgin Wool. Unlined body for breathable layering. Dry clean only.',
    price: 26490,
    category: 'women',
    department: 'women',
    breadcrumbDeptLabel: 'Women',
    breadcrumbDeptRoute: '/women',
    subCategory: 'outerwear',
    subLabel: 'Tailoring',
    garmentType: 'blazer',
    gender: 'women',
    fit: 'relaxed',
    colorKey: 'beige',
    colors: [BEIGE, OATMEAL],
    sizes: ['XS', 'S', 'M', 'L'],
    defaultSize: 'S',
    popularity: 91,
    newest: 1,
    searchKeywords:
      'Relaxed Linen-Wool Tailored Blazer Beige women tailoring outerwear warm beige oatmeal beige',
  },
  {
    slug: 'women-pleated-wide-leg-trousers',
    sku: 'UT-AW26-032',
    name: 'Pleated Wide-Leg Trousers',
    shortDesc: 'Twill Merino Wool · Charcoal',
    description:
      "Double-pleated tailored trousers crafted from fluid twill merino wool with an elongated wide-leg drape, side-adjuster waist tabs, and horn button closure. Tailored with a refined women's silhouette.",
    composition:
      '100% Twill Merino Wool. Half-lined to the knee in Bemberg cupro. Dry clean only.',
    price: 17990,
    category: 'women',
    department: 'women',
    breadcrumbDeptLabel: 'Women',
    breadcrumbDeptRoute: '/women',
    subCategory: 'trousers',
    subLabel: 'Trousers',
    garmentType: 'pleated-trousers',
    gender: 'women',
    fit: 'wide-leg',
    colorKey: 'charcoal',
    colors: [CHARCOAL, SLATE],
    sizes: ['XS', 'S', 'M', 'L'],
    defaultSize: 'M',
    popularity: 85,
    newest: 5,
    searchKeywords:
      'Pleated Wide-Leg Wool Trousers Charcoal women trousers tailoring charcoal black slate grey',
  },
  {
    slug: 'calfskin-chelsea-boots',
    sku: 'UT-AW26-052',
    name: 'Calfskin Chelsea Boots',
    shortDesc: 'Goodyear Welted · Charcoal',
    description:
      'Minimalist ankle boots built on a Goodyear-welted stacked leather sole in supple full-grain Italian calfskin with tonal elastic side gussets.',
    composition:
      'Upper: 100% Italian Calfskin. Lining: Vegetable-tanned leather. Sole: Stacked leather with rubber grip heel.',
    price: 28990,
    category: 'shoes',
    department: 'shoes',
    breadcrumbDeptLabel: 'Shoes',
    breadcrumbDeptRoute: '/shoes',
    subCategory: 'boots',
    subLabel: 'Boots',
    garmentType: 'chelsea-boots',
    colorKey: 'charcoal',
    colors: [CHARCOAL],
    sizes: ['S', 'M', 'L', 'XL'],
    defaultSize: 'L',
    popularity: 94,
    newest: 4,
    searchKeywords: 'Calfskin Chelsea Boots Black Leather shoes boots charcoal black',
  },
  {
    slug: 'suede-penny-loafers',
    sku: 'UT-AW26-058',
    name: 'Suede Penny Loafers',
    shortDesc: 'Unlined Sand Suede · Warm Beige',
    description:
      'Hand-stitched apron penny loafers fashioned from velvety water-resistant Italian suede on a slim Blake-stitched leather sole.',
    composition:
      'Upper: 100% Italian Calf Suede. Unlined for supple fit. Blake-stitched leather outsole.',
    price: 23490,
    category: 'shoes',
    department: 'shoes',
    breadcrumbDeptLabel: 'Shoes',
    breadcrumbDeptRoute: '/shoes',
    subCategory: 'loafers',
    subLabel: 'Loafers',
    garmentType: 'penny-loafers',
    colorKey: 'beige',
    colors: [BEIGE, CHARCOAL],
    sizes: ['S', 'M', 'L', 'XL'],
    defaultSize: 'M',
    popularity: 87,
    newest: 1,
    searchKeywords: 'Suede Penny Loafers Warm Beige shoes loafers charcoal black',
  },
  {
    slug: 'noir-vetiver-eau-de-parfum',
    sku: 'UT-FR-001',
    name: 'Noir Vetiver Eau de Parfum',
    shortDesc: 'Smoked cedar, Haitian vetiver, and black peppercorn (50ml / 100ml).',
    description:
      'Composed in small batches in Grasse, opening with dry black peppercorn and Calabrian bergamot over smoked Atlas cedar and earthy Haitian vetiver.',
    composition:
      '20% Fragrance Oil Concentration (Eau de Parfum). Smoked apothecary glass flacon (available in 50ml and 100ml).',
    price: 13500,
    category: 'accessories',
    department: 'perfumes',
    breadcrumbDeptLabel: 'Perfumes & Fragrances',
    breadcrumbDeptRoute: '/perfumes',
    subCategory: 'mens',
    subLabel: "Men's Perfumes",
    garmentType: 'eau-de-parfum',
    gender: 'men',
    colorKey: 'charcoal',
    colors: [CHARCOAL],
    sizes: ['50ml', '100ml'],
    defaultSize: '100ml',
    popularity: 96,
    newest: 4,
    searchKeywords:
      'Noir Vetiver Eau de Parfum Men Cedar Pepper perfume fragrance charcoal black',
    accessoryHighlight: true,
  },
  {
    slug: 'iris-white-suede-extrait',
    sku: 'UT-FR-002',
    name: 'Iris & White Suede Extrait',
    shortDesc: 'Florentine orris butter, ambrette seed, and soft suede (50ml / 100ml).',
    description:
      'A luminous skin scent built around aged Florentine iris pallida, powdery white suede, and warm musky ambrette seed.',
    composition:
      '28% Extrait de Parfum Concentration. Refillable glass flacon with matte aluminum cap (available in 50ml and 100ml).',
    price: 14500,
    category: 'accessories',
    department: 'perfumes',
    breadcrumbDeptLabel: 'Perfumes & Fragrances',
    breadcrumbDeptRoute: '/perfumes',
    subCategory: 'womens',
    subLabel: "Women's Perfumes",
    garmentType: 'extrait-de-parfum',
    gender: 'women',
    colorKey: 'beige',
    colors: [OATMEAL],
    sizes: ['50ml', '100ml'],
    defaultSize: '100ml',
    popularity: 94,
    newest: 3,
    searchKeywords: 'Iris White Suede Extrait Women Perfume fragrance oatmeal beige',
  },
  {
    slug: 'figue-mineral-eau-de-toilette',
    sku: 'UT-FR-003',
    name: 'Figue Mineral Eau de Toilette',
    shortDesc: 'Crushed fig leaf, sea salt, and dry white sandalwood (50ml / 100ml).',
    description:
      'Crisp green fig leaf balanced by coastal mineral accord and dry white sandalwood for an airy, genderless daily signature.',
    composition:
      '12% Eau de Toilette Concentration. Vegan botanical alcohol base (available in 50ml and 100ml).',
    price: 12500,
    category: 'accessories',
    department: 'perfumes',
    breadcrumbDeptLabel: 'Perfumes & Fragrances',
    breadcrumbDeptRoute: '/perfumes',
    subCategory: 'unisex',
    subLabel: 'Unisex',
    garmentType: 'eau-de-toilette',
    gender: 'unisex',
    colorKey: 'white',
    colors: [WHITE],
    sizes: ['50ml', '100ml'],
    defaultSize: '100ml',
    popularity: 91,
    newest: 2,
    searchKeywords: 'Figue Mineral Eau de Toilette Unisex Fragrance perfume white',
  },
  {
    slug: 'hinoki-bergamot-body-mist',
    sku: 'UT-FR-004',
    name: 'Hinoki & Bergamot Body Mist',
    shortDesc: 'Alcohol-free botanical mist with Japanese cypress and citrus (150ml).',
    description:
      'A refreshing fine-mist spray blending serene Japanese hinoki wood hydrosol with pressed Calabrian bergamot peel for body and linens.',
    composition:
      'Alcohol-free hydrosol formula enriched with glycerin. 150ml frosted glass atomizer.',
    price: 5490,
    category: 'accessories',
    department: 'perfumes',
    breadcrumbDeptLabel: 'Perfumes & Fragrances',
    breadcrumbDeptRoute: '/perfumes',
    subCategory: 'mist',
    subLabel: 'Body Mists',
    garmentType: 'body-mist',
    colorKey: 'beige',
    colors: [OATMEAL],
    sizes: ['150ml'],
    defaultSize: '150ml',
    popularity: 86,
    newest: 1,
    searchKeywords: 'Hinoki Bergamot Body Mist perfume fragrance oatmeal beige',
  },
  {
    slug: 'gunmetal-titanium-aviator',
    sku: 'UT-EW-011',
    name: 'Gunmetal Titanium Aviator',
    shortDesc: 'Japanese titanium frame with polarized charcoal lenses.',
    description:
      'Featherweight double-bridge aviator sunglasses sculpted from pure Japanese beta-titanium with custom nose pads and anti-glare polarized charcoal lenses.',
    composition:
      'Frame: 100% Japanese Beta-Titanium. Lenses: Polarized CR-39 UV400. Includes calfskin case.',
    price: 15990,
    category: 'accessories',
    department: 'eyewear',
    breadcrumbDeptLabel: 'Eyewear',
    breadcrumbDeptRoute: '/eyewear',
    subCategory: 'aviator',
    subLabel: "Men's Aviator",
    garmentType: 'aviator-sunglasses',
    gender: 'men',
    colorKey: 'charcoal',
    colors: [CHARCOAL, SLATE],
    sizes: ['55mm', '58mm'],
    defaultSize: '58mm',
    popularity: 95,
    newest: 4,
    searchKeywords:
      'Gunmetal Titanium Aviator Sunglasses Men eyewear charcoal black slate grey',
    accessoryHighlight: true,
  },
  {
    slug: 'sculpted-acetate-sunglasses',
    sku: 'UT-EW-012',
    name: 'Sculpted Acetate Sunglasses',
    shortDesc: 'Warm tortoise Italian acetate with CR-39 UV400 lenses.',
    description:
      'Softly beveled sculptural frames hand-polished from plant-based Mazzucchelli cellulose acetate with five-barrel German hinges.',
    composition:
      'Frame: 8mm Mazzucchelli Italian Acetate. Lenses: CR-39 UV400 amber tint. Hard travel case included.',
    price: 14990,
    category: 'accessories',
    department: 'eyewear',
    breadcrumbDeptLabel: 'Eyewear',
    breadcrumbDeptRoute: '/eyewear',
    subCategory: 'womens',
    subLabel: "Women's",
    garmentType: 'sunglasses',
    gender: 'women',
    colorKey: 'beige',
    colors: [BEIGE, CHARCOAL],
    sizes: ['52mm'],
    defaultSize: '52mm',
    popularity: 93,
    newest: 3,
    searchKeywords:
      'Sculpted Acetate Cat-Eye Sunglasses Women eyewear warm beige charcoal black',
  },
  {
    slug: 'architectural-square-frame',
    sku: 'UT-EW-013',
    name: 'Architectural Square Frame',
    shortDesc: 'Unisex matte charcoal acetate with five-barrel hinges.',
    description:
      'Clean geometric square sunglasses featuring recessed wire cores, saddle bridge comfort, and lightly tinted gradient grey lenses.',
    composition:
      'Frame: Matte Mazzucchelli Acetate. Lenses: Optical-grade CR-39 UV400. Microfiber cloth included.',
    price: 13990,
    category: 'accessories',
    department: 'eyewear',
    breadcrumbDeptLabel: 'Eyewear',
    breadcrumbDeptRoute: '/eyewear',
    subCategory: 'unisex',
    subLabel: 'Unisex',
    garmentType: 'sunglasses',
    gender: 'unisex',
    colorKey: 'charcoal',
    colors: [CHARCOAL],
    sizes: ['50mm', '53mm'],
    defaultSize: '53mm',
    popularity: 90,
    newest: 2,
    searchKeywords: 'Architectural Square Sunglasses Unisex eyewear charcoal black',
  },
  {
    slug: 'mercer-blue-light-glasses',
    sku: 'UT-EW-014',
    name: 'Mercer Blue-Light Glasses',
    shortDesc: 'Anti-reflective blue-light filtering lenses in slim titanium.',
    description:
      'Engineered for extended studio hours with ultra-light titanium temples and crisp clear lenses filtering harsh high-energy blue light.',
    composition:
      'Frame: Brushed Titanium Alloy. Lenses: Anti-reflective blue-light optical glass (non-prescription).',
    price: 12990,
    category: 'accessories',
    department: 'eyewear',
    breadcrumbDeptLabel: 'Eyewear',
    breadcrumbDeptRoute: '/eyewear',
    subCategory: 'bluelight',
    subLabel: 'Blue-Light',
    garmentType: 'blue-light-glasses',
    colorKey: 'grey',
    colors: [SLATE, CHARCOAL],
    sizes: ['49mm'],
    defaultSize: '49mm',
    popularity: 89,
    newest: 1,
    searchKeywords: 'Mercer Optical Blue-Light Glasses eyewear slate grey charcoal black',
  },
  {
    slug: 'atelier-40mm-dress-watch',
    sku: 'UT-WT-001',
    name: 'Atelier 40mm Dress Watch',
    shortDesc: 'Brushed 316L steel case, matte black dial, sapphire crystal.',
    description:
      'Powered by a precision Swiss quartz caliber encased in brushed 316L stainless steel, paired with a flat sapphire crystal and quick-release Italian calfskin strap.',
    composition:
      'Case: 316L Stainless Steel (40mm). Crystal: Anti-reflective Sapphire. Water resistance: 5 ATM.',
    price: 39990,
    category: 'accessories',
    department: 'watches',
    breadcrumbDeptLabel: 'Watches',
    breadcrumbDeptRoute: '/watches',
    subCategory: 'mens',
    subLabel: "Men's Watches",
    garmentType: 'dress-watch',
    gender: 'men',
    colorKey: 'charcoal',
    colors: [CHARCOAL, SLATE],
    sizes: ['40mm'],
    defaultSize: '40mm',
    popularity: 96,
    newest: 3,
    searchKeywords:
      'Atelier 40mm Dress Watch Men Steel Black Chrono Minimalist charcoal black slate grey',
    accessoryHighlight: true,
  },
  {
    slug: 'lumiere-32mm-petite-watch',
    sku: 'UT-WT-002',
    name: 'Lumiere 32mm Petite Watch',
    shortDesc: 'Champagne sunray dial with warm beige Italian calfskin strap.',
    description:
      'An understated 32mm dress watch featuring a brushed champagne gold bezel, minimalist baton indices, and supple vegetable-tanned warm beige leather strap.',
    composition:
      'Case: Gold-PVD 316L Steel (32mm). Crystal: Sapphire. Movement: Swiss Ronda Quartz.',
    price: 34990,
    category: 'accessories',
    department: 'watches',
    breadcrumbDeptLabel: 'Watches',
    breadcrumbDeptRoute: '/watches',
    subCategory: 'womens',
    subLabel: "Women's Watches",
    garmentType: 'dress-watch',
    gender: 'women',
    colorKey: 'beige',
    colors: [BEIGE],
    sizes: ['32mm'],
    defaultSize: '32mm',
    popularity: 93,
    newest: 2,
    searchKeywords: 'Lumiere 32mm Petite Watch Women Gold Beige watches warm beige',
  },
  {
    slug: 'bauhaus-36mm-minimalist',
    sku: 'UT-WT-003',
    name: 'Bauhaus 36mm Minimalist',
    shortDesc: 'Ultra-thin 6.5mm profile with index-free architectural dial.',
    description:
      'Distilled to pure geometric proportion with an ultra-slim 6.5mm case profile, domed sapphire lens, and matte calfskin band.',
    composition:
      'Case: 316L Steel (36mm × 6.5mm). Movement: Swiss Quartz. Strap: 18mm Italian Calfskin.',
    price: 31990,
    category: 'accessories',
    department: 'watches',
    breadcrumbDeptLabel: 'Watches',
    breadcrumbDeptRoute: '/watches',
    subCategory: 'minimalist',
    subLabel: 'Minimalist',
    garmentType: 'minimalist-watch',
    colorKey: 'grey',
    colors: [SLATE, CHARCOAL],
    sizes: ['36mm'],
    defaultSize: '36mm',
    popularity: 90,
    newest: 1,
    searchKeywords: 'Bauhaus 36mm Minimalist Watch Unisex watches slate grey charcoal black',
  },
  {
    slug: 'structured-calfskin-handbag',
    sku: 'UT-BG-001',
    name: 'Structured Calfskin Handbag',
    shortDesc: 'Architectural top-handle bag in full-grain Italian calfskin.',
    description:
      'Crafted with crisp architectural gussets, concealed magnetic bridge closure, protective brass base studs, and a detachable shoulder strap.',
    composition:
      'Exterior: 100% Full-Grain Italian Calfskin. Lining: Bonded micro-suede. Handcrafted in Florence.',
    price: 27990,
    category: 'women',
    department: 'bags',
    breadcrumbDeptLabel: 'Bags & Backpacks',
    breadcrumbDeptRoute: '/bags',
    subCategory: 'handbag',
    subLabel: "Women's Handbags",
    garmentType: 'handbag',
    gender: 'women',
    colorKey: 'beige',
    colors: [BEIGE, CHARCOAL],
    sizes: ['One Size'],
    defaultSize: 'One Size',
    popularity: 95,
    newest: 4,
    searchKeywords: 'Structured Calfskin Handbag Women Warm Beige bags charcoal black',
  },
  {
    slug: 'mercer-commuter-backpack',
    sku: 'UT-BG-002',
    name: 'Mercer Commuter Backpack',
    shortDesc: 'Pebbled matte leather with padded 16-inch laptop sleeve.',
    description:
      'A streamlined urban backpack marrying weather-resistant ballistic nylon and matte pebbled calfskin with brushed gunmetal hardware and luggage pass-through.',
    composition:
      'Shell: Pebbled Calfskin & 1680D Ballistic Nylon. Capacity: 22L. Fits laptops up to 16 inches.',
    price: 25990,
    category: 'men',
    department: 'bags',
    breadcrumbDeptLabel: 'Bags & Backpacks',
    breadcrumbDeptRoute: '/bags',
    subCategory: 'backpack',
    subLabel: "Men's Backpacks",
    garmentType: 'backpack',
    gender: 'men',
    colorKey: 'charcoal',
    colors: [CHARCOAL],
    sizes: ['One Size'],
    defaultSize: 'One Size',
    popularity: 93,
    newest: 3,
    searchKeywords: 'Mercer Leather Commuter Backpack Men bags architectural charcoal black',
  },
  {
    slug: 'crossbody-sling-bag',
    sku: 'UT-BG-003',
    name: 'Crossbody Sling Bag',
    shortDesc: 'Water-resistant ballistic nylon and calfskin trim.',
    description:
      'Compact hands-free crossbody organizer with dual matte zippers, internal card pockets, and adjustable wide webbing strap.',
    composition:
      'Body: Water-resistant Nylon. Trim: Full-Grain Calfskin. Hardware: Anodized steel.',
    price: 14990,
    category: 'accessories',
    department: 'bags',
    breadcrumbDeptLabel: 'Bags & Backpacks',
    breadcrumbDeptRoute: '/bags',
    subCategory: 'sling',
    subLabel: 'Sling Bags',
    garmentType: 'sling-bag',
    colorKey: 'charcoal',
    colors: [CHARCOAL],
    sizes: ['One Size'],
    defaultSize: 'One Size',
    popularity: 89,
    newest: 2,
    searchKeywords: 'Crossbody Technical Sling Bag Charcoal bags charcoal black',
  },
  {
    slug: 'atelier-weekender-bag',
    sku: 'UT-BG-004',
    name: 'Atelier Weekender Bag',
    shortDesc: 'Cabin-sized carryall in full-grain saddle-stitched leather.',
    description:
      'Sized for overhead cabin storage with generous zip opening, interior shoe compartment, and hand-painted edges on vegetable-tanned leather.',
    composition:
      '100% Vegetable-Tanned Full-Grain Leather. Cotton canvas lining. Capacity: 38L.',
    price: 37990,
    category: 'accessories',
    department: 'bags',
    breadcrumbDeptLabel: 'Bags & Backpacks',
    breadcrumbDeptRoute: '/bags',
    subCategory: 'travel',
    subLabel: 'Travel Bags',
    garmentType: 'weekender-bag',
    colorKey: 'charcoal',
    colors: [CHARCOAL, BEIGE],
    sizes: ['One Size'],
    defaultSize: 'One Size',
    popularity: 91,
    newest: 1,
    searchKeywords: 'Atelier Weekender Travel Bag Tote bags charcoal black warm beige',
  },
  {
    slug: 'full-grain-calfskin-bifold',
    sku: 'UT-EA-001',
    name: 'Full-Grain Calfskin Bifold',
    shortDesc: 'Vegetable-tanned black calfskin with six card slots.',
    description:
      'Slim architectural bifold wallet featuring RFID-shielded lining, six angled card slots, full-length note compartment, and tonal stitching.',
    composition:
      '100% Vegetable-Tanned Italian Calfskin. Hand-creased folded edges. Dimensions: 10.8 × 8.5 cm.',
    price: 11990,
    category: 'accessories',
    department: 'everyday-accessories',
    breadcrumbDeptLabel: 'Everyday Accessories',
    breadcrumbDeptRoute: '/everyday-accessories',
    subCategory: 'mens-wallet',
    subLabel: "Men's Wallets",
    garmentType: 'bifold-wallet',
    gender: 'men',
    colorKey: 'charcoal',
    colors: [CHARCOAL],
    sizes: ['One Size'],
    defaultSize: 'One Size',
    popularity: 94,
    newest: 5,
    searchKeywords: 'Full-Grain Calfskin Bifold Wallet Men everyday accessories charcoal black',
    accessoryHighlight: true,
  },
  {
    slug: 'envelope-zip-wallet',
    sku: 'UT-EA-002',
    name: 'Envelope Zip Wallet',
    shortDesc: 'Slim continental wallet in smooth pebble calfskin.',
    description:
      'Refined envelope silhouette housing twelve card slots, a central zip coin divider, and concealed gusseted bill sleeves.',
    composition:
      '100% Pebble Calfskin Leather. Brushed nickel YKK Excella zipper.',
    price: 13500,
    category: 'accessories',
    department: 'everyday-accessories',
    breadcrumbDeptLabel: 'Everyday Accessories',
    breadcrumbDeptRoute: '/everyday-accessories',
    subCategory: 'womens-wallet',
    subLabel: "Women's Wallets",
    garmentType: 'zip-wallet',
    gender: 'women',
    colorKey: 'beige',
    colors: [BEIGE, CHARCOAL],
    sizes: ['One Size'],
    defaultSize: 'One Size',
    popularity: 91,
    newest: 4,
    searchKeywords:
      'Envelope Zip Continental Wallet Women Beige everyday accessories warm beige charcoal black',
  },
  {
    slug: 'brushed-buckle-dress-belt',
    sku: 'UT-EA-003',
    name: 'Brushed Buckle Dress Belt',
    shortDesc: '30mm bridle leather strap with satin-finish solid brass buckle.',
    description:
      'Cut from full-grain English bridle leather with a reversible charcoal-to-warm-beige design and low-profile satin brass buckle.',
    composition:
      'Strap: 100% Bridle Leather (30mm width). Hardware: Solid brushed brass.',
    price: 10990,
    category: 'accessories',
    department: 'everyday-accessories',
    breadcrumbDeptLabel: 'Everyday Accessories',
    breadcrumbDeptRoute: '/everyday-accessories',
    subCategory: 'belt',
    subLabel: 'Belts',
    garmentType: 'belt',
    colorKey: 'charcoal',
    colors: [CHARCOAL, BEIGE],
    sizes: ['S', 'M', 'L', 'XL'],
    defaultSize: 'M',
    popularity: 90,
    newest: 3,
    searchKeywords:
      'Brushed Buckle Dress Belt Leather everyday accessories charcoal black warm beige',
  },
  {
    slug: 'melton-wool-six-panel-cap',
    sku: 'UT-EA-004',
    name: 'Melton Wool Six-Panel Cap',
    shortDesc: 'Unstructured brushed wool crown with tonal leather back strap.',
    description:
      'Six-panel silhouette cut from tightly felted melton wool with breathable cotton sweatband and adjustable matte calfskin strap.',
    composition:
      'Crown: 100% Melton Virgin Wool. Strap: Full-grain leather with steel slider.',
    price: 5990,
    category: 'accessories',
    department: 'everyday-accessories',
    breadcrumbDeptLabel: 'Everyday Accessories',
    breadcrumbDeptRoute: '/everyday-accessories',
    subCategory: 'cap',
    subLabel: 'Caps',
    garmentType: 'cap',
    colorKey: 'charcoal',
    colors: [CHARCOAL, SLATE],
    sizes: ['One Size'],
    defaultSize: 'One Size',
    popularity: 88,
    newest: 2,
    searchKeywords:
      'Melton Wool Six-Panel Cap Charcoal everyday accessories charcoal black slate grey',
  },
  {
    slug: 'leather-loop-keychain',
    sku: 'UT-EA-005',
    name: 'Leather Loop Keychain',
    shortDesc: 'Hand-stitched saddle leather loop with brushed steel clasp.',
    description:
      'Minimalist belt-loop key fob stitched in waxed linen thread from thick saddle leather and finished with a spring-loaded brushed steel D-ring.',
    composition:
      '100% Vegetable-Tanned Saddle Leather. Brushed 316L stainless steel hardware.',
    price: 4490,
    category: 'accessories',
    department: 'everyday-accessories',
    breadcrumbDeptLabel: 'Everyday Accessories',
    breadcrumbDeptRoute: '/everyday-accessories',
    subCategory: 'keychain',
    subLabel: 'Keychains',
    garmentType: 'keychain',
    colorKey: 'charcoal',
    colors: [CHARCOAL, BEIGE],
    sizes: ['One Size'],
    defaultSize: 'One Size',
    popularity: 84,
    newest: 1,
    searchKeywords:
      'Leather Loop Keychain brushed steel 316L stainless steel key fob everyday accessories charcoal black warm beige',
  },
  {
    slug: 'essential-heavyweight-tee-charcoal',
    sku: 'UT-MC-001',
    name: 'Essential Heavyweight Tee',
    shortDesc: 'Heavyweight Cotton · Charcoal',
    description:
      'An oversized everyday T-shirt in deep charcoal featuring dropped shoulders, a structured crew neckline, and wide relaxed sleeves. Designed for a clean, easy drape that layers smoothly or stands on its own.',
    composition:
      'Heavyweight-look cotton-style jersey knit. Verified fabric composition and care instructions will be updated upon supplier confirmation.',
    price: 1990,
    category: 'men',
    department: 'men',
    breadcrumbDeptLabel: 'Men',
    breadcrumbDeptRoute: '/men',
    subCategory: 'clothing',
    subLabel: 'Clothing',
    garmentType: 'oversized-tshirt',
    gender: 'men',
    fit: 'oversized',
    colorKey: 'charcoal',
    colors: [TEE_CHARCOAL, BLACK, OFF_WHITE],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    defaultSize: 'M',
    popularity: 93,
    newest: 14,
    searchKeywords:
      "Essential Heavyweight Tee oversized t-shirt relaxed t-shirt charcoal men's clothing men black off-white",
  },
  {
    slug: 'everyday-relaxed-tee-offwhite',
    sku: 'UT-MC-002',
    name: 'Everyday Relaxed Tee',
    shortDesc: 'Smooth Cotton · Off-white',
    description:
      'A soft off-white T-shirt cut in a relaxed silhouette with natural drape, slightly extended sleeves, and a clean crew neckline. Crafted for understated daily wear and effortless pairing.',
    composition:
      'Smooth cotton-style jersey knit. Verified fabric composition and care instructions will be updated upon supplier confirmation.',
    price: 1790,
    category: 'men',
    department: 'men',
    breadcrumbDeptLabel: 'Men',
    breadcrumbDeptRoute: '/men',
    subCategory: 'clothing',
    subLabel: 'Clothing',
    garmentType: 't-shirt',
    gender: 'men',
    fit: 'relaxed',
    colorKey: 'white',
    colors: [OFF_WHITE, OLIVE, TEE_CHARCOAL],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    defaultSize: 'M',
    popularity: 91,
    newest: 13,
    searchKeywords:
      "Everyday Relaxed Tee relaxed t-shirt off-white white men's clothing men olive charcoal",
  },
  {
    slug: 'urban-core-oversized-tee-black',
    sku: 'UT-MC-003',
    name: 'Urban Core Oversized Tee',
    shortDesc: 'Boxy Oversized Fit · Black',
    description:
      'A deep matte black T-shirt shaped in a boxy oversized profile with broad dropped shoulders, minimal seaming, and a structured crew collar. Balances clean geometry with relaxed comfort.',
    composition:
      'Structured cotton-style jersey knit. Verified fabric composition and care instructions will be updated upon supplier confirmation.',
    price: 1990,
    category: 'men',
    department: 'men',
    breadcrumbDeptLabel: 'Men',
    breadcrumbDeptRoute: '/men',
    subCategory: 'clothing',
    subLabel: 'Clothing',
    garmentType: 'oversized-tshirt',
    gender: 'men',
    fit: 'boxy',
    colorKey: 'black',
    colors: [BLACK, OFF_WHITE, OLIVE],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    defaultSize: 'M',
    popularity: 94,
    newest: 12,
    searchKeywords:
      "Urban Core Oversized Tee boxy oversized t-shirt relaxed t-shirt black men's clothing men off-white olive",
  },
  {
    slug: 'textured-cotton-tee-stone-beige',
    sku: 'UT-MC-004',
    name: 'Textured Cotton Tee',
    shortDesc: 'Textured Cotton · Stone Beige',
    description:
      'A muted stone-beige oversized T-shirt showcasing a subtle tactile surface texture, dropped shoulders, and a clean ribbed crew neckline. Brings quiet visual depth to a relaxed everyday cut.',
    composition:
      'Textured cotton-style knit. Verified fabric composition and care instructions will be updated upon supplier confirmation.',
    price: 2190,
    category: 'men',
    department: 'men',
    breadcrumbDeptLabel: 'Men',
    breadcrumbDeptRoute: '/men',
    subCategory: 'clothing',
    subLabel: 'Clothing',
    garmentType: 'oversized-tshirt',
    gender: 'men',
    fit: 'oversized',
    colorKey: 'beige',
    colors: [STONE_BEIGE, TEE_CHARCOAL, OFF_WHITE],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    defaultSize: 'M',
    popularity: 89,
    newest: 11,
    searchKeywords:
      "Textured Cotton Tee oversized t-shirt relaxed t-shirt stone beige beige men's clothing men charcoal off-white",
  },
  {
    slug: 'minimalist-boxy-tee-olive',
    sku: 'UT-MC-005',
    name: 'Minimalist Boxy Tee',
    shortDesc: 'Relaxed Boxy Fit · Olive',
    description:
      'A muted olive-green boxy T-shirt featuring relaxed proportions, clean tonal stitching, dropped shoulders, and an understated crew neckline. Pairs easily across neutral tailored and casual wardrobes.',
    composition:
      'Matte cotton-style jersey knit. Verified fabric composition and care instructions will be updated upon supplier confirmation.',
    price: 1890,
    category: 'men',
    department: 'men',
    breadcrumbDeptLabel: 'Men',
    breadcrumbDeptRoute: '/men',
    subCategory: 'clothing',
    subLabel: 'Clothing',
    garmentType: 't-shirt',
    gender: 'men',
    fit: 'boxy',
    colorKey: 'olive',
    colors: [OLIVE, BLACK, OFF_WHITE],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    defaultSize: 'M',
    popularity: 88,
    newest: 10,
    searchKeywords:
      "Minimalist Boxy Tee boxy t-shirt relaxed t-shirt olive green men's clothing men black off-white",
  },
  {
    slug: 'premium-drop-shoulder-tee-heather-grey',
    sku: 'UT-MC-006',
    name: 'Premium Drop-Shoulder Tee',
    shortDesc: 'Heavyweight Cotton · Heather Grey',
    description:
      'A heather-grey oversized T-shirt distinguished by subtle tonal knit variation, pronounced dropped shoulder seams, wide sleeves, and a relaxed structured drape. Finished with a clean ribbed crew neckline.',
    composition:
      'Heavyweight-look heather jersey knit. Verified fabric composition and care instructions will be updated upon supplier confirmation.',
    price: 2290,
    category: 'men',
    department: 'men',
    breadcrumbDeptLabel: 'Men',
    breadcrumbDeptRoute: '/men',
    subCategory: 'clothing',
    subLabel: 'Clothing',
    garmentType: 'oversized-tshirt',
    gender: 'men',
    fit: 'drop-shoulder',
    colorKey: 'grey',
    colors: [HEATHER_GREY, BLACK, OFF_WHITE],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    defaultSize: 'M',
    popularity: 90,
    newest: 9,
    searchKeywords:
      "Premium Drop-Shoulder Tee oversized t-shirt relaxed t-shirt heather grey grey men's clothing men black off-white",
  },
  {
    slug: 'mens-premium-relaxed-fit-oxford-casual-shirt',
    sku: 'UT-MC-007',
    name: "Men's Premium Relaxed-Fit Oxford Casual Shirt",
    shortDesc: 'A refined relaxed-fit Oxford shirt designed for effortless everyday dressing.',
    description:
      'A contemporary wardrobe essential crafted for versatile everyday styling. Featuring a structured button-down collar, clean button placket, full-length cuffed sleeves and a relaxed silhouette, this Oxford shirt pairs timeless detailing with modern comfort.',
    composition: 'Oxford cotton fabric.',
    price: 2490,
    category: 'men',
    department: 'men',
    breadcrumbDeptLabel: 'Men',
    breadcrumbDeptRoute: '/men',
    subCategory: 'clothing',
    subLabel: 'Clothing',
    garmentType: 'oxford-shirt',
    gender: 'men',
    fit: 'relaxed',
    colorKey: 'white',
    colors: [PURE_WHITE, LIGHT_BLUE, DEEP_NAVY],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    defaultSize: 'M',
    popularity: 92,
    newest: 15,
    searchKeywords:
      "Men's Premium Relaxed-Fit Oxford Casual Shirt oxford shirt casual shirt relaxed-fit shirt button-down shirt pure white white light blue blue deep navy blue navy men's clothing men light-blue",
  },
];

export function getRegularProductMetadata(): ProductMetadata[] {
  return REGULAR_PRODUCT_METADATA.filter((product) => !product.testingOnly);
}
