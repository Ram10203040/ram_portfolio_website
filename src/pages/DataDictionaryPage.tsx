import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { buildMeasureDictionary } from '../data/dictionaryData';
import { DashboardDataset } from '../data/types';

interface DataDictionaryPageProps {
  dataset: DashboardDataset;
}

type CategoryFilter = 'All' | 'Requests & SLA' | 'Premium Collection';

export const DataDictionaryPage: React.FC<DataDictionaryPageProps> = ({ dataset }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('All');

  const allMeasures = useMemo(() => buildMeasureDictionary(dataset), [dataset]);

  const filteredMeasures = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allMeasures.filter((m) => {
      if (category !== 'All' && m.category !== category) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.daxFormula.toLowerCase().includes(q) ||
        m.sourceView.toLowerCase().includes(q)
      );
    });
  }, [allMeasures, query, category]);

  return (
    <div className="space-y-4">
      {/* Search and Category Filter Controls */}
      <section className="rounded-xl border border-[#1B4258] bg-[#0B2536] p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="w-full max-w-xl">
            <label htmlFor="measure-search" className="mb-1.5 block text-xs font-semibold text-[#2DD4BF]">
              Search Measure
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6D8FA3]" />
              <input
                id="measure-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter measure name, description, or DAX expression..."
                className="w-full rounded-lg border border-[#2DD4BF]/50 bg-[#061824] py-2.5 pr-9 pl-10 text-sm text-white placeholder-[#6D8FA3] focus:border-[#2DD4BF] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#8BAAB9] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 self-start rounded-lg bg-[#071B27] p-1 lg:self-auto">
            {(['All', 'Requests & SLA', 'Premium Collection'] as CategoryFilter[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  category === cat
                    ? 'bg-[#2DD4BF] text-[#051B26] font-semibold'
                    : 'text-[#9BB7C7] hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Measures Table */}
      <section className="rounded-xl border border-[#1B4258] bg-[#0B2536] p-5">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold text-white">Semantic Model Measure Definitions</h2>
          <span className="text-xs text-[#8BAAB9] tabular-nums">
            Showing {filteredMeasures.length} of {allMeasures.length} measures
          </span>
        </div>

        {filteredMeasures.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-white">No measures match &ldquo;{query}&rdquo;</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('All');
              }}
              className="mt-3 rounded-md bg-[#2DD4BF] px-3.5 py-1.5 text-xs font-semibold text-[#051B26]"
            >
              Reset Search
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#2DD4BF]/40 text-[#2DD4BF]">
                  <th className="w-44 py-2.5 pr-4 font-semibold">Name</th>
                  <th className="py-2.5 pr-6 font-semibold">Description</th>
                  <th className="w-28 py-2.5 pr-4 text-right font-semibold whitespace-nowrap">
                    Unfiltered
                  </th>
                  <th className="w-72 py-2.5 font-semibold">DAX Expression</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#15364A]">
                {filteredMeasures.map((m) => (
                  <tr key={m.name} className="hover:bg-[#0F3147]">
                    <td className="py-3 pr-4 align-top">
                      <p className="font-semibold text-white">{m.name}</p>
                      <p className="mt-0.5 text-[11px] text-[#7E9EB0]">
                        {m.category} · <span className="font-mono">{m.sourceView}</span>
                      </p>
                    </td>
                    <td className="py-3 pr-6 align-top leading-relaxed text-[#D5E6EE]">
                      {m.description}
                    </td>
                    <td className="py-3 pr-4 text-right align-top font-mono font-semibold text-[#2DD4BF] tabular-nums whitespace-nowrap">
                      {m.unfilteredValue}
                    </td>
                    <td className="py-3 align-top">
                      <code className="block rounded bg-[#061824] px-2.5 py-1.5 font-mono text-[11px] leading-relaxed text-[#A8C4D4]">
                        {m.daxFormula}
                      </code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Denominator note */}
      <footer className="rounded-xl border border-[#1B4258] bg-[#0B2536] px-5 py-3.5 text-xs leading-relaxed text-[#A8C4D4]">
        <span className="font-semibold text-white">Metric interpretation note: </span>
        STP %, Rejection %, SLA Breach %, and payment measures use distinct denominators and are not
        interchangeable. For instance, Paid On Time % (71.2%) measures installments settled on or
        before due date, whereas Collection Rate (86.3%) is defined as 1 − Unpaid % (including late
        payments).
      </footer>
    </div>
  );
};
