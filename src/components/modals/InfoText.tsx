import type { InfoTopic } from '../../context/AppContext';

export const infoTitles: Record<InfoTopic, string> = {
  contact: 'Kontakt',
  terms: 'Podmínky používání',
  community: 'Naše komunita',
};

export default function InfoText({ topic }: { topic: InfoTopic }) {
  return (
    <div className="modal-text">
      {topic === 'contact' && (
        <p>
          Napiš nám na <a href="mailto:ahoj@bookjourney.cz">ahoj@bookjourney.cz</a>.
          Rádi si přečteme tvé nápady i příběhy.
        </p>
      )}
      {topic === 'terms' && (
        <p>
          BookJourney je v této verzi interaktivní ukázka. Nabídky ani výměny se veřejně nezveřejňují.
          Oblíbené knihy a rozepsané nabídky zůstávají pouze v tomto prohlížeči a můžeš je odstranit
          vymazáním dat webu.
        </p>
      )}
      {topic === 'community' && (
        <p>Naše komunita začíná právě tady. Objevuj nové knihy a sdílej své příběhy v BookJourney.</p>
      )}
    </div>
  );
}
