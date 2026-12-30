import { useEffect, type ReactNode } from "react";
import { useLocation } from "react-router-dom";

import { staticPagesWithoutApi } from "../lib/api";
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
      {staticPagesWithoutApi && (
        <aside className="px-4 py-2 text-center text-sm bg-[#fff1d6] text-[#653d0a]" role="note">
          Static preview. Browse the catalogue here. Eligibility checks and PDF reports require a connected NagrikSetu API.
        </aside>
      )}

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
