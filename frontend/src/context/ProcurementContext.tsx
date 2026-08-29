import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  ProcurementProject,
  CreateProcurementInput,
  Requirement,
  CreateRequirementInput,
  Vendor,
  CreateVendorInput,
} from '../types';

interface ProcurementContextType {
  projects: ProcurementProject[];
  getProject: (id: string) => ProcurementProject | undefined;
  createProject: (input: CreateProcurementInput) => ProcurementProject;
  getRequirements: (projectId: string) => Requirement[];
  addRequirement: (input: CreateRequirementInput) => Requirement;
  getVendors: (projectId: string) => Vendor[];
  addVendor: (input: CreateVendorInput) => Vendor;
}

const ProcurementContext = createContext<ProcurementContextType | undefined>(undefined);

const STORAGE_KEY_PROJECTS = 'procura_client_projects_v1';
const STORAGE_KEY_REQUIREMENTS = 'procura_client_requirements_v1';
const STORAGE_KEY_VENDORS = 'procura_client_vendors_v1';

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
