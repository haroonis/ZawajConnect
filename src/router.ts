import { useEffect, useState } from 'react';

/** Navigate within the site without a full page load. */
export function go(path: string) {
  if (location.pathname + location.hash === path) return;
  history.pushState(null, '', path);
  window.dispatchEvent(new Event('zc:navigate'));
  if (!path.includes('#')) window.scrollTo(0, 0);
}

export function usePath() {
  const [path, setPath] = useState(location.pathname.replace(/\/+$/, '') || '/');
  useEffect(() => {
    const update = () => setPath(location.pathname.replace(/\/+$/, '') || '/');
    window.addEventListener('popstate', update);
    window.addEventListener('zc:navigate', update);
    return () => { window.removeEventListener('popstate', update); window.removeEventListener('zc:navigate', update); };
  }, []);
  return path;
}
