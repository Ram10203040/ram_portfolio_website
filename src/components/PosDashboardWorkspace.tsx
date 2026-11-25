import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Download, Menu } from 'lucide-react';
import { DqAuditModal } from './DqAuditModal';
import { Sidebar } from './Sidebar';
import {
  exportRowsToCsv,
  filterPremiums,
  filterRequests,
  loadDashboardDataset,
} from '../data/dataEngine';
import {
  DashboardDataset,
  PageId,
  PremiumFilters,
  RequestFilters,
} from '../data/types';
import { DataDictionaryPage } from '../pages/DataDictionaryPage';
import { InsightsPage } from '../pages/InsightsPage';
import { OverviewPage } from '../pages/OverviewPage';
import { PremiumCollectionPage } from '../pages/PremiumCollectionPage';
import { ServiceQualityPage } from '../pages/ServiceQualityPage';

interface PosDashboardWorkspaceProps {
  onBackToPortfolio: () => void;
}

const PAGE_META: Record<PageId, { title: string; subtitle: string }> = {
  overview: {
    title: 'POS Performance Dashboard',
    subtitle: 'Requests received 1 Jul – 30 Sep 2026 · Synthetic dataset',
  },
  'service-quality': {
    title: 'SLA, Rejections & Backlog Analysis',
    subtitle: 'Turnaround compliance, rejection drivers, and ageing workload · 1 Jul – 30 Sep 2026',
  },
  'premium-collection': {
    title: 'Premium Collection Analysis',
    subtitle: 'Installment timeliness, unpaid exposure, and plan-level risk · Apr – Sep 2026',
  },
  insights: {
    title: 'Key Insights & Recommendations',
    subtitle: 'Overall findings, prioritized action plan, and BRD/FRD/FSD traceability',
  },
  'data-dictionary': {
    title: 'Data Dictionary',
    subtitle: 'Semantic model measure definitions, source views, and DAX expressions',
  },
};

export const PosDashboardWorkspace: React.FC<PosDashboardWorkspaceProps> = ({
  onBackToPortfolio,
}) => {
  const [dataset, setDataset] = useState<DashboardDataset | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activePage, setActivePage] = useState<PageId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dqModalOpen, setDqModalOpen] = useState(false);

  const [requestFilters, setRequestFilters] = useState<RequestFilters>({
    month: 'All',
    channel: 'All',
    requestType: 'All',
  });

  const [premiumFilters, setPremiumFilters] = useState<PremiumFilters>({
    dueMonth: 'All',
    planCode: 'All',
    premiumMode: 'All',
    policyStatus: 'All',
  });

  useEffect(() => {
    let active = true;
    loadDashboardDataset()
      .then((data) => {
        if (active) setDataset(data);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load POS dataset.');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredRequests = useMemo(() => {
    if (!dataset) return [];
    return filterRequests(dataset.cleanRequests, requestFilters);
  }, [dataset, requestFilters]);

  const filteredPremiums = useMemo(() => {
    if (!dataset) return [];
    return filterPremiums(dataset.premiumDetails, premiumFilters);
  }, [dataset, premiumFilters]);

  const handleExportCsv = () => {
    if (!dataset) return;
    if (activePage === 'premium-collection') {
      exportRowsToCsv(
        'pos_premium_collection_filtered.csv',
        [
          'payment_id',
          'policy_no',
          'plan_code',
          'policy_status',
          'premium_mode',
          'due_date',
          'paid_date',
          'payment_status',
          'days_late',
          'amount',
        ],
        filteredPremiums.map((p) => [
          p.payment_id,
          p.policy_no,
          p.plan_code,
          p.policy_status,
          p.premium_mode,
          p.due_date,
          p.paid_date,
          p.payment_status,
          p.days_late,
          p.amount,
        ])
      );
      return;
    }

    exportRowsToCsv(
      'pos_requests_clean_filtered.csv',
      [
        'request_id',
        'policy_no',
        'request_type',
        'channel',
        'received_date',
        'closed_date',
        'status',
        'stp_flag',
        'tat_days',
        'sla_days',
        'sla_breach',
        'age_days',
        'reject_reason',
      ],
      filteredRequests.map((r) => [
        r.request_id,
        r.policy_no,
        r.request_type,
        r.channel,
        r.received_date,
        r.closed_date,
        r.status,
        r.stp_flag,
        r.tat_days,
        r.sla_days,
        r.sla_breach,
        r.age_days,
        r.reject_reason,
      ])
    );
  };

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#061824] p-6 text-center">
        <div className="max-w-md rounded-xl border border-[#1E4760] bg-[#0B2536] p-6">
          <h1 className="text-lg font-bold text-white">Failed to load POS dataset</h1>
          <p className="mt-2 text-xs text-[#9BB7C7]">{error}</p>
          <div className="mt-4 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={onBackToPortfolio}
              className="rounded-md border border-[#1E4760] px-4 py-2 text-xs font-medium text-[#C2DAE6] hover:bg-[#103044]"
            >
              Back to Portfolio
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-md bg-[#2DD4BF] px-4 py-2 text-xs font-semibold text-[#051B26] hover:bg-[#5EEAD4]"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!dataset) {
    return (
      <div className="flex min-h-screen bg-[#061824]">
        <div className="hidden w-[256px] shrink-0 border-r border-[#16374B] bg-[#071C29] p-5 lg:block">
          <div className="h-8 w-36 animate-pulse rounded bg-[#123347]" />
          <div className="mt-8 space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-10 w-full animate-pulse rounded-lg bg-[#0E2B3D]" />
            ))}
          </div>
        </div>
        <main className="flex-1 p-6">
          <div className="h-12 w-72 animate-pulse rounded-lg bg-[#0E2B3D]" />
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-24 animate-pulse rounded-lg bg-[#0B2536]" />
            ))}
          </div>
        </main>
      </div>
    );
  }

  const meta = PAGE_META[activePage];

  return (
    <div className="flex min-h-screen bg-[#061824] text-[#E6F1F5]">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        dataset={dataset}
        requestFilters={requestFilters}
        onChangeRequestFilters={setRequestFilters}
        premiumFilters={premiumFilters}
        onChangePremiumFilters={setPremiumFilters}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#16374B] bg-[#071C29]/95 px-5 py-3.5 backdrop-blur-sm">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-md p-2 text-[#9BB7C7] hover:bg-[#0F2F43] hover:text-white lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={onBackToPortfolio}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#1E4760] bg-[#0B2536] px-3 py-1.5 text-xs font-medium text-[#C2DAE6] transition-colors hover:border-[#2DD4BF] hover:text-white whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Portfolio</span>
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-base font-bold tracking-tight text-white sm:text-lg">
                {meta.title}
              </h1>
              <p className="hidden truncate text-xs text-[#8BAAB9] sm:block">{meta.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-lg bg-[#2DD4BF] px-3.5 py-2 text-xs font-semibold text-[#051B26] transition-colors hover:bg-[#5EEAD4] whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-5">
          {activePage === 'overview' && (
            <OverviewPage
              rows={filteredRequests}
              excludedCount={dataset.excludedRequests.length}
              filters={requestFilters}
              onChangeFilters={setRequestFilters}
              onOpenDqAudit={() => setDqModalOpen(true)}
            />
          )}
          {activePage === 'service-quality' && (
            <ServiceQualityPage
              rows={filteredRequests}
              filters={requestFilters}
              onChangeFilters={setRequestFilters}
            />
          )}
          {activePage === 'premium-collection' && (
            <PremiumCollectionPage
              rows={filteredPremiums}
              filters={premiumFilters}
              onChangeFilters={setPremiumFilters}
            />
          )}
          {activePage === 'insights' && (
            <InsightsPage dataset={dataset} onOpenDqAudit={() => setDqModalOpen(true)} />
          )}
          {activePage === 'data-dictionary' && <DataDictionaryPage dataset={dataset} />}
        </main>
      </div>

      <DqAuditModal open={dqModalOpen} onClose={() => setDqModalOpen(false)} dataset={dataset} />
    </div>
  );
};
