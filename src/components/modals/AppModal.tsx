import Modal from 'react-bootstrap/Modal';
import { useApp } from '../../context/AppContext';
import type { ModalState } from '../../context/AppContext';
import Icon from '../Icon';
import AuthForm from './AuthForm';
import OfferForm from './OfferForm';
import RequestConfirm from './RequestConfirm';
import InfoText, { infoTitles } from './InfoText';

const authTitles = { login: 'Vítej zpět!', register: 'Registrace', reset: 'Obnovení hesla' };

function titleFor(modal: NonNullable<ModalState>) {
  switch (modal.kind) {
    case 'auth': return authTitles[modal.mode];
    case 'offer': return 'Nabídnout knihu';
    case 'request': return 'Potvrdit žádost o knihu';
    case 'info': return infoTitles[modal.topic];
  }
}

export default function AppModal() {
  const { modal, closeModal } = useApp();

  return (
    <Modal show={modal !== null} onHide={closeModal} centered animation={false} aria-labelledby="dialog-title">
      {modal && (
        <Modal.Body>
          <button type="button" className="icon-btn modal-close" aria-label="Zavřít" onClick={closeModal}>
            <Icon name="close" />
          </button>
          <h2 id="dialog-title" className="modal-heading">{titleFor(modal)}</h2>

          {modal.kind === 'auth' && <AuthForm key={modal.mode} mode={modal.mode} />}
          {modal.kind === 'offer' && <OfferForm prefill={modal.prefill} />}
          {modal.kind === 'request' && <RequestConfirm book={modal.book} />}
          {modal.kind === 'info' && <InfoText topic={modal.topic} />}
        </Modal.Body>
      )}
    </Modal>
  );
}
