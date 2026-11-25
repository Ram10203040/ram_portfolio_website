import { useEffect, useState } from 'react';
import { PortfolioView } from './components/portfolio/PortfolioView';
import { ProjectDetailPage } from './components/portfolio/ProjectDetailPage';
import { PosDashboardWorkspace } from './components/PosDashboardWorkspace';
import { PROJECTS } from './data/projectsData';

type RouteState =
  | { view: 'portfolio' }
  | { view: 'project'; projectId: string }
  | { view: 'pos-dashboard' };

function parseHashRoute(): RouteState {
  if (typeof window === 'undefined') return { view: 'portfolio' };
  const hash = window.location.hash;
  if (hash === '#pos-dashboard') {
    return { view: 'pos-dashboard' };
  }
  if (hash.startsWith('#project/')) {
    const id = hash.slice('#project/'.length);
    if (PROJECTS.some((p) => p.id === id)) {
      return { view: 'project', projectId: id };
    }
  }
  return { view: 'portfolio' };
}

export function App() {
  const [route, setRoute] = useState<RouteState>(parseHashRoute);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHashRoute());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const openPosDashboard = () => {
    window.location.hash = 'pos-dashboard';
    setRoute({ view: 'pos-dashboard' });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openProjectDetail = (projectId: string) => {
    window.location.hash = `project/${projectId}`;
    setRoute({ view: 'project', projectId });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const backToPortfolio = () => {
    window.history.replaceState(null, '', window.location.pathname);
    setRoute({ view: 'portfolio' });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (route.view === 'pos-dashboard') {
    return <PosDashboardWorkspace onBackToPortfolio={backToPortfolio} />;
  }

  if (route.view === 'project') {
    const project = PROJECTS.find((p) => p.id === route.projectId) ?? PROJECTS[0];
    return (
      <ProjectDetailPage
        project={project}
        onBackToPortfolio={backToPortfolio}
        onSelectProject={openProjectDetail}
        onLaunchPosDashboard={openPosDashboard}
      />
    );
  }

  return (
    <PortfolioView
      onLaunchPosDashboard={openPosDashboard}
      onSelectProject={openProjectDetail}
    />
  );
}

export default App;
