# Pisi

Beležke v slogu OneNote (Beležka → Sekcija → Stran, urejevalnik Tiptap) in ob njih še Kešiii
(gospodinjstvo: kje je kaj shranjeno), Nabava, Projekti, iskanje, značke in koš.
Next.js 16 (App Router) + React 19 + TypeScript + Tailwind v4 + `@supabase/ssr`.

## Ukazi

- `npm run dev`: dev strežnik na portu **3001**. `npm run build`, `npm run lint`.
- Deploy: Vercel (`https://pisi-omega.vercel.app/`).

## Produkcijski strežnik na tem računalniku

Opravilo Task Schedulerja **"Pisi produkcija"** ob prijavi v Windows zažene
`scripts/start-prod.ps1`: ta naredi `npm run build`, če je koda novejša od builda, in zažene
`next start` na portu **3001** (dnevnik `scripts/start-prod.log`). Ko teče, je port 3001 zaseden,
zato se `npm run dev` ne more zagnati. Po spremembi kode ga ustavi in znova poženi
(`Start-ScheduledTask "Pisi produkcija"`), sicer teče stara koda.

## Struktura

- `src/app/(app)/…`: strani za prijavljene (`belezke`, `kesiii`, `nabava`, `projekti`, `iskanje`,
  `znacke`, `kos`, `nastavitve`); `login`, `registracija` sta zunaj.
- `src/actions/`: server actions. `src/lib/data/`: branje iz baze. `src/lib/supabase/`: klienti
  (`client.ts`, `server.ts`, `middleware.ts`). `src/proxy.ts`: osveževanje seje (Next 16 proxy).

## Supabase

- Skupni projekt `abjnxhfxjolwwxlckkje`. Tabele imajo predpono `pisi_` (`pisi_notebooks`,
  `pisi_sections`, `pisi_pages`, `pisi_kesiii_*`, `pisi_nabava_items`, `pisi_projects` …).
- Tabele `pisi_vzlet_*` uporablja aplikacija **Vzlet**; sprožilci sinhronizirajo Nabavo in
  Projekte z Vzletovimi opravili. Pri spremembah teh tabel preveri tudi Vzlet.
- Migracije: `supabase/migrations/NNNN_*.sql` (oštevilčeno, nova = naslednja številka), uporabi
  jih prek Supabase MCP.
- Kešiii akcije (`pisi_kesiii_ensure_household`, `_join`, `_leave`, `_new_code`) so RPC funkcije
  `SECURITY DEFINER`, ki jih lahko kliče samo prijavljen uporabnik.
