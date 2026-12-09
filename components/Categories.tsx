'use client'
import { inLingua } from '@/lib/lingua'
import Link from 'next/link'
import Image from 'next/image'
import { useRef, useEffect, useState, useCallback } from 'react'
import { usePathname } from 'next/navigation'
import { COMING_SOON, GENERI_ATTIVI, type Genere } from '@/lib/config'

const DYN_COLORS = [
  { bg: '#3a2e2b', monogram: '/monogram-beige.svg', light: false },
  { bg: '#c1a99a', monogram: '/monogram-brown.svg', light: true },
  { bg: '#d4bfb0', monogram: '/monogram-brown.svg', light: true },
  { bg: '#e8d2c3', monogram: '/monogram-brown.svg', light: true },
]

interface CatItem { slug: string; nome: string; bg: string; monogram: string; light: boolean; immagine?: string | null; x?: number; y?: number }

export default function Categories() {
  const [active, setActive] = useState(0)
  const [visible, setVisible] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [items, setItems] = useState<CatItem[]>([])
  const [loaded, setLoaded] = useState(false)
  const [genere, setGenere] = useState<Genere>('woman')
  const dragStart = useRef(0)
  const ref = useRef<HTMLElement>(null)
  const pathname = usePathname()
  const locale = (pathname.startsWith('/it') ? 'it' : 'en') as 'en'|'it'
  const label = locale === 'it' ? 'Collezioni' : 'Collections'

  useEffect(() => {
    fetch('/api/sezioni')
      .then(r => r.json())
      .then(data => {
        if (!Array.isArray(data)) { setLoaded(true); return }
        const dynItems: CatItem[] = data.map((s: any, i: number) => ({
          slug: s.slug,
          nome: inLingua(locale, s.nome, s.nome_it),
          immagine: s.immagine || null,
          x: typeof s.immagine_x === 'number' ? s.immagine_x : 50,
          y: typeof s.immagine_y === 'number' ? s.immagine_y : 50,
          ...DYN_COLORS[i % DYN_COLORS.length],
        }))
        setItems(dynItems)
        setLoaded(true)
      })
      .catch(() => setLoaded(true))
  }, [locale])

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true) }, { threshold: 0.1 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  // Woman: categorie dal DB; Man: non ancora lanciato, 3 card segnaposto
  const shown: CatItem[] = genere === 'woman' ? items : [0, 1, 2].map(i => ({ slug: `cs-man-${i}`, nome: '', ...DYN_COLORS[i % DYN_COLORS.length] }))
  const soon = COMING_SOON || genere !== 'woman'
  const N = shown.length
  const prev = useCallback(() => setActive(a => ((a - 1) % N + N) % N), [N])
  const next = useCallback(() => setActive(a => (a + 1) % N), [N])

  function getPos(i: number) {
    let diff = ((i - active) % N + N) % N
    if (diff > N / 2) diff -= N
    return diff
  }

  function getStyle(i: number): React.CSSProperties {
    const pos = getPos(i)
    const absp = Math.abs(pos)
    // La card "di fronte" nel giro (es. con 4 categorie) non sporge da un lato: resta nascosta dietro la centrale
    // e scivola fuori quando diventa vicina, così la composizione è sempre simmetrica.
    if (N % 2 === 0 && absp === N / 2) return { transform: 'translateX(0) scale(0.6) rotateY(0deg)', zIndex: 0, opacity: 0, filter: 'blur(2px)', boxShadow: 'none', pointerEvents: 'none' }
    if (absp === 0) return { transform: 'translateX(0) scale(1) rotateY(0deg)', zIndex: 20, opacity: 1, filter: 'none', boxShadow: '0 20px 60px rgba(58,46,43,0.2)' }
    if (absp === 1) return { transform: `translateX(${pos * 235}px) scale(0.8) rotateY(${pos * -32}deg)`, zIndex: 10, opacity: 0.75, filter: 'blur(0.5px)', boxShadow: 'none' }
    if (absp === 2) return { transform: `translateX(${pos * 310}px) scale(0.58) rotateY(${pos * -52}deg)`, zIndex: 5, opacity: 0.35, filter: 'blur(1.5px)', boxShadow: 'none' }
    if (absp === 3) return { transform: `translateX(${pos * 340}px) scale(0.42) rotateY(${pos * -60}deg)`, zIndex: 2, opacity: 0.12, filter: 'blur(3px)', boxShadow: 'none' }
    return { opacity: 0, zIndex: 1 }
  }

  // Niente sezioni attive: non mostrare la carousel (evita link rotti / placeholder)
  if (loaded && items.length === 0) return null

  return (
    <section ref={ref} style={{ padding: '5rem 0 4rem', background: '#f1eae4', overflow: 'hidden' }}>
      <h2 style={{ fontFamily: 'Inter, sans-serif', fontSize: 'clamp(1.4rem, 2vw, 2rem)', fontWeight: 300, color: '#3a2e2b', textAlign: 'center', marginBottom: '2.5rem', opacity: visible ? 1 : 0, transition: 'opacity 0.8s ease' }}>
        {label}
      </h2>
      {GENERI_ATTIVI.length > 1 && <div style={{ display: 'flex', justifyContent: 'center', gap: '1.75rem', margin: '-1.25rem 0 2rem', opacity: visible ? 1 : 0, transition: 'opacity 0.8s ease' }}>
        {GENERI_ATTIVI.map(g => (
          <button key={g.value} onClick={() => { setGenere(g.value); setActive(0) }} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0 0 4px', fontFamily: 'Inter, sans-serif', fontSize: '11px', letterSpacing: '0.18em', color: genere === g.value ? '#3a2e2b' : '#c1a99a', borderBottom: genere === g.value ? '1px solid #3a2e2b' : '1px solid transparent', transition: 'color 0.2s, border-color 0.2s' }}>
            {g.label.toUpperCase()}
          </button>
        ))}
      </div>}

      <div
        style={{ position: 'relative', height: '460px', perspective: '1000px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: dragging ? 'grabbing' : 'grab', userSelect: 'none', opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(24px)', transition: 'opacity 0.8s ease 0.2s, transform 0.8s ease 0.2s' }}
        onMouseDown={e => { setDragging(true); dragStart.current = e.clientX }}
        onMouseUp={e => { setDragging(false); const d = e.clientX - dragStart.current; if (Math.abs(d) > 40) d < 0 ? next() : prev() }}
        onMouseLeave={() => setDragging(false)}
        onTouchStart={e => { dragStart.current = e.touches[0].clientX }}
        onTouchEnd={e => { const d = e.changedTouches[0].clientX - dragStart.current; if (Math.abs(d) > 40) d < 0 ? next() : prev() }}>

        {shown.map((cat, i) => {
          const isActive = i === active
          return (
            <Link key={cat.slug} href={soon ? '#' : `/${locale}/prodotti?genere=${genere}&cat=${cat.slug}`}
              onClick={e => { if (soon || !isActive) { e.preventDefault(); if (!isActive) setActive(i) } }}
              style={{ position: 'absolute', width: '280px', height: '380px', background: cat.bg, borderRadius: '4px', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'flex-end', padding: '1.25rem', textDecoration: 'none', transformStyle: 'preserve-3d', transition: 'transform 0.55s cubic-bezier(0.25,0.46,0.45,0.94), opacity 0.55s ease, filter 0.55s ease, box-shadow 0.55s ease', overflow: 'hidden', ...getStyle(i) }}>
              {cat.immagine && !soon ? (
                <>
                  {/* Foto caricata dall'admin (Sezioni), "velo tonale": le card laterali sono in seppia nel colore
                      della card; quella centrale si svela nei colori veri con un fade e uno zoom lentissimo */}
                  <div aria-hidden style={{ position: 'absolute', inset: 0, background: `url(${cat.immagine}) ${cat.x ?? 50}% ${cat.y ?? 50}%/cover no-repeat`, pointerEvents: 'none', filter: isActive ? 'grayscale(0) contrast(1)' : 'grayscale(1) contrast(0.9)', transform: isActive ? 'scale(1.06)' : 'scale(1)', transition: 'filter 1.1s ease, transform 7s cubic-bezier(0.22,0.61,0.36,1)' }} />
                  <div aria-hidden style={{ position: 'absolute', inset: 0, background: cat.bg, mixBlendMode: 'color', opacity: isActive ? 0 : 1, transition: 'opacity 1.1s ease', pointerEvents: 'none' }} />
                  <div aria-hidden style={{ position: 'absolute', inset: 0, background: cat.bg, opacity: isActive ? 0 : 0.45, transition: 'opacity 1.1s ease', pointerEvents: 'none' }} />
                  <div aria-hidden style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(30,22,20,0) 55%, rgba(30,22,20,0.5) 100%)', pointerEvents: 'none' }} />
                  <Image src="/monogram-beige.svg" alt="" width={48} height={48} style={{ position: 'absolute', top: '14px', left: '14px', width: '40px', height: '40px', opacity: isActive ? 0.5 : 0.3, pointerEvents: 'none', transition: 'opacity 0.6s' }} />
                </>
              ) : (
                <>
                  <Image src={cat.monogram} alt="" width={48} height={48} style={{ position: 'absolute', top: '14px', left: '14px', width: '40px', height: '40px', opacity: 0.22, pointerEvents: 'none' }} />
                  <Image src={cat.monogram} alt="" width={120} height={120} style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '120px', height: '120px', opacity: isActive ? 0.08 : 0.05, pointerEvents: 'none', transition: 'opacity 0.3s' }} />
                </>
              )}
              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '10px', letterSpacing: '0.18em', fontWeight: 500, color: cat.immagine && !soon ? '#f1eae4' : cat.light ? '#3a2e2b' : '#f1eae4', position: 'relative', zIndex: 1 }}>
                {soon ? 'COMING SOON' : cat.nome.toUpperCase()}
              </span>
            </Link>
          )
        })}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2rem', marginTop: '1.5rem' }}>
        <button onClick={prev} style={{ background: 'none', border: '1px solid rgba(193,169,154,0.4)', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#3a2e2b', transition: 'border-color 0.2s, color 0.2s', fontSize: '14px' }} onMouseEnter={e => { e.currentTarget.style.borderColor = '#c1a99a'; e.currentTarget.style.color = '#c1a99a' }} onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(193,169,154,0.4)'; e.currentTarget.style.color = '#3a2e2b' }}>←</button>
        <div style={{ display: 'flex', gap: '8px' }}>
          {shown.map((_, i) => <button key={i} onClick={() => setActive(i)} style={{ width: i === active ? '20px' : '6px', height: '6px', borderRadius: '3px', border: 'none', cursor: 'pointer', padding: 0, background: i === active ? '#3a2e2b' : 'rgba(193,169,154,0.35)', transition: 'all 0.3s ease' }} />)}
        </div>
        <button onClick={next} style={{ background: 'none', border: '1px solid rgba(193,169,154,0.4)', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#3a2e2b', transition: 'border-color 0.2s, color 0.2s', fontSize: '14px' }} onMouseEnter={e => { e.currentTarget.style.borderColor = '#c1a99a'; e.currentTarget.style.color = '#c1a99a' }} onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(193,169,154,0.4)'; e.currentTarget.style.color = '#3a2e2b' }}>→</button>
      </div>
    </section>
  )
}
