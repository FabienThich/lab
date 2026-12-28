/**
 * In a sentence, a letter that stands for a number or a point ("the height h") is set in the math font, so it matches the
 * formulas and "a" the side doesn't look like "a" the word. Only outside the {…}, ⟨…⟩ and ‹…› of the short notation.
 */
/** what can follow "a" or "A" when it can't be the word */
const NOT_WORD = '(?=[.,;:)’²³₀-₉^]|$| (?:over|is|isn’t|and [b-zB-Z]\\b|or [bB]\\b|must|can’t|can be|goes|happened|has to|×|=|>|<|≤|≠)[ .,]?)'
const LETTER = new RegExp(
  '(?<![\\p{L}\\p{N}’\\u0300-\\u036f])(' + [
    '(?:[a-z][₀-₉]+[²³]?){2,}', // u₁v₁, u₁²v₁²
    '\\d*(?:ab|bx|ac|ax|cx|mx|nx|kx|uv|mn|np|mX|AB|BC|AC|MN|PQ|PA|PB|PM|MA|MB)(?![\\p{L}’])[²³]?',
    '(?:x\\u0304|ȳ)',
    '\\d*[b-zB-HJ-Z][₀-₉ₙ²³ⁿ]*(?![\\p{L}\\p{N}\\p{M}\\u20D7′⁻])',
    '\\d+a[₀-₉²³]*(?![\\p{L}])', // 2a, 4a²
    `[aA]${NOT_WORD}[₀-₉²³]*`,
    'A(?=\\()', // the point A(1, 2)
  ].join('|') + ')', 'gu')

export function prose(s: string): string {
  let out = '', plain = '', depth = 0
  const flush = () => { out += plain.replace(LETTER, '‹i$1›'); plain = '' }
  for (let i = 0; i < s.length; i++) {
    const c = s[i], power = (c === '^' || c === '_') && s[i + 1] === '{'
    if (depth === 0 && (power || '{⟨‹'.includes(c))) flush()
    if ('{⟨‹'.includes(c)) depth++
    if (depth > 0 || power) out += c
    else plain += c
    if ('}⟩›'.includes(c)) depth--
  }
  flush()
  return out
}
