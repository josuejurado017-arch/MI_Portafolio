import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AmbientEffects, Footer, Header } from './components/Layout';
import { usePreferences } from './hooks/usePreferences';
import { projects } from './utils/content';
import Home from './pages/Home';

const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const SITE_URL = 'https://josue-jurado.vercel.app';

function LanguageHome({ lang }) {
  const { setLanguage } = usePreferences();
  const navigate = useNavigate();
  useEffect(() => {
    setLanguage(lang);
    navigate('/', { replace: true });
  }, [lang, setLanguage, navigate]);
  return <Home />;
}

export default function App() {
  const { pathname, hash } = useLocation();
  const { t, language } = usePreferences();

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (hash) {
      const timer = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' }), 80);
      return () => clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);

  useEffect(() => {
    const cleanPath = pathname.replace(/\/+$/, '') || '/';
    const project = projects.find(p => cleanPath === `/proyectos/${p.id}` || cleanPath === `/projects/${p.id}`);
    document.title = project ? `${project.title[language === 'es' ? 0 : 1]} · Edgar Josué Jurado` : 'Edgar Josué Jurado · Full Stack Developer';
    const description = document.querySelector('meta[name="description"]');
    if (description) {
      description.content = project
        ? project.description[language === 'es' ? 0 : 1]
        : language === 'es'
          ? 'Edgar Josué Jurado · Desarrollador Full Stack en Tarija, Bolivia. Sistemas web en producción, ERPs e IoT con Laravel 12, React 19, Vue 3, TypeScript, .NET 8 y PostgreSQL.'
          : 'Edgar Josué Jurado · Full Stack Developer in Tarija, Bolivia. Production web systems, ERPs and IoT with Laravel 12, React 19, Vue 3, TypeScript, .NET 8 and PostgreSQL.';
    }
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.href = project ? `${SITE_URL}/proyectos/${project.id}` : `${SITE_URL}/`;
    }
  }, [pathname, language]);

  return (
    <>
      <a className="skip-link" href="#main-content">{t('Saltar al contenido', 'Skip to content')}</a>
      <Header />
      <main id="main-content">
        <Suspense fallback={<div className="route-loading" role="status">{t('Cargando…', 'Loading…')}</div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/index.html" element={<Navigate to="/" replace />} />
            <Route path="/es/*" element={<LanguageHome lang="es" />} />
            <Route path="/en/*" element={<LanguageHome lang="en" />} />
            <Route path="/proyectos/:slug" element={<ProjectDetail />} />
            <Route path="/projects/:slug" element={<ProjectDetail />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <AmbientEffects />
    </>
  );
}
