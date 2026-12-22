import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import { PortalLayout } from "../components/PortalLayout";
import { HomePage } from "../pages/HomePage";
import { PlaceholderSectionPage } from "../pages/PlaceholderSectionPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
    },
  },
});

export function AppRoutes() {
  return (
    <PortalLayout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/profile"
          element={
            <PlaceholderSectionPage
              title="Guided Citizen Profile"
              phaseLabel="Scheduled for Phase 1"
              summary="Multi-step synthetic profile questionnaire with client/server validation, 'I don't know' support, and zero Aadhaar/bank/OTP collection."
            />
          }
        />
        <Route
          path="/schemes"
          element={
            <PlaceholderSectionPage
              title="Curated Scheme Catalogue"
              phaseLabel="Scheduled for Phase 1–2"
              summary="Source-linked Maharashtra and selected Central schemes showing official portal URLs, rule freshness status, and Explainable Eligibility Ledger."
            />
          }
        />
        <Route
          path="/how-it-works"
          element={
            <PlaceholderSectionPage
              title="How NagrikSetu Works"
              phaseLabel="Scheduled for Phase 1"
              summary="Overview of deterministic rule evaluation, document prerequisite graphs, and conflict resolution without opaque AI eligibility scoring."
            />
          }
        />
        <Route
          path="/help"
          element={
            <PlaceholderSectionPage
              title="Help & Prototype Boundaries"
              phaseLabel="Scheduled for Phase 1"
              summary="Guidance for synthetic citizens, family helpers, and CSC operators. NagrikSetu prepares applicants and points to official government portals."
            />
          }
        />
      </Routes>
    </PortalLayout>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
