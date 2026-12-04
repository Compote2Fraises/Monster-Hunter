import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";

export interface VisitedPage {
  path: string;
  title: string;
}

const PAGE_TITLES: Record<string, string> = {
  "/": "Accueil",
  "/p1": "Page 1",
  "/p2": "Page 2",
  "/p3": "Page 3",
  "/p4": "Page 4",
  "/p5": "Page 5",
  "/p6": "Page 6",
  "/p7": "Page 7",
  "/p8": "Page 8",
  "/pjeu": "Jeu",
  "/hautbas": "Haut / Bas",
};

function makePage(path: string): VisitedPage {
  return { path, title: PAGE_TITLES[path] ?? path };
}

interface VisitedPagesContextType {
  visited: VisitedPage[];
  clearHistory: () => void;
}

const VisitedPagesContext = createContext<VisitedPagesContextType | undefined>(undefined);

export function VisitedPagesProvider({ children }: { children: ReactNode }) {
  const location = useLocation();

  // La page courante est dans la liste dès le premier rendu
  const [visited, setVisited] = useState<VisitedPage[]>(() => [makePage(location.pathname)]);

  // À chaque changement de route, on ajoute la page si elle n'y est pas déjà
  useEffect(() => {
    const path = location.pathname;
    setVisited((prev) =>
      prev.some((p) => p.path === path) ? prev : [...prev, makePage(path)]
    );
  }, [location.pathname]);

  const clearHistory = () => setVisited([makePage(location.pathname)]);

  return (
    <VisitedPagesContext.Provider value={{ visited, clearHistory }}>
      {children}
    </VisitedPagesContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useVisitedPages() {
  const ctx = useContext(VisitedPagesContext);
  if (!ctx) throw new Error("useVisitedPages doit être utilisé dans VisitedPagesProvider");
  return ctx;
}