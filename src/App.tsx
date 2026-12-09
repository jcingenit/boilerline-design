import React, { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { HomePage } from "./pages/HomePage";
import { AboutPage } from "./pages/AboutPage";
import { ProjectsPage } from "./pages/ProjectsPage";
import { ProjectDetailPage } from "./pages/ProjectDetailPage";
import { CompetitionPage } from "./pages/CompetitionPage";
import { ContactPage } from "./pages/ContactPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ContentProvider } from "./content/ContentContext";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

const AdminApp = lazy(() => import("./admin/AdminApp"));

function PublicSite() {
  const { pathname } = useLocation();
  return (
    <ContentProvider>
      <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Header />
        <main id="main" key={pathname} className="page-transition">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/projects" element={<ProjectsPage filter="all" />} />
            <Route path="/projects/custom" element={<ProjectsPage filter="custom" />} />
            <Route path="/projects/production" element={<ProjectsPage filter="production" />} />
            <Route path="/projects/:id" element={<ProjectDetailPage />} />
            <Route path="/competition" element={<CompetitionPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </ContentProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={null}>
              <AdminApp />
            </Suspense>
          }
        />
        <Route path="*" element={<PublicSite />} />
      </Routes>
    </BrowserRouter>
  );
}
