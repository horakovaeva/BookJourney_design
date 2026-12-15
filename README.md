# BookJourney

Webová aplikace pro sdílení, půjčování a darování knih mezi čtenáři. Sekce **Knihy v číslech**
převádí otevřenou datovou sadu [goodbooks-10k](https://github.com/zygmuntz/goodbooks-10k)
(10 000 knih, 6 milionů hodnocení od 53 424 čtenářů, licence CC BY-SA 4.0) na žebříčky, grafy,
doporučení a osobní čtenářský profil. Popisy knih a záložní obálky doplňuje
[Open Library API](https://openlibrary.org/developers/api).

Seznam všech 39 obrazovek a jejich propojení: [`docs/obrazovky.md`](docs/obrazovky.md).

Postavená na **React 19 + Vite**, vzhled řeší **Bootstrap 5** (kompilovaný ze SCSS) a vlastní styly.

## Spuštění

```bash
npm install
npm run dev       # vývojový server
npm run build     # produkční build do dist/
npm run preview   # spuštění hotového buildu
npm test          # testy (Vitest + Testing Library)
```

Ukázkový účet: `ctenar` / `Knihy123!`, nebo si v aplikaci zaregistruj vlastní.

Technická dokumentace je v [`docs/Dokumentace_Book_Journey.pdf`](docs/Dokumentace_Book_Journey.pdf).

## Data

Aplikace používá hotový soubor `public/data/goodbooks.json` (stáhne se až při otevření sekce
Knihy v číslech). Když ho chceš vyrobit znovu z původních CSV:

```bash
# do složky data-raw/ stáhni books.csv, book_tags.csv, tags.csv a ratings.csv
# z https://github.com/zygmuntz/goodbooks-10k
node scripts/build-dataset.mjs
```

Skript oddělí z názvů sérii, sloučí štítky čtenářů do 14 žánrů a z 6 milionů hodnocení
spočítá pro každou knihu 6 knih, které mají rádi stejní čtenáři (Jaccardův index).

## Struktura

```
src/
  components/     hlavička, patička, karty knih, obálky, ikony
    modals/       přihlášení, nabídka knihy, potvrzení žádosti, info okna
  pages/          jednotlivé stránky (úvod, katalog, detail knihy, …)
    data/         sekce Knihy v číslech (přehled, žebříčky, žánry, autoři, časová osa, …)
  context/        stav aplikace (uživatel, oblíbené, žádosti, hlášky, modální okno)
  data/           knihy a ukázková čísla komunity
  lib/            localStorage, validace, kontrola dat, hashování hesla, Open Library API, formátování
    dataset.ts    výpočty nad datovou sadou (žebříčky, souhrny, hledání, doporučení)
  styles/
    _variables.scss   barvy a nastavení Bootstrapu
    _mixins.scss      typografie a pomocné mixiny
    components/       styly komponent
    pages/            styly stránek
```

## Poznámky

- Bootstrap se importuje po částech v `styles/main.scss`. Zlomy jsou upravené
  (sm 640, md 800, lg 1024 px), aby layout odpovídal návrhu.
- Data (účet, oblíbené, žádosti, nabídky) se ukládají do `localStorage` a při načtení se
  kontroluje jejich tvar. Heslo registrovaného účtu se ukládá jen jako SHA-256 otisk se solí.
- Každá kniha má v `books.json` pole `isbn`. Podle něj se z Open Library načítá obálka
  a na detailu knihy údaje o vydání (nakladatel, rok, počet stran). Když Open Library
  vydání nezná, zobrazí se náhradní obálka v barvě knihy a hláška místo údajů.
- Skládací displeje: `styles/pages/_foldable.scss`. Ukázka na běžném monitoru: přidej
  `?skladaci=1` do adresy.
- Routování používá `HashRouter`, takže build funguje na jakémkoli statickém hostingu.
