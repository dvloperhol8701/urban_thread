import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  Fit,
  GarmentType,
  Gender,
  getRegularProductMetadata,
  ProductMetadata,
} from './src/data/catalogMetadata.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const REGULAR_PRODUCTS = getRegularProductMetadata();
const CATALOG_SUMMARY = REGULAR_PRODUCTS.map((product) => ({
  slug: product.slug,
  sku: product.sku,
  name: product.name,
  department: product.department,
  breadcrumbDeptLabel: product.breadcrumbDeptLabel,
  category: product.category,
  subCategory: product.subCategory,
  subLabel: product.subLabel,
  ...(product.garmentType ? { garmentType: product.garmentType } : {}),
  ...(product.gender ? { gender: product.gender } : {}),
  ...(product.fit ? { fit: product.fit } : {}),
  price: product.price,
  colors: product.colors.map((color) => color.name),
  colorKeys: product.colors.map((color) => color.key),
  colorKey: product.colorKey,
  sizes: product.sizes,
  defaultSize: product.defaultSize,
  shortDesc: product.shortDesc,
  description: product.description,
  composition: product.composition,
  searchKeywords: product.searchKeywords,
  popularity: product.popularity,
  newest: product.newest,
  ...(product.featuredOnHome ? { featuredOnHome: true } : {}),
  ...(product.accessoryHighlight ? { accessoryHighlight: true } : {}),
}));

const app = express();
app.use(express.json());

const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const VALID_SLUGS = new Set(REGULAR_PRODUCTS.map((item) => item.slug));
const MAX_HISTORY_TURNS = 10;
const MAX_MESSAGE_LENGTH = 1000;

type ConversationInputStep =
  | { type: 'user_input'; content: Array<{ type: 'text'; text: string }> }
  | { type: 'model_output'; content: Array<{ type: 'text'; text: string }> };

function buildConversationInput(
  rawHistory: unknown,
  currentMessage: string
): string | ConversationInputStep[] {
  if (!Array.isArray(rawHistory) || rawHistory.length === 0) {
    return currentMessage;
  }

  const sanitized: Array<{ role: 'user' | 'assistant'; text: string; slugs: string[] }> = [];
  for (const entry of rawHistory) {
    if (!entry || typeof entry !== 'object') continue;
    const role = (entry as { role?: unknown }).role;
    const rawText = (entry as { text?: unknown }).text;
    if (role !== 'user' && role !== 'assistant') continue;
    if (typeof rawText !== 'string') continue;

    const text = rawText.trim().slice(0, MAX_MESSAGE_LENGTH);
    if (!text) continue;

    const rawSlugs = (entry as { productSlugs?: unknown }).productSlugs;
    const slugs =
      role === 'assistant' && Array.isArray(rawSlugs)
        ? rawSlugs
            .filter((s): s is string => typeof s === 'string' && VALID_SLUGS.has(s))
            .slice(0, 3)
        : [];

    sanitized.push({ role, text, slugs });
  }

  if (
    sanitized.length > 0 &&
    sanitized[sanitized.length - 1].role === 'user' &&
    sanitized[sanitized.length - 1].text === currentMessage
  ) {
    sanitized.pop();
  }

  const bounded = sanitized.slice(-MAX_HISTORY_TURNS);
  while (bounded.length > 0 && bounded[0].role !== 'user') {
    bounded.shift();
  }

  if (bounded.length === 0) {
    return currentMessage;
  }

  const steps: ConversationInputStep[] = bounded.map((turn) =>
    turn.role === 'user'
      ? { type: 'user_input', content: [{ type: 'text', text: turn.text }] }
      : {
          type: 'model_output',
          content: [
            {
              type: 'text',
              text: JSON.stringify({ reply: turn.text, slugs: turn.slugs }),
            },
          ],
        }
  );

  steps.push({
    type: 'user_input',
    content: [{ type: 'text', text: currentMessage }],
  });

  return steps;
}

export interface ExplicitConstraints {
  minPrice?: number;
  maxPrice?: number;
  minExclusive?: boolean;
  maxExclusive?: boolean;
  colorsAny?: string[];
  excludedColors?: string[];
  notAvailableInColors?: string[];
  sizesAny?: string[];
  gendersAny?: Gender[];
  excludedGenders?: Gender[];
  fitsAny?: Fit[];
  fitsAll?: Fit[];
  excludedFits?: Fit[];
  garmentTypesAny?: GarmentType[];
  excludedGarmentTypes?: GarmentType[];
  ambiguousNotes: string[];
  conflict?: string;
  isFollowUp?: boolean;
  resetApplied?: boolean;
}

export interface SlugValidationResult {
  validSlugs: string[];
  strippedSlugs: string[];
  strippedReasons: Record<string, string[]>;
}

const REGULAR_PRODUCT_BY_SLUG = new Map<string, ProductMetadata>(
  REGULAR_PRODUCTS.map((product) => [product.slug, product])
);

const NON_VARIANT_COLOR_PHRASES: RegExp[] = [
  /\bblue[- ]light(?:\s+(?:filtering|optical|blocking))?(?:\s+(?:glasses|eyewear|lenses?))?\b/gi,
  /\bwhite\s+suede\b/gi,
  /\bwhite\s+sandalwood\b/gi,
  /\bblack\s+peppercorn\b/gi,
  /\bblack\s+pepper\b/gi,
  /\bgreen\s+fig\b/gi,
  /\bmatte\s+black\s+dial\b/gi,
  /\bchampagne\s+gold\b/gi,
];

const COLOR_LEXICON: Array<{ pattern: RegExp; token: string }> = [
  { pattern: /\bcharcoal[- ]black\b/gi, token: 'charcoal black' },
  { pattern: /\bdeep\s+navy(?:\s+blue)?\b/gi, token: 'deep navy blue' },
  { pattern: /\blight[- ]blue\b/gi, token: 'light-blue' },
  { pattern: /\boff[- ]white\b/gi, token: 'off-white' },
  { pattern: /\bpure\s+white\b/gi, token: 'pure white' },
  { pattern: /\bwarm\s+beige\b/gi, token: 'warm beige' },
  { pattern: /\boatmeal(?:\s+beige)?\b/gi, token: 'oatmeal beige' },
  { pattern: /\bstone\s+beige\b/gi, token: 'stone beige' },
  { pattern: /\bslate\s+gr[ae]y\b/gi, token: 'slate grey' },
  { pattern: /\bheather\s+gr[ae]y\b/gi, token: 'heather grey' },
  { pattern: /\bolive\s+green\b/gi, token: 'olive' },
  { pattern: /\bnavy(?:\s+blue)?\b/gi, token: 'navy' },
  { pattern: /\bcharcoal\b/gi, token: 'charcoal' },
  { pattern: /\bblack\b/gi, token: 'black' },
  { pattern: /\bwhite\b/gi, token: 'white' },
  { pattern: /\bblue\b/gi, token: 'blue' },
  { pattern: /\bolive\b/gi, token: 'olive' },
  { pattern: /\bgr[ae]y\b/gi, token: 'grey' },
  { pattern: /\bbeige\b/gi, token: 'beige' },
];

const GARMENT_LEXICON: Array<{ pattern: RegExp; types: GarmentType[] }> = [
  { pattern: /\boversized\s+(?:t[- ]?shirts?|tees?)\b/gi, types: ['oversized-tshirt'] },
  { pattern: /\b(?:t[- ]?shirts?|tshirts?|tees?)\b/gi, types: ['t-shirt', 'oversized-tshirt'] },
  { pattern: /\b(?:oxford|casual|button[- ]down)\s+shirts?\b/gi, types: ['oxford-shirt'] },
  { pattern: /\bshirts?\b/gi, types: ['oxford-shirt'] },
  { pattern: /\bchelsea\s+boots?\b/gi, types: ['chelsea-boots'] },
  { pattern: /\bboots?\b/gi, types: ['chelsea-boots'] },
  { pattern: /\bpenny\s+loafers?\b/gi, types: ['penny-loafers'] },
  { pattern: /\bloafers?\b/gi, types: ['penny-loafers'] },
  { pattern: /\b(?:shoes?|footwear)\b/gi, types: ['chelsea-boots', 'penny-loafers'] },
  { pattern: /\bbody\s+mists?\b/gi, types: ['body-mist'] },
  { pattern: /\bmists?\b/gi, types: ['body-mist'] },
  { pattern: /\b(?:eau\s+de\s+parfum|edp)\b/gi, types: ['eau-de-parfum'] },
  { pattern: /\bextrait(?:\s+de\s+parfum)?\b/gi, types: ['extrait-de-parfum'] },
  { pattern: /\b(?:eau\s+de\s+toilette|edt)\b/gi, types: ['eau-de-toilette'] },
  {
    pattern: /\b(?:perfumes?|fragrances?|scents?)\b/gi,
    types: ['eau-de-parfum', 'extrait-de-parfum', 'eau-de-toilette', 'body-mist'],
  },
  { pattern: /\bovercoats?\b/gi, types: ['overcoat'] },
  { pattern: /\btrench(?:\s+coats?)?\b/gi, types: ['trench-coat'] },
  { pattern: /\b(?:crewneck\s+sweaters?|crewnecks?|sweaters?|knitwear)\b/gi, types: ['crewneck-sweater'] },
  { pattern: /\bblazers?\b/gi, types: ['blazer'] },
  { pattern: /\b(?:pleated\s+)?trousers?\b/gi, types: ['pleated-trousers'] },
  { pattern: /\baviator\s+sunglasses\b/gi, types: ['aviator-sunglasses'] },
  { pattern: /\baviators?\b/gi, types: ['aviator-sunglasses'] },
  {
    pattern: /\bblue[- ]light\s+(?:optical\s+)?(?:glasses|eyewear|frames?)\b/gi,
    types: ['blue-light-glasses'],
  },
  { pattern: /\bsunglasses\b/gi, types: ['sunglasses', 'aviator-sunglasses'] },
  { pattern: /\bdress\s+watch(?:es)?\b/gi, types: ['dress-watch'] },
  { pattern: /\bminimalist\s+watch(?:es)?\b/gi, types: ['minimalist-watch'] },
  { pattern: /\b(?:watch(?:es)?|timepieces?)\b/gi, types: ['dress-watch', 'minimalist-watch'] },
  { pattern: /\btote(?:\s+bags?)?\b/gi, types: ['tote-bag'] },
  { pattern: /\bhandbags?\b/gi, types: ['handbag'] },
  { pattern: /\bbackpacks?\b/gi, types: ['backpack'] },
  { pattern: /\b(?:sling|crossbody)(?:\s+bags?)?\b/gi, types: ['sling-bag'] },
  { pattern: /\b(?:weekender|travel)(?:\s+bags?)?\b/gi, types: ['weekender-bag'] },
  {
    pattern: /\bbags?\b/gi,
    types: ['tote-bag', 'handbag', 'backpack', 'sling-bag', 'weekender-bag'],
  },
  { pattern: /\bbifold(?:\s+wallets?)?\b/gi, types: ['bifold-wallet'] },
  { pattern: /\b(?:zip|envelope)(?:\s+wallets?)?\b/gi, types: ['zip-wallet'] },
  { pattern: /\bwallets?\b/gi, types: ['bifold-wallet', 'zip-wallet'] },
  { pattern: /\bbelts?\b/gi, types: ['belt'] },
  { pattern: /\bcaps?\b/gi, types: ['cap'] },
  { pattern: /\b(?:keychains?|key\s+fobs?)\b/gi, types: ['keychain'] },
];

const FIT_LEXICON: Array<{ pattern: RegExp; fit: Fit }> = [
  { pattern: /\bdrop(?:ped)?[- ]shoulder\b/gi, fit: 'drop-shoulder' },
  { pattern: /\bwide[- ]?leg\b/gi, fit: 'wide-leg' },
  { pattern: /\boversized\b/gi, fit: 'oversized' },
  { pattern: /\brelaxed(?:[- ]fit)?\b/gi, fit: 'relaxed' },
  { pattern: /\bboxy\b/gi, fit: 'boxy' },
  { pattern: /\btailored\b/gi, fit: 'tailored' },
];

const RESET_PATTERN =
  /\b(new\s+search|start\s+over|reset|forget\s+that|ignore\s+previous|something\s+else|instead\s+show)\b/i;

const POLICY_OR_SUPPORT_PATTERN =
  /\b(track(?:\s+my)?\s+order|order\s+history|shipping|delivery|return\s+policy|returns?|refund|exchange|how\s+do\s+i|how\s+to\s+track)\b/i;

const NON_FILTER_INTENT_PATTERN =
  /\b(compare|comparison|versus|vs\.?|which\s+is\s+better|similar\s+to|like\s+this|like\s+that|alternatives?\s+to|cheaper\s+alternative|comparable\s+to)\b/i;

const FOLLOW_UP_CUE_PATTERN =
  /\b(only\s+(?:in|under|below|over|above|between|size|for|men|women|unisex|not)|instead|same|those|them|these|narrow|filter|make\s+it|keep\s+the|in\s+(?:size\s+)?(?:xs|s|m|l|xl|xxl|\d+ml|\d+mm)|under\s|below\s|over\s|above\s|between\s|max(?:imum)?\s|min(?:imum)?\s|up\s+to\s|less\s+than\s|more\s+than\s|not\s+(?:oversized|relaxed|boxy|tailored|wide[- ]?leg|drop(?:ped)?[- ]?shoulder|available\s+in|under|below|less\s+than|more\s+than))\b/i;

function dedupe<T>(values: T[]): T[] {
  return [...new Set(values)];
}

function maskSpan(text: string, start: number, length: number): string {
  return text.slice(0, start) + ' '.repeat(length) + text.slice(start + length);
}

function maskPattern(text: string, regex: RegExp): string {
  return text.replace(regex, (match) => ' '.repeat(match.length));
}

function parseInrAmount(rawNumber: string, suffix?: string): number | undefined {
  const cleaned = rawNumber.replace(/,/g, '');
  const numeric = Number(cleaned);
  if (!Number.isFinite(numeric) || numeric < 0) return undefined;
  if (suffix && suffix.toLowerCase() === 'k') return Math.round(numeric * 1000);
  return Math.round(numeric);
}

function colorOptionMatchesToken(
  color: { name: string; key: string },
  token: string
): boolean {
  const t = token.toLowerCase();
  const name = color.name.toLowerCase();
  const key = color.key.toLowerCase();
  switch (t) {
    case 'black':
      return key === 'black';
    case 'charcoal':
      return key === 'charcoal';
    case 'charcoal black':
      return name === 'charcoal black';
    case 'navy':
    case 'deep navy blue':
      return key === 'navy';
    case 'light-blue':
      return key === 'light-blue';
    case 'blue':
      return key === 'navy' || key === 'light-blue';
    case 'off-white':
      return name === 'off-white';
    case 'pure white':
      return name === 'pure white';
    case 'white':
      // Plain white must NOT match Off-white.
      return name === 'white' || name === 'pure white';
    case 'olive':
      return key === 'olive';
    case 'grey':
      return key === 'grey';
    case 'slate grey':
      return name === 'slate grey';
    case 'heather grey':
      return name === 'heather grey';
    case 'beige':
      return key === 'beige';
    case 'warm beige':
      return name === 'warm beige';
    case 'oatmeal beige':
      return name === 'oatmeal beige';
    case 'stone beige':
      return name === 'stone beige';
    default:
      return key === t || name === t;
  }
}

function productMatchesColorToken(product: ProductMetadata, token: string): boolean {
  return product.colors.some((color) => colorOptionMatchesToken(color, token));
}

function normalizeSizeToken(raw: string): string {
  const trimmed = raw.trim().replace(/\s+/g, ' ');
  if (/^one\s+size$/i.test(trimmed)) return 'One Size';
  const metric = trimmed.match(/^(\d+)\s*(ml|mm)$/i);
  if (metric) return `${metric[1]}${metric[2].toLowerCase()}`;
  const shoe = trimmed.match(/^(uk|us|eu|ind)\s*(\d{1,2}(?:\.\d)?)$/i);
  if (shoe) return `${shoe[1].toUpperCase()} ${shoe[2]}`;
  const plainSize = trimmed.match(/^size\s*(\d{1,2}(?:\.\d)?)$/i);
  if (plainSize) return `size ${plainSize[1]}`;
  if (/^(xs|s|m|l|xl|xxl|xxxl)$/i.test(trimmed)) return trimmed.toUpperCase();
  return trimmed;
}

function isProductLevelColorNegatedBefore(text: string, index: number): boolean {
  const prefix = text.slice(Math.max(0, index - 40), index);
  return /(?:^|[\s,;])(?:not\s+(?:available|stocked|offered|sold)\s+in|unavailable\s+in|(?:does(?:n't|\s+not)|do(?:n't|\s+not))\s+come\s+in)\s+(?:the\s+|colour\s+|color\s+)?$/i.test(
    prefix
  );
}

function isNegatedBefore(text: string, index: number): boolean {
  const prefix = text.slice(Math.max(0, index - 28), index);
  return /(?:^|[\s,;])(?:not|no|non[- ]?|without|avoid|except|exclude|excluding|never)\s+(?:an?\s+|for\s+|too\s+|in\s+)?$/i.test(
    prefix
  );
}

function extractSingleMessageConstraints(rawMessage: string): ExplicitConstraints {
  const constraints: ExplicitConstraints = { ambiguousNotes: [] };
  let work = rawMessage.slice(0, MAX_MESSAGE_LENGTH);

  // 1. Capture and mask hedged / ambiguous budget phrases so they never become strict filters.
  const hedgedBudgetPatterns: RegExp[] = [
    /\b(?:around|roughly|about|approx(?:imately)?|near)\s*(?:₹|rs\.?\s*|inr\s*)?[\d,]+(?:\.\d+)?\s*k?\b/gi,
    /\b(?:preferably|ideally|maybe)\s+(?:under|below|less\s+than|over|above|more\s+than|up\s+to|upto|max(?:imum)?|min(?:imum)?|at\s+most|at\s+least)?\s*(?:₹|rs\.?\s*|inr\s*)?[\d,]+(?:\.\d+)?\s*k?\b/gi,
  ];
  for (const pat of hedgedBudgetPatterns) {
    work = work.replace(pat, (match) => {
      constraints.ambiguousNotes.push(`Soft budget preference: "${match.trim()}"`);
      return ' '.repeat(match.length);
    });
  }

  // 2. Budget extraction (negated bounds first, then ranges, then positive upper/lower bounds).
  const numToken = '(?:₹|rs\\.?\\s*|inr\\s*)?(\\d[\\d,]*(?:\\.\\d+)?)(k)?';

  // Negated budgets: never invert into the opposite bound silently.
  const negToMinInclusiveRegex = new RegExp(
    `\\b(?:not|never)\\s+(?:under|below|less\\s+than)\\s+${numToken}\\b`,
    'gi'
  );
  work = work.replace(negToMinInclusiveRegex, (match, n, s) => {
    const amount = parseInrAmount(n, s);
    if (amount !== undefined) {
      constraints.minPrice = amount;
      constraints.minExclusive = false;
    }
    return ' '.repeat(match.length);
  });

  const negToMaxInclusiveRegex = new RegExp(
    `\\b(?:not|never)\\s+(?:more\\s+than|over|above)\\s+${numToken}\\b`,
    'gi'
  );
  work = work.replace(negToMaxInclusiveRegex, (match, n, s) => {
    const amount = parseInrAmount(n, s);
    if (amount !== undefined) {
      constraints.maxPrice = amount;
      constraints.maxExclusive = false;
    }
    return ' '.repeat(match.length);
  });

  const otherNegatedBudgetRegex = new RegExp(
    `\\b(?:not|never)\\s+(?:between\\s+${numToken}\\s+and\\s+${numToken}|at\\s+least\\s+${numToken}|at\\s+most\\s+${numToken})\\b`,
    'gi'
  );
  work = work.replace(otherNegatedBudgetRegex, (match) => {
    constraints.ambiguousNotes.push(`Negated budget left non-strict: "${match.trim()}"`);
    return ' '.repeat(match.length);
  });

  const rangeRegex = new RegExp(
    `\\b(?:between\\s+${numToken}\\s+and\\s+${numToken}|from\\s+${numToken}\\s+to\\s+${numToken})\\b`,
    'gi'
  );
  work = work.replace(rangeRegex, (match, n1, s1, n2, s2, n3, s3, n4, s4) => {
    const effS2 = s2 ?? s4;
    const effS1 = s1 ?? s3 ?? (effS2 && Number((n1 ?? n3).replace(/,/g, '')) < 1000 ? effS2 : undefined);
    const a = parseInrAmount(n1 ?? n3, effS1);
    const b = parseInrAmount(n2 ?? n4, effS2);
    if (a !== undefined && b !== undefined) {
      constraints.minPrice = a;
      constraints.maxPrice = b;
      constraints.minExclusive = false;
      constraints.maxExclusive = false;
    }
    return ' '.repeat(match.length);
  });

  const dashRangeRegex =
    /(?:₹|rs\.?\s*|inr\s*)?(\d[\d,]*(?:\.\d+)?)(k)?\s*(?:-|–|to)\s*(?:₹|rs\.?\s*|inr\s*)?(\d[\d,]*(?:\.\d+)?)(k)?/gi;
  work = work.replace(dashRangeRegex, (match, n1, s1, n2, s2) => {
    const hasCurrencyOrK = /₹|rs\.?|inr|k/i.test(match);
    const rawA = Number(n1.replace(/,/g, ''));
    const effectiveS1 = s1 ?? (s2 && s2.toLowerCase() === 'k' && rawA < 1000 ? s2 : undefined);
    const a = parseInrAmount(n1, effectiveS1);
    const b = parseInrAmount(n2, s2);
    if (
      a !== undefined &&
      b !== undefined &&
      (hasCurrencyOrK || (a >= 100 && b >= 100)) &&
      constraints.minPrice === undefined &&
      constraints.maxPrice === undefined
    ) {
      constraints.minPrice = a;
      constraints.maxPrice = b;
      constraints.minExclusive = false;
      constraints.maxExclusive = false;
      return ' '.repeat(match.length);
    }
    return match;
  });

  const upperStrictRegex = new RegExp(
    `\\b(?:less\\s+than|strictly\\s+under|strictly\\s+below)\\s+${numToken}\\b`,
    'gi'
  );
  work = work.replace(upperStrictRegex, (match, n, s) => {
    const amount = parseInrAmount(n, s);
    if (amount !== undefined) {
      constraints.maxPrice = amount;
      constraints.maxExclusive = true;
    }
    return ' '.repeat(match.length);
  });

  const upperInclusiveRegex = new RegExp(
    `\\b(?:under|below|up\\s+to|upto|max(?:imum)?|at\\s+most|within|no\\s+more\\s+than|not\\s+over)\\s+${numToken}\\b`,
    'gi'
  );
  work = work.replace(upperInclusiveRegex, (match, n, s) => {
    const amount = parseInrAmount(n, s);
    if (amount !== undefined) {
      constraints.maxPrice = amount;
      constraints.maxExclusive = false;
    }
    return ' '.repeat(match.length);
  });

  const lowerStrictRegex = new RegExp(
    `\\b(?:more\\s+than|strictly\\s+over|strictly\\s+above)\\s+${numToken}\\b`,
    'gi'
  );
  work = work.replace(lowerStrictRegex, (match, n, s) => {
    const amount = parseInrAmount(n, s);
    if (amount !== undefined) {
      constraints.minPrice = amount;
      constraints.minExclusive = true;
    }
    return ' '.repeat(match.length);
  });

  const lowerInclusiveRegex = new RegExp(
    `\\b(?:over|above|min(?:imum)?|at\\s+least|starting\\s+at|no\\s+less\\s+than)\\s+${numToken}\\b`,
    'gi'
  );
  work = work.replace(lowerInclusiveRegex, (match, n, s) => {
    const amount = parseInrAmount(n, s);
    if (amount !== undefined) {
      constraints.minPrice = amount;
      constraints.minExclusive = false;
    }
    return ' '.repeat(match.length);
  });

  // 3. Garment type extraction (before masking blue-light phrases so blue-light-glasses still parses!).
  let garmentWork = work;
  const garmentPos: GarmentType[] = [];
  const garmentNeg: GarmentType[] = [];
  for (const entry of GARMENT_LEXICON) {
    const regex = new RegExp(entry.pattern.source, entry.pattern.flags);
    let m: RegExpExecArray | null;
    while ((m = regex.exec(garmentWork)) !== null) {
      if (isNegatedBefore(garmentWork, m.index)) {
        garmentNeg.push(...entry.types);
      } else {
        garmentPos.push(...entry.types);
      }
      garmentWork = maskSpan(garmentWork, m.index, m[0].length);
      regex.lastIndex = m.index + m[0].length;
    }
  }
  if (garmentPos.length > 0) constraints.garmentTypesAny = dedupe(garmentPos);
  if (garmentNeg.length > 0) constraints.excludedGarmentTypes = dedupe(garmentNeg);

  // 4. Mask non-variant colour phrases BEFORE colour extraction.
  // Distinguish product-level ("not available in black") from variant-level ("charcoal, not black").
  let colorWork = work;
  for (const pat of NON_VARIANT_COLOR_PHRASES) {
    colorWork = maskPattern(colorWork, pat);
  }
  const colorsPos: string[] = [];
  const colorsNegVariant: string[] = [];
  const colorsNegProduct: string[] = [];
  for (const entry of COLOR_LEXICON) {
    const regex = new RegExp(entry.pattern.source, entry.pattern.flags);
    let m: RegExpExecArray | null;
    while ((m = regex.exec(colorWork)) !== null) {
      if (isProductLevelColorNegatedBefore(colorWork, m.index)) {
        colorsNegProduct.push(entry.token);
      } else if (isNegatedBefore(colorWork, m.index)) {
        colorsNegVariant.push(entry.token);
      } else {
        colorsPos.push(entry.token);
      }
      colorWork = maskSpan(colorWork, m.index, m[0].length);
      regex.lastIndex = m.index + m[0].length;
    }
  }
  if (colorsPos.length > 0) constraints.colorsAny = dedupe(colorsPos);
  if (colorsNegVariant.length > 0) constraints.excludedColors = dedupe(colorsNegVariant);
  if (colorsNegProduct.length > 0) constraints.notAvailableInColors = dedupe(colorsNegProduct);

  // 5. Fit extraction (supports negations like "not oversized", OR vs AND for multiple fits).
  let fitWork = work;
  const fitsPosEntries: Array<{ fit: Fit; index: number; end: number }> = [];
  const fitsNeg: Fit[] = [];
  for (const entry of FIT_LEXICON) {
    const regex = new RegExp(entry.pattern.source, entry.pattern.flags);
    let m: RegExpExecArray | null;
    while ((m = regex.exec(fitWork)) !== null) {
      const negated = isNegatedBefore(fitWork, m.index);
      const afterText = fitWork.slice(m.index + m[0].length);
      const isCompoundOversizedTee =
        entry.fit === 'oversized' && !negated && /^\s+(?:t[- ]?shirts?|tees?)\b/i.test(afterText);
      if (negated) {
        fitsNeg.push(entry.fit);
      } else if (!isCompoundOversizedTee) {
        fitsPosEntries.push({ fit: entry.fit, index: m.index, end: m.index + m[0].length });
      }
      fitWork = maskSpan(fitWork, m.index, m[0].length);
      regex.lastIndex = m.index + m[0].length;
    }
  }
  if (fitsPosEntries.length > 0) {
    fitsPosEntries.sort((a, b) => a.index - b.index);
    const uniqueFits = dedupe(fitsPosEntries.map((e) => e.fit));
    if (uniqueFits.length === 1) {
      constraints.fitsAny = uniqueFits;
    } else {
      const hasDisjunction = fitsPosEntries.slice(1).some((entry, idx) => {
        const between = work.slice(fitsPosEntries[idx].end, entry.index);
        return /\b(?:or|either)\b|\//i.test(between);
      });
      if (hasDisjunction) {
        constraints.fitsAny = uniqueFits;
      } else {
        constraints.fitsAll = uniqueFits;
      }
    }
  }
  if (fitsNeg.length > 0) constraints.excludedFits = dedupe(fitsNeg);

  // 6. Gender extraction (exact equality only; never infers missing gender).
  const genderLexicon: Array<{ pattern: RegExp; gender: Gender }> = [
    { pattern: /\b(?:women's|womens|women|female|ladies)\b/gi, gender: 'women' },
    { pattern: /\b(?:men's|mens|men|male|gentlemen)\b/gi, gender: 'men' },
    { pattern: /\b(?:unisex|genderless)\b/gi, gender: 'unisex' },
  ];
  let genderWork = work;
  const gendersPos: Gender[] = [];
  const gendersNeg: Gender[] = [];
  for (const entry of genderLexicon) {
    const regex = new RegExp(entry.pattern.source, entry.pattern.flags);
    let m: RegExpExecArray | null;
    while ((m = regex.exec(genderWork)) !== null) {
      if (isNegatedBefore(genderWork, m.index)) {
        gendersNeg.push(entry.gender);
      } else {
        gendersPos.push(entry.gender);
      }
      genderWork = maskSpan(genderWork, m.index, m[0].length);
      regex.lastIndex = m.index + m[0].length;
    }
  }
  if (gendersPos.length > 0) constraints.gendersAny = dedupe(gendersPos);
  if (gendersNeg.length > 0) constraints.excludedGenders = dedupe(gendersNeg);

  // 7. Size extraction (ranges, numeric shoe sizes with or without system prefix, volume/frame/apparel sizes).
  const sizesFound: string[] = [];
  let sizeWork = work;

  // Size ranges like "50-100ml" or "50-55mm".
  sizeWork = sizeWork.replace(/\b(\d{2,3})\s*[-–]\s*(\d{2,3})\s*(ml|mm)\b/gi, (match, a, b, unit) => {
    sizesFound.push(normalizeSizeToken(`${a}${unit}`));
    sizesFound.push(normalizeSizeToken(`${b}${unit}`));
    return ' '.repeat(match.length);
  });

  // Prefixed numeric shoe sizes (never mapped/converted to letter sizes).
  sizeWork = sizeWork.replace(/\b(uk|us|eu|ind)\s*(\d{1,2}(?:\.\d)?)\b/gi, (match, sys, num) => {
    sizesFound.push(normalizeSizeToken(`${sys} ${num}`));
    return ' '.repeat(match.length);
  });

  // Plain numeric shoe/garment sizes like "size 42" or "size 9".
  sizeWork = sizeWork.replace(/\b(?:size|sz)\s*(?:is\s*)?(\d{1,2}(?:\.\d)?)\b/gi, (match, num) => {
    sizesFound.push(normalizeSizeToken(`size ${num}`));
    return ' '.repeat(match.length);
  });

  // Unambiguous volume / frame / case / apparel tokens.
  sizeWork = sizeWork.replace(/\b(\d{2,3}\s*ml|\d{2}\s*mm|one\s+size|xxxl|xxl|xl|xs)\b/gi, (match) => {
    sizesFound.push(normalizeSizeToken(match));
    return ' '.repeat(match.length);
  });

  // Contextual single-letter sizes (require explicit size context).
  const singleSizeListRegex =
    /\b(?:size|sz)\s*(?:is\s*)?([sml])(?:\s*(?:,|or|\/)\s*(xs|s|m|l|xl|xxl))?\b/gi;
  sizeWork = sizeWork.replace(singleSizeListRegex, (match, s1, s2) => {
    sizesFound.push(normalizeSizeToken(s1));
    if (s2) sizesFound.push(normalizeSizeToken(s2));
    return ' '.repeat(match.length);
  });

  const inSingleSizeRegex = /\bin\s+(?:a\s+)?([sml])\b(?:\s+or\s+([sml]|xs|xl|xxl))?(?=\s|$|[,.?!])/gi;
  sizeWork.replace(inSingleSizeRegex, (match, s1, s2) => {
    sizesFound.push(normalizeSizeToken(s1));
    if (s2) sizesFound.push(normalizeSizeToken(s2));
    return ' '.repeat(match.length);
  });

  const trailingSizeRegex = /\b([sml])\s+size\b/gi;
  sizeWork.replace(trailingSizeRegex, (match, s1) => {
    sizesFound.push(normalizeSizeToken(s1));
    return ' '.repeat(match.length);
  });

  if (sizesFound.length > 0) constraints.sizesAny = dedupe(sizesFound);

  // 8. Detect contradictions inside this message.
  detectConflicts(constraints);
  return constraints;
}

function detectConflicts(c: ExplicitConstraints): void {
  if (c.minPrice !== undefined && c.maxPrice !== undefined) {
    if (
      c.minPrice > c.maxPrice ||
      (c.minPrice === c.maxPrice && (c.minExclusive || c.maxExclusive))
    ) {
      c.conflict = `Conflicting price range: minimum ₹${c.minPrice.toLocaleString('en-IN')} and maximum ₹${c.maxPrice.toLocaleString('en-IN')}.`;
      return;
    }
  }
  if (c.fitsAny && c.excludedFits) {
    const remaining = c.fitsAny.filter((f) => !c.excludedFits!.includes(f));
    if (remaining.length === 0) {
      c.conflict = `Conflicting fit requirements: requested "${c.fitsAny.join('" or "')}" while excluding "${c.excludedFits.join('", "')}".`;
      return;
    }
  }
  if (c.fitsAll && c.excludedFits) {
    const violated = c.fitsAll.find((f) => c.excludedFits!.includes(f));
    if (violated) {
      c.conflict = `Conflicting fit requirements: requested "${violated}" while excluding "${violated}".`;
      return;
    }
  }
  if (
    c.garmentTypesAny &&
    c.garmentTypesAny.length > 0 &&
    c.garmentTypesAny.every((t) => t === 'oversized-tshirt') &&
    c.excludedFits?.includes('oversized')
  ) {
    c.conflict = 'Conflicting requirements: requested an oversized T-shirt while excluding oversized fit.';
    return;
  }
  if (c.gendersAny && c.excludedGenders) {
    const remaining = c.gendersAny.filter((g) => !c.excludedGenders!.includes(g));
    if (remaining.length === 0) {
      c.conflict = `Conflicting gender requirements: requested "${c.gendersAny.join('" or "')}" while excluding "${c.excludedGenders.join('", "')}".`;
      return;
    }
  }
  if (c.colorsAny && c.excludedColors) {
    const remaining = c.colorsAny.filter((col) => !c.excludedColors!.includes(col));
    if (remaining.length === 0) {
      c.conflict = `Conflicting colour requirements: requested "${c.colorsAny.join('" or "')}" while excluding "${c.excludedColors.join('", "')}".`;
      return;
    }
  }
  if (c.colorsAny && c.notAvailableInColors) {
    const remaining = c.colorsAny.filter((col) => !c.notAvailableInColors!.includes(col));
    if (remaining.length === 0) {
      c.conflict = `Conflicting colour requirements: requested "${c.colorsAny.join('" or "')}" while excluding products available in "${c.notAvailableInColors.join('", "')}".`;
      return;
    }
  }
  if (c.garmentTypesAny && c.excludedGarmentTypes) {
    const remaining = c.garmentTypesAny.filter((t) => !c.excludedGarmentTypes!.includes(t));
    if (remaining.length === 0) {
      c.conflict = 'Conflicting product-type requirements.';
    }
  }
}

function mergeConstraintFacet(base: ExplicitConstraints, next: ExplicitConstraints): ExplicitConstraints {
  const merged: ExplicitConstraints = {
    ...base,
    ambiguousNotes: dedupe([...base.ambiguousNotes, ...next.ambiguousNotes]),
  };
  delete merged.conflict;

  if (next.minPrice !== undefined) {
    merged.minPrice = next.minPrice;
    merged.minExclusive = next.minExclusive;
  }
  if (next.maxPrice !== undefined) {
    merged.maxPrice = next.maxPrice;
    merged.maxExclusive = next.maxExclusive;
  }
  if (next.colorsAny) merged.colorsAny = next.colorsAny;
  if (next.excludedColors) {
    merged.excludedColors = dedupe([...(merged.excludedColors ?? []), ...next.excludedColors]);
  }
  if (next.notAvailableInColors) {
    merged.notAvailableInColors = dedupe([
      ...(merged.notAvailableInColors ?? []),
      ...next.notAvailableInColors,
    ]);
  }
  if (next.sizesAny) merged.sizesAny = next.sizesAny;
  if (next.gendersAny) merged.gendersAny = next.gendersAny;
  if (next.excludedGenders) {
    merged.excludedGenders = dedupe([...(merged.excludedGenders ?? []), ...next.excludedGenders]);
  }
  if (next.fitsAny) {
    merged.fitsAny = next.fitsAny;
    delete merged.fitsAll;
  }
  if (next.fitsAll) {
    merged.fitsAll = next.fitsAll;
    delete merged.fitsAny;
  }
  if (next.excludedFits) {
    merged.excludedFits = dedupe([...(merged.excludedFits ?? []), ...next.excludedFits]);
  }
  if (next.garmentTypesAny) merged.garmentTypesAny = next.garmentTypesAny;
  if (next.excludedGarmentTypes) {
    merged.excludedGarmentTypes = dedupe([
      ...(merged.excludedGarmentTypes ?? []),
      ...next.excludedGarmentTypes,
    ]);
  }
  detectConflicts(merged);
  return merged;
}

function hasAnyCategoryOrFitChange(c: ExplicitConstraints): boolean {
  return Boolean(c.garmentTypesAny && c.garmentTypesAny.length > 0);
}

function hasAnyStrictField(c: ExplicitConstraints): boolean {
  return Boolean(
    c.minPrice !== undefined ||
      c.maxPrice !== undefined ||
      c.colorsAny?.length ||
      c.excludedColors?.length ||
      c.notAvailableInColors?.length ||
      c.sizesAny?.length ||
      c.gendersAny?.length ||
      c.excludedGenders?.length ||
      c.fitsAny?.length ||
      c.fitsAll?.length ||
      c.excludedFits?.length ||
      c.garmentTypesAny?.length ||
      c.excludedGarmentTypes?.length
  );
}

function isPureRefinement(message: string, parsed: ExplicitConstraints): boolean {
  if (hasAnyCategoryOrFitChange(parsed)) return false;
  if (hasAnyStrictField(parsed)) return true;
  return FOLLOW_UP_CUE_PATTERN.test(message);
}

function sanitizeUserHistoryMessages(rawHistory: unknown): string[] {
  if (!Array.isArray(rawHistory) || rawHistory.length === 0) return [];
  const validTurns: Array<{ role: 'user' | 'assistant'; text: string }> = [];
  for (const entry of rawHistory) {
    if (!entry || typeof entry !== 'object') continue;
    const role = (entry as { role?: unknown }).role;
    const rawText = (entry as { text?: unknown }).text;
    if (role !== 'user' && role !== 'assistant') continue;
    if (typeof rawText !== 'string') continue;
    const text = rawText.trim().slice(0, MAX_MESSAGE_LENGTH);
    if (!text) continue;
    validTurns.push({ role, text });
  }
  const bounded = validTurns.slice(-MAX_HISTORY_TURNS);
  while (bounded.length > 0 && bounded[0].role !== 'user') bounded.shift();
  return bounded.filter((t) => t.role === 'user').map((t) => t.text);
}

export function extractConstraints(message: string, rawHistory: unknown = []): ExplicitConstraints {
  const trimmed = message.trim().slice(0, MAX_MESSAGE_LENGTH);

  // Policy/order/shipping questions and similarity/alternative/comparison queries
  // must never inherit stale filters or lock onto a single referenced SKU.
  if (POLICY_OR_SUPPORT_PATTERN.test(trimmed)) {
    return {
      ambiguousNotes: ['Support or policy question; no product filter applied.'],
    };
  }
  if (NON_FILTER_INTENT_PATTERN.test(trimmed)) {
    return {
      ambiguousNotes: ['Comparison, similarity, or alternative request; no strict filter locked.'],
    };
  }

  const current = extractSingleMessageConstraints(trimmed);

  if (RESET_PATTERN.test(trimmed)) {
    return { ...current, resetApplied: true };
  }

  const userHistory = sanitizeUserHistoryMessages(rawHistory);
  // Avoid duplicating the current message if the caller already appended it to history.
  if (userHistory.length > 0 && userHistory[userHistory.length - 1] === trimmed) {
    userHistory.pop();
  }

  if (userHistory.length === 0) {
    return current;
  }

  const explicitFollowUp =
    isPureRefinement(trimmed, current) ||
    /\b(?:same|those|them|these|only\s+(?:in|under|below|over|above|between|size|for|not)|keep\s+the)\b/i.test(
      trimmed
    );

  // If the current turn introduces a new garment category without explicit follow-up cues,
  // reset prior constraints so old budgets/genders never leak into unrelated searches.
  if (hasAnyCategoryOrFitChange(current) && !/\b(?:also|same|keep\s+the)\b/i.test(trimmed)) {
    return { ...current, resetApplied: true };
  }

  if (!explicitFollowUp) {
    return current;
  }

  // Reconstruct active base constraints from the bounded history, stopping at resets or category shifts.
  const chain: ExplicitConstraints[] = [];
  let activeGarmentTypes: GarmentType[] | undefined;
  for (let i = userHistory.length - 1; i >= 0; i--) {
    const prevText = userHistory[i];
    if (RESET_PATTERN.test(prevText)) {
      const afterReset = extractSingleMessageConstraints(prevText);
      chain.unshift(afterReset);
      break;
    }
    const prev = extractSingleMessageConstraints(prevText);
    if (prev.conflict) {
      // Do not inherit from an ambiguous/conflicting prior turn.
      break;
    }
    if (prev.garmentTypesAny?.length) {
      if (
        activeGarmentTypes &&
        !prev.garmentTypesAny.some((t) => activeGarmentTypes!.includes(t))
      ) {
        break;
      }
      activeGarmentTypes = prev.garmentTypesAny;
    }
    chain.unshift(prev);
    if (prev.garmentTypesAny?.length) {
      // Stop once we reach the defining base product query for this refinement chain.
      break;
    }
  }

  if (chain.length === 0) {
    return current;
  }

  let merged: ExplicitConstraints = { ambiguousNotes: [] };
  for (const step of chain) {
    merged = mergeConstraintFacet(merged, step);
  }
  merged = mergeConstraintFacet(merged, current);
  merged.isFollowUp = true;
  return merged;
}

export function hasStrictConstraints(constraints: ExplicitConstraints): boolean {
  return hasAnyStrictField(constraints) || Boolean(constraints.conflict);
}

function getConstraintFailureReasons(
  product: ProductMetadata,
  constraints: ExplicitConstraints
): string[] {
  if (constraints.conflict) return ['conflict'];
  const reasons: string[] = [];

  if (constraints.minPrice !== undefined) {
    const pass = constraints.minExclusive
      ? product.price > constraints.minPrice
      : product.price >= constraints.minPrice;
    if (!pass) reasons.push(`price:${product.price}`);
  }
  if (constraints.maxPrice !== undefined) {
    const pass = constraints.maxExclusive
      ? product.price < constraints.maxPrice
      : product.price <= constraints.maxPrice;
    if (!pass) reasons.push(`price:${product.price}`);
  }

  // Product-level colour exclusion ("not available in black"): reject product if ANY variant matches.
  if (constraints.notAvailableInColors && constraints.notAvailableInColors.length > 0) {
    if (
      product.colors &&
      constraints.notAvailableInColors.some((col) => productMatchesColorToken(product, col))
    ) {
      reasons.push('not-available-color');
    }
  }

  // Variant-level colour matching ("charcoal, not black" or "any colour except black"):
  // require at least one available variant that matches colorsAny (if set) AND does not match excludedColors.
  if (
    (constraints.colorsAny && constraints.colorsAny.length > 0) ||
    (constraints.excludedColors && constraints.excludedColors.length > 0)
  ) {
    if (!product.colors || product.colors.length === 0) {
      reasons.push('missing-colors');
    } else {
      const hasMatchingVariant = product.colors.some((color) => {
        const matchesPos =
          !constraints.colorsAny ||
          constraints.colorsAny.length === 0 ||
          constraints.colorsAny.some((col) => colorOptionMatchesToken(color, col));
        const matchesExcluded =
          constraints.excludedColors &&
          constraints.excludedColors.length > 0 &&
          constraints.excludedColors.some((col) => colorOptionMatchesToken(color, col));
        return matchesPos && !matchesExcluded;
      });
      if (!hasMatchingVariant) {
        reasons.push(
          constraints.colorsAny && constraints.colorsAny.length > 0 ? 'color' : 'excluded-color'
        );
      }
    }
  }

  if (constraints.sizesAny && constraints.sizesAny.length > 0) {
    if (!product.sizes || product.sizes.length === 0) {
      reasons.push('missing-sizes');
    } else {
      const normalizedAvailable = new Set(product.sizes.map((s) => normalizeSizeToken(s)));
      if (!constraints.sizesAny.some((s) => normalizedAvailable.has(normalizeSizeToken(s)))) {
        reasons.push('size');
      }
    }
  }

  if (constraints.gendersAny && constraints.gendersAny.length > 0) {
    if (!product.gender || !constraints.gendersAny.includes(product.gender)) {
      reasons.push(product.gender ? 'gender' : 'missing-gender');
    }
  }
  if (constraints.excludedGenders && constraints.excludedGenders.length > 0) {
    if (product.gender && constraints.excludedGenders.includes(product.gender)) {
      reasons.push('excluded-gender');
    }
  }

  if (constraints.fitsAny && constraints.fitsAny.length > 0) {
    if (!product.fit || !constraints.fitsAny.includes(product.fit)) {
      reasons.push(product.fit ? 'fit' : 'missing-fit');
    }
  }
  if (constraints.fitsAll && constraints.fitsAll.length > 0) {
    const matchesAll = constraints.fitsAll.every((reqFit) => {
      if (reqFit === 'oversized') {
        return product.fit === 'oversized' || product.garmentType === 'oversized-tshirt';
      }
      return product.fit === reqFit;
    });
    if (!matchesAll) {
      reasons.push(product.fit ? 'fit' : 'missing-fit');
    }
  }
  if (constraints.excludedFits && constraints.excludedFits.length > 0) {
    const isOversizedExcluded =
      constraints.excludedFits.includes('oversized') &&
      (product.fit === 'oversized' || product.garmentType === 'oversized-tshirt');
    const isOtherExcluded =
      product.fit !== undefined && constraints.excludedFits.includes(product.fit);
    if (isOversizedExcluded || isOtherExcluded) {
      reasons.push('excluded-fit');
    }
  }

  if (constraints.garmentTypesAny && constraints.garmentTypesAny.length > 0) {
    if (!product.garmentType || !constraints.garmentTypesAny.includes(product.garmentType)) {
      reasons.push(product.garmentType ? 'garment-type' : 'missing-garment-type');
    }
  }
  if (constraints.excludedGarmentTypes && constraints.excludedGarmentTypes.length > 0) {
    if (product.garmentType && constraints.excludedGarmentTypes.includes(product.garmentType)) {
      reasons.push('excluded-garment-type');
    }
  }

  return reasons;
}

export function matchesConstraints(
  product: ProductMetadata,
  constraints: ExplicitConstraints
): boolean {
  if (product.testingOnly) return false;
  return getConstraintFailureReasons(product, constraints).length === 0;
}

export function formatNoMatchReply(constraints: ExplicitConstraints): string {
  if (constraints.conflict) {
    return `${constraints.conflict} Please clarify which preference you would like to keep.`;
  }

  const parts: string[] = [];
  if (constraints.gendersAny?.length) parts.push(`gender: ${constraints.gendersAny.join(' or ')}`);
  if (constraints.garmentTypesAny?.length) {
    parts.push(`type: ${constraints.garmentTypesAny.join(' or ')}`);
  }
  if (constraints.fitsAny?.length) parts.push(`fit: ${constraints.fitsAny.join(' or ')}`);
  if (constraints.fitsAll?.length) parts.push(`fit: ${constraints.fitsAll.join(' and ')}`);
  if (constraints.excludedFits?.length) {
    parts.push(`excluding fit: ${constraints.excludedFits.join(', ')}`);
  }
  if (constraints.colorsAny?.length) parts.push(`colour: ${constraints.colorsAny.join(' or ')}`);
  if (constraints.excludedColors?.length) {
    parts.push(`other than colour: ${constraints.excludedColors.join(', ')}`);
  }
  if (constraints.notAvailableInColors?.length) {
    parts.push(`not available in: ${constraints.notAvailableInColors.join(', ')}`);
  }
  if (constraints.sizesAny?.length) parts.push(`size: ${constraints.sizesAny.join(' or ')}`);
  if (constraints.minPrice !== undefined) {
    const op = constraints.minExclusive ? 'more than' : 'at least';
    parts.push(`price ${op} ₹${constraints.minPrice.toLocaleString('en-IN')}`);
  }
  if (constraints.maxPrice !== undefined) {
    const op = constraints.maxExclusive ? 'less than' : 'up to';
    parts.push(`price ${op} ₹${constraints.maxPrice.toLocaleString('en-IN')}`);
  }

  if (parts.length === 0) {
    return 'No regular URBAN THREAD pieces match your request right now.';
  }
  return `No regular URBAN THREAD pieces match all of your requirements (${parts.join('; ')}). Please try relaxing one of these filters.`;
}

export function validateRecommendedSlugs(
  rawSlugs: unknown,
  constraints: ExplicitConstraints = { ambiguousNotes: [] },
  catalog: ProductMetadata[] = REGULAR_PRODUCTS
): SlugValidationResult {
  const validSlugs: string[] = [];
  const strippedSlugs: string[] = [];
  const strippedReasons: Record<string, string[]> = {};

  if (!Array.isArray(rawSlugs)) {
    return { validSlugs, strippedSlugs, strippedReasons };
  }

  const catalogBySlug =
    catalog === REGULAR_PRODUCTS
      ? REGULAR_PRODUCT_BY_SLUG
      : new Map(catalog.filter((p) => !p.testingOnly).map((p) => [p.slug, p]));
  const seen = new Set<string>();
  const enforceConstraints = hasStrictConstraints(constraints);

  for (const candidate of rawSlugs) {
    if (typeof candidate !== 'string') {
      continue;
    }
    if (seen.has(candidate)) {
      strippedSlugs.push(candidate);
      strippedReasons[candidate] = ['duplicate'];
      continue;
    }
    seen.add(candidate);

    const product = catalogBySlug.get(candidate);
    if (!product || product.testingOnly) {
      strippedSlugs.push(candidate);
      strippedReasons[candidate] = [product?.testingOnly ? 'testing-only' : 'invalid-slug'];
      continue;
    }

    if (enforceConstraints) {
      const reasons = getConstraintFailureReasons(product, constraints);
      if (reasons.length > 0) {
        strippedSlugs.push(candidate);
        strippedReasons[candidate] = reasons;
        continue;
      }
    }

    if (validSlugs.length >= 3) {
      strippedSlugs.push(candidate);
      strippedReasons[candidate] = ['exceeds-max-3'];
      continue;
    }

    validSlugs.push(candidate);
  }

  return { validSlugs, strippedSlugs, strippedReasons };
}

app.post('/api/assistant', async (req, res) => {
  const message =
    typeof req.body?.message === 'string'
      ? req.body.message.trim().slice(0, MAX_MESSAGE_LENGTH)
      : '';
  if (!message) {
    res.status(400).json({ error: 'Message is required.' });
    return;
  }

  if (!ai) {
    res.status(503).json({ error: 'Assistant service unavailable.' });
    return;
  }

  const conversationInput = buildConversationInput(req.body?.history, message);

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      system_instruction:
        'You are THREAD AI, the concise, refined personal shopping assistant for URBAN THREAD, a contemporary editorial fashion house. ' +
        'All prices are in INR (₹). Complimentary express shipping applies on orders over ₹15,000, and returns are accepted within 30 days. ' +
        'Orders can be tracked in My Account under Order History. ' +
        'Use the recent conversation history to resolve follow-up references naturally (such as "it", "this", or "that shirt"). ' +
        'Never invent products, availability, colours, sizes, or prices outside the provided catalog. Recommend up to 3 relevant slugs from this catalog:\n' +
        JSON.stringify(CATALOG_SUMMARY),
      input: conversationInput,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            reply: { type: 'string', description: 'Concise, editorial styling response in 1-3 sentences.' },
            slugs: {
              type: 'array',
              items: { type: 'string' },
              description: 'Up to 3 exact product slugs from the catalog.',
            },
          },
          required: ['reply', 'slugs'],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text || '{}') as {
      reply?: string;
      slugs?: unknown;
    };
    const sanitizedSlugs: string[] = [];
    if (Array.isArray(parsed.slugs)) {
      const seen = new Set<string>();
      for (const candidate of parsed.slugs) {
        if (typeof candidate !== 'string' || !VALID_SLUGS.has(candidate) || seen.has(candidate)) {
          continue;
        }
        seen.add(candidate);
        sanitizedSlugs.push(candidate);
        if (sanitizedSlugs.length === 3) break;
      }
    }
    res.json({
      reply: parsed.reply ?? 'Here are curated pieces from the URBAN THREAD collection.',
      slugs: sanitizedSlugs,
    });
  } catch (err) {
    console.error('Assistant error:', err);
    res.status(500).json({ error: 'Unable to generate recommendation right now.' });
  }
});

const isProd = process.env.NODE_ENV === 'production';

async function start() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`URBAN THREAD server running on http://localhost:${port}`);
  });
}

function resolveRealPath(filePath: string): string {
  try {
    return fs.realpathSync(filePath);
  } catch {
    return path.resolve(filePath);
  }
}

const isMainModule =
  typeof process.argv[1] === 'string' &&
  resolveRealPath(process.argv[1]) === resolveRealPath(__filename);

if (isMainModule) {
  start();
}
