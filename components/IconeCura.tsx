// Simboli di manutenzione dei capi (stile delle etichette, disegnati per il sito).
// Stesso file nel sito e nell'admin: se cambi un simbolo, copialo in entrambi.
import type { CSSProperties } from 'react'

export type CodiceCura =
  | 'lavaggio_mano' | 'lavaggio_30' | 'lavaggio_40' | 'lavaggio_no'
  | 'candeggio_si' | 'candeggio_no'
  | 'asciugatrice_bassa' | 'asciugatrice_no'
  | 'asciugatura_piano' | 'asciugatura_appeso'
  | 'stiro_basso' | 'stiro_medio' | 'stiro_alto' | 'stiro_no'
  | 'secco_p' | 'secco_f' | 'secco_no'

export const GRUPPI_CURA: { titolo: string; codici: CodiceCura[] }[] = [
  { titolo: 'Lavaggio', codici: ['lavaggio_mano', 'lavaggio_30', 'lavaggio_40', 'lavaggio_no'] },
  { titolo: 'Candeggio', codici: ['candeggio_no', 'candeggio_si'] },
  { titolo: 'Asciugatrice', codici: ['asciugatrice_no', 'asciugatrice_bassa'] },
  { titolo: 'Asciugatura', codici: ['asciugatura_piano', 'asciugatura_appeso'] },
  { titolo: 'Stiro', codici: ['stiro_basso', 'stiro_medio', 'stiro_alto', 'stiro_no'] },
  { titolo: 'Lavaggio a secco', codici: ['secco_p', 'secco_f', 'secco_no'] },
]

export const ETICHETTE_CURA: Record<CodiceCura, { it: string; en: string }> = {
  lavaggio_mano: { it: 'Lavare a mano', en: 'Hand wash' },
  lavaggio_30: { it: 'Lavaggio max 30 °C', en: 'Machine wash 30 °C' },
  lavaggio_40: { it: 'Lavaggio max 40 °C', en: 'Machine wash 40 °C' },
  lavaggio_no: { it: 'Non lavare', en: 'Do not wash' },
  candeggio_si: { it: 'Candeggio consentito', en: 'Bleach allowed' },
  candeggio_no: { it: 'Non candeggiare', en: 'Do not bleach' },
  asciugatrice_bassa: { it: 'Asciugatrice a bassa temperatura', en: 'Tumble dry low' },
  asciugatrice_no: { it: 'Non usare l’asciugatrice', en: 'Do not tumble dry' },
  asciugatura_piano: { it: 'Asciugare in piano', en: 'Dry flat' },
  asciugatura_appeso: { it: 'Asciugare appeso', en: 'Line dry' },
  stiro_basso: { it: 'Stirare max 110 °C', en: 'Iron max 110 °C' },
  stiro_medio: { it: 'Stirare max 150 °C', en: 'Iron max 150 °C' },
  stiro_alto: { it: 'Stirare max 200 °C', en: 'Iron max 200 °C' },
  stiro_no: { it: 'Non stirare', en: 'Do not iron' },
  secco_p: { it: 'Lavaggio a secco professionale (P)', en: 'Professional dry clean (P)' },
  secco_f: { it: 'Lavaggio a secco professionale (F)', en: 'Professional dry clean (F)' },
  secco_no: { it: 'Non lavare a secco', en: 'Do not dry clean' },
}

export const CODICI_CURA = Object.keys(ETICHETTE_CURA) as CodiceCura[]

const X = <path d="M5 5 L35 35 M35 5 L5 35" />
const vasca = <path d="M5 13 L9 33 H31 L35 13 M5 13 q3.75 -3.5 7.5 0 t7.5 0 t7.5 0 t7.5 0" />
const triangolo = <path d="M20 6 L36 33 H4 Z" />
const quadrato = <path d="M6 6 H34 V34 H6 Z" />
const ferro = <><path d="M6 30 H34 V24 Q34 14 22 14 H13 Q9 14 6 30 Z" /><path d="M13 14 V10 H30" /></>
const testo = (t: string, y = 27, s = 10) => <text x="20" y={y} textAnchor="middle" fontSize={s} fontFamily="Inter, Arial, sans-serif" fill="currentColor" stroke="none" fontWeight={500}>{t}</text>
const punti = (n: number, y: number) => <>{Array.from({ length: n }, (_, i) => <circle key={i} cx={20 + (i - (n - 1) / 2) * 5} cy={y} r={1.4} fill="currentColor" stroke="none" />)}</>

const DISEGNI: Record<CodiceCura, React.ReactNode> = {
  lavaggio_mano: <>{vasca}<path d="M15 30 V22 M18 30 V20 M21 30 V20.5 M24 30 V22.5 M15 30 Q20 33 26 28 L28 25" /></>,
  lavaggio_30: <>{vasca}{testo('30')}</>,
  lavaggio_40: <>{vasca}{testo('40')}</>,
  lavaggio_no: <>{vasca}{X}</>,
  candeggio_si: <>{triangolo}</>,
  candeggio_no: <>{triangolo}{X}</>,
  asciugatrice_bassa: <>{quadrato}<circle cx="20" cy="20" r="10" />{punti(1, 20)}</>,
  asciugatrice_no: <>{quadrato}<circle cx="20" cy="20" r="10" />{X}</>,
  asciugatura_piano: <>{quadrato}<path d="M12 20 H28" /></>,
  asciugatura_appeso: <>{quadrato}<path d="M8 12 Q20 20 32 12" /></>,
  stiro_basso: <>{ferro}{punti(1, 24)}</>,
  stiro_medio: <>{ferro}{punti(2, 24)}</>,
  stiro_alto: <>{ferro}{punti(3, 24)}</>,
  stiro_no: <>{ferro}{X}</>,
  secco_p: <><circle cx="20" cy="20" r="14" />{testo('P', 24.5, 13)}</>,
  secco_f: <><circle cx="20" cy="20" r="14" />{testo('F', 24.5, 13)}</>,
  secco_no: <><circle cx="20" cy="20" r="14" />{X}</>,
}

export function IconaCura({ codice, size = 32, style }: { codice: CodiceCura; size?: number; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={style}>
      {DISEGNI[codice]}
    </svg>
  )
}

export function soloCodiciValidi(v: unknown): CodiceCura[] {
  return Array.isArray(v) ? v.filter((c): c is CodiceCura => typeof c === 'string' && c in ETICHETTE_CURA) : []
}
