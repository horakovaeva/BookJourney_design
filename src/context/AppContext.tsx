import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { Book, BookRequest, User } from '../types';
import { keys, load, save } from '../lib/storage';
import { isIdList, isRequestList, isUser } from '../lib/guards';

export type AuthMode = 'login' | 'register' | 'reset';
export type InfoTopic = 'contact' | 'terms' | 'community';

export type ModalState =
  | { kind: 'auth'; mode: AuthMode }
  | { kind: 'offer'; prefill?: { title: string; author: string } }
  | { kind: 'request'; book: Book }
  | { kind: 'info'; topic: InfoTopic }
  | null;

interface AppState {
  user: User | null;
  signIn: (user: User) => void;
  signOut: () => void;

  favorites: number[];
  toggleFavorite: (id: number) => void;

  myRequests: BookRequest[];
  addRequest: (bookId: number) => void;
  cancelRequest: (bookId: number) => void;

  notice: string;
  notify: (message: string) => void;

  modal: ModalState;
  openModal: (modal: ModalState) => void;
  closeModal: () => void;
}

const AppContext = createContext<AppState | null>(null);

const SAVED_LOCALLY = 'Změna je uložená pouze v tomto prohlížeči. Žádná zpráva nebyla odeslána.';
const NOT_SAVED = 'Prohlížeč neumožnil uložení. Změna platí jen do obnovení stránky.';

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => load<User | null>(keys.session, null, isUser));
  const [favorites, setFavorites] = useState<number[]>(() => load<number[]>(keys.favorites, [], isIdList));
  const [requests, setRequests] = useState<BookRequest[]>(() => load<BookRequest[]>(keys.requests, [], isRequestList));
  const [notice, setNotice] = useState('');
  const [modal, setModal] = useState<ModalState>(null);

  // hláška zmizí sama po pár vteřinách
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 6500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const signIn = (account: User) => {
    // do relace patří jen veřejné údaje, ne otisk hesla
    const sessionUser: User = { name: account.name, email: account.email, coins: account.coins };
    setUser(sessionUser);
    const stored = save(keys.session, sessionUser);
    setModal(null);
    setNotice(stored
      ? `Vítej, ${account.name}! Jsi v ukázkové relaci.`
      : 'Ukázková relace je aktivní pouze do obnovení stránky. Prohlížeč nepovolil uložení.');
  };

  const signOut = () => {
    setUser(null);
    save(keys.session, null);
    setNotice('Ukázková relace byla ukončena.');
  };

  const toggleFavorite = (id: number) => {
    setFavorites(current => {
      const next = current.includes(id) ? current.filter(item => item !== id) : [...current, id];
      save(keys.favorites, next);
      return next;
    });
  };

  const updateRequests = (next: BookRequest[]) => {
    setRequests(next);
    setNotice(save(keys.requests, next) ? SAVED_LOCALLY : NOT_SAVED);
  };

  const addRequest = (bookId: number) => {
    if (!user) return;
    if (requests.some(r => r.user === user.name && r.bookId === bookId)) return;
    updateRequests([...requests, { bookId, user: user.name, created: new Date().toISOString() }]);
  };

  const cancelRequest = (bookId: number) => {
    updateRequests(requests.filter(r => !(r.user === user?.name && r.bookId === bookId)));
  };

  const closeModal = useCallback(() => setModal(null), []);

  const value: AppState = {
    user,
    signIn,
    signOut,
    favorites,
    toggleFavorite,
    myRequests: requests.filter(r => r.user === user?.name),
    addRequest,
    cancelRequest,
    notice,
    notify: setNotice,
    modal,
    openModal: setModal,
    closeModal,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp() je potřeba volat uvnitř <AppProvider>.');
  return ctx;
}
