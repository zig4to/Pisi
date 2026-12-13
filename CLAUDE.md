# Pisi

Beležke v slogu OneNote (Beležka → Sekcija → Stran, urejevalnik Tiptap) in ob njih še Kešiii
(gospodinjstvo: kje je kaj shranjeno), Nabava, Projekti, Posodil sem, iskanje, značke in koš.
Next.js 16 (App Router) + React 19 + TypeScript + Tailwind v4 + `@supabase/ssr`.

## Ukazi

- `npm run dev`: dev strežnik na portu **3001**. `npm run build`, `npm run lint`.
- Deploy: Vercel (`https://pisi-omega.vercel.app/`).

## Lokalni produkcijski strežnik (izklopljen)

`scripts/start-prod.ps1` (build po potrebi + `next start` na portu 3001) in `scripts/install-autostart.ps1`
(opravilo "Pisi produkcija" ob prijavi) ostajata v repozitoriju, opravilo pa je bilo 13. 12. 2026
odstranjeno: Pisi teče na Vercelu. Ne registriraj ga znova brez izrecne zahteve.

## Struktura

- `src/app/(app)/…`: strani za prijavljene (`belezke`, `kesiii`, `nabava`, `projekti`, `posodil-sem`, `iskanje`,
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
