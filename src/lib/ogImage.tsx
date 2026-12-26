import { ImageResponse } from 'next/og';

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
};

export interface OgTileSpec {
  label: string;
  dark: boolean;
  joker?: boolean;
  hidden?: boolean;
}

export interface OgCardOptions {
  eyebrow: string;
  badge: string;
  title: string;
  titleLines?: string[];
  subtitle: string;
  tiles: OgTileSpec[];
  footerLeft: string;
  footerCenter: string;
}

export function renderOgCard(options: OgCardOptions) {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '54px 66px',
          background:
            'radial-gradient(circle at 50% 0%, #143633 0%, #0a1417 58%, #070d10 100%)',
          color: '#f3f4ee',
          fontFamily: 'sans-serif',
          position: 'relative',
        }}
      >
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
                fontSize: 21,
                fontWeight: 700,
                letterSpacing: '0.12em',
                color: '#d9b15f',
              }}
            >
              {options.eyebrow}
            </span>
          </div>
          <span
            style={{
              fontSize: 19,
              fontWeight: 600,
              color: '#9fb0b5',
            }}
          >
            {options.badge}
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 40,
            width: '100%',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
              maxWidth: 560,
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                fontSize: 54,
                fontWeight: 800,
                lineHeight: 1.1,
                letterSpacing: '-0.025em',
                color: '#f6f7f2',
              }}
            >
              {options.titleLines ? (
                options.titleLines.map((line, i) => <span key={i}>{line}</span>)
              ) : (
                <span>{options.title}</span>
              )}
            </div>
            <div
              style={{
                fontSize: 24,
                fontWeight: 500,
                lineHeight: 1.42,
                color: '#b8c6c9',
              }}
            >
              {options.subtitle}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: 14,
              padding: '26px 26px',
              borderRadius: 28,
              background: 'rgba(13, 27, 29, 0.84)',
              border: '2px solid rgba(56, 86, 88, 0.65)',
            }}
          >
            {options.tiles.map((t, idx) => (
              <div
                key={idx}
                style={{
                  width: 80,
                  height: 116,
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
                      ? t.dark
                        ? '3px solid #d8a64a'
                        : '3px solid #c88a1c'
                      : t.dark
                        ? '2px solid #485869'
                        : '2px solid #c6c0b2',
                  color: t.hidden
                    ? '#22b599'
                    : t.joker
                      ? t.dark
                        ? '#f2c86b'
                        : '#9a6500'
                      : t.dark
                        ? '#f5f6f1'
                        : '#111820',
                  boxShadow: t.dark ? '0 8px 0 #070a0e' : '0 8px 0 #b5afa2',
                }}
              >
                <span style={{ fontSize: 42, fontWeight: 800, lineHeight: 1 }}>
                  {t.label}
                </span>
                <div
                  style={{
                    width: 32,
                    height: 5,
                    borderRadius: 999,
                    marginTop: 12,
                    background: t.joker
                      ? t.dark
                        ? '#e5b85c'
                        : '#b87a14'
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

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(159, 176, 181, 0.22)',
            paddingTop: 22,
            fontSize: 19,
            color: '#9fb0b5',
          }}
        >
          <span>{options.footerLeft}</span>
          <span>{options.footerCenter}</span>
          <span style={{ color: '#d9b15f', fontWeight: 700 }}>davinci.brandonng.cc</span>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
    }
  );
}
