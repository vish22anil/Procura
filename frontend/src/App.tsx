import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { ProcurementListPage } from './pages/ProcurementListPage';
import { CreateProcurementPage } from './pages/CreateProcurementPage';
import { ProjectWorkspacePage } from './pages/ProjectWorkspacePage';
import { RequirementsPage } from './pages/RequirementsPage';
import { VendorsPage } from './pages/VendorsPage';
import { ProposalsPage } from './pages/ProposalsPage';
import { ProposalDetailPage } from './pages/ProposalDetailPage';
import { ProposalReviewPage } from './pages/ProposalReviewPage';
import { EvaluationPage } from './pages/EvaluationPage';
import { ReportsPage } from './pages/ReportsPage';
import { ReportPreviewPage } from './pages/ReportPreviewPage';
import { GlobalVendorsPage } from './pages/GlobalVendorsPage';
import { GlobalProposalsPage } from './pages/GlobalProposalsPage';
import { GlobalAnalyticsPage } from './pages/GlobalAnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';
import { ProcurementProvider } from './context/ProcurementContext';

export function App() {
  return (
    <ProcurementProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            {/* 1. Dashboard Route */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />

            {/* 2. Procurement Projects List */}
            <Route path="/procurement" element={<ProcurementListPage />} />

            {/* 3. Create Procurement Page */}
            <Route path="/procurement/new" element={<CreateProcurementPage />} />

            {/* 4. Proposal Detail & Review Views */}
            <Route
              path="/procurement/:projectId/proposals/:proposalId"
              element={<ProposalDetailPage />}
            />
            <Route
              path="/procurement/:projectId/proposals/:proposalId/review"
              element={<ProposalReviewPage />}
            />

            {/* 5. Executive Report Print Preview */}
            <Route
              path="/procurement/:projectId/reports/preview"
              element={<ReportPreviewPage />}
            />

            {/* 6. Project Workspace with Nested Tabs */}
            <Route path="/procurement/:projectId" element={<ProjectWorkspacePage />}>
              {/* Requirements tab */}
              <Route path="requirements" element={<RequirementsPage />} />
              {/* Vendors tab */}
              <Route path="vendors" element={<VendorsPage />} />
              {/* Proposals tab */}
              <Route path="proposals" element={<ProposalsPage />} />
              {/* Evaluation tab */}
              <Route path="evaluation" element={<EvaluationPage />} />
              {/* Reports tab */}
              <Route path="reports" element={<ReportsPage />} />
            </Route>

            {/* 7. Platform Global Management Routes */}
            <Route path="/vendors" element={<GlobalVendorsPage />} />
            <Route path="/proposals" element={<GlobalProposalsPage />} />
            <Route path="/analytics" element={<GlobalAnalyticsPage />} />
            <Route path="/settings" element={<SettingsPage />} />

            {/* 404 Fallback */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ProcurementProvider>
  );
}

export default App;
