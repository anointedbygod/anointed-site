-- 09/12/2026 (già eseguito su Supabase): testi italiani, simboli di cura, inquadratura foto, campioni colore, nomi categoria IT.
alter table public.prodotti
  add column if not exists nome_it text,
  add column if not exists descrizione_it text,
  add column if not exists composizione_it text,
  add column if not exists cura_icone text[],
  add column if not exists foto_meta jsonb not null default '{}'::jsonb;
alter table public.sezioni add column if not exists nome_it text;
alter table public.colori_prodotto add column if not exists nome_it text, add column if not exists hex text;
