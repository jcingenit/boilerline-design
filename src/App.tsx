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

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error(error);
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div style={{ padding: "4rem 1.5rem", textAlign: "center", fontFamily: "system-ui, sans-serif" }}>
        <h1>Something went wrong</h1>
        <p>
          Please <a href="/">go to the home page</a> or reload.
        </p>
      </div>
    );
  }
}

function PublicSite() {
  const { pathname } = useLocation();
  return (
    <ErrorBoundary>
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
    </ErrorBoundary>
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
