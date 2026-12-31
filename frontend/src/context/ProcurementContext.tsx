import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  ProcurementProject,
  CreateProcurementInput,
  Requirement,
  CreateRequirementInput,
  Vendor,
  CreateVendorInput,
  Proposal,
  CreateProposalInput,
  ProposalProcessingStatus,
  AuditEvent,
} from '../types';
import { procurementApiService } from '../services/procurementService';
import { proposalApiService } from '../services/proposalService';
import { reportApiService } from '../services/reportService';
import { ApiError } from '../services/api';

interface ProcurementContextType {
  projects: ProcurementProject[];
  isLoading: boolean;
  error: string | null;
  refreshProjects: () => Promise<void>;
  getProject: (id: string) => ProcurementProject | undefined;
  createProject: (input: CreateProcurementInput) => Promise<ProcurementProject>;
  getRequirements: (projectId: string) => Requirement[];
  addRequirement: (input: CreateRequirementInput) => Promise<Requirement>;
  getVendors: (projectId: string) => Vendor[];
  addVendor: (input: CreateVendorInput) => Promise<Vendor>;
  proposals: Proposal[];
  getProposals: (projectId: string) => Proposal[];
  getProposalById: (proposalId: string) => Proposal | undefined;
  addProposal: (input: CreateProposalInput) => Promise<Proposal>;
  deleteProposal: (proposalId: string) => Promise<void>;
  updateProposalStatus: (proposalId: string, status: ProposalProcessingStatus) => void;
  loadProjectWorkspace: (projectId: string) => Promise<void>;
  auditEvents: AuditEvent[];
  getAuditEvents: (projectId: string) => AuditEvent[];
  loadAuditEvents: (projectId: string) => Promise<AuditEvent[]>;
}

const ProcurementContext = createContext<ProcurementContextType | undefined>(undefined);

export const ProcurementProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<ProcurementProject[]>([]);
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Initial load of projects from PostgreSQL via FastAPI backend
  const refreshProjects = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await procurementApiService.getProcurements();
      setProjects(data);
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Unable to connect to Procura API.';
      setError(message);
      console.warn('[Procura API] Project listing error:', message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProjects();
  }, [refreshProjects]);

  // Load all child resources for a specific project workspace from backend
  const loadProjectWorkspace = useCallback(async (projectId: string) => {
    try {
      // 1. Fetch requirements
      const reqs = await procurementApiService.getRequirements(projectId);
      setRequirements((prev) => [
        ...prev.filter((r) => r.projectId !== projectId),
        ...reqs,
      ]);

      // 2. Fetch vendors
      const vens = await procurementApiService.getVendors(projectId);
      setVendors((prev) => [
        ...prev.filter((v) => v.projectId !== projectId),
        ...vens,
      ]);

      // 3. Fetch proposals
      const props = await proposalApiService.getProposals(projectId);
      setProposals((prev) => [
        ...prev.filter((p) => p.projectId !== projectId),
        ...props.map((p) => ({
          ...p,
          vendorName: vens.find((v) => v.id === p.vendorId)?.name ?? p.vendorName,
        })),
      ]);

      // 4. Fetch audit events
      const events = await reportApiService.getAuditEvents(projectId);
      setAuditEvents((prev) => [
        ...prev.filter((e) => e.projectId !== projectId),
        ...events,
      ]);
    } catch (err) {
      console.warn(`[Procura API] Workspace load error for project ${projectId}:`, err);
    }
  }, []);

  const getProject = (id: string) => {
    return projects.find((p) => p.id === id);
  };

  const createProject = async (input: CreateProcurementInput): Promise<ProcurementProject> => {
    const created = await procurementApiService.createProcurement(input);
    setProjects((prev) => [created, ...prev]);
    return created;
  };

  const getRequirements = (projectId: string) => {
    return requirements.filter((r) => r.projectId === projectId);
  };

  const addRequirement = async (input: CreateRequirementInput): Promise<Requirement> => {
    const created = await procurementApiService.createRequirement(input);
    setRequirements((prev) => [...prev, created]);

    // Update count in projects state
    setProjects((prev) =>
      prev.map((p) =>
        p.id === input.projectId
          ? { ...p, requirementsCount: (p.requirementsCount || 0) + 1 }
          : p
      )
    );

    return created;
  };

  const getVendors = (projectId: string) => {
    return vendors.filter((v) => v.projectId === projectId);
  };

  const addVendor = async (input: CreateVendorInput): Promise<Vendor> => {
    const created = await procurementApiService.createVendor(input);
    setVendors((prev) => [...prev, created]);

    // Update count in projects state
    setProjects((prev) =>
      prev.map((p) =>
        p.id === input.projectId
          ? { ...p, vendorsCount: (p.vendorsCount || 0) + 1 }
          : p
      )
    );

    return created;
  };

  const getProposals = (projectId: string) => {
    return proposals.filter((p) => p.projectId === projectId);
  };

  const getProposalById = (proposalId: string) => {
    return proposals.find((p) => p.id === proposalId);
  };

  const addProposal = async (input: CreateProposalInput): Promise<Proposal> => {
    const uploaded = await proposalApiService.uploadProposal(input.projectId, input);
    setProposals((prev) => [uploaded, ...prev]);

    // Update vendor proposal status
    setVendors((prev) =>
      prev.map((v) =>
        v.id === input.vendorId ? { ...v, proposalStatus: 'Submitted' } : v
      )
    );

    // Update project proposalsCount
    setProjects((prev) =>
      prev.map((p) =>
        p.id === input.projectId
          ? { ...p, proposalsCount: (p.proposalsCount || 0) + 1 }
          : p
      )
    );

    return uploaded;
  };

  const deleteProposal = async (proposalId: string): Promise<void> => {
    const target = proposals.find((p) => p.id === proposalId);
    if (!target) return;

    await proposalApiService.deleteProposal(target.projectId, proposalId);
    setProposals((prev) => prev.filter((p) => p.id !== proposalId));

    // Update project proposals count
    setProjects((prev) =>
      prev.map((p) =>
        p.id === target.projectId
          ? { ...p, proposalsCount: Math.max(0, (p.proposalsCount || 1) - 1) }
          : p
      )
    );
  };

  const updateProposalStatus = (proposalId: string, status: ProposalProcessingStatus) => {
    setProposals((prev) =>
      prev.map((p) => (p.id === proposalId ? { ...p, processingStatus: status } : p))
    );
  };

  const getAuditEvents = (projectId: string) => {
    return auditEvents.filter((e) => e.projectId === projectId);
  };

  const loadAuditEvents = async (projectId: string): Promise<AuditEvent[]> => {
    const events = await reportApiService.getAuditEvents(projectId);
    setAuditEvents((prev) => [
      ...prev.filter((e) => e.projectId !== projectId),
      ...events,
    ]);
    return events;
  };

  return (
    <ProcurementContext.Provider
      value={{
        projects,
        isLoading,
        error,
        refreshProjects,
        getProject,
        createProject,
        getRequirements,
        addRequirement,
        getVendors,
        addVendor,
        proposals,
        getProposals,
        getProposalById,
        addProposal,
        deleteProposal,
        updateProposalStatus,
        loadProjectWorkspace,
        auditEvents,
        getAuditEvents,
        loadAuditEvents,
      }}
    >
      {children}
    </ProcurementContext.Provider>
  );
};

export const useProcurement = () => {
  const context = useContext(ProcurementContext);
  if (!context) {
    throw new Error('useProcurement must be used within a ProcurementProvider');
  }
  return context;
};
