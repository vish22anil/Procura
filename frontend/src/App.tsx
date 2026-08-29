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
import { PlaceholderPage } from './pages/PlaceholderPage';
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

            {/* 4. Proposal Detail View */}
            <Route
              path="/procurement/:projectId/proposals/:proposalId"
              element={<ProposalDetailPage />}
            />

            {/* 5. Project Workspace with Nested Tabs */}
            <Route path="/procurement/:projectId" element={<ProjectWorkspacePage />}>
              {/* Requirements tab */}
              <Route path="requirements" element={<RequirementsPage />} />
              {/* Vendors tab */}
              <Route path="vendors" element={<VendorsPage />} />
              {/* Proposals tab */}
              <Route path="proposals" element={<ProposalsPage />} />
            </Route>

            {/* 6. Placeholder Navigation Routes */}
            <Route
              path="/vendors"
              element={
                <PlaceholderPage
                  title="Global Vendor Registry"
                  description="Maintain verified supplier profiles, historical risk indices, and compliance certifications."
                  phase="Phase 3: Intelligence & Ingestion"
                />
              }
            />
            <Route
              path="/proposals"
              element={
                <PlaceholderPage
                  title="Proposal Analysis & Extraction"
                  description="Unstructured PDF/DOCX proposal ingestion, automated line-item parsing, and clause audit."
                  phase="Phase 3: Intelligence & Ingestion"
                />
              }
            />
            <Route
              path="/analytics"
              element={
                <PlaceholderPage
                  title="Spend & Risk Intelligence"
                  description="Historical pricing variations, category spend aggregation, and market cost benchmarking."
                  phase="Phase 3: Intelligence & Ingestion"
                />
              }
            />
            <Route
              path="/settings"
              element={
                <PlaceholderPage
                  title="Platform Governance & Settings"
                  description="Manage API endpoints, role-based access, and scoring weight matrices."
                  phase="Phase 2 (In Progress)"
                />
              }
            />

            {/* 404 Fallback */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ProcurementProvider>
  );
}

export default App;
