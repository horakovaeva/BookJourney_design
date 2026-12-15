import meta from '../../data/goodbooks-meta.json';
import { formatNumber } from '../../lib/format';
import ColumnChart from '../../components/data/ColumnChart';
import PageHead from '../../components/data/PageHead';

const pipeline = [
  { title: 'Stažení', text: 'Otevřená datová sada goodbooks-10k: 10 000 nejoblíbenějších knih a 6 milionů hodnocení od 53 tisíc čtenářů.' },
  { title: 'Čištění', text: 'Z názvů oddělíme sérii a díl, doplníme ISBN o úvodní nuly a vynecháme zástupné obrázky „bez obálky“.' },
  { title: 'Žánry', text: 'Z 34 000 čtenářských štítků vybereme ty žánrové a sloučíme je do 14 žánrů. Hlavní žánr je štítek s nejvíc hlasy.' },
  { title: 'Doporučení', text: 'Z 6 milionů hodnocení zjistíme, které knihy dali 4–5 ★ stejní čtenáři (Jaccardův index).' },
  { title: 'Aplikace', text: 'Data se načtou až při otevření sekce Knihy v číslech. Žebříčky a grafy se počítají přímo v aplikaci.' },
];

export default function AboutDataPage() {
  return (
    <>
      <PageHead title="O datech" crumbs={[{ to: '/data/o-datech', label: 'O datech' }]}
        intro="Odkud čísla pocházejí, jak jsme je zpracovali a na co si dát pozor." />

      <div className="data-grid">
        <section className="panel">
          <h2 className="panel-subtitle mb-3">Zdroj</h2>
          <p className="copy mt-0">
            Datová sada <strong>goodbooks-10k</strong> (Zygmunt Zając, zveřejněná na GitHubu a Kaggle) obsahuje
            10 000 nejhodnocenějších knih ze sociální sítě Goodreads, {formatNumber(meta.ratings)} hodnocení
            od {formatNumber(meta.readers)} čtenářů a štítky, které čtenáři knihám dávají.
          </p>
          <p className="copy">
            Licence: <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.cs" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>.
            Zdroj: <a href="https://github.com/zygmuntz/goodbooks-10k" target="_blank" rel="noopener noreferrer">github.com/zygmuntz/goodbooks-10k</a>.
          </p>
          <p className="copy">
            Popisy knih, témata a záložní obálky doplňuje za běhu veřejné
            <a href="https://openlibrary.org/developers/api" target="_blank" rel="noopener noreferrer"> Open Library API</a>.
          </p>
        </section>

        <section className="panel">
          <h2 className="panel-subtitle mb-2">Kolik knih čtenáři ohodnotili</h2>
          <p className="panel-note mb-4">Čtenáři ve vzorku podle počtu hodnocení. Polovina jich ohodnotila víc než {meta.medianPerReader} knih.</p>
          <ColumnChart title="Počet čtenářů podle počtu ohodnocených knih" columns={meta.readerBuckets.map((count, i) => ({
            key: i,
            label: i === 8 ? '200+' : `${i * 25}`,
            value: count,
            detail: `${i === 8 ? '200 a víc' : `${i * 25}–${i * 25 + 24}`} hodnocení: ${formatNumber(count)} čtenářů`,
          }))} />
        </section>

        <section className="panel data-grid__wide">
          <h2 className="panel-subtitle mb-4">Jak jsme data zpracovali</h2>
          <ol className="pipeline list-unstyled mb-0">
            {pipeline.map((step, i) => (
              <li key={step.title}>
                <span className="pipeline__num">{i + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
          <p className="panel-note mt-4">Skript na zpracování je v projektu: <code>scripts/build-dataset.mjs</code>.</p>
        </section>

        <section className="panel panel--lilac data-grid__wide">
          <h2 className="panel-subtitle mb-3">Na co si dát pozor</h2>
          <ul className="insights list-unstyled mb-0">
            <li>Goodreads používají hlavně anglicky mluvící čtenáři, proto jsou názvy anglicky a české knihy skoro chybí.</li>
            <li>Data jsou z roku 2017. Novější knihy v nich nenajdeš.</li>
            <li>Mezi uživateli převažují mladší čtenáři a čtenářky, takže young adult a romantika jsou silnější než v knihovnách.</li>
            <li>Žánr určují štítky čtenářů, ne nakladatel. Jedna kniha může mít víc žánrů, počítáme ten nejčastější.</li>
          </ul>
        </section>
      </div>
    </>
  );
}
