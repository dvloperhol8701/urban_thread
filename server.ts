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
import {
  AssistantIntent,
  classifyAssistantIntent,
  ExplicitConstraints,
  extractConstraints,
  formatConstraintRecoveryReply,
  formatNoMatchReply,
  getConstraintFailureReasons,
  getDeterministicFashionEducationReply,
  getDeterministicStoreSupportReply,
  hasStrictConstraints,
  isConstraintRejectionReason,
  matchesConstraints,
  MAX_HISTORY_TURNS,
  MAX_MESSAGE_LENGTH,
  MAX_REPLY_LENGTH,
  selectDeterministicMatches,
  shouldUseGeminiForFashionEducation,
  SlugValidationResult,
  VERIFIED_STORE_POLICY,
} from './src/lib/assistantFilters.ts';

export {
  classifyAssistantIntent,
  extractConstraints,
  formatNoMatchReply,
  getDeterministicFashionEducationReply,
  getDeterministicStoreSupportReply,
  hasStrictConstraints,
  matchesConstraints,
  shouldUseGeminiForFashionEducation,
};
export type { AssistantIntent, ExplicitConstraints, SlugValidationResult };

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

type ConversationInputStep =
  | { type: 'user_input'; content: Array<{ type: 'text'; text: string }> }
  | { type: 'model_output'; content: Array<{ type: 'text'; text: string }> };

const FALLBACK_ERROR_TEXT_RE =
  /temporarily unavailable|had trouble formatting product recommendations|unable to generate recommendation|took too long to respond/i;

function buildConversationInput(
  rawHistory: unknown,
  currentMessage: string,
  intent: AssistantIntent = 'product-discovery'
): string | ConversationInputStep[] {
  if (!Array.isArray(rawHistory) || rawHistory.length === 0) {
    return currentMessage;
  }

  const includeProductSlugs = intent === 'product-discovery';
  const maxTurnTextLength = (role: 'user' | 'assistant') =>
    role === 'assistant' ? MAX_REPLY_LENGTH : MAX_MESSAGE_LENGTH;

  const sanitized: Array<{ role: 'user' | 'assistant'; text: string; slugs: string[] }> = [];
  for (const entry of rawHistory) {
    if (!entry || typeof entry !== 'object') continue;
    const role = (entry as { role?: unknown }).role;
    const rawText = (entry as { text?: unknown }).text;
    if (role !== 'user' && role !== 'assistant') continue;
    if (typeof rawText !== 'string') continue;

    const text = rawText.trim().slice(0, maxTurnTextLength(role));
    if (!text) continue;
    // Never treat previous temporary-unavailability or formatting errors as authoritative context
    if (role === 'assistant' && FALLBACK_ERROR_TEXT_RE.test(text)) continue;

    const rawSlugs = (entry as { productSlugs?: unknown }).productSlugs;
    const slugs =
      includeProductSlugs && role === 'assistant' && Array.isArray(rawSlugs)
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
              text: includeProductSlugs
                ? JSON.stringify({ reply: turn.text, slugs: turn.slugs })
                : turn.text,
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

const REGULAR_PRODUCT_BY_SLUG = new Map<string, ProductMetadata>(
  REGULAR_PRODUCTS.map((product) => [product.slug, product])
);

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

function parseEnvPositiveInt(raw: string | undefined, fallback: number): number {
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}

const GEMINI_TIMEOUT_MS = parseEnvPositiveInt(process.env.GEMINI_TIMEOUT_MS, 15_000);
const GEMINI_QUOTA_COOLDOWN_MS = parseEnvPositiveInt(
  process.env.GEMINI_QUOTA_COOLDOWN_MS,
  15 * 60_000
);
const GEMINI_BARE_429_COOLDOWN_MS = parseEnvPositiveInt(
  process.env.GEMINI_BARE_429_COOLDOWN_MS,
  30_000
);
const GEMINI_MAX_RETRY_AFTER_MS = 24 * 60 * 60_000;

export interface CompactPromptProduct {
  slug: string;
  name: string;
  price: number;
  category: ProductMetadata['category'];
  department: ProductMetadata['department'];
  garmentType?: GarmentType;
  gender?: Gender;
  fit?: Fit;
  colors: string[];
  sizes: string[];
  shortDesc: string;
}

function toCompactPromptProduct(product: ProductMetadata): CompactPromptProduct {
  return {
    slug: product.slug,
    name: product.name,
    price: product.price,
    category: product.category,
    department: product.department,
    ...(product.garmentType ? { garmentType: product.garmentType } : {}),
    ...(product.gender ? { gender: product.gender } : {}),
    ...(product.fit ? { fit: product.fit } : {}),
    colors: product.colors.map((c) => c.name),
    sizes: product.sizes,
    shortDesc: product.shortDesc,
  };
}

export function buildAssistantSystemInstruction(
  intent: AssistantIntent,
  enforceStrict: boolean,
  eligibleProducts: ProductMetadata[]
): string {
  if (intent === 'general-knowledge') {
    return (
      'You are a knowledgeable, accurate, helpful assistant answering a general-purpose question across any subject (science, technology, mathematics, history, geography, education, business, economics, programming, literature, environment, everyday advice, comparisons, planning, or brainstorming). ' +
      'DETECTED INTENT: GENERAL KNOWLEDGE. ' +
      'Rules: ' +
      '1) Answer the actual question directly and clearly using relevant conversation history when present. ' +
      '2) Do NOT mention URBAN THREAD or recommend products unless the user explicitly asks about them. ' +
      '3) Adapt length to complexity: keep simple factual answers concise, and use clear paragraphs, bullet lists, or fenced code blocks for multi-step explanations, comparisons, or programming questions. ' +
      '4) Use concrete examples where helpful. ' +
      '5) You do NOT have live internet access or real-time browsing; be transparent when information may be outdated or uncertain, and admit uncertainty rather than inventing facts. ' +
      '6) Respond directly in clear plain text or Markdown (do not wrap your answer in JSON).'
    );
  }

  if (intent === 'fashion-education') {
    return (
      'You are THREAD AI, a knowledgeable fashion educator. ' +
      'DETECTED INTENT: FASHION EDUCATION. ' +
      'Rules: ' +
      '1) Provide accurate, practical fashion guidance covering dress codes, outfit building, colour pairing, fabrics, fits, and garment care, using relevant conversation history for follow-ups. ' +
      '2) Explain meaningful differences clearly with practical examples; use short paragraphs or bullet lists when helpful. ' +
      '3) Do NOT force product recommendations or invent store availability, SKUs, or prices. ' +
      '4) Respond directly in clear plain text or Markdown (do not wrap your answer in JSON).'
    );
  }

  if (intent === 'store-support') {
    return (
      'You are THREAD AI for URBAN THREAD. ' +
      'DETECTED INTENT: STORE SUPPORT. Answer strictly from the verified policies below. Never claim to have checked an individual customer order. ' +
      `${VERIFIED_STORE_POLICY} ` +
      'Return JSON with { "reply": string, "slugs": [] }.'
    );
  }

  const promptCatalog = (enforceStrict ? eligibleProducts : REGULAR_PRODUCTS).map(
    toCompactPromptProduct
  );
  const filterRule = enforceStrict
    ? `DETECTED INTENT: PRODUCT DISCOVERY (STRICT FILTERS ACTIVE). Recommend up to 3 products ONLY from these verified eligible slugs: ${JSON.stringify(eligibleProducts.map((p) => p.slug))}. Never recommend anything outside this list or invent prices, colours, sizes, or slugs.`
    : 'DETECTED INTENT: PRODUCT DISCOVERY. Recommend up to 3 relevant slugs strictly from the catalog below. Never invent products, availability, colours, sizes, or prices.';

  return (
    'You are THREAD AI, a helpful, concise personal shopping assistant for URBAN THREAD. ' +
    'All prices are in INR (₹). ' +
    `${filterRule}\n` +
    'Use recent conversation history only for genuine shopping follow-ups.\n' +
    'Return JSON with { "reply": string, "slugs": string[] } (max 3 exact slugs).\n' +
    'Eligible catalog:\n' +
    JSON.stringify(promptCatalog)
  );
}

export interface ParsedAssistantOutput {
  ok: boolean;
  reply?: string;
  slugs: unknown;
  source: 'json' | 'fenced-json' | 'extracted-json' | 'plain-text' | 'empty' | 'malformed';
}

function extractBalancedJsonObject(raw: string): string | null {
  let start = -1;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
      continue;
    }
    if (ch === '{') {
      if (depth === 0) start = i;
      depth += 1;
    } else if (ch === '}' && depth > 0) {
      depth -= 1;
      if (depth === 0 && start >= 0) {
        const candidate = raw.slice(start, i + 1);
        if (/"reply"\s*:|"slugs"\s*:/.test(candidate)) {
          return candidate;
        }
        start = -1;
      }
    }
  }
  return null;
}

function normalizeParsedPayload(
  value: unknown,
  source: 'json' | 'fenced-json' | 'extracted-json'
): ParsedAssistantOutput {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return { ok: false, slugs: [], source: 'malformed' };
  }
  const obj = value as { reply?: unknown; slugs?: unknown };
  const reply =
    typeof obj.reply === 'string' && obj.reply.trim().length > 0 ? obj.reply.trim() : undefined;
  const slugs = Array.isArray(obj.slugs) ? obj.slugs : [];
  return { ok: true, reply, slugs, source };
}

export function parseGeminiAssistantOutput(rawText: string | undefined): ParsedAssistantOutput {
  const text = typeof rawText === 'string' ? rawText.trim() : '';
  if (!text) {
    return { ok: false, slugs: [], source: 'empty' };
  }

  // 1. Direct JSON parse
  try {
    return normalizeParsedPayload(JSON.parse(text), 'json');
  } catch {
    // continue
  }

  // 2. Markdown-fenced JSON block
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    try {
      return normalizeParsedPayload(JSON.parse(fenceMatch[1].trim()), 'fenced-json');
    } catch {
      // continue
    }
  }

  // 3. Unambiguous balanced JSON object containing reply/slugs surrounded by text
  const extracted = extractBalancedJsonObject(text);
  if (extracted) {
    try {
      return normalizeParsedPayload(JSON.parse(extracted), 'extracted-json');
    } catch {
      // continue
    }
  }

  // 4. Reject obviously broken JSON fragments, otherwise keep safe plain text reply
  if (/^[\[{]/.test(text)) {
    return { ok: false, slugs: [], source: 'malformed' };
  }

  return {
    ok: true,
    reply: text.slice(0, MAX_REPLY_LENGTH),
    slugs: [],
    source: 'plain-text',
  };
}

export type GeminiErrorKind = 'rate-limit' | 'timeout' | 'upstream-error';

export interface ClassifiedGeminiError {
  kind: GeminiErrorKind;
  status?: number;
  isDailyQuota: boolean;
  retryAfterMs?: number;
  safeMessage: string;
}

function sanitizeDiagnosticMessage(raw: string): string {
  return raw
    .replace(/AIza[0-9A-Za-z_-]{10,}/g, '[REDACTED_KEY]')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]')
    .replace(/(api[_-]?key|token|secret)\s*[:=]\s*['"]?[^\s'",}]+/gi, '$1=[REDACTED]')
    .slice(0, 240);
}

function parseRetryAfterHeader(headers: unknown): number | undefined {
  if (!headers) return undefined;
  let getHeader: ((name: string) => string | null | undefined) | null = null;
  if (typeof (headers as { get?: unknown }).get === 'function') {
    getHeader = (name: string) => (headers as { get: (n: string) => string | null }).get(name);
  } else if (typeof headers === 'object') {
    const record = headers as Record<string, unknown>;
    getHeader = (name: string) => {
      const lower = name.toLowerCase();
      for (const key of Object.keys(record)) {
        if (key.toLowerCase() === lower) {
          const val = record[key];
          return typeof val === 'string' || typeof val === 'number' ? String(val) : undefined;
        }
      }
      return undefined;
    };
  }
  if (!getHeader) return undefined;

  const msRaw = getHeader('retry-after-ms');
  if (msRaw) {
    const ms = Number(msRaw);
    if (Number.isFinite(ms) && ms > 0) return Math.min(Math.ceil(ms), GEMINI_MAX_RETRY_AFTER_MS);
  }

  const raw = getHeader('retry-after');
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
    const sec = Number(trimmed);
    if (Number.isFinite(sec) && sec > 0) {
      return Math.min(Math.ceil(sec * 1000), GEMINI_MAX_RETRY_AFTER_MS);
    }
  }
  const dateMs = Date.parse(trimmed);
  if (Number.isFinite(dateMs)) {
    const delta = dateMs - Date.now();
    if (delta > 0) return Math.min(Math.ceil(delta), GEMINI_MAX_RETRY_AFTER_MS);
  }
  return undefined;
}

function parseRetryAfterFromBody(text: string): number | undefined {
  const retryDelayMatch = text.match(/"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/i);
  if (retryDelayMatch) {
    const sec = Number(retryDelayMatch[1]);
    if (Number.isFinite(sec) && sec > 0) {
      return Math.min(Math.ceil(sec * 1000), GEMINI_MAX_RETRY_AFTER_MS);
    }
  }
  const phraseMatch = text.match(/retry\s+(?:in|after)\s+(\d+(?:\.\d+)?)\s*(ms|milliseconds?|s|sec(?:onds?)?|m|min(?:utes?)?|h|hours?)\b/i);
  if (phraseMatch) {
    const val = Number(phraseMatch[1]);
    const unit = phraseMatch[2].toLowerCase();
    if (Number.isFinite(val) && val > 0) {
      const mult = unit.startsWith('ms') || unit.startsWith('millisecond')
        ? 1
        : unit.startsWith('h')
          ? 3_600_000
          : unit.startsWith('m')
            ? 60_000
            : 1000;
      return Math.min(Math.ceil(val * mult), GEMINI_MAX_RETRY_AFTER_MS);
    }
  }
  return undefined;
}

export function classifyGeminiError(err: unknown): ClassifiedGeminiError {
  const obj = err && typeof err === 'object' ? (err as Record<string, unknown>) : {};
  const name = typeof obj.name === 'string' ? obj.name : '';
  const code = typeof obj.code === 'string' ? obj.code : '';
  const rawMessage =
    err instanceof Error ? err.message : typeof obj.message === 'string' ? obj.message : String(err ?? '');
  const bodyStr =
    typeof obj.body === 'string'
      ? obj.body
      : obj.error && typeof obj.error === 'object'
        ? JSON.stringify(obj.error)
        : '';
  const combined = `${name} ${rawMessage} ${bodyStr}`;

  const statusCandidate =
    typeof obj.status === 'number'
      ? obj.status
      : typeof obj.statusCode === 'number'
        ? obj.statusCode
        : obj.error && typeof obj.error === 'object' && typeof (obj.error as { code?: unknown }).code === 'number'
          ? (obj.error as { code: number }).code
          : undefined;

  const isTimeout =
    name === 'APIConnectionTimeoutError' ||
    name === 'ContinuationTimeoutError' ||
    name === 'TimeoutError' ||
    name === 'AbortError' ||
    code === 'ETIMEDOUT' ||
    code === 'ABORT_ERR' ||
    /\b(?:timed?\s*out|request timeout|aborted due to timeout)\b/i.test(rawMessage);

  if (isTimeout) {
    return {
      kind: 'timeout',
      status: statusCandidate,
      isDailyQuota: false,
      safeMessage: sanitizeDiagnosticMessage(rawMessage || 'Gemini request timed out.'),
    };
  }

  const errorStatusText =
    obj.error && typeof obj.error === 'object' && typeof (obj.error as { status?: unknown }).status === 'string'
      ? (obj.error as { status: string }).status
      : '';

  const isRateLimit =
    statusCandidate === 429 ||
    name === 'RateLimitError' ||
    errorStatusText === 'RESOURCE_EXHAUSTED' ||
    /\b(?:too_many_requests|rate[_\s-]?limit(?:ed)?|resource_exhausted|quota\s+(?:exceeded|exhausted)|exceeded\s+your\s+current\s+quota|daily\s+(?:request\s+)?limit)\b/i.test(
      combined
    );

  if (isRateLimit) {
    const isDailyQuota =
      /(?:^|[\s_:-])(?:per[\s_-]*day|daily|rpd|requests?[\s_-]*per[\s_-]*day|generaterequestsperday|perdayperproject)(?:$|[\s_:-])/i.test(
        combined
      ) ||
      (/quota\s+(?:exceeded|exhausted)|exceeded\s+your\s+current\s+quota/i.test(combined) &&
        /\bday\b/i.test(combined));

    const headers =
      obj.headers ??
      (obj.rawResponse && typeof obj.rawResponse === 'object'
        ? (obj.rawResponse as { headers?: unknown }).headers
        : undefined);
    const retryAfterMs =
      parseRetryAfterHeader(headers) ?? parseRetryAfterFromBody(combined);

    return {
      kind: 'rate-limit',
      status: statusCandidate ?? 429,
      isDailyQuota,
      ...(retryAfterMs !== undefined ? { retryAfterMs } : {}),
      safeMessage: sanitizeDiagnosticMessage(rawMessage || 'Rate limit or quota reached.'),
    };
  }

  return {
    kind: 'upstream-error',
    status: statusCandidate,
    isDailyQuota: false,
    safeMessage: sanitizeDiagnosticMessage(rawMessage || 'Upstream Gemini error.'),
  };
}

interface CircuitBreakerState {
  openUntil: number;
  reason: 'daily-quota' | 'rate-limit' | null;
  retryAfterProvided: boolean;
}

const circuitBreakerState: CircuitBreakerState = {
  openUntil: 0,
  reason: null,
  retryAfterProvided: false,
};

export function getGeminiCircuitState(now: number = Date.now()): {
  isOpen: boolean;
  reason: 'daily-quota' | 'rate-limit' | null;
  remainingMs: number;
  retryAfterProvided: boolean;
} {
  if (circuitBreakerState.openUntil > 0 && now >= circuitBreakerState.openUntil) {
    circuitBreakerState.openUntil = 0;
    circuitBreakerState.reason = null;
    circuitBreakerState.retryAfterProvided = false;
  }
  const remainingMs = Math.max(0, circuitBreakerState.openUntil - now);
  return {
    isOpen: remainingMs > 0,
    reason: remainingMs > 0 ? circuitBreakerState.reason : null,
    remainingMs,
    retryAfterProvided: remainingMs > 0 ? circuitBreakerState.retryAfterProvided : false,
  };
}

export function tripGeminiCircuitBreaker(
  classified: ClassifiedGeminiError,
  now: number = Date.now()
): void {
  if (classified.kind !== 'rate-limit') return;
  if (classified.isDailyQuota) {
    const duration = classified.retryAfterMs ?? GEMINI_QUOTA_COOLDOWN_MS;
    circuitBreakerState.openUntil = now + duration;
    circuitBreakerState.reason = 'daily-quota';
    circuitBreakerState.retryAfterProvided = classified.retryAfterMs !== undefined;
    return;
  }
  if (classified.retryAfterMs !== undefined && classified.retryAfterMs > 0) {
    circuitBreakerState.openUntil = now + classified.retryAfterMs;
    circuitBreakerState.reason = 'rate-limit';
    circuitBreakerState.retryAfterProvided = true;
    return;
  }
  // Short bounded cooldown for bare 429s without Retry-After; never fabricate Retry-After header.
  circuitBreakerState.openUntil = now + GEMINI_BARE_429_COOLDOWN_MS;
  circuitBreakerState.reason = 'rate-limit';
  circuitBreakerState.retryAfterProvided = false;
}

export function resetGeminiCircuitBreaker(): void {
  circuitBreakerState.openUntil = 0;
  circuitBreakerState.reason = null;
  circuitBreakerState.retryAfterProvided = false;
}

export async function runWithTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      const err = new Error(`Gemini request timed out after ${timeoutMs}ms.`);
      err.name = 'TimeoutError';
      reject(err);
    }, timeoutMs);
  });

  // Prevent unhandled rejection if the underlying request settles after timeout fires.
  promise.catch(() => {});

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

export interface AssistantInteractionErrorMeta {
  code?: number | string;
  status?: string;
  message?: string;
}

export interface AssistantInteractionResponse {
  output_text?: string;
  status?: string;
  error?: AssistantInteractionErrorMeta;
  stepTypes?: string[];
  stepCount?: number;
  extractedModelText?: string;
}

export interface AssistantInteractionRequest {
  model: string;
  store: false;
  automatic_continuation: false;
  system_instruction: string;
  input: string | ConversationInputStep[];
  response_format?: {
    type: 'text';
    mime_type: 'application/json';
    schema: Record<string, unknown>;
  };
}

export type AssistantCaller = (
  body: AssistantInteractionRequest,
  options: { timeout: number; maxRetries: number }
) => Promise<AssistantInteractionResponse>;

/**
 * Extracts text parts solely from the latest `model_output` step(s), stopping at
 * the latest `user_input` step and strictly ignoring `thought` steps so internal
 * reasoning is never exposed.
 */
export function extractModelOutputTextFromSteps(steps: unknown): string | undefined {
  if (!Array.isArray(steps) || steps.length === 0) return undefined;
  const textParts: string[] = [];
  let collecting = false;

  outer: for (let i = steps.length - 1; i >= 0; i--) {
    const step = steps[i];
    if (!step || typeof step !== 'object') continue;
    const stepType = (step as { type?: unknown }).type;
    if (stepType === 'user_input') break;
    if (stepType === 'thought') continue;
    if (stepType !== 'model_output') {
      if (collecting) break;
      continue;
    }
    const content = (step as { content?: unknown }).content;
    if (!Array.isArray(content)) continue;
    for (let j = content.length - 1; j >= 0; j--) {
      const item = content[j];
      if (!item || typeof item !== 'object') continue;
      if ((item as { type?: unknown }).type === 'text') {
        const text = (item as { text?: unknown }).text;
        if (typeof text === 'string' && text.length > 0) {
          collecting = true;
          textParts.push(text);
        }
      } else if (collecting) {
        break outer;
      }
    }
  }

  const joined = textParts.reverse().join('').trim();
  return joined.length > 0 ? joined : undefined;
}

export function resolveInteractionText(interaction: AssistantInteractionResponse): {
  text: string | undefined;
  usedStepsFallback: boolean;
} {
  if (typeof interaction.output_text === 'string' && interaction.output_text.trim().length > 0) {
    return { text: interaction.output_text, usedStepsFallback: false };
  }
  if (
    typeof interaction.extractedModelText === 'string' &&
    interaction.extractedModelText.trim().length > 0
  ) {
    return { text: interaction.extractedModelText, usedStepsFallback: true };
  }
  return { text: undefined, usedStepsFallback: false };
}

function toSafeInteractionError(rawError: unknown): AssistantInteractionErrorMeta | undefined {
  if (!rawError || typeof rawError !== 'object') return undefined;
  const errObj = rawError as { code?: unknown; status?: unknown; message?: unknown };
  const safe: AssistantInteractionErrorMeta = {};
  if (typeof errObj.code === 'number' || typeof errObj.code === 'string') {
    safe.code = errObj.code;
  }
  if (typeof errObj.status === 'string') {
    safe.status = errObj.status.slice(0, 64);
  }
  if (typeof errObj.message === 'string' && errObj.message.trim().length > 0) {
    safe.message = sanitizeDiagnosticMessage(errObj.message.trim());
  }
  return Object.keys(safe).length > 0 ? safe : undefined;
}

const defaultAssistantCaller: AssistantCaller | null = ai
  ? async (body, options) => {
      const interaction = await ai.interactions.create(
        body as Parameters<typeof ai.interactions.create>[0],
        options as Parameters<typeof ai.interactions.create>[1]
      );
      const raw = interaction as {
        output_text?: unknown;
        status?: unknown;
        error?: unknown;
        steps?: unknown;
      };
      const outputText = typeof raw.output_text === 'string' ? raw.output_text : undefined;
      const steps = Array.isArray(raw.steps) ? raw.steps : undefined;
      const stepTypes = steps
        ? steps
            .map((s) =>
              s && typeof s === 'object' && typeof (s as { type?: unknown }).type === 'string'
                ? (s as { type: string }).type
                : 'unknown'
            )
            .slice(0, 20)
        : undefined;
      const extractedModelText =
        !outputText || outputText.trim().length === 0
          ? extractModelOutputTextFromSteps(steps)
          : undefined;
      return {
        output_text: outputText,
        status: typeof raw.status === 'string' ? raw.status : undefined,
        error: toSafeInteractionError(raw.error),
        stepTypes,
        stepCount: steps?.length,
        ...(extractedModelText ? { extractedModelText } : {}),
      };
    }
  : null;

export function createAssistantHandler(
  caller: AssistantCaller | null,
  timeoutMs: number = GEMINI_TIMEOUT_MS
) {
  return async (req: express.Request, res: express.Response): Promise<void> => {
    const message =
      typeof req.body?.message === 'string'
        ? req.body.message.trim().slice(0, MAX_MESSAGE_LENGTH)
        : '';
    if (!message) {
      res.status(400).json({ error: 'Message is required.' });
      return;
    }

    const intent = classifyAssistantIntent(message, req.body?.history);
    if (intent === 'reset') {
      res.json({
        reply:
          'Your previous shopping filters have been cleared. Ask me anything, or tell me what you would like to look for next.',
        slugs: [],
      });
      return;
    }

    if (intent === 'store-support') {
      const deterministicSupport = getDeterministicStoreSupportReply(message);
      if (deterministicSupport) {
        res.json({
          reply: deterministicSupport,
          slugs: [],
        });
        return;
      }
    }

    const deterministicFashionEdu =
      intent === 'fashion-education' ? getDeterministicFashionEducationReply(message) : null;
    const preferGeminiForFashion =
      intent === 'fashion-education' &&
      shouldUseGeminiForFashionEducation(message, req.body?.history);
    if (deterministicFashionEdu && !preferGeminiForFashion) {
      res.json({
        reply: deterministicFashionEdu,
        slugs: [],
      });
      return;
    }

    const constraints =
      intent === 'product-discovery'
        ? extractConstraints(message, req.body?.history)
        : { ambiguousNotes: [] as string[] };
    const enforceStrict = intent === 'product-discovery' && hasStrictConstraints(constraints);

    if (intent === 'product-discovery' && constraints.conflict) {
      res.json({
        reply: formatNoMatchReply(constraints),
        slugs: [],
      });
      return;
    }

    const eligibleProducts = enforceStrict
      ? REGULAR_PRODUCTS.filter((product) => matchesConstraints(product, constraints))
      : REGULAR_PRODUCTS;

    if (enforceStrict && eligibleProducts.length === 0) {
      res.json({
        reply: formatNoMatchReply(constraints),
        slugs: [],
      });
      return;
    }

    if (!caller) {
      if (deterministicFashionEdu) {
        res.json({ reply: deterministicFashionEdu, slugs: [] });
        return;
      }
      res.status(503).json({
        error: 'Our AI assistant is temporarily unavailable.',
        code: 'UNAVAILABLE',
      });
      return;
    }

    const circuit = getGeminiCircuitState();
    if (circuit.isOpen) {
      if (deterministicFashionEdu) {
        res.json({ reply: deterministicFashionEdu, slugs: [] });
        return;
      }
      if (circuit.retryAfterProvided && circuit.remainingMs > 0) {
        res.setHeader('Retry-After', String(Math.ceil(circuit.remainingMs / 1000)));
      }
      res.status(429).json({
        error: 'Our AI assistant is temporarily unavailable due to a usage limit.',
        code: 'RATE_LIMITED',
      });
      return;
    }

    const conversationInput = buildConversationInput(req.body?.history, message, intent);

    const systemInstruction = buildAssistantSystemInstruction(
      intent,
      enforceStrict,
      eligibleProducts
    );

    const useStructuredJson = intent === 'product-discovery';
    const requestBody: AssistantInteractionRequest = {
      model: 'gemini-helium',
      store: false,
      automatic_continuation: false,
      system_instruction: systemInstruction,
      input: conversationInput,
      ...(useStructuredJson
        ? {
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: {
                type: 'object',
                properties: {
                  reply: {
                    type: 'string',
                    description:
                      'Helpful, accurate response matching the detected intent. Keep simple answers concise; use clear paragraphs, bullet lists, or fenced code blocks when helpful.',
                  },
                  slugs: {
                    type: 'array',
                    items: { type: 'string' },
                    description:
                      'Up to 3 exact product slugs from the eligible catalog for PRODUCT DISCOVERY.',
                  },
                },
                required: ['reply', 'slugs'],
              },
            },
          }
        : {}),
    };

    try {
      const interaction = await runWithTimeout(
        caller(requestBody, { timeout: timeoutMs, maxRetries: 0 }),
        timeoutMs
      );

      const status = interaction.status;
      const isTerminalFailureStatus =
        typeof status === 'string' &&
        /^(?:failed|cancelled|canceled|blocked)$/i.test(status);
      const isNonCompletedStatus =
        typeof status === 'string' && status.length > 0 && status !== 'completed';

      const { text: resolvedText, usedStepsFallback } = resolveInteractionText(interaction);
      const logAnomaly = (reason: string, parsedSource?: string) => {
        console.warn('Assistant interaction anomaly:', {
          reason,
          intent,
          status: status ?? 'unknown',
          stepCount: interaction.stepCount,
          stepTypes: interaction.stepTypes,
          usedStepsFallback,
          ...(parsedSource ? { parsedSource } : {}),
          ...(interaction.error
            ? {
                errorCode: interaction.error.code,
                errorStatus: interaction.error.status,
                errorMessage: interaction.error.message,
              }
            : {}),
        });
      };

      if (usedStepsFallback) {
        logAnomaly('missing-output-text-recovered-from-steps');
      }

      if (isTerminalFailureStatus) {
        logAnomaly('terminal-interaction-status');
        if (intent !== 'product-discovery') {
          res.json({
            reply:
              deterministicFashionEdu ??
              'Our AI assistant is temporarily unavailable to answer this question right now. Please try again shortly.',
            slugs: [],
          });
          return;
        }
        if (enforceStrict && eligibleProducts.length > 0) {
          const recovery = selectDeterministicMatches(eligibleProducts, constraints, 3);
          res.json({
            reply: formatConstraintRecoveryReply(constraints, recovery.length),
            slugs: recovery.map((p) => p.slug),
          });
          return;
        }
        res.json({
          reply:
            'I had trouble generating product recommendations just now. You can browse the collection or ask with a specific category, colour, size, or budget.',
          slugs: [],
        });
        return;
      }

      const parsed = parseGeminiAssistantOutput(resolvedText);

      if (isNonCompletedStatus) {
        logAnomaly('non-completed-status', parsed.source);
      }

      if (!parsed.ok || !parsed.reply) {
        logAnomaly(
          parsed.source === 'empty'
            ? 'empty-output'
            : parsed.source === 'malformed'
              ? 'malformed-output'
              : 'missing-reply',
          parsed.source
        );
      }

      if (intent !== 'product-discovery') {
        const unavailableText =
          'Our AI assistant is temporarily unavailable to answer this question right now. Please try again shortly.';
        res.json({
          reply: parsed.reply?.slice(0, MAX_REPLY_LENGTH) ?? deterministicFashionEdu ?? unavailableText,
          slugs: [],
        });
        return;
      }

      const { validSlugs, strippedReasons } = validateRecommendedSlugs(parsed.slugs, constraints);
      const hadConstraintRejection = Object.values(strippedReasons).some((reasons) =>
        reasons.some((r) => isConstraintRejectionReason(r))
      );

      // Never return a false "no match" message when eligible products exist.
      if (enforceStrict && validSlugs.length === 0 && eligibleProducts.length > 0) {
        const recovery = selectDeterministicMatches(eligibleProducts, constraints, 3);
        res.json({
          reply: formatConstraintRecoveryReply(constraints, recovery.length),
          slugs: recovery.map((p) => p.slug),
        });
        return;
      }

      if (!parsed.ok && validSlugs.length === 0) {
        res.json({
          reply:
            'I had trouble formatting product recommendations just now. You can browse the collection or ask with a specific category, colour, size, or budget.',
          slugs: [],
        });
        return;
      }

      let reply =
        parsed.reply ??
        (validSlugs.length > 0
          ? 'Here are matching pieces from the URBAN THREAD collection:'
          : 'I could not select specific recommendations just now. Please try refining your request with a category, colour, size, or budget.');

      if (enforceStrict && hadConstraintRejection && validSlugs.length > 0) {
        reply = `${reply} (Showing only pieces that match all of your requested filters.)`;
      }

      res.json({
        reply,
        slugs: validSlugs,
      });
    } catch (err) {
      const classified = classifyGeminiError(err);
      const errorCode =
        classified.kind === 'rate-limit'
          ? 'RATE_LIMITED'
          : classified.kind === 'timeout'
            ? 'TIMEOUT'
            : 'UPSTREAM_ERROR';
      console.error(
        `Assistant error: ${JSON.stringify({
          kind: classified.kind,
          status: classified.status ?? null,
          code: errorCode,
          isDailyQuota: classified.isDailyQuota,
          ...(classified.retryAfterMs !== undefined ? { retryAfterMs: classified.retryAfterMs } : {}),
          message: classified.safeMessage.replace(/\s+/g, ' ').trim(),
        })}`
      );

      if (classified.kind === 'rate-limit') {
        tripGeminiCircuitBreaker(classified);
        if (deterministicFashionEdu) {
          res.json({ reply: deterministicFashionEdu, slugs: [] });
          return;
        }
        if (classified.retryAfterMs !== undefined && classified.retryAfterMs > 0) {
          res.setHeader('Retry-After', String(Math.ceil(classified.retryAfterMs / 1000)));
        }
        res.status(429).json({
          error: 'Our AI assistant is temporarily unavailable due to a usage limit.',
          code: 'RATE_LIMITED',
        });
        return;
      }

      if (classified.kind === 'timeout') {
        if (deterministicFashionEdu) {
          res.json({ reply: deterministicFashionEdu, slugs: [] });
          return;
        }
        res.status(504).json({
          error: 'Our AI assistant took too long to respond.',
          code: 'TIMEOUT',
        });
        return;
      }

      if (deterministicFashionEdu) {
        res.json({ reply: deterministicFashionEdu, slugs: [] });
        return;
      }

      res.status(500).json({
        error: 'Unable to generate recommendation right now.',
        code: 'UPSTREAM_ERROR',
      });
    }
  };
}

app.post('/api/assistant', createAssistantHandler(defaultAssistantCaller));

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
