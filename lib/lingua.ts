// Testo nella lingua del visitatore: la versione italiana se c'è, altrimenti quella base (inglese).
export function inLingua(locale: string, base: string | null | undefined, it: string | null | undefined): string {
  return (locale === 'it' && it && it.trim()) ? it : (base || '')
}
