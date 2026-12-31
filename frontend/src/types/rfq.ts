export interface LineItem {
  part_number: string;
  description: string;
  quantity: number;
  unit: string;
}

export interface QuotationContent {
  rfq_number: string;
  supplier_name: string;
  currency: string;
  lines: (LineItem & { unit_price: number; amount: number })[];
  subtotal: number;
  gst_percent: number;
  gst_amount: number;
  total: number;
  delivery_days: number;
  payment_days: number;
  advance_percent: number;
  warranty_months: number;
  certifications: string[];
  remarks: string;
  signer_name: string;
  signer_title: string;
  signature: string;
  signed_at: string;
  nda_text: string;
  declaration_text: string;
  content_hash: string;
}

export interface ComparedQuotation extends QuotationContent {
  flags: string[];
  is_lowest: boolean;
  unchanged: boolean;
}

export interface RfqTerms {
  number: string;
  title: string;
  buyer_company: string;
  buyer_contact: string;
  currency: string;
  delivery_location: string;
  required_by: string;
  quote_deadline: string;
  payment_days: number;
  warranty_months: number;
  certifications: string[];
  items: LineItem[];
  notes: string | null;
}

export interface RfqSupplier {
  id: string;
  name: string;
  email: string;
  status: 'waiting' | 'opened' | 'signed';
  quotation: ComparedQuotation | null;
}

export interface Rfq extends RfqTerms {
  id: string;
  project_id: string;
  category: string;
  status: 'waiting' | 'comparing' | 'ordered';
  suppliers: RfqSupplier[];
  purchase_order: {
    number: string;
    supplier_id: string;
    approved_by: string;
    justification: string;
    created_at: string;
  } | null;
}

export interface PortalView {
  rfq: RfqTerms;
  supplier_name: string;
  nda_text: string;
  declaration_text: string;
  closed_reason: string | null;
  quotation: QuotationContent | null;
}

export interface Task {
  rfq_id: string;
  number: string;
  title: string;
  kind: 'approve' | 'overdue' | 'waiting';
  text: string;
}
