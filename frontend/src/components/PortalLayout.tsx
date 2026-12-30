import { useEffect, type ReactNode } from "react";
import { useLocation } from "react-router-dom";

import { PortalFooter } from "./layout/PortalFooter";
import { PortalHeader } from "./layout/PortalHeader";

interface PortalLayoutProps {
  children: ReactNode;
}

export function PortalLayout({ children }: PortalLayoutProps) {
  const location = useLocation();
  const isHome = location.pathname === "/";

  useEffect(() => {
    if (!location.hash && window.scrollY) window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FA] text-[#253746]">
      <PortalHeader />

      <main key={location.pathname}
        id="main-content"
        className={isHome ? "flex-1 w-full" : "service-page flex-1 max-w-6xl w-full mx-auto px-4 py-6"}
      >
        {children}
      </main>

      <PortalFooter />
    </div>
  );
}
