import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "../components/AppShell";
import { Loading } from "../components/ui";
import { CatalogPage } from "../features/challenge-catalog/CatalogPage";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { FeedbackPage } from "../features/feedback-report/FeedbackPage";
import { HistoryPage } from "../features/review-history/HistoryPage";
import { GuideCatalogPage } from "../features/issue-guide/GuideCatalogPage";
import { GuideDetailPage } from "../features/issue-guide/GuideDetailPage";
import { ReviewSetupPage } from "../features/review-setup/ReviewSetupPage";
import { SettingsPage } from "../features/settings/SettingsPage";
import { TutorialPage } from "../features/tutorial/TutorialPage";

const ReviewLabPage = lazy(() =>
  import("../features/review-lab/ReviewLabPage").then((module) => ({
    default: module.ReviewLabPage
  }))
);

export function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<DashboardPage />} />
          <Route path="challenges" element={<CatalogPage />} />
          <Route path="challenges/:challengeId/setup" element={<ReviewSetupPage />} />
          <Route path="guide" element={<GuideCatalogPage />} />
          <Route path="guide/:category/:slug" element={<GuideDetailPage />} />
          <Route path="tutorial" element={<TutorialPage />} />
          <Route path="review" element={<ReviewLabPage />} />
          <Route path="results/:resultId" element={<FeedbackPage />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
