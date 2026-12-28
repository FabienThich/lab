// Checks the written proofs on the topic pages: every proof draws, uses textbook notation, and every link to one leads somewhere. Then tests
// the formulas themselves with random numbers.
// Run: npm run test:proofs
import { createServer } from 'vite'
import { renderToString } from 'react-dom/server'
import React from 'react'

const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' })
let failed = 0, sums = 0

/** A piece of a line as a number, or null when it has letters in it: {8 × 5|2} → 20 */
const valueOf = (piece) => {
  let t = piece.trim().replace(/[‹][abchi]|[›]/g, '').replace(/⟨/g, '(').replace(/⟩/g, ')').replace(/\[/g, '(').replace(/\]/g, ')')
  for (let k = 0; k < 12 && /\{/.test(t); k++) t = t.replace(/\^\{([^{}|]*)\}/g, '**($1)').replace(/_\{([^{}|]*)\}/g, '_$1_').replace(/\{([^{}|]*)\|([^{}|]*)\}/g, '(($1)#($2))')
  t = t.replace(/⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (e) => `**(${[...e].map((c) => (c === '⁻' ? '-' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c))).join('')})`)
    .replace(/log_(\d+)_ (\d+)/g, 'LB($1,$2)').replace(/log (\d+)/g, 'LG($1)').replace(/ln (\d+(\.\d+)?)/g, 'LN($1)')
    .replace(/(sin|cos|tan) (\d+)°/g, (_, f, d) => `${f.toUpperCase()}(${d}*D)`).replace(/(sin|cos|tan)\(/g, (_, f) => `${f.toUpperCase()}(`)
    .replace(/√\(/g, 'RT(').replace(/√(\d+(\.\d+)?)/g, 'RT($1)').replace(/(\d+|\))!/g, (_, n) => (n === ')' ? ')!' : `FA(${n})`))
    .replace(/π/g, '(PI)').replace(/#/g, '/').replace(/×/g, '*').replace(/−/g, '-')
  t = t.replace(/\(8 - 3\)!/g, 'FA(5)')
  if (/[^\d\s.()+\-*/,A-Z]/.test(t) || !/\d/.test(t) || /[A-Z]/.test(t.replace(/LB|LG|LN|SIN|COS|TAN|RT|FA|PI|D/g, ''))) return null
  t = t.replace(/([\d)])\s*(?=[A-Z(])/g, '$1*').replace(/([A-Z])\*(?=\()/g, '$1').replace(/\)\s*(?=\d)/g, ')*')
  // JavaScript won't raise a negative number to a power without brackets: the minus sign belongs outside anyway
  t = t.replace(/(^|[(+*/,]\s*)-(\d+(?:\.\d+)?|\([^()]*\))\*\*/g, '$1-1*$2**')
  try { return Function('LB', 'LG', 'LN', 'SIN', 'COS', 'TAN', 'RT', 'FA', 'PI', 'D', `return ${t}`)((b, x) => Math.log(x) / Math.log(b), Math.log10, Math.log, Math.sin, Math.cos, Math.tan, Math.sqrt, (n) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f }, Math.PI, Math.PI / 180) } catch { return null }
}
/** every numerical = or ≈ in a line that isn't true */
const badSums = (line) => line.split(/, |: | so | and | or | → |; |\. |\.$/).flatMap((clause) => {
  const parts = clause.split(/ ([=≈]) /), out = []
  for (let i = 1; i < parts.length; i += 2) {
    const x = valueOf(parts[i - 1]), y = valueOf(parts[i + 1])
    if (x === null || y === null) continue
    sums++
    const places = (parts[i + 1].match(/\.(\d+)\s*$/)?.[1] ?? '').length
    if (Math.abs(x - y) > (parts[i] === '=' ? 1e-9 * (1 + Math.abs(x)) : 0.51 * 10 ** -places)) out.push(`${clause.trim()}: ${x} and ${y}`)
  }
  return out
})
const ok = (good, what) => { if (!good) { failed++; console.log(`  ✗ ${what}`) } }
try {
  const get = (f) => vite.ssrLoadModule(f)
  const { PROOFS } = await get('/src/proofs/index.ts')
  const { PROOF_OF } = await get('/src/proofs/links.ts')
  const { Pic } = await get('/src/proofs/pics.tsx')
  const { TOPICS } = await get('/src/topics.ts')
  const { tx } = await get('/src/practice/kit.tsx')
  const { rootify } = await get('/src/components/ui.tsx')
  const { ALL_KINDS } = await get('/src/practice/planner.ts')
  const { prose } = await get('/src/proofs/prose.ts')
  const html = (node) => renderToString(React.createElement('div', null, node))
  const all = new Set()
  let steps = 0
  {
    for (const p of PROOFS) {
      const at = `${p.page}?proof=${p.id}`
      ok(!all.has(at), `${at}: listed twice`)
      all.add(at)
      ok(p.steps.length >= 4, `${at}: too few steps to be a full proof`)
      ok(p.idea?.length > 40 && p.example?.length, `${at}: needs an idea and an example`)
      ok(TOPICS.some((t) => t.slug === p.page), `${at}: no page ${p.page}`)
      if (p.pic) ok(!/NaN|undefined/.test(html(React.createElement(Pic, { id: p.pic }))), `${at}: drawing`)
      for (const m of [...p.steps, ...p.example].flat()) for (const wrong of badSums(m)) ok(false, `${at}: ${wrong}`)
      for (const s of [p.name, ...p.formula, p.where ?? '', p.idea, p.note ?? '', ...p.steps.flat(), ...p.example.flat()].map(prose)) {
        steps++
        ok(!/[/÷*½⅓¼]/.test(s), `${at}: write division as a stacked fraction: ${s}`)
        ok(!/\b(simply|just|obviously)\b/i.test(s), `${at}: tone: ${s}`)
        ok(!/[A-Za-z0-9)] - /.test(s), `${at}: hyphen instead of a minus sign: ${s}`)
        try {
          const text = html(rootify(tx(s), true)).replace(/<[^>]*>/g, '')
          ok(!/[{}⟨⟩‹›^_√]|NaN|undefined/.test(text), `${at}: shows raw notation: ${text}`)
        } catch (e) { ok(false, `${at}: ${e.message}`) }
      }
    }
  }
  for (const [kind, to] of Object.entries(PROOF_OF)) {
    ok(all.has(to) || TOPICS.some((t) => t.slug === to), `${kind}: no page or proof ${to}`)
    ok(ALL_KINDS.some((k) => k.id === kind), `${kind}: no such question type`)
  }

  // the formulas, with random numbers: both sides have to agree
  const { sin, cos, tan, log, sqrt, PI, exp, abs, hypot } = Math
  const R = (lo, hi) => lo + Math.random() * (hi - lo)
  const near = (x, y, what) => ok(abs(x - y) < 1e-6 * (1 + abs(x) + abs(y)), `${what}: ${x} and ${y}`)
  const slope = (x, y, what) => ok(abs(x - y) < 1e-4 * (1 + abs(x)), `${what}: ${x} and ${y}`)
  const der = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h)
  const dot = (p, q) => p.reduce((s, x, i) => s + x * q[i], 0), len = (p) => sqrt(dot(p, p)), minus = (p, q) => p.map((x, i) => x - q[i])
  const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]
  const fact = (n) => (n < 2 ? 1 : n * fact(n - 1)), C = (n, r) => (r < 0 || r > n ? 0 : fact(n) / fact(r) / fact(n - r))
  for (let i = 0; i < 300; i++) {
    const a = R(0.5, 5), b = R(-9, 9), c = R(-5, 5), D = b * b - 4 * a * c
    const f = (x) => a * x * x + b * x + c
    if (D > 0) {
      const r = (-b + sqrt(D)) / (2 * a), s = (-b - sqrt(D)) / (2 * a)
      near(f(r), 0, 'quadratic formula'); near(f(s), 0, 'quadratic formula'); near(r + s, -b / a, 'sum of roots'); near(r * s, c / a, 'product of roots')
    }
    near(f(-b / (2 * a)), c - b * b / (4 * a), 'vertex')
    const A = R(0.3, 1.2), B = R(0.3, 1.2), p = R(1, 9), q = R(1, 9)
    const side = sqrt(p * p + q * q - 2 * p * q * cos(A)), far = hypot(q - p * cos(A), p * sin(A))
    near(side, far, 'cosine law')
    const third = PI - A - B, sc = p * sin(third) / sin(A), sb = p * sin(B) / sin(A)
    near(p * p, sb * sb + sc * sc - 2 * sb * sc * cos(A), 'sine law and cosine law agree')
    near(cos(A - B), cos(A) * cos(B) + sin(A) * sin(B), 'cos (A − B)'); near(sin(A + B), sin(A) * cos(B) + cos(A) * sin(B), 'sin (A + B)')
    if (abs(cos(A + B)) > 0.05) near(tan(A + B), (tan(A) + tan(B)) / (1 - tan(A) * tan(B)), 'tan (A + B)')
    near(cos(2 * A), 1 - 2 * sin(A) ** 2, 'cos 2x')
    const n = 2 + (i % 7), r = R(0.2, 2.5), k = R(0.01, 0.2)
    let gs = 0, as = 0, fv = 0, pv = 0
    for (let j = 0; j < n; j++) { gs += a * r ** j; as += a + j * b; fv += a * (1 + k) ** j; pv += a * (1 + k) ** -(j + 1) }
    near(gs, a * (r ** n - 1) / (r - 1), 'geometric series'); near(as, n * (2 * a + (n - 1) * b) / 2, 'arithmetic series')
    near(fv, a * ((1 + k) ** n - 1) / k, 'annuity FV'); near(pv, a * (1 - (1 + k) ** -n) / k, 'annuity PV')
    near(p ** 3 + q ** 3, (p + q) * (p * p - p * q + q * q), 'sum of cubes'); near(p ** 3 - q ** 3, (p - q) * (p * p + p * q + q * q), 'difference of cubes')
    near(log(p * q), log(p) + log(q), 'log law')
    const u = [R(-5, 5), R(-5, 5), R(-5, 5)], v = [R(-5, 5), R(-5, 5), R(-5, 5)], w = cross(u, v)
    near(dot(w, u), 0, 'cross product'); near(dot(w, v), 0, 'cross product'); near(len(w) ** 2, len(u) ** 2 * len(v) ** 2 - dot(u, v) ** 2, 'length of the cross product')
    near(len(minus(u, v)) ** 2, len(u) ** 2 + len(v) ** 2 - 2 * dot(u, v), 'dot product')
    const uu = sin, vv = (x) => x * x + 1, x = R(0.2, 1.3)
    slope(der((t) => uu(t) * vv(t), x), cos(x) * vv(x) + sin(x) * 2 * x, 'product rule'); slope(der((t) => uu(t) / vv(t), x), (cos(x) * vv(x) - sin(x) * 2 * x) / vv(x) ** 2, 'quotient rule')
    slope(der((t) => sin(t * t), x), cos(x * x) * 2 * x, 'chain rule'); slope(der(tan, x), 1 / cos(x) ** 2, 'derivative of tan'); slope(der(log, x), 1 / x, 'derivative of ln'); slope(der((t) => p ** t, x), p ** x * log(p), 'derivative of bˣ')
    const pr = R(0.1, 0.9)
    let mean = 0, sq = 0, hyp = 0
    for (let j = 0; j <= n; j++) { const P = C(n, j) * pr ** j * (1 - pr) ** (n - j); mean += j * P; sq += j * j * P; hyp += j * C(5, j) * C(9, n - j) / C(14, n) }
    near(mean, n * pr, 'binomial mean'); near(sq - mean ** 2, n * pr * (1 - pr), 'binomial variance'); near(hyp, n * 5 / 14, 'hypergeometric mean')
    const X = Array.from({ length: 8 }, () => R(0, 9)), Y = X.map((t) => 2 * t + R(-3, 3)), mx = X.reduce((s, t) => s + t) / 8, my = Y.reduce((s, t) => s + t) / 8
    const S = (P, mp, Q, mq) => P.reduce((s, t, j) => s + (t - mp) * (Q[j] - mq), 0), xy = S(X, mx, Y, my), xx = S(X, mx, X, mx), yy = S(Y, my, Y, my), m = xy / xx
    near(X.reduce((s, t, j) => s + (Y[j] - my - m * (t - mx)) ** 2, 0), yy * (1 - xy * xy / (xx * yy)), 'regression: smallest total')
    near(xx / 8, X.reduce((s, t) => s + t * t, 0) / 8 - mx * mx, 'variance shortcut')
  }
  // volumes by adding thin slices
  let ball = 0, cone = 0
  for (let j = 0; j < 20000; j++) { const h = (j + 0.5) / 20000; ball += PI * (1 - h * h) / 20000; cone += PI * h * h / 20000 }
  slope(2 * ball, 4 * PI / 3, 'sphere'); slope(cone, PI / 3, 'cone'); slope(sin(1e-4) / 1e-4, 1, 'sine limit'); slope(der(exp, 1), exp(1), 'derivative of eˣ')

  console.log(`${PROOFS.length} proofs on ${new Set(PROOFS.map((p) => p.page)).size} pages · ${steps} lines drawn · ${sums} sums worked out`)
  console.log(failed ? `\n${failed} checks failed` : 'All proof checks passed.')
  process.exitCode = failed ? 1 : 0
} finally {
  await vite.close()
}
