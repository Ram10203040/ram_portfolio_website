import React, { useMemo, useState } from 'react';
import { RECOMMENDATIONS, REQUIREMENT_SPECS, RecommendationItem } from '../data/dictionaryData';
import { DashboardDataset } from '../data/types';

interface InsightsPageProps {
  dataset: DashboardDataset;
  onOpenDqAudit: () => void;
}

const AREAS: Array<'All' | RecommendationItem['area']> = [
  'All',
  'Rejections',
  'Digital STP',
  'SLA & Backlog',
  'Premium Retention',
];

export const InsightsPage: React.FC<InsightsPageProps> = ({ dataset, onOpenDqAudit }) => {
  const [selectedArea, setSelectedArea] = useState<'All' | RecommendationItem['area']>('All');

  // Compute exact headline findings directly from dataset
  const headlineStats = useMemo(() => {
    const jul = dataset.cleanRequests.filter((r) => r.received_month === '2026-07');
    const sep = dataset.cleanRequests.filter((r) => r.received_month === '2026-09');
    const julStp = jul.length > 0 ? (jul.filter((r) => r.stp_flag === 'Y').length / jul.length) * 100 : 0;
    const sepStp = sep.length > 0 ? (sep.filter((r) => r.stp_flag === 'Y').length / sep.length) * 100 : 0;

    const revClosed = dataset.cleanRequests.filter(
      (r) => r.request_type === 'Revival' && r.sla_breach !== null
    );
    const revBreachPct =
      revClosed.length > 0
        ? (revClosed.reduce((s, r) => s + (r.sla_breach ?? 0), 0) / revClosed.length) * 100
        : 0;

    const unpaid = dataset.premiumDetails.filter((p) => p.payment_status === 'Unpaid');
    const totalUnpaidCr = unpaid.reduce((s, p) => s + p.amount, 0) / 10_000_000;
    const lapsedUnpaidCr =
      unpaid
        .filter((p) => p.policy_status === 'Lapsed')
        .reduce((s, p) => s + p.amount, 0) / 10_000_000;
    const lapsedSharePct = totalUnpaidCr > 0 ? (lapsedUnpaidCr / totalUnpaidCr) * 100 : 0;

    return {
      julStp,
      sepStp,
      stpDeltaPts: Math.round(sepStp - julStp),
      revBreachPct,
      totalUnpaidCr,
      lapsedUnpaidCr,
      lapsedSharePct,
    };
  }, [dataset]);

  const visibleRecommendations = useMemo(() => {
    if (selectedArea === 'All') return RECOMMENDATIONS;
    return RECOMMENDATIONS.filter((r) => r.area === selectedArea);
  }, [selectedArea]);

  return (
    <div className="space-y-5">
      {/* Top Executive Headline Findings */}
      <section
        aria-label="Headline operational findings"
        className="grid grid-cols-1 gap-4 md:grid-cols-3"
      >
        <div className="rounded-xl border border-[#1B4258] bg-[#0B2536] p-5">
          <p className="font-mono text-2xl font-bold text-[#2DD4BF] tabular-nums">
            +{headlineStats.stpDeltaPts} pts
          </p>
          <p className="mt-2 text-sm font-medium text-white">
            STP rose from {headlineStats.julStp.toFixed(1)}% to {headlineStats.sepStp.toFixed(1)}%
            across three months
          </p>
          <p className="mt-1 text-xs text-[#8BAAB9]">
            Digital adoption in Portal and Mobile App drove sustained straight-through automation.
          </p>
        </div>

        <div className="rounded-xl border border-[#1B4258] bg-[#0B2536] p-5">
          <p className="font-mono text-2xl font-bold text-[#FB923C] tabular-nums">
            {headlineStats.revBreachPct.toFixed(1)}%
          </p>
          <p className="mt-2 text-sm font-medium text-white">
            Revival requests breach SLA — highest of any request type
          </p>
          <p className="mt-1 text-xs text-[#8BAAB9]">
            Despite a 7-day SLA window, Revival turnaround lags all other service queues.
          </p>
        </div>

        <div className="rounded-xl border border-[#1B4258] bg-[#0B2536] p-5">
          <p className="font-mono text-2xl font-bold text-[#F43F5E] tabular-nums">
            {headlineStats.lapsedSharePct.toFixed(0)}%
          </p>
          <p className="mt-2 text-sm font-medium text-white">
            Unpaid premium (₹{headlineStats.lapsedUnpaidCr.toFixed(2)} Cr of ₹
            {headlineStats.totalUnpaidCr.toFixed(2)} Cr) sits on lapsed policies
          </p>
          <p className="mt-1 text-xs text-[#8BAAB9]">
            Segmenting lapsed vs. in-force unpaid exposure separates recovery from retention work.
          </p>
        </div>
      </section>

      {/* Prioritized Business Recommendations Table */}
      <section className="rounded-xl border border-[#1B4258] bg-[#0B2536] p-5">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-white">
              Prioritized Action Plan &amp; Proposed Success Metrics
            </h2>
            <p className="mt-0.5 text-xs text-[#8BAAB9]">
              Proposed operational targets derived from Jul–Sep 2026 synthetic baseline (not measured
              post-implementation results).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#071B27] p-1">
            {AREAS.map((area) => (
              <button
                key={area}
                type="button"
                onClick={() => setSelectedArea(area)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedArea === area
                    ? 'bg-[#2DD4BF] text-[#051B26] font-semibold'
                    : 'text-[#9BB7C7] hover:text-white'
                }`}
              >
                {area}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#2DD4BF]/40 text-[#2DD4BF]">
                <th className="w-20 py-2.5 pr-4 font-semibold">Priority</th>
                <th className="w-36 py-2.5 pr-4 font-semibold">Focus Area</th>
                <th className="py-2.5 pr-6 font-semibold">Recommendation</th>
                <th className="py-2.5 font-semibold">Proposed Success Metric</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#15364A]">
              {visibleRecommendations.map((item) => (
                <tr key={item.priority} className="hover:bg-[#0F3147]">
                  <td className="py-3 pr-4 font-mono font-bold text-white tabular-nums">
                    {item.priority}
                  </td>
                  <td className="py-3 pr-4 text-[#9BB7C7] whitespace-nowrap">{item.area}</td>
                  <td className="py-3 pr-6 text-[#E6F1F5]">{item.recommendation}</td>
                  <td className="py-3 font-medium text-[#2DD4BF]">{item.successMetric}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom 2-column grid: BRD/FRD/FSD Specification + Data Quality Audit Summary */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="rounded-xl border border-[#1B4258] bg-[#0B2536] p-5 lg:col-span-8">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-white">
              Requirement Traceability Example (Priority 1: Eligibility Validation)
            </h2>
            <p className="mt-0.5 text-xs text-[#8BAAB9]">
              Translating the top recommendation from Business (BRD) to Functional (FRD) and System
              Specification (FSD).
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#2DD4BF]/40 text-[#2DD4BF]">
                  <th className="w-20 py-2.5 pr-4 font-semibold">Level</th>
                  <th className="py-2.5 font-semibold">Requirement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#15364A]">
                {REQUIREMENT_SPECS.map((spec) => (
                  <tr key={spec.level} className="hover:bg-[#0F3147]">
                    <td className="py-3 pr-4 align-top font-mono font-bold text-white">
                      {spec.level}
                    </td>
                    <td className="py-3 leading-relaxed text-[#D5E6EE]">{spec.requirement}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-xl border border-[#1B4258] bg-[#0B2536] p-5 lg:col-span-4">
          <div>
            <h2 className="text-sm font-semibold text-white">Data Quality Exclusions</h2>
            <p className="mt-0.5 text-xs text-[#8BAAB9]">
              Records excluded from <span className="font-mono text-[#C2DAE6]">v_request_clean</span>{' '}
              via SQL validation rules.
            </p>
            <div className="mt-4 divide-y divide-[#15364A]">
              {dataset.dqSummary.map((item) => (
                <div key={item.issue} className="flex items-center justify-between py-2.5 text-xs">
                  <span className="text-[#D5E6EE]">{item.issue}</span>
                  <span className="font-mono font-semibold text-[#FB923C] tabular-nums">
                    {item.count}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between pt-3 text-xs font-bold text-white">
                <span>Total Excluded</span>
                <span className="font-mono text-[#2DD4BF] tabular-nums">
                  {dataset.excludedRequests.length}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenDqAudit}
            className="mt-4 w-full rounded-md border border-[#245773] bg-[#0E3147] py-2 text-xs font-medium text-[#2DD4BF] transition-colors hover:bg-[#14405C]"
          >
            View All {dataset.excludedRequests.length} Excluded Records
          </button>
        </section>
      </div>
    </div>
  );
};
