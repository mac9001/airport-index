import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AirportDetailPage } from './pages/AirportDetailPage';
import { AirportsPage } from './pages/AirportsPage';
import { ComparePage } from './pages/ComparePage';
import { GroupPage } from './pages/GroupPage';
import { HomePage } from './pages/HomePage';
import { ListsPage } from './pages/ListsPage';
import { AboutPage, ContactPage, PrivacyPage, TermsPage } from './pages/StaticPages';

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/airports/" element={<AirportsPage />} />
        <Route path="/airports" element={<AirportsPage />} />
        <Route path="/airports/:id/" element={<AirportDetailPage />} />
        <Route path="/airports/:id" element={<AirportDetailPage />} />
        <Route path="/compare/" element={<ComparePage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/lists/" element={<ListsPage />} />
        <Route path="/lists" element={<ListsPage />} />
        <Route path="/lists/:id/" element={<ListsPage />} />
        <Route path="/lists/:id" element={<ListsPage />} />
        <Route path="/regions/:id/" element={<GroupPage kind="region" />} />
        <Route path="/regions/:id" element={<GroupPage kind="region" />} />
        <Route path="/hub-tiers/:id/" element={<GroupPage kind="hub-tier" />} />
        <Route path="/hub-tiers/:id" element={<GroupPage kind="hub-tier" />} />
        <Route path="/runway-classes/:id/" element={<GroupPage kind="runway-class" />} />
        <Route path="/runway-classes/:id" element={<GroupPage kind="runway-class" />} />
        <Route path="/eras/:id/" element={<GroupPage kind="era" />} />
        <Route path="/eras/:id" element={<GroupPage kind="era" />} />
        <Route path="/countries/:id/" element={<GroupPage kind="country" />} />
        <Route path="/countries/:id" element={<GroupPage kind="country" />} />
        <Route path="/about/" element={<AboutPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact/" element={<ContactPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy/" element={<PrivacyPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms/" element={<TermsPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </Layout>
  );
}
