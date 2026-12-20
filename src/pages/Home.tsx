import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router'
import { LEVELS, SUBJECTS, topicsAt } from '../topics'

const A = 'var(--color-side-a)'
const B = 'var(--color-side-b)'
const C = 'var(--color-side-c)'
const HI = 'var(--color-hi)'
const INK = 'var(--color-ink)'

const THUMBS: Record<string, ReactNode> = {
  'factor-theorem': (
    <svg viewBox="0 0 120 90">
      <text x="10" y="30" fontSize="16" fontWeight="700" fill={B}>2</text>
      <line x1="26" y1="12" x2="26" y2="70" stroke={INK} strokeWidth="2" />
      <line x1="26" y1="52" x2="112" y2="52" stroke={INK} strokeWidth="2" />
      {['1', '−2', '−5', '6'].map((t, i) => <text key={i} x={38 + i * 20} y="30" fontSize="13" fill={INK}>{t}</text>)}
      {['1', '0', '−5', '−4'].map((t, i) => <text key={i} x={38 + i * 20} y="70" fontSize="13" fontWeight="700" fill={i === 3 ? HI : A}>{t}</text>)}
    </svg>
  ),
  polynomials: (
    <svg viewBox="0 0 120 90">
      <line x1="6" y1="50" x2="114" y2="50" stroke={INK} strokeOpacity="0.4" strokeWidth="1.5" />
      <path d="M10,84 C22,20 34,20 42,50 C50,74 64,74 72,50 C78,32 92,34 100,50 C104,58 108,20 112,6" fill="none" stroke={C} strokeWidth="3" />
      <circle cx="42" cy="50" r="4" fill={B} />
      <circle cx="72" cy="50" r="4" fill={B} />
      <circle cx="100" cy="50" r="4" fill={B} />
    </svg>
  ),
  optimization: (
    <svg viewBox="0 0 120 90">
      <path d="M10,80 Q60,-20 110,80" fill="none" stroke={C} strokeWidth="3" />
      <line x1="38" y1="30" x2="82" y2="30" stroke={HI} strokeWidth="3" />
      <circle cx="60" cy="30" r="5" fill={HI} />
    </svg>
  ),
  'digit-staircase': (
    <svg viewBox="0 0 120 90">
      {[1, 2, 3, 4, 5].map((k) => (
        <g key={k}>
          <rect x="10" y={6 + (k - 1) * 15} width="32" height="12" rx="2" fill={A} />
          <rect x="44" y={6 + (k - 1) * 15} width={k * 12} height="12" rx="2" fill={B} />
        </g>
      ))}
    </svg>
  ),
  functions: (
    <svg viewBox="0 0 120 90">
      <rect x="35" y="20" width="50" height="40" rx="6" fill="none" stroke={INK} strokeWidth="2.5" />
      <text x="60" y="46" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>f</text>
      <path d="M8,40 H33" stroke={A} strokeWidth="3" />
      <path d="M87,40 H112" stroke={C} strokeWidth="3" />
      <circle cx="10" cy="40" r="5" fill={A} />
      <circle cx="110" cy="40" r="5" fill={C} />
    </svg>
  ),
  transformations: (
    <svg viewBox="0 0 120 90">
      <path d="M10,10 Q35,110 60,10" fill="none" stroke="var(--color-muted)" strokeWidth="2" strokeDasharray="4 3" />
      <path d="M55,30 Q80,140 105,30" fill="none" stroke={A} strokeWidth="3" />
    </svg>
  ),
  'inverse-functions': (
    <svg viewBox="0 0 120 90">
      <line x1="15" y1="85" x2="105" y2="5" stroke="var(--color-muted)" strokeDasharray="4 3" />
      <path d="M15,80 Q60,78 100,15" fill="none" stroke={A} strokeWidth="3" />
      <path d="M20,85 Q22,40 85,10" fill="none" stroke={B} strokeWidth="3" />
    </svg>
  ),
  exponential: (
    <svg viewBox="0 0 120 90">
      {[1, 2, 4, 8, 16, 32].map((v, i) => (
        <rect key={i} x={10 + i * 17} y={82 - v * 2.2} width="13" height={v * 2.2} fill={i % 2 ? B : A} rx="2" />
      ))}
    </svg>
  ),
  'arithmetic-series': (
    <svg viewBox="0 0 120 90">
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <rect x={20 + i * 16} y={80 - (2 + i) * 9} width="14" height={(2 + i) * 9} fill={A} />
          <rect x={20 + i * 16} y={80 - 8 * 9} width="14" height={(6 - i) * 9} fill={B} />
        </g>
      ))}
    </svg>
  ),
  'geometric-series': (
    <svg viewBox="0 0 120 90">
      <rect x="20" y="5" width="40" height="80" fill={A} />
      <rect x="60" y="5" width="40" height="40" fill={B} />
      <rect x="60" y="45" width="20" height="40" fill={C} />
      <rect x="80" y="45" width="20" height="20" fill={HI} />
      <rect x="80" y="65" width="10" height="20" fill={A} opacity=".7" />
    </svg>
  ),
  'compound-interest': (
    <svg viewBox="0 0 120 90">
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const h = 20 * 1.3 ** i
        return (
          <g key={i}>
            <rect x={10 + i * 17} y={85 - h} width="13" height={h} fill={C} />
            <rect x={10 + i * 17} y={65} width="13" height={20} fill={A} />
          </g>
        )
      })}
    </svg>
  ),
  annuities: (
    <svg viewBox="0 0 120 90">
      <line x1="10" y1="80" x2="110" y2="80" stroke={INK} strokeWidth="2" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={14 + i * 20} y={80 - 14 * 1.25 ** (4 - i) - 8} width="14" height={14 * 1.25 ** (4 - i) + 8} fill={i % 2 ? B : A} />
      ))}
    </svg>
  ),
  'pascals-triangle': (
    <svg viewBox="0 0 120 90" fontSize="10" fontWeight="700" textAnchor="middle">
      {[[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]].map((row, r) =>
        row.map((v, k) => (
          <text key={`${r}-${k}`} x={60 + (k - r / 2) * 18} y={14 + r * 17} fill={v === 1 ? 'var(--color-muted)' : r === 4 && k === 2 ? HI : A}>
            {v}
          </text>
        )),
      )}
    </svg>
  ),
  'unit-circle': (
    <svg viewBox="0 0 130 90">
      <circle cx="35" cy="45" r="28" fill="none" stroke={INK} strokeWidth="2" />
      <line x1="35" y1="45" x2="55" y2="25" stroke={C} strokeWidth="2.5" />
      <line x1="55" y1="25" x2="55" y2="45" stroke={B} strokeWidth="2.5" />
      <path d="M68,45 C78,10 88,10 98,45 S118,80 128,45" fill="none" stroke={B} strokeWidth="3" />
    </svg>
  ),
  'sine-cosine-law': (
    <svg viewBox="0 0 120 90">
      <polygon points="10,80 110,80 75,15" fill="none" stroke={INK} strokeWidth="2.5" />
      <line x1="75" y1="15" x2="75" y2="80" stroke={HI} strokeWidth="2" strokeDasharray="4 3" />
      <text x="40" y="45" fontSize="13" fontWeight="700" fill={A}>b</text>
      <text x="97" y="45" fontSize="13" fontWeight="700" fill={B}>a</text>
    </svg>
  ),
  sinusoidal: (
    <svg viewBox="0 0 130 90">
      <circle cx="30" cy="45" r="25" fill="none" stroke={INK} strokeWidth="2" />
      <circle cx="47.7" cy="27.3" r="5" fill={HI} />
      <path d="M62,45 C72,15 82,15 92,45 S112,75 122,45" fill="none" stroke={A} strokeWidth="3" />
    </svg>
  ),
  pythagoras: (
    <svg viewBox="0 0 120 110">
      <rect x="20" y="50" width="30" height="30" fill={A} opacity=".85" />
      <rect x="50" y="80" width="40" height="30" fill={B} opacity=".85" />
      <polygon points="50,50 50,80 90,80" fill="none" stroke={INK} strokeWidth="2" />
      <polygon points="50,50 90,80 120,40 80,10" fill={C} opacity=".85" />
    </svg>
  ),
  'angle-sum': (
    <svg viewBox="0 0 120 90">
      <polygon points="10,80 110,80 45,12" fill="none" stroke={INK} strokeWidth="2" />
      <path d="M10,80 L28,80 A18,18 0 0 0 23.5,67 Z" fill={A} />
      <path d="M110,80 L92,80 A18,18 0 0 1 97,67.5 Z" fill={B} />
      <path d="M45,12 L39,28 A17,17 0 0 0 55,26 Z" fill={C} />
    </svg>
  ),
  slope: (
    <svg viewBox="0 0 120 90">
      <line x1="10" y1="82" x2="110" y2="10" stroke={INK} strokeWidth="3" />
      <path d="M27,70 H55 V50" fill="none" stroke={A} strokeWidth="3" />
      <path d="M55,50 H83 V30" fill="none" stroke={B} strokeWidth="3" />
    </svg>
  ),
  'linear-systems': (
    <svg viewBox="0 0 120 90">
      <line x1="5" y1="80" x2="115" y2="15" stroke={A} strokeWidth="3" />
      <line x1="5" y1="25" x2="115" y2="70" stroke={B} strokeWidth="3" />
      <circle cx="60" cy="47.5" r="6" fill={HI} />
    </svg>
  ),
  'algebra-tiles': (
    <svg viewBox="0 0 120 90">
      <rect x="15" y="10" width="50" height="50" fill={A} opacity=".85" stroke="var(--color-panel)" strokeWidth="2" />
      {[0, 1].map((i) => (
        <rect key={i} x={65 + i * 14} y="10" width="14" height="50" fill={C} opacity=".85" stroke="var(--color-panel)" strokeWidth="2" />
      ))}
      <rect x="15" y="60" width="50" height="14" fill={C} opacity=".85" stroke="var(--color-panel)" strokeWidth="2" />
      {[0, 1].map((i) => (
        <rect key={i} x={65 + i * 14} y="60" width="14" height="14" fill={B} stroke="var(--color-panel)" strokeWidth="2" />
      ))}
    </svg>
  ),
  'completing-square': (
    <svg viewBox="0 0 120 90">
      <rect x="25" y="8" width="52" height="52" fill={A} opacity=".85" stroke="var(--color-panel)" strokeWidth="2" />
      <rect x="77" y="8" width="18" height="52" fill={C} opacity=".85" stroke="var(--color-panel)" strokeWidth="2" />
      <rect x="25" y="60" width="52" height="18" fill={C} opacity=".85" stroke="var(--color-panel)" strokeWidth="2" />
      <rect x="77" y="60" width="18" height="18" fill="none" stroke={HI} strokeWidth="2.5" strokeDasharray="4 3" />
    </svg>
  ),
  'trig-ratios': (
    <svg viewBox="0 0 120 90">
      <polygon points="10,80 60,80 60,52" fill="none" stroke={INK} strokeWidth="2" />
      <polygon points="10,80 110,80 110,24" fill="none" stroke={A} strokeWidth="2" strokeDasharray="5 4" />
      <path d="M28,80 A18,18 0 0 0 25.7,71" fill="none" stroke={HI} strokeWidth="3" />
    </svg>
  ),
  'circle-area': (
    <svg viewBox="0 0 130 90">
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <path
          key={k}
          d={`M30,45 L${30 + 26 * Math.cos((k * Math.PI) / 3)},${45 - 26 * Math.sin((k * Math.PI) / 3)} A26,26 0 0 0 ${30 + 26 * Math.cos(((k + 1) * Math.PI) / 3)},${45 - 26 * Math.sin(((k + 1) * Math.PI) / 3)} Z`}
          fill={k % 2 ? B : A}
          stroke="var(--color-panel-2)"
        />
      ))}
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const up = k % 2 === 0
        const x = 66 + k * 9
        return <polygon key={k} points={up ? `${x + 9},32 ${x},58 ${x + 18},58` : `${x + 9},58 ${x},32 ${x + 18},32`} fill={up ? A : B} stroke="var(--color-panel-2)" />
      })}
    </svg>
  ),
  'area-volume': (
    <svg viewBox="0 0 120 90">
      <ellipse cx="40" cy="18" rx="22" ry="7" fill="none" stroke={A} strokeWidth="2.5" />
      <path d="M18,18 V70 A22,7 0 0 0 62,70 V18" fill="none" stroke={A} strokeWidth="2.5" />
      <ellipse cx="92" cy="18" rx="18" ry="6" fill="none" stroke={B} strokeWidth="2.5" />
      <path d="M74,18 L92,76 L110,18" fill="none" stroke={B} strokeWidth="2.5" />
    </svg>
  ),
  'permutations-combinations': (
    <svg viewBox="0 0 120 90">
      {[0, 1, 2].map((i) => (
        <rect key={i} x={14 + i * 32} y="22" width="26" height="30" rx="5" fill="none" stroke="var(--color-accent)" strokeWidth="2.5" strokeDasharray="5 3" />
      ))}
      {[5, 4, 3].map((v, i) => (
        <text key={i} x={27 + i * 32} y="43" textAnchor="middle" fontSize="15" fontWeight="700" fill={[A, B, C][i]}>{v}</text>
      ))}
      <text x="60" y="76" textAnchor="middle" fontSize="12" fill={INK}>5 × 4 × 3</text>
    </svg>
  ),
  probability: (
    <svg viewBox="0 0 120 90">
      <line x1="10" y1="45" x2="112" y2="45" stroke={C} strokeWidth="2" strokeDasharray="5 4" />
      <path d="M10,15 L18,70 L26,30 L34,58 L44,38 L56,52 L70,42 L86,47 L112,45" fill="none" stroke={B} strokeWidth="3" />
    </svg>
  ),
  'monty-hall': (
    <svg viewBox="0 0 120 90">
      {[0, 1, 2].map((i) => (
        <rect key={i} x={14 + i * 34} y="18" width="26" height="54" rx="4" fill={i === 1 ? 'var(--color-page)' : B} stroke="var(--color-line)" strokeWidth="2" />
      ))}
      <text x="61" y="52" textAnchor="middle" fontSize="18">🐐</text>
      <text x="27" y="86" textAnchor="middle" fontSize="10" fill={INK}>?</text>
      <text x="95" y="86" textAnchor="middle" fontSize="10" fill={C}>switch!</text>
    </svg>
  ),
  'static-electricity': (
    <svg viewBox="0 0 120 90">
      <ellipse cx="40" cy="38" rx="22" ry="27" fill={HI} opacity="0.85" />
      <path d="M40,65 L36,72 H44 Z" fill={HI} />
      {[[30, 28], [46, 24], [38, 44], [52, 40]].map(([x, y], i) => (
        <text key={i} x={x} y={y} textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--color-page)">−</text>
      ))}
      <rect x="78" y="10" width="30" height="72" rx="4" fill="none" stroke={INK} strokeWidth="2" />
      {[24, 44, 64].map((y) => (
        <text key={y} x="86" y={y} textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--color-bad)">+</text>
      ))}
    </svg>
  ),
  'ohms-law': (
    <svg viewBox="0 0 120 90">
      <line x1="16" y1="78" x2="112" y2="78" stroke="var(--color-muted)" />
      <line x1="16" y1="78" x2="16" y2="8" stroke="var(--color-muted)" />
      <line x1="16" y1="78" x2="104" y2="14" stroke={HI} strokeWidth="3" />
      {[0.25, 0.5, 0.75].map((t) => (
        <circle key={t} cx={16 + 88 * t} cy={78 - 64 * t} r="4" fill={B} />
      ))}
      <text x="70" y="70" fontSize="12" fontWeight="700" fill={INK}>V = IR</text>
    </svg>
  ),
  'series-parallel': (
    <svg viewBox="0 0 120 90">
      <rect x="14" y="14" width="92" height="62" rx="4" fill="none" stroke={INK} strokeWidth="2.5" />
      <path d="M60,14 V76" stroke={INK} strokeWidth="2.5" />
      <circle cx="60" cy="45" r="9" fill={B} stroke={INK} strokeWidth="2" />
      <circle cx="106" cy="45" r="9" fill={B} stroke={INK} strokeWidth="2" />
      <line x1="10" y1="40" x2="18" y2="40" stroke={INK} strokeWidth="3" />
      <line x1="8" y1="48" x2="20" y2="48" stroke={INK} strokeWidth="1.5" />
      {[[36, 14], [83, 14], [83, 76]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3.5" fill={A} />
      ))}
    </svg>
  ),
  'electrical-power': (
    <svg viewBox="0 0 120 90">
      <rect x="22" y="22" width="76" height="50" fill={C} opacity="0.35" stroke={C} strokeWidth="2" />
      <line x1="22" y1="80" x2="98" y2="80" stroke={A} strokeWidth="3" />
      <line x1="14" y1="22" x2="14" y2="72" stroke={B} strokeWidth="3" />
      <text x="60" y="52" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK}>P = VI</text>
    </svg>
  ),
}

export function Home() {
  return (
    <>
      <section className="py-10 text-center sm:py-14">
        <h1 className="mb-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
          See <em className="text-accent">why</em> it works.
        </h1>
        <p className="mx-auto max-w-xl text-lg text-muted">
          Math and physics you can touch. Drag, slide and play with every idea. Each formula appears from a picture you can touch, so you never have
          to memorize it blindly.
        </p>
        <div className="mt-6 flex justify-center gap-4 text-sm">
          <span className="text-side-a">● first quantity</span>
          <span className="text-side-b">● second quantity</span>
          <span className="text-side-c">● result</span>
        </div>
        <Link to="/practice" className="mt-7 inline-block rounded-full border border-accent/60 bg-accent/10 px-5 py-2 text-sm font-semibold text-accent no-underline hover:bg-accent/20">
          New: unlimited practice for trig and sequences →
        </Link>
      </section>

      {SUBJECTS.map((sub) => (
        <div key={sub.id} id={sub.id} className="mb-6">
          <h2 data-reveal className="mb-6 border-b border-line pb-2 text-3xl font-extrabold tracking-tight">{sub.label}</h2>
          {LEVELS.filter((l) => l.subject === sub.id).map((l) => (
            <section key={l.id} id={`level-${l.id}`} className="mb-12">
              <h3 data-reveal className="mb-1 text-xl font-semibold">{l.label}</h3>
              <p className="mb-4 text-sm text-muted">{l.course}</p>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
                {topicsAt(l.id).map((t, i) => (
                  <Link
                    key={t.slug}
                    to={`/${t.slug}`}
                    data-reveal
                    style={{ '--reveal-delay': `${(i % 4) * 0.07}s` } as CSSProperties}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-panel hover:border-accent hover:shadow-xl hover:shadow-black/40 [&.revealed]:hover:-translate-y-1.5"
                  >
                    <div className="grid h-32 place-items-center overflow-hidden bg-panel-2 [&>svg]:h-24 [&>svg]:w-auto [&>svg]:transition-transform [&>svg]:duration-300 group-hover:[&>svg]:scale-110">{THUMBS[t.slug]}</div>
                    <div className="p-4">
                      <span className="text-[0.7rem] font-bold tracking-wider text-accent uppercase">{t.tag}</span>
                      <h3 className="mt-0.5 mb-1 font-semibold">{t.title}</h3>
                      <p className="text-sm text-muted">{t.blurb}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      ))}

      <p className="text-center text-sm text-muted">More Grade 12 math and more physics are on the way.</p>
    </>
  )
}
