import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Check, ChevronUp, Mic, Minus, Sparkles, X } from 'lucide-react';
import { formatINR, Product, PRODUCTS } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ImageWithFallback } from './ImageWithFallback';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  products?: Product[];
}

const SUGGESTED = [
  'Recommend an outfit for me.',
  "Find men's clothing under ₹2,000.",
  "Show me women's perfumes.",
  'Recommend aviator sunglasses.',
  'Help me find matching accessories.',
  'How do I track my order?',
];

function localConciergeReply(query: string): { text: string; products: Product[] } {
  const q = query.toLowerCase();
  const regular = PRODUCTS.filter((p) => !p.testingOnly);

  if (q.includes('track') || q.includes('order') || q.includes('shipping') || q.includes('return')) {
    return {
      text: 'You can track orders anytime in My Account under Order History. Express shipping is complimentary on orders over ₹15,000, and unworn pieces may be returned within 30 days with a pre-paid label.',
      products: [],
    };
  }

  if (q.includes('perfume') || q.includes('fragrance') || q.includes('scent')) {
    const isWomen = q.includes('women');
    const items = regular.filter(
      (p) => p.department === 'perfumes' && (!isWomen || p.subCategory === 'womens' || p.subCategory === 'unisex')
    );
    return {
      text: isWomen
        ? "Here are our refined women's and unisex botanical compositions from Grasse:"
        : 'Explore our small-batch fragrances composed in Grasse:',
      products: items.slice(0, 3),
    };
  }

  if (q.includes('aviator') || q.includes('sunglass') || q.includes('eyewear') || q.includes('glasses')) {
    const items = regular.filter((p) => p.department === 'eyewear');
    return {
      text: 'Our hand-finished eyewear features Japanese beta-titanium and Mazzucchelli acetate frames:',
      products: items.slice(0, 3),
    };
  }

  if (q.includes('watch') || q.includes('timepiece')) {
    return {
      text: 'Our Swiss-movement timepieces pair sapphire crystal with vegetable-tanned Italian calfskin:',
      products: regular.filter((p) => p.department === 'watches'),
    };
  }

  if (q.includes('bag') || q.includes('backpack') || q.includes('tote')) {
    return {
      text: 'Structured bags and technical commuter backpacks designed for daily permanence:',
      products: regular.filter((p) => p.department === 'bags').slice(0, 3),
    };
  }

  if (q.includes('under') && (q.includes('2,000') || q.includes('2000'))) {
    const items = regular
      .filter((p) => p.price <= 2000)
      .sort((a, b) => a.price - b.price)
      .slice(0, 3);
    return {
      text:
        items.length > 0
          ? `Here are regular collection pieces priced at or under ₹2,000, starting from ${formatINR(items[0].price)}:`
          : 'No regular collection pieces are currently priced at or under ₹2,000.',
      products: items,
    };
  }

  if (q.includes('accessor') || q.includes('matching')) {
    return {
      text: 'To complement our charcoal and warm beige tailoring, pair brushed steel, full-grain calfskin, and smoked vetiver:',
      products: [
        regular.find((p) => p.slug === 'full-grain-calfskin-bifold')!,
        regular.find((p) => p.slug === 'brushed-buckle-dress-belt')!,
        regular.find((p) => p.slug === 'noir-vetiver-eau-de-parfum')!,
      ].filter(Boolean),
    };
  }

  if (q.includes('outfit') || q.includes('style') || q.includes('look')) {
    return {
      text: 'An architectural Autumn / Winter look: layer the Double-Breasted Wool Overcoat over our Oatmeal Cashmere Crewneck, Pleated Wide-Leg Trousers, and Calfskin Chelsea Boots.',
      products: [
        regular.find((p) => p.slug === 'double-breasted-wool-overcoat')!,
        regular.find((p) => p.slug === 'pleated-wide-leg-trousers')!,
        regular.find((p) => p.slug === 'calfskin-chelsea-boots')!,
      ].filter(Boolean),
    };
  }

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
    text: 'I can help you explore outerwear, knitwear, footwear, fragrances, eyewear, watches, or leather goods. Here are our standout seasonal pieces:',
    products: regular.filter((p) => p.featuredOnHome).slice(0, 3),
  };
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
      text: 'Welcome to URBAN THREAD. I am THREAD AI, your personal shopping assistant. Ask me for outfit styling, fragrances, eyewear, accessories, or order support.',
    },
  ]);

  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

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

  const MAX_HISTORY_TURNS = 10;

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || loading) return;

    const history = messages
      .filter((msg) => msg.id !== 'welcome')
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

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history }),
      });

      if (!res.ok) throw new Error('fallback');
      const data = (await res.json()) as { reply?: string; slugs?: string[] };
      const seenSlugs = new Set<string>();
      const recommended = (data.slugs ?? [])
        .map((s) => PRODUCTS.find((p) => p.slug === s && !p.testingOnly))
        .filter((p): p is Product => {
          if (!p || seenSlugs.has(p.slug)) return false;
          seenSlugs.add(p.slug);
          return true;
        })
        .slice(0, 3);

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply || localConciergeReply(text).text,
          products: recommended,
        },
      ]);
    } catch {
      // Brief pause so the smooth typing indicator feels natural even on local fallback
      await new Promise((resolve) => window.setTimeout(resolve, 420));
      const fallback = localConciergeReply(text);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: fallback.text,
          products: fallback.products,
        },
      ]);
    } finally {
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

          <div className="p-gutter-md bg-light-surface flex flex-col gap-gutter-sm max-h-[360px] overflow-y-auto">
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
                  <p className="font-body text-body-sm text-pretty">{msg.text}</p>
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
                          <ImageWithFallback
                            src={prod.image}
                            alt={prod.name}
                            className="w-10 h-12 object-cover bg-light-surface-container-low shrink-0"
                          />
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
