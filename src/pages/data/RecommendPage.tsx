import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { Mood, Preferences } from '../../lib/dataset';
import { genreInfo, genreSlugs, isGenre, mainAuthor, recommend } from '../../lib/dataset';
import { formatCompact, formatRating, formatYear } from '../../lib/format';
import { useShelf } from '../../lib/useShelf';
import DataCover from '../../components/data/DataCover';
import PageHead from '../../components/data/PageHead';
import Icon from '../../components/Icon';
import { useData } from './DataLayout';

const eras: { key: Preferences['era']; title: string; text: string }[] = [
  { key: 'nove', title: 'Novinky', text: 'Vydáno od roku 2010' },
  { key: 'moderni', title: 'Moderní', text: '1980–2009' },
  { key: 'starsi', title: 'Prověřené časem', text: 'Před rokem 1980' },
  { key: 'cokoli', title: 'Je mi to jedno', text: 'Celá historie' },
];

const moods: { key: Mood; title: string; text: string }[] = [
  { key: 'jistota', title: 'Jistota', text: 'Vysoké hodnocení od spousty čtenářů. Nemůžeš šlápnout vedle.' },
  { key: 'objev', title: 'Objev', text: 'Skvěle hodnocené, ale méně známé knihy. Něco, o čem se tolik nemluví.' },
  { key: 'klasika', title: 'Co čtou všichni', text: 'Nejčtenější tituly žánru. Ať víš, o čem se mluví.' },
];

const steps = ['Žánr', 'Období', 'Nálada', 'Výsledek'];

export default function RecommendPage() {
  const { books } = useData();
  const shelf = useShelf();
  const [params, setParams] = useSearchParams();

  const genreParam = params.get('zanr') ?? undefined;
  const genre = isGenre(genreParam) ? genreParam : undefined;
  const era = eras.find(e => e.key === params.get('obdobi'))?.key;
  const mood = moods.find(m => m.key === params.get('nalada'))?.key;
  const step = !genre ? 1 : !era ? 2 : !mood ? 3 : 4;

  const choose = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    next.set(key, value);
    setParams(next);
  };
  const back = () => {
    const next = new URLSearchParams(params);
    next.delete(step === 4 ? 'nalada' : step === 3 ? 'obdobi' : 'zanr');
    setParams(next);
  };

  const results = useMemo(
    () => (genre && era && mood ? recommend(books, { genre, era, mood }, shelf.read) : []),
    [books, genre, era, mood, shelf.read],
  );

  return (
    <>
      <PageHead title="Doporuč mi knihu" crumbs={[{ to: '/data/doporuc', label: 'Doporučení' }]}
        intro="Tři rychlé otázky. Odpovědi porovnáme s hodnoceními 10 000 knih a vybereme ty nejlepší pro tebe." />

      <ol className="wizard-steps list-unstyled" aria-label="Postup">
        {steps.map((label, i) => (
          <li key={label} className={i + 1 === step ? 'is-current' : i + 1 < step ? 'is-done' : ''} aria-current={i + 1 === step ? 'step' : undefined}>
            <span>{i + 1 < step ? '✓' : i + 1}</span>{label}
          </li>
        ))}
      </ol>

      <section className="panel wizard">
        {step === 1 && (
          <>
            <h2 className="panel-title">Na jaký žánr máš chuť?</h2>
            <div className="choice-grid">
              {genreSlugs.map(slug => (
                <button key={slug} type="button" className="choice" onClick={() => choose('zanr', slug)}>
                  <span className={`genre-card__dot tint-${genreInfo[slug].tint}`} />
                  <strong>{genreInfo[slug].name}</strong>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="panel-title">Novinka, nebo něco staršího?</h2>
            <div className="choice-grid choice-grid--wide">
              {eras.map(item => (
                <button key={item.key} type="button" className="choice" onClick={() => choose('obdobi', item.key)}>
                  <strong>{item.title}</strong><span>{item.text}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="panel-title">Jakou máš náladu?</h2>
            <div className="choice-grid choice-grid--wide">
              {moods.map(item => (
                <button key={item.key} type="button" className="choice" onClick={() => choose('nalada', item.key)}>
                  <strong>{item.title}</strong><span>{item.text}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <h2 className="panel-title">Tohle by tě mohlo bavit</h2>
            <p className="panel-note mb-4">
              {genreInfo[genre!].name} · {eras.find(e => e.key === era)!.title} · {moods.find(m => m.key === mood)!.title}
              {shelf.read.length > 0 && ' · bez knih, které máš přečtené'}
            </p>
            {results.length ? (
              <ul className="reco-list list-unstyled mb-0">
                {results.map(book => {
                  const wanted = shelf.want.includes(book.id);
                  return (
                    <li key={book.id} className="reco">
                      <Link to={`/data/kniha/${book.id}`}><DataCover book={book} /></Link>
                      <div className="min-w-0">
                        <Link to={`/data/kniha/${book.id}`} className="reco__title">{book.title}</Link>
                        <p>{mainAuthor(book)} · {formatYear(book.year)}</p>
                        <p className="reco__numbers">{formatRating(book.rating)} ★ · {formatCompact(book.ratings)} hodnocení</p>
                        <button type="button" className={`btn btn-sm ${wanted ? 'btn-forest' : 'btn-outline'} mt-2`} aria-pressed={wanted}
                          onClick={() => shelf.toggle('want', book.id)}>
                          <Icon name="heart" size="xs" />{wanted ? 'V seznamu přání' : 'Chci si přečíst'}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="panel-note">Pro tuhle kombinaci v datech nic nemáme. Zkus jiné období nebo náladu.</p>
            )}
          </>
        )}

        {step > 1 && (
          <div className="wizard__nav">
            <button type="button" className="btn btn-outline" onClick={back}>← Zpět</button>
            {step === 4 && <button type="button" className="btn btn-sun" onClick={() => setParams({})}>Začít znovu</button>}
          </div>
        )}
      </section>
    </>
  );
}
