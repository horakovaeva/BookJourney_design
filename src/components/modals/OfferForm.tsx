import { useState } from 'react';
import type { FormEvent } from 'react';
import type { BookStatus, Offer } from '../../types';
import { useApp } from '../../context/AppContext';
import { keys, load, save } from '../../lib/storage';
import { isOfferList } from '../../lib/guards';
import { hasErrors, validateOffer } from '../../lib/validation';
import type { Errors, OfferInput } from '../../lib/validation';
import Field from '../Field';
import Icon from '../Icon';

// prefill: předvyplněný název a autor, když uživatel nabízí knihu z datové sekce
export default function OfferForm({ prefill }: { prefill?: { title: string; author: string } }) {
  const { closeModal } = useApp();
  const [errors, setErrors] = useState<Errors<OfferInput>>({});
  const [result, setResult] = useState<string | null>(null);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const input: OfferInput = {
      title: String(data.get('title') ?? ''),
      author: String(data.get('author') ?? ''),
      status: String(data.get('status') ?? ''),
    };

    const found = validateOffer(input);
    setErrors(found);
    if (hasErrors(found)) return;

    const offer: Offer = {
      title: input.title.trim(),
      author: input.author.trim(),
      status: input.status as BookStatus,
      date: new Date().toISOString(),
    };
    const stored = save(keys.offers, [...load<Offer[]>(keys.offers, [], isOfferList), offer]);
    setResult(stored
      ? 'Nabídka je uložená pouze v tomto prohlížeči. Jde o ukázku — kniha není veřejně zveřejněná.'
      : 'Nabídka je připravená v této relaci. Prohlížeč neumožnil její trvalé uložení.');
  };

  if (result) {
    return (
      <div className="success-box">
        <Icon name="book" size="lg" className="mb-3" />
        <h3>Nová kapitola je připravená!</h3>
        <p>{result}</p>
        <button type="button" className="btn btn-sun text-body" onClick={closeModal}>Hotovo</button>
      </div>
    );
  }

  return (
    <form className="vstack gap-3" onSubmit={submit} noValidate>
      <p className="form-hint">Dej své knize další příběh. Ukázkovou nabídku uložíme jen v tomto prohlížeči.</p>
      <Field id="offer-title" name="title" label="Název knihy" maxLength={120} defaultValue={prefill?.title} error={errors.title} />
      <Field id="offer-author" name="author" label="Autor" maxLength={80} defaultValue={prefill?.author} error={errors.author} />
      <div>
        <label htmlFor="offer-status" className="form-label">Jak ji chceš sdílet?</label>
        <select id="offer-status" name="status" className="form-control">
          <option>K výměně</option>
          <option>K darování</option>
        </select>
        {errors.status && <p className="field-error">{errors.status}</p>}
      </div>
      <button type="submit" className="btn btn-sun text-body w-100">Uložit nabídku v prohlížeči</button>
    </form>
  );
}
