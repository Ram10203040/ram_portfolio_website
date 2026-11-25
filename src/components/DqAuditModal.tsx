import React from 'react';
import { X } from 'lucide-react';
import { DashboardDataset } from '../data/types';

interface DqAuditModalProps {
  open: boolean;
  onClose: () => void;
  dataset: DashboardDataset;
}

export const DqAuditModal: React.FC<DqAuditModalProps> = ({ open, onClose, dataset }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dq-modal-title"
    >
      <div className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#1E4760] bg-[#081F2E]">
        <div className="flex items-center justify-between border-b border-[#16374B] px-6 py-4">
          <div>
            <h2 id="dq-modal-title" className="text-base font-bold text-white">
              Data Quality Exclusion Audit
            </h2>
            <p className="mt-0.5 text-xs text-[#8BAAB9]">
              {dataset.excludedRequests.length} records excluded from v_request_clean out of{' '}
              {dataset.allRequests.length.toLocaleString('en-US')} raw requests
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close audit modal"
            className="rounded-md p-1.5 text-[#8BAAB9] transition-colors hover:bg-[#113347] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Summary breakdown */}
        <div className="grid grid-cols-2 gap-3 border-b border-[#16374B] bg-[#061824] px-6 py-4 sm:grid-cols-4">
          {dataset.dqSummary.map((item) => (
            <div key={item.issue} className="rounded-lg border border-[#193C52] bg-[#0B2536] px-3.5 py-2.5">
              <p className="text-[11px] text-[#8BAAB9]">{item.issue}</p>
              <p className="mt-1 font-mono text-xl font-bold text-[#FB923C] tabular-nums">
                {item.count}
              </p>
            </div>
          ))}
        </div>

        {/* Table of excluded records */}
        <div className="flex-1 overflow-auto px-6 py-4">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#1A3F55] text-[#8BAAB9]">
                <th className="py-2 pr-3 font-semibold">Request ID</th>
                <th className="py-2 pr-3 font-semibold">Policy No</th>
                <th className="py-2 pr-3 font-semibold">Request Type</th>
                <th className="py-2 pr-3 font-semibold">Status</th>
                <th className="py-2 pr-3 font-semibold">Received</th>
                <th className="py-2 pr-3 font-semibold">Closed</th>
                <th className="py-2 font-semibold">DQ Issue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#133245]">
              {dataset.excludedRequests.map((r) => (
                <tr key={r.request_id} className="hover:bg-[#0D2B3E]">
                  <td className="py-2 pr-3 font-mono text-[#D5E6EE] tabular-nums">{r.request_id}</td>
                  <td className="py-2 pr-3 font-mono text-[#D5E6EE]">{r.policy_no}</td>
                  <td className="py-2 pr-3 text-[#C2DAE6]">{r.request_type}</td>
                  <td className="py-2 pr-3 text-[#C2DAE6]">{r.status}</td>
                  <td className="py-2 pr-3 font-mono text-[#9BB7C7] tabular-nums">{r.received_date}</td>
                  <td className="py-2 pr-3 font-mono text-[#9BB7C7] tabular-nums">
                    {r.closed_date ?? 'NULL'}
                  </td>
                  <td className="py-2 font-medium text-[#FB923C]">{r.dq_issue}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
