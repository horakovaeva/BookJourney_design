import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import meta from '../../data/goodbooks-meta.json';
import type { GenreSlug } from '../../lib/dataset';
import { decadeLabel, genreInfo, hateShare, rank, summarizeAuthors, summarizeDecades, summarizeGenres } from '../../lib/dataset';
import { formatCompact, formatNumber, formatPercent, formatRating } from '../../lib/format';
import BookRow from '../../components/data/BookRow';
import ColumnChart from '../../components/data/ColumnChart';
import GenreBars from '../../components/data/GenreBars';
import SearchBox from '../../components/data/SearchBox';
import StarChart from '../../components/data/StarChart';
import Icon from '../../components/Icon';
import type { IconName } from '../../components/Icon';
import { useData } from './DataLayout';

const tools: { to: string; icon: IconName; title: string; text: string; tint: string }[] = [
  { to: '/data/doporuc', icon: 'spark', title: 'Doporuč mi knihu', text: 'Tři otázky a data vyberou knihy přesně pro tebe.', tint: 'sun' },
  { to: '/data/porovnat', icon: 'swap', title: 'Porovnej dvě knihy', text: 'Hodnocení, popularita a čtenáři vedle sebe.', tint: 'lilac' },
  { to: '/data/moje', icon: 'heart', title: 'Moje čtení', text: 'Označ přečtené knihy a podívej se na svůj čtenářský profil.', tint: 'mint' },
];

export default function DataHomePage() {
  const { books } = useData();

  const summary = useMemo(() => {
    const genres = summarizeGenres(books);
    const decades = summarizeDecades(books);
    const authors = summarizeAuthors(books);
    const allRatings = books.reduce((sum, b) => sum + b.ratings, 0);
    const inSeries = books.filter(b => b.series).length;
    const bestGenre = genres.filter(g => g.count >= 100).sort((a, b) => b.avgRating - a.avgRating)[0];
    const newest = decades.filter(d => d.key >= 2000).reduce((sum, d) => sum + d.count, 0);
    const divisive = rank(books, 'rozporuplne')[0];
    const topAuthor = [...authors].sort((a, b) => b.count - a.count)[0];
    return { genres, decades, authors, allRatings, inSeries, bestGenre, newest, divisive, topAuthor };
  }, [books]);

  const sampleLove = ((meta.stars[3] + meta.stars[4]) / meta.ratings) * 100;

  return (
    <>
      <header className="data-hero">
        <div>
          <span className="season__eyebrow">OTEVŘENÁ DATA · GOODBOOKS-10K</span>
          <h1>Knihy v číslech</h1>
          <p>
            Co čtenáři opravdu čtou a jak to hodnotí? Prozkoumej {formatNumber(books.length)} nejhodnocenějších knih
            z Goodreads a {formatCompact(meta.ratings)} hodnocení od {formatNumber(meta.readers)} čtenářů.
          </p>
        </div>
        <SearchBox />
      </header>

      <div className="data-kpis">
        <div className="stat"><span className="stat__icon tint-lilac"><Icon name="book" size="md" /></span>
          <div className="min-w-0"><p className="stat__value">{formatNumber(books.length)}</p><p className="stat__label">knih v datové sadě</p></div></div>
        <div className="stat"><span className="stat__icon tint-sun"><Icon name="spark" size="md" /></span>
          <div className="min-w-0"><p className="stat__value">{formatCompact(summary.allRatings)}</p><p className="stat__label">hodnocení na Goodreads</p></div></div>
        <div className="stat"><span className="stat__icon tint-mint"><Icon name="user" size="md" /></span>
          <div className="min-w-0"><p className="stat__value">{formatNumber(summary.authors.length)}</p><p className="stat__label">autorů a autorek</p></div></div>
      </div>

      <div className="data-grid">
        <section className="panel">
          <div className="reading__card-head">
            <h2 className="panel-subtitle">Jak čtenáři hodnotí</h2>
            <span className="chip">{formatCompact(meta.ratings)} hodnocení</span>
          </div>
          <StarChart stars={meta.stars} title="Rozložení všech hodnocení ve vzorku" />
          <p className="panel-note mt-3">
            Čtenáři jsou laskaví: {formatPercent(sampleLove)} hodnocení má 4 nebo 5 hvězdiček.
            Průměrný čtenář ve vzorku ohodnotil {meta.medianPerReader} knih.
          </p>
        </section>

        <section className="panel">
          <div className="reading__card-head">
            <h2 className="panel-subtitle">Nejčastější žánry</h2>
            <Link to="/data/zanry" className="more-link">Všechny žánry<Icon name="arrow" size="sm" /></Link>
          </div>
          <GenreBars unit="knih" items={summary.genres.slice(0, 7).map(g => ({
            genre: g.key as GenreSlug, value: g.count, label: formatNumber(g.count),
          }))} />
        </section>

        <section className="panel data-grid__wide">
          <div className="reading__card-head">
            <h2 className="panel-subtitle">Kdy čtené knihy vznikly</h2>
            <Link to="/data/casova-osa" className="more-link">Časová osa<Icon name="arrow" size="sm" /></Link>
          </div>
          <ColumnChart
            title="Počet knih podle desetiletí vydání"
            highlight={2000}
            columns={summary.decades.map(d => ({
              key: d.key,
              label: d.key < 1900 ? '<1900' : `${String(d.key).slice(2)}.`,
              value: d.count,
              detail: `${decadeLabel(d.key)}: ${formatNumber(d.count)} knih`,
              to: `/data/casova-osa/${d.key}`,
            }))}
          />
          <p className="panel-note mt-3">
            {formatPercent((summary.newest / books.length) * 100)} knih vyšlo po roce 2000. Čteme hlavně současnou literaturu.
          </p>
        </section>

        <section className="panel">
          <div className="reading__card-head">
            <h2 className="panel-subtitle">Nejčtenější knihy</h2>
            <Link to="/data/zebricky/nejoblibenejsi" className="more-link">Žebříčky<Icon name="arrow" size="sm" /></Link>
          </div>
          <ol className="book-list list-unstyled mb-0">
            {rank(books, 'nejoblibenejsi').slice(0, 5).map((book, i) => <BookRow key={book.id} book={book} place={i + 1} />)}
          </ol>
        </section>

        <section className="panel panel--lilac">
          <h2 className="panel-subtitle">Co z dat vyplývá</h2>
          <ul className="insights list-unstyled mb-0">
            <li><strong>{formatPercent((summary.inSeries / books.length) * 100)}</strong> knih je součástí série. Čtenáři rádi zůstávají ve známém světě.</li>
            {summary.bestGenre && (
              <li><strong>{genreInfo[summary.bestGenre.key as GenreSlug].name}</strong> má nejlepší průměrné hodnocení ({formatRating(summary.bestGenre.avgRating)} ★) ze žánrů se stovkou knih a víc.</li>
            )}
            <li><strong>{formatCompact(rank(books, 'nejoblibenejsi')[0].ratings)}</strong> hodnocení má nejčtenější kniha, {rank(books, 'nejoblibenejsi')[0].title}.</li>
            <li>Nejvíc rozděluje <Link to={`/data/kniha/${summary.divisive.id}`}><strong>{summary.divisive.title}</strong></Link>: {formatPercent(hateShare(summary.divisive))} čtenářů jí dalo jen 1–2 ★.</li>
            <li>Nejvíc knih v datech má <Link to={`/data/autori/${summary.topAuthor.slug}`}><strong>{summary.topAuthor.key}</strong></Link> ({summary.topAuthor.count}).</li>
          </ul>
        </section>
      </div>

      <section className="data-tools">
        {tools.map(tool => (
          <Link key={tool.to} to={tool.to} className="data-tool">
            <span className={`fact__icon tint-${tool.tint}`}><Icon name={tool.icon} /></span>
            <h3>{tool.title}</h3>
            <p>{tool.text}</p>
          </Link>
        ))}
      </section>
    </>
  );
}
