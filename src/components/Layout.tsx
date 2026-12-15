import { lazy, Suspense, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Header from './Header';
import Footer from './Footer';

// kód modálních oken (react-bootstrap Modal) se stáhne až při prvním otevření
const AppModal = lazy(() => import('./modals/AppModal'));

export default function Layout() {
  const { pathname } = useLocation();
  const { notice, modal, closeModal } = useApp();
  const main = useRef<HTMLElement>(null);


  useEffect(() => {
    closeModal();
    window.scrollTo({ top: 0 });
    if (document.activeElement?.tagName !== 'INPUT') {
      // preventScroll: bez něj prohlížeč posune stránku k <main> a schová menu
      requestAnimationFrame(() => main.current?.focus({ preventScroll: true }));
    }
  }, [pathname, closeModal]);

  return (
    <>
      <Header />
      {notice && (
        <div className="container notice" role="status">
          <p>{notice}</p>
        </div>
      )}
      <main ref={main} tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      {modal && (
        <Suspense fallback={null}>
          <AppModal />
        </Suspense>
      )}
    </>
  );
}
