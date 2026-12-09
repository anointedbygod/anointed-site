'use client'
import FotoProdotto, { metaDi } from '@/components/FotoProdotto'
import { inLingua } from '@/lib/lingua'
import { IconaCura, ETICHETTE_CURA, soloCodiciValidi } from '@/components/IconeCura'
import { COMING_SOON } from '@/lib/config'

import { useState, useEffect, useRef } from 'react'
import { tracciaVistaProdotto, tracciaAggiuntaCarrello } from '@/lib/tracciamento'
import { useParams, usePathname } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { useCarrello } from '@/lib/carrello'
import WishlistButton from '@/components/WishlistButton'

interface Variante { id: string; taglia: string; colore: string; stock: number; colore_id?: string }
interface ImgColore { url: string; ordine: number }
interface ColoreData { id: string; nome: string; nome_it?: string | null; hex?: string | null; prezzo_aggiuntivo: number; immagini_colore: ImgColore[]; varianti: Variante[] }
interface Prodotto { id: string; nome: string; nome_it?: string | null; descrizione_it?: string | null; composizione_it?: string | null; cura_icone?: string[] | null; foto_meta?: unknown; prezzo: number; descrizione: string; composizione?: string | null; cura?: string | null; paese_origine?: string | null; produttore?: string | null; immagini: string[]; slug: string; categoria: string; tabella_taglie?: string | null; sezioni?: { nome: string; nome_it?: string | null } | null; varianti: Variante[]; prezzo_per_colore: boolean }

export default function ProdottoPage() {
  const params = useParams()
  const pathname = usePathname()
  const locale = pathname.startsWith('/it') ? 'it' : 'en'
  const { aggiungi } = useCarrello()

  const [prodotto, setProdotto] = useState<Prodotto | null>(null)
  const [colori, setColori] = useState<ColoreData[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedColore, setSelectedColore] = useState<ColoreData | null>(null)
  const [selectedTaglia, setSelectedTaglia] = useState('')
  const [activeImg, setActiveImg] = useState(0)
  const [added, setAdded] = useState(false)
  const [guidaAperta, setGuidaAperta] = useState(false)
  const swipeX = useRef(0)

  useEffect(() => {
    fetch('/api/prodotti').then(r => r.json()).then(async (data: Prodotto[]) => {
      const found = data.find(p => p.slug === params.slug)
      if (!found) { setLoading(false); return }
      setProdotto(found)
      tracciaVistaProdotto({ id: found.id, nome: found.nome, prezzo: found.prezzo })
      const coloriRes = await fetch(`/api/colori?prodotto_id=${found.id}`)
      const coloriData: ColoreData[] = await coloriRes.json()
      setColori(coloriData)
      if (coloriData.length > 0) setSelectedColore(coloriData[0])
      setLoading(false)
    })
  }, [params.slug])

  useEffect(() => { setActiveImg(0); setSelectedTaglia('') }, [selectedColore])

  if (loading) return (
    <main style={{ background: '#f1eae4', minHeight: '100vh', paddingTop: '64px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '10px', letterSpacing: '0.2em', color: '#c1a99a' }}>LOADING...</p>
    </main>
  )

  if (!prodotto) return (
    <main style={{ background: '#f1eae4', minHeight: '100vh', paddingTop: '64px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', color: '#5d4d42' }}>Product not found.</p>
    </main>
  )

  const imgs = selectedColore?.immagini_colore?.length
    ? selectedColore.immagini_colore.sort((a, b) => a.ordine - b.ordine).map(i => i.url)
    : prodotto.immagini?.length ? prodotto.immagini : ['']

  const prezzo = prodotto.prezzo_per_colore && selectedColore ? selectedColore.prezzo_aggiuntivo : prodotto.prezzo
  const vaiA = (i: number) => setActiveImg(((i % imgs.length) + imgs.length) % imgs.length)
  const nomeL = inLingua(locale, prodotto.nome, prodotto.nome_it)
  const descrL = inLingua(locale, prodotto.descrizione, prodotto.descrizione_it)
  const composizioneL = inLingua(locale, prodotto.composizione, prodotto.composizione_it)
  const icone = soloCodiciValidi(prodotto.cura_icone)
  const nomeColore = (c: ColoreData | null) => c ? inLingua(locale, c.nome, c.nome_it) : ''
  const conCampioni = colori.some(c => c.hex)
  const taglieDisponibili = selectedColore ? selectedColore.varianti?.filter(v => v.colore_id === selectedColore.id || v.colore === selectedColore.nome) || [] : prodotto.varianti || []
  const varianteSel = taglieDisponibili.find(v => v.taglia === selectedTaglia)
  const inStock = !varianteSel || varianteSel.stock > 0

  const addToCart = locale === 'it' ? 'Aggiungi al Carrello' : 'Add to Cart'
  const selectSize = locale === 'it' ? 'Seleziona una taglia' : 'Select a size'
  const outOfStock = locale === 'it' ? 'Esaurito' : 'Out of Stock'
  const addedText = locale === 'it' ? 'Aggiunto ✓' : 'Added ✓'
  const sizeLabel = locale === 'it' ? 'TAGLIA' : 'SIZE'
  const colorLabel = locale === 'it' ? 'COLORE' : 'COLOR'
  const sizeGuide = locale === 'it' ? 'Guida taglie' : 'Size guide'

  function handleAggiungi() {
    if (COMING_SOON || !selectedTaglia) return
    aggiungi({
      varianteId: varianteSel?.id || `${prodotto!.id}-${selectedColore?.nome}-${selectedTaglia}`,
      prodottoId: prodotto!.id,
      prodottoNome: prodotto!.nome,
      taglia: selectedTaglia,
      colore: selectedColore?.nome || '',
      prezzo,
      quantita: 1,
      immagine: imgs[0] || '',
    })
    tracciaAggiuntaCarrello({ id: prodotto!.id, nome: prodotto!.nome, prezzo, variante: [selectedColore?.nome, selectedTaglia].filter(Boolean).join(' / ') })
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <main style={{ background: '#f1eae4', minHeight: '100vh', paddingTop: '64px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1.25rem 6rem' }}>

        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '10px', letterSpacing: '0.14em', color: '#c1a99a', marginBottom: '1.5rem', cursor: 'pointer' }} onClick={() => history.back()}>
          ← {(prodotto.sezioni?.nome || prodotto.categoria)?.toUpperCase() || 'SHOP'}
        </p>

        <div className="prod-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'start' }}>

          {/* LEFT — Gallery */}
          <div className="prod-gallery" style={{ width: 'min(100%, calc((100vh - 230px) * 0.75))', minWidth: 'min(100%, 300px)' }}>
            <div onTouchStart={e => { swipeX.current = e.touches[0].clientX }} onTouchEnd={e => { const d = e.changedTouches[0].clientX - swipeX.current; if (Math.abs(d) > 40) vaiA(activeImg + (d < 0 ? 1 : -1)) }}
              style={{ aspectRatio: '3/4', borderRadius: '2px', overflow: 'hidden', background: imgs[activeImg] ? '#fff' : 'linear-gradient(135deg, #e8d2c3 0%, #c1a99a 100%)', marginBottom: '0.75rem', position: 'relative' }}>
        {imgs[activeImg] && <FotoProdotto src={imgs[activeImg]} alt={nomeL} meta={metaDi(prodotto.foto_meta, imgs[activeImg])} />}
              <div style={{ position: 'absolute', top: '16px', right: '16px', zIndex: 2 }}>
                <WishlistButton prodottoId={prodotto.id} />
              </div>
              {!imgs[activeImg] && (
                <>
                  <Image src="/monogram-brown.svg" alt="" width={60} height={60} style={{ position: 'absolute', top: '16px', left: '16px', width: '44px', height: '44px', opacity: 0.2, pointerEvents: 'none', zIndex: 1 }} />
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '10px', letterSpacing: '0.16em', color: 'rgba(58,46,43,0.3)' }}>PHOTO</p>
                  </div>
                </>
              )}
              {imgs[activeImg] && <Image src="/monogram-beige.svg" alt="" width={60} height={60} style={{ position: 'absolute', top: '16px', left: '16px', width: '44px', height: '44px', opacity: 0.12, pointerEvents: 'none', zIndex: 1 }} />}
              {imgs.length > 1 && (
                <>
                  <button type="button" className="gal-freccia" aria-label={locale === 'it' ? 'Foto precedente' : 'Previous photo'} onClick={() => vaiA(activeImg - 1)} style={{ left: '12px' }}>‹</button>
                  <button type="button" className="gal-freccia" aria-label={locale === 'it' ? 'Foto successiva' : 'Next photo'} onClick={() => vaiA(activeImg + 1)} style={{ right: '12px' }}>›</button>
                  <span style={{ position: 'absolute', bottom: '12px', left: '50%', transform: 'translateX(-50%)', zIndex: 2, fontFamily: 'Inter, sans-serif', fontSize: '10.5px', letterSpacing: '0.12em', color: '#3a2e2b', background: 'rgba(241,234,228,0.88)', padding: '0.3rem 0.65rem', borderRadius: '100px' }}>{activeImg + 1} / {imgs.length}</span>
                </>
              )}
            </div>
            {imgs.length > 1 && (
              <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '4px' }}>
                {imgs.map((img, i) => (
                  <button key={i} onClick={() => setActiveImg(i)} style={{ width: '56px', height: '70px', borderRadius: '2px', border: 'none', background: img ? `url(${img}) ${metaDi(prodotto.foto_meta, img)?.x ?? 50}% ${metaDi(prodotto.foto_meta, img)?.y ?? 50}%/cover` : '#e8d2c3', cursor: 'pointer', padding: 0, flexShrink: 0, outline: i === activeImg ? '1.5px solid #3a2e2b' : '1.5px solid transparent', outlineOffset: '2px', opacity: i === activeImg ? 1 : 0.6 }} />
                ))}
              </div>
            )}
          </div>

          {/* RIGHT */}
          <div className="prod-info" style={{ position: 'sticky', top: '80px' }}>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '10px', letterSpacing: '0.2em', color: '#c1a99a', margin: '0 0 0.75rem' }}>{(inLingua(locale, prodotto.sezioni?.nome, prodotto.sezioni?.nome_it) || prodotto.categoria)?.toUpperCase()}</p>
            <h1 style={{ fontFamily: 'Inter, sans-serif', fontSize: 'clamp(1.4rem, 2.5vw, 2.2rem)', fontWeight: 300, color: '#3a2e2b', margin: '0 0 0.75rem', letterSpacing: '0.03em' }}>{nomeL}</h1>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '22px', fontWeight: 400, color: '#3a2e2b', margin: '0 0 1.5rem', transition: 'all 0.3s ease' }}>€ {prezzo.toFixed(2)}</p>

            <div style={{ height: '1px', background: 'rgba(193,169,154,0.3)', marginBottom: '1.5rem' }} />

            {/* Colori */}
            {colori.length > 0 && (
              <div style={{ marginBottom: '1.5rem' }}>
                <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '10px', letterSpacing: '0.16em', color: '#3a2e2b', margin: '0 0 0.75rem', fontWeight: 500 }}>
                  {colorLabel} — <span style={{ color: '#5d4d42', fontWeight: 400 }}>{nomeColore(selectedColore)}</span>
                </p>
                <div style={{ display: 'flex', gap: conCampioni ? '0.75rem' : '0.5rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
                  {conCampioni ? colori.map(colore => {
                    const scelto = selectedColore?.id === colore.id
                    return (
                      <button key={colore.id} onClick={() => setSelectedColore(colore)} aria-pressed={scelto} title={nomeColore(colore)}
                        style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', width: '84px', textAlign: 'left', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', alignSelf: 'flex-start' }}>
                        <span style={{ display: 'block', height: '46px', borderRadius: '4px', background: colore.hex || 'linear-gradient(135deg, #e8d2c3, #c1a99a)', border: '1px solid rgba(58,46,43,0.12)', outline: scelto ? '1.5px solid #3a2e2b' : '1.5px solid transparent', outlineOffset: '3px', transition: 'outline-color 0.2s' }} />
                        <span style={{ display: 'block', fontFamily: 'Inter, sans-serif', fontSize: '11px', color: '#3a2e2b', marginTop: '0.55rem', fontWeight: scelto ? 500 : 400, lineHeight: 1.3 }}>{nomeColore(colore)}</span>
                      </button>
                    )
                  }) : colori.map(colore => (
                    <button key={colore.id} onClick={() => setSelectedColore(colore)} style={{ padding: '0.45rem 0.875rem', borderRadius: '1px', cursor: 'pointer', fontFamily: 'Inter, sans-serif', fontSize: '11px', letterSpacing: '0.1em', background: selectedColore?.id === colore.id ? '#3a2e2b' : 'transparent', color: selectedColore?.id === colore.id ? '#f1eae4' : '#3a2e2b', border: '1px solid', borderColor: selectedColore?.id === colore.id ? '#3a2e2b' : 'rgba(193,169,154,0.5)', transition: 'all 0.2s' }}>
                      {nomeColore(colore)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Taglie */}
            {taglieDisponibili.length > 0 && (
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '10px', letterSpacing: '0.16em', color: '#3a2e2b', margin: 0, fontWeight: 500 }}>{sizeLabel}</p>
                  {prodotto.tabella_taglie && (
                    <button type="button" onClick={() => setGuidaAperta(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Inter, sans-serif', fontSize: '10px', letterSpacing: '0.12em', color: '#8a7a70', padding: 0, textDecoration: 'underline', textUnderlineOffset: '3px' }}>{sizeGuide}</button>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {taglieDisponibili.map(variante => {
                    const esaurito = variante.stock === 0
                    return (
                      <button key={variante.id} onClick={() => !esaurito && setSelectedTaglia(variante.taglia)} style={{ width: '48px', height: '48px', borderRadius: '1px', cursor: esaurito ? 'not-allowed' : 'pointer', fontFamily: 'Inter, sans-serif', fontSize: '12px', background: selectedTaglia === variante.taglia ? '#3a2e2b' : 'transparent', color: esaurito ? 'rgba(193,169,154,0.4)' : selectedTaglia === variante.taglia ? '#f1eae4' : '#3a2e2b', border: '1px solid', borderColor: selectedTaglia === variante.taglia ? '#3a2e2b' : esaurito ? 'rgba(193,169,154,0.2)' : 'rgba(193,169,154,0.5)', transition: 'all 0.2s', textDecoration: esaurito ? 'line-through' : 'none' }}>
                        {variante.taglia}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* CTA */}
            <button onClick={handleAggiungi} disabled={COMING_SOON || !selectedTaglia || !inStock} style={{ width: '100%', padding: '1rem', borderRadius: '1px', cursor: (!selectedTaglia || !inStock) ? 'not-allowed' : 'pointer', fontFamily: 'Inter, sans-serif', fontSize: '11px', letterSpacing: '0.18em', fontWeight: 500, background: added ? '#c1a99a' : (!selectedTaglia || !inStock) ? 'rgba(58,46,43,0.15)' : '#3a2e2b', color: (!selectedTaglia || !inStock) ? '#c1a99a' : '#f1eae4', border: 'none', transition: 'background 0.3s', marginBottom: '1rem' }}>
              {COMING_SOON ? 'COMING SOON' : added ? addedText : !inStock ? outOfStock : !selectedTaglia ? selectSize : addToCart}
            </button>

            {descrL && (
              <>
                <div style={{ height: '1px', background: 'rgba(193,169,154,0.3)', margin: '1.5rem 0' }} />
                <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '13px', lineHeight: 1.8, color: '#5d4d42', margin: 0 }}>{descrL}</p>
              </>
            )}

            {(composizioneL || prodotto.cura || icone.length > 0 || prodotto.paese_origine || prodotto.produttore) && (
              <>
                <div style={{ height: '1px', background: 'rgba(193,169,154,0.3)', margin: '1.5rem 0' }} />
                <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '0.55rem 1.25rem', fontFamily: 'Inter, sans-serif', fontSize: '12px', lineHeight: 1.7, color: '#5d4d42' }}>
                  {composizioneL && (<><dt style={{ letterSpacing: '0.12em', fontSize: '10px', color: '#3a2e2b', fontWeight: 500, paddingTop: '2px' }}>{locale === 'it' ? 'COMPOSIZIONE' : 'COMPOSITION'}</dt><dd style={{ margin: 0 }}>{composizioneL}</dd></>)}
                  {(icone.length > 0 || prodotto.cura) && (<><dt style={{ letterSpacing: '0.12em', fontSize: '10px', color: '#3a2e2b', fontWeight: 500, paddingTop: '2px' }}>{locale === 'it' ? 'CURA' : 'CARE'}</dt><dd style={{ margin: 0 }}>
                    {icone.length > 0 ? (
                      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexWrap: 'wrap', gap: '0.9rem 1rem' }}>
                        {icone.map(c => (
                          <li key={c} title={ETICHETTE_CURA[c][locale]} style={{ width: '64px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '0.35rem', color: '#3a2e2b' }}>
                            <IconaCura codice={c} size={30} />
                            <span style={{ fontSize: '9.5px', lineHeight: 1.3, color: '#5d4d42' }}>{ETICHETTE_CURA[c][locale]}</span>
                          </li>
                        ))}
                      </ul>
                    ) : prodotto.cura}
                  </dd></>)}
                  {prodotto.paese_origine && (<><dt style={{ letterSpacing: '0.12em', fontSize: '10px', color: '#3a2e2b', fontWeight: 500, paddingTop: '2px' }}>{locale === 'it' ? 'ORIGINE' : 'ORIGIN'}</dt><dd style={{ margin: 0 }}>{prodotto.paese_origine}</dd></>)}
                  {prodotto.produttore && (<><dt style={{ letterSpacing: '0.12em', fontSize: '10px', color: '#3a2e2b', fontWeight: 500, paddingTop: '2px' }}>{locale === 'it' ? 'PRODUTTORE' : 'MANUFACTURER'}</dt><dd style={{ margin: 0 }}>{prodotto.produttore}</dd></>)}
                </dl>
              </>
            )}

            <div style={{ height: '1px', background: 'rgba(193,169,154,0.3)', margin: '1.5rem 0 1.1rem' }} />
            <Link href={`/${locale}/filiera`} style={{ fontFamily: 'Inter, sans-serif', fontSize: '11px', letterSpacing: '0.14em', color: '#5d4d42', textDecoration: 'none', borderBottom: '1px solid rgba(93,77,66,0.4)', paddingBottom: '3px' }}>
              {locale === 'it' ? 'MADE IN ITALY · SCOPRI LA FILIERA →' : 'MADE IN ITALY · DISCOVER THE SUPPLY CHAIN →'}
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        .gal-freccia { position: absolute; top: 50%; transform: translateY(-50%); z-index: 2; width: 38px; height: 38px; border-radius: 50%; border: none; cursor: pointer;
          background: rgba(241,234,228,0.88); color: #3a2e2b; font-size: 22px; line-height: 1; display: flex; align-items: center; justify-content: center; padding: 0 0 3px;
          box-shadow: 0 2px 10px rgba(58,46,43,0.12); transition: background 0.2s, transform 0.2s; }
        .gal-freccia:hover { background: #f1eae4; transform: translateY(-50%) scale(1.06); }
        @media (max-width: 767px) {
          .prod-layout { grid-template-columns: 1fr !important; gap: 1.5rem !important; }
          .prod-info { position: static !important; }
          .prod-gallery { width: 100% !important; }
        }
      `}</style>
      {guidaAperta && prodotto.tabella_taglie && (
        <div role="dialog" aria-modal="true" aria-label={sizeGuide} onClick={() => setGuidaAperta(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(30,22,20,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.25rem' }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#f1eae4', borderRadius: '8px', maxWidth: '760px', width: '100%', maxHeight: '90vh', overflow: 'auto', padding: '1.5rem', position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '11px', letterSpacing: '0.16em', fontWeight: 500, color: '#3a2e2b', margin: 0 }}>{sizeGuide.toUpperCase()}</p>
              <button type="button" onClick={() => setGuidaAperta(false)} aria-label={locale === 'it' ? 'Chiudi' : 'Close'} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '22px', lineHeight: 1, color: '#3a2e2b', padding: '0 0.25rem' }}>×</button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={prodotto.tabella_taglie} alt={`${sizeGuide} — ${prodotto.nome}`} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: '4px', background: '#fff' }} />
          </div>
        </div>
      )}
    </main>
  )
}
