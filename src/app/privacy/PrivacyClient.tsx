'use client';

import Link from 'next/link';
import { Shield } from 'lucide-react';
import { LegalPageShell } from '@/components/LegalPageShell';
import { SITE_CONTACT_EMAIL, SITE_OPERATOR_NAME, SITE_UPDATED_ISO_DATE } from '@/lib/seo';
import { pickLocale, useLanguage } from '@/lib/i18n';

interface PolicySection {
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export default function PrivacyClient() {
  const { lang } = useLanguage();

  const copy = pickLocale(lang, {
    en: {
      title: 'Privacy Policy',
      updated: `Effective & Last Updated: ${SITE_UPDATED_ISO_DATE}`,
      intro:
        'This Privacy Policy explains how Da Vinci Code Online (https://davinci.brandonng.cc), operated independently by Brandon Ng, collects, uses, and protects your information when you play or browse our web app.',
      sections: [
        {
          title: '1. Information We Collect',
          paragraphs: [
            'We collect only the minimal data needed to run live 2–4 player matches and track optional player statistics. No email address, phone number, or payment details are required to register or play.',
          ],
          bullets: [
            'Account credentials: your chosen username and a salted, server-side hashed password (we never store plaintext passwords).',
            'Gameplay & room data: room membership, turn logs, match outcomes, win/loss statistics shown on /stats, and in-room chat messages.',
            'Local browser preferences: interface language (davinci_lang), light/dark theme, and sound mute state (davinci_sound_muted) stored locally in your browser.',
            'Privacy-first analytics: aggregated, cookieless page views and anonymous gameplay interaction events via Umami Cloud — with zero advertising pixels or cross-site tracking cookies.',
            'Operational server logs: standard reverse-proxy and server request logs (IP address, user-agent, request timestamps) used strictly for security, rate limiting, and reliability.',
          ],
        },
        {
          title: '2. How We Use Information',
          paragraphs: ['We use the information above strictly to operate and improve the game:'],
          bullets: [
            'Authenticate signed-in players and protect accounts using HttpOnly session cookies.',
            'Synchronize real-time turns, private opening hand setup, and room presence over Server-Sent Events (SSE).',
            'Display personal match history and the global win-rate leaderboard for signed-in players.',
            'Prevent abuse, diagnose bugs, and improve mobile and desktop performance.',
          ],
        },
        {
          title: '3. Cookies & Local Storage',
          paragraphs: [
            'We use a single strictly necessary HttpOnly session cookie (SameSite=Lax) to keep you signed in across page loads, plus browser localStorage/sessionStorage for your language, theme, and sound preferences. We do not use third-party advertising cookies or behavioral tracking scripts.',
          ],
        },
        {
          title: '4. Data Sharing & Third-Party Services',
          paragraphs: [
            'We do not sell, rent, or trade your personal information. Data is processed only by core infrastructure required to host the application and privacy-friendly Umami analytics, or if required by applicable law.',
          ],
        },
        {
          title: '5. Data Retention & Account Deletion',
          paragraphs: [
            'Your account credentials and match records are retained while your account remains active. Finished or inactive rooms are cleaned up automatically.',
            `You may request access to, correction of, or permanent deletion of your account and associated gameplay data at any time by emailing ${SITE_CONTACT_EMAIL} with the subject “Privacy Request” or “Account Deletion Request” and your registered username.`,
          ],
        },
        {
          title: '6. Security',
          paragraphs: [
            'We apply reasonable technical safeguards including server-side password hashing, HTTPS/TLS encryption with HSTS, HttpOnly session cookies, and server-side hand isolation during private opening setup. However, no internet service can guarantee absolute security; please choose a unique password and protect access to your device.',
          ],
        },
        {
          title: '7. Children’s Privacy',
          paragraphs: [
            `Da Vinci Code Online is not directed to children under 13 (or the higher minimum digital consent age in your jurisdiction). We do not knowingly collect personal information from children below the applicable minimum age. If you believe a child has registered without proper authorization, contact ${SITE_CONTACT_EMAIL} and we will delete the account promptly.`,
          ],
        },
        {
          title: '8. Changes to This Policy & Contact',
          paragraphs: [
            'We may update this Privacy Policy as the service evolves, updating the effective date above whenever changes are published.',
          ],
        },
      ] as PolicySection[],
      contactHeading: 'Contact & Privacy Requests',
      contactHint: 'To submit a privacy or deletion request, include “Privacy Request” in the subject line.',
      seeTermsBefore: 'Also see our ',
      termsLabel: 'Terms of Use',
      seeTermsMid: ' and ',
      supportLabel: 'Support',
      seeTermsAfter: '.',
    },
    zh: {
      title: '隐私政策',
      updated: `生效与最后更新日期：${SITE_UPDATED_ISO_DATE}`,
      intro:
        '本隐私政策说明由独立开发者 Brandon Ng 运营的《达芬奇密码》在线版（https://davinci.brandonng.cc）在您访问或参与联机对局时，如何收集、使用与保护您的信息。',
      sections: [
        {
          title: '1. 我们收集的信息',
          paragraphs: [
            '我们仅收集维持 2–4 人实时联机对战与战绩统计所必需的最少信息。注册和游玩均无需提供邮箱、手机号或任何支付信息。',
          ],
          bullets: [
            '账号凭据：您自定义的用户名以及经服务端加盐哈希处理后的密码（绝不明文存储密码）。',
            '对局与房间数据：房间入座状态、出牌战报、胜负结果、个人胜率榜数据（/stats）以及房间内聊天消息。',
            '浏览器本地偏好：界面语言（davinci_lang）、明暗主题以及音效静音状态（davinci_sound_muted），仅保存在您本地浏览器中。',
            '无 Cookie 轻量统计：使用隐私友好型 Umami Cloud 统计聚合访问量与匿名对局事件，不含任何广告追踪像素或跨站追踪 Cookie。',
            '基础运维日志：标准的反向代理与服务端访问日志（IP、浏览器 UA、请求时间），仅用于防滥用限流、故障排查与服务稳定性保障。',
          ],
        },
        {
          title: '2. 信息的使用方式',
          paragraphs: ['我们仅将上述信息用于以下目的：'],
          bullets: [
            '通过 HttpOnly 会话 Cookie 验证登录身份并保护账号安全。',
            '通过 SSE（Server-Sent Events）实时同步回合状态、开局私密手牌隔离与房间人数。',
            '为登录玩家展示个人历史对局与全服胜率榜。',
            '防范恶意攻击、修复 Bug 并持续优化桌面与移动端体验。',
          ],
        },
        {
          title: '3. Cookie 与本地存储',
          paragraphs: [
            '本站仅使用一枚维持登录状态的必要 HttpOnly 会话 Cookie（SameSite=Lax），以及用于记忆语言、主题和静音设置的浏览器本地存储（localStorage / sessionStorage）。本站不投放广告，也不植入第三方营销追踪 Cookie。',
          ],
        },
        {
          title: '4. 数据共享与第三方服务',
          paragraphs: [
            '我们绝不出售、出租或交易您的个人信息。数据仅由托管服务器和隐私优先的 Umami 统计服务在维持站点运行所必需的范围内处理，除非法律法规另有强制要求。',
          ],
        },
        {
          title: '5. 数据保留与账号注销',
          paragraphs: [
            '在您的账号处于有效状态期间，我们会保留账号凭据与对局记录；已结束或长期闲置的房间会被系统自动清理。',
            `您可随时发送邮件至 ${SITE_CONTACT_EMAIL}（标题注明「隐私请求 / Privacy Request」或「账号注销 / Account Deletion Request」并写明用户名），申请查询、更正或永久删除您的账号及相关数据。`,
          ],
        },
        {
          title: '6. 安全措施',
          paragraphs: [
            '我们采取服务端密码哈希、全站 HTTPS/TLS 加密与 HSTS、HttpOnly 会话 Cookie 以及开局私密整牌服务端数据隔离等合理技术防护。但任何互联网服务均无法承诺绝对安全，请使用独立密码并妥善保管个人设备。',
          ],
        },
        {
          title: '7. 未成年人隐私',
          paragraphs: [
            `本站并非面向 13 周岁以下（或当地法律规定的更高最低年龄）儿童设计，不会主动收集该年龄段儿童的个人信息。如您发现未成年人在未经授权的情况下注册了账号，请联系 ${SITE_CONTACT_EMAIL}，我们将及时删除。`,
          ],
        },
        {
          title: '8. 政策更新与联系方式',
          paragraphs: [
            '随产品功能演进，我们可能会适时更新本隐私政策，并在页面顶部更新生效日期。',
          ],
        },
      ] as PolicySection[],
      contactHeading: '联系我们与隐私请求',
      contactHint: '提交隐私查询或注销请求时，请在邮件标题中注明「Privacy Request」。',
      seeTermsBefore: '另请参阅 ',
      termsLabel: '使用条款',
      seeTermsMid: ' 与 ',
      supportLabel: '帮助与支持',
      seeTermsAfter: '。',
    },
    ko: {
      title: '개인정보 처리방침',
      updated: `시행 및 최종 업데이트: ${SITE_UPDATED_ISO_DATE}`,
      intro:
        '본 개인정보 처리방침은 개인 개발자 Brandon Ng가 운영하는 다빈치 코드 온라인(https://davinci.brandonng.cc)이 이용자의 정보를 어떻게 최소한으로 수집·이용·보호하는지 안내합니다.',
      sections: [
        {
          title: '1. 수집하는 정보',
          paragraphs: [
            '실시간 2~4인 대국과 전적 통계 제공에 꼭 필요한 최소한의 정보만 수집합니다. 가입이나 플레이에 이메일, 전화번호, 결제 정보는 요구하지 않습니다.',
          ],
          bullets: [
            '계정 정보: 사용자가 선택한 닉네임(아이디)과 서버 측 솔트 해시 처리된 비밀번호(평문 비밀번호는 저장하지 않음).',
            '게임 및 방 데이터: 방 입장 기록, 턴 로그, 승패 결과, /stats 전적 통계 및 방 내 채팅 메시지.',
            '브라우저 로컬 설정: 인터페이스 언어(davinci_lang), 라이트/다크 테마, 효과음 음소거 상태(davinci_sound_muted).',
            '프라이버시 친화 통계: 광고 트래커나 서드파티 쿠키 없이 집계되는 익명 방문 및 게임 이벤트 지표(Umami Cloud).',
            '운영 보안 로그: 악용 방지, 속도 제한 및 장애 대응을 위한 기본 서버 접속 로그(IP, 브라우저 정보, 요청 시각).',
          ],
        },
        {
          title: '2. 정보의 이용 목적',
          paragraphs: ['수집된 정보는 다음 목적에 한해 사용됩니다.'],
          bullets: [
            'HttpOnly 세션 쿠키를 통한 로그인 인증 및 계정 보호.',
            'SSE(Server-Sent Events)를 통한 실시간 턴 동기화 및 비공개 초기 배치 손패 격리.',
            '로그인 이용자의 개인 전적 기록 및 전체 승률 랭킹 표시.',
            '오류 진단, 부정행위 방지 및 모바일·데스크톱 사용성 개선.',
          ],
        },
        {
          title: '3. 쿠키 및 로컬 스토리지',
          paragraphs: [
            '로그인 상태 유지를 위한 필수 HttpOnly 세션 쿠키(SameSite=Lax)와 언어·테마·음소거 설정 저장용 로컬 스토리지만 사용합니다. 광고용 쿠키나 행태 추적 스크립트는 사용하지 않습니다.',
          ],
        },
        {
          title: '4. 제3자 제공 및 공유',
          paragraphs: [
            '이용자의 개인정보를 판매·대여·거래하지 않습니다. 법령상 요구되는 경우를 제외하고는 호스팅 인프라 및 프라이버시 우선 통계(Umami) 운영 목적 외에 외부와 공유하지 않습니다.',
          ],
        },
        {
          title: '5. 보관 기간 및 계정 삭제',
          paragraphs: [
            '계정과 전적 기록은 계정이 활성화된 동안 보관되며, 종료되거나 비활성화된 방은 자동으로 정리됩니다.',
            `${SITE_CONTACT_EMAIL}로 제목에 “Privacy Request” 또는 “Account Deletion Request”와 사용자 이름을 기재해 보내시면 계정과 관련 데이터를 신속히 열람·정정·영구 삭제해 드립니다.`,
          ],
        },
        {
          title: '6. 보안 조치',
          paragraphs: [
            '서버 측 비밀번호 해싱, HTTPS/TLS 및 HSTS 암호화, HttpOnly 세션 쿠키, 비공개 초기 배치 시 서버 측 손패 격리 등 합리적인 기술적 보호 조치를 적용하고 있습니다.',
          ],
        },
        {
          title: '7. 아동의 개인정보',
          paragraphs: [
            `본 서비스는 만 13세 미만(또는 각 지역 법령상 최소 동의 연령 미만)의 아동을 대상으로 하지 않습니다. 보호자 동의 없이 아동이 가입한 경우 ${SITE_CONTACT_EMAIL}로 연락해 주시면 즉시 삭제합니다.`,
          ],
        },
        {
          title: '8. 방침 변경 및 문의',
          paragraphs: [
            '서비스 변경에 따라 본 방침이 업데이트될 수 있으며, 변경 시 상단 최종 업데이트 날짜를 갱신합니다.',
          ],
        },
      ] as PolicySection[],
      contactHeading: '개인정보 문의 및 삭제 요청',
      contactHint: '개인정보 관련 요청 시 메일 제목에 “Privacy Request”를 포함해 주세요.',
      seeTermsBefore: '함께 보기: ',
      termsLabel: '이용약관',
      seeTermsMid: ' · ',
      supportLabel: '지원',
      seeTermsAfter: '.',
    },
    ja: {
      title: 'プライバシーポリシー',
      updated: `発効・最終更新日：${SITE_UPDATED_ISO_DATE}`,
      intro:
        '本プライバシーポリシーは、個人開発者 Brandon Ng が運営するアルゴ オンライン（https://davinci.brandonng.cc）において、利用者の情報をどのように最小限の範囲で収集・利用・保護するかを説明するものです。',
      sections: [
        {
          title: '1. 収集する情報',
          paragraphs: [
            'リアルタイムの2〜4人対戦と戦績管理に必要な最小限の情報のみを収集します。登録・プレイにメールアドレス、電話番号、決済情報は不要です。',
          ],
          bullets: [
            'アカウント情報：任意のユーザー名と、サーバー側でソルト付きハッシュ化したパスワード（平文パスワードは保存しません）。',
            '対局・ルームデータ：ルーム参加状況、手番ログ、勝敗結果、/stats の戦績統計、およびルーム内チャットメッセージ。',
            'ブラウザローカル設定：表示言語（davinci_lang）、ライト／ダークテーマ、効果音ミュート設定（davinci_sound_muted）。',
            'プライバシー重視のアクセス解析：Umami Cloud によるCookieレスの集計トラフィックおよび匿名イベント統計（広告トラッカーやクロスサイト追跡Cookieは一切なし）。',
            '運用セキュリティログ：不正利用防止・レート制限・障害対応のための標準的なサーバーアクセスログ（IPアドレス、User-Agent、アクセス日時）。',
          ],
        },
        {
          title: '2. 情報の利用目的',
          paragraphs: ['収集した情報は以下の目的にのみ利用します。'],
          bullets: [
            'HttpOnlyセッションCookieによるログイン認証とアカウント保護。',
            'SSE（Server-Sent Events）によるリアルタイム手番同期と非公開初期配置の手札保護。',
            'ログイン済みプレイヤー向けの個人対戦履歴およびランキング表示。',
            '不正行為の防止、不具合の調査、モバイル・PC体験の改善。',
          ],
        },
        {
          title: '3. Cookieおよびローカルストレージ',
          paragraphs: [
            'ログイン維持に不可欠なHttpOnlyセッションCookie（SameSite=Lax）と、言語・テーマ・効果音設定を保持するブラウザのlocalStorage／sessionStorageのみを使用します。広告目的のCookieや行動追跡スクリプトは使用していません。',
          ],
        },
        {
          title: '4. 第三者提供について',
          paragraphs: [
            '利用者の個人情報を販売・貸与・取引することは一切ありません。法令に基づく場合を除き、サイト運用に必要なホスティング基盤およびプライバシー重視のUmami解析以外へ共有しません。',
          ],
        },
        {
          title: '5. 保存期間とアカウント削除',
          paragraphs: [
            'アカウント情報と戦績データはアカウントが有効な間保持され、終了・放置されたルームは自動的に整理されます。',
            `${SITE_CONTACT_EMAIL} 宛てに件名「Privacy Request」または「Account Deletion Request」と登録ユーザー名を添えてご連絡いただければ、データの開示・訂正・完全削除に速やかに対応します。`,
          ],
        },
        {
          title: '6. セキュリティ',
          paragraphs: [
            'サーバー側パスワードハッシュ化、HTTPS/TLSおよびHSTS通信暗号化、HttpOnlyセッションCookie、初期配置時のサーバー側手札隔離など合理的な安全管理措置を講じています。',
          ],
        },
        {
          title: '7. お子様のプライバシー',
          paragraphs: [
            `当サイトは13歳未満（またはお住まいの地域の法令が定める最低同意年齢未満）のお子様を対象としていません。保護者の同意なく登録された情報がある場合は ${SITE_CONTACT_EMAIL} までご連絡ください。速やかに削除いたします。`,
          ],
        },
        {
          title: '8. ポリシーの変更・お問い合わせ',
          paragraphs: [
            'サービス内容の変更に応じて本ポリシーを改定することがあり、変更時は上部の最終更新日を更新します。',
          ],
        },
      ] as PolicySection[],
      contactHeading: 'プライバシーに関するお問い合わせ',
      contactHint: '開示・削除をご希望の際は件名に「Privacy Request」とご記載ください。',
      seeTermsBefore: 'あわせてご覧ください：',
      termsLabel: '利用規約',
      seeTermsMid: ' ・ ',
      supportLabel: 'サポート',
      seeTermsAfter: '。',
    },
  });

  return (
    <LegalPageShell activePage="privacy" maxWidthClass="max-w-3xl">
      <div className="text-center space-y-3 pb-8 sm:pb-10">
        <div className="mx-auto w-12 h-12 rounded-2xl bg-jade-soft border border-jade/25 text-jade flex items-center justify-center">
          <Shield className="w-6 h-6" aria-hidden="true" />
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
              href={`mailto:${SITE_CONTACT_EMAIL}?subject=Privacy%20Request`}
              className="text-foreground font-semibold underline underline-offset-4 hover:text-jade transition-colors break-all"
            >
              {SITE_CONTACT_EMAIL}
            </a>
          </p>
          <p className="text-sm text-muted-foreground">{copy.contactHint}</p>
          <p className="text-xs text-muted-foreground pt-1">
            {copy.seeTermsBefore}
            <Link href="/terms" className="underline underline-offset-4 hover:text-foreground">
              {copy.termsLabel}
            </Link>
            {copy.seeTermsMid}
            <Link href="/support" className="underline underline-offset-4 hover:text-foreground">
              {copy.supportLabel}
            </Link>
            {copy.seeTermsAfter}
          </p>
        </section>
      </div>
    </LegalPageShell>
  );
}
