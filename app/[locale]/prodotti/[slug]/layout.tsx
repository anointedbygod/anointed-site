import { inLingua } from '@/lib/lingua'
import type { Metadata } from 'next'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { COMING_SOON } from '@/lib/config'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  const isIT = locale === 'it'
  // Prima del lancio nessun dato del prodotto esce dal sito, nemmeno nei meta tag
  if (COMING_SOON) return { title: 'ANOINTED' }

  const { data: prodotto } = await supabaseAdmin
    .from('prodotti')
    .select('nome, nome_it, descrizione, descrizione_it, immagini')
    .eq('slug', slug)
    .eq('attivo', true)
    .single()

  if (!prodotto) return { title: 'Prodotto — ANOINTED' }
  const nome = inLingua(locale, prodotto.nome, prodotto.nome_it)
  const descr = inLingua(locale, prodotto.descrizione, prodotto.descrizione_it)

  return {
    title: nome,
    description: descr || (isIT ? `Scopri ${nome} su ANOINTED.` : `Discover ${nome} on ANOINTED.`),
    openGraph: {
      title: `${nome} — ANOINTED`,
      description: descr || '',
      images: prodotto.immagini?.[0] ? [{ url: prodotto.immagini[0], width: 800, height: 1000, alt: nome }] : [],
    },
  }
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
