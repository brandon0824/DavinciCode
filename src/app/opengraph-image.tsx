import { ImageResponse } from 'next/og';

export const runtime = 'nodejs';
export const alt = 'Da Vinci Code Online Multiplayer Deduction Board Game — Black & White 0-11 Tiles';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  const tiles = [
    { label: '2', dark: true, joker: false, hidden: false },
    { label: '2', dark: false, joker: false, hidden: false },
    { label: '—', dark: true, joker: true, hidden: false },
    { label: '7', dark: false, joker: false, hidden: false },
    { label: '?', dark: true, joker: false, hidden: true },
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 68px',
          background:
            'radial-gradient(circle at 50% 0%, #143633 0%, #0a1417 58%, #070d10 100%)',
          color: '#f3f4ee',
          fontFamily: 'sans-serif',
          position: 'relative',
        }}
      >
        {/* Top subtle accent line */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: 999,
                background: '#22b599',
              }}
            />
            <span
              style={{
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: '0.14em',
                color: '#d9b15f',
              }}
            >
              DA VINCI CODE · CODA ONLINE
            </span>
          </div>
          <span
            style={{
              fontSize: 20,
              fontWeight: 600,
              color: '#9fb0b5',
            }}
          >
            2–4 PLAYERS · FREE WEB BOARD GAME
          </span>
        </div>

        {/* Center: Title + Sculpted 5-Tile Showcase */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 44,
            width: '100%',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
              maxWidth: 530,
            }}
          >
            <div
              style={{
                fontSize: 64,
                fontWeight: 800,
                lineHeight: 1.06,
                letterSpacing: '-0.03em',
                color: '#f6f7f2',
              }}
            >
              Da Vinci Code
            </div>
            <div
              style={{
                fontSize: 26,
                fontWeight: 500,
                lineHeight: 1.4,
                color: '#b8c6c9',
              }}
            >
              Real-time multiplayer black &amp; white deduction tile game with 0–11 ascending rules and dual wildcards.
            </div>
          </div>

          {/* 5 Signature Standing Tiles */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: 16,
              padding: '28px 30px',
              borderRadius: 28,
              background: 'rgba(13, 27, 29, 0.82)',
              border: '2px solid rgba(56, 86, 88, 0.65)',
            }}
          >
            {tiles.map((t, idx) => (
              <div
                key={idx}
                style={{
                  width: 82,
                  height: 118,
                  borderRadius: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: t.dark
                    ? 'linear-gradient(160deg, #2b3642 0%, #151c24 55%, #0c1117 100%)'
                    : 'linear-gradient(160deg, #ffffff 0%, #f5f3ec 65%, #e3dfd3 100%)',
                  border: t.hidden
                    ? '3px solid #22b599'
                    : t.joker
                      ? '3px solid #d8a64a'
                      : t.dark
                        ? '2px solid #485869'
                        : '2px solid #c6c0b2',
                  color: t.hidden
                    ? '#22b599'
                    : t.joker
                      ? '#f2c86b'
                      : t.dark
                        ? '#f5f6f1'
                        : '#111820',
                  boxShadow: t.dark
                    ? '0 8px 0 #070a0e'
                    : '0 8px 0 #b5afa2',
                }}
              >
                <span
                  style={{
                    fontSize: 44,
                    fontWeight: 800,
                    lineHeight: 1,
                  }}
                >
                  {t.label}
                </span>
                <div
                  style={{
                    width: 34,
                    height: 5,
                    borderRadius: 999,
                    marginTop: 12,
                    background: t.joker
                      ? '#e5b85c'
                      : t.hidden
                        ? '#22b599'
                        : t.dark
                          ? 'rgba(255,255,255,0.45)'
                          : 'rgba(17,24,32,0.45)',
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Bottom concise highlights */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(159, 176, 181, 0.22)',
            paddingTop: 22,
            fontSize: 20,
            color: '#9fb0b5',
          }}
        >
          <span>26 Tiles · 0–11 &amp; Dual Wildcards</span>
          <span>Strict Ascending · Black Left of White</span>
          <span style={{ color: '#d9b15f', fontWeight: 700 }}>davinci.brandonng.cc</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
