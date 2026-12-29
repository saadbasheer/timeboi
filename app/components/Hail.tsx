"use client";

import { useEffect, useState, useRef } from "react";
import { Heart, Share2, ChevronDown } from "lucide-react";

type Quote = {
  id: string;
  text: string;
  author?: string;
  category?: string;
};

async function fetchQuotesMock(count = 10): Promise<Quote[]> {
  await new Promise((r) => setTimeout(r, 300));
  const base = [
    {
      text: "Crush your excuses or they'll crush you.",
      author: "Hail",
      category: "mind",
    },
    {
      text: "Discipline is freedom.",
      author: "Jocko Willink",
      category: "body",
    },
    {
      text: "You suffer more in imagination than in reality.",
      author: "Seneca",
      category: "spirit",
    },
    {
      text: "Work so hard they can't ignore you.",
      author: "Steve Martin",
      category: "business",
    },
    {
      text: "Be ruthless with your habits, gentle with yourself.",
      author: "Hail",
      category: "mind",
    },
    {
      text: "The obstacle is the way.",
      author: "Marcus Aurelius",
      category: "spirit",
    },
    {
      text: "Consistency compounds into mastery.",
      author: "Hail",
      category: "mind",
    },
    {
      text: "Your body keeps the score. Honor it.",
      author: "Hail",
      category: "body",
    },
  ];
  return Array.from({ length: count }, (_, i) => ({
    ...base[i % base.length],
    id: `q${i}`,
  }));
}

export function Hail() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [showScrollHint, setShowScrollHint] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchQuotesMock().then(setQuotes);
  }, []);

  useEffect(() => {
    if (activeIndex > 0) {
      setShowScrollHint(false);
    }
  }, [activeIndex]);

  function handleScroll(e: React.UIEvent<HTMLDivElement>) {
    const container = e.currentTarget;
    const newIndex = Math.round(container.scrollTop / container.clientHeight);
    if (newIndex !== activeIndex) {
      setActiveIndex(newIndex);
    }
  }

  function toggleLike(id: string) {
    setLiked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function handleShare(quote: Quote) {
    if (navigator.share) {
      navigator.share({
        text: `"${quote.text}" — ${quote.author || "Unknown"}`,
      });
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-y-scroll snap-y snap-mandatory scrollbar-hide"
      onScroll={handleScroll}
      style={{
        height: "calc(100vh - 88px)", // Account for tab header height
        background: "#fafafa",
        fontFamily: "'Courier New', Courier, monospace",
      }}
    >
      {quotes.map((quote, i) => {
        const isLiked = liked.has(quote.id);

        return (
          <section
            key={quote.id}
            className="w-full flex items-center justify-center snap-start snap-always px-12 relative"
            style={{ height: "calc(100vh - 88px)" }}
          >
            {/* Main quote */}
            <div className="max-w-3xl w-full text-center">
              {/* Quote text */}
              <p className="text-xl sm:text-2xl leading-relaxed text-gray-900 tracking-wide uppercase">
                {quote.text}
              </p>
            </div>

            {/* Action buttons - minimal style */}
            <div className="absolute bottom-8 right-8 flex flex-row gap-4">
              <button
                onClick={() => toggleLike(quote.id)}
                className="group transition-all"
                aria-label="Like quote"
              >
                <Heart
                  className={`w-5 h-5 transition-colors ${
                    isLiked
                      ? "fill-gray-900 text-gray-900"
                      : "text-gray-400 group-hover:text-gray-900"
                  }`}
                />
              </button>

              <button
                onClick={() => handleShare(quote)}
                className="group transition-all"
                aria-label="Share quote"
              >
                <Share2 className="w-5 h-5 text-gray-400 group-hover:text-gray-900 transition-colors" />
              </button>
            </div>

            {/* Progress indicator */}
            <div className="absolute bottom-8 left-8">
              <div
                className="text-xs text-gray-400 tracking-wider"
                style={{ fontFamily: "'Courier New', Courier, monospace" }}
              >
                {String(i + 1).padStart(2, "0")} /{" "}
                {String(quotes.length).padStart(2, "0")}
              </div>
            </div>

            {/* Scroll hint (only on first quote) */}
            {i === 0 && showScrollHint && (
              <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce opacity-40">
                <span
                  className="text-xs text-gray-500 tracking-wider uppercase"
                  style={{ fontFamily: "'Courier New', Courier, monospace" }}
                >
                  Scroll
                </span>
                <ChevronDown className="w-4 h-4 text-gray-500" />
              </div>
            )}
          </section>
        );
      })}

      {/* Loading state */}
      {quotes.length === 0 && (
        <div
          className="w-full flex items-center justify-center"
          style={{
            height: "calc(100vh - 88px)",
            fontFamily: "'Courier New', Courier, monospace",
          }}
        >
          <div className="text-gray-400 text-sm tracking-wider uppercase">
            Loading...
          </div>
        </div>
      )}

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .snap-always {
          scroll-snap-stop: always;
        }
      `}</style>
    </div>
  );
}
