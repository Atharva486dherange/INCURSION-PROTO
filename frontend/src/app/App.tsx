import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, HashRouter, Navigate, Route, Routes } from "react-router-dom";

import { CaseProvider } from "./CaseContext";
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

export function AppRoutes() {
  return (
    <CaseProvider>
      <PortalLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/demo" element={<DemoExercisePage />} />
          <Route path="/profile" element={<SchemeFinderWizard />} />
          <Route path="/profile/review" element={<ProfileReviewPage />} />
          <Route path="/documents" element={<DocumentChecklistPage />} />
          <Route path="/conflicts" element={<ConflictResolutionPage />} />
          <Route path="/readiness" element={<ApplicationReadinessPage />} />
          <Route path="/schemes" element={<SchemeDiscoveryPage />} />
          <Route path="/schemes/:slug" element={<SchemeDetailsPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </PortalLayout>
    </CaseProvider>
  );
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
