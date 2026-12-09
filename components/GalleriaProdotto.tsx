'use client'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import FotoProdotto, { metaDi } from '@/components/FotoProdotto'
import WishlistButton from '@/components/WishlistButton'

// Galleria della pagina prodotto: una sola foto grande che si scorre (trackpad, dito o frecce).
// Le miniature stanno DENTRO la foto, in basso, e compaiono passando col mouse. Clic sulla foto = ingrandimento.
export default function GalleriaProdotto({ imgs, fotoMeta, alt, prodottoId, locale }: {
  imgs: string[]; fotoMeta: unknown; alt: string; prodottoId: string; locale: string
}) {
  const nastro = useRef<HTMLDivElement>(null)
  const [attiva, setAttiva] = useState(0)
  const [zoom, setZoom] = useState<number | null>(null)
  const n = imgs.filter(Boolean).length
  const it = locale === 'it'

  function vai(i: number) {
    const el = nastro.current; if (!el || n === 0) return
    const k = ((i % n) + n) % n
    el.scrollTo({ left: k * el.clientWidth, behavior: 'smooth' })
  }

  useEffect(() => {
    if (zoom === null) return
    const tasti = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoom(null)
      if (e.key === 'ArrowRight') setZoom(z => z === null ? z : (z + 1) % n)
      if (e.key === 'ArrowLeft') setZoom(z => z === null ? z : (z - 1 + n) % n)
    }
    window.addEventListener('keydown', tasti); document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', tasti); document.body.style.overflow = '' }
  }, [zoom, n])

  if (n === 0) {
    return (
      <div style={{ aspectRatio: '3/4', borderRadius: '2px', background: 'linear-gradient(135deg, #e8d2c3 0%, #c1a99a 100%)', position: 'relative' }}>
        <Image src="/monogram-brown.svg" alt="" width={60} height={60} style={{ position: 'absolute', top: '16px', left: '16px', width: '44px', height: '44px', opacity: 0.2 }} />
        <div style={{ position: 'absolute', top: '16px', right: '16px', zIndex: 2 }}><WishlistButton prodottoId={prodottoId} /></div>
      </div>
    )
  }

  return (
    <div className="gal" style={{ position: 'relative', aspectRatio: '3/4', borderRadius: '2px', overflow: 'hidden', background: '#fff' }}>
      <div ref={nastro} className="gal-nastro"
        onScroll={e => { const el = e.currentTarget; setAttiva(Math.round(el.scrollLeft / Math.max(1, el.clientWidth))) }}
        style={{ position: 'absolute', inset: 0, display: 'flex', overflowX: 'auto', scrollSnapType: 'x mandatory', scrollbarWidth: 'none' }}>
        {imgs.filter(Boolean).map((src, i) => (
          <button key={src + i} type="button" onClick={() => setZoom(i)} aria-label={it ? `Ingrandisci foto ${i + 1}` : `Zoom photo ${i + 1}`}
            style={{ position: 'relative', flex: '0 0 100%', height: '100%', scrollSnapAlign: 'start', border: 'none', padding: 0, margin: 0, background: 'transparent', cursor: 'zoom-in' }}>
            <FotoProdotto src={src} alt={`${alt} ${i + 1}`} meta={metaDi(fotoMeta, src)} />
          </button>
        ))}
      </div>

      <Image src="/monogram-beige.svg" alt="" width={60} height={60} style={{ position: 'absolute', top: '16px', left: '16px', width: '44px', height: '44px', opacity: 0.12, pointerEvents: 'none', zIndex: 1 }} />
      <div style={{ position: 'absolute', top: '16px', right: '16px', zIndex: 3 }}><WishlistButton prodottoId={prodottoId} /></div>

      {n > 1 && (
        <>
          <button type="button" className="gal-freccia" aria-label={it ? 'Foto precedente' : 'Previous photo'} onClick={() => vai(attiva - 1)} style={{ left: '14px' }}>‹</button>
          <button type="button" className="gal-freccia" aria-label={it ? 'Foto successiva' : 'Next photo'} onClick={() => vai(attiva + 1)} style={{ right: '14px' }}>›</button>
          {/* Puntini: sempre visibili, discreti */}
          <div className="gal-punti" style={{ position: 'absolute', bottom: '14px', left: '50%', transform: 'translateX(-50%)', display: 'flex', justifyContent: 'center', gap: '6px', zIndex: 2, pointerEvents: 'none', background: 'rgba(241,234,228,0.85)', padding: '6px 9px', borderRadius: '100px', transition: 'opacity 0.3s' }}>
            {imgs.filter(Boolean).map((_, i) => <span key={i} style={{ width: i === attiva ? '18px' : '6px', height: '6px', borderRadius: '3px', background: i === attiva ? '#3a2e2b' : 'rgba(58,46,43,0.3)', transition: 'all 0.3s' }} />)}
          </div>
          {/* Miniature dentro la foto: compaiono col mouse */}
          <div className="gal-miniature" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 2, display: 'flex', gap: '6px', justifyContent: 'center', padding: '28px 12px 12px', background: 'linear-gradient(180deg, rgba(241,234,228,0) 0%, rgba(241,234,228,0.85) 55%)', overflowX: 'auto' }}>
            {imgs.filter(Boolean).map((src, i) => (
              <button key={i} type="button" onClick={() => vai(i)} aria-label={`${i + 1}`}
                style={{ width: '42px', height: '56px', flexShrink: 0, borderRadius: '2px', border: 'none', padding: 0, cursor: 'pointer', background: `url(${src}) ${metaDi(fotoMeta, src)?.x ?? 50}% ${metaDi(fotoMeta, src)?.y ?? 50}%/cover`, outline: i === attiva ? '1.5px solid #3a2e2b' : '1.5px solid transparent', outlineOffset: '2px', opacity: i === attiva ? 1 : 0.75 }} />
            ))}
          </div>
        </>
      )}

      {zoom !== null && (
        <div role="dialog" aria-modal="true" onClick={() => setZoom(null)} style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(241,234,228,0.97)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'zoom-out' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imgs.filter(Boolean)[zoom]} alt={alt} style={{ maxWidth: '94vw', maxHeight: '92vh', objectFit: 'contain' }} />
          <button type="button" aria-label={it ? 'Chiudi' : 'Close'} onClick={() => setZoom(null)} style={{ position: 'fixed', top: '18px', right: '22px', background: 'none', border: 'none', fontSize: '30px', color: '#3a2e2b', cursor: 'pointer' }}>×</button>
          {n > 1 && <>
            <button type="button" className="gal-freccia" style={{ position: 'fixed', left: '18px', opacity: 1 }} aria-label={it ? 'Foto precedente' : 'Previous photo'} onClick={e => { e.stopPropagation(); setZoom((zoom - 1 + n) % n) }}>‹</button>
            <button type="button" className="gal-freccia" style={{ position: 'fixed', right: '18px', opacity: 1 }} aria-label={it ? 'Foto successiva' : 'Next photo'} onClick={e => { e.stopPropagation(); setZoom((zoom + 1) % n) }}>›</button>
          </>}
        </div>
      )}

      <style>{`
        .gal-nastro::-webkit-scrollbar { display: none; }
        .gal-freccia { position: absolute; top: 50%; transform: translateY(-50%); z-index: 3; width: 40px; height: 40px; border-radius: 50%; border: none; cursor: pointer;
          background: rgba(241,234,228,0.9); color: #3a2e2b; font-size: 22px; line-height: 1; display: flex; align-items: center; justify-content: center; padding: 0 0 3px;
          box-shadow: 0 2px 10px rgba(58,46,43,0.12); transition: opacity 0.25s, background 0.2s; }
        .gal-freccia:hover { background: #f1eae4; }
        .gal-miniature { opacity: 0; transform: translateY(8px); transition: opacity 0.3s, transform 0.3s; scrollbar-width: none; }
        .gal-miniature::-webkit-scrollbar { display: none; }
        @media (hover: hover) {
          .gal .gal-freccia { opacity: 0; }
          .gal:hover .gal-freccia { opacity: 1; }
          .gal:hover .gal-miniature { opacity: 1; transform: none; }
          .gal:hover .gal-punti { opacity: 0; }
        }
        @media (hover: none) { .gal-miniature { display: none; } }
      `}</style>
    </div>
  )
}
