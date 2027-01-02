import { ScholarshipGuide } from "../pages/ScholarshipGuide";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";

import { CaseProvider } from "./CaseContext";
import { LocalProfilesProvider, useLocalProfiles } from "./LocalProfiles";
import { ProfileAccessPage } from "../pages/ProfileAccessPage";
import { CatalogueSourcesPage } from "../pages/CatalogueSourcesPage";
import { useEffect, useRef, type ReactNode } from "react";
import { PortalLayout } from "../components/PortalLayout";
import { ApplicationReadinessPage } from "../pages/ApplicationReadinessPage";
import { ConflictResolutionPage } from "../pages/ConflictResolutionPage";
import { DashboardPage } from "../pages/DashboardPage";
import { DemoExercisePage } from "../pages/DemoExercisePage";
import { DocumentChecklistPage } from "../pages/DocumentChecklistPage";
import { HelpPage } from "../pages/HelpPage";
import { HomePage } from "../pages/HomePage";
import { HowItWorksPage } from "../pages/HowItWorksPage";
import { ProfileReviewPage } from "../pages/ProfileReviewPage";
import { SchemeDetailsPage } from "../pages/SchemeDetailsPage";
import { SchemeDiscoveryPage } from "../pages/SchemeDiscoveryPage";
import { SchemeFinderWizard } from "../pages/SchemeFinderWizard";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
    },
  },
});

function RequireProfile({ children }: { children: ReactNode }) {
  const { active } = useLocalProfiles();
  const location = useLocation();
  return active ? children : <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
}

function SignOut() {
  const { logOut } = useLocalProfiles();
  const navigate = useNavigate();
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    logOut();
    navigate("/", { replace: true });
  }, [logOut, navigate]);
  return null;
}

function ProfileRoutes() {
  const { active } = useLocalProfiles();
  return (
    <CaseProvider key={active?.id ?? "guest"}>
      <PortalLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<ProfileAccessPage />} />
          <Route path="/signout" element={<SignOut />} />
          <Route path="/sources" element={<CatalogueSourcesPage />} />
          <Route path="/dashboard" element={<RequireProfile><DashboardPage /></RequireProfile>} />
          <Route path="/demo" element={<DemoExercisePage />} />
          <Route path="/profile" element={<RequireProfile><SchemeFinderWizard /></RequireProfile>} />
          <Route path="/profile/review" element={<RequireProfile><ProfileReviewPage /></RequireProfile>} />
          <Route path="/documents" element={<RequireProfile><DocumentChecklistPage /></RequireProfile>} />
          <Route path="/conflicts" element={<RequireProfile><ConflictResolutionPage /></RequireProfile>} />
          <Route path="/readiness" element={<RequireProfile><ApplicationReadinessPage /></RequireProfile>} />
          <Route path="/schemes" element={<SchemeDiscoveryPage />} />
          <Route path="/schemes/:slug" element={<RequireProfile><SchemeDetailsPage /></RequireProfile>} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/scholarship-guide" element={<ScholarshipGuide />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </PortalLayout>
    </CaseProvider>
  );
}

export function AppRoutes() {
  return <LocalProfilesProvider><ProfileRoutes /></LocalProfilesProvider>;
}

export default function App() {
  const Router = (import.meta.env.VITE_PAGES_BUILD === "true" || import.meta.env.MODE === "pages") ? HashRouter : BrowserRouter;
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AppRoutes />
      </Router>
    </QueryClientProvider>
  );
}
