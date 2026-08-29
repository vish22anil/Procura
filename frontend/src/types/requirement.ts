export type RequirementImportance = 'Mandatory' | 'High' | 'Medium' | 'Low';

export interface Requirement {
  id: string;
  projectId: string;
  name: string;
  description?: string;
  category?: string;
  importance: RequirementImportance;
  createdAt: string;
}

export interface CreateRequirementInput {
  projectId: string;
  name: string;
  description?: string;
  category?: string;
  importance: RequirementImportance;
}
