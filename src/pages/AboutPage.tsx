import Icon from '../components/Icon';
import type { IconName } from '../components/Icon';

const features: [IconName, string, string][] = [
  ['book', 'Vlastní knihovnu', 'přehled všech tvých knih a jejich dostupnosti.'],
  ['swap', 'Půjčování a darování', 'dej přečteným knihám možnost potěšit další čtenáře.'],
  ['coin', 'Bookcoiny', 'sbírej body za aktivitu a zapojení do komunity.'],
  ['heart', 'Hodnocení a doporučení', 'objevuj nové tituly a sdílej své dojmy.'],
  ['user', 'Čtenářskou komunitu', 'diskutuj o knihách a inspiruj se ostatními.'],
  ['chart', 'Přehled knižního světa', 'Objevuj knižní novinky, nejprodávanější tituly a zajímavé statistiky ze světa knih.'],
];

const tints = ['lilac', 'mint', 'sun'];

export default function AboutPage() {
  return (
    <article className="container about">
      <header className="about__intro">
        <p className="about__eyebrow">O projektu</p>
        <h1>Každá kniha si zaslouží svůj další příběh</h1>
        <p className="copy">
          BookJourney vznikl z jednoduché myšlenky – knihy by neměly zůstávat zapomenuté v knihovnách,
          když mohou dělat radost dalším čtenářům.
        </p>
        <p className="copy">
          Mnoho domácností má desítky až stovky knih, které už jejich majitelé přečetli. Přitom pořízení
          nových knih může být finančně náročné a ne každý má neomezený prostor pro další tituly. Proto
          vzniká BookJourney – místo, které propojuje milovníky knih a dává přečteným příběhům nový život.
        </p>
      </header>

      <section className="panel">
        <h2 className="panel-title">Jak BookJourney funguje?</h2>
        <p className="copy">
          Každý uživatel si může vytvořit vlastní digitální knihovnu a nabídnout knihy ostatním formou
          půjčení nebo darování. Díky rezervacím je snadné najít dalšího čtenáře a domluvit si předání knihy.
        </p>
        <p className="copy">
          BookJourney ale není jen o výměně knih. Je také místem pro sdílení čtenářských zážitků,
          hodnocení, doporučování titulů a setkávání lidí se stejnou vášní pro čtení.
        </p>
      </section>

      <section className="panel about__idea">
        <h2 className="panel-title">Naše myšlenka</h2>
        <p className="copy">
          Chceme podporovat čtení, sdílení a udržitelnější přístup ke knihám. Věříme, že každý příběh může
          mít více čtenářů a každá kniha si zaslouží druhou šanci.
        </p>
      </section>

      <section>
        <h2 className="panel-title mb-4">Co u nás najdeš?</h2>
        <ul className="about__features list-unstyled mb-0">
          {features.map(([icon, title, text], i) => (
            <li key={title} className="panel">
              <span className={`about__icon tint-${tints[i % 3]}`}><Icon name={icon} /></span>
              <p><strong>{title}</strong> – {text}</p>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
