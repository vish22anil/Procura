import React, { createContext, useContext, useState, useEffect } from 'react';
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
} from '../types';

interface ProcurementContextType {
  projects: ProcurementProject[];
  getProject: (id: string) => ProcurementProject | undefined;
  createProject: (input: CreateProcurementInput) => ProcurementProject;
  getRequirements: (projectId: string) => Requirement[];
  addRequirement: (input: CreateRequirementInput) => Requirement;
  getVendors: (projectId: string) => Vendor[];
  addVendor: (input: CreateVendorInput) => Vendor;
  proposals: Proposal[];
  getProposals: (projectId: string) => Proposal[];
  getProposalById: (proposalId: string) => Proposal | undefined;
  addProposal: (input: CreateProposalInput) => Proposal;
  deleteProposal: (proposalId: string) => void;
  updateProposalStatus: (proposalId: string, status: ProposalProcessingStatus) => void;
}

const ProcurementContext = createContext<ProcurementContextType | undefined>(undefined);

const STORAGE_KEY_PROJECTS = 'procura_client_projects_v1';
const STORAGE_KEY_REQUIREMENTS = 'procura_client_requirements_v1';
const STORAGE_KEY_VENDORS = 'procura_client_vendors_v1';
const STORAGE_KEY_PROPOSALS = 'procura_client_proposals_v1';

export const ProcurementProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<ProcurementProject[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PROJECTS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [requirements, setRequirements] = useState<Requirement[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_REQUIREMENTS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [vendors, setVendors] = useState<Vendor[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_VENDORS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [proposals, setProposals] = useState<Proposal[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PROPOSALS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(projects));
    } catch (e) {
      console.warn('Failed to persist projects to localStorage', e);
    }
  }, [projects]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_REQUIREMENTS, JSON.stringify(requirements));
    } catch (e) {
      console.warn('Failed to persist requirements to localStorage', e);
    }
  }, [requirements]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_VENDORS, JSON.stringify(vendors));
    } catch (e) {
      console.warn('Failed to persist vendors to localStorage', e);
    }
  }, [vendors]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PROPOSALS, JSON.stringify(proposals));
    } catch (e) {
      console.warn('Failed to persist proposals to localStorage', e);
    }
  }, [proposals]);

  const getProject = (id: string) => {
    return projects.find((p) => p.id === id);
  };

  const createProject = (input: CreateProcurementInput): ProcurementProject => {
    const newProject: ProcurementProject = {
      id: `proc-${Date.now()}`,
      name: input.name,
      description: input.description,
      category: input.category,
      budget: input.budget,
      currency: input.currency,
      deadline: input.deadline,
      evaluationObjective: input.evaluationObjective,
      status: 'Draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      requirementsCount: 0,
      vendorsCount: 0,
      proposalsCount: 0,
    };

    setProjects((prev) => [newProject, ...prev]);
    return newProject;
  };

  const getRequirements = (projectId: string) => {
    return requirements.filter((r) => r.projectId === projectId);
  };

  const addRequirement = (input: CreateRequirementInput): Requirement => {
    const newReq: Requirement = {
      id: `req-${Date.now()}`,
      projectId: input.projectId,
      name: input.name,
      description: input.description,
      category: input.category,
      importance: input.importance,
      createdAt: new Date().toISOString(),
    };

    setRequirements((prev) => [newReq, ...prev]);

    // Update count in project
    setProjects((prev) =>
      prev.map((p) =>
        p.id === input.projectId
          ? { ...p, requirementsCount: (p.requirementsCount || 0) + 1 }
          : p
      )
    );

    return newReq;
  };

  const getVendors = (projectId: string) => {
    return vendors.filter((v) => v.projectId === projectId);
  };

  const addVendor = (input: CreateVendorInput): Vendor => {
    const newVendor: Vendor = {
      id: `ven-${Date.now()}`,
      projectId: input.projectId,
      name: input.name,
      description: input.description,
      contactEmail: input.contactEmail,
      website: input.website,
      proposalStatus: 'No proposal',
      createdAt: new Date().toISOString(),
    };

    setVendors((prev) => [newVendor, ...prev]);

    // Update count in project
    setProjects((prev) =>
      prev.map((p) =>
        p.id === input.projectId
          ? { ...p, vendorsCount: (p.vendorsCount || 0) + 1 }
          : p
      )
    );

    return newVendor;
  };

  const getProposals = (projectId: string) => {
    return proposals.filter((p) => p.projectId === projectId);
  };

  const getProposalById = (proposalId: string) => {
    return proposals.find((p) => p.id === proposalId);
  };

  const addProposal = (input: CreateProposalInput): Proposal => {
    const newProposal: Proposal = {
      id: `prop-${Date.now()}`,
      projectId: input.projectId,
      vendorId: input.vendorId,
      vendorName: input.vendorName,
      fileName: input.fileName,
      fileSize: input.fileSize,
      fileType: input.fileType,
      uploadedAt: new Date().toISOString(),
      processingStatus: 'uploaded',
      notes: input.notes,
      checksum: `sha256-${Math.random().toString(36).substring(2, 12)}`,
    };

    setProposals((prev) => [newProposal, ...prev]);

    // Update vendor proposalStatus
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

    return newProposal;
  };

  const deleteProposal = (proposalId: string) => {
    const target = proposals.find((p) => p.id === proposalId);
    if (!target) return;

    setProposals((prev) => prev.filter((p) => p.id !== proposalId));

    // Update project proposalsCount
    setProjects((prev) =>
      prev.map((p) =>
        p.id === target.projectId
          ? { ...p, proposalsCount: Math.max(0, (p.proposalsCount || 1) - 1) }
          : p
      )
    );

    // If no other proposals for this vendor, reset vendor status
    const remainingForVendor = proposals.filter(
      (p) => p.vendorId === target.vendorId && p.id !== proposalId
    );
    if (remainingForVendor.length === 0) {
      setVendors((prev) =>
        prev.map((v) =>
          v.id === target.vendorId ? { ...v, proposalStatus: 'No proposal' } : v
        )
      );
    }
  };

  const updateProposalStatus = (proposalId: string, status: ProposalProcessingStatus) => {
    setProposals((prev) =>
      prev.map((p) => (p.id === proposalId ? { ...p, processingStatus: status } : p))
    );
  };

  return (
    <ProcurementContext.Provider
      value={{
        projects,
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
