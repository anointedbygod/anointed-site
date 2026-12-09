'use client'
import { inLingua } from '@/lib/lingua'
import { COMING_SOON } from '@/lib/config'
import Link from 'next/link'
import Image from 'next/image'
import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { datiVenditore } from '@/lib/azienda'
import BloccoLoghiUE from '@/components/BloccoLoghiUE'
import { TESTI_PROGETTO_UE } from '@/lib/progetto-ue'

const TR = {
  en: { collections: 'Collections', info: 'Info', tagline: 'Chosen. Set apart. Appointed.', copy: '© 2026 Anointed. All rights reserved.', funded: 'PROJECT FUNDED BY', links: { story: 'About Us', supply: 'Our Supply Chain', world: 'Anointed World', privacy: 'Privacy Policy', terms: 'Terms of Sale', returns: 'Returns', contact: 'Contact' }, cookies: 'Cookie preferences' },
  it: { collections: 'Collezioni', info: 'Info', tagline: 'Scelta. Messa da parte. Nominata.', copy: '© 2026 Anointed. Tutti i diritti riservati.', funded: 'PROGETTO FINANZIATO DA', links: { story: 'Chi Siamo', supply: 'La Filiera', world: 'Anointed World', privacy: 'Privacy Policy', terms: 'Condizioni di Vendita', returns: 'Resi', contact: 'Contatti' }, cookies: 'Preferenze cookie' },
}

interface Sezione { nome: string; slug: string }

// Sito di IBH: inserire l'URL per rendere "IBH" cliccabile nel footer
const IBH_URL = ''

export default function Footer() {
  const pathname = usePathname()
  const locale = (pathname.startsWith('/it') ? 'it' : 'en') as 'en'|'it'
  const t = TR[locale]
  const [sezioni, setSezioni] = useState<Sezione[]>([])

  useEffect(() => {
    fetch('/api/sezioni')
      .then(r => r.json())
      .then(data => setSezioni(Array.isArray(data) ? data.map((s: any) => ({ nome: inLingua(locale, s.nome, s.nome_it), slug: s.slug })) : []))
      .catch(() => {})
  }, [locale])

  return (
    <footer style={{ background: '#3a2e2b' }}>
      <div style={{ padding: '3.5rem 1.5rem 0', maxWidth: '1200px', margin: '0 auto' }}>
        <div className="footer-grid" style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'start', gap: '2rem' }}>

          <div>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '10px', letterSpacing: '0.18em', color: 'rgba(241,234,228,0.3)', margin: '0 0 1.25rem' }}>{t.collections.toUpperCase()}</p>
            {COMING_SOON && <span style={{ display: 'block', fontFamily: 'Inter, sans-serif', fontSize: '12px', letterSpacing: '0.1em', color: 'rgba(241,234,228,0.4)' }}>COMING SOON</span>}
            {!COMING_SOON && sezioni.map(sez => (
              <Link key={sez.slug} href={`/${locale}/prodotti?cat=${sez.slug}`} style={{ display: 'block', fontFamily: 'Inter, sans-serif', fontSize: '12px', letterSpacing: '0.1em', color: 'rgba(241,234,228,0.55)', textDecoration: 'none', marginBottom: '0.6rem', transition: 'color 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.color = '#c1a99a'}
                onMouseLeave={e => e.currentTarget.style.color = 'rgba(241,234,228,0.55)'}>
                {sez.nome}
              </Link>
            ))}
          </div>

          <div style={{ textAlign: 'center' }}>
            <Link href={`/${locale}`} style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
              <Image src="/logo-beige.svg" alt="ANOINTED" width={140} height={32} style={{ height: '28px', width: 'auto' }} />
            </Link>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '9px', letterSpacing: '0.14em', color: 'rgba(193,169,154,0.4)', margin: '0.75rem 0 0' }}>{t.tagline}</p>
          </div>

          <div style={{ textAlign: 'right' }}>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '10px', letterSpacing: '0.18em', color: 'rgba(241,234,228,0.3)', margin: '0 0 1.25rem' }}>{t.info.toUpperCase()}</p>
            {[
              { label: t.links.story, href: `/${locale}/storia` },
              { label: t.links.supply, href: `/${locale}/filiera` },
              { label: t.links.world, href: `/${locale}/anointed-world` },
              { label: t.links.privacy, href: `/${locale}/privacy` },
              { label: t.links.terms, href: `/${locale}/condizioni` },
              { label: t.links.returns, href: `/${locale}/resi` },
              { label: t.links.contact, href: `/${locale}/contatti` },
            ].map(l => (
              <Link key={l.href} href={l.href} style={{ display: 'block', fontFamily: 'Inter, sans-serif', fontSize: '12px', letterSpacing: '0.1em', color: 'rgba(241,234,228,0.55)', textDecoration: 'none', marginBottom: '0.6rem', transition: 'color 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.color = '#c1a99a'}
                onMouseLeave={e => e.currentTarget.style.color = 'rgba(241,234,228,0.55)'}>
                {l.label}
              </Link>
            ))}
            <a href="#" className="iubenda-cs-preferences-link" style={{ display: 'block', fontFamily: 'Inter, sans-serif', fontSize: '12px', letterSpacing: '0.1em', color: 'rgba(241,234,228,0.55)', textDecoration: 'none', marginBottom: '0.6rem' }}>{t.cookies}</a>
          </div>
        </div>

        {/* Dati del venditore (obbligatori: P.IVA, sede, REA/capitale se societa') */}
        {datiVenditore().length > 0 && (
          <p style={{ borderTop: '1px solid rgba(241,234,228,0.08)', marginTop: '3rem', paddingTop: '1.25rem', fontFamily: 'Inter, sans-serif', fontSize: '10px', letterSpacing: '0.1em', lineHeight: 1.8, color: 'rgba(241,234,228,0.4)', textAlign: 'center', marginBottom: 0 }}>
            {datiVenditore().join(' · ')}
          </p>
        )}

        {/* Copyright + credits */}
        <div style={{ borderTop: '1px solid rgba(241,234,228,0.08)', marginTop: '1.25rem', padding: '1.25rem 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '10px', letterSpacing: '0.12em', color: 'rgba(241,234,228,0.2)', margin: 0 }}>
            {t.copy}
          </p>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: '9px', letterSpacing: '0.1em', color: 'rgba(241,234,228,0.2)', margin: 0 }}>
            Built by <span style={{ color: 'rgba(193,169,154,0.5)' }}>Nicandro Grande</span> · {IBH_URL
              ? <a href={IBH_URL} target="_blank" rel="noopener noreferrer" style={{ color: 'rgba(193,169,154,0.5)', textDecoration: 'none', letterSpacing: '0.14em' }}>IBH</a>
              : <span style={{ color: 'rgba(193,169,154,0.5)', letterSpacing: '0.14em' }}>IBH</span>}
          </p>
        </div>

        {/* Finanziamento UE: blocco loghi ufficiale + link alla descrizione del progetto (obbligo Reg. UE 2021/1060) */}
        <div style={{ borderTop: '1px solid rgba(241,234,228,0.06)', padding: '1.5rem 0 1.75rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.9rem' }}>
          <BloccoLoghiUE altezza={44} />
          <Link href={`/${locale}/progetto-cofinanziato`} style={{ fontFamily: 'Inter, sans-serif', fontSize: '11px', letterSpacing: '0.08em', color: 'rgba(241,234,228,0.55)', textDecoration: 'underline' }}>
            {TESTI_PROGETTO_UE[locale].link}
          </Link>
        </div>
      </div>

      <style>{`
        @media (max-width: 767px) {
          .footer-grid { grid-template-columns: 1fr !important; text-align: center !important; }
          .footer-grid > div:last-child { text-align: center !important; }
        }
      `}</style>
    </footer>
  )
}
