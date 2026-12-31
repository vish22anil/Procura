import React, { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';
import { Modal } from './Modal';
import { FormField } from './FormField';
import { Proposal, Requirement } from '../types';

interface ClarificationRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  proposal: Proposal;
  requirements: Requirement[];
  onSubmitClarification: (question: string, requirementId?: string, context?: string) => void;
}

export const ClarificationRequestModal: React.FC<ClarificationRequestModalProps> = ({
  isOpen,
  onClose,
  proposal,
  requirements,
  onSubmitClarification,
}) => {
  const [selectedReqId, setSelectedReqId] = useState<string>('');
  const [question, setQuestion] = useState<string>('');
  const [additionalContext, setAdditionalContext] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) {
      setError('Please provide a specific clarification question for the vendor.');
      return;
    }

    setError(null);
    onSubmitClarification(
      question.trim(),
      selectedReqId || undefined,
      additionalContext.trim() || undefined
    );

    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      setQuestion('');
      setAdditionalContext('');
      onClose();
    }, 1200);
  };

  const handleClose = () => {
    setError(null);
    setIsSuccess(false);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Request Vendor Clarification"
      subtitle="Draft a formal RFQ clarification inquiry regarding proposal clauses or SLA terms."
      maxWidth="lg"
    >
      {isSuccess ? (
        <div className="py-8 text-center space-y-3">
          <div className="mx-auto h-12 w-12 rounded-full bg-procura-100 text-procura-800 flex items-center justify-center border border-procura-200">
            <CheckCircle2 className="h-6 w-6 text-procura-700" />
          </div>
          <h4 className="text-sm font-bold text-slate-900">Clarification Request Staged</h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Inquiry will be dispatched to {proposal.vendorName} via the procurement communications channel.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Vendor & Document Metadata Brief */}
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 grid grid-cols-2 gap-3 text-[11px]">
            <div>
              <span className="text-slate-400 block font-medium">Recipient Vendor:</span>
              <span className="font-bold text-slate-900 mt-0.5 block truncate">
                {proposal.vendorName}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block font-medium">Referenced Document:</span>
              <span className="font-semibold text-slate-700 font-mono mt-0.5 block truncate">
                {proposal.fileName}
              </span>
            </div>
          </div>

          {/* Related Requirement */}
          <FormField
            label="Associated Requirement (Optional)"
            id="clarify-req"
            helperText="Link this inquiry to a specific evaluation criteria benchmark."
          >
            <select
              id="clarify-req"
              value={selectedReqId}
              onChange={(e) => setSelectedReqId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs focus:border-procura-600 focus:outline-hidden focus:ring-1 focus:ring-procura-600 cursor-pointer"
            >
              <option value="">-- General Clarification (No specific requirement) --</option>
              {requirements.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.importance})
                </option>
              ))}
            </select>
          </FormField>

          {/* Question / Inquiry Text Area */}
          <FormField
            label="Clarification Inquiry"
            id="clarify-question"
            required
            error={error || undefined}
            helperText="Specific ambiguity, delivery milestone discrepancy, or SLA covenant to resolve."
          >
            <textarea
              id="clarify-question"
              rows={3}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. Please clarify the proposed implementation timeline and identify any external dependencies that could affect delivery milestones..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-xs focus:border-procura-600 focus:outline-hidden focus:ring-1 focus:ring-procura-600"
            />
          </FormField>

          {/* Additional Context */}
          <FormField
            label="Internal Context & Notes (Optional)"
            id="clarify-notes"
            helperText="Internal notes on why clarification is needed before final scoring."
          >
            <textarea
              id="clarify-notes"
              rows={2}
              value={additionalContext}
              onChange={(e) => setAdditionalContext(e.target.value)}
              placeholder="e.g. Discussed in procurement committee review on clause 4.2..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-xs focus:border-procura-600 focus:outline-hidden focus:ring-1 focus:ring-procura-600"
            />
          </FormField>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleClose}
              className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="inline-flex items-center space-x-1.5 rounded-lg bg-procura-200 hover:bg-procura-300 text-procura-900 font-semibold px-4 py-2 text-xs shadow-xs transition-colors cursor-pointer"
            >
              <Send className="h-3.5 w-3.5 text-procura-700" />
              <span>Record Clarification Request</span>
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};
