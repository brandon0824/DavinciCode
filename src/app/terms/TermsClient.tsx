'use client';

import Link from 'next/link';
import { FileText } from 'lucide-react';
import { LegalPageShell } from '@/components/LegalPageShell';
import { SITE_CONTACT_EMAIL, SITE_OPERATOR_NAME, SITE_UPDATED_ISO_DATE } from '@/lib/seo';
import { pickLocale, useLanguage } from '@/lib/i18n';

interface TermsSection {
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export default function TermsClient() {
  const { lang } = useLanguage();

  const copy = pickLocale(lang, {
    en: {
      title: 'Terms of Use',
      updated: `Effective & Last Updated: ${SITE_UPDATED_ISO_DATE}`,
      intro:
        'Welcome to Da Vinci Code Online (https://davinci.brandonng.cc). By accessing or playing on this website, you agree to these Terms of Use.',
      sections: [
        {
          title: '1. Free, Independent Service',
          paragraphs: [
            'Da Vinci Code Online is a free, non-commercial, browser-based multiplayer deduction board game operated independently by Brandon Ng. There are no paid subscriptions, virtual currencies, or in-app purchases.',
          ],
        },
        {
          title: '2. Accounts & Security',
          paragraphs: [
            'Creating an account lets you host or join rooms and track your match statistics. You are responsible for keeping your password confidential and for activity under your account. Choose a respectful username and do not impersonate others or register automated spam accounts.',
          ],
        },
        {
          title: '3. Fair Play & Acceptable Conduct',
          paragraphs: [
            'To keep every match fun and fair for all 2–4 players, you agree NOT to:',
          ],
          bullets: [
            'Use bots, automated solvers, packet inspection, or scripts to gain an unfair deduction advantage.',
            'Collude across multiple accounts or intentionally manipulate rooms to inflate leaderboard win rates.',
            'Post harassment, hate speech, spam, or unlawful content in room names or table chat.',
            'Disrupt servers, flood SSE connections, or attempt unauthorized access to private room data or admin endpoints.',
          ],
        },
        {
          title: '4. Moderation & Enforcement',
          paragraphs: [
            'We may remove abusive rooms, reset manipulated statistics, or suspend accounts that violate these Terms or disrupt other players.',
          ],
        },
        {
          title: '5. Intellectual Property & Non-Affiliation',
          paragraphs: [
            'Original software code, UI design, 3D tile visuals, synthesized Web Audio sound effects, and written guides on this site are owned by Da Vinci Code Online. References to classic tabletop editions (Algo, Coda, The Da Vinci Code Game) are purely descriptive; this independent project is not affiliated with or endorsed by their respective publishers. See our Copyright page for details or IP requests.',
          ],
        },
        {
          title: '6. Service Availability & Disclaimer',
          paragraphs: [
            'The website and game rooms are provided “as is” and “as available” without warranties of any kind. As an independent project, we do not guarantee uninterrupted uptime, permanent retention of active rooms across server restarts, or error-free operation.',
          ],
        },
        {
          title: '7. Limitation of Liability',
          paragraphs: [
            'To the fullest extent permitted by applicable law, the site operator shall not be liable for any indirect, incidental, special, or consequential damages arising out of or relating to your use of (or inability to use) this free service.',
          ],
        },
        {
          title: '8. Changes to These Terms & Contact',
          paragraphs: [
            'We may revise these Terms to reflect service updates or legal requirements and will update the effective date at the top of this page. Continued use of the site after an update constitutes acceptance of the revised Terms.',
          ],
        },
      ] as TermsSection[],
      contactHeading: 'Contact Us',
      contactHint: 'For legal or terms inquiries, include “Legal Notice” in the subject line.',
      seeLinksBefore: 'Related pages: ',
      privacyLabel: 'Privacy Policy',
      mid: ' · ',
      copyrightLabel: 'Copyright',
      supportLabel: 'Support',
    },
    zh: {
      title: '使用条款',
      updated: `生效与最后更新日期：${SITE_UPDATED_ISO_DATE}`,
      intro:
        '欢迎访问《达芬奇密码》在线版（https://davinci.brandonng.cc）。访问或使用本站进行对局即表示您同意遵守以下使用条款。',
      sections: [
        {
          title: '1. 免费独立运营服务',
          paragraphs: [
            '《达芬奇密码》在线版是由独立开发者 Brandon Ng 运营的免费、非商业网页版多人逻辑推理桌游。本站不包含任何付费订阅、内购道具或虚拟货币交易。',
          ],
        },
        {
          title: '2. 账号与安全',
          paragraphs: [
            '注册账号后您可以创建/加入房间并记录个人战绩。您需妥善保管账号密码并对账号下的全部操作负责。请使用文明友善的用户名，不得冒充他人或批量注册垃圾账号。',
          ],
        },
        {
          title: '3. 公平竞技与行为规范',
          paragraphs: ['为保障所有 2–4 人同桌玩家的公平与体验，您同意不得从事以下行为：'],
          bullets: [
            '使用外挂、自动推理脚本、抓包工具或任何自动化手段获取不正当对局优势。',
            '通过多开账号串通互刷、恶意操控对局以刷高全服胜率榜数据。',
            '在房间名或桌内聊天中发布骚扰、仇恨、垃圾广告或违法违规信息。',
            '恶意压测服务器、滥用 SSE 连接，或试图越权访问他人房间数据与后台接口。',
          ],
        },
        {
          title: '4. 违规处理',
          paragraphs: [
            '对于违反本条款或破坏其他玩家体验的行为，我们有权清理违规房间、重置异常战绩，或暂停/封禁相关账号。',
          ],
        },
        {
          title: '5. 知识产权与非官方声明',
          paragraphs: [
            '本站原创代码、界面设计、3D 牌面视觉、Web Audio 音效合成及原创规则/策略/题库内容归 Da Vinci Code Online 所有。页面中提及的实体桌游名称（Algo、Coda、The Da Vinci Code Game）仅作说明与对比之用，本站与各实体出版方无隶属或背书关系。详见版权声明页面。',
          ],
        },
        {
          title: '6. 服务可用性与免责声明',
          paragraphs: [
            '本站按「现状」与「可用」状态免费提供，不作任何明示或默示保证。作为个人维护项目，我们无法保证服务永不中断，也不保证服务器维护或重启期间进行中房间的永久留存。',
          ],
        },
        {
          title: '7. 责任限制',
          paragraphs: [
            '在适用法律允许的最大范围内，本站运营者不对因使用或无法使用本免费服务而产生的任何间接、附带、特殊或后果性损失承担责任。',
          ],
        },
        {
          title: '8. 条款修订与联系方式',
          paragraphs: [
            '我们可能随产品演进修订本条款，并在页面顶部更新生效日期。修订生效后继续使用本站即视为同意最新条款。',
          ],
        },
      ] as TermsSection[],
      contactHeading: '联系我们',
      contactHint: '如涉及条款或法务咨询，请在邮件标题中注明「Legal Notice」。',
      seeLinksBefore: '相关页面：',
      privacyLabel: '隐私政策',
      mid: ' · ',
      copyrightLabel: '版权声明',
      supportLabel: '帮助与支持',
    },
    ko: {
      title: '이용약관',
      updated: `시행 및 최종 업데이트: ${SITE_UPDATED_ISO_DATE}`,
      intro:
        '다빈치 코드 온라인(https://davinci.brandonng.cc)을 이용해 주셔서 감사합니다. 본 사이트에 접속하거나 게임을 플레이함으로써 아래 이용약관에 동의하게 됩니다.',
      sections: [
        {
          title: '1. 무료 독립 서비스',
          paragraphs: [
            '다빈치 코드 온라인은 개인 개발자 Brandon Ng가 운영하는 무료·비상업 웹 멀티플레이 추리 보드게임입니다. 유료 구독, 인앱 결제, 가상 화폐는 존재하지 않습니다.',
          ],
        },
        {
          title: '2. 계정 및 보안',
          paragraphs: [
            '계정을 만들면 방을 생성·입장하고 전적을 기록할 수 있습니다. 이용자는 비밀번호를 안전하게 관리할 책임이 있으며, 타인을 사칭하거나 스팸 계정을 생성해서는 안 됩니다.',
          ],
        },
        {
          title: '3. 공정 플레이 및 금지 행위',
          paragraphs: ['모든 플레이어가 공정하고 즐겁게 대국할 수 있도록 아래 행위는 금지됩니다.'],
          bullets: [
            '봇, 자동 추리 스크립트, 패킷 변조 등을 이용한 부당한 이득 취득.',
            '다중 계정 담합이나 어뷰징을 통한 랭킹 승률 조작.',
            '방 제목이나 채팅창에서의 욕설, 혐오 표현, 스팸, 불법 콘텐츠 게시.',
            '서버 과부하 유발, SSE 연결 악용, 비공개 방 데이터 또는 관리자 경로 무단 접근 시도.',
          ],
        },
        {
          title: '4. 운영 조치',
          paragraphs: [
            '약관을 위반하거나 다른 플레이어를 방해하는 경우 방 삭제, 비정상 전적 초기화 또는 계정 이용 제한 조치가 이루어질 수 있습니다.',
          ],
        },
        {
          title: '5. 지식재산권 및 비제휴 고지',
          paragraphs: [
            '본 사이트의 독자적인 코드, UI 디자인, 3D 타일 그래픽, Web Audio 효과음 및 가이드 콘텐츠의 권리는 Da Vinci Code Online에 있습니다. Algo, Coda, The Da Vinci Code Game 등 실물 보드게임 에디션 언급은 설명 목적이며 각 출판사와 제휴 관계가 없습니다. 자세한 내용은 저작권 안내 페이지를 참고해 주세요.',
          ],
        },
        {
          title: '6. 서비스 제공 및 보증 부인',
          paragraphs: [
            '본 서비스는 무료 프로젝트로서 “있는 그대로(AS IS)” 제공되며, 무중단 가동이나 서버 재시작 시 진행 중인 방의 영구 보존을 보증하지 않습니다.',
          ],
        },
        {
          title: '7. 책임의 제한',
          paragraphs: [
            '관련 법령이 허용하는 최대 범위 내에서, 운영자는 본 무료 서비스 이용 또는 이용 불가로 인해 발생하는 간접·부수·결과적 손해에 대해 책임을 지지 않습니다.',
          ],
        },
        {
          title: '8. 약관 변경 및 문의',
          paragraphs: [
            '서비스 변경 사항을 반영해 본 약관이 수정될 수 있으며, 변경 시 상단 날짜를 갱신합니다.',
          ],
        },
      ] as TermsSection[],
      contactHeading: '문의처',
      contactHint: '약관 및 법적 문의 시 제목에 “Legal Notice”를 기재해 주세요.',
      seeLinksBefore: '관련 페이지: ',
      privacyLabel: '개인정보 처리방침',
      mid: ' · ',
      copyrightLabel: '저작권 안내',
      supportLabel: '지원',
    },
    ja: {
      title: '利用規約',
      updated: `発効・最終更新日：${SITE_UPDATED_ISO_DATE}`,
      intro:
        'アルゴ オンライン（https://davinci.brandonng.cc）をご利用いただきありがとうございます。当サイトへアクセスまたはプレイすることで、本利用規約に同意したものとみなされます。',
      sections: [
        {
          title: '1. 無料の個人運営サービス',
          paragraphs: [
            '当サイトは、個人開発者 Brandon Ng が運営する無料・非商用のブラウザ対戦型推理ボードゲームです。有料サブスクリプションやアプリ内課金はありません。',
          ],
        },
        {
          title: '2. アカウントと管理責任',
          paragraphs: [
            'アカウント登録によりルームの作成・参加および戦績管理が可能になります。パスワードは利用者の責任で適切に管理し、なりすましやスパムアカウントの作成は行わないでください。',
          ],
        },
        {
          title: '3. フェアプレイと禁止事項',
          paragraphs: ['すべてのプレイヤーが公正に楽しめるよう、以下の行為を禁止します。'],
          bullets: [
            'ボット、自動推理ツール、通信解析・改ざん等を用いた不正行為。',
            '複数アカウントでの談合や故意の勝率操作によるランキング不正。',
            'ルーム名やチャット欄での誹謗中傷、差別表現、スパム、違法行為。',
            'サーバーへの過度な負荷、SSE接続の悪用、管理画面や非公開データへの不正アクセス試行。',
          ],
        },
        {
          title: '4. 違反への対応',
          paragraphs: [
            '本規約に違反した場合、ルーム削除、不正戦績のリセット、またはアカウント停止などの措置を取ることがあります。',
          ],
        },
        {
          title: '5. 知的財産権と非提携告知',
          paragraphs: [
            '当サイトのソースコード、UIデザイン、3Dカード表現、Web Audio効果音、独自解説コンテンツは Da Vinci Code Online に帰属します。実物ボードゲーム（アルゴ／Algo、Coda、The Da Vinci Code Game等）への言及は解説・比較目的であり、各出版社との提携・公認関係はありません。詳細は著作権ページをご確認ください。',
          ],
        },
        {
          title: '6. サービス提供および免責',
          paragraphs: [
            '当サイトは「現状有姿」で無料提供されます。無停止稼働やサーバー再起動時の対局データ永続保持を保証するものではありません。',
          ],
        },
        {
          title: '7. 責任の制限',
          paragraphs: [
            '適用法令で認められる最大限の範囲において、運営者は本無料サービスの利用または利用不能に起因する間接損害・付随損害・結果損害について責任を負いません。',
          ],
        },
        {
          title: '8. 規約の改定・お問い合わせ',
          paragraphs: [
            '必要に応じて本規約を改定することがあり、改定時は上部の最終更新日を更新します。',
          ],
        },
      ] as TermsSection[],
      contactHeading: 'お問い合わせ',
      contactHint: '規約・法務に関するご連絡は件名に「Legal Notice」とご記載ください。',
      seeLinksBefore: '関連ページ：',
      privacyLabel: 'プライバシーポリシー',
      mid: ' ・ ',
      copyrightLabel: '著作権について',
      supportLabel: 'サポート',
    },
  });

  return (
    <LegalPageShell activePage="terms" maxWidthClass="max-w-3xl">
      <div className="text-center space-y-3 pb-8 sm:pb-10">
        <div className="mx-auto w-12 h-12 rounded-2xl bg-brass-soft border border-brass/25 text-brass flex items-center justify-center">
          <FileText className="w-6 h-6" aria-hidden="true" />
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
          {copy.title}
        </h1>
        <p className="text-xs sm:text-sm font-medium text-muted-foreground">{copy.updated}</p>
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-2xl mx-auto pt-1">
          {copy.intro}
        </p>
      </div>

      <div className="space-y-4">
        {copy.sections.map((section) => (
          <section key={section.title} className="salon-panel rounded-2xl p-5 sm:p-6 space-y-3">
            <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-foreground">
              {section.title}
            </h2>
            <div className="space-y-2.5 text-sm sm:text-[15px] text-muted-foreground leading-relaxed">
              {section.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
              {section.bullets && (
                <ul className="list-disc pl-5 space-y-1.5 pt-1">
                  {section.bullets.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        ))}

        <section className="salon-panel rounded-2xl p-5 sm:p-6 space-y-2.5">
          <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-foreground">
            {copy.contactHeading}
          </h2>
          <p className="text-sm sm:text-[15px] text-muted-foreground leading-relaxed">
            <strong className="text-foreground">Da Vinci Code Online</strong> ({SITE_OPERATOR_NAME})
            <br />
            <a
              href={`mailto:${SITE_CONTACT_EMAIL}?subject=Legal%20Notice`}
              className="text-foreground font-semibold underline underline-offset-4 hover:text-jade transition-colors break-all"
            >
              {SITE_CONTACT_EMAIL}
            </a>
          </p>
          <p className="text-sm text-muted-foreground">{copy.contactHint}</p>
          <p className="text-xs text-muted-foreground pt-1">
            {copy.seeLinksBefore}
            <Link href="/privacy" className="underline underline-offset-4 hover:text-foreground">
              {copy.privacyLabel}
            </Link>
            {copy.mid}
            <Link href="/copyright" className="underline underline-offset-4 hover:text-foreground">
              {copy.copyrightLabel}
            </Link>
            {copy.mid}
            <Link href="/support" className="underline underline-offset-4 hover:text-foreground">
              {copy.supportLabel}
            </Link>
          </p>
        </section>
      </div>
    </LegalPageShell>
  );
}
