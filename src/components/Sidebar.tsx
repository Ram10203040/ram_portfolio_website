import React from 'react';
import {
  BarChart3,
  BookOpen,
  Filter,
  IndianRupee,
  LayoutDashboard,
  Lightbulb,
  RotateCcw,
  ShieldAlert,
  X,
} from 'lucide-react';
import { DashboardDataset, PageId, PremiumFilters, RequestFilters } from '../data/types';
import { formatMonthShort } from '../data/dataEngine';

interface SidebarProps {
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
  dataset: DashboardDataset;
  requestFilters: RequestFilters;
  onChangeRequestFilters: (next: RequestFilters) => void;
  premiumFilters: PremiumFilters;
  onChangePremiumFilters: (next: PremiumFilters) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{ id: PageId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'service-quality', label: 'Service Quality', icon: ShieldAlert },
  { id: 'premium-collection', label: 'Premium Collection', icon: IndianRupee },
  { id: 'insights', label: 'Key Insights', icon: Lightbulb },
  { id: 'data-dictionary', label: 'Data Dictionary', icon: BookOpen },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onSelectPage,
  dataset,
  requestFilters,
  onChangeRequestFilters,
  premiumFilters,
  onChangePremiumFilters,
  mobileOpen,
  onCloseMobile,
}) => {
  const showRequestFilters = activePage === 'overview' || activePage === 'service-quality';
  const showPremiumFilters = activePage === 'premium-collection';

  const hasActiveRequestFilters =
    requestFilters.month !== 'All' ||
    requestFilters.channel !== 'All' ||
    requestFilters.requestType !== 'All';

  const hasActivePremiumFilters =
    premiumFilters.dueMonth !== 'All' ||
    premiumFilters.planCode !== 'All' ||
    premiumFilters.premiumMode !== 'All' ||
    premiumFilters.policyStatus !== 'All';

  const content = (
    <div className="flex h-full flex-col border-r border-[#16374B] bg-[#071C29]">
      {/* Brand mark */}
      <div className="flex items-center justify-between border-b border-[#16374B] px-5 py-4">
        <button
          type="button"
          onClick={() => {
            onSelectPage('overview');
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2DD4BF]/15 text-[#2DD4BF]">
            <BarChart3 className="h-5 w-5" />
          </div>
          <span className="font-display text-base font-bold tracking-tight text-white whitespace-nowrap">
            POS Analytics
          </span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="rounded-md p-1.5 text-[#8AA9BA] hover:bg-[#102F42] hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Page Navigation */}
      <nav aria-label="Report pages" className="px-3 py-4">
        <p className="mb-2 px-2.5 text-[11px] font-medium tracking-wider text-[#6D8FA3]">
          Report Pages
        </p>
        <div className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectPage(item.id);
                  onCloseMobile();
                }}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap ${
                  active
                    ? 'bg-[#2DD4BF] text-[#051B26] font-semibold'
                    : 'text-[#B5CDD9] hover:bg-[#0E2C3E] hover:text-white'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#051B26]' : 'text-[#2DD4BF]'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Contextual Slicers / Filters */}
      {(showRequestFilters || showPremiumFilters) && (
        <div className="border-t border-[#16374B] px-4 py-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Filter className="h-4 w-4 text-[#2DD4BF]" />
              <span>Filters</span>
            </div>
            {(showRequestFilters ? hasActiveRequestFilters : hasActivePremiumFilters) && (
              <button
                type="button"
                onClick={() => {
                  if (showRequestFilters) {
                    onChangeRequestFilters({ month: 'All', channel: 'All', requestType: 'All' });
                  } else {
                    onChangePremiumFilters({
                      dueMonth: 'All',
                      planCode: 'All',
                      premiumMode: 'All',
                      policyStatus: 'All',
                    });
                  }
                }}
                className="flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-[#2DD4BF] transition-colors hover:bg-[#11354A] whitespace-nowrap"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Clear</span>
              </button>
            )}
          </div>

          {showRequestFilters && (
            <div className="space-y-3">
              <div>
                <label htmlFor="filter-month" className="mb-1 block text-xs font-medium text-[#9BB7C7]">
                  Month
                </label>
                <select
                  id="filter-month"
                  value={requestFilters.month}
                  onChange={(e) =>
                    onChangeRequestFilters({ ...requestFilters, month: e.target.value })
                  }
                  className="w-full rounded-md border border-[#1E4760] bg-[#0B2536] px-2.5 py-2 text-xs text-white focus:border-[#2DD4BF] focus:outline-none"
                >
                  <option value="All">All Months (Jul–Sep 2026)</option>
                  {dataset.options.months.map((m) => (
                    <option key={m} value={m}>
                      {m} ({formatMonthShort(m)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="filter-channel" className="mb-1 block text-xs font-medium text-[#9BB7C7]">
                  Channel
                </label>
                <select
                  id="filter-channel"
                  value={requestFilters.channel}
                  onChange={(e) =>
                    onChangeRequestFilters({ ...requestFilters, channel: e.target.value })
                  }
                  className="w-full rounded-md border border-[#1E4760] bg-[#0B2536] px-2.5 py-2 text-xs text-white focus:border-[#2DD4BF] focus:outline-none"
                >
                  <option value="All">All Channels</option>
                  {dataset.options.channels.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="filter-reqtype" className="mb-1 block text-xs font-medium text-[#9BB7C7]">
                  Request Type
                </label>
                <select
                  id="filter-reqtype"
                  value={requestFilters.requestType}
                  onChange={(e) =>
                    onChangeRequestFilters({ ...requestFilters, requestType: e.target.value })
                  }
                  className="w-full rounded-md border border-[#1E4760] bg-[#0B2536] px-2.5 py-2 text-xs text-white focus:border-[#2DD4BF] focus:outline-none"
                >
                  <option value="All">All Request Types</option>
                  {dataset.options.requestTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                disabled={!hasActiveRequestFilters}
                onClick={() =>
                  onChangeRequestFilters({ month: 'All', channel: 'All', requestType: 'All' })
                }
                className={`mt-1 w-full rounded-md py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  hasActiveRequestFilters
                    ? 'bg-[#17466B] text-white hover:bg-[#1E5885]'
                    : 'cursor-not-allowed bg-[#0C2535] text-[#537487]'
                }`}
              >
                Clear Filters
              </button>
            </div>
          )}

          {showPremiumFilters && (
            <div className="space-y-3">
              <div>
                <label htmlFor="filter-duemonth" className="mb-1 block text-xs font-medium text-[#9BB7C7]">
                  Due Month
                </label>
                <select
                  id="filter-duemonth"
                  value={premiumFilters.dueMonth}
                  onChange={(e) =>
                    onChangePremiumFilters({ ...premiumFilters, dueMonth: e.target.value })
                  }
                  className="w-full rounded-md border border-[#1E4760] bg-[#0B2536] px-2.5 py-2 text-xs text-white focus:border-[#2DD4BF] focus:outline-none"
                >
                  <option value="All">All Due Months</option>
                  {dataset.options.dueMonths.map((m) => (
                    <option key={m} value={m}>
                      {formatMonthShort(m)} ({m})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="filter-plancode" className="mb-1 block text-xs font-medium text-[#9BB7C7]">
                  Plan Code
                </label>
                <select
                  id="filter-plancode"
                  value={premiumFilters.planCode}
                  onChange={(e) =>
                    onChangePremiumFilters({ ...premiumFilters, planCode: e.target.value })
                  }
                  className="w-full rounded-md border border-[#1E4760] bg-[#0B2536] px-2.5 py-2 text-xs text-white focus:border-[#2DD4BF] focus:outline-none"
                >
                  <option value="All">All Plans</option>
                  {dataset.options.planCodes.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="filter-mode" className="mb-1 block text-xs font-medium text-[#9BB7C7]">
                  Premium Mode
                </label>
                <select
                  id="filter-mode"
                  value={premiumFilters.premiumMode}
                  onChange={(e) =>
                    onChangePremiumFilters({ ...premiumFilters, premiumMode: e.target.value })
                  }
                  className="w-full rounded-md border border-[#1E4760] bg-[#0B2536] px-2.5 py-2 text-xs text-white focus:border-[#2DD4BF] focus:outline-none"
                >
                  <option value="All">All Modes</option>
                  {dataset.options.premiumModes.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="filter-polstatus" className="mb-1 block text-xs font-medium text-[#9BB7C7]">
                  Policy Status
                </label>
                <select
                  id="filter-polstatus"
                  value={premiumFilters.policyStatus}
                  onChange={(e) =>
                    onChangePremiumFilters({ ...premiumFilters, policyStatus: e.target.value })
                  }
                  className="w-full rounded-md border border-[#1E4760] bg-[#0B2536] px-2.5 py-2 text-xs text-white focus:border-[#2DD4BF] focus:outline-none"
                >
                  <option value="All">All Statuses</option>
                  {dataset.options.policyStatuses.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                disabled={!hasActivePremiumFilters}
                onClick={() =>
                  onChangePremiumFilters({
                    dueMonth: 'All',
                    planCode: 'All',
                    premiumMode: 'All',
                    policyStatus: 'All',
                  })
                }
                className={`mt-1 w-full rounded-md py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  hasActivePremiumFilters
                    ? 'bg-[#17466B] text-white hover:bg-[#1E5885]'
                    : 'cursor-not-allowed bg-[#0C2535] text-[#537487]'
                }`}
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      )}

      {/* Contextual Key Insights panel (matches Power BI sidebar on Overview & Service Quality) */}
      {activePage === 'overview' && (
        <div className="mt-auto border-t border-[#16374B] px-4 py-4">
          <p className="mb-2 text-xs font-semibold text-white">Insights</p>
          <ul className="space-y-2 text-[11px] leading-relaxed text-[#A3C0CF]">
            <li>• STP rose from 23.4% to 33.2% while SLA breaches fell from 34.3% to 27.9%.</li>
            <li>• Digital channels run about 4x the STP of Branch and Distributor.</li>
            <li>• Revival, Surrender, and Policy Loan are the slowest request types.</li>
          </ul>
        </div>
      )}

      {activePage === 'service-quality' && (
        <div className="mt-auto border-t border-[#16374B] px-4 py-4">
          <p className="mb-2 text-xs font-semibold text-white">Insights</p>
          <ul className="space-y-2 text-[11px] leading-relaxed text-[#A3C0CF]">
            <li>
              • Revival breaches SLA on 69% of requests. Distributor (54%) and Branch (41%) breach
              about 3x as often as Portal and Mobile (16%).
            </li>
            <li>
              • 48% of rejections are &ldquo;Policy not in force.&rdquo; Upfront checks could catch
              97% of capture errors.
            </li>
            <li>• 20 requests remain pending beyond 7 days; Revival holds the largest backlog.</li>
          </ul>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden w-[256px] shrink-0 lg:block">{content}</aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/65"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-[272px] max-w-[85vw]">{content}</div>
        </div>
      )}
    </>
  );
};
