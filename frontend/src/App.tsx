import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginPage } from './pages/LoginPage';
import { RfqListPage } from './pages/RfqListPage';
import { RfqCreatePage } from './pages/RfqCreatePage';
import { RfqDetailPage } from './pages/RfqDetailPage';
import { DocumentPage } from './pages/DocumentPage';
import { SupplierQuotePage } from './pages/SupplierQuotePage';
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

/** Officer screens. Data is only loaded once someone is logged in. */
function OfficerArea() {
  const { officer, checking } = useAuth();
  if (checking) return <p className="p-8 text-sm text-slate-500">Loading…</p>;
  if (!officer) return <Navigate to="/login" replace />;
  return (
    <ProcurementProvider>
      <AppLayout />
    </ProcurementProvider>
  );
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/quote/:token" element={<SupplierQuotePage />} />

          <Route element={<OfficerArea />}>
            <Route path="/rfqs" element={<RfqListPage />} />
            <Route path="/rfqs/new" element={<RfqCreatePage />} />
            <Route path="/rfqs/:rfqId" element={<RfqDetailPage />} />
            <Route path="/rfqs/:rfqId/documents/:kind" element={<DocumentPage />} />
            <Route path="/rfqs/:rfqId/documents/:kind/:supplierId" element={<DocumentPage />} />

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
    </AuthProvider>
  );
}

export default App;
