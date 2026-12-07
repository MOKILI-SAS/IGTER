import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ServicesPage from './pages/ServicesPage';
import NewsPage from './pages/NewsPage';
import InspectionsPage from './pages/InspectionsPage';
import PublicationsPage from './pages/PublicationsPage';
import ContactPage from './pages/ContactPage';
import MissionsPage from './pages/MissionsPage';
import ProgramsPage from './pages/ProgramsPage';
import LegalPage from './pages/LegalPage';
import PrivacyPage from './pages/PrivacyPage';
import HowToSeizePage from './pages/HowToSeizePage';
import FaqGalleryPage from './pages/FaqGalleryPage';
import SaisirIgterPage from './pages/SaisirIgterPage';
import SuivreDossierPage from './pages/SuivreDossierPage';
import NewsletterUnsubscribePage from './pages/NewsletterUnsubscribePage';
import AdminPage from './pages/AdminPage';
import NotFoundPage from './pages/NotFoundPage';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="institution" element={<AboutPage />} />
          <Route path="missions" element={<MissionsPage />} />
          <Route path="programmes" element={<ProgramsPage />} />
          <Route path="inspections" element={<InspectionsPage />} />
          <Route path="actualites" element={<NewsPage />} />
          <Route path="actualites/:id" element={<NewsPage />} />
          <Route path="publications" element={<PublicationsPage />} />
          <Route path="services" element={<ServicesPage />} />
          <Route path="saisir-igter" element={<SaisirIgterPage />} />
          <Route path="suivre-dossier" element={<SuivreDossierPage />} />
          <Route path="newsletter/desinscription" element={<NewsletterUnsubscribePage />} />
          <Route path="admin" element={<AdminPage />} />
          <Route path="comment-saisir" element={<HowToSeizePage />} />
          <Route path="faq" element={<FaqGalleryPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="mentions-legales" element={<LegalPage />} />
          <Route path="confidentialite" element={<PrivacyPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
