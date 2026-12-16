// Ordine delle taglie: sempre dalla più piccola (a sinistra) alla più grande (a destra).
// Lettere (XXS…XXXL, anche 2XL/3XL), numeri (es. 36, 38, 40) e taglia unica in fondo.
// Le taglie che non riconosce restano nell'ordine in cui sono state inserite, dopo quelle note.
const LETTERE = ['XXXS', 'XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'XXXXL']
const UNICA = ['U', 'TU', 'UNICA', 'TAGLIA UNICA', 'ONE SIZE', 'OS', 'UNI']

function rango(taglia: string): number {
  let t = (taglia || '').trim().toUpperCase().split(/[\/\-–]/)[0].trim()   // "S/M" → "S"
  const xl = t.match(/^(\d)XL$/); if (xl) t = 'X'.repeat(Number(xl[1])) + 'L' // 2XL → XXL
  const xs = t.match(/^(\d)XS$/); if (xs) t = 'X'.repeat(Number(xs[1])) + 'S' // 2XS → XXS
  const i = LETTERE.indexOf(t); if (i >= 0) return 100 + i
  const n = parseFloat(t.replace(',', '.')); if (!Number.isNaN(n) && /^\d/.test(t)) return 1000 + n
  if (UNICA.includes(t)) return 5000
  return 9000
}

export function ordinaTaglie<T extends { taglia: string }>(lista: T[]): T[] {
  return lista.map((v, i) => ({ v, i })).sort((a, b) => (rango(a.v.taglia) - rango(b.v.taglia)) || (a.i - b.i)).map(x => x.v)
}
