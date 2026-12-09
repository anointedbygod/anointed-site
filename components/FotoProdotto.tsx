'use client'
import { useEffect, useState } from 'react'

// Foto prodotto dentro un riquadro verticale 3:4.
// - Foto verticali (come le foto indossate): riempiono il riquadro, come prima.
// - Foto quadrate o orizzontali (es. still life di una cappa su fondo bianco): si vedono INTERE,
//   centrate, e lo spazio sopra e sotto prende il colore dello sfondo della foto (letto dagli angoli),
//   così il riquadro sembra un'unica immagine. Se il colore non si può leggere, bianco.
// Si mette come primo figlio di un contenitore con position: relative.
const SOGLIA = 0.86 // larghezza/altezza oltre cui la foto verrebbe tagliata troppo nel 3:4 (0.75)

function coloreAngoli(img: HTMLImageElement): string {
  try {
    const c = document.createElement('canvas'); c.width = 24; c.height = 24
    const ctx = c.getContext('2d'); if (!ctx) return '#ffffff'
    ctx.drawImage(img, 0, 0, 24, 24)
    const punti = [[1, 1], [22, 1], [1, 22], [22, 22]]
    let r = 0, g = 0, b = 0
    for (const [x, y] of punti) { const d = ctx.getImageData(x, y, 1, 1).data; r += d[0]; g += d[1]; b += d[2] }
    return `rgb(${Math.round(r / 4)}, ${Math.round(g / 4)}, ${Math.round(b / 4)})`
  } catch { return '#ffffff' } // immagine di un altro dominio senza CORS
}

export type MetaFoto = { adatta?: 'auto' | 'riempi' | 'intera'; x?: number; y?: number }
// Inquadratura salvata dall'admin per ogni foto: prodotto.foto_meta[url]
export const metaDi = (fotoMeta: unknown, url: string): MetaFoto | undefined =>
  fotoMeta && typeof fotoMeta === 'object' ? (fotoMeta as Record<string, MetaFoto>)[url] : undefined

export default function FotoProdotto({ src, alt = '', meta }: { src: string; alt?: string; meta?: MetaFoto }) {
  const adatta = meta?.adatta || 'auto'
  const pos = `${meta?.x ?? 50}% ${meta?.y ?? 50}%`
  const [fondo, setFondo] = useState<string | null>(null) // null = foto verticale, riempie il riquadro
  useEffect(() => {
    let attivo = true
    const img = new window.Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (!attivo || img.naturalHeight === 0) return
      const intera = adatta === 'intera' || (adatta === 'auto' && img.naturalWidth / img.naturalHeight > SOGLIA)
      setFondo(intera ? coloreAngoli(img) : null)
    }
    img.src = src
    return () => { attivo = false }
  }, [src, adatta])

  const strato = { position: 'absolute' as const, inset: 0 }
  const etichetta = alt ? { role: 'img', 'aria-label': alt } : {}
  if (!fondo || adatta === 'riempi') return <div {...etichetta} style={{ ...strato, background: `url(${src}) ${pos}/cover no-repeat` }} />
  return <div {...etichetta} style={{ ...strato, background: `${fondo} url(${src}) center/contain no-repeat` }} />
}
