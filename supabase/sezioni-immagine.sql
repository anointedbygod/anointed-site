-- Immagine della card della categoria nella sezione Collections della home (caricata da admin > Sezioni).
alter table public.sezioni add column if not exists immagine text;
-- 09/12/2026 (già eseguito): punto di fuoco della foto della card (trascinato nell'anteprima dell'admin)
alter table public.sezioni add column if not exists immagine_x real not null default 50, add column if not exists immagine_y real not null default 50;
