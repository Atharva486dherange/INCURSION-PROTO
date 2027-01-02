import { AccessibilitySettings } from "./AccessibilitySettings";
import { VoiceGuide } from "./VoiceGuide";
import { useEffect, type ReactNode } from "react";
import { useLocation } from "react-router-dom";

import { usesBrowserApi } from "../lib/api";
import { prepareBrowserApi, useEngineStatus } from "../lib/browserApi";
import { PortalFooter } from "./layout/PortalFooter";
import { PortalHeader } from "./layout/PortalHeader";

interface PortalLayoutProps {
  children: ReactNode;
}

export function PortalLayout({ children }: PortalLayoutProps) {
  const location = useLocation();
  const isHome = location.pathname === "/";
  const engine = useEngineStatus();
  useEffect(() => {
    if (usesBrowserApi && ["/demo", "/profile", "/conflicts"].includes(location.pathname)) prepareBrowserApi();
  }, [location.pathname]);

  useEffect(() => {
    if (!location.hash && window.scrollY) window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FA] text-[#253746]">
      <PortalHeader />
      {usesBrowserApi && (engine === "loading" || engine === "starting") && (
        <aside className="px-4 py-2 text-center text-sm bg-[#eff8f4] text-[#145848]" role="status">
          {engine === "loading"
            ? "Loading the scheme checker on this device. The first visit needs about 22 MB."
            : "Starting the scheme checker. Your synthetic case stays in this tab."}
        </aside>
      )}
      {usesBrowserApi && engine === "error" && (
        <aside className="px-4 py-2 text-center text-sm bg-[#fff1d6] text-[#653d0a]" role="alert">
          Couldn’t start the checker. Check your connection and use an up-to-date browser.{" "}
          <button type="button" className="font-semibold underline" onClick={prepareBrowserApi}>Try again</button>
        </aside>
      )}

      <main key={location.pathname}
        id="main-content" tabIndex={-1}
        className={isHome ? "flex-1 w-full" : "service-page flex-1 max-w-6xl w-full mx-auto px-4 py-6"}
      >
        {children}
      </main>

      <PortalFooter />
      <AccessibilitySettings />
      <VoiceGuide />
    </div>
  );
}
