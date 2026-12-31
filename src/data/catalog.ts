
import {
  ColorKey,
  ColorMetadata,
  DepartmentKey,
  Fit,
  GarmentType,
  Gender,
  getRegularProductMetadata,
  ProductMetadata,
  WHITE,
} from './catalogMetadata';
import perfumeMenImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_accessories_hub/image_1.png';
import watchMenImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_accessories_hub/image_2.png';
import bagHandbagImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_accessories_hub/image_3.png';
import walletBeltImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_accessories_hub/image_4.png';
import eyewearAviatorImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_accessories_hub/image_5.png';
import backpackImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_bags_backpacks/image_2.png';
import toteBagImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_bags_backpacks/image_3.png';
import capKeychainImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_everyday_accessories/image_2.png';
import eyewearAcetateImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_eyewear/image_2.png';
import eyewearSquareImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_eyewear/architectural-square-frame.png';
import heroCampaignImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_homepage/image_1.png';
import catMenImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_homepage/image_2.png';
import catWomenImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_homepage/image_3.png';
import catShoesImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_homepage/image_4.png';
import catAccessoriesImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_homepage/cat-accessories.png';
import woolOvercoatImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_homepage/image_5.png';
import beigeTrenchImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_homepage/image_6.png';
import cashmereKnitImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_homepage/image_7.png';
import promoAtelierImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_homepage/image_9.png';
import pleatedTrousersImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_men_s_collection/pleated-wide-leg-trousers-male.png';
import pleatedTrousersWomenImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_men_s_collection/image_3.png';
import whiteTshirtImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_men_s_collection/image_4.png';
import perfumeWomenImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_perfumes_fragrances/image_2.png';
import perfumeUnisexImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_perfumes_fragrances/image_3.png';
import overcoatDetailImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_product_details/image_2.png';
import chelseaBootsImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_product_details/image_5.png';
import watchWomenImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_watches/lumiere-32mm-petite-watch.png';
import eyewearBlueImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_eyewear/mercer-blue-light-glasses.png';
import teeHeavyweightCharcoalImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_men_s_collection/tee_heavyweight_charcoal_1798466230842.jpg';
import teeRelaxedOffwhiteImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_men_s_collection/tee_relaxed_offwhite_1798466234335.jpg';
import teeBoxyBlackImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_men_s_collection/tee_boxy_black_1798466232212.jpg';
import teeTexturedStoneImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_men_s_collection/tee_textured_stone_1798466232620.jpg';
import teeBoxyOliveImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_men_s_collection/tee_boxy_olive_1798466233794.jpg';
import teeDropShoulderHeatherImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_men_s_collection/tee_dropshoulder_heather_1798466234750.jpg';
import teeHeavyweightBlackImg from '../assets/images/tee_heavyweight_black_1798468540315.jpg';
import teeHeavyweightOffwhiteImg from '../assets/images/tee_heavyweight_offwhite_1798468540238.jpg';
import teeRelaxedOliveImg from '../assets/images/tee_relaxed_olive_1798468540364.jpg';
import teeRelaxedCharcoalImg from '../assets/images/tee_relaxed_charcoal_1798468542816.jpg';
import teeCoreOffwhiteImg from '../assets/images/tee_core_offwhite_1798468543532.jpg';
import teeCoreOliveImg from '../assets/images/tee_core_olive_1798468543450.jpg';
import teeTexturedCharcoalImg from '../assets/images/tee_textured_charcoal_1798468846225.jpg';
import teeTexturedOffwhiteImg from '../assets/images/tee_textured_offwhite_1798468848344.jpg';
import teeMinimalBlackImg from '../assets/images/tee_minimal_black_1798468850934.jpg';
import teeMinimalOffwhiteImg from '../assets/images/tee_minimal_offwhite_1798468852818.jpg';
import teeDropShoulderBlackImg from '../assets/images/tee_dropshoulder_black_1798468852575.jpg';
import teeDropShoulderOffwhiteImg from '../assets/images/tee_dropshoulder_offwhite_1798468854218.jpg';
import shirtOxfordWhiteImg from '../assets/images/shirt_oxford_white_1798525635252.jpg';
import shirtOxfordLightBlueImg from '../assets/images/shirt_oxford_lightblue_1798526368775.jpg';
import shirtOxfordNavyImg from '../assets/images/shirt_oxford_navy_1798526490845.jpg';
import figueMineralImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_perfumes_fragrances/figue_mineral_edt_1798536871883.jpg';
import hinokiBergamotMistImg from '../assets/images/URBAN_THREAD_recovered_images/urban_thread_perfumes_fragrances/hinoki_bergamot_mist_1798536924786.jpg';

export const STITCH_IMAGES = {
  perfumeMen: perfumeMenImg,
  eyewearAviator: eyewearAviatorImg,
  watchMen: watchMenImg,
  bagHandbag: bagHandbagImg,
  walletBelt: walletBeltImg,
  backpack: backpackImg,
  toteBag: toteBagImg,
  catAccessories: catAccessoriesImg,
  capKeychain: capKeychainImg,
  eyewearAcetate: eyewearAcetateImg,
  eyewearSquare: eyewearSquareImg,
  eyewearBlueLight: eyewearBlueImg,
  heroCampaign: heroCampaignImg,
  catMen: catMenImg,
  catWomen: catWomenImg,
  catShoes: catShoesImg,
  woolOvercoat: woolOvercoatImg,
  beigeTrench: beigeTrenchImg,
  cashmereKnit: cashmereKnitImg,
  promoAtelier: promoAtelierImg,
  pleatedTrousers: pleatedTrousersImg,
  pleatedTrousersWomen: pleatedTrousersWomenImg,
  whiteTshirt: whiteTshirtImg,
  perfumeWomen: perfumeWomenImg,
  perfumeUnisex: perfumeUnisexImg,
  figueMineral: figueMineralImg,
  hinokiBergamotMist: hinokiBergamotMistImg,
  overcoatDetail: overcoatDetailImg,
  overcoatBack: '',
  chelseaBoots: chelseaBootsImg,
  watchWomen: watchWomenImg,
  teeHeavyweightCharcoal: teeHeavyweightCharcoalImg,
  teeHeavyweightBlack: teeHeavyweightBlackImg,
  teeHeavyweightOffwhite: teeHeavyweightOffwhiteImg,
  teeRelaxedOffwhite: teeRelaxedOffwhiteImg,
  teeRelaxedOlive: teeRelaxedOliveImg,
  teeRelaxedCharcoal: teeRelaxedCharcoalImg,
  teeBoxyBlack: teeBoxyBlackImg,
  teeCoreOffwhite: teeCoreOffwhiteImg,
  teeCoreOlive: teeCoreOliveImg,
  teeTexturedStone: teeTexturedStoneImg,
  teeTexturedCharcoal: teeTexturedCharcoalImg,
  teeTexturedOffwhite: teeTexturedOffwhiteImg,
  teeBoxyOlive: teeBoxyOliveImg,
  teeMinimalBlack: teeMinimalBlackImg,
  teeMinimalOffwhite: teeMinimalOffwhiteImg,
  teeDropShoulderHeather: teeDropShoulderHeatherImg,
  teeDropShoulderBlack: teeDropShoulderBlackImg,
  teeDropShoulderOffwhite: teeDropShoulderOffwhiteImg,
  shirtOxfordWhite: shirtOxfordWhiteImg,
  shirtOxfordLightBlue: shirtOxfordLightBlueImg,
  shirtOxfordNavy: shirtOxfordNavyImg,
} as const;


export type {
  ColorKey,
  ColorMetadata,
  DepartmentKey,
  Fit,
  GarmentType,
  Gender,
  ProductMetadata,
};

export interface ColorOption extends ColorMetadata {
  image?: string;
}

export interface Product extends ProductMetadata {
  colors: ColorOption[];
  image: string;
  gallery?: { src: string; alt: string }[];
}

interface ProductAssetAttachment {
  image: string;
  gallery?: { src: string; alt: string }[];
  colorImages?: Partial<Record<string, string>>;
}

const PRODUCT_ASSETS: Record<string, ProductAssetAttachment> = {
  'double-breasted-wool-overcoat': {
    image: STITCH_IMAGES.woolOvercoat,
    gallery: [
      { src: STITCH_IMAGES.woolOvercoat, alt: 'Front lookbook view' },
      { src: STITCH_IMAGES.overcoatDetail, alt: 'Lapel and horn button detail' },
      ...(STITCH_IMAGES.overcoatBack
        ? [{ src: STITCH_IMAGES.overcoatBack, alt: 'Back drape view' }]
        : []),
    ],
  },
  'belted-gabardine-trench': { image: STITCH_IMAGES.beigeTrench },
  'relaxed-cashmere-crewneck': { image: STITCH_IMAGES.cashmereKnit },
  'architectural-leather-tote': { image: STITCH_IMAGES.toteBag },
  'structured-wool-blazer': { image: STITCH_IMAGES.catMen },
  'pleated-wide-leg-trousers': { image: STITCH_IMAGES.pleatedTrousers },
  'relaxed-linen-wool-blazer': { image: STITCH_IMAGES.catWomen },
  'women-pleated-wide-leg-trousers': { image: STITCH_IMAGES.pleatedTrousersWomen },
  'calfskin-chelsea-boots': { image: STITCH_IMAGES.chelseaBoots },
  'suede-penny-loafers': { image: STITCH_IMAGES.catShoes },
  'noir-vetiver-eau-de-parfum': { image: STITCH_IMAGES.perfumeMen },
  'iris-white-suede-extrait': { image: STITCH_IMAGES.perfumeWomen },
  'figue-mineral-eau-de-toilette': { image: STITCH_IMAGES.figueMineral },
  'hinoki-bergamot-body-mist': { image: STITCH_IMAGES.hinokiBergamotMist },
  'gunmetal-titanium-aviator': { image: STITCH_IMAGES.eyewearAviator },
  'sculpted-acetate-sunglasses': { image: STITCH_IMAGES.eyewearAcetate },
  'architectural-square-frame': { image: STITCH_IMAGES.eyewearSquare },
  'mercer-blue-light-glasses': { image: STITCH_IMAGES.eyewearBlueLight },
  'atelier-40mm-dress-watch': { image: STITCH_IMAGES.watchMen },
  'lumiere-32mm-petite-watch': { image: STITCH_IMAGES.watchWomen },
  'bauhaus-36mm-minimalist': { image: STITCH_IMAGES.watchMen },
  'structured-calfskin-handbag': { image: STITCH_IMAGES.bagHandbag },
  'mercer-commuter-backpack': { image: STITCH_IMAGES.backpack },
  'crossbody-sling-bag': { image: STITCH_IMAGES.backpack },
  'atelier-weekender-bag': { image: STITCH_IMAGES.toteBag },
  'full-grain-calfskin-bifold': { image: STITCH_IMAGES.walletBelt },
  'envelope-zip-wallet': { image: STITCH_IMAGES.catAccessories },
  'brushed-buckle-dress-belt': { image: STITCH_IMAGES.walletBelt },
  'melton-wool-six-panel-cap': { image: STITCH_IMAGES.capKeychain },
  'leather-loop-keychain': { image: STITCH_IMAGES.capKeychain },
  'essential-heavyweight-tee-charcoal': {
    image: STITCH_IMAGES.teeHeavyweightCharcoal,
    colorImages: {
      Charcoal: STITCH_IMAGES.teeHeavyweightCharcoal,
      Black: STITCH_IMAGES.teeHeavyweightBlack,
      'Off-white': STITCH_IMAGES.teeHeavyweightOffwhite,
    },
  },
  'everyday-relaxed-tee-offwhite': {
    image: STITCH_IMAGES.teeRelaxedOffwhite,
    colorImages: {
      'Off-white': STITCH_IMAGES.teeRelaxedOffwhite,
      Olive: STITCH_IMAGES.teeRelaxedOlive,
      Charcoal: STITCH_IMAGES.teeRelaxedCharcoal,
    },
  },
  'urban-core-oversized-tee-black': {
    image: STITCH_IMAGES.teeBoxyBlack,
    colorImages: {
      Black: STITCH_IMAGES.teeBoxyBlack,
      'Off-white': STITCH_IMAGES.teeCoreOffwhite,
      Olive: STITCH_IMAGES.teeCoreOlive,
    },
  },
  'textured-cotton-tee-stone-beige': {
    image: STITCH_IMAGES.teeTexturedStone,
    colorImages: {
      'Stone Beige': STITCH_IMAGES.teeTexturedStone,
      Charcoal: STITCH_IMAGES.teeTexturedCharcoal,
      'Off-white': STITCH_IMAGES.teeTexturedOffwhite,
    },
  },
  'minimalist-boxy-tee-olive': {
    image: STITCH_IMAGES.teeBoxyOlive,
    colorImages: {
      Olive: STITCH_IMAGES.teeBoxyOlive,
      Black: STITCH_IMAGES.teeMinimalBlack,
      'Off-white': STITCH_IMAGES.teeMinimalOffwhite,
    },
  },
  'premium-drop-shoulder-tee-heather-grey': {
    image: STITCH_IMAGES.teeDropShoulderHeather,
    colorImages: {
      'Heather Grey': STITCH_IMAGES.teeDropShoulderHeather,
      Black: STITCH_IMAGES.teeDropShoulderBlack,
      'Off-white': STITCH_IMAGES.teeDropShoulderOffwhite,
    },
  },
  'mens-premium-relaxed-fit-oxford-casual-shirt': {
    image: STITCH_IMAGES.shirtOxfordWhite,
    colorImages: {
      'Pure White': STITCH_IMAGES.shirtOxfordWhite,
      'Light Blue': STITCH_IMAGES.shirtOxfordLightBlue,
      'Deep Navy Blue': STITCH_IMAGES.shirtOxfordNavy,
    },
  },
};

function attachProductAssets(meta: ProductMetadata): Product {
  const assets = PRODUCT_ASSETS[meta.slug];
  return {
    ...meta,
    colors: meta.colors.map((color) => {
      const variantImage = assets?.colorImages?.[color.name];
      return variantImage ? { ...color, image: variantImage } : { ...color };
    }),
    image: assets?.image ?? '',
    ...(assets?.gallery ? { gallery: assets.gallery } : {}),
  };
}

// Testing-only items faithfully preserved from Stitch Product_Listing.html & Men_s_Collection.html
const TESTING_CLASSIC_TEE: Product = {
  slug: 'classic-essential-cotton-tshirt',
  sku: 'UT-AW26-001',
  name: 'Classic Essential Cotton T-Shirt',
  shortDesc: 'Testing Product · Men → Clothing · White (S–XL)',
  description:
    'A comfortable, minimalist everyday cotton T-shirt designed for effortless styling. Marked as a testing-only product separate from the regular catalog.',
  composition:
    '100% Organic Combed Cotton (220gsm). Pre-shrunk jersey knit. Testing-only SKU.',
  price: 1,
  category: 'men',
  department: 'men',
  breadcrumbDeptLabel: 'Men',
  breadcrumbDeptRoute: '/men',
  subCategory: 'clothing',
  subLabel: 'Clothing',
  colorKey: 'white',
  colors: [WHITE],
  sizes: ['S', 'M', 'L', 'XL'],
  defaultSize: 'M',
  image: STITCH_IMAGES.whiteTshirt,
  popularity: 1,
  newest: 0,
  searchKeywords: 'Classic Essential Cotton T-Shirt White testing',
  testingOnly: true,
};

const TESTING_ZERO_PRICE_ITEM: Product = {
  slug: 'zero-price-checkout-test-item',
  sku: 'UT-TEST-000',
  name: 'Zero-Price Checkout Test Item',
  shortDesc: 'Testing Product · Zero-Price Checkout Verification',
  description:
    'Dedicated zero-price test product for verifying checkout flows, order summaries, and ₹0.00 cart calculations. Kept separate from the regular shopping catalog.',
  composition: 'Testing-only SKU · Not part of commercial catalog.',
  price: 0,
  category: 'men',
  department: 'men',
  breadcrumbDeptLabel: 'Testing Only',
  breadcrumbDeptRoute: '/collection',
  subCategory: 'clothing',
  subLabel: 'Checkout QA',
  colorKey: 'white',
  colors: [WHITE],
  sizes: ['S', 'M', 'L', 'XL'],
  defaultSize: 'M',
  image: STITCH_IMAGES.whiteTshirt,
  popularity: 0,
  newest: 0,
  searchKeywords: 'Zero-Price Checkout Test Item QA',
  testingOnly: true,
};

const REGULAR_PRODUCTS = getRegularProductMetadata().map(attachProductAssets);
const MEN_CLOTHING_START_INDEX = REGULAR_PRODUCTS.findIndex((p) => p.sku === 'UT-MC-001');

export const PRODUCTS: Product[] = [
  ...REGULAR_PRODUCTS.slice(0, MEN_CLOTHING_START_INDEX),
  TESTING_CLASSIC_TEE,
  ...REGULAR_PRODUCTS.slice(MEN_CLOTHING_START_INDEX),
  TESTING_ZERO_PRICE_ITEM,
];

export interface DepartmentConfig {
  key: DepartmentKey;
  eyebrow: string;
  title: string;
  description: string;
  searchPlaceholder: string;
  tabs: { value: string; label: string }[];
}

export const DEPARTMENT_CONFIGS: Record<DepartmentKey, DepartmentConfig> = {
  men: {
    key: 'men',
    eyebrow: 'Autumn / Winter 2026',
    title: "Men's Collection",
    description:
      'Architectural overcoats, Super 120s suiting, pleated wool trousers, and technical commuter bags.',
    searchPlaceholder: 'Search overcoats, blazers, trousers...',
    tabs: [
      { value: 'all', label: 'All' },
      { value: 'clothing', label: 'Clothing' },
      { value: 'outerwear', label: 'Outerwear' },
      { value: 'trousers', label: 'Trousers' },
      { value: 'bags', label: 'Backpacks' },
    ],
  },
  women: {
    key: 'women',
    eyebrow: 'Autumn / Winter 2026',
    title: "Women's Collection",
    description:
      'Refined gabardine trenches, pure Mongolian cashmere knitwear, pleated wool trousers, linen-wool tailoring, and sculptural calfskin bags.',
    searchPlaceholder: 'Search trenches, cashmere, trousers...',
    tabs: [
      { value: 'all', label: 'All' },
      { value: 'outerwear', label: 'Outerwear' },
      { value: 'knitwear', label: 'Knitwear' },
      { value: 'trousers', label: 'Trousers' },
      { value: 'accessories', label: 'Bags' },
    ],
  },
  shoes: {
    key: 'shoes',
    eyebrow: 'Crafted in Italy',
    title: 'Shoes Collection',
    description:
      'Goodyear-welted Italian calfskin boots and supple suede loafers built for enduring form.',
    searchPlaceholder: 'Search boots, loafers...',
    tabs: [
      { value: 'all', label: 'All' },
      { value: 'boots', label: 'Boots' },
      { value: 'loafers', label: 'Loafers' },
    ],
  },
  perfumes: {
    key: 'perfumes',
    eyebrow: 'Grasse Botanical Atelier',
    title: 'Perfumes & Fragrances',
    description:
      'Small-batch botanical extraits, smoked woods, and crisp mineral body mists composed in Grasse.',
    searchPlaceholder: 'Search vetiver, iris, mist...',
    tabs: [
      { value: 'all', label: 'All' },
      { value: 'mens', label: "Men's Perfumes" },
      { value: 'womens', label: "Women's Perfumes" },
      { value: 'unisex', label: 'Unisex' },
      { value: 'mist', label: 'Body Mists' },
    ],
  },
  eyewear: {
    key: 'eyewear',
    eyebrow: 'Optical Studio',
    title: 'Eyewear',
    description:
      'Hand-finished Japanese titanium aviators, Mazzucchelli acetate sunglasses, and optical blue-light frames.',
    searchPlaceholder: 'Search aviators, acetate, blue-light...',
    tabs: [
      { value: 'all', label: 'All' },
      { value: 'aviator', label: "Men's Aviator" },
      { value: 'womens', label: "Women's" },
      { value: 'unisex', label: 'Unisex' },
      { value: 'bluelight', label: 'Blue-Light' },
    ],
  },
  watches: {
    key: 'watches',
    eyebrow: 'Horology Collection',
    title: 'Watches',
    description:
      'Swiss quartz and automatic timepieces with sapphire crystal, brushed steel cases, and vegetable-tanned leather straps.',
    searchPlaceholder: 'Search dress, petite, minimalist...',
    tabs: [
      { value: 'all', label: 'All' },
      { value: 'mens', label: "Men's Watches" },
      { value: 'womens', label: "Women's Watches" },
      { value: 'minimalist', label: 'Minimalist' },
    ],
  },
  bags: {
    key: 'bags',
    eyebrow: 'Leather Architecture',
    title: 'Bags & Backpacks',
    description:
      'Architectural Italian calfskin handbags, technical sling bags, commuter backpacks, and weekender travel bags.',
    searchPlaceholder: 'Search handbags, backpacks, sling...',
    tabs: [
      { value: 'all', label: 'All' },
      { value: 'handbag', label: "Women's Handbags" },
      { value: 'sling', label: 'Sling Bags' },
      { value: 'backpack', label: "Men's Backpacks" },
      { value: 'travel', label: 'Travel Bags' },
    ],
  },
  'everyday-accessories': {
    key: 'everyday-accessories',
    eyebrow: 'Daily Objects',
    title: 'Everyday Accessories',
    description:
      'Vegetable-tanned calfskin wallets, solid brass belts, brushed wool caps, and architectural keychains.',
    searchPlaceholder: 'Search wallets, belts, caps...',
    tabs: [
      { value: 'all', label: 'All' },
      { value: 'mens-wallet', label: "Men's Wallets" },
      { value: 'womens-wallet', label: "Women's Wallets" },
      { value: 'belt', label: 'Belts' },
      { value: 'cap', label: 'Caps' },
      { value: 'keychain', label: 'Keychains' },
    ],
  },
};

export interface CartItem {
  slug: string;
  sku: string;
  name: string;
  size: string;
  color: string;
  price: number;
  qty: number;
  image: string;
}

export type PaymentMethod = 'card' | 'cod';

export interface OrderItemRecord {
  id: string;
  userId: string;
  orderId: string;
  slug: string;
  sku: string;
  name: string;
  size: string;
  color: string;
  price: number;
  qty: number;
  lineTotal: number;
  image: string;
}

export interface OrderRecord {
  id: string;
  userId: string;
  date: string;
  status: string;
  deliveryStatus: string;
  paymentMethod: PaymentMethod;
  paymentStatus: string;
  subtotal: number;
  tax: number;
  total: number;
  itemCount: number;
  title: string;
  summary: string;
  image: string;
  productSlug?: string;
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity: string;
  createdAtMs: number;
}

export function formatINR(amount: number): string {
  return (
    '₹' +
    amount.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

export function getProductBySlug(slug: string): Product {
  return PRODUCTS.find((p) => p.slug === slug) ?? PRODUCTS[0];
}

export function resolveProductImage(
  slug?: string,
  storedUrl?: string,
  color?: string
): string {
  if (slug) {
    const matched = PRODUCTS.find((p) => p.slug === slug);
    if (matched) {
      if (color) {
        const colorOption = matched.colors.find((c) => c.name === color);
        if (colorOption?.image) return colorOption.image;
      }
      return matched.image;
    }
  }
  if (
    storedUrl &&
    !storedUrl.startsWith('https://lh3.googleusercontent.com/aida/') &&
    !storedUrl.startsWith('https://urban-thread.local/')
  ) {
    return storedUrl;
  }
  return '';
}
