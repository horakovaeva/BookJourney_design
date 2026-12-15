import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import App from './App';
import './styles/main.scss';

// ukázka rozložení pro skládací displej i na běžném monitoru: …/#/data?skladaci=1
if (window.location.href.includes('skladaci=1')) {
  document.documentElement.classList.add('fold-preview');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <AppProvider>
        <App />
      </AppProvider>
    </HashRouter>
  </StrictMode>,
);
