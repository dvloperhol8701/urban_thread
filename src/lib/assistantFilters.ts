import type {
  DepartmentKey,
  Fit,
  GarmentType,
  Gender,
  ProductMetadata,
} from '../data/catalogMetadata.ts';

export const MAX_HISTORY_TURNS = 10;
export const MAX_MESSAGE_LENGTH = 1000;
export const MAX_REPLY_LENGTH = 4000;

export type AssistantIntent =
  | 'general-knowledge'
  | 'fashion-education'
  | 'store-support'
  | 'product-discovery'
  | 'reset';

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
  departmentsAny?: DepartmentKey[];
  categoriesAny?: ProductMetadata['category'][];
  unsupportedGarmentTerms?: string[];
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

export interface HistoryTurnInput {
  role: 'user' | 'assistant';
  text: string;
  productSlugs?: string[];
}

export const CONSTRAINT_FAILURE_REASONS = new Set([
  'conflict',
  'not-available-color',
  'missing-colors',
  'color',
  'excluded-color',
  'missing-sizes',
  'size',
  'gender',
  'missing-gender',
  'excluded-gender',
  'fit',
  'missing-fit',
  'excluded-fit',
  'garment-type',
  'missing-garment-type',
  'excluded-garment-type',
  'department',
  'category',
  'unsupported-garment-type',
]);

export function isConstraintRejectionReason(reason: string): boolean {
  return CONSTRAINT_FAILURE_REASONS.has(reason) || reason.startsWith('price:');
}

const NON_VARIANT_COLOR_PHRASES: RegExp[] = [
  /\bblue[- ]light(?:\s+(?:filtering|optical|blocking))?(?:\s+(?:glasses|eyewear|frames?|lenses?))?\b/gi,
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
  { pattern: /\boversized\s+(?:t[- ]?shirts?|tshirts?|tees?)\b/gi, types: ['oversized-tshirt'] },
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
  { pattern: /\bouterwear\b/gi, types: ['overcoat', 'trench-coat', 'blazer'] },
  { pattern: /\b(?:crewneck\s+sweaters?|crewnecks?|sweaters?|knitwear)\b/gi, types: ['crewneck-sweater'] },
  { pattern: /\bblazers?\b/gi, types: ['blazer'] },
  { pattern: /\b(?:pleated\s+)?(?:trousers?|pants?)\b/gi, types: ['pleated-trousers'] },
  { pattern: /\baviator\s+sunglasses\b/gi, types: ['aviator-sunglasses'] },
  { pattern: /\baviators?\b/gi, types: ['aviator-sunglasses'] },
  {
    pattern: /\bblue[- ]light\s+(?:optical\s+)?(?:glasses|eyewear|frames?)\b/gi,
    types: ['blue-light-glasses'],
  },
  { pattern: /\bsunglasses\b/gi, types: ['sunglasses', 'aviator-sunglasses'] },
  {
    pattern: /\b(?:eyewear|glasses|spectacles|optical\s+frames?)\b/gi,
    types: ['aviator-sunglasses', 'sunglasses', 'blue-light-glasses'],
  },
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

const UNSUPPORTED_GARMENT_PATTERN = /\bjackets?\b/gi;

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

export const RESET_ONLY_PATTERN =
  /^\s*(?:please\s+)?(?:start\s+over|reset(?:\s+(?:filters?|preferences?|search|chat|everything))?|new\s+search|clear\s+(?:all\s+)?(?:filters?|preferences?|search)|forget\s+(?:that|previous|(?:my\s+)?(?:previous\s+)?(?:filters?|preferences?)))\s*[.!?]?\s*$/i;

export const POLICY_OR_SUPPORT_PATTERN =
  /\b(track(?:\s+my)?\s+order|order\s+(?:history|status|tracking|number)|my\s+orders?|check\s+my\s+order|where\s+is\s+my\s+order|cancel(?:\s+(?:my|an|the))?\s+order|cancellation|shipping|delivery|international\s+shipping|ship\s+(?:internationally|overseas|abroad|worldwide)|return\s+policy|returns?|refunds?|exchanges?|cod|cash\s+on\s+delivery|online\s+payments?|pay\s+online|payment\s+methods?|how\s+(?:do|can)\s+i\s+(?:pay|place|order|track|return|cancel|checkout|sign\s*up|register|log\s*in|sign\s*in)|how\s+to\s+(?:pay|place|order|track|return|cancel|checkout|sign\s*up|register|log\s*in|sign\s*in)|can\s+i\s+pay|pay\s+(?:by|with|via)\s+(?:card|upi|net\s*banking|wallet)|accept\s+(?:card|upi|cod|online\s+payment)|credit\s+card|debit\s+card|upi|razorpay|tax(?:es)?|gst|sign\s*up|register(?:\s+an?\s+account)?|create\s+(?:an?\s+)?account|log\s*in|sign\s*in|forgot\s+(?:my\s+)?password|reset\s+(?:my\s+)?password)\b/i;

const SHOPPING_REQUEST_PATTERN =
  /\b(recommend|suggest|show\s+me|find|looking\s+for|search\s+for|do\s+you\s+(?:have|carry|sell|stock)|buy|shop|available|in\s+stock|options?\s+for|piece|pieces|under\s|below\s|over\s|above\s|between\s+(?:₹|rs\.?|inr)?\s*\d|max(?:imum)?\s|min(?:imum)?\s|up\s+to\s|less\s+than\s|more\s+than\s|₹|rs\.?\s*\d|inr\s*\d|size\s+(?:xs|s|m|l|xl|xxl|\d+)|in\s+(?:xs|s|m|l|xl|xxl)\b|ones?\s+instead|only\s+in\b|instead\b|matching\s+accessories|outfit\s+for\s+me)\b/i;

const HEDGED_BUDGET_PATTERN =
  /\b(?:around|roughly|about|approx(?:imately)?|near)\s*(?:₹|rs\.?\s*|inr\s*)?[\d,]+(?:\.\d+)?\s*k?\b|\b(?:preferably|ideally|maybe)\s+(?:under|below|less\s+than|over|above|more\s+than|up\s+to|upto|max(?:imum)?|min(?:imum)?|at\s+most|at\s+least)?\s*(?:₹|rs\.?\s*|inr\s*)?[\d,]+(?:\.\d+)?\s*k?\b/i;

const DEFINITIONAL_QUESTION_PATTERN =
  /^\s*(?:what\s+(?:is|are|was|were|does|colou?rs?|should\s+i\s+wear)|who\s+(?:is|are|was|were|invented|wrote|created|discovered|founded)|when\s+(?:did|was|is|are)|where\s+(?:is|are|was|were|can)|why\s+(?:is|are|do|does|did)|how\s+(?:do\s+i|should\s+i|can\s+i|to|does|do|is|are|did|many|much|long|far)|which\s+(?:is|are|one|was)|explain|define|describe|summarize|summarise|compare|calculate|solve|convert|translate|brainstorm|help\s+me\s+plan|tell\s+me\s+(?:about|more)|give\s+me\s+(?:a|an|some|two|three|four|five)\s+(?:simple\s+|quick\s+|brief\s+|real[- ]world\s+)?examples?|difference\s+between|what'?s\s+the\s+difference\s+between|can\s+you\s+(?:explain|compare|describe|summarize|give)|meaning\s+of|tips\s+for|best\s+fabrics?\s+for|guide\s+to)\b/i;

const FASHION_EDUCATION_TERM_PATTERN =
  /\b(smart\s+casual|business\s+casual|smart\s+formal|business\s+formal|formal\s+wear|office\s+wear|casual\s+wear|office\s+(?:meeting|outfit|attire|look)|dress\s+code|oxford\s+shirt|oxford\s+cloth|slim\s+fit|regular\s+fit|relaxed\s+fit|oversized\s+fit|boxy\s+fit|tailored\s+fit|drop[- ]shoulder|wide[- ]leg|cotton|linen|wool|merino|cashmere|gabardine|suede|leather|calfskin|goodyear\s+welt(?:ed)?|blake[- ]stitched|pleated\s+trousers?|trench\s+coat|overcoat|blazer|crewneck|chelsea\s+boots?|penny\s+loafers?|eau\s+de\s+parfum|eau\s+de\s+toilette|extrait\s+de\s+parfum|body\s+mist|edp|edt|mazzucchelli|acetate|beta[- ]titanium|gsm|fabric\s+weight|breathab(?:le|ility)|combed\s+cotton|style\s+(?:a|an|the)|styling|wear\s+(?:a|an|the|to)|silhouette|minimalist\s+wardrobe|wardrobe|layering|summer\s+outfits?|winter\s+outfits?|weekend\s+outfits?|outfit\s+(?:ideas?|examples?)|build(?:ing)?\s+(?:a|an)\s+(?:summer|winter|office|weekend|smart\s+casual|formal|minimalist)\s+(?:outfit|look|wardrobe)|fabric|weave|collar|lapel|fit\s+guide|white\s+shirt|t[- ]shirt|shirt|trousers|boots|loafers|suit|fashion|outfit|care\s+for|wash(?:ing)?|shrinkage|store\s+(?:wool|cashmere|leather|garments?|clothes|knitwear|suits?)|garment\s+care|shoes?\s+and\s+belts?|belts?\s+and\s+shoes?)\b/i;

const STYLING_ADVICE_PATTERN =
  /\b(?:what\s+colou?rs?\s+(?:go|goes|pair|pairs|match|matches|work|works)\s+with|how\s+(?:do\s+i|should\s+i|can\s+i|to)\s+(?:dress|style|wear|pair|match|care|wash|store|maintain|prevent|build)|how\s+to\s+prevent\s+shrinkage|what\s+should\s+i\s+wear|tips\s+for\s+building|outfit\s+(?:ideas?|examples?)|would\s+(?:a|an|the|navy|black|charcoal|beige|white|grey|gray|olive|brown|light[- ]blue)?\s*(?:[\w-]+\s+){0,3}(?:work|pair|match|fit|go)\b|can\s+i\s+wear\b|is\s+(?:it|this|that)\s+appropriate\s+for|matching\s+shoes\s+(?:and|with)\s+belts?|matching\s+shirts?\s+(?:and|with)\s+trousers?|black\s+and\s+white\s+combinat|best\s+fabrics?\s+for)\b/i;

const FASHION_FOLLOW_UP_PATTERN =
  /\b(?:outfit\s+examples?|would\s+.+\s+work|what\s+shoes\s+go|what\s+colou?rs?\s+work|can\s+i\s+wear|pair\s+with\s+(?:it|that|them|those)|go\s+with\s+(?:it|that|them|those)|style\s+(?:it|that|them|those)|wear\s+(?:it|that|them|those))\b/i;

const NON_FILTER_INTENT_PATTERN =
  /\b(compare|comparison|versus|vs\.?|which\s+is\s+better|similar\s+to|like\s+this|like\s+that|alternatives?\s+to|cheaper\s+alternative|comparable\s+to)\b/i;

const FOLLOW_UP_CUE_PATTERN =
  /\b(only\s+(?:in|under|below|over|above|between|size|for|men|women|unisex|not)|instead|same|those|them|these|narrow|filter|make\s+it|keep\s+the|in\s+(?:size\s+)?(?:xs|s|m|l|xl|xxl|\d+ml|\d+mm)|under\s|below\s|over\s|above\s|between\s|max(?:imum)?\s|min(?:imum)?\s|up\s+to\s|less\s+than\s|more\s+than\s|not\s+(?:oversized|relaxed|boxy|tailored|wide[- ]?leg|drop(?:ped)?[- ]?shoulder|available\s+in|under|below|less\s+than|more\s+than))\b/i;

const EXPLICIT_SHOPPING_ACTION_PATTERN =
  /\b(recommend|suggest|show\s+me|find|looking\s+for|search\s+for|do\s+you\s+(?:have|carry|sell|stock)|buy|shop|available|in\s+stock|under\s|below\s|over\s|above\s|between\s+(?:₹|rs\.?|inr)?\s*\d|₹|rs\.?\s*\d|inr\s*\d)\b/i;

export const VERIFIED_STORE_POLICY =
  'Verified URBAN THREAD store policies (never invent policies outside these): ' +
  '1) Cash on Delivery (COD) is currently the only supported payment method, with payment status "Pending (Cash on Delivery)". ' +
  '2) Online payments (Card and UPI) are temporarily unavailable. ' +
  '3) Free shipping on orders of ₹15,000 or more. Any shipping charges below ₹15,000 are not specified—direct customers to checkout or store support. ' +
  '4) Checkout applies 8% tax to the order subtotal. Product prices do not indicate tax included. ' +
  '5) Unworn pieces may be returned within 30 days with a pre-paid label. ' +
  '6) Customers can track their orders anytime in My Account under Order History. ' +
  '7) You do NOT have access to individual customer accounts, orders, or fulfilment status—never claim to have checked or cancelled an order. ' +
  '8) Do not invent delivery timelines, cancellation eligibility, or international shipping availability; direct customers to store support or Order History.';

function getPriorTopicIntent(
  currentMessage: string,
  rawHistory: unknown
): Exclude<AssistantIntent, 'reset' | 'store-support'> | null {
  const userTurns = sanitizeUserHistoryMessages(rawHistory);
  if (userTurns.length > 0 && userTurns[userTurns.length - 1] === currentMessage) {
    userTurns.pop();
  }
  if (userTurns.length === 0) return null;

  for (let i = userTurns.length - 1; i >= 0; i--) {
    const prev = userTurns[i];
    if (RESET_ONLY_PATTERN.test(prev) || RESET_PATTERN.test(prev)) {
      return null;
    }
    const prevIntent = classifyAssistantIntent(prev);
    if (prevIntent === 'store-support' || prevIntent === 'reset') {
      continue;
    }
    return prevIntent;
  }
  return null;
}

export function classifyAssistantIntent(
  message: string,
  rawHistory?: unknown
): AssistantIntent {
  const trimmed = message.trim().slice(0, MAX_MESSAGE_LENGTH);
  if (!trimmed) return 'general-knowledge';
  if (RESET_ONLY_PATTERN.test(trimmed)) return 'reset';

  if (POLICY_OR_SUPPORT_PATTERN.test(trimmed)) {
    return 'store-support';
  }

  const hasExplicitShoppingAction = EXPLICIT_SHOPPING_ACTION_PATTERN.test(trimmed);
  const hasFashionTerm = FASHION_EDUCATION_TERM_PATTERN.test(trimmed);
  const isStylingAdvice = STYLING_ADVICE_PATTERN.test(trimmed);
  const isDefinitional = DEFINITIONAL_QUESTION_PATTERN.test(trimmed);
  const hasComparison =
    /\b(?:what'?s\s+the\s+difference\s+between|difference\s+between)\b/i.test(trimmed) ||
    NON_FILTER_INTENT_PATTERN.test(trimmed);
  const hasShoppingRequest = SHOPPING_REQUEST_PATTERN.test(trimmed);

  // Explicit fashion styling / care / colour-pairing / dress-code advice questions
  if (isStylingAdvice && !hasExplicitShoppingAction) {
    return 'fashion-education';
  }
  if ((isDefinitional || hasComparison) && hasFashionTerm && !hasExplicitShoppingAction) {
    return 'fashion-education';
  }
  // Short standalone fashion-education topic queries (e.g., "Business casual outfit ideas", "Best fabrics for summer")
  if (
    hasFashionTerm &&
    !hasExplicitShoppingAction &&
    /\b(smart\s+casual|business\s+casual|smart\s+formal|business\s+formal|formal\s+wear|office\s+wear|casual\s+wear|dress\s+code|outfit\s+(?:ideas?|examples?)|minimalist\s+wardrobe|summer\s+outfits?|winter\s+outfits?|weekend\s+outfits?|garment\s+care|shrinkage|fabric\s+weight|fit\s+guide|black\s+and\s+white\s+combinat|matching\s+shoes\s+and\s+belts?|tips\s+for\s+building|care\s+for|best\s+fabrics?)\b/i.test(
      trimmed
    )
  ) {
    return 'fashion-education';
  }

  // Soft-budget follow-ups like "Something around ₹1,500." stay in product-discovery
  if (HEDGED_BUDGET_PATTERN.test(trimmed)) {
    return 'product-discovery';
  }

  // Clear general-knowledge questions unrelated to fashion or shopping
  if ((isDefinitional || hasComparison) && !hasFashionTerm && !hasShoppingRequest) {
    return 'general-knowledge';
  }

  // Multi-turn continuity for non-shopping conversations
  if (rawHistory && !hasExplicitShoppingAction) {
    const priorIntent = getPriorTopicIntent(trimmed, rawHistory);
    if (priorIntent === 'fashion-education') {
      if (
        hasFashionTerm ||
        FASHION_FOLLOW_UP_PATTERN.test(trimmed) ||
        /\b(?:it|that|those|them|these|examples?|work|wear|pair|match|shoes?|colou?rs?|option|instead|more)\b/i.test(
          trimmed
        )
      ) {
        return 'fashion-education';
      }
    } else if (priorIntent === 'general-knowledge' && !hasFashionTerm && !hasShoppingRequest) {
      return 'general-knowledge';
    }
  }

  const single = extractSingleMessageConstraints(trimmed);
  if (
    !hasShoppingRequest &&
    !hasAnyStrictField(single) &&
    !hasFashionTerm &&
    !RESET_PATTERN.test(trimmed)
  ) {
    return 'general-knowledge';
  }

  return 'product-discovery';
}

export function shouldUseGeminiForFashionEducation(
  message: string,
  rawHistory?: unknown
): boolean {
  const trimmed = message.trim().slice(0, MAX_MESSAGE_LENGTH);
  if (!trimmed) return false;
  if (/\b(?:difference\s+between|compare|comparison|versus|vs\.?|better\s+than|pros\s+and\s+cons)\b/i.test(trimmed)) {
    return true;
  }
  if (/\b(?:examples?|would\s+.+\s+work|instead\s+of|combine|explain\s+why|how\s+to\s+choose)\b/i.test(trimmed)) {
    return true;
  }
  const userTurns = sanitizeUserHistoryMessages(rawHistory);
  if (userTurns.length > 0 && userTurns[userTurns.length - 1] === trimmed) {
    userTurns.pop();
  }
  if (userTurns.length > 0) {
    const priorIntent = getPriorTopicIntent(trimmed, rawHistory);
    if (priorIntent === 'fashion-education') {
      return true;
    }
  }
  return false;
}

export function getDeterministicStoreSupportReply(message: string): string | null {
  const q = message.trim().toLowerCase();
  if (!q) return null;

  const asksCancel = /\b(?:cancel(?:\s+(?:my|an|the))?\s+order|cancellation)\b/.test(q);
  const asksInternational =
    /\b(?:international\s+shipping|ship\s+(?:internationally|overseas|abroad|worldwide))\b/.test(q);
  const asksDeliveryTime =
    /\b(?:how\s+long\s+does\s+delivery|delivery\s+(?:time|timeline|window|eta)|when\s+will\s+(?:my\s+order|it)\s+arrive|shipping\s+time)\b/.test(
      q
    );
  const asksShippingCost =
    /\b(?:shipping\s+(?:cost|fee|charge|charges|rate)|delivery\s+(?:cost|fee|charge|charges)|cost\s+(?:of|to)\s+ship)\b/.test(
      q
    );
  const asksTax = /\b(?:tax(?:es)?|gst)\b/.test(q);
  const asksAccount =
    /\b(?:sign\s*up|register(?:\s+an?\s+account)?|create\s+(?:an?\s+)?account|log\s*in|sign\s*in|forgot\s+(?:my\s+)?password|reset\s+(?:my\s+)?password)\b/.test(
      q
    );
  const asksCod =
    /\b(?:cod|cash\s+on\s+delivery|place(?:\s+an?)?\s+order|how\s+(?:do|can|to)\s+(?:i\s+)?(?:order|checkout|pay))\b/.test(
      q
    );
  const asksOnlinePay =
    /\b(?:online\s+payments?|pay\s+online|can\s+i\s+pay|payment\s+methods?|card\s+payment|credit\s+card|debit\s+card|upi|razorpay|net\s*banking|wallet|pay\s+(?:by|with|via)|accept\s+(?:card|upi|online))\b/.test(
      q
    );
  const asksReturn = /\b(?:return\s+policy|returns?|refunds?|exchanges?)\b/.test(q);
  const asksShipping =
    /\b(?:free\s+shipping|shipping|delivery|express\s+shipping|courier)\b/.test(q);
  const asksTrack =
    /\b(?:track(?:\s+my)?\s+order|order\s+(?:history|status|tracking|number)|where\s+is\s+my\s+order|check\s+my\s+order|my\s+orders?)\b/.test(
      q
    );

  const parts: string[] = [];

  if (asksCancel) {
    parts.push(
      'I cannot cancel orders or verify an order’s current fulfilment state. Please contact store support to confirm whether your order is eligible for cancellation.'
    );
  }
  if (asksCod || asksOnlinePay) {
    parts.push(
      'Cash on Delivery (COD) is currently the only supported payment method at URBAN THREAD (payment status: "Pending (Cash on Delivery)"). Online card and UPI payments are temporarily unavailable. To place a COD order, add items to your bag, go to checkout, enter your shipping details, and confirm your order with Cash on Delivery.'
    );
  }
  if (asksInternational) {
    parts.push(
      'I cannot confirm international shipping availability for specific destinations. Please contact store support before placing an international order.'
    );
  }
  if (asksDeliveryTime) {
    parts.push(
      'Specific delivery timelines are not listed here and depend on your location and dispatch status. Please check My Account under Order History or contact store support for an update.'
    );
  }
  if (asksShippingCost) {
    parts.push(
      'Free shipping on orders of ₹15,000 or more. Any shipping charges below ₹15,000 are not specified here—please review your checkout summary or contact store support.'
    );
  } else if (asksShipping && !asksInternational && !asksDeliveryTime) {
    parts.push('Free shipping on orders of ₹15,000 or more.');
  }
  if (asksTax) {
    parts.push(
      'Checkout applies 8% tax to your order subtotal. Listed product prices do not state that tax is included.'
    );
  }
  if (asksReturn) {
    parts.push('Unworn pieces may be returned within 30 days with a pre-paid label.');
  }
  if (asksAccount) {
    parts.push(
      'You can create an account or sign in from the Account icon in the header using Email & Password or Google sign-in. If you need to reset your password, use the password reset option on the Sign In page.'
    );
  }
  if (asksTrack && !asksCancel) {
    parts.push(
      'You can track your orders anytime in My Account under Order History. I do not have access to individual customer accounts or orders.'
    );
  }

  if (parts.length === 0) return null;
  return parts.join(' ');
}

const FASHION_EDUCATION_BANK: Array<{ test: RegExp; reply: string }> = [
  // Comparisons & multi-topic rules first
  {
    test: /\bsmart\s+casual\b.*\bbusiness\s+casual\b|\bbusiness\s+casual\b.*\bsmart\s+casual\b/,
    reply:
      'Smart casual balances relaxed everyday pieces (like dark trousers, a crisp tee or knit, and loafers) with one polished layer such as an unstructured blazer. Business casual is slightly more office-oriented—typically a collared button-down shirt, tailored trousers, and dress shoes or loafers—while still looser than a full suit.',
  },
  {
    test: /\bsmart\s+formal\b.*\bbusiness\s+formal\b|\bbusiness\s+formal\b.*\bsmart\s+formal\b/,
    reply:
      'Business formal requires a structured matching suit, crisp dress shirt, tie, and classic leather shoes for traditional offices and high-stakes meetings. Smart formal keeps a sharp tailored silhouette—such as a dark suit or blazer with dress trousers—but allows refined minimalism like skipping the tie or wearing sleek leather boots.',
  },
  {
    test: /\brelaxed\b.*\boversized\b|\boversized\b.*\brelaxed\b/,
    reply:
      'A relaxed fit adds gentle room through the chest and sleeves while keeping natural shoulder proportions. An oversized fit goes further with noticeably wider volume, dropped shoulders, and often a longer or boxier silhouette.',
  },
  {
    test: /\bcotton\b.*\blinen\b|\blinen\b.*\bcotton\b/,
    reply:
      'Cotton is soft, durable, and versatile across seasons with minimal creasing. Linen, spun from flax, is lighter, cooler, and more breathable in hot weather, with a crisp textured drape that naturally creases as you wear it.',
  },
  {
    test: /\bwool\b.*\bcashmere\b|\bcashmere\b.*\bwool\b/,
    reply:
      'Wool (especially merino) is resilient, naturally insulating, and structured enough for tailored coats, blazers, and trousers. Cashmere comes from goat undercoat fibres, making it significantly softer, lighter, and warmer per gram, though it benefits from gentler care.',
  },
  // Dress codes
  {
    test: /\bsmart\s+formal\b/,
    reply:
      'Smart formal combines tailored elegance with clean, modern restraint: think a structured wool blazer or suit, crisp shirt or fine crewneck knit, pleated trousers, and polished leather loafers or boots—often neat enough without a tie.',
  },
  {
    test: /\bbusiness\s+formal\b/,
    reply:
      'Business formal is the most structured workplace dress code: a dark, well-tailored suit, pressed light-coloured dress shirt, conservative belt, and classic leather dress shoes.',
  },
  {
    test: /\bsmart\s+casual\b.*\bbusiness\s+casual\b|\bbusiness\s+casual\b.*\bsmart\s+casual\b/,
    reply:
      'Smart casual balances relaxed pieces with intentional polish—think a heavyweight tee or Oxford shirt with pleated trousers, loafers, or a casual blazer. Business casual leans slightly more formal and office-ready, typically favouring a collared button-down shirt, tailored trousers, structured footwear, and optional knitwear or a blazer.',
  },
  {
    test: /\bbusiness\s+casual\b/,
    reply:
      'Business casual blends polish and comfort for modern offices: pair a button-down Oxford shirt or fine knit with tailored or pleated trousers, a clean leather belt, and loafers or Chelsea boots. Skip overly distressed or athletic pieces.',
  },
  {
    test: /\bsmart\s+casual\b/,
    reply:
      'Smart casual elevates relaxed silhouettes with intentional tailoring—for example, a crisp Oxford shirt or heavyweight tee layered under a blazer with clean trousers and minimalist leather footwear.',
  },
  {
    test: /\boffice\s+(?:wear|attire|meeting|outfit|look)|what\s+should\s+i\s+wear\s+to\s+(?:the\s+)?office\b/,
    reply:
      'For the office, aim for clean structure and neutral tones: pair a crisp Oxford shirt or fine knit with pleated or tailored trousers, a matching leather belt, and loafers or boots. Add a structured blazer if the meeting leans more formal.',
  },
  {
    test: /\bcasual\s+wear\b/,
    reply:
      'Elevated casual wear focuses on fit, fabric weight, and cohesive neutrals—like a well-draped cotton tee, relaxed trousers, clean footwear, and a structured outerwear layer or minimal tote.',
  },
  // Colour combinations & styling
  {
    test: /\b(?:navy|dark\s+blue)\b.*\b(?:colou?rs?|pair|match|go(?:es)?|trousers?|pants?)\b|\b(?:colou?rs?|pair|match|go(?:es)?)\b.*\bnavy\b/,
    reply:
      'Navy trousers pair effortlessly with crisp white, pure white, off-white, light blue, heather grey, and warm beige or oatmeal tops. Charcoal or black outerwear adds sharp contrast, while black or dark brown leather belts and shoes keep the look grounded.',
  },
  {
    test: /\b(?:beige|sand|oatmeal|stone)\b.*\b(?:colou?rs?|pair|match|go(?:es)?|trousers?|pants?)\b|\b(?:colou?rs?|pair|match|go(?:es)?)\b.*\bbeige\b/,
    reply:
      'Beige trousers work smoothly with white, off-white, charcoal, black, olive, and deep navy. Layering slightly darker and lighter neutrals (stone, oatmeal, charcoal) creates refined tonal depth without feeling flat.',
  },
  {
    test: /\bcharcoal\b.*\b(?:colou?rs?|pair|match|go(?:es)?|trousers?|pants?)\b|\b(?:colou?rs?|pair|match|go(?:es)?)\b.*\bcharcoal\b/,
    reply:
      'Charcoal pairs cleanly with pure white, off-white, light blue, heather grey, oatmeal beige, olive, and deep navy. Finish with black or dark leather footwear and brushed metal hardware for a cohesive architectural palette.',
  },
  {
    test: /\bblack\s+and\s+white\b/,
    reply:
      'Black and white is timeless when you balance contrast and texture—pair matte black or charcoal trousers with a crisp white Oxford shirt or off-white heavyweight tee, and let silhouette (pleats, wide legs, or a tailored blazer) carry the outfit.',
  },
  {
    test: /\b(?:shoes?|footwear)\b.*\bbelts?\b|\bbelts?\b.*\b(?:shoes?|footwear)\b/,
    reply:
      'Match your leather belt closely to the colour and finish of your shoes—black leather belt with black boots or loafers, and warm brown or tan leather with suede or tan footwear. Keep buckle hardware subtle and cohesive with your watch.',
  },
  {
    test: /\bshirts?\b.*\btrousers?\b|\btrousers?\b.*\bshirts?\b|\bmatch(?:ing)?\s+shirts?\b/,
    reply:
      'Keep shirts lighter or softer in tone than darker trousers (for instance, white or light blue over charcoal or navy), or pair tonal neutrals like off-white with beige. Balance proportions by tucking crisp Oxford shirts into higher-waisted pleated trousers.',
  },
  {
    test: /\bwhite\s+shirt\b.*\bstyle|style\b.*\bwhite\s+shirt|how\s+to\s+wear\b.*\bwhite\s+shirt/,
    reply:
      'Pair a crisp white shirt with tailored charcoal or navy trousers and leather loafers for clean minimalism. For a relaxed everyday look, wear it slightly unbuttoned over a heavyweight tee with wide-leg trousers and clean footwear.',
  },
  {
    test: /\boxford\s+shirt|oxford\s+cloth\b/,
    reply:
      'An Oxford shirt is a button-down shirt woven in a basketweave cotton fabric (Oxford cloth). It has a slightly heavier, textured feel than poplin and typically features a buttoned collar, making it versatile for both smart-casual and relaxed tailoring.',
  },
  {
    test: /\bpleated\s+trousers?\b/,
    reply:
      'Pleated trousers feature small folds of fabric stitched at the waistband below the belt loops. The pleats add room through the hips and thighs for comfort and create a sharper vertical drape.',
  },
  // Garment care (check before generic fabric definitions!)
  {
    test: /\bcare\b.*\bcashmere\b|\bcashmere\b.*\b(?:care|wash|clean|store)\b/,
    reply:
      'Hand wash cashmere gently in cool water with mild wool detergent, press out water without wringing, and dry flat on a towel away from direct heat. Fold it for storage—never hang heavy knits—so the shoulders keep their shape.',
  },
  {
    test: /\b(?:prevent|avoid)\s+shrinkage\b|\bshrinkage\b/,
    reply:
      'To prevent shrinkage, wash cotton and wool in cold water on a gentle cycle and air-dry flat or on a hanger instead of using high-heat tumble drying. Always follow the garment’s fabric care label.',
  },
  {
    test: /\b(?:wash|care)\b.*\bcotton\b|\bcotton\b.*\b(?:wash|care|clean)\b/,
    reply:
      'Wash cotton garments inside-out in cold or lukewarm water with similar colours to protect colour and fibres. Reshape while damp and air-dry in the shade to minimize fading and shrinkage.',
  },
  {
    test: /\b(?:wash|care)\b.*\blinen\b|\blinen\b.*\b(?:wash|care|iron|clean)\b/,
    reply:
      'Wash linen in cool water on a gentle cycle and avoid over-drying—remove it slightly damp and shake it out before line-drying. Steam or iron inside-out while slightly damp for a crisp finish, or embrace its natural relaxed texture.',
  },
  {
    test: /\bleather\b.*\b(?:care|maintain|maintenance|clean|condition|store)\b|\b(?:care|maintain|maintenance)\b.*\bleather\b/,
    reply:
      'Wipe leather gently with a soft dry cloth after wear, keep it away from prolonged water and direct heat, and condition it periodically with a neutral balm. Store bags stuffed lightly with acid-free paper and use shoe trees for boots and loafers.',
  },
  {
    test: /\b(?:how\s+to\s+store|storing|storage)\b.*\b(?:garments?|clothes|knitwear|wool|cashmere|suits?|coats?)\b|\bstore\s+(?:wool|cashmere|knitwear|garments?|clothes|coats?|suits?)\b/,
    reply:
      'Store folded knitwear (cashmere, merino) flat on breathable shelves to prevent stretched shoulders, and hang tailored blazers and coats on wide contoured hangers in breathable garment bags away from sunlight and humidity.',
  },
  // Fabrics & materials
  {
    test: /\bgsm\b|\bfabric\s+weight\b/,
    reply:
      'GSM stands for grams per square metre and measures fabric weight and density. Lower GSM (140–170) feels light and breathable for summer, mid-weight (180–210) balances everyday structure, and heavyweight tees (220–280+) hold a crisp, boxy drape.',
  },
  {
    test: /\bbreathab(?:le|ility)\b|\bbest\s+fabrics?\s+for\s+summer\b|\bseasonal\s+suitability\b/,
    reply:
      'For warm weather, breathable natural fibres like linen, lightweight cotton, and tropical-weight wool let heat and moisture escape. In cooler seasons, denser weaves like heavyweight cotton, merino wool, gabardine, and cashmere retain warmth.',
  },
  {
    test: /\blinen\b/,
    reply:
      'Linen is a breathable natural fibre spun from the flax plant. It feels cool and airy in warm weather, has a softly textured drape, and naturally develops relaxed creases with wear.',
  },
  {
    test: /\bcashmere\b/,
    reply:
      'Cashmere is a fine, insulating fibre combed from the soft undercoat of cashmere goats. It feels lighter and noticeably softer than standard wool, making it ideal for refined layering.',
  },
  {
    test: /\b(?:merino\s+)?wool\b/,
    reply:
      'Wool is a resilient natural fibre that regulates temperature, resists odours, and holds structured tailoring beautifully. Fine grades like merino or virgin wool feel smooth against skin and drape cleanly across seasons.',
  },
  {
    test: /\bcotton\b/,
    reply:
      'Cotton is a soft, breathable, and durable plant fibre suitable for year-round essentials from heavyweight tees to crisp Oxford shirts. Combed and organic weaves offer a smoother hand-feel and cleaner finish.',
  },
  {
    test: /\bleather\b/,
    reply:
      'Full-grain calfskin is the most durable layer of the hide, developing a subtle patina with age. Suede uses the softer underside for a velvety matte finish that pairs well with tonal neutrals.',
  },
  {
    test: /\bgabardine\b/,
    reply:
      'Gabardine is a tightly woven twill fabric—traditionally cotton or wool—known for its smooth diagonal rib, crisp drape, durability, and natural water resistance. It is a classic choice for structured trench coats and tailoring.',
  },
  {
    test: /\bgoodyear\s+welt(?:ed)?\b/,
    reply:
      'Goodyear welting is a traditional shoe construction method where the upper, lining, and sole are stitched to a leather strip (welt) around the perimeter. It creates durable, water-resistant footwear that can be resoled repeatedly.',
  },
  {
    test: /\beau\s+de\s+parfum\b|\beau\s+de\s+toilette\b|\bextrait\s+de\s+parfum\b|\bedp\b|\bedt\b/,
    reply:
      'Eau de Parfum (EDP) has a higher fragrance oil concentration (typically 15–20%) for deeper projection and longer wear than Eau de Toilette (EDT, usually 5–15%), which feels lighter and fresher. Extrait de Parfum sits higher still (20–30%+) for rich longevity.',
  },
  // Fits
  {
    test: /\bslim\s+fit\b/,
    reply:
      'Slim fit sits close to the shoulders, chest, waist, and legs with minimal excess fabric, creating a sharp, narrow profile without feeling skin-tight.',
  },
  {
    test: /\bregular\s+fit\b/,
    reply:
      'Regular fit follows the natural lines of the body with balanced ease through the chest, torso, and sleeves—neither snug nor noticeably loose.',
  },
  {
    test: /\brelaxed\s+fit\b/,
    reply:
      'Relaxed fit adds comfortable extra room through the chest, shoulders, or legs for easy movement and an understated, natural drape.',
  },
  {
    test: /\boversized\s+fit\b/,
    reply:
      'Oversized fit intentionally uses generous volume, dropped shoulder seams, and wider sleeves or hems to create a contemporary, architectural silhouette.',
  },
  {
    test: /\bboxy\s+fit\b/,
    reply:
      'Boxy fit features a wider, straight cut through the body with a slightly shorter length so the hem sits cleanly near the waist or upper hip.',
  },
  {
    test: /\bwide[- ]leg\s+fit|\bwide[- ]leg\b/,
    reply:
      'Wide-leg trousers fall straight or generously from the hip to the hem with extra room through the thigh, creating an elongated vertical line.',
  },
  {
    test: /\btailored\s+fit\b/,
    reply:
      'Tailored fit offers refined structure—clean shoulders, subtle shaping at the waist, and crisp proportions—giving a polished look while allowing comfortable movement.',
  },
  {
    test: /\bdrop(?:ped)?[- ]shoulder\b/,
    reply:
      'A drop-shoulder fit places the sleeve seam slightly below the natural edge of the shoulder. It softens structure and adds relaxed volume through the upper chest and arms for a modern, effortless drape.',
  },
  // Outfit building
  {
    test: /\bsummer\s+outfit|\bbuild(?:ing)?\s+a\s+summer\b/,
    reply:
      'Build a summer outfit around breathable, light-toned layers: an off-white or light-blue relaxed shirt or cotton tee, airy linen-blend or light wide-leg trousers, sleek sunglasses, and minimal leather loafers.',
  },
  {
    test: /\bwinter\s+outfit|\bbuild(?:ing)?\s+a\s+winter\b|\blayering\s+for\s+winter\b/,
    reply:
      'Layer strategically for winter: start with a breathable cotton tee or Oxford shirt, add a cashmere or merino knit mid-layer, finish with a structured wool overcoat or blazer, and anchor with pleated wool trousers and Chelsea boots.',
  },
  {
    test: /\bweekend\s+outfit|\bbuild(?:ing)?\s+a\s+weekend\b/,
    reply:
      'For an effortless weekend look, pair a heavyweight boxy or relaxed tee in charcoal, olive, or off-white with relaxed trousers, clean footwear, and a structured tote or crossbody sling bag.',
  },
  {
    test: /\bminimalist\s+wardrobe\b/,
    reply:
      'Start a minimalist wardrobe with cohesive neutrals (charcoal, black, off-white, navy, beige) and interchangeable silhouettes: crisp Oxford shirts, heavyweight tees, pleated trousers, one tailored blazer, an overcoat, and versatile leather footwear.',
  },
  {
    test: /\bformal\s+combinat|\bbuild(?:ing)?\s+a\s+formal\b/,
    reply:
      'For a sharp formal combination, stick to a cohesive palette: a dark charcoal or navy blazer/suit, a pure white pressed shirt, dark tailored trousers, a matching leather belt, and polished leather loafers or boots.',
  },
  {
    test: /\boccasion|different\s+occasions\b/,
    reply:
      'Anchor every outfit to the setting: breathable light layers for daytime casual, crisp collared shirts and tailored trousers for work, and structured dark outerwear with polished leather accessories for evening or formal events.',
  },
];

export function getDeterministicFashionEducationReply(message: string): string | null {
  const q = message.trim().toLowerCase();
  if (!q) return null;
  for (const entry of FASHION_EDUCATION_BANK) {
    if (entry.test.test(q)) {
      return entry.reply;
    }
  }
  return null;
}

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

export function colorOptionMatchesToken(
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

export function productMatchesColorToken(product: ProductMetadata, token: string): boolean {
  return product.colors.some((color) => colorOptionMatchesToken(color, token));
}

export function normalizeSizeToken(raw: string): string {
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
    const effS1 =
      s1 ?? s3 ?? (effS2 && Number((n1 ?? n3).replace(/,/g, '')) < 1000 ? effS2 : undefined);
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

  // 3. Garment type extraction (ordered most-specific first so compound terms mask cleanly).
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

  // Unsupported garment terms (e.g. jackets — not stocked in catalogue metadata)
  const unsupportedMatches: string[] = [];
  const unsupportedRe = new RegExp(UNSUPPORTED_GARMENT_PATTERN.source, UNSUPPORTED_GARMENT_PATTERN.flags);
  let um: RegExpExecArray | null;
  while ((um = unsupportedRe.exec(garmentWork)) !== null) {
    if (!isNegatedBefore(garmentWork, um.index)) {
      unsupportedMatches.push('jackets');
    }
  }
  if (unsupportedMatches.length > 0) {
    constraints.unsupportedGarmentTerms = dedupe(unsupportedMatches);
  }

  // General clothing / apparel departments when no specific garment type is specified
  if (
    /\b(?:clothing|apparel|clothes|garments?)\b/i.test(work) &&
    !constraints.garmentTypesAny?.length &&
    !constraints.unsupportedGarmentTerms?.length
  ) {
    constraints.departmentsAny = ['men', 'women'];
  }

  const accessoriesMatch = /\baccessor(?:y|ies)\b/i.exec(work);
  if (accessoriesMatch && !isNegatedBefore(work, accessoriesMatch.index)) {
    constraints.categoriesAny = ['accessories'];
  }

  // 4. Mask non-variant colour phrases BEFORE colour extraction.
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
        entry.fit === 'oversized' &&
        !negated &&
        /^\s+(?:t[- ]?shirts?|tshirts?|tees?)\b/i.test(afterText);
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

  // 7. Size extraction (ranges, prefixed numeric shoe sizes, volume/frame/watch/apparel sizes).
  const sizesFound: string[] = [];
  let sizeWork = work;

  sizeWork = sizeWork.replace(/\b(\d{2,3})\s*[-–]\s*(\d{2,3})\s*(ml|mm)\b/gi, (match, a, b, unit) => {
    sizesFound.push(normalizeSizeToken(`${a}${unit}`));
    sizesFound.push(normalizeSizeToken(`${b}${unit}`));
    return ' '.repeat(match.length);
  });

  sizeWork = sizeWork.replace(/\b(uk|us|eu|ind)\s*(\d{1,2}(?:\.\d)?)\b/gi, (match, sys, num) => {
    sizesFound.push(normalizeSizeToken(`${sys} ${num}`));
    return ' '.repeat(match.length);
  });

  sizeWork = sizeWork.replace(/\b(?:size|sz)\s*(?:is\s*)?(\d{1,2}(?:\.\d)?)\b/gi, (match, num) => {
    sizesFound.push(normalizeSizeToken(`size ${num}`));
    return ' '.repeat(match.length);
  });

  sizeWork = sizeWork.replace(
    /\b(\d{2,3}\s*ml|\d{2}\s*mm|one\s+size|xxxl|xxl|xl|xs)\b/gi,
    (match) => {
      sizesFound.push(normalizeSizeToken(match));
      return ' '.repeat(match.length);
    }
  );

  const singleSizeListRegex =
    /\b(?:size|sz)\s*(?:is\s*)?([sml])(?:\s*(?:,|or|\/)\s*(xs|s|m|l|xl|xxl))?\b/gi;
  sizeWork = sizeWork.replace(singleSizeListRegex, (match, s1, s2) => {
    sizesFound.push(normalizeSizeToken(s1));
    if (s2) sizesFound.push(normalizeSizeToken(s2));
    return ' '.repeat(match.length);
  });

  const inSingleSizeRegex =
    /\bin\s+(?:a\s+)?([sml])\b(?:\s+or\s+([sml]|xs|xl|xxl))?(?=\s|$|[,.?!])/gi;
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
    c.conflict =
      'Conflicting requirements: requested an oversized T-shirt while excluding oversized fit.';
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

function mergeConstraintFacet(
  base: ExplicitConstraints,
  next: ExplicitConstraints
): ExplicitConstraints {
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
  if (next.garmentTypesAny) {
    merged.garmentTypesAny = next.garmentTypesAny;
    delete merged.departmentsAny;
    delete merged.unsupportedGarmentTerms;
  }
  if (next.departmentsAny) {
    merged.departmentsAny = next.departmentsAny;
  }
  if (next.categoriesAny) merged.categoriesAny = next.categoriesAny;
  if (next.unsupportedGarmentTerms) {
    merged.unsupportedGarmentTerms = next.unsupportedGarmentTerms;
  }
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
  return Boolean(
    (c.garmentTypesAny && c.garmentTypesAny.length > 0) ||
      (c.departmentsAny && c.departmentsAny.length > 0) ||
      (c.categoriesAny && c.categoriesAny.length > 0) ||
      (c.unsupportedGarmentTerms && c.unsupportedGarmentTerms.length > 0)
  );
}

export function hasAnyStrictField(c: ExplicitConstraints): boolean {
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
      c.excludedGarmentTypes?.length ||
      c.departmentsAny?.length ||
      c.categoriesAny?.length ||
      c.unsupportedGarmentTerms?.length
  );
}

function isPureRefinement(message: string, parsed: ExplicitConstraints): boolean {
  if (hasAnyCategoryOrFitChange(parsed)) return false;
  if (hasAnyStrictField(parsed)) return true;
  if (parsed.ambiguousNotes.length > 0 && FOLLOW_UP_CUE_PATTERN.test(message)) return true;
  return FOLLOW_UP_CUE_PATTERN.test(message);
}

export function sanitizeUserHistoryMessages(rawHistory: unknown): string[] {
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

export function extractConstraints(
  message: string,
  rawHistory: unknown = []
): ExplicitConstraints {
  const trimmed = message.trim().slice(0, MAX_MESSAGE_LENGTH);

  const intent = classifyAssistantIntent(trimmed, rawHistory);
  if (intent === 'store-support') {
    return {
      ambiguousNotes: ['Support or policy question; no product filter applied.'],
    };
  }
  if (intent === 'general-knowledge' || intent === 'fashion-education') {
    return {
      ambiguousNotes: [`${intent} question; no product filter applied.`],
    };
  }
  if (intent === 'reset') {
    return {
      ambiguousNotes: ['Shopping filters cleared.'],
      resetApplied: true,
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
  if (userHistory.length > 0 && userHistory[userHistory.length - 1] === trimmed) {
    userHistory.pop();
  }

  if (userHistory.length === 0) {
    return current;
  }

  const isSoftBudgetFollowUp =
    current.ambiguousNotes.some((n) => n.startsWith('Soft budget preference:')) &&
    !hasAnyCategoryOrFitChange(current);

  const explicitFollowUp =
    isPureRefinement(trimmed, current) ||
    isSoftBudgetFollowUp ||
    /\b(?:same|those|them|these|only\s+(?:in|under|below|over|above|between|size|for|not)|keep\s+the)\b/i.test(
      trimmed
    );

  // Genuine category switch without explicit carry-over cues resets prior constraints
  if (hasAnyCategoryOrFitChange(current) && !/\b(?:also|same|keep\s+the)\b/i.test(trimmed)) {
    return { ...current, resetApplied: true };
  }

  if (!explicitFollowUp) {
    return current;
  }

  const chain: ExplicitConstraints[] = [];
  let activeGarmentTypes: GarmentType[] | undefined;
  let activeDepartments: DepartmentKey[] | undefined;
  let activeCategories: ProductMetadata['category'][] | undefined;

  for (let i = userHistory.length - 1; i >= 0; i--) {
    const prevText = userHistory[i];
    if (RESET_ONLY_PATTERN.test(prevText)) {
      break;
    }
    if (RESET_PATTERN.test(prevText)) {
      const afterReset = extractSingleMessageConstraints(prevText);
      if (hasAnyStrictField(afterReset) || afterReset.ambiguousNotes.length > 0) {
        chain.unshift(afterReset);
      }
      break;
    }
    const prevIntent = classifyAssistantIntent(prevText);
    if (prevIntent !== 'product-discovery') {
      continue;
    }
    const prev = extractSingleMessageConstraints(prevText);
    if (prev.conflict) {
      break;
    }
    if (prev.unsupportedGarmentTerms?.length) {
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
    if (prev.departmentsAny?.length) {
      if (
        activeDepartments &&
        !prev.departmentsAny.some((d) => activeDepartments!.includes(d))
      ) {
        break;
      }
      activeDepartments = prev.departmentsAny;
    }
    if (prev.categoriesAny?.length) {
      if (
        activeCategories &&
        !prev.categoriesAny.some((c) => activeCategories!.includes(c))
      ) {
        break;
      }
      activeCategories = prev.categoriesAny;
    }
    if (hasAnyStrictField(prev) || prev.ambiguousNotes.length > 0) {
      chain.unshift(prev);
    }
    if (prev.garmentTypesAny?.length || prev.departmentsAny?.length || prev.categoriesAny?.length) {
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

export function getConstraintFailureReasons(
  product: ProductMetadata,
  constraints: ExplicitConstraints
): string[] {
  if (constraints.conflict) return ['conflict'];
  const reasons: string[] = [];

  if (constraints.unsupportedGarmentTerms && constraints.unsupportedGarmentTerms.length > 0) {
    return ['unsupported-garment-type'];
  }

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

  if (constraints.notAvailableInColors && constraints.notAvailableInColors.length > 0) {
    if (
      product.colors &&
      constraints.notAvailableInColors.some((col) => productMatchesColorToken(product, col))
    ) {
      reasons.push('not-available-color');
    }
  }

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

  if (constraints.departmentsAny && constraints.departmentsAny.length > 0) {
    if (!constraints.departmentsAny.includes(product.department)) {
      reasons.push('department');
    }
  }

  if (constraints.categoriesAny && constraints.categoriesAny.length > 0) {
    if (!constraints.categoriesAny.includes(product.category)) {
      reasons.push('category');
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

export function describeConstraints(constraints: ExplicitConstraints): string {
  const parts: string[] = [];
  if (constraints.gendersAny?.length) parts.push(`gender: ${constraints.gendersAny.join(' or ')}`);
  if (constraints.departmentsAny?.length) {
    parts.push(`department: ${constraints.departmentsAny.join(' or ')}`);
  }
  if (constraints.categoriesAny?.length) {
    parts.push(`category: ${constraints.categoriesAny.join(' or ')}`);
  }
  if (constraints.garmentTypesAny?.length) {
    parts.push(`type: ${constraints.garmentTypesAny.join(' or ')}`);
  }
  if (constraints.unsupportedGarmentTerms?.length) {
    parts.push(`type: ${constraints.unsupportedGarmentTerms.join(' or ')}`);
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
  return parts.join('; ');
}

export function formatNoMatchReply(constraints: ExplicitConstraints): string {
  if (constraints.conflict) {
    return `${constraints.conflict} Please clarify which preference you would like to keep.`;
  }

  if (constraints.unsupportedGarmentTerms?.includes('jackets')) {
    return 'URBAN THREAD does not currently stock jackets in the regular collection. Our outerwear includes overcoats, trench coats, and blazers.';
  }

  const summary = describeConstraints(constraints);
  if (!summary) {
    return 'No regular URBAN THREAD pieces match your request right now.';
  }
  return `No regular URBAN THREAD pieces match all of your requirements (${summary}). Please try relaxing one of these filters.`;
}

export function selectDeterministicMatches<T extends ProductMetadata>(
  products: T[],
  constraints: ExplicitConstraints,
  limit = 3
): T[] {
  return [...products]
    .sort((a, b) =>
      constraints.maxPrice !== undefined ? a.price - b.price : b.popularity - a.popularity
    )
    .slice(0, limit);
}

export function formatConstraintRecoveryReply(
  constraints: ExplicitConstraints,
  matchCount: number
): string {
  const summary = describeConstraints(constraints);
  const label = matchCount === 1 ? 'is a piece' : 'are pieces';
  return summary
    ? `Here ${label} from the regular collection matching ${summary}:`
    : `Here ${label} from the current URBAN THREAD collection:`;
}
