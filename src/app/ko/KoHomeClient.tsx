'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Compass,
  Layers,
  Puzzle,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { InteractiveTileShowcase } from '@/components/InteractiveTileShowcase';
import { LanguageToggleButton } from '@/components/LanguageToggleButton';
import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import Footer from '@/components/Footer';
import { CORE_FAQ_ITEMS_KO } from '@/lib/seo';
import { buildLocaleRouteMap, useLanguage } from '@/lib/i18n';

const HIGHLIGHTS = [
  {
    icon: Users,
    title: '2~4인 실시간 온라인 멀티플레이',
    detail:
      '공개 로비에서 바로 매칭하거나 비밀번호 비공개 방을 만들어 친구와 대결하세요. SSE 실시간 동기화로 PC·모바일 브라우저에서 앱 없이 즉시 플레이할 수 있습니다.',
  },
  {
    icon: Layers,
    title: '완전한 26개 타일 & 쌍조커(-)',
    detail:
      '검은색 0–11, 흰색 0–11과 흑·백 조커(-) 각 1개를 모두 지원합니다. 오름차순·동수 흑좌백우 자동 정렬과 자유로운 조커 위치 변경을 제공합니다.',
  },
  {
    icon: ShieldCheck,
    title: '비공개 초기 배치 + 100% 순수 추리',
    detail:
      '초기 패 확정 단계에서는 상대에게 손패 데이터가 전송되지 않아 속도 눈치 싸움을 차단하며, 추리 키패드는 자동 힌트 없이 정통 보드게임 감각을 지킵니다.',
  },
  {
    icon: Sparkles,
    title: '도해 규칙 · 정확 확률표 · 실전 퍼즐',
    detail:
      '3분 공식 규칙, 초기 조커 확률표(28.9% / 22.2% / 72.0%), Coda·Algo 에디션 비교, 5가지 실전 추리 퍼즐까지 한국어로 완벽 제공합니다.',
  },
];

const HOME_ROUTE_MAP = buildLocaleRouteMap('');

export default function KoHomeClient() {
  const { setLang } = useLanguage();

  useEffect(() => {
    document.documentElement.lang = 'ko';
  }, []);

  return (
    <div
      lang="ko"
      className="min-h-screen salon-canvas text-foreground flex flex-col transition-colors duration-200"
    >
      <header className="sticky top-0 z-40 border-b border-border/75 bg-surface/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-3 xl:gap-5 min-w-0">
            <Link href="/ko" className="flex items-center gap-2 sm:gap-2.5 min-w-0 lg:shrink-0">
              <BrandMark className="w-8 h-8 xl:w-9 xl:h-9 shrink-0" />
              <span className="font-display text-base sm:text-lg xl:text-xl font-bold tracking-tight text-foreground truncate lg:overflow-visible whitespace-nowrap">
                다빈치 코드
                <span className="hidden xl:inline ml-1.5 font-medium text-muted-foreground text-base">
                  Da Vinci Code
                </span>
              </span>
            </Link>
            <nav aria-label="한국어 주요 탐색" className="hidden lg:flex items-center gap-0.5 xl:gap-1 shrink-0">
              <Link
                href="/ko/solo"
                className="px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] font-bold text-jade hover:bg-jade-soft/75 transition-colors whitespace-nowrap shrink-0"
              >
                AI 대전
              </Link>
              <Link
                href="/ko/daily"
                className="px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] font-bold text-brass hover:bg-brass-soft/65 transition-colors whitespace-nowrap shrink-0"
              >
                데일리 퍼즐
              </Link>
              <Link
                href="/ko/rules"
                className="px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:bg-surface-subtle/80 transition-colors whitespace-nowrap shrink-0"
              >
                공식 규칙
              </Link>
              <Link
                href="/ko/strategy"
                className="px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:bg-surface-subtle/80 transition-colors whitespace-nowrap shrink-0"
              >
                필승 공략
              </Link>
              <Link
                href="/ko/puzzles"
                className="px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:bg-surface-subtle/80 transition-colors whitespace-nowrap shrink-0"
              >
                추리 문제
              </Link>
              <Link
                href="/ko/coda-vs-algo"
                className="px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:bg-surface-subtle/80 transition-colors whitespace-nowrap shrink-0"
              >
                버전 비교
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link
              href="/"
              onClick={() => setLang('ko')}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-jade hover:bg-jade/90 text-jade-foreground text-[13px] font-bold transition-colors whitespace-nowrap shrink-0"
            >
              <span>로비 입장</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </Link>
            <LanguageToggleButton compact forcedLocale="ko" routeMap={HOME_ROUTE_MAP} />
            <ThemeToggleButton />
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-10 space-y-8 sm:space-y-12"
      >
        <article className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-10 pb-8 border-b border-border/70">
          <div className="lg:col-span-7 space-y-4">
            <h1 className="font-display text-2xl sm:text-4xl lg:text-[2.85rem] font-bold tracking-tight text-foreground leading-[1.15]">
              다빈치코드 온라인 — 무료 멀티플레이 보드게임
            </h1>
            <p
              id="ko-home-summary"
              className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl"
            >
              대한민국 보드게임 카페 최고 인기 추리 게임 <strong className="text-foreground">다빈치코드(다빈치 코드 / Da Vinci Code / Coda / Algo)</strong>를 앱 설치 없이 PC·모바일 웹 브라우저에서 2~4인 실시간 무료로 즐겨보세요. 0–11 흑백 숫자 타일과 쌍조커(-) 전 26개 타일, 엄격한 오름차순과 동수 흑좌·백우 규칙을 완벽 구현했습니다.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/"
                onClick={() => setLang('ko')}
                className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-jade hover:bg-jade/90 text-jade-foreground font-bold text-sm shadow-sm transition-colors"
              >
                <span>지금 무료 온라인 플레이 (한국어 로비)</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/ko/solo"
                className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-jade/45 bg-jade-soft/45 hover:bg-jade-soft text-foreground font-bold text-sm transition-colors"
              >
                <Bot className="w-4 h-4 text-jade" />
                <span>혼자하기 AI 대전 (로그인 불필요)</span>
              </Link>
              <Link
                href="/ko/rules"
                className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl border border-border bg-surface hover:bg-surface-subtle text-foreground font-semibold text-sm transition-colors"
              >
                <BookOpen className="w-4 h-4 text-jade" />
                <span>3분 공식 규칙 보기</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 w-full">
            <InteractiveTileShowcase forcedLocale="ko" />
          </div>
        </article>

        <section aria-labelledby="ko-highlights-heading" className="space-y-4">
          <h2
            id="ko-highlights-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground"
          >
            다빈치코드 온라인만의 장점
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="salon-panel rounded-2xl p-5 space-y-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-jade-soft text-jade flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <h3 className="font-display text-base font-bold text-foreground">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.detail}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="ko-guides-heading" className="space-y-4">
          <h2
            id="ko-guides-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground"
          >
            규칙 · 필승 전략 · 실전 추리 가이드
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <Link
              href="/ko/rules"
              className="salon-panel rounded-2xl p-4 sm:p-5 hover:border-jade/50 transition-colors space-y-2"
            >
              <BookOpen className="w-5 h-5 text-jade" />
              <h3 className="font-display text-base font-bold text-foreground">공식 도해 규칙</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                26타일 구성, 2·3·4인 초기 장수, 동수 흑좌·백우 정렬, 5단계 턴 진행과 예외 규정 총정리.
              </p>
            </Link>
            <Link
              href="/ko/strategy"
              className="salon-panel rounded-2xl p-4 sm:p-5 hover:border-jade/50 transition-colors space-y-2"
            >
              <Compass className="w-5 h-5 text-brass" />
              <h3 className="font-display text-base font-bold text-foreground">필승 전략 & 확률</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                초기 조커 확률(28.9% / 22.2% / 72.0%), 드로우 색 선택, 연속 추리 vs 패스 기대값과 핵심 용어집.
              </p>
            </Link>
            <Link
              href="/ko/puzzles"
              className="salon-panel rounded-2xl p-4 sm:p-5 hover:border-jade/50 transition-colors space-y-2"
            >
              <Puzzle className="w-5 h-5 text-jade" />
              <h3 className="font-display text-base font-bold text-foreground">실전 추리 문제 5선</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                3D 타일 도해와 엄밀한 논리 증명: 반 칸 압축, 확정 조커 간파, 소거법 및 역추론 훈련.
              </p>
            </Link>
            <Link
              href="/ko/coda-vs-algo"
              className="salon-panel rounded-2xl p-4 sm:p-5 hover:border-jade/50 transition-colors space-y-2"
            >
              <Scale className="w-5 h-5 text-brass" />
              <h3 className="font-display text-base font-bold text-foreground">Coda / Algo 비교</h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                다빈치 코드, 유럽판 Coda, 일본 원작 Algo의 계보와 24타일 vs 26타일 조커 규칙 차이 비교.
              </p>
            </Link>
          </div>
        </section>

        <section aria-labelledby="ko-faq-heading" className="space-y-4">
          <h2
            id="ko-faq-heading"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground"
          >
            다빈치코드 자주 묻는 질문 (FAQ)
          </h2>
          <div className="salon-panel rounded-2xl divide-y divide-border/70 overflow-hidden">
            {CORE_FAQ_ITEMS_KO.map((item, idx) => (
              <details key={item.question} open={idx < 2} className="group p-4 sm:p-5">
                <summary className="cursor-pointer list-none font-bold text-sm sm:text-base text-foreground flex items-center justify-between gap-3 select-none">
                  <span>{item.question}</span>
                  <span
                    aria-hidden="true"
                    className="text-muted-foreground font-display text-lg leading-none transition-transform duration-150 group-open:rotate-45 shrink-0"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed max-w-[65ch]">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <Footer forcedLocale="ko" currentGuideRoute="" />
    </div>
  );
}
