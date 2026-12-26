'use client';

import Link from 'next/link';
import { ChevronDown, ChevronRight, FileWarning, RotateCcw, Scale } from 'lucide-react';
import { LegalPageShell } from '@/components/LegalPageShell';
import { SITE_CONTACT_EMAIL, SITE_OPERATOR_NAME, SITE_UPDATED_ISO_DATE } from '@/lib/seo';
import { pickLocale, useLanguage } from '@/lib/i18n';

export default function CopyrightClient() {
  const { lang } = useLanguage();

  const copy = pickLocale(lang, {
    en: {
      title: 'Copyright & IP help',
      subtitle:
        'Da Vinci Code Online is an independent, free, non-commercial web project. Rights holders can request a review or removal directly below.',
      actions: [
        {
          icon: 'removal' as const,
          subject: 'Copyright%20or%20IP%20Removal%20Request',
          title: 'Request a removal',
          desc: 'Report copyright or content concerns and request prompt removal or attribution updates.',
        },
        {
          icon: 'trademark' as const,
          subject: 'Trademark%20or%20Publisher%20Inquiry',
          title: 'Trademark or publisher inquiry',
          desc: 'Questions regarding references to Da Vinci Code, Coda, or Algo board game editions.',
        },
        {
          icon: 'dispute' as const,
          subject: 'Copyright%20Counter-Notice',
          title: 'Dispute a removal or follow up',
          desc: 'Follow up on a previous notice or moderation decision.',
        },
      ],
      noticeHeading: 'Independent Tribute & Trademark Notice',
      noticeBody1:
        'Da Vinci Code Online (davinci.brandonng.cc) is an independently developed, free, non-commercial browser game created for logic and deduction board game enthusiasts. This site is not affiliated with, endorsed by, or sponsored by the publishers or rights holders of physical editions including Algo, Coda (Alga / Winning Moves), or The Da Vinci Code Game.',
      noticeBody2:
        'All third-party product names, logos, and trademarks mentioned for descriptive and educational comparison belong strictly to their respective owners. Original source code, UI design, custom 3D tile CSS/SVG artwork, Web Audio synthesis, and written guides on this website are © 2026 Da Vinci Code Online.',
      howToHeading: 'What to include in a notice',
      howToBullets: [
        'The exact URL(s) on davinci.brandonng.cc identifying the material in question.',
        'A description of the copyrighted work or trademark you represent and your basis of authority.',
        'Your name and return contact email address so we can respond promptly.',
      ],
      questionsPrefix: 'Questions?',
      agentSummary: 'Designated operator contact',
      operatorRole: 'Site Operator & Copyright Contact',
      updatedLabel: `Last updated: ${SITE_UPDATED_ISO_DATE}`,
      seeTermsBefore: 'See also our ',
      termsLabel: 'Terms of Use',
      seeTermsMid: ' and ',
      privacyLabel: 'Privacy Policy',
      seeTermsAfter: '.',
    },
    zh: {
      title: '版权声明与申诉帮助',
      subtitle:
        '《达芬奇密码》在线版（davinci.brandonng.cc）为个人独立开发的免费非商业网页项目。如涉及任何版权或商标诉求，可直接通过下方入口联系处理。',
      actions: [
        {
          icon: 'removal' as const,
          subject: 'Copyright%20or%20IP%20Removal%20Request',
          title: '提交下架或修改请求',
          desc: '如您认为本站存在侵犯著作权的内容，请直接发信说明，我们将第一时间核实处理。',
        },
        {
          icon: 'trademark' as const,
          subject: 'Trademark%20or%20Publisher%20Inquiry',
          title: '商标与出版方联系',
          desc: '涉及 Da Vinci Code / Coda / Algo 等实体桌游名称引用或归属说明的相关沟通。',
        },
        {
          icon: 'dispute' as const,
          subject: 'Copyright%20Counter-Notice',
          title: '异议申诉或进度跟进',
          desc: '对已提交的版权通知或内容处理结果进行跟进与复核。',
        },
      ],
      noticeHeading: '独立非商业项目与商标归属声明',
      noticeBody1:
        '《达芬奇密码》在线版（davinci.brandonng.cc）是由独立开发者为桌面逻辑推理爱好者打造的免费、非商业网页应用。本站与实体桌游版本（包括 Algo、Coda / Alga / Winning Moves、The Da Vinci Code Game 等）的出版商及权利方无任何从属、赞助或官方背书关系。',
      noticeBody2:
        '页面中为规则科普与版本对比提及的第三方游戏名称与商标，其权利均归各自合法权利人所有。本站原创程序代码、界面交互、3D 牌面样式与图标、Web Audio 合成音效及原创策略与推理题库文章的版权归 © 2026 Da Vinci Code Online 所有。',
      howToHeading: '发送版权通知时建议附带以下信息',
      howToBullets: [
        '涉及内容在 davinci.brandonng.cc 上的具体页面 URL。',
        '相关著作权或商标权的权属说明及您的授权身份。',
        '您的姓名与回复邮箱，便于我们尽快确认并反馈处理结果。',
      ],
      questionsPrefix: '有疑问？直接联系',
      agentSummary: '运营者与版权联系信息',
      operatorRole: '站点运营与版权联络人',
      updatedLabel: `最后更新：${SITE_UPDATED_ISO_DATE}`,
      seeTermsBefore: '同时可查阅 ',
      termsLabel: '使用条款',
      seeTermsMid: ' 与 ',
      privacyLabel: '隐私政策',
      seeTermsAfter: '。',
    },
    ko: {
      title: '저작권 및 지식재산권 안내',
      subtitle:
        '다빈치 코드 온라인(davinci.brandonng.cc)은 개인이 운영하는 무료 비상업 웹 프로젝트입니다. 권리자께서는 아래 항목을 통해 즉시 검토 또는 삭제를 요청하실 수 있습니다.',
      actions: [
        {
          icon: 'removal' as const,
          subject: 'Copyright%20or%20IP%20Removal%20Request',
          title: '콘텐츠 삭제 또는 수정 요청',
          desc: '저작권 침해가 우려되는 항목의 신속한 삭제 또는 출처 표기 변경을 요청합니다.',
        },
        {
          icon: 'trademark' as const,
          subject: 'Trademark%20or%20Publisher%20Inquiry',
          title: '상표권 및 퍼블리셔 문의',
          desc: '다빈치 코드, Coda, Algo 등 보드게임 에디션 표기 관련 문의.',
        },
        {
          icon: 'dispute' as const,
          subject: 'Copyright%20Counter-Notice',
          title: '이의 제기 및 처리 현황 확인',
          desc: '기존에 접수한 저작권 요청이나 조치 결과에 대해 후속 문의합니다.',
        },
      ],
      noticeHeading: '독립 팬 프로젝트 및 상표권 고지',
      noticeBody1:
        '다빈치 코드 온라인(davinci.brandonng.cc)은 추리 보드게임 애호가를 위해 개인 개발자가 제작한 무료·비상업적 브라우저 게임입니다. 본 사이트는 실물 보드게임 에디션(Algo, Coda / Alga / Winning Moves, The Da Vinci Code Game 등)의 출판사 및 권리자와 제휴·후원·공식 승인 관계가 없습니다.',
      noticeBody2:
        '규칙 설명 및 버전 비교를 위해 언급된 제3자 제품명과 상표는 모두 각 권리자에게 귀속됩니다. 본 사이트의 독자적인 소스 코드, UI 디자인, 3D 타일 스타일, Web Audio 효과음 및 자체 작성 가이드·퍼즐 콘텐츠의 저작권은 © 2026 Da Vinci Code Online에 있습니다.',
      howToHeading: '요청 시 포함해 주실 정보',
      howToBullets: [
        '문제가 되는 davinci.brandonng.cc 내 정확한 페이지 URL.',
        '권리를 보유한 저작물·상표 설명 및 정당한 대리·소유 근거.',
        '신속한 회신을 위한 성함 및 회신 이메일 주소.',
      ],
      questionsPrefix: '문의 사항이 있으신가요?',
      agentSummary: '운영자 및 저작권 담당 연락처',
      operatorRole: '사이트 운영자 및 저작권 담당자',
      updatedLabel: `최종 업데이트: ${SITE_UPDATED_ISO_DATE}`,
      seeTermsBefore: '함께 확인하기: ',
      termsLabel: '이용약관',
      seeTermsMid: ' · ',
      privacyLabel: '개인정보 처리방침',
      seeTermsAfter: '.',
    },
    ja: {
      title: '著作権・知的財産について',
      subtitle:
        'アルゴ オンライン（davinci.brandonng.cc）は個人開発による無料・非商用のWebプロジェクトです。権利者の方は下記より削除・修正のご依頼をお送りいただけます。',
      actions: [
        {
          icon: 'removal' as const,
          subject: 'Copyright%20or%20IP%20Removal%20Request',
          title: '削除・修正のリクエスト',
          desc: '著作権や権利に関する懸念事項の速やかな削除・表記変更をご依頼いただけます。',
        },
        {
          icon: 'trademark' as const,
          subject: 'Trademark%20or%20Publisher%20Inquiry',
          title: '商標・出版社様からのお問い合わせ',
          desc: 'アルゴ（Algo）、Coda、ダ・ヴィンチ・コード等の名称表記に関するご相談。',
        },
        {
          icon: 'dispute' as const,
          subject: 'Copyright%20Counter-Notice',
          title: '異議申し立て・経過の確認',
          desc: '以前お送りいただいた通知や対応内容についてのフォローアップ。',
        },
      ],
      noticeHeading: '独立ファンプロジェクトおよび商標に関する告知',
      noticeBody1:
        '当サイト（davinci.brandonng.cc）は、論理推理ボードゲーム愛好者のために個人開発者が制作した無料・非商用のブラウザゲームです。実物ボードゲーム版（アルゴ／Algo、Coda／Alga・Winning Moves、The Da Vinci Code Game等）の出版社や権利者との提携・公認・スポンサー関係はありません。',
      noticeBody2:
        'ルール解説や版本比較のために記載されている第三者の商品名・商標はすべて各権利者に帰属します。当サイトのオリジナルソースコード、UIデザイン、3Dカード表現、Web Audio効果音、および独自執筆の攻略・パズル記事は © 2026 Da Vinci Code Online に帰属します。',
      howToHeading: 'ご連絡時に記載いただきたい内容',
      howToBullets: [
        '対象となる davinci.brandonng.cc 上の具体的なURL。',
        '対象となる著作物・商標の内容および権利者（または正当な代理人）である旨の説明。',
        '迅速にご返信するためのご担当者名および連絡先メールアドレス。',
      ],
      questionsPrefix: 'ご質問はこちら：',
      agentSummary: '運営者・著作権連絡窓口',
      operatorRole: 'サイト運営者・著作権連絡担当',
      updatedLabel: `最終更新日：${SITE_UPDATED_ISO_DATE}`,
      seeTermsBefore: 'あわせてご確認ください：',
      termsLabel: '利用規約',
      seeTermsMid: ' ・ ',
      privacyLabel: 'プライバシーポリシー',
      seeTermsAfter: '。',
    },
  });

  const renderIcon = (kind: 'removal' | 'trademark' | 'dispute') => {
    if (kind === 'removal') return <FileWarning className="w-5 h-5 shrink-0 text-jade" aria-hidden="true" />;
    if (kind === 'trademark') return <Scale className="w-5 h-5 shrink-0 text-brass" aria-hidden="true" />;
    return <RotateCcw className="w-5 h-5 shrink-0 text-jade" aria-hidden="true" />;
  };

  return (
    <LegalPageShell activePage="copyright" maxWidthClass="max-w-2xl">
      <div className="space-y-3">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
          {copy.title}
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
          {copy.subtitle}
        </p>
      </div>

      {/* Action list inspired by artscan.app/copyright */}
      <div className="mt-7 divide-y divide-border/75 border-y border-border/75">
        {copy.actions.map((item) => (
          <a
            key={item.subject}
            href={`mailto:${SITE_CONTACT_EMAIL}?subject=${item.subject}`}
            className="group flex w-full items-center gap-4 py-5 text-left transition-colors hover:text-jade"
          >
            {renderIcon(item.icon)}
            <span className="flex-1 min-w-0">
              <span className="block font-display text-base sm:text-lg font-bold text-foreground group-hover:text-jade transition-colors">
                {item.title}
              </span>
              <span className="block text-sm text-muted-foreground mt-0.5 leading-relaxed">
                {item.desc}
              </span>
            </span>
            <ChevronRight
              className="w-5 h-5 shrink-0 text-muted-foreground group-hover:text-jade group-hover:translate-x-0.5 transition-transform"
              aria-hidden="true"
            />
          </a>
        ))}
      </div>

      {/* Independent Project & Trademark Notice */}
      <section className="mt-8 salon-panel rounded-2xl p-5 sm:p-6 space-y-3">
        <h2 className="font-display text-lg font-bold text-foreground">
          {copy.noticeHeading}
        </h2>
        <p className="text-sm text-muted-foreground leading-relaxed">{copy.noticeBody1}</p>
        <p className="text-sm text-muted-foreground leading-relaxed">{copy.noticeBody2}</p>
      </section>

      {/* What to include */}
      <section className="mt-6 space-y-2.5">
        <h2 className="font-display text-base font-bold text-foreground">{copy.howToHeading}</h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-muted-foreground leading-relaxed">
          {copy.howToBullets.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      {/* Contact & expandable designated operator details */}
      <section aria-label="Copyright contact" className="mt-8 pt-6 border-t border-border/75 text-sm text-muted-foreground space-y-2">
        <p>
          {copy.questionsPrefix}{' '}
          <a
            href={`mailto:${SITE_CONTACT_EMAIL}`}
            className="font-semibold text-foreground underline underline-offset-4 hover:text-jade transition-colors break-all"
          >
            {SITE_CONTACT_EMAIL}
          </a>
        </p>

        <details className="group pt-1">
          <summary className="flex min-h-10 w-fit cursor-pointer list-none items-center gap-1.5 font-semibold text-foreground hover:text-jade transition-colors select-none">
            <span>{copy.agentSummary}</span>
            <ChevronDown
              className="w-4 h-4 transition-transform duration-150 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <address className="mt-2 space-y-1 not-italic text-sm text-muted-foreground pl-0.5">
            <p className="text-foreground font-semibold">
              {copy.operatorRole} — {SITE_OPERATOR_NAME}
            </p>
            <p>Da Vinci Code Online (davinci.brandonng.cc)</p>
            <p>
              <a
                href={`mailto:${SITE_CONTACT_EMAIL}`}
                className="underline underline-offset-4 hover:text-jade transition-colors"
              >
                {SITE_CONTACT_EMAIL}
              </a>
            </p>
          </address>
        </details>

        <p className="pt-2 text-xs text-muted-foreground/85">
          {copy.updatedLabel} · {copy.seeTermsBefore}
          <Link href="/terms" className="underline underline-offset-4 hover:text-foreground">
            {copy.termsLabel}
          </Link>
          {copy.seeTermsMid}
          <Link href="/privacy" className="underline underline-offset-4 hover:text-foreground">
            {copy.privacyLabel}
          </Link>
          {copy.seeTermsAfter}
        </p>
      </section>
    </LegalPageShell>
  );
}
