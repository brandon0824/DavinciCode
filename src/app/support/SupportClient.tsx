'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { LegalPageShell } from '@/components/LegalPageShell';
import { SITE_CONTACT_EMAIL } from '@/lib/seo';
import { getLocalizedGuidePath, pickLocale, useLanguage } from '@/lib/i18n';

export default function SupportClient() {
  const { lang } = useLanguage();

  const rulesHref = getLocalizedGuidePath('/rules', lang);
  const strategyHref = getLocalizedGuidePath('/strategy', lang);
  const puzzlesHref = getLocalizedGuidePath('/puzzles', lang);

  const copy = pickLocale(lang, {
    en: {
      eyebrow: 'A LITTLE HELP',
      title: 'We’re here for you.',
      introLine1: 'A question, a bug report, or an idea for Da Vinci Code Online?',
      introLine2: 'We’d love to hear from you.',
      rows: [
        {
          heading: 'Contact support',
          body: 'This is an independent free project and we typically reply within 1–3 business days. Please include your username, room ID (if applicable), browser/device, and a short description or screenshot so we can help faster.',
        },
        {
          heading: 'Account & password help',
          body: 'You can change your password anytime from the signed-in Lobby header. If you forgot your password and are locked out, email us with the subject “Password Reset” and your username.',
        },
        {
          heading: 'Rules, strategy & fair play',
          bodyBefore: 'New to the 26-tile Black & White deduction rules? Browse our ',
          rulesLabel: 'Rules & FAQ',
          mid1: ', ',
          strategyLabel: 'Strategy Guide',
          mid2: ', and ',
          puzzlesLabel: '5 Deduction Puzzles',
          bodyAfter:
            '. Note that live multiplayer rooms intentionally provide zero automated guessing hints to preserve pure tabletop deduction.',
        },
        {
          heading: 'Bug reports & localization feedback',
          body: 'Spotted a layout glitch on mobile, an SSE connection hiccup, or a translation improvement in English, Chinese, Korean, or Japanese? Send a note to our email above — player feedback directly shapes updates.',
        },
        {
          heading: 'Report a concern',
          bodyBefore:
            'To report abusive room chat, cheating/collusion, or suspicious activity, email us with the room ID and approximate timestamp. For intellectual property or copyright requests, ',
          linkLabel: 'visit our Copyright page',
          linkHref: '/copyright',
          bodyAfter: '.',
        },
        {
          heading: 'Delete your account',
          bodyBefore: 'To permanently delete your account and associated match data, send an email to ',
          mailtoSubject: 'Account%20Deletion%20Request',
          mailtoText: SITE_CONTACT_EMAIL,
          bodyAfter:
            ' with the subject “Account Deletion Request” and your registered username. We process deletion requests promptly.',
        },
        {
          heading: 'The details',
          bodyBefore: 'Read our ',
          privacyLabel: 'Privacy Policy',
          mid: ', ',
          termsLabel: 'Terms of Use',
          mid2: ', and ',
          copyrightLabel: 'Copyright Notice',
          bodyAfter: '.',
        },
      ],
    },
    zh: {
      eyebrow: '帮助与支持',
      title: '我们随时为你提供帮助。',
      introLine1: '关于《达芬奇密码》在线版有任何疑问、Bug 反馈或功能建议？',
      introLine2: '欢迎随时发邮件联系开发者。',
      rows: [
        {
          heading: '联系开发者支持',
          body: '本站为个人独立维护的免费项目，通常会在 1–3 个工作日内回复邮件。来信时如能附上你的用户名、房间号（如涉及对局）、设备与浏览器型号及问题截图，将有助于更快定位问题。',
        },
        {
          heading: '账号与密码帮助',
          body: '登录状态下可在首页大厅顶部随时修改密码。若忘记密码导致无法登录，请发送主题为「密码重置 / Password Reset」的邮件并注明你的用户名。',
        },
        {
          heading: '游戏规则与公平竞技说明',
          bodyBefore: '想快速熟悉 26 张黑白双百搭规则？欢迎阅读 ',
          rulesLabel: '完整规则与 FAQ',
          mid1: '、',
          strategyLabel: '进阶策略与概率',
          mid2: ' 以及 ',
          puzzlesLabel: '5 道实战推理题',
          bodyAfter:
            '。正式联机房间的猜牌键盘刻意保持 100% 纯净中立、不提供任何自动提示，以还原最纯粹的桌面推理体验。',
        },
        {
          heading: 'Bug 反馈与多语言改进',
          body: '如果你在手机端遇到排版异常、实时同步断连，或发现中/英/韩/日文案有更地道的表达建议，欢迎直接发邮件告知。',
        },
        {
          heading: '举报不当行为或版权问题',
          bodyBefore:
            '如遇恶意刷屏、不文明聊天或疑似作弊串通，请将房间号及大致时间发送至邮箱。若涉及知识产权或版权诉求，请前往 ',
          linkLabel: '版权声明与申诉页',
          linkHref: '/copyright',
          bodyAfter: '。',
        },
        {
          heading: '申请注销账号',
          bodyBefore: '如需永久删除账号及相关对局记录，请发送邮件至 ',
          mailtoSubject: 'Account%20Deletion%20Request',
          mailtoText: SITE_CONTACT_EMAIL,
          bodyAfter: '，标题注明「账号注销申请 / Account Deletion Request」并写明注册用户名，我们会尽快处理。',
        },
        {
          heading: '更多条款信息',
          bodyBefore: '你可以随时查阅我们的 ',
          privacyLabel: '隐私政策',
          mid: '、',
          termsLabel: '使用条款',
          mid2: ' 与 ',
          copyrightLabel: '版权声明',
          bodyAfter: '。',
        },
      ],
    },
    ko: {
      eyebrow: '고객 지원',
      title: '무엇을 도와드릴까요?',
      introLine1: '다빈치 코드 온라인에 대한 질문, 버그 제보, 개선 아이디어가 있으신가요?',
      introLine2: '언제든 편하게 이메일로 연락해 주세요.',
      rows: [
        {
          heading: '지원팀 문의',
          body: '개인 개발자가 운영하는 무료 웹 프로젝트로, 보통 영업일 기준 1~3일 이내에 회신합니다. 사용자 이름, 방 번호(해당 시), 기기·브라우저 정보와 간단한 설명 또는 스크린샷을 함께 보내주시면 더 빠르게 도와드릴 수 있습니다.',
        },
        {
          heading: '계정 및 비밀번호 도움말',
          body: '로그인 후 로비 상단에서 언제든 비밀번호를 변경할 수 있습니다. 비밀번호를 잊어 로그인할 수 없는 경우 제목에 “Password Reset”과 사용자 이름을 적어 이메일로 문의해 주세요.',
        },
        {
          heading: '규칙, 전략 및 공정 플레이',
          bodyBefore: '26타일 흑백·쌍조커 규칙이 궁금하시다면 ',
          rulesLabel: '공식 규칙 & FAQ',
          mid1: ', ',
          strategyLabel: '필승 전략 & 확률',
          mid2: ', ',
          puzzlesLabel: '실전 추리 문제 5선',
          bodyAfter:
            '을 참고해 보세요. 실제 멀티플레이 방은 정통 보드게임 감각을 위해 어떠한 자동 후보 힌트도 제공하지 않습니다.',
        },
        {
          heading: '버그 제보 및 번역 피드백',
          body: '모바일 화면 표시 오류, 실시간 연결 끊김 또는 영어·중국어·한국어·일본어 번역 개선 의견이 있다면 위 이메일로 알려주세요.',
        },
        {
          heading: '문제 신고 및 저작권 문의',
          bodyBefore:
            '부적절한 채팅이나 비매너·부정행위 신고는 방 번호와 발생 시각을 이메일로 보내주세요. 저작권·상표권 관련 요청은 ',
          linkLabel: '저작권 안내 페이지',
          linkHref: '/copyright',
          bodyAfter: '를 이용해 주세요.',
        },
        {
          heading: '계정 삭제 요청',
          bodyBefore: '계정과 관련 대국 기록의 영구 삭제를 원하시면 ',
          mailtoSubject: 'Account%20Deletion%20Request',
          mailtoText: SITE_CONTACT_EMAIL,
          bodyAfter: '으로 제목에 “Account Deletion Request”와 등록된 사용자 이름을 기재해 보내주시면 신속히 처리합니다.',
        },
        {
          heading: '상세 정책',
          bodyBefore: '자세한 내용은 ',
          privacyLabel: '개인정보 처리방침',
          mid: ', ',
          termsLabel: '이용약관',
          mid2: ', ',
          copyrightLabel: '저작권 안내',
          bodyAfter: '에서 확인하실 수 있습니다.',
        },
      ],
    },
    ja: {
      eyebrow: 'サポート',
      title: 'お困りですか？',
      introLine1: 'アルゴ（ダ・ヴィンチ・コード）オンラインへのご質問・不具合報告・ご要望はありませんか？',
      introLine2: 'お気軽にメールでお問い合わせください。',
      rows: [
        {
          heading: 'サポートへの連絡',
          body: '個人開発者が運営する無料Webプロジェクトのため、通常1〜3営業日以内に返信いたします。ユーザー名、ルームID（該当する場合）、ご利用の端末・ブラウザ、状況の説明やスクリーンショットを添えていただけるとスムーズです。',
        },
        {
          heading: 'アカウント・パスワードについて',
          body: 'ログイン中であればロビー上部からいつでもパスワードを変更できます。パスワードを忘れてログインできない場合は、件名に「Password Reset」とユーザー名を添えてメールでご連絡ください。',
        },
        {
          heading: 'ルール・戦略・フェアプレイ',
          bodyBefore: 'ジョーカー含む全26枚のルールは ',
          rulesLabel: '公式ルール & FAQ',
          mid1: '、',
          strategyLabel: '必勝戦略・確率表',
          mid2: '、',
          puzzlesLabel: '実戦推理パズル5問',
          bodyAfter:
            ' をご覧ください。本番の対戦ルームでは純粋な論理推理を守るため、自動ヒント機能は意図的に搭載していません。',
        },
        {
          heading: '不具合報告・翻訳フィードバック',
          body: 'スマホでの表示崩れ、接続の不安定さ、英語・中国語・韓国語・日本語のより自然な表現のご提案など、ぜひ上記メールまでお寄せください。',
        },
        {
          heading: '不適切な行為や権利に関する報告',
          bodyBefore:
            'チャットでの迷惑行為や不正行為の報告は、ルームIDと発生時刻を添えてメールにてお知らせください。著作権・商標に関するご連絡は ',
          linkLabel: '著作権ページ',
          linkHref: '/copyright',
          bodyAfter: ' をご覧ください。',
        },
        {
          heading: 'アカウントの削除',
          bodyBefore: 'アカウントおよび関連データの完全削除をご希望の場合は、',
          mailtoSubject: 'Account%20Deletion%20Request',
          mailtoText: SITE_CONTACT_EMAIL,
          bodyAfter: ' 宛てに件名「Account Deletion Request」と登録ユーザー名をお送りください。速やかに対応いたします。',
        },
        {
          heading: '規約・ポリシー',
          bodyBefore: '詳しくは ',
          privacyLabel: 'プライバシーポリシー',
          mid: '、',
          termsLabel: '利用規約',
          mid2: '、',
          copyrightLabel: '著作権について',
          bodyAfter: ' をご確認ください。',
        },
      ],
    },
  });

  const [contactRow, accountRow, rulesRow, bugRow, reportRow, deleteRow, detailsRow] = copy.rows;

  return (
    <LegalPageShell activePage="support" maxWidthClass="max-w-3xl">
      <div className="space-y-2 pb-8 sm:pb-10">
        <p className="text-xs font-bold tracking-[0.14em] uppercase text-jade">
          {copy.eyebrow}
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-foreground">
          {copy.title}
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed pt-2 max-w-2xl">
          {copy.introLine1}
          <br />
          {copy.introLine2}
        </p>

        <div className="pt-4">
          <a
            href={`mailto:${SITE_CONTACT_EMAIL}`}
            className="inline-flex items-center gap-2 font-display text-lg sm:text-2xl font-bold text-foreground hover:text-jade transition-colors underline decoration-border hover:decoration-jade underline-offset-8 break-all"
          >
            <span>{SITE_CONTACT_EMAIL}</span>
            <ArrowUpRight className="w-5 h-5 shrink-0 text-jade" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="divide-y divide-border/75 border-t border-border/75">
        <section className="py-6 sm:py-7 grid grid-cols-1 md:grid-cols-12 gap-2.5 md:gap-8">
          <h2 className="md:col-span-4 font-display text-base sm:text-lg font-bold text-foreground">
            {contactRow.heading}
          </h2>
          <p className="md:col-span-8 text-sm sm:text-[15px] text-muted-foreground leading-relaxed">
            {contactRow.body}
          </p>
        </section>

        <section className="py-6 sm:py-7 grid grid-cols-1 md:grid-cols-12 gap-2.5 md:gap-8">
          <h2 className="md:col-span-4 font-display text-base sm:text-lg font-bold text-foreground">
            {accountRow.heading}
          </h2>
          <p className="md:col-span-8 text-sm sm:text-[15px] text-muted-foreground leading-relaxed">
            {accountRow.body}
          </p>
        </section>

        <section className="py-6 sm:py-7 grid grid-cols-1 md:grid-cols-12 gap-2.5 md:gap-8">
          <h2 className="md:col-span-4 font-display text-base sm:text-lg font-bold text-foreground">
            {rulesRow.heading}
          </h2>
          <p className="md:col-span-8 text-sm sm:text-[15px] text-muted-foreground leading-relaxed">
            {rulesRow.bodyBefore}
            <Link href={rulesHref} className="text-foreground font-semibold underline underline-offset-4 hover:text-jade transition-colors">
              {rulesRow.rulesLabel}
            </Link>
            {rulesRow.mid1}
            <Link href={strategyHref} className="text-foreground font-semibold underline underline-offset-4 hover:text-jade transition-colors">
              {rulesRow.strategyLabel}
            </Link>
            {rulesRow.mid2}
            <Link href={puzzlesHref} className="text-foreground font-semibold underline underline-offset-4 hover:text-jade transition-colors">
              {rulesRow.puzzlesLabel}
            </Link>
            {rulesRow.bodyAfter}
          </p>
        </section>

        <section className="py-6 sm:py-7 grid grid-cols-1 md:grid-cols-12 gap-2.5 md:gap-8">
          <h2 className="md:col-span-4 font-display text-base sm:text-lg font-bold text-foreground">
            {bugRow.heading}
          </h2>
          <p className="md:col-span-8 text-sm sm:text-[15px] text-muted-foreground leading-relaxed">
            {bugRow.body}
          </p>
        </section>

        <section className="py-6 sm:py-7 grid grid-cols-1 md:grid-cols-12 gap-2.5 md:gap-8">
          <h2 className="md:col-span-4 font-display text-base sm:text-lg font-bold text-foreground">
            {reportRow.heading}
          </h2>
          <p className="md:col-span-8 text-sm sm:text-[15px] text-muted-foreground leading-relaxed">
            {reportRow.bodyBefore}
            <Link
              href={reportRow.linkHref || '/copyright'}
              className="text-foreground font-semibold underline underline-offset-4 hover:text-jade transition-colors"
            >
              {reportRow.linkLabel}
            </Link>
            {reportRow.bodyAfter}
          </p>
        </section>

        <section className="py-6 sm:py-7 grid grid-cols-1 md:grid-cols-12 gap-2.5 md:gap-8">
          <h2 className="md:col-span-4 font-display text-base sm:text-lg font-bold text-foreground">
            {deleteRow.heading}
          </h2>
          <p className="md:col-span-8 text-sm sm:text-[15px] text-muted-foreground leading-relaxed">
            {deleteRow.bodyBefore}
            <a
              href={`mailto:${SITE_CONTACT_EMAIL}?subject=${deleteRow.mailtoSubject}`}
              className="text-foreground font-semibold underline underline-offset-4 hover:text-jade transition-colors break-all"
            >
              {deleteRow.mailtoText}
            </a>
            {deleteRow.bodyAfter}
          </p>
        </section>

        <section className="py-6 sm:py-7 grid grid-cols-1 md:grid-cols-12 gap-2.5 md:gap-8">
          <h2 className="md:col-span-4 font-display text-base sm:text-lg font-bold text-foreground">
            {detailsRow.heading}
          </h2>
          <p className="md:col-span-8 text-sm sm:text-[15px] text-muted-foreground leading-relaxed">
            {detailsRow.bodyBefore}
            <Link href="/privacy" className="text-foreground font-semibold underline underline-offset-4 hover:text-jade transition-colors">
              {detailsRow.privacyLabel}
            </Link>
            {detailsRow.mid}
            <Link href="/terms" className="text-foreground font-semibold underline underline-offset-4 hover:text-jade transition-colors">
              {detailsRow.termsLabel}
            </Link>
            {detailsRow.mid2}
            <Link href="/copyright" className="text-foreground font-semibold underline underline-offset-4 hover:text-jade transition-colors">
              {detailsRow.copyrightLabel}
            </Link>
            {detailsRow.bodyAfter}
          </p>
        </section>
      </div>
    </LegalPageShell>
  );
}
