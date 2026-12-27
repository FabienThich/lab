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
      <line x1="26" y1="52" x2="116" y2="52" stroke={INK} strokeWidth="2" />
      {['1', '−2', '−5', '6'].map((t, i) => <text key={i} x={40 + i * 24} y="28" textAnchor="end" fontSize="12" fill={INK}>{t}</text>)}
      {['', '2', '0', '−10'].map((t, i) => <text key={i} x={40 + i * 24} y="46" textAnchor="end" fontSize="12" fill="var(--color-muted)">{t}</text>)}
      {['1', '0', '−5', '−4'].map((t, i) => <text key={i} x={40 + i * 24} y="70" textAnchor="end" fontSize="12" fontWeight="700" fill={i === 3 ? HI : A}>{t}</text>)}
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
  limits: (
    <svg viewBox="0 0 120 90">
      <line x1="10" y1="78" x2="110" y2="18" stroke={C} strokeWidth="3" /><circle cx="60" cy="48" r="6" fill="var(--color-page)" stroke={HI} strokeWidth="3" /><circle cx="38" cy="61" r="4" fill={A} /><circle cx="82" cy="35" r="4" fill={B} />
    </svg>
  ),
  'rational-functions': (
    <svg viewBox="0 0 120 90">
      <line x1="74" y1="6" x2="74" y2="84" stroke={HI} strokeWidth="2" strokeDasharray="5 4" /><line x1="6" y1="30" x2="114" y2="30" stroke={A} strokeWidth="2" strokeDasharray="5 4" /><path d="M8,40 Q50,44 68,84" fill="none" stroke={C} strokeWidth="3" /><path d="M80,6 Q86,26 112,28" fill="none" stroke={C} strokeWidth="3" />
    </svg>
  ),
  radians: (
    <svg viewBox="0 0 120 90">
      <circle cx="60" cy="48" r="34" fill="none" stroke="var(--color-line)" strokeWidth="2" /><path d="M94,48 A34,34 0 0 0 78,19" fill="none" stroke={B} strokeWidth="5" /><line x1="60" y1="48" x2="94" y2="48" stroke={A} strokeWidth="3" /><line x1="60" y1="48" x2="78" y2="19" stroke={A} strokeWidth="3" />
    </svg>
  ),
  'compound-angles': (
    <svg viewBox="0 0 120 90">
      <circle cx="60" cy="46" r="36" fill="none" stroke="var(--color-line)" strokeWidth="2" />
      <path d="M93.8,33.7 A36,36 0 0 0 47.7,12.2" fill="none" stroke={C} strokeWidth="4" strokeLinecap="round" />
      <line x1="60" y1="46" x2="47.7" y2="12.2" stroke={A} strokeWidth="2.5" />
      <line x1="60" y1="46" x2="93.8" y2="33.7" stroke={B} strokeWidth="2.5" />
      <path d="M72.2,41.6 A13,13 0 0 0 55.6,33.8" fill="none" stroke={C} strokeWidth="2" />
      <line x1="47.7" y1="12.2" x2="93.8" y2="33.7" stroke={HI} strokeWidth="2.5" />
      <circle cx="47.7" cy="12.2" r="3.5" fill={A} />
      <circle cx="93.8" cy="33.7" r="3.5" fill={B} />
    </svg>
  ),
  logarithms: (
    <svg viewBox="0 0 120 90">
      <line x1="8" y1="70" x2="112" y2="70" stroke="var(--color-muted)" strokeWidth="1.2" />
      <line x1="34" y1="4" x2="34" y2="88" stroke="var(--color-muted)" strokeWidth="1.2" />
      <line x1="5.2" y1="98.8" x2="97.6" y2="6.4" stroke={HI} strokeWidth="2" strokeDasharray="5 4" />
      <polyline points="5.2,67.7 5.8,67.6 6.4,67.6 7.0,67.5 7.6,67.4 8.2,67.3 8.8,67.2 9.4,67.1 10.0,67.0 10.6,66.9 11.2,66.8 11.8,66.7 12.4,66.6 13.0,66.4 13.6,66.3 14.2,66.2 14.8,66.0 15.4,65.9 16.0,65.8 16.6,65.6 17.2,65.5 17.8,65.3 18.4,65.1 19.0,65.0 19.6,64.8 20.2,64.6 20.8,64.4 21.4,64.2 22.0,64.0 22.6,63.8 23.2,63.6 23.8,63.3 24.4,63.1 25.0,62.9 25.6,62.6 26.2,62.4 26.8,62.1 27.4,61.8 28.0,61.5 28.6,61.2 29.2,60.9 29.8,60.6 30.4,60.3 31.0,59.9 31.6,59.6 32.2,59.2 32.8,58.8 33.4,58.4 34.0,58.0 34.6,57.6 35.2,57.1 35.8,56.7 36.4,56.2 37.0,55.7 37.6,55.2 38.2,54.7 38.8,54.2 39.4,53.6 40.0,53.0 40.6,52.4 41.2,51.8 41.8,51.2 42.4,50.5 43.0,49.8 43.6,49.1 44.2,48.4 44.8,47.6 45.4,46.8 46.0,46.0 46.6,45.2 47.2,44.3 47.8,43.4 48.4,42.4 49.0,41.5 49.6,40.5 50.2,39.4 50.8,38.3 51.4,37.2 52.0,36.1 52.6,34.9 53.2,33.6 53.8,32.3 54.4,31.0 55.0,29.6 55.6,28.2 56.2,26.7 56.8,25.2 57.4,23.6 58.0,22.0 58.6,20.3 59.2,18.6 59.8,16.7 60.4,14.9 61.0,12.9 61.6,10.9 62.2,8.8 62.8,6.7" fill="none" stroke={A} strokeWidth="3" />
      <polyline points="36.3,98.8 36.4,98.2 36.4,97.6 36.5,97.0 36.6,96.4 36.7,95.8 36.8,95.2 36.9,94.6 37.0,94.0 37.1,93.4 37.2,92.8 37.3,92.2 37.4,91.6 37.6,91.0 37.7,90.4 37.8,89.8 38.0,89.2 38.1,88.6 38.2,88.0 38.4,87.4 38.5,86.8 38.7,86.2 38.9,85.6 39.0,85.0 39.2,84.4 39.4,83.8 39.6,83.2 39.8,82.6 40.0,82.0 40.2,81.4 40.4,80.8 40.7,80.2 40.9,79.6 41.1,79.0 41.4,78.4 41.6,77.8 41.9,77.2 42.2,76.6 42.5,76.0 42.8,75.4 43.1,74.8 43.4,74.2 43.7,73.6 44.1,73.0 44.4,72.4 44.8,71.8 45.2,71.2 45.6,70.6 46.0,70.0 46.4,69.4 46.9,68.8 47.3,68.2 47.8,67.6 48.3,67.0 48.8,66.4 49.3,65.8 49.8,65.2 50.4,64.6 51.0,64.0 51.6,63.4 52.2,62.8 52.8,62.2 53.5,61.6 54.2,61.0 54.9,60.4 55.6,59.8 56.4,59.2 57.2,58.6 58.0,58.0 58.8,57.4 59.7,56.8 60.6,56.2 61.6,55.6 62.5,55.0 63.5,54.4 64.6,53.8 65.7,53.2 66.8,52.6 67.9,52.0 69.1,51.4 70.4,50.8 71.7,50.2 73.0,49.6 74.4,49.0 75.8,48.4 77.3,47.8 78.8,47.2 80.4,46.6 82.0,46.0 83.7,45.4 85.4,44.8 87.3,44.2 89.1,43.6 91.1,43.0 93.1,42.4 95.2,41.8 97.3,41.2" fill="none" stroke={C} strokeWidth="3" />
    </svg>
  ),
  'rates-of-change': (
    <svg viewBox="0 0 120 90">
      <polyline points="12.0,84.0 12.9,84.0 13.8,84.0 14.7,83.9 15.6,83.9 16.5,83.8 17.4,83.8 18.3,83.7 19.2,83.6 20.1,83.5 21.0,83.4 21.9,83.2 22.8,83.1 23.7,82.9 24.6,82.8 25.5,82.6 26.4,82.4 27.3,82.2 28.2,82.0 29.1,81.7 30.0,81.5 30.9,81.2 31.8,81.0 32.7,80.7 33.6,80.4 34.5,80.1 35.4,79.8 36.3,79.4 37.2,79.1 38.1,78.7 39.0,78.4 39.9,78.0 40.8,77.6 41.7,77.2 42.6,76.8 43.5,76.3 44.4,75.9 45.3,75.4 46.2,75.0 47.1,74.5 48.0,74.0 48.9,73.5 49.8,73.0 50.7,72.4 51.6,71.9 52.5,71.3 53.4,70.8 54.3,70.2 55.2,69.6 56.1,69.0 57.0,68.4 57.9,67.7 58.8,67.1 59.7,66.4 60.6,65.8 61.5,65.1 62.4,64.4 63.3,63.7 64.2,63.0 65.1,62.2 66.0,61.5 66.9,60.7 67.8,60.0 68.7,59.2 69.6,58.4 70.5,57.6 71.4,56.8 72.3,55.9 73.2,55.1 74.1,54.2 75.0,53.4 75.9,52.5 76.8,51.6 77.7,50.7 78.6,49.8 79.5,48.8 80.4,47.9 81.3,46.9 82.2,46.0 83.1,45.0 84.0,44.0 84.9,43.0 85.8,42.0 86.7,40.9 87.6,39.9 88.5,38.8 89.4,37.8 90.3,36.7 91.2,35.6 92.1,34.5 93.0,33.4 93.9,32.2 94.8,31.1 95.7,29.9 96.6,28.8 97.5,27.6 98.4,26.4 99.3,25.2 100.2,24.0 101.1,22.7 102.0,21.5 102.9,20.2 103.8,19.0 104.7,17.7 105.6,16.4 106.5,15.1 107.4,13.8 108.3,12.4 109.2,11.1 110.1,9.7 111.0,8.4" fill="none" stroke={INK} strokeWidth="2.5" />
      <line x1="22.8" y1="88.0" x2="105.6" y2="42.0" stroke={C} strokeWidth="2" strokeDasharray="5 4" />
      <line x1="30.0" y1="90.2" x2="105.6" y2="22.0" stroke={HI} strokeWidth="2.5" />
      <circle cx="48.0" cy="74.0" r="4" fill={INK} />
      <circle cx="93.0" cy="33.4" r="4" fill={HI} />
    </svg>
  ),
  'combining-functions': (
    <svg viewBox="0 0 120 90">
      <rect x="8" y="30" width="34" height="30" rx="5" fill="none" stroke={B} strokeWidth="3" /><text x="25" y="51" textAnchor="middle" fontSize="16" fontWeight="700" fill={B}>g</text><rect x="64" y="30" width="34" height="30" rx="5" fill="none" stroke={A} strokeWidth="3" /><text x="81" y="51" textAnchor="middle" fontSize="16" fontWeight="700" fill={A}>f</text><path d="M42,45 H60 M55,40 L61,45 L55,50" fill="none" stroke={INK} strokeWidth="2.5" /><path d="M98,45 H114 M109,40 L115,45 L109,50" fill="none" stroke={C} strokeWidth="2.5" />
    </svg>
  ),
  'log-scales': (
    <svg viewBox="0 0 120 90">
      <path d="M6,34 H22 L27,24 L33,46 L40,8 L48,60 L55,22 L61,42 L66,34 H114" fill="none" stroke={HI} strokeWidth="2.5" strokeLinejoin="round" />
      <line x1="10" y1="74" x2="110" y2="74" stroke={INK} strokeWidth="2" />
      {[10, 30, 50, 70, 90, 110].map((x) => <line key={x} x1={x} x2={x} y1="69" y2="79" stroke={INK} strokeWidth="2" />)}
      <circle cx="30" cy="74" r="5" fill={A} /><circle cx="90" cy="74" r="5" fill={B} />
    </svg>
  ),
  'composite-functions': (
    <svg viewBox="0 0 120 90">
      <rect x="18" y="12" width="32" height="30" rx="5" fill={B} fillOpacity=".15" stroke={B} strokeWidth="2.5" /><text x="34" y="32" textAnchor="middle" fontSize="15" fontWeight="700" fill={B}>g</text>
      <rect x="70" y="12" width="32" height="30" rx="5" fill={A} fillOpacity=".15" stroke={A} strokeWidth="2.5" /><text x="86" y="32" textAnchor="middle" fontSize="15" fontWeight="700" fill={A}>f</text>
      <path d="M4,27 H14 M54,27 H66 M106,27 H116" stroke={INK} strokeWidth="2.5" />
      <line x1="8" y1="68" x2="112" y2="68" stroke={INK} strokeOpacity=".35" strokeWidth="2.5" /><line x1="58" y1="68" x2="112" y2="68" stroke={C} strokeWidth="5" /><circle cx="58" cy="68" r="5" fill={C} /><circle cx="30" cy="68" r="5" fill={HI} />
    </svg>
  ),
  'first-principles': (
    <svg viewBox="0 0 120 90">
      <path d="M8,80 Q62,78 104,6" fill="none" stroke={INK} strokeWidth="2.5" />
      <line x1="22" y1="86" x2="108" y2="20" stroke={HI} strokeWidth="2.5" />
      <line x1="42" y1="71" x2="90" y2="71" stroke={A} strokeWidth="3" /><line x1="90" y1="71" x2="90" y2="33" stroke={B} strokeWidth="3" />
      <circle cx="42" cy="71" r="4" fill={HI} /><circle cx="90" cy="33" r="4" fill={HI} /><text x="66" y="86" textAnchor="middle" fontSize="14" fontWeight="700" fill={A}>h</text>
    </svg>
  ),
  'power-rule': (
    <svg viewBox="0 0 120 90">
      <rect x="22" y="30" width="48" height="48" fill={A} fillOpacity=".3" stroke={A} strokeWidth="2.5" /><rect x="70" y="30" width="14" height="48" fill={B} fillOpacity=".4" stroke={B} strokeWidth="2.5" /><rect x="22" y="16" width="48" height="14" fill={B} fillOpacity=".4" stroke={B} strokeWidth="2.5" /><rect x="70" y="16" width="14" height="14" fill={HI} fillOpacity=".4" stroke={HI} strokeWidth="2.5" /><text x="46" y="59" textAnchor="middle" fontSize="15" fontWeight="700" fill={A}>x²</text>
    </svg>
  ),
  'curve-sketching': (
    <svg viewBox="0 0 120 90">
      <line x1="6" y1="78" x2="114" y2="78" stroke={INK} strokeOpacity="0.4" />
      <rect x="6" y="74" width="34" height="8" fill={A} fillOpacity="0.5" /><rect x="40" y="74" width="40" height="8" fill={B} fillOpacity="0.5" /><rect x="80" y="74" width="34" height="8" fill={A} fillOpacity="0.5" />
      <path d="M8,70 C24,10 34,14 40,24 C50,42 62,64 80,62 C92,60 102,34 112,8" fill="none" stroke={INK} strokeWidth="2.5" />
      <circle cx="40" cy="22" r="4" fill={C} /><circle cx="80" cy="62" r="4" fill={C} /><rect x="56" y="40" width="7" height="7" fill={HI} transform="rotate(45 59.5 43.5)" />
    </svg>
  ),
  'number-e': (
    <svg viewBox="0 0 120 90">
      <line x1="8" y1="80" x2="114" y2="80" stroke={INK} strokeOpacity="0.4" />
      <path d="M8,76 C50,74 80,60 110,8" fill="none" stroke={C} strokeWidth="3" />
      <line x1="20" y1="80" x2="80" y2="44" stroke={HI} strokeWidth="2" />
      <text x="62" y="78" fontSize="22" fontWeight="700" fill={C} fontStyle="italic">e</text>
    </svg>
  ),
  'lines-planes': (
    <svg viewBox="0 0 120 90">
      <polygon points="14,58 70,40 106,58 50,78" fill={B} fillOpacity="0.18" stroke={B} />
      <line x1="30" y1="10" x2="76" y2="82" stroke={INK} strokeWidth="2" strokeDasharray="4 3" />
      <line x1="44" y1="32" x2="58" y2="54" stroke={C} strokeWidth="3" />
      <circle cx="44" cy="32" r="4" fill={A} />
      <line x1="80" y1="56" x2="80" y2="24" stroke={B} strokeWidth="2.5" /><path d="M80,20 L76,28 L84,28 Z" fill={B} />
      <circle cx="62" cy="59" r="4.5" fill={HI} />
    </svg>
  ),
  vectors: (
    <svg viewBox="0 0 120 90">
      <polygon points="20,76 76,64 96,22 40,34" fill={C} fillOpacity="0.2" stroke={C} />
      <line x1="20" y1="76" x2="74" y2="64.5" stroke={A} strokeWidth="3" /><path d="M78,64 L68,60 L70,68 Z" fill={A} />
      <line x1="20" y1="76" x2="38" y2="37" stroke={B} strokeWidth="3" /><path d="M40,33 L33,40 L41,42 Z" fill={B} />
      <line x1="20" y1="76" x2="93" y2="26" stroke={C} strokeWidth="2.5" />
    </svg>
  ),
  'related-rates': (
    <svg viewBox="0 0 120 90">
      <line x1="14" y1="8" x2="14" y2="82" stroke={INK} strokeWidth="3" /><line x1="14" y1="82" x2="112" y2="82" stroke={INK} strokeWidth="3" /><line x1="78" y1="82" x2="14" y2="30" stroke={C} strokeWidth="5" strokeLinecap="round" /><line x1="14" y1="88" x2="78" y2="88" stroke={A} strokeWidth="2.5" /><line x1="8" y1="82" x2="8" y2="30" stroke={B} strokeWidth="2.5" /><path d="M84,72 H104 M99,67 L105,72 L99,77" fill="none" stroke={HI} strokeWidth="2.5" />
    </svg>
  ),
  'birthday-paradox': (
    <svg viewBox="0 0 120 90">
      <g>{Array.from({ length: 30 }, (_, i) => <rect key={i} x={14 + (i % 10) * 9.5} y={14 + Math.floor(i / 10) * 9.5} width="7.5" height="7.5" rx="1.5" fill={i === 7 ? HI : [2, 5, 11, 14, 18, 26, 29].includes(i) ? A : INK} fillOpacity={i === 7 || [2, 5, 11, 14, 18, 26, 29].includes(i) ? 1 : 0.15} />)}</g><path d="M14,82 C40,80 50,50 64,46 S90,40 108,40" fill="none" stroke={C} strokeWidth="2.5" />
    </svg>
  ),
  'expected-value': (
    <svg viewBox="0 0 120 90">
      <rect x="10" y="20" width="36" height="36" rx="7" fill="none" stroke={INK} strokeWidth="2.5" />{[[19, 29], [37, 29], [19, 38], [37, 38], [19, 47], [37, 47]].map(([x, y]) => <circle key={x + "," + y} cx={x} cy={y} r="2.8" fill={INK} />)}<line x1="56" y1="52" x2="114" y2="52" stroke={C} strokeWidth="2.5" strokeDasharray="5 4" /><path d="M56,20 L62,74 L68,34 L74,62 L80,44 L86,57 L92,49 L98,54 L104,51 L114,52" fill="none" stroke={HI} strokeWidth="2" />
    </svg>
  ),
  'binomial-distribution': (
    <svg viewBox="0 0 120 90">
      <line x1="8" y1="80" x2="112" y2="80" stroke={INK} strokeWidth="2" />{[4, 15, 31, 31, 15, 4].map((h, i) => <rect key={i} x={16 + i * 16} y={80 - h * 2} width="11" height={h * 2} rx="1.5" fill={i === 2 ? HI : C} fillOpacity={i === 2 ? 1 : 0.6} />)}
    </svg>
  ),
  'normal-curve': (
    // a Galton board: a ball zig-zags down through the pegs and lands in the bins, which pile up into the bell curve
    <svg viewBox="0 0 120 90">
      <path d="M46,2 L56,10 M74,2 L64,10" stroke={INK} strokeOpacity=".5" strokeWidth="1.5" fill="none" />
      {[0, 1, 2, 3, 4].map((r) => [...Array(r + 1)].map((_, i) => <circle key={r + '-' + i} cx={60 + (i - r / 2) * 10} cy={16 + r * 7} r="1.6" fill={INK} fillOpacity=".7" />))}
      <path d="M60,10 L60,13 L65,20 L60,27 L65,34 L70,41 L66,46" fill="none" stroke={B} strokeWidth="1.5" strokeDasharray="2 2" />
      <circle cx="60" cy="9" r="2.6" fill={B} />
      {[-3, -2, -1, 0, 1, 2, 3].map((j) => (
        <rect key={j} x={56 + j * 10} y={86 - [3, 11, 22, 30, 22, 11, 3][j + 3]} width="8" height={[3, 11, 22, 30, 22, 11, 3][j + 3]} rx="1" fill={A} fillOpacity=".55" />
      ))}
      {[-3, -2, -1, 0, 1, 2, 3, 4].map((j) => <line key={j} x1={55 + j * 10} y1="52" x2={55 + j * 10} y2="86" stroke={INK} strokeOpacity=".2" />)}
      <path d="M10,86 C34,86 42,54 60,54 S86,86 110,86" fill="none" stroke={C} strokeWidth="2.5" />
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
  sequences: (
    <svg viewBox="0 0 120 90" fontSize="15" fontWeight="700">
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <text x="14" y={20 + i * 20} fill={A}>4</text>
          {Array.from({ length: i }, (_, j) => (
            <text key={j} x={28 + j * 28} y={20 + i * 20} fill={B}>+ 3</text>
          ))}
        </g>
      ))}
    </svg>
  ),
  'arithmetic-series': (
    <svg viewBox="0 0 120 90">
      <text x="60" y="17" textAnchor="middle" fontSize="12" fontWeight="700" fill={A}>1 + 2 + 3 + 4 + 5</text>
      <circle cx="28" cy="30" r="5.2" fill={A} />
      <circle cx="41" cy="30" r="5.2" fill={B} />
      <circle cx="54" cy="30" r="5.2" fill={B} />
      <circle cx="67" cy="30" r="5.2" fill={B} />
      <circle cx="80" cy="30" r="5.2" fill={B} />
      <circle cx="93" cy="30" r="5.2" fill={B} />
      <circle cx="28" cy="43" r="5.2" fill={A} />
      <circle cx="41" cy="43" r="5.2" fill={A} />
      <circle cx="54" cy="43" r="5.2" fill={B} />
      <circle cx="67" cy="43" r="5.2" fill={B} />
      <circle cx="80" cy="43" r="5.2" fill={B} />
      <circle cx="93" cy="43" r="5.2" fill={B} />
      <circle cx="28" cy="56" r="5.2" fill={A} />
      <circle cx="41" cy="56" r="5.2" fill={A} />
      <circle cx="54" cy="56" r="5.2" fill={A} />
      <circle cx="67" cy="56" r="5.2" fill={B} />
      <circle cx="80" cy="56" r="5.2" fill={B} />
      <circle cx="93" cy="56" r="5.2" fill={B} />
      <circle cx="28" cy="69" r="5.2" fill={A} />
      <circle cx="41" cy="69" r="5.2" fill={A} />
      <circle cx="54" cy="69" r="5.2" fill={A} />
      <circle cx="67" cy="69" r="5.2" fill={A} />
      <circle cx="80" cy="69" r="5.2" fill={B} />
      <circle cx="93" cy="69" r="5.2" fill={B} />
      <circle cx="28" cy="82" r="5.2" fill={A} />
      <circle cx="41" cy="82" r="5.2" fill={A} />
      <circle cx="54" cy="82" r="5.2" fill={A} />
      <circle cx="67" cy="82" r="5.2" fill={A} />
      <circle cx="80" cy="82" r="5.2" fill={A} />
      <circle cx="93" cy="82" r="5.2" fill={B} />
    </svg>
  ),
  'geometric-series': (
    <svg viewBox="0 0 120 90">
      <line x1="8" y1="68" x2="112" y2="68" stroke={INK} strokeWidth="2.5" />
      <line x1="8" y1="62" x2="8" y2="74" stroke={INK} strokeWidth="2.5" />
      <line x1="112" y1="62" x2="112" y2="74" stroke={INK} strokeWidth="2.5" />
      <path d="M8.0,68 Q34.0,13.0 60.0,68" fill="none" stroke={A} strokeWidth="4" strokeLinecap="round" />
      <path d="M60.0,68 Q73.0,40.5 86.0,68" fill="none" stroke={B} strokeWidth="4" strokeLinecap="round" />
      <path d="M86.0,68 Q92.5,54.2 99.0,68" fill="none" stroke={C} strokeWidth="4" strokeLinecap="round" />
      <path d="M99.0,68 Q102.2,61.1 105.5,68" fill="none" stroke={HI} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M105.5,68 Q107.1,64.0 108.8,68" fill="none" stroke={A} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M108.8,68 Q109.6,64.0 110.4,68" fill="none" stroke={B} strokeWidth="2.5" strokeLinecap="round" />
      <text x="8" y="86" textAnchor="middle" fontSize="12" fontWeight="700" fill={INK}>0</text>
      <text x="112" y="86" textAnchor="middle" fontSize="12" fontWeight="700" fill={INK}>1</text>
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
      <line x1="6" y1="78" x2="114" y2="78" stroke={INK} strokeWidth="2" />
      <rect x="7" y="67" width="10" height="11" rx="1.5" fill={B} />
      <path d="M12,65 Q56,43 96,68.0" fill="none" stroke={C} strokeWidth="1.3" strokeDasharray="3 2.5" />
      <rect x="27" y="67" width="10" height="11" rx="1.5" fill={B} />
      <path d="M32,65 Q66,41 96,49.8" fill="none" stroke={C} strokeWidth="1.3" strokeDasharray="3 2.5" />
      <rect x="47" y="67" width="10" height="11" rx="1.5" fill={B} />
      <path d="M52,65 Q76,39 96,34.9" fill="none" stroke={C} strokeWidth="1.3" strokeDasharray="3 2.5" />
      <rect x="67" y="67" width="10" height="11" rx="1.5" fill={B} />
      <path d="M72,65 Q86,37 96,22.7" fill="none" stroke={C} strokeWidth="1.3" strokeDasharray="3 2.5" />
      <rect x="96" y="58.0" width="16" height="20.0" fill={C} fillOpacity="0.55" stroke="var(--color-panel)" strokeWidth="1" />
      <rect x="96" y="41.7" width="16" height="16.4" fill={C} fillOpacity="0.85" stroke="var(--color-panel)" strokeWidth="1" />
      <rect x="96" y="28.2" width="16" height="13.4" fill={C} fillOpacity="0.55" stroke="var(--color-panel)" strokeWidth="1" />
      <rect x="96" y="17.2" width="16" height="11.0" fill={C} fillOpacity="0.85" stroke="var(--color-panel)" strokeWidth="1" />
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
      <line x1="2" y1="45" x2="128" y2="45" stroke="var(--color-muted)" strokeWidth="1.2" />
      <line x1="32" y1="11" x2="32" y2="79" stroke="var(--color-muted)" strokeWidth="1.2" />
      <line x1="68" y1="11" x2="68" y2="79" stroke="var(--color-muted)" strokeWidth="1.2" />
      <line x1="65" y1="19" x2="71" y2="19" stroke="var(--color-muted)" strokeWidth="1.2" />
      <line x1="65" y1="71" x2="71" y2="71" stroke="var(--color-muted)" strokeWidth="1.2" />
      <line x1="82.5" y1="42" x2="82.5" y2="48" stroke="var(--color-muted)" strokeWidth="1.2" />
      <line x1="97.0" y1="42" x2="97.0" y2="48" stroke="var(--color-muted)" strokeWidth="1.2" />
      <line x1="111.5" y1="42" x2="111.5" y2="48" stroke="var(--color-muted)" strokeWidth="1.2" />
      <circle cx="32" cy="45" r="26" fill="none" stroke={INK} strokeWidth="2" />
      <polyline points="68.0,45.0 68.5,43.6 69.0,42.2 69.5,40.8 70.0,39.4 70.5,38.0 71.0,36.7 71.5,35.4 72.0,34.1 72.5,32.8 73.0,31.6 73.5,30.4 74.0,29.3 74.5,28.2 75.0,27.1 75.5,26.1 76.0,25.2 76.5,24.3 77.0,23.5 77.5,22.7 78.0,22.0 78.5,21.4 79.0,20.8 79.5,20.4 80.0,19.9 80.5,19.6 81.0,19.3 81.5,19.2 82.0,19.0 82.5,19.0 83.0,19.0 83.5,19.2 84.0,19.3 84.5,19.6 85.0,19.9 85.5,20.4 86.0,20.8 86.5,21.4 87.0,22.0 87.5,22.7 88.0,23.5 88.5,24.3 89.0,25.2 89.5,26.1 90.0,27.1 90.5,28.2 91.0,29.3 91.5,30.4 92.0,31.6 92.5,32.8 93.0,34.1 93.5,35.4 94.0,36.7 94.5,38.0 95.0,39.4 95.5,40.8 96.0,42.2 96.5,43.6 97.0,45.0 97.5,46.4 98.0,47.8 98.5,49.2 99.0,50.6 99.5,52.0 100.0,53.3 100.5,54.6 101.0,55.9 101.5,57.2 102.0,58.4 102.5,59.6 103.0,60.7 103.5,61.8 104.0,62.9 104.5,63.9 105.0,64.8 105.5,65.7 106.0,66.5 106.5,67.3 107.0,68.0 107.5,68.6 108.0,69.2 108.5,69.6 109.0,70.1 109.5,70.4 110.0,70.7 110.5,70.8 111.0,71.0 111.5,71.0 112.0,71.0 112.5,70.8 113.0,70.7 113.5,70.4 114.0,70.1 114.5,69.6 115.0,69.2 115.5,68.6 116.0,68.0 116.5,67.3 117.0,66.5 117.5,65.7 118.0,64.8 118.5,63.9 119.0,62.9 119.5,61.8 120.0,60.7 120.5,59.6 121.0,58.4 121.5,57.2 122.0,55.9 122.5,54.6 123.0,53.3 123.5,52.0 124.0,50.6 124.5,49.2 125.0,47.8 125.5,46.4 126.0,45.0" fill="none" stroke={B} strokeWidth="2.5" />
      <line x1="48.7" y1="25.1" x2="76.1" y2="25.1" stroke={HI} strokeWidth="1.3" strokeDasharray="3 2.5" />
      <line x1="32" y1="45" x2="48.7" y2="25.1" stroke={C} strokeWidth="2.5" />
      <line x1="48.7" y1="25.1" x2="48.7" y2="45" stroke={B} strokeWidth="2.5" />
      <line x1="76.1" y1="25.1" x2="76.1" y2="45" stroke={B} strokeWidth="2.5" />
      <circle cx="48.7" cy="25.1" r="3.5" fill={HI} />
      <circle cx="76.1" cy="25.1" r="3.5" fill={HI} />
    </svg>
  ),
  'sine-cosine-law': (
    <svg viewBox="0 0 120 90">
      <polygon points="10,80 110,80 75,15" fill="none" stroke={INK} strokeWidth="2.5" />
      <line x1="75" y1="15" x2="75" y2="80" stroke={HI} strokeWidth="2" strokeDasharray="4 3" />
      <text x="33" y="41" textAnchor="end" fontSize="13" fontWeight="700" fill={A}>b</text>
      <text x="97" y="45" fontSize="13" fontWeight="700" fill={B}>a</text>
    </svg>
  ),
  sinusoidal: (
    <svg viewBox="0 0 130 90">
      <line x1="2" y1="82" x2="128" y2="82" stroke={INK} strokeWidth="2" />
      <line x1="68" y1="82" x2="68" y2="8" stroke="var(--color-muted)" strokeWidth="1.2" />
      <line x1="68" y1="40" x2="126" y2="40" stroke="var(--color-muted)" strokeWidth="1.2" strokeDasharray="3 3" />
      <line x1="65" y1="15" x2="71" y2="15" stroke="var(--color-muted)" strokeWidth="1.2" />
      <line x1="65" y1="40" x2="71" y2="40" stroke="var(--color-muted)" strokeWidth="1.2" />
      <line x1="65" y1="65" x2="71" y2="65" stroke="var(--color-muted)" strokeWidth="1.2" />
      <line x1="30" y1="40" x2="18" y2="82" stroke={INK} strokeWidth="2" />
      <line x1="30" y1="40" x2="42" y2="82" stroke={INK} strokeWidth="2" />
      <line x1="30" y1="40" x2="55.0" y2="40.0" stroke="var(--color-muted)" strokeWidth="1" />
      <line x1="30" y1="40" x2="47.7" y2="57.7" stroke="var(--color-muted)" strokeWidth="1" />
      <line x1="30" y1="40" x2="30.0" y2="65.0" stroke="var(--color-muted)" strokeWidth="1" />
      <line x1="30" y1="40" x2="12.3" y2="57.7" stroke="var(--color-muted)" strokeWidth="1" />
      <line x1="30" y1="40" x2="5.0" y2="40.0" stroke="var(--color-muted)" strokeWidth="1" />
      <line x1="30" y1="40" x2="12.3" y2="22.3" stroke="var(--color-muted)" strokeWidth="1" />
      <line x1="30" y1="40" x2="30.0" y2="15.0" stroke="var(--color-muted)" strokeWidth="1" />
      <line x1="30" y1="40" x2="47.7" y2="22.3" stroke="var(--color-muted)" strokeWidth="1" />
      <circle cx="30" cy="40" r="25" fill="none" stroke={INK} strokeWidth="2" />
      <polyline points="68.0,65.0 68.5,65.0 69.0,64.8 69.5,64.6 70.0,64.4 70.5,64.0 71.0,63.6 71.5,63.1 72.0,62.5 72.5,61.9 73.0,61.2 73.5,60.4 74.0,59.5 74.5,58.6 75.0,57.7 75.5,56.7 76.0,55.6 76.5,54.5 77.0,53.3 77.5,52.1 78.0,50.8 78.5,49.6 79.0,48.3 79.5,46.9 80.0,45.6 80.5,44.2 81.0,42.8 81.5,41.4 82.0,40.0 82.5,38.6 83.0,37.2 83.5,35.8 84.0,34.4 84.5,33.1 85.0,31.7 85.5,30.4 86.0,29.2 86.5,27.9 87.0,26.7 87.5,25.5 88.0,24.4 88.5,23.3 89.0,22.3 89.5,21.4 90.0,20.5 90.5,19.6 91.0,18.8 91.5,18.1 92.0,17.5 92.5,16.9 93.0,16.4 93.5,16.0 94.0,15.6 94.5,15.4 95.0,15.2 95.5,15.0 96.0,15.0 96.5,15.0 97.0,15.2 97.5,15.4 98.0,15.6 98.5,16.0 99.0,16.4 99.5,16.9 100.0,17.5 100.5,18.1 101.0,18.8 101.5,19.6 102.0,20.5 102.5,21.4 103.0,22.3 103.5,23.3 104.0,24.4 104.5,25.5 105.0,26.7 105.5,27.9 106.0,29.2 106.5,30.4 107.0,31.7 107.5,33.1 108.0,34.4 108.5,35.8 109.0,37.2 109.5,38.6 110.0,40.0 110.5,41.4 111.0,42.8 111.5,44.2 112.0,45.6 112.5,46.9 113.0,48.3 113.5,49.6 114.0,50.8 114.5,52.1 115.0,53.3 115.5,54.5 116.0,55.6 116.5,56.7 117.0,57.7 117.5,58.6 118.0,59.5 118.5,60.4 119.0,61.2 119.5,61.9 120.0,62.5 120.5,63.1 121.0,63.6 121.5,64.0 122.0,64.4 122.5,64.6 123.0,64.8 123.5,65.0 124.0,65.0 124.5,65.0 125.0,64.8 125.5,64.6 126.0,64.4" fill="none" stroke={A} strokeWidth="2.5" />
      <line x1="51.7" y1="27.5" x2="86.7" y2="27.5" stroke={HI} strokeWidth="1.3" strokeDasharray="3 2.5" />
      <line x1="86.7" y1="27.5" x2="86.7" y2="82" stroke={B} strokeWidth="2.5" />
      <circle cx="51.7" cy="27.5" r="4" fill={HI} />
      <circle cx="86.7" cy="27.5" r="3.5" fill={HI} />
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
      <path d="M10,80 L28.0,80.0 A18,18 0 0 0 18.2,64.0 Z" fill={A} />
      <path d="M110,80 L97.6,67.0 A18,18 0 0 0 92.0,80.0 Z" fill={B} />
      <path d="M45,12 L37.7,26.2 A16,16 0 0 0 56.1,23.6 Z" fill={C} />
      <polygon points="10,80 110,80 45,12" fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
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
  'motion-graphs': (
    <svg viewBox="0 0 120 90">
      <line x1="14" y1="78" x2="112" y2="78" stroke="var(--color-muted)" />
      <line x1="14" y1="78" x2="14" y2="8" stroke="var(--color-muted)" />
      <path d="M14,70 L54,30 L104,46 L104,78 L14,78 Z" fill={C} fillOpacity="0.3" />
      <path d="M14,70 L54,30 L104,46" fill="none" stroke={A} strokeWidth="3" />
      <line x1="34" y1="62" x2="74" y2="22" stroke={HI} strokeWidth="2" strokeDasharray="4 3" />
      <text x="60" y="68" fontSize="11" fontWeight="700" fill={INK}>area = Δd</text>
    </svg>
  ),
  'kinematic-equations': (
    <svg viewBox="0 0 120 90">
      <line x1="14" y1="78" x2="112" y2="78" stroke="var(--color-muted)" />
      <line x1="14" y1="78" x2="14" y2="8" stroke="var(--color-muted)" />
      <rect x="14" y="52" width="86" height="26" fill={A} fillOpacity="0.45" />
      <path d="M14,52 L100,16 L100,52 Z" fill={B} fillOpacity="0.55" />
      <line x1="14" y1="52" x2="100" y2="16" stroke={INK} strokeWidth="2.5" />
      <text x="20" y="70" fontSize="10" fontWeight="700" fill={INK}>v₁Δt</text>
      <text x="58" y="46" fontSize="10" fontWeight="700" fill={INK}>+ triangle</text>
    </svg>
  ),
  'newtons-second-law': (
    <svg viewBox="0 0 120 90">
      <line x1="8" y1="70" x2="112" y2="70" stroke="var(--color-muted)" strokeWidth="2" />
      <rect x="38" y="44" width="34" height="26" rx="3" fill="none" stroke={INK} strokeWidth="2.5" />
      <line x1="72" y1="57" x2="104" y2="57" stroke={A} strokeWidth="3" />
      <path d="M110,57 l-9,-5 v10 z" fill={A} />
      <line x1="38" y1="64" x2="18" y2="64" stroke={HI} strokeWidth="3" />
      <path d="M12,64 l9,-5 v10 z" fill={HI} />
      <text x="60" y="26" textAnchor="middle" fontSize="14" fontWeight="700" fill={C}>F = ma</text>
    </svg>
  ),
  pulleys: (
    <svg viewBox="0 0 120 90">
      <circle cx="60" cy="18" r="12" fill="none" stroke={INK} strokeWidth="2.5" />
      <line x1="60" y1="2" x2="60" y2="6" stroke={INK} strokeWidth="2.5" />
      <line x1="48" y1="18" x2="48" y2="40" stroke={INK} strokeWidth="2" />
      <line x1="72" y1="18" x2="72" y2="56" stroke={INK} strokeWidth="2" />
      <rect x="38" y="40" width="20" height="18" rx="2" fill={B} fillOpacity="0.6" stroke={INK} strokeWidth="2" />
      <rect x="62" y="56" width="20" height="26" rx="2" fill={B} fillOpacity="0.9" stroke={INK} strokeWidth="2" />
      <line x1="96" y1="50" x2="96" y2="76" stroke={C} strokeWidth="3" />
      <path d="M96,82 l-5,-9 h10 z" fill={C} />
    </svg>
  ),
  'standard-deviation': (
    <svg viewBox="0 0 120 90">
      <line x1="8" y1="76" x2="112" y2="76" stroke={INK} strokeOpacity="0.5" />
      <rect x="20" y="36" width="40" height="40" fill={HI} fillOpacity="0.15" stroke={HI} />
      <rect x="60" y="48" width="28" height="28" fill={HI} fillOpacity="0.15" stroke={HI} />
      <line x1="60" y1="14" x2="60" y2="76" stroke={C} strokeWidth="2.5" />
      <circle cx="20" cy="76" r="5" fill={A} /><circle cx="44" cy="76" r="5" fill={A} />
      <circle cx="88" cy="76" r="5" fill={B} /><circle cx="76" cy="76" r="5" fill={B} />
    </svg>
  ),
  'correlation-regression': (
    <svg viewBox="0 0 120 90">
      <line x1="10" y1="80" x2="112" y2="80" stroke={INK} strokeOpacity="0.5" />
      <line x1="10" y1="80" x2="10" y2="8" stroke={INK} strokeOpacity="0.5" />
      <line x1="14" y1="74" x2="110" y2="14" stroke={C} strokeWidth="2.5" />
      {[[24, 62, 70], [40, 64, 58], [56, 42, 48], [72, 44, 38], [88, 22, 28], [100, 24, 20]].map(([x, y, ly]) => (
        <g key={x}><line x1={x} x2={x} y1={y} y2={ly} stroke={HI} strokeWidth="2" /><circle cx={x} cy={y} r="4" fill={INK} /></g>
      ))}
    </svg>
  ),
  'work-energy': (
    <svg viewBox="0 0 120 90">
      <line x1="10" y1="80" x2="112" y2="80" stroke="var(--color-muted)" />
      <rect x="18" y="20" width="22" height="60" rx="2" fill={B} fillOpacity="0.8" />
      <rect x="50" y="50" width="22" height="30" rx="2" fill={A} fillOpacity="0.8" />
      <rect x="50" y="20" width="22" height="30" rx="2" fill={B} fillOpacity="0.5" />
      <rect x="82" y="20" width="22" height="60" rx="2" fill={A} fillOpacity="0.8" />
      <path d="M30,14 Q61,0 92,14" fill="none" stroke={C} strokeWidth="2.5" />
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
          Math and science you can touch. Drag, slide and play with every idea. Each formula appears from a picture you can touch, so you never have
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

      {SUBJECTS.map((sub, k) => (
        <div key={sub.id} id={sub.id} className="mb-6">
          <h2 data-reveal data-fade-anchor={k === 0 ? '' : undefined} className="mb-6 border-b border-line pb-2 text-3xl font-extrabold tracking-tight">{sub.label}</h2>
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

      <p className="text-center text-sm text-muted">More Grade 12 math and more science are on the way.</p>
    </>
  )
}
