import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Check, ChevronUp, Mic, Minus, Sparkles, X } from 'lucide-react';
import { formatINR, Product, PRODUCTS } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ImageWithFallback } from './ImageWithFallback';
import {
  classifyAssistantIntent,
  extractConstraints,
  formatConstraintRecoveryReply,
  formatNoMatchReply,
  getDeterministicFashionEducationReply,
  getDeterministicStoreSupportReply,
  hasStrictConstraints,
  matchesConstraints,
  MAX_HISTORY_TURNS,
  MAX_MESSAGE_LENGTH,
  selectDeterministicMatches,
  shouldUseGeminiForFashionEducation,
} from '../lib/assistantFilters';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  products?: Product[];
  fallback?: boolean;
}

const SUGGESTED = [
  'Recommend an outfit for me.',
  "Find men's clothing under ₹2,000.",
  "Show me women's perfumes.",
  'Recommend aviator sunglasses.',
  'Help me find matching accessories.',
  'How do I track my order?',
];

const OFFLINE_DEFINITIONAL_RE =
  /^(?:what\s+(?:is|are|was|were)|how\s+(?:does|do|is)|why\s+(?:is|are|do|does)|explain|define|tell\s+me\s+about|what(?:'s|\s+is)\s+the\s+difference\s+between|difference\s+between)\b/i;

function getOfflineGeneralKnowledgeReply(query: string): string | null {
  const q = query.trim().toLowerCase();
  if (!OFFLINE_DEFINITIONAL_RE.test(q) && !/\bram\b.*\bstorage\b/.test(q)) {
    return null;
  }
  if (/\bchargers?\b/.test(q)) {
    return 'A charger is a device that supplies electrical energy to recharge a rechargeable battery, such as in a phone, laptop, or tablet. It converts wall power (AC) into controlled low-voltage direct current (DC) safe for the battery.';
  }
  if (/\b(?:artificial\s+intelligence|\bai\b)\b/.test(q)) {
    return 'Artificial intelligence (AI) refers to computer systems designed to perform tasks that usually require human intelligence, such as understanding language, recognizing patterns, reasoning, and generating text or images.';
  }
  if (/\bwi[-\s]?fi\b/.test(q)) {
    return 'Wi-Fi is a wireless networking technology that uses radio waves to let devices like phones and laptops connect to a local network and the internet without physical cables.';
  }
  if (/\bram\b/.test(q) && /\bstorage\b/.test(q)) {
    return 'RAM is temporary, high-speed memory a device uses for apps and tasks running right now, and it clears when powered off. Storage (like an SSD) holds your files, photos, and installed apps permanently.';
  }
  if (/\bcloud\s+computing\b/.test(q)) {
    return 'Cloud computing is the delivery of computing resources—such as servers, storage, and software—over the internet rather than storing and running everything on a local device.';
  }
  return null;
}

function toUserHistoryTurns(userHistory: string[]) {
  return userHistory
    .slice(-MAX_HISTORY_TURNS)
    .map((text) => ({ role: 'user' as const, text }));
}

function isZeroQuotaMessage(text: string, userHistory: string[] = []): boolean {
  const trimmed = text.trim().slice(0, MAX_MESSAGE_LENGTH);
  if (!trimmed) return false;
  const historyTurns = toUserHistoryTurns(userHistory);
  const intent = classifyAssistantIntent(trimmed, historyTurns);
  if (intent === 'reset') return true;
  if (intent === 'store-support') return getDeterministicStoreSupportReply(trimmed) !== null;
  if (intent === 'fashion-education') {
    return (
      !shouldUseGeminiForFashionEducation(trimmed, historyTurns) &&
      getDeterministicFashionEducationReply(trimmed) !== null
    );
  }
  return false;
}

const FALLBACK_UNAVAILABLE_TEXT =
  'Our AI assistant is temporarily unavailable right now. You can still browse our collection, ask about store policies, or try again shortly.';

export function localConciergeReply(
  query: string,
  userHistory: string[] = []
): { text: string; products: Product[] } {
  const trimmed = query.trim().slice(0, MAX_MESSAGE_LENGTH);
  if (!trimmed) {
    return { text: FALLBACK_UNAVAILABLE_TEXT, products: [] };
  }

  const boundedHistory = toUserHistoryTurns(userHistory);
  const intent = classifyAssistantIntent(trimmed, boundedHistory);
  if (intent === 'reset') {
    return {
      text: 'Cleared your previous shopping filters. Tell me what you would like to explore next.',
      products: [],
    };
  }
  if (intent === 'store-support') {
    return {
      text: getDeterministicStoreSupportReply(trimmed) || FALLBACK_UNAVAILABLE_TEXT,
      products: [],
    };
  }
  if (intent === 'fashion-education') {
    return {
      text: getDeterministicFashionEducationReply(trimmed) || FALLBACK_UNAVAILABLE_TEXT,
      products: [],
    };
  }
  if (intent === 'general-knowledge') {
    return {
      text: getOfflineGeneralKnowledgeReply(trimmed) || FALLBACK_UNAVAILABLE_TEXT,
      products: [],
    };
  }

  const regular = PRODUCTS.filter((p) => !p.testingOnly);
  const constraints = extractConstraints(trimmed, boundedHistory);
  const hasStrict = hasStrictConstraints(constraints);

  const hasQualifierFilters = Boolean(
    constraints.minPrice !== undefined ||
      constraints.maxPrice !== undefined ||
      constraints.gendersAny?.length ||
      constraints.excludedGenders?.length ||
      constraints.colorsAny?.length ||
      constraints.excludedColors?.length ||
      constraints.notAvailableInColors?.length ||
      constraints.sizesAny?.length ||
      constraints.fitsAny?.length ||
      constraints.fitsAll?.length ||
      constraints.excludedFits?.length ||
      constraints.garmentTypesAny?.length ||
      constraints.excludedGarmentTypes?.length ||
      constraints.unsupportedGarmentTerms?.length ||
      constraints.conflict
  );

  const outfitMode = /\b(?:outfit|full\s+look)\b/i.test(trimmed);
  if (outfitMode && !hasStrict) {
    return {
      text: 'An architectural Autumn / Winter look: layer the Double-Breasted Wool Overcoat over our Relaxed Cashmere Crewneck, Pleated Wide-Leg Trousers, and Calfskin Chelsea Boots.',
      products: [
        regular.find((p) => p.slug === 'double-breasted-wool-overcoat'),
        regular.find((p) => p.slug === 'pleated-wide-leg-trousers'),
        regular.find((p) => p.slug === 'calfskin-chelsea-boots'),
      ].filter((p): p is Product => Boolean(p)),
    };
  }

  const accessoriesMode = /\bmatching\s+accessor(?:y|ies)\b/i.test(trimmed);
  if (accessoriesMode && !hasQualifierFilters) {
    return {
      text: 'To complement our charcoal and warm beige tailoring, pair full-grain calfskin leather with brushed metal hardware and Noir Vetiver:',
      products: [
        regular.find((p) => p.slug === 'full-grain-calfskin-bifold'),
        regular.find((p) => p.slug === 'brushed-buckle-dress-belt'),
        regular.find((p) => p.slug === 'noir-vetiver-eau-de-parfum'),
      ].filter((p): p is Product => Boolean(p)),
    };
  }

  if (hasStrict) {
    const matches = regular.filter((p) => matchesConstraints(p, constraints));
    if (matches.length === 0) {
      return {
        text: formatNoMatchReply(constraints),
        products: [],
      };
    }
    const top = selectDeterministicMatches(matches, constraints, 3);
    return {
      text: formatConstraintRecoveryReply(constraints, top.length),
      products: top,
    };
  }

  const q = trimmed.toLowerCase();
  const hits = regular
    .filter((p) => `${p.name} ${p.shortDesc} ${p.searchKeywords}`.toLowerCase().includes(q))
    .slice(0, 3);

  if (hits.length > 0) {
    return {
      text: 'Here are matching pieces from the current collection:',
      products: hits,
    };
  }

  return {
    text: FALLBACK_UNAVAILABLE_TEXT,
    products: [],
  };
}

function renderInlineMarkdown(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRe = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let tokenIdx = 0;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    const key = `${keyPrefix}-${tokenIdx++}`;
    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="font-mono text-[12px] bg-light-surface-container px-1 py-0.5 border border-light-outline-variant/60 break-words"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key} className="font-semibold text-light-on-surface">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(<em key={key}>{token.slice(1, -1)}</em>);
    }
    lastIndex = tokenRe.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

function FormattedMessageText({ text, isUser }: { text: string; isUser: boolean }) {
  if (isUser) {
    return <p className="font-body text-body-sm text-pretty whitespace-pre-wrap">{text}</p>;
  }

  const segments: Array<{ kind: 'text' | 'code'; content: string }> = [];
  const fenceRe = /```(?:[\w+#.-]+)?\n?([\s\S]*?)```/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = fenceRe.exec(text)) !== null) {
    if (match.index > lastIdx) {
      segments.push({ kind: 'text', content: text.slice(lastIdx, match.index) });
    }
    segments.push({ kind: 'code', content: match[1].replace(/\n$/, '') });
    lastIdx = fenceRe.lastIndex;
  }
  if (lastIdx < text.length) {
    segments.push({ kind: 'text', content: text.slice(lastIdx) });
  }

  const elements: React.ReactNode[] = [];

  segments.forEach((seg, segIdx) => {
    if (seg.kind === 'code') {
      elements.push(
        <pre
          key={`code-${segIdx}`}
          className="overflow-x-auto bg-light-surface-container-low border border-light-outline-variant p-2 text-[12px] leading-relaxed font-mono text-light-on-surface"
        >
          <code>{seg.content}</code>
        </pre>
      );
      return;
    }

    const blocks = seg.content.split(/\n{2,}/);
    blocks.forEach((rawBlock, blockIdx) => {
      const block = rawBlock.trim();
      if (!block) return;
      const lines = block.split('\n').map((l) => l.trimEnd());
      const isBulletList = lines.every((l) => /^[-*•]\s+/.test(l.trim()));
      const isOrderedList = lines.every((l) => /^\d+[.)]\s+/.test(l.trim()));

      if (isBulletList) {
        elements.push(
          <ul
            key={`ul-${segIdx}-${blockIdx}`}
            className="list-disc pl-4 space-y-1 font-body text-body-sm text-pretty"
          >
            {lines.map((line, lineIdx) => (
              <li key={lineIdx}>
                {renderInlineMarkdown(
                  line.trim().replace(/^[-*•]\s+/, ''),
                  `ul-${segIdx}-${blockIdx}-${lineIdx}`
                )}
              </li>
            ))}
          </ul>
        );
      } else if (isOrderedList) {
        elements.push(
          <ol
            key={`ol-${segIdx}-${blockIdx}`}
            className="list-decimal pl-4 space-y-1 font-body text-body-sm text-pretty"
          >
            {lines.map((line, lineIdx) => (
              <li key={lineIdx}>
                {renderInlineMarkdown(
                  line.trim().replace(/^\d+[.)]\s+/, ''),
                  `ol-${segIdx}-${blockIdx}-${lineIdx}`
                )}
              </li>
            ))}
          </ol>
        );
      } else {
        elements.push(
          <p
            key={`p-${segIdx}-${blockIdx}`}
            className="font-body text-body-sm text-pretty whitespace-pre-line"
          >
            {renderInlineMarkdown(block, `p-${segIdx}-${blockIdx}`)}
          </p>
        );
      }
    });
  });

  return <div className="space-y-2">{elements}</div>;
}

export function ThreadAI() {
  const { navigate, addToCart } = useStore();
  const [mode, setMode] = useState<'closed' | 'open' | 'minimized'>('closed');
  const [panelMounted, setPanelMounted] = useState(false);
  const [panelVisible, setPanelVisible] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [micNote, setMicNote] = useState(false);
  const [addedSlug, setAddedSlug] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Welcome to URBAN THREAD. I am THREAD AI, your personal assistant. Ask me for outfit styling, fragrances, eyewear, accessories, order support, or general questions.',
    },
  ]);

  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const rateLimitedUntilRef = useRef<number>(0);

  // Smooth open/close transition lifecycle for chat window
  useEffect(() => {
    if (mode === 'open') {
      setPanelMounted(true);
      const id = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setPanelVisible(true));
      });
      const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 200);
      return () => {
        window.cancelAnimationFrame(id);
        window.clearTimeout(focusTimer);
      };
    }
    setPanelVisible(false);
    const t = window.setTimeout(() => setPanelMounted(false), 260);
    return () => window.clearTimeout(t);
  }, [mode]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleQuickAdd = (prod: Product) => {
    addToCart(prod);
    setAddedSlug(prod.slug);
    window.setTimeout(() => {
      setAddedSlug((curr) => (curr === prod.slug ? null : curr));
    }, 1200);
  };

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim().slice(0, MAX_MESSAGE_LENGTH);
    if (!text || loading) return;

    const history = messages
      .filter((msg) => msg.id !== 'welcome' && !msg.fallback)
      .slice(-MAX_HISTORY_TURNS)
      .map((msg) => ({
        role: msg.role,
        text: msg.text,
        ...(msg.role === 'assistant' && msg.products && msg.products.length > 0
          ? { productSlugs: msg.products.map((p) => p.slug) }
          : {}),
      }));

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const userHistory = messages
      .filter((msg) => msg.id !== 'welcome' && msg.role === 'user')
      .slice(-MAX_HISTORY_TURNS)
      .map((msg) => msg.text);

    const logFallbackDiagnostic = (reason: string, meta: Record<string, unknown> = {}) => {
      console.warn('THREAD AI fallback', { reason, ...meta });
    };

    const appendFallback = () => {
      const fallback = localConciergeReply(text, userHistory);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: fallback.text,
          products: fallback.products,
          fallback: true,
        },
      ]);
    };

    // Avoid repeatedly hitting Gemini-backed routes during a rate-limit cooldown,
    // while still allowing zero-quota deterministic routes to hit the backend.
    if (Date.now() < rateLimitedUntilRef.current && !isZeroQuotaMessage(text, userHistory)) {
      logFallbackDiagnostic('client-cooldown', {
        remainingMs: Math.max(0, rateLimitedUntilRef.current - Date.now()),
      });
      appendFallback();
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const requestTimer = window.setTimeout(() => controller.abort(), 18_000);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history }),
        signal: controller.signal,
      });

      if (res.status === 429) {
        const retryAfterHeader = res.headers.get('Retry-After');
        let cooldownMs = 30_000;
        if (retryAfterHeader) {
          const secs = Number(retryAfterHeader);
          if (Number.isFinite(secs) && secs > 0) {
            cooldownMs = Math.min(Math.ceil(secs * 1000), 15 * 60_000);
          } else {
            const parsedDate = Date.parse(retryAfterHeader);
            if (Number.isFinite(parsedDate) && parsedDate > Date.now()) {
              cooldownMs = Math.min(parsedDate - Date.now(), 15 * 60_000);
            }
          }
        }
        rateLimitedUntilRef.current = Date.now() + cooldownMs;
        let serverCode: string | undefined;
        try {
          const errBody = (await res.json()) as { code?: unknown };
          if (typeof errBody?.code === 'string') serverCode = errBody.code;
        } catch {
          // ignore non-JSON error body
        }
        logFallbackDiagnostic('http-error', {
          status: res.status,
          code: serverCode ?? 'RATE_LIMITED',
          cooldownMs,
        });
        appendFallback();
        return;
      }

      if (!res.ok) {
        let serverCode: string | undefined;
        try {
          const errBody = (await res.json()) as { code?: unknown };
          if (typeof errBody?.code === 'string') serverCode = errBody.code;
        } catch {
          // ignore non-JSON error body
        }
        logFallbackDiagnostic('http-error', {
          status: res.status,
          code: serverCode ?? 'HTTP_ERROR',
        });
        appendFallback();
        return;
      }

      let data: { reply?: unknown; slugs?: unknown };
      try {
        data = (await res.json()) as { reply?: unknown; slugs?: unknown };
      } catch {
        logFallbackDiagnostic('invalid-payload', { status: res.status });
        appendFallback();
        return;
      }

      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        logFallbackDiagnostic('invalid-payload', { status: res.status });
        appendFallback();
        return;
      }

      const rawSlugs = Array.isArray(data.slugs) ? data.slugs : [];
      const seenSlugs = new Set<string>();
      const recommended = rawSlugs
        .filter((s): s is string => typeof s === 'string')
        .map((s) => PRODUCTS.find((p) => p.slug === s && !p.testingOnly))
        .filter((p): p is Product => {
          if (!p || seenSlugs.has(p.slug)) return false;
          seenSlugs.add(p.slug);
          return true;
        })
        .slice(0, 3);

      const serverReply = typeof data.reply === 'string' ? data.reply.trim() : '';
      if (!serverReply && recommended.length === 0) {
        logFallbackDiagnostic('empty-payload', { status: res.status });
        appendFallback();
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: serverReply || 'Here are matching pieces from the URBAN THREAD collection:',
            products: recommended,
            fallback: false,
          },
        ]);
      }
    } catch (err) {
      const errorName = err instanceof Error ? err.name : 'unknown';
      if (errorName === 'AbortError') {
        logFallbackDiagnostic('timeout-abort', { timeoutMs: 18_000 });
      } else {
        logFallbackDiagnostic('network-error', { errorName });
      }
      appendFallback();
    } finally {
      window.clearTimeout(requestTimer);
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-gutter-sm">
      {panelMounted && (
        <section
          aria-label="THREAD AI Personal Shopping Assistant"
          className={`w-[calc(100vw-2rem)] sm:w-[390px] max-w-[390px] bg-light-surface-container-lowest border border-light-outline-variant shadow-2xl flex flex-col overflow-hidden origin-bottom-right transition-all duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            panelVisible
              ? 'opacity-100 translate-y-0 scale-100'
              : 'opacity-0 translate-y-3 scale-[0.97] pointer-events-none'
          }`}
        >
          <header className="bg-light-primary text-light-on-primary px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm min-w-0">
              <span className="w-8 h-8 rounded-full bg-beige-subtle text-charcoal inline-flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <h2 className="font-title text-title-sm text-light-on-primary tracking-wider uppercase truncate">
                  THREAD AI
                </h2>
                <p className="font-label text-label-sm text-beige-subtle truncate">
                  Your Personal Shopping Assistant
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                aria-label="Minimize THREAD AI"
                onClick={() => setMode('minimized')}
                className="ut-btn w-8 h-8 inline-flex items-center justify-center text-light-on-primary hover:bg-light-primary-container cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Close THREAD AI"
                onClick={() => setMode('closed')}
                className="ut-btn w-8 h-8 inline-flex items-center justify-center text-light-on-primary hover:bg-light-primary-container cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </header>

          <div className="p-gutter-md bg-light-surface flex flex-col gap-gutter-sm max-h-[min(360px,52dvh)] overflow-y-auto">
            {messages.map((msg) => (
              <div key={msg.id} className="flex flex-col gap-gutter-xs ut-message-in">
                <div
                  className={
                    msg.role === 'user'
                      ? 'self-end bg-light-primary text-light-on-primary p-gutter-sm max-w-[85%]'
                      : 'self-start bg-light-surface-container-lowest border border-light-outline-variant p-gutter-sm w-full'
                  }
                >
                  {msg.role === 'assistant' && (
                    <p className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant mb-1">
                      THREAD AI
                    </p>
                  )}
                  <FormattedMessageText text={msg.text} isUser={msg.role === 'user'} />
                </div>

                {msg.products && msg.products.length > 0 && (
                  <div className="flex flex-col gap-1.5">
                    {msg.products.map((prod, idx) => {
                      const isAdded = addedSlug === prod.slug;
                      return (
                        <div
                          key={prod.slug}
                          style={{ animationDelay: `${idx * 65}ms` }}
                          className="ut-message-in flex items-center gap-gutter-sm border border-light-outline-variant bg-light-surface-container-lowest p-2 transition-colors hover:border-light-primary"
                        >
                          <button
                            type="button"
                            onClick={() => navigate(`/product/${prod.slug}`)}
                            aria-label={`View ${prod.name}`}
                            className="shrink-0 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-light-primary"
                          >
                            <ImageWithFallback
                              src={prod.image}
                              alt={prod.name}
                              className="w-10 h-12 object-cover bg-light-surface-container-low"
                            />
                          </button>
                          <div className="flex-1 min-w-0">
                            <button
                              type="button"
                              onClick={() => navigate(`/product/${prod.slug}`)}
                              className="font-title text-label-md text-light-on-surface hover:underline text-left block truncate w-full cursor-pointer"
                            >
                              {prod.name}
                            </button>
                            <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                              {formatINR(prod.price)}
                            </p>
                            <p className="font-body text-[11px] text-light-on-surface-variant/85 truncate">
                              {prod.defaultSize} · {prod.colors[0]?.name ?? 'Charcoal Black'}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(prod)}
                            className={`ut-btn px-2 py-1 border font-label text-[11px] uppercase tracking-wider shrink-0 cursor-pointer inline-flex items-center gap-1 ${
                              isAdded
                                ? 'border-success bg-success text-on-success'
                                : 'border-light-primary text-light-primary hover:bg-light-primary hover:text-light-on-primary'
                            }`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="w-3 h-3" />
                                <span>Added</span>
                              </>
                            ) : (
                              <span>Add</span>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}

            {messages.length === 1 && (
              <div className="flex flex-wrap gap-1.5 pt-1 ut-fade-in">
                {SUGGESTED.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="ut-btn text-left border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary hover:bg-light-surface-container-low text-light-on-surface px-2.5 py-1.5 font-body text-body-sm cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Elegant 3-dot Typing Indicator */}
            {loading && (
              <div
                aria-label="THREAD AI is typing"
                className="ut-message-in self-start bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-sm inline-flex items-center gap-2"
              >
                <span className="font-label text-[11px] uppercase tracking-wider text-light-on-surface-variant">
                  Styling
                </span>
                <span className="inline-flex items-center gap-1" aria-hidden="true">
                  <span className="ut-typing-dot w-1.5 h-1.5 rounded-full bg-light-primary" />
                  <span className="ut-typing-dot w-1.5 h-1.5 rounded-full bg-light-primary" />
                  <span className="ut-typing-dot w-1.5 h-1.5 rounded-full bg-light-primary" />
                </span>
              </div>
            )}

            <div ref={endRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="border-t border-light-outline-variant bg-light-surface-container-lowest p-gutter-sm flex items-center gap-gutter-xs"
          >
            <button
              type="button"
              aria-label="Voice input coming soon"
              title="Voice input coming soon"
              onClick={() => {
                setMicNote(true);
                window.setTimeout(() => setMicNote(false), 2000);
              }}
              className="ut-btn w-9 h-9 shrink-0 inline-flex items-center justify-center border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface hover:border-light-primary cursor-pointer"
            >
              <Mic className="w-4 h-4" />
            </button>
            <input
              ref={inputRef}
              type="text"
              maxLength={MAX_MESSAGE_LENGTH}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask THREAD AI anything..."
              aria-label="Message THREAD AI"
              className="flex-1 min-w-0 bg-light-surface border border-light-outline-variant px-gutter-sm py-gutter-xs font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant transition-colors focus:border-light-primary focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send message"
              disabled={loading}
              className="ut-btn w-9 h-9 shrink-0 inline-flex items-center justify-center bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-50 cursor-pointer"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </form>

          <div className="px-gutter-sm py-1 bg-light-surface-container-low border-t border-light-surface-container flex items-center justify-between">
            <span className="font-label text-[11px] text-light-on-surface-variant">
              {micNote ? 'Voice input coming soon' : 'Catalog intelligence concierge'}
            </span>
            <span className="font-mono text-[11px] text-light-on-surface-variant">
              INR (₹)
            </span>
          </div>
        </section>
      )}

      {mode === 'minimized' && (
        <button
          type="button"
          onClick={() => setMode('open')}
          className="ut-btn ut-fade-up bg-light-primary text-light-on-primary px-gutter-md py-gutter-sm border border-light-primary-container shadow-lg inline-flex items-center gap-gutter-sm hover:bg-light-primary-container cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-beige-subtle" />
          <span className="font-label text-label-md uppercase tracking-wider">
            THREAD AI · Minimized
          </span>
          <ChevronUp className="w-4 h-4" />
        </button>
      )}

      {mode === 'closed' && !panelMounted && (
        <button
          type="button"
          aria-label="Open THREAD AI Personal Shopping Assistant"
          onClick={() => setMode('open')}
          className="ut-btn ut-fade-in inline-flex items-center gap-gutter-sm bg-light-primary text-light-on-primary px-gutter-md sm:px-gutter-lg py-gutter-sm sm:py-gutter-md border border-light-primary-container shadow-xl hover:bg-light-primary-container hover:-translate-y-0.5 cursor-pointer"
        >
          <Sparkles className="w-[18px] h-[18px] text-beige-subtle" />
          <span className="font-label text-label-md uppercase tracking-widest">
            THREAD AI
          </span>
        </button>
      )}
    </div>
  );
}
