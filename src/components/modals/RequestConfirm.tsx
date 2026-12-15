import type { Book } from '../../types';
import { isGift, offerLabel } from '../../data/books';
import { useApp } from '../../context/AppContext';

export default function RequestConfirm({ book }: { book: Book }) {
  const { addRequest, closeModal } = useApp();

  const confirm = () => {
    addRequest(book.id);
    closeModal();
  };

  return (
    <>
      <p className="modal-text">
        <strong>{book.title}</strong> · {offerLabel(book)}.{' '}
        {isGift(book) ? 'Po skutečném předání by kniha zůstala tobě.' : 'Ukázková doba půjčení: 30 dní.'}
      </p>
      <p className="modal-text mt-3">
        Potvrzením se žádost přidá do „Moje výměny“. Uloží se pouze v tomto prohlížeči;
        majiteli knihy se nic neodesílá.
      </p>
      <button type="button" className="btn btn-sun w-100 mt-4" onClick={confirm}>Potvrdit ukázkovou žádost</button>
      <button type="button" className="btn btn-plain w-100 mt-2" onClick={closeModal}>Zpět</button>
    </>
  );
}
