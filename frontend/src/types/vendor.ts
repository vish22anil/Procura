export type ProposalStatus = 'No proposal' | 'Submitted' | 'Under Review' | 'Evaluated';

export interface Vendor {
  id: string;
  projectId: string;
  name: string;
  description?: string;
  contactEmail?: string;
  website?: string;
  proposalStatus: ProposalStatus;
  createdAt: string;
}

export interface CreateVendorInput {
  projectId: string;
  name: string;
  description?: string;
  contactEmail?: string;
  website?: string;
}
