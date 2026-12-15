import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import type { DataBook } from '../../lib/dataset';
import { genreInfo, readingProfile } from '../../lib/dataset';
import { formatRating, formatYear, plural } from '../../lib/format';
import { useShelf } from '../../lib/useShelf';
import BookRow from '../../components/data/BookRow';
import GenreBars from '../../components/data/GenreBars';
import MiniStats from '../../components/data/MiniStats';
import PageHead from '../../components/data/PageHead';
import Icon from '../../components/Icon';
import { useData } from './DataLayout';

export default function MyReadingPage() {
  const { byId } = useData();
  const shelf = useShelf();
  const read = useMemo(() => shelf.read.map(id => byId.get(id)).filter((b): b is DataBook => b !== undefined), [shelf.read, byId]);
  const want = useMemo(() => shelf.want.map(id => byId.get(id)).filter((b): b is DataBook => b !== undefined), [shelf.want, byId]);
  const profile = useMemo(() => readingProfile(read), [read]);

  // doporučení: nejčastější „podobné“ knihy z přečtených, které ještě nemáš
  const next = useMemo(() => {
    const score = new Map<number, number>();
    read.forEach(book => book.similar.forEach((id, i) => {
      if (!shelf.read.includes(id)) score.set(id, (score.get(id) ?? 0) + (6 - i));
    }));
    return [...score].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id]) => byId.get(id)!).filter(Boolean);
  }, [read, shelf.read, byId]);

  return (
    <>
      <PageHead title="Moje čtení" crumbs={[{ to: '/data/moje', label: 'Moje čtení' }]}
        intro="Tvůj čtenářský profil podle knih, které si v datech označíš. Ukládá se jen v tomto prohlížeči." />

      {read.length === 0 && want.length === 0 ? (
        <div className="data-state">
          <span className="data-state__icon tint-mint"><Icon name="book" size="md" /></span>
          <h2 className="panel-title">Zatím tu nic není</h2>
          <p>Na detailu knihy klikni na „Mám přečteno“ nebo „Chci si přečíst“. Tady pak uvidíš svoje statistiky a doporučení.</p>
          <div className="d-flex flex-wrap justify-content-center gap-2 mt-4">
            <Link to="/data/zebricky/nejoblibenejsi" className="btn btn-sun">Projít nejčtenější knihy</Link>
            <Link to="/data/doporuc" className="btn btn-outline">Nechat si doporučit</Link>
          </div>
        </div>
      ) : (
        <>
          <MiniStats items={[
            { label: 'Přečteno', value: `${profile.count} ${plural(profile.count, 'kniha', 'knihy', 'knih')}` },
            { label: 'Chci si přečíst', value: String(want.length) },
            { label: 'Různých autorů', value: String(profile.authors) },
            { label: 'Průměr tvých knih', value: profile.count ? `${formatRating(profile.avgCommunity)} ★` : '–' },
          ]} />

          <div className="data-grid">
            <section className="panel">
              <h2 className="panel-subtitle mb-4">Tvoje žánry</h2>
              {profile.genres.length ? (
                <>
                  <GenreBars unit="knih" items={profile.genres.map(g => ({ genre: g.genre, value: g.count, label: String(g.count) }))} />
                  <p className="panel-note mt-3">
                    Nejvíc čteš žánr {genreInfo[profile.genres[0].genre].name.toLowerCase()}.
                    {profile.oldest !== undefined && ` Tvoje knihy pokrývají roky ${formatYear(profile.oldest)}–${formatYear(profile.newest)}.`}
                  </p>
                </>
              ) : <p className="panel-note">Označ aspoň jednu přečtenou knihu.</p>}
            </section>

            <section className="panel panel--lilac">
              <h2 className="panel-subtitle mb-2">Co číst dál</h2>
              <p className="panel-note mb-4">Knihy, které mají rádi čtenáři s podobným vkusem.</p>
              {next.length ? (
                <ol className="book-list list-unstyled mb-0">{next.map(book => <BookRow key={book.id} book={book} />)}</ol>
              ) : <p className="panel-note">Doporučení se objeví, až označíš přečtenou knihu.</p>}
            </section>

            {read.length > 0 && (
              <section className="panel">
                <h2 className="panel-subtitle mb-4">Přečteno</h2>
                <ol className="book-list list-unstyled mb-0">{read.map(book => <BookRow key={book.id} book={book} />)}</ol>
              </section>
            )}

            {want.length > 0 && (
              <section className="panel">
                <h2 className="panel-subtitle mb-4">Chci si přečíst</h2>
                <ol className="book-list list-unstyled mb-0">{want.map(book => <BookRow key={book.id} book={book} />)}</ol>
              </section>
            )}
          </div>
        </>
      )}
    </>
  );
}
