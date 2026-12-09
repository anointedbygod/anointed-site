-- Immagine della card della categoria nella sezione Collections della home (caricata da admin > Sezioni).
alter table public.sezioni add column if not exists immagine text;
