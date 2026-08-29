import { AppLayout } from './layouts/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { PlaceholderPage } from './pages/PlaceholderPage';

export function App() {
  return (
    <AppLayout>
      {(activeTab) => {
        switch (activeTab) {
          case 'dashboard':
            return <DashboardPage />;
          case 'projects':
            return (
              <PlaceholderPage
                title="Procurement Projects"
                description="Manage active RFQ events, compare vendor submissions, and track approval workflows."
              />
            );
          case 'vendors':
            return (
              <PlaceholderPage
                title="Vendor Registry"
                description="Maintain verified supplier profiles, historical risk indices, and compliance certifications."
              />
            );
          case 'proposals':
            return (
              <PlaceholderPage
                title="Proposal Intelligence"
                description="Document ingestion pipeline, parsed line-item pricing, and automated clause extraction."
              />
            );
          case 'analytics':
            return (
              <PlaceholderPage
                title="Spend & Benchmark Analytics"
                description="Historical pricing variations, category spend aggregation, and market cost curves."
              />
            );
          case 'settings':
            return (
              <PlaceholderPage
                title="Platform Configuration"
                description="Manage API endpoints, database connections, user permissions, and evaluation metrics."
                phase="Phase 1 (In Progress)"
              />
            );
          default:
            return <DashboardPage />;
        }
      }}
    </AppLayout>
  );
}

export default App;
