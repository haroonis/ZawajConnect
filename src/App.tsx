import React, { useEffect } from 'react';
import { usePath } from './router';
import Home from './pages/Home';
import Apply from './pages/Apply';
import Privacy from './pages/Privacy';
import Organisers from './pages/Organisers';

const TITLES: Record<string, string> = {
  '/': 'Zawaj Connect · Introductions made at home, among family',
  '/apply': 'Apply · Zawaj Connect',
  '/privacy': 'Privacy · Zawaj Connect',
  '/organisers': 'Organisers · Zawaj Connect',
};

const App: React.FC = () => {
  const path = usePath();
  useEffect(() => { document.title = TITLES[path] ?? TITLES['/']; }, [path]);
  if (path === '/apply') return <Apply />;
  if (path === '/privacy') return <Privacy />;
  if (path === '/organisers') return <Organisers />;
  return <Home />;
};

export default App;
