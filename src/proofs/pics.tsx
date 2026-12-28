/* oxlint-disable react/only-export-components -- a lookup of drawings */
import type { ReactNode } from 'react'

/** The drawings in the written proofs. Same colour code as everywhere: sky first, amber second, green result, pink highlight. */
const A = 'var(--color-side-a)', B = 'var(--color-side-b)', C = 'var(--color-side-c)', H = 'var(--color-hi)', INK = 'var(--color-ink)', M = 'var(--color-muted)'

const rad = (d: number) => (d * Math.PI) / 180
/** a point on a circle: angles in degrees, counterclockwise from the right, the way math measures them */
const on = (cx: number, cy: number, r: number, d: number): [number, number] => [cx + r * Math.cos(rad(d)), cy - r * Math.sin(rad(d))]
const arcTo = (cx: number, cy: number, r: number, from: number, to: number) => {
  const [x1, y1] = on(cx, cy, r, from), [x2, y2] = on(cx, cy, r, to)
  return `M${x1},${y1} A${r},${r} 0 ${Math.abs(to - from) > 180 ? 1 : 0} ${to > from ? 0 : 1} ${x2},${y2}`
}

const T = ({ x, y, c = INK, s = 16, a = 'middle', children }: { x: number; y: number; c?: string; s?: number; a?: 'start' | 'middle' | 'end'; children: ReactNode }) => (
  <text x={x} y={y} fill={c} fontSize={s} fontWeight={700} textAnchor={a} className="math">{children}</text>
)
const L = ({ p, c = INK, w = 2.5, dash }: { p: [number, number, number, number]; c?: string; w?: number; dash?: boolean }) => (
  <line x1={p[0]} y1={p[1]} x2={p[2]} y2={p[3]} stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '6 5' : undefined} />
)
const P = ({ pts, c = INK, f = 'none', o = 0.25 }: { pts: string; c?: string; f?: string; o?: number }) => (
  <polygon points={pts} fill={f} fillOpacity={o} stroke={c} strokeWidth={2.5} strokeLinejoin="round" />
)
const Dot = ({ x, y, c = INK }: { x: number; y: number; c?: string }) => <circle cx={x} cy={y} r={4.5} fill={c} />
const Arc = ({ x, y, r = 22, from, to, c = H }: { x: number; y: number; r?: number; from: number; to: number; c?: string }) => (
  <path d={arcTo(x, y, r, from, to)} fill="none" stroke={c} strokeWidth={2.5} />
)
const Box = ({ x, y, w, h, c }: { x: number; y: number; w: number; h: number; c: string }) => (
  <rect x={x} y={y} width={w} height={h} fill={c} fillOpacity={0.3} stroke={c} strokeWidth={2} />
)
/** the little square that marks 90°, with its corner at (x, y) */
const Right = ({ x, y, dx = 1, dy = -1 }: { x: number; y: number; dx?: number; dy?: number }) => (
  <path d={`M${x + 11 * dx},${y} V${y + 11 * dy} H${x}`} fill="none" stroke={M} strokeWidth={1.8} />
)
const Arrow = ({ p, c }: { p: [number, number, number, number]; c: string }) => {
  const t = Math.atan2(p[3] - p[1], p[2] - p[0]), k = (s: number) => `${p[2] - 12 * Math.cos(t + s)},${p[3] - 12 * Math.sin(t + s)}`
  return <><L p={p} c={c} w={3} /><path d={`M${p[2]},${p[3]} L${k(0.42)} L${k(-0.42)} Z`} fill={c} /></>
}
const unit = (
  <>
    <L p={[60, 105, 260, 105]} c={M} w={1.5} /><L p={[160, 8, 160, 202]} c={M} w={1.5} />
    <circle cx={160} cy={105} r={85} fill="none" stroke={M} strokeWidth={2} />
  </>
)
const venn = (
  <>
    <rect x={20} y={14} width={280} height={176} rx={8} fill="none" stroke={M} strokeWidth={2} />
    <circle cx={125} cy={104} r={66} fill={A} fillOpacity={0.3} stroke={A} strokeWidth={2.5} />
    <circle cx={195} cy={104} r={66} fill={B} fillOpacity={0.3} stroke={B} strokeWidth={2.5} />
    <path d="M160,48 A66,66 0 0 1 160,160 A66,66 0 0 1 160,48 Z" fill={H} fillOpacity={0.45} stroke={H} strokeWidth={2} />
    <T x={92} y={110} c={A} s={20}>A</T><T x={228} y={110} c={B} s={20}>B</T><T x={160} y={102} s={13}>A and</T><T x={160} y={118} s={13}>B</T><T x={38} y={36} c={M}>S</T>
  </>
)

const DRAW = {
  distance: ['A right triangle under the segment, with the run and the rise as its legs', (
    <><L p={[60, 160, 250, 160]} c={A} w={3.5} /><L p={[250, 160, 250, 45]} c={B} w={3.5} /><L p={[60, 160, 250, 45]} c={C} w={3.5} /><Right x={250} y={160} dx={-1} /><Dot x={60} y={160} /><Dot x={250} y={45} /><T x={52} y={184}>(x₁, y₁)</T><T x={250} y={32}>(x₂, y₂)</T><T x={155} y={182} c={A}>x₂ − x₁</T><T x={260} y={108} c={B} a="start">y₂ − y₁</T><T x={142} y={92} c={C} s={18}>d</T></>
  )],
  midpoint: ['Two identical right triangles that meet at the midpoint', (
    <><P pts="50,165 155,165 155,105" c={A} f={A} /><P pts="155,105 260,105 260,45" c={B} f={B} /><L p={[50, 165, 260, 45]} w={3} /><Right x={155} y={165} dx={-1} /><Right x={260} y={105} dx={-1} /><Dot x={50} y={165} /><Dot x={155} y={105} c={H} /><Dot x={260} y={45} /><T x={48} y={190}>A(x₁, y₁)</T><T x={260} y={32}>B(x₂, y₂)</T><T x={143} y={94} c={H}>M</T></>
  )],
  circle: ['A point on a circle, with x across, y up and the radius r', (
    <>{unit}<L p={[160, 105, 228, 105]} c={A} w={3.5} /><L p={[228, 105, 228, 54]} c={B} w={3.5} /><L p={[160, 105, 228, 54]} c={C} w={3.5} /><Dot x={228} y={54} /><T x={196} y={123} c={A}>x</T><T x={219} y={92} c={B}>y</T><T x={186} y={74} c={C}>r</T><T x={236} y={46} a="start">(x, y)</T></>
  )],
  unitcircle: ['The unit circle: cos θ across, sin θ up, radius 1', (
    <>{unit}<L p={[160, 105, 228, 105]} c={A} w={3.5} /><L p={[228, 105, 228, 54]} c={B} w={3.5} /><L p={[160, 105, 228, 54]} c={C} w={3.5} /><Arc x={160} y={105} r={26} from={0} to={36.9} /><Dot x={228} y={54} /><T x={194} y={98} c={H} s={14}>θ</T><T x={196} y={123} c={A}>x</T><T x={219} y={92} c={B}>y</T><T x={186} y={72} c={C}>1</T><T x={236} y={46} a="start" s={14}>(cos θ, sin θ)</T></>
  )],
  supplement: ['A point and its three reflections on the unit circle, one in each quadrant', (
    <>{unit}{[[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([sx, sy], i) => <g key={i}><L p={[160, 105, 160 + 68 * sx, 105 - 51 * sy]} c={i ? M : C} w={i ? 2 : 3.5} /><Dot x={160 + 68 * sx} y={105 - 51 * sy} c={[C, A, B, H][i]} /></g>)}
      <T x={236} y={46} a="start" s={14}>θ: (x, y)</T><T x={84} y={46} a="end" s={14}>(−x, y)</T><T x={84} y={176} a="end" s={14}>(−x, −y)</T><T x={236} y={176} a="start" s={14}>(x, −y)</T><T x={184} y={38} c={M}>A</T><T x={136} y={38} c={M}>S</T><T x={136} y={186} c={M}>T</T><T x={184} y={186} c={M}>C</T></>
  )],
  perpendicular: ['A slope triangle turned by 90°', (
    <><P pts="160,150 270,150 270,95" c={M} f={A} o={0.15} /><P pts="160,150 160,40 105,40" c={M} f={B} o={0.15} /><L p={[160, 150, 270, 95]} w={3} /><L p={[160, 150, 105, 40]} w={3} /><L p={[160, 150, 270, 150]} c={A} w={3.5} /><L p={[270, 150, 270, 95]} c={B} w={3.5} /><L p={[160, 150, 160, 40]} c={A} w={3.5} /><L p={[160, 40, 105, 40]} c={B} w={3.5} /><Dot x={160} y={150} c={H} /><T x={215} y={172} c={A}>p</T><T x={283} y={128} c={B}>q</T><T x={173} y={92} c={A}>p</T><T x={132} y={30} c={B}>q</T><Arc x={160} y={150} r={24} from={26.6} to={116.6} /><T x={196} y={118} c={H} s={14}>90°</T></>
  )],
  bisector: ['A point P on the right bisector of AB, joined to A and to B', (
    <><L p={[60, 160, 260, 160]} w={3} /><L p={[160, 20, 160, 195]} c={H} dash /><L p={[60, 160, 160, 50]} c={A} w={3} /><L p={[260, 160, 160, 50]} c={B} w={3} /><Right x={160} y={160} /><Dot x={60} y={160} /><Dot x={260} y={160} /><Dot x={160} y={160} /><Dot x={160} y={50} c={H} /><T x={48} y={180}>A</T><T x={272} y={180}>B</T><T x={174} y={180}>M</T><T x={176} y={46} c={H}>P</T></>
  )],
  slope: ['A small and a large slope triangle on the same line', (
    <><L p={[30, 185, 295, 20]} w={3} /><L p={[62, 165, 126, 165]} c={A} w={3.5} /><L p={[126, 165, 126, 125]} c={B} w={3.5} /><L p={[142, 115, 270, 115]} c={A} w={3.5} /><L p={[270, 115, 270, 36]} c={B} w={3.5} /><T x={96} y={184} c={A}>run</T><T x={134} y={150} c={B} a="start">rise</T><T x={206} y={134} c={A}>run</T><T x={278} y={82} c={B} a="start">rise</T></>
  )],
  zangles: ['Two parallel lines cut by a third line', (
    <><L p={[40, 65, 290, 65]} /><L p={[40, 145, 290, 145]} /><L p={[90, 195, 225, 15]} c={M} /><Arc x={187.5} y={65} from={0} to={53} c={A} /><Arc x={187.5} y={65} from={180} to={233} c={A} /><Arc x={187.5} y={65} r={17} from={-127} to={0} c={B} /><Arc x={127.5} y={145} from={0} to={53} c={A} /><T x={221} y={52} c={A} s={18}>a</T><T x={156} y={86} c={A} s={18}>z</T><T x={208} y={92} c={B} s={18}>k</T><T x={163} y={132} c={A} s={18}>a′</T></>
  )],
  polygon: ['A hexagon cut into four triangles from one corner', (
    <><P pts="160,15 245,60 245,150 160,195 75,150 75,60" />{[[75, 150], [160, 195], [245, 150]].map(([x, y], i) => <L key={i} p={[160, 15, x, y]} c={H} dash />)}{[[92, 88], [128, 142], [192, 142], [228, 88]].map(([x, y], i) => <T key={i} x={x} y={y} c={C}>{i + 1}</T>)}<T x={262} y={30} s={14} c={M} a="start">n = 6</T></>
  )],
  parallelogram: ['A triangle moved from one end of a parallelogram to the other, and a parallelogram made of two triangles', (
    <><P pts="20,130 50,60 150,60 120,130" f={A} c={A} /><P pts="120,130 150,60 150,130" c={H} f={H} o={0.15} /><P pts="20,130 50,60 50,130" c={H} f={H} o={0.35} /><L p={[50, 60, 50, 130]} c={B} dash /><T x={62} y={102} c={B}>h</T><T x={72} y={150} c={A}>b</T><path d="M38,144 Q90,182 136,144" fill="none" stroke={H} strokeWidth={2} strokeDasharray="4 4" /><P pts="185,130 215,60 275,130" c={C} f={C} /><P pts="215,60 305,60 275,130" c={M} f={M} o={0.12} /><L p={[215, 60, 215, 130]} c={B} dash /><T x={226} y={112} c={B}>h</T><T x={230} y={150} c={A}>b</T></>
  )],
  trapezoid: ['Two copies of a trapezoid that make a parallelogram', (
    <><P pts="30,150 60,60 120,60 170,150" c={C} f={C} /><P pts="120,60 260,60 230,150 170,150" c={M} f={M} o={0.12} /><L p={[60, 60, 60, 150]} c={H} dash /><T x={90} y={50} c={A}>a</T><T x={100} y={172} c={B}>b</T><T x={190} y={50} c={B}>b</T><T x={200} y={172} c={A}>a</T><T x={72} y={112} c={H}>h</T></>
  )],
  cubepyramid: ['A cube cut into three identical pyramids that share one corner', (
    <><P pts="95,75 200,75 200,180 95,180" c={A} f={A} /><P pts="200,75 250,35 250,140 200,180" c={B} f={B} /><P pts="95,75 145,35 250,35 200,75" c={C} f={C} />{[[95, 75], [200, 75], [200, 180], [95, 180], [250, 35], [250, 140], [145, 35]].map(([x, y], i) => <L key={i} p={[145, 140, x, y]} c={H} w={1.8} dash />)}<Dot x={145} y={140} c={H} /><T x={148} y={200}>s</T></>
  )],
  sector: ['A cone, and its side flattened into a slice of a bigger circle', (
    <><path d="M70,35 L25,150 A45,13 0 0 0 115,150 Z" fill={C} fillOpacity={0.25} stroke={INK} strokeWidth={2.5} /><path d="M25,150 A45,13 0 0 1 115,150" fill="none" stroke={M} strokeDasharray="4 4" /><L p={[70, 150, 115, 150]} c={A} /><L p={[70, 35, 115, 150]} c={B} w={3.5} /><L p={[70, 35, 70, 150]} c={M} dash /><T x={90} y={143} c={A} s={14}>r</T><T x={105} y={88} c={B}>s</T><T x={60} y={105} c={M}>h</T>
      <path d={`${arcTo(228, 40, 120, 205, 335).replace('M', 'M228,40 L')} Z`} fill={C} fillOpacity={0.25} stroke={INK} strokeWidth={2} /><path d={arcTo(228, 40, 120, 205, 335)} fill="none" stroke={A} strokeWidth={4} /><T x={166} y={56} c={B}>s</T><T x={228} y={184} c={A}>2πr</T></>
  )],
  sphere: ['Side view: a half sphere beside a cylinder with a cone removed, sliced at the same height h', (
    <><path d="M20,150 A65,65 0 0 1 150,150 Z" fill={A} fillOpacity={0.2} stroke={A} strokeWidth={2.5} /><L p={[33, 110, 137, 110]} c={H} w={4} /><L p={[85, 150, 85, 110]} c={M} dash /><L p={[85, 150, 136, 110]} /><T x={77} y={134} c={M}>h</T><T x={120} y={138}>r</T>
      <rect x={180} y={85} width={130} height={65} fill={B} fillOpacity={0.2} stroke={B} strokeWidth={2.5} /><polygon points="180,85 310,85 245,150" fill="var(--color-page)" stroke={M} strokeWidth={2} /><L p={[180, 110, 205, 110]} c={H} w={4} /><L p={[285, 110, 310, 110]} c={H} w={4} /><L p={[245, 150, 245, 110]} c={M} dash /><L p={[245, 110, 285, 110]} c={M} dash /><T x={236} y={128} c={M}>h</T><T x={264} y={104} c={M}>h</T><L p={[245, 80, 310, 80]} c={INK} w={2} /><T x={278} y={73}>r</T><T x={85} y={176} s={13}>half sphere</T><T x={245} y={176} s={13}>cylinder − cone</T></>
  )],
  perfectsquare: ['A square with side a + b cut into four pieces', (
    <><Box x={85} y={30} w={105} h={105} c={A} /><Box x={190} y={30} w={50} h={105} c={C} /><Box x={85} y={135} w={105} h={50} c={C} /><Box x={190} y={135} w={50} h={50} c={B} /><T x={137} y={90} s={20}>a²</T><T x={215} y={90}>ab</T><T x={137} y={167}>ab</T><T x={215} y={167}>b²</T><T x={137} y={22} c={A}>a</T><T x={215} y={22} c={B}>b</T><T x={70} y={88} c={A}>a</T><T x={70} y={167} c={B}>b</T></>
  )],
  diffsquares: ['A square with a corner cut out, rearranged into a rectangle', (
    <><Box x={25} y={40} w={110} h={70} c={A} /><Box x={25} y={110} w={70} h={40} c={B} /><rect x={95} y={110} width={40} height={40} fill={H} fillOpacity={0.12} stroke={H} strokeWidth={2} strokeDasharray="5 4" /><T x={115} y={136} c={H}>b²</T><T x={80} y={30} c={A}>a</T><T x={12} y={98} c={A}>a</T><T x={160} y={80} s={13}>a − b</T><T x={60} y={168} s={13}>a − b</T>
      <path d="M160,104 H176 M171,99 L177,104 L171,109" stroke={INK} strokeWidth={2} fill="none" /><Box x={190} y={78} w={80} h={51} c={A} /><Box x={270} y={78} w={29} h={51} c={B} /><T x={230} y={68} c={A}>a</T><T x={285} y={68} c={B}>b</T><T x={245} y={148} s={13}>height a − b</T></>
  )],
  similar: ['A small and a large right triangle with the same angle θ', (
    <><P pts="40,165 280,165 280,45" c={M} f={M} o={0.08} /><L p={[40, 165, 160, 165]} c={A} w={3.5} /><L p={[160, 165, 160, 105]} c={B} w={3.5} /><L p={[40, 165, 160, 105]} c={C} w={3.5} /><Right x={160} y={165} dx={-1} /><Right x={280} y={165} dx={-1} /><Arc x={40} y={165} r={34} from={0} to={26.6} /><T x={86} y={160} c={H} s={14}>θ</T><T x={106} y={185} c={A} s={13}>adjacent</T><T x={168} y={142} c={B} a="start" s={13}>opposite</T><T x={84} y={122} c={C} s={13}>hypotenuse</T></>
  )],
  product: ['A rectangle u by v that grows by two strips and a corner', (
    <><Box x={60} y={50} w={150} h={110} c={M} /><Box x={210} y={50} w={40} h={110} c={A} /><Box x={60} y={20} w={150} h={30} c={B} /><Box x={210} y={20} w={40} h={30} c={H} /><T x={135} y={112} s={20}>uv</T><T x={230} y={110} s={13}>Δu·v</T><T x={135} y={41} s={14}>u·Δv</T><T x={135} y={180}>u</T><T x={230} y={180} c={A}>Δu</T><T x={46} y={110}>v</T><T x={42} y={41} c={B}>Δv</T></>
  )],
  sinelimit: ['A small triangle inside a slice of the unit circle, inside a large triangle', (() => {
    const [x, y] = on(50, 175, 190, 38), top = 175 - 190 * Math.tan(rad(38))
    return <><P pts={`50,175 240,175 240,${top}`} c={C} f={C} o={0.15} /><path d={`M50,175 L240,175 A190,190 0 0 0 ${x},${y} Z`} fill={B} fillOpacity={0.3} stroke={B} strokeWidth={2.5} /><P pts={`50,175 240,175 ${x},${y}`} c={A} f={A} o={0.35} /><L p={[x, y, x, 175]} c={A} dash /><Arc x={50} y={175} r={32} from={0} to={38} /><T x={94} y={163} c={H}>h</T><T x={150} y={194}>1</T><T x={x - 8} y={132} c={A} a="end" s={14}>sin h</T><T x={248} y={105} c={C} a="start" s={14}>tan h</T></>
  })()],
  projection: ['The shadow of u on v', (
    <><Arrow p={[45, 160, 290, 160]} c={B} /><Arrow p={[45, 160, 180, 50]} c={A} /><L p={[180, 50, 180, 160]} c={M} dash /><L p={[45, 160, 180, 160]} c={C} w={5} /><Right x={180} y={160} /><Arc x={45} y={160} r={32} from={0} to={39.2} /><T x={90} y={148} c={H}>θ</T><T x={100} y={95} c={A} s={18}>u⃗</T><T x={250} y={150} c={B} s={18}>v⃗</T><T x={112} y={184} c={C} s={14}>shadow</T></>
  )],
  crossarea: ['The parallelogram made by u and v', (
    <><P pts="40,165 200,165 280,55 120,55" c={C} f={C} o={0.2} /><Arrow p={[40, 165, 200, 165]} c={A} /><Arrow p={[40, 165, 120, 55]} c={B} /><L p={[120, 55, 120, 165]} c={H} dash /><Right x={120} y={165} /><T x={130} y={188} c={A} s={18}>u⃗</T><T x={66} y={105} c={B} s={18}>v⃗</T><T x={128} y={118} c={H} a="start" s={14}>|v⃗| sin θ</T><Arc x={40} y={165} r={26} from={0} to={54} /><T x={76} y={154} s={14} c={H}>θ</T></>
  )],
  pointplane: ['A point P above a plane, and its distance measured along the normal', (
    <><P pts="30,160 110,110 300,110 220,160" c={B} f={B} o={0.18} /><L p={[190, 135, 190, 35]} c={C} w={3.5} /><L p={[100, 138, 190, 35]} c={A} w={3} /><L p={[100, 138, 190, 135]} c={M} dash /><Right x={190} y={135} dx={-1} /><Arrow p={[260, 128, 260, 62]} c={H} /><Dot x={190} y={35} /><Dot x={100} y={138} /><T x={190} y={24}>P</T><T x={100} y={157}>Q</T><T x={202} y={90} c={C}>d</T><T x={274} y={74} c={H} s={18}>n⃗</T></>
  )],
  exterior: ['A triangle with its base made longer past corner C, and the exterior angle e', (
    <><P pts="40,160 210,160 120,45" /><L p={[210, 160, 315, 160]} c={M} dash /><Arc x={40} y={160} r={28} from={0} to={55.2} c={A} /><Arc x={120} y={45} r={22} from={235.2} to={308} c={B} /><Arc x={210} y={160} r={24} from={128} to={180} c={C} /><Arc x={210} y={160} r={32} from={0} to={128} /><T x={80} y={148} c={A}>A</T><T x={121} y={86} c={B}>B</T><T x={174} y={150} c={C}>C</T><T x={240} y={128} c={H} s={18}>e</T></>
  )],
  bestrect: ['A square with side s beside a rectangle that is d longer and d shorter', (
    <><Box x={25} y={50} w={100} h={100} c={C} /><T x={75} y={106} s={18}>s²</T><T x={75} y={40}>s</T><T x={14} y={105}>s</T><Box x={165} y={80} w={130} h={70} c={A} /><rect x={165} y={50} width={100} height={100} fill="none" stroke={M} strokeWidth={2} strokeDasharray="5 4" /><T x={228} y={172} c={A}>s + d</T><T x={302} y={120} a="start" s={14}>s − d</T><T x={215} y={121} s={14}>s² − d²</T><T x={160} y={195} c={M} s={13}>same perimeter</T></>
  )],
  midsegment: ['A triangle ABC with the midpoints M and N of two sides joined', (
    <><P pts="125,25 40,170 300,170" /><L p={[82.5, 97.5, 212.5, 97.5]} c={H} w={3.5} /><L p={[40, 170, 300, 170]} c={A} w={3.5} /><Dot x={82.5} y={97.5} c={H} /><Dot x={212.5} y={97.5} c={H} /><T x={125} y={17}>A</T><T x={27} y={180}>B</T><T x={313} y={180}>C</T><T x={66} y={98} c={H}>M</T><T x={229} y={98} c={H}>N</T></>
  )],
  hill: ['A curve that rises, is level at the top, and falls', (
    <><path d="M35,180 Q165,-90 305,180" fill="none" stroke={INK} strokeWidth={3} /><L p={[110, 46, 228, 46]} c={H} w={3} /><Dot x={168} y={46} c={H} /><L p={[168, 46, 168, 190]} c={M} w={1.5} dash /><T x={168} y={32} c={H} s={14}>slope 0</T><T x={52} y={92} c={A} s={14}>slope +</T><T x={288} y={92} c={B} s={14}>slope −</T><T x={168} y={206}>c</T></>
  )],
  tiptail: ['The vector v moved to the tip of u, with the sum closing the triangle', (
    <><Arrow p={[40, 165, 190, 165]} c={A} /><Arrow p={[190, 165, 262, 50]} c={B} /><Arrow p={[40, 165, 260, 52]} c={C} /><L p={[40, 165, 112, 50]} c={B} w={2} dash /><L p={[190, 165, 262, 165]} c={M} dash /><Arc x={190} y={165} r={24} from={0} to={57.9} /><Arc x={40} y={165} r={24} from={0} to={57.9} /><T x={222} y={152} c={H}>θ</T><T x={74} y={142} c={H}>θ</T><T x={115} y={188} c={A} s={18}>u⃗</T><T x={242} y={114} c={B} s={18}>v⃗</T><T x={62} y={98} c={B} s={18}>v⃗</T><T x={160} y={74} c={C} s={18}>u⃗ + v⃗</T></>
  )],
  venn: ['Two overlapping circles, A and B, inside the sample space S', venn],
} satisfies Record<string, [string, ReactNode]>

export type PicId = keyof typeof DRAW

export function Pic({ id }: { id: PicId }) {
  const [label, body] = DRAW[id]
  return <svg viewBox="0 0 340 210" role="img" aria-label={label} className="w-full max-w-md">{body}</svg>
}
