import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, Compass, Home, Puzzle, Scale } from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';

export const metadata: Metadata = {
  title: 'Page Not Found (404)',
  description:
    'The page or match room you requested could not be found. Return to the Da Vinci Code Online lobby or browse our rules, strategy guide, and puzzles.',
};

export default function NotFound() {
  return (
    <div className="min-h-screen salon-canvas text-foreground flex flex-col">
      <header className="border-b border-border/75 bg-surface/85 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <BrandMark className="w-8 h-8 shrink-0" />
            <span className="font-display text-base sm:text-lg font-bold tracking-tight text-foreground truncate">
              Da Vinci Code Online
            </span>
          </Link>
          <div className="flex items-center gap-3 text-xs sm:text-[13px] font-semibold">
            <Link
              href="/zh"
              hrefLang="zh-Hans"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              中文
            </Link>
            <Link
              href="/ko"
              hrefLang="ko"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              한국어
            </Link>
            <Link
              href="/ja"
              hrefLang="ja"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              日本語
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-6 py-14 sm:py-20 flex flex-col items-center justify-center text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brass-soft/80 border border-brass/30 text-brass font-display text-xs font-bold tracking-wider uppercase">
          404 · Code Not Found
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
          This Hidden Tile Doesn’t Exist
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-lg">
          The page or room URL you requested could not be found (页面未找到). Jump back to the
          lobby to start a live 2–4 player match, or explore our official guides below.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-jade hover:bg-jade/90 text-jade-foreground font-bold text-sm shadow-sm transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Back to Lobby</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/zh"
            hrefLang="zh-Hans"
            className="inline-flex items-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
          >
            <span>中文首页</span>
          </Link>
          <Link
            href="/ko"
            hrefLang="ko"
            className="inline-flex items-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
          >
            <span>한국어 홈</span>
          </Link>
          <Link
            href="/ja"
            hrefLang="ja"
            className="inline-flex items-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
          >
            <span>日本語トップ</span>
          </Link>
        </div>

        <nav
          aria-label="Helpful guides"
          className="w-full pt-6 border-t border-border/70 grid grid-cols-1 sm:grid-cols-2 gap-3 text-left"
        >
          <Link
            href="/rules"
            className="salon-panel rounded-xl p-4 hover:border-jade/50 transition-colors flex items-start gap-3"
          >
            <BookOpen className="w-5 h-5 text-jade shrink-0 mt-0.5" />
            <div>
              <div className="font-display font-bold text-sm text-foreground">Complete Rules &amp; FAQ</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                26-tile deck, Black-left-of-White ordering &amp; wildcards
              </div>
            </div>
          </Link>
          <Link
            href="/strategy"
            className="salon-panel rounded-xl p-4 hover:border-jade/50 transition-colors flex items-start gap-3"
          >
            <Compass className="w-5 h-5 text-brass shrink-0 mt-0.5" />
            <div>
              <div className="font-display font-bold text-sm text-foreground">Strategy &amp; Tile Odds</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                Hypergeometric probabilities &amp; pass-vs-chain EV
              </div>
            </div>
          </Link>
          <Link
            href="/puzzles"
            className="salon-panel rounded-xl p-4 hover:border-jade/50 transition-colors flex items-start gap-3"
          >
            <Puzzle className="w-5 h-5 text-jade shrink-0 mt-0.5" />
            <div>
              <div className="font-display font-bold text-sm text-foreground">Deduction Puzzles</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                5 worked scenarios with step-by-step proofs
              </div>
            </div>
          </Link>
          <Link
            href="/coda-vs-algo"
            className="salon-panel rounded-xl p-4 hover:border-jade/50 transition-colors flex items-start gap-3"
          >
            <Scale className="w-5 h-5 text-brass shrink-0 mt-0.5" />
            <div>
              <div className="font-display font-bold text-sm text-foreground">Da Vinci Code vs Coda vs Algo</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                Edition history, 24 vs 26 tiles &amp; online comparison
              </div>
            </div>
          </Link>
        </nav>
      </main>
    </div>
  );
}
