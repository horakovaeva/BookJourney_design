import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';

// Úvodní stránka se načítá hned, ostatní až při první návštěvě (menší první načtení)
const CatalogPage = lazy(() => import('./pages/CatalogPage'));
const DiscoverPage = lazy(() => import('./pages/DiscoverPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const BookPage = lazy(() => import('./pages/BookPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const ExchangesPage = lazy(() => import('./pages/ExchangesPage'));

// Knižní data (goodbooks-10k)
const DataLayout = lazy(() => import('./pages/data/DataLayout'));
const DataHomePage = lazy(() => import('./pages/data/DataHomePage'));
const RankingsPage = lazy(() => import('./pages/data/RankingsPage'));
const GenresPage = lazy(() => import('./pages/data/GenresPage'));
const GenrePage = lazy(() => import('./pages/data/GenrePage'));
const AuthorsPage = lazy(() => import('./pages/data/AuthorsPage'));
const AuthorPage = lazy(() => import('./pages/data/AuthorPage'));
const TimelinePage = lazy(() => import('./pages/data/TimelinePage'));
const DecadePage = lazy(() => import('./pages/data/DecadePage'));
const DataBookPage = lazy(() => import('./pages/data/DataBookPage'));
const DataSearchPage = lazy(() => import('./pages/data/DataSearchPage'));
const ComparePage = lazy(() => import('./pages/data/ComparePage'));
const RecommendPage = lazy(() => import('./pages/data/RecommendPage'));
const MyReadingPage = lazy(() => import('./pages/data/MyReadingPage'));
const AboutDataPage = lazy(() => import('./pages/data/AboutDataPage'));
const DataNotFound = lazy(() => import('./pages/data/DataNotFound'));

export default function App() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="katalog" element={<CatalogPage key="all" />} />
          <Route path="oblibene" element={<CatalogPage key="favorites" favoritesOnly />} />
          <Route path="ze-sveta-knih" element={<DiscoverPage />} />
          <Route path="objev-vice" element={<DiscoverPage />} />
          <Route path="o-projektu" element={<AboutPage />} />
          <Route path="kniha/:id" element={<BookPage />} />
          <Route path="profil" element={<ProfilePage />} />
          <Route path="moje-vymeny" element={<ExchangesPage />} />
          <Route path="data" element={<DataLayout />}>
            <Route index element={<DataHomePage />} />
            <Route path="zebricky/:type?" element={<RankingsPage />} />
            <Route path="zanry" element={<GenresPage />} />
            <Route path="zanry/:slug" element={<GenrePage />} />
            <Route path="autori" element={<AuthorsPage />} />
            <Route path="autori/:slug" element={<AuthorPage />} />
            <Route path="casova-osa" element={<TimelinePage />} />
            <Route path="casova-osa/:decade" element={<DecadePage />} />
            <Route path="kniha/:id" element={<DataBookPage />} />
            <Route path="hledat" element={<DataSearchPage />} />
            <Route path="porovnat" element={<ComparePage />} />
            <Route path="doporuc" element={<RecommendPage />} />
            <Route path="moje" element={<MyReadingPage />} />
            <Route path="o-datech" element={<AboutDataPage />} />
            <Route path="*" element={<DataNotFound />} />
          </Route>
          <Route path="*" element={<HomePage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
