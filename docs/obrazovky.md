# BookJourney – seznam obrazovek

Aplikace má 39 vzájemně propojených obrazovek (stránky, stavy a modální okna).
Adresy jsou v hash tvaru, např. `index.html#/data/zanry/fantasy`.

## Výměna knih (původní část)

| # | Obrazovka | Adresa | Vede na |
|---|-----------|--------|---------|
| 1 | Domů | `#/` | Katalog, Detail knihy, Ze světa knih, Knihy v číslech, Nabídnout knihu |
| 2 | Katalog s hledáním a filtrem žánru | `#/katalog` | Detail knihy, Oblíbené |
| 3 | Prázdný katalog (nic nenalezeno) | `#/katalog?q=xyz` | Katalog |
| 4 | Oblíbené knihy | `#/oblibene` | Detail knihy |
| 5 | Detail knihy k výměně | `#/kniha/1` | Žádost o knihu, Přihlášení |
| 6 | Ze světa knih | `#/ze-sveta-knih` | Detail knihy, Katalog |
| 7 | O projektu | `#/o-projektu` | Domů |
| 8 | Profil | `#/profil` | Moje výměny |
| 9 | Moje výměny | `#/moje-vymeny` | Detail knihy |
| 10 | Přihlášení (modální okno) | ikona uživatele | Registrace, Obnova hesla |
| 11 | Registrace (modální okno) | | Přihlášení |
| 12 | Obnova hesla (modální okno) | | Přihlášení |
| 13 | Nabídnout knihu (modální okno) | tlačítko v hlavičce, detail knihy z dat | Potvrzení |
| 14 | Potvrzení žádosti o knihu (modální okno) | Detail knihy | Moje výměny |
| 15 | Kontakt, Podmínky, Komunita (modální okna) | patička | |

## Knihy v číslech (nová datová část, goodbooks-10k + Open Library API)

| # | Obrazovka | Adresa | Vede na |
|---|-----------|--------|---------|
| 16 | Načítání dat | `#/data` (první otevření) | Přehled |
| 17 | Chyba načtení dat | `#/data` (bez internetu) | Zkusit znovu |
| 18 | Přehled (dashboard) | `#/data` | všechny podstránky, Detail knihy z dat |
| 19 | Žebříčky – nejlépe hodnocené | `#/data/zebricky` | Detail knihy z dat |
| 20 | Žebříčky – nejvíc hodnocení / recenzí / nejvíc rozdělují | `#/data/zebricky/rozporuplne` | Detail knihy z dat |
| 21 | Žánry | `#/data/zanry` | Detail žánru |
| 22 | Detail žánru | `#/data/zanry/fantasy` | Žebříček žánru, Detail autora, Desetiletí |
| 23 | Autoři | `#/data/autori` | Detail autora |
| 24 | Detail autora | `#/data/autori/stephen-king` | Detail knihy z dat |
| 25 | Časová osa | `#/data/casova-osa` | Desetiletí |
| 26 | Desetiletí | `#/data/casova-osa/1950` | Sousední desetiletí, Detail knihy z dat |
| 27 | Detail knihy z dat (graf hodnocení, popis z Open Library, doporučení) | `#/data/kniha/1` | Podobné knihy, Autor, Žánr, Porovnání, Nabídnout knihu |
| 28 | Hledání s filtry | `#/data/hledat?q=harry` | Detail knihy z dat |
| 29 | Hledání bez výsledků | `#/data/hledat?q=xyzxyz` | Hledání |
| 30 | Porovnání – výběr knih | `#/data/porovnat` | Porovnání |
| 31 | Porovnání – výsledek | `#/data/porovnat?a=13&b=55` | Detail knihy z dat |
| 32 | Doporučení 1/4 – žánr | `#/data/doporuc` | krok 2 |
| 33 | Doporučení 2/4 – období | `#/data/doporuc?zanr=fantasy` | krok 3 |
| 34 | Doporučení 3/4 – nálada | `#/data/doporuc?zanr=fantasy&obdobi=nove` | výsledek |
| 35 | Doporučení 4/4 – výsledek | `#/data/doporuc?zanr=fantasy&obdobi=nove&nalada=objev` | Detail knihy z dat, Chci si přečíst |
| 36 | Moje čtení – prázdné | `#/data/moje` | Žebříčky, Doporučení |
| 37 | Moje čtení – čtenářský profil | `#/data/moje` (po označení knih) | Detail knihy z dat |
| 38 | O datech (zdroj, licence, zpracování) | `#/data/o-datech` | |
| 39 | Nenalezeno (neplatný odkaz) | `#/data/kniha/99999` | Přehled |

## Skládací displej

Když je aplikace roztažená přes oba displeje skládacího telefonu (svislý ohyb),
datová sekce se rozdělí na dva panely a nic nepadne do ohybu:

- Přehled: grafy a seznamy ve dvou sloupcích, každý na jednom displeji.
- Detail knihy: obálka a akce vlevo, čísla, graf a popis vpravo.
- Hledání: filtry vlevo, výsledky vpravo.
- Porovnání: každá kniha na svém displeji.

Při vodorovném ohybu (poloha „notebook“) je obsah nahoře a podmenu sekce se přesune
na spodní displej jako ovládací lišta.

Technicky: CSS media query `horizontal-viewport-segments: 2` / `vertical-viewport-segments: 2`
a proměnné `env(viewport-segment-*)` (soubor `src/styles/pages/_foldable.scss`).
Na běžném monitoru jde rozložení ukázat přidáním `?skladaci=1` do adresy, např.
`index.html#/data/kniha/1?skladaci=1`. V Chrome DevTools jde skládací displej
emulovat (Device toolbar → např. Surface Duo nebo Galaxy Z Fold).
