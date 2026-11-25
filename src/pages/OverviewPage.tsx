import React, { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { KpiCard } from "../components/KpiCard";
import { computeRequestKpis } from "../data/dataEngine";
import { RequestDetailRow, RequestFilters } from "../data/types";

interface OverviewPageProps {
  rows: RequestDetailRow[];
  excludedCount: number;
  filters: RequestFilters;
  onChangeFilters: (next: RequestFilters) => void;
  onOpenDqAudit: () => void;
}

const SLOW_REQUEST_TYPES = new Set(["Revival", "Surrender", "Policy Loan"]);

const STATUS_COLORS: Record<string, string> = {
  Closed: "#2DD4BF",
  Rejected: "#F43F5E",
  Pending: "#FBBF24",
};

export const OverviewPage: React.FC<OverviewPageProps> = ({
  rows,
  excludedCount,
  filters,
  onChangeFilters,
  onOpenDqAudit,
}) => {
  const kpis = useMemo(() => computeRequestKpis(rows), [rows]);

  // Monthly Trend: STP % vs SLA Breach %
  const monthlyTrend = useMemo(() => {
    const map = new Map<
      string,
      { total: number; stp: number; breachSum: number; breachDenom: number }
    >();
    for (const r of rows) {
      const entry = map.get(r.received_month) ?? {
        total: 0,
        stp: 0,
        breachSum: 0,
        breachDenom: 0,
      };
      entry.total++;
      if (r.stp_flag === "Y") entry.stp++;
      if (r.sla_breach !== null) {
        entry.breachDenom++;
        entry.breachSum += r.sla_breach;
      }
      map.set(r.received_month, entry);
    }

    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, d]) => ({
        month,
        stpPct: d.total > 0 ? Number(((d.stp / d.total) * 100).toFixed(1)) : 0,
        slaBreachPct:
          d.breachDenom > 0
            ? Number(((d.breachSum / d.breachDenom) * 100).toFixed(1))
            : 0,
        requests: d.total,
      }));
  }, [rows]);

  // Request Bifurcation by Status
  const statusData = useMemo(() => {
    const counts: Record<string, number> = {
      Closed: 0,
      Rejected: 0,
      Pending: 0,
    };
    for (const r of rows) {
      counts[r.status] = (counts[r.status] ?? 0) + 1;
    }
    const total = rows.length || 1;
    return ["Closed", "Rejected", "Pending"]
      .map((name) => ({
        name,
        value: counts[name] ?? 0,
        pct: Number((((counts[name] ?? 0) / total) * 100).toFixed(1)),
      }))
      .filter((d) => d.value > 0);
  }, [rows]);

  // Avg TAT by Request Type
  const tatByType = useMemo(() => {
    const map = new Map<
      string,
      { sum: number; count: number; slaDays: number }
    >();
    for (const r of rows) {
      if (r.tat_days === null) continue;
      const e = map.get(r.request_type) ?? {
        sum: 0,
        count: 0,
        slaDays: r.sla_days,
      };
      e.sum += r.tat_days;
      e.count++;
      map.set(r.request_type, e);
    }
    return Array.from(map.entries())
      .map(([requestType, d]) => ({
        requestType,
        avgTat: Number((d.sum / d.count).toFixed(2)),
        slaDays: d.slaDays,
        isSlow: SLOW_REQUEST_TYPES.has(requestType),
      }))
      .sort((a, b) => b.avgTat - a.avgTat);
  }, [rows]);

  // STP % by Channel
  const stpByChannel = useMemo(() => {
    const map = new Map<string, { total: number; stp: number }>();
    for (const r of rows) {
      const e = map.get(r.channel) ?? { total: 0, stp: 0 };
      e.total++;
      if (r.stp_flag === "Y") e.stp++;
      map.set(r.channel, e);
    }
    return Array.from(map.entries())
      .map(([channel, d]) => ({
        channel,
        stpPct: Number(((d.stp / d.total) * 100).toFixed(1)),
        total: d.total,
      }))
      .sort((a, b) => b.stpPct - a.stpPct);
  }, [rows]);

  const toggleRequestTypeFilter = (requestType: string) => {
    onChangeFilters({
      ...filters,
      requestType: filters.requestType === requestType ? "All" : requestType,
    });
  };

  const toggleChannelFilter = (channel: string) => {
    onChangeFilters({
      ...filters,
      channel: filters.channel === channel ? "All" : channel,
    });
  };

  return (
    <div className="space-y-4">
      {/* KPI Strip: 6 cards */}
      <section
        aria-label="Key performance indicators"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6"
      >
        <KpiCard
          label="Total Requests"
          value={kpis.totalRequests.toLocaleString("en-US")}
          accent="teal"
        />
        <KpiCard
          label="Pending Requests"
          value={kpis.pendingRequests.toLocaleString("en-US")}
          accent="teal"
        />
        <KpiCard
          label="SLA Breach"
          value={`${kpis.slaBreachPct.toFixed(1)}%`}
          accent="teal"
        />
        <KpiCard
          label="STP"
          value={`${kpis.stpPct.toFixed(1)}%`}
          accent="teal"
        />
        <KpiCard
          label="Rejection"
          value={`${kpis.rejectionPct.toFixed(1)}%`}
          accent="teal"
        />
        <KpiCard
          label="Avg TAT"
          value={`${kpis.avgTatDays.toFixed(1)} days`}
          accent="teal"
        />
      </section>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-[#1B4258] bg-[#0B2536] p-10 text-center">
          <p className="text-sm font-semibold text-white">
            No requests match the active filters.
          </p>
          <p className="mt-1 text-xs text-[#8BAAB9]">
            Adjust Month, Channel, or Request Type filters to inspect
            operational metrics.
          </p>
          <button
            type="button"
            onClick={() =>
              onChangeFilters({
                month: "All",
                channel: "All",
                requestType: "All",
              })
            }
            className="mt-4 rounded-md bg-[#2DD4BF] px-4 py-2 text-xs font-semibold text-[#051B26] hover:bg-[#5EEAD4]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          {/* Row 2: Monthly Trend + Status Bifurcation */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <article className="rounded-xl border border-[#1B4258] bg-[#0B2536] p-5">
              <div className="mb-4 flex items-baseline justify-between gap-2">
                <h2 className="text-sm font-semibold text-white">
                  Monthly Trend: STP % vs SLA Breach %
                </h2>
                <span className="text-xs text-[#7E9EB0]">Jul – Sep 2026</span>
              </div>
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={monthlyTrend}
                    margin={{ top: 18, right: 24, left: 0, bottom: 8 }}
                  >
                    <CartesianGrid
                      stroke="#16394E"
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      stroke="#8BAAB9"
                      tick={{ fill: "#A8C4D4", fontSize: 12 }}
                      axisLine={{ stroke: "#1E465E" }}
                      tickLine={false}
                    />
                    <YAxis
                      stroke="#8BAAB9"
                      tick={{ fill: "#A8C4D4", fontSize: 11 }}
                      tickFormatter={(v) => `${v}%`}
                      domain={["auto", "auto"]}
                      axisLine={false}
                      tickLine={false}
                      width={42}
                    />

                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#061824",
                        border: "1px solid #2DD4BF",
                        borderRadius: "8px",
                        fontSize: "12px",
                        color: "#E6F1F5",
                        padding: "10px 12px",
                      }}
                      labelStyle={{
                        color: "#5EEAD4",
                        fontWeight: 600,
                        marginBottom: "4px",
                      }}
                      itemStyle={{
                        color: "#E6F1F5",
                        fontSize: "12px",
                      }}
                      formatter={(value: number, name: string) => [
                        `${value.toFixed(1)}%`,
                        name,
                      ]}
                    />

                    <Line
                      type="monotone"
                      dataKey="stpPct"
                      name="STP %"
                      stroke="#2DD4BF"
                      strokeWidth={2.5}
                      dot={{
                        r: 4.5,
                        fill: "#2DD4BF",
                        stroke: "#0B2536",
                        strokeWidth: 1.5,
                      }}
                      activeDot={{ r: 6 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="slaBreachPct"
                      name="SLA Breach %"
                      stroke="#F97316"
                      strokeWidth={2.5}
                      dot={{
                        r: 4.5,
                        fill: "#F97316",
                        stroke: "#0B2536",
                        strokeWidth: 1.5,
                      }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="rounded-xl border border-[#1B4258] bg-[#0B2536] p-5">
              <div className="mb-4 flex items-baseline justify-between gap-2">
                <h2 className="text-sm font-semibold text-white">
                  Request Bifurcation by Status
                </h2>
                <span className="text-xs text-[#7E9EB0] tabular-nums">
                  {kpis.totalRequests.toLocaleString("en-US")} clean requests
                </span>
              </div>
              <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
                <div className="relative h-[220px] sm:col-span-7">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={58}
                        outerRadius={88}
                        paddingAngle={1.5}
                        stroke="#0B2536"
                        strokeWidth={2}
                      >
                        {statusData.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={STATUS_COLORS[entry.name] ?? "#38BDF8"}
                          />
                        ))}
                      </Pie>

                      <Tooltip
                       position={{ x: 10, y: 10 }}
                        contentStyle={{
                          backgroundColor: "#061824",
                          border: "1px solid #2DD4BF",
                          borderRadius: "8px",
                          fontSize: "12px",
                          color: "#E6F1F5",
                          padding: "10px 12px",
                        }}
                        labelStyle={{
                          color: "#5EEAD4",
                          fontWeight: 600,
                          marginBottom: "4px",
                        }}
                        itemStyle={{
                          color: "#E6F1F5",
                          fontSize: "12px",
                        }}
                        formatter={(value: number, name: string) => [
                          `${value.toLocaleString("en-US")} (${(
                            (value / (kpis.totalRequests || 1)) *
                            100
                          ).toFixed(1)}%)`,
                          name,
                        ]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-mono text-2xl font-bold text-white tabular-nums">
                      {kpis.totalRequests.toLocaleString("en-US")}
                    </span>
                    <span className="text-[11px] text-[#8BAAB9]">Total</span>
                  </div>
                </div>

                <div className="space-y-3 sm:col-span-5">
                  {statusData.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between border-b border-[#16394E] pb-2.5 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: STATUS_COLORS[item.name] }}
                        />
                        <span className="text-xs font-medium text-[#D5E6EE]">
                          {item.name}
                        </span>
                      </div>
                      <div className="text-right font-mono text-xs tabular-nums">
                        <span className="font-semibold text-white">
                          {item.value.toLocaleString("en-US")}
                        </span>
                        <span className="ml-1.5 text-[#8BAAB9]">
                          ({item.pct.toFixed(1)}%)
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          </div>

          {/* Row 3: Avg TAT by Request Type + STP % by Channel */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <article className="rounded-xl border border-[#1B4258] bg-[#0B2536] p-5">
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <h2 className="text-sm font-semibold text-white">
                  Avg TAT by Request Type
                </h2>
                <span className="text-xs text-[#7E9EB0]">
                  Click bar to filter · Orange = 7-day SLA types
                </span>
              </div>
              <div className="h-[268px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={tatByType}
                    layout="vertical"
                    margin={{ top: 4, right: 42, left: 8, bottom: 4 }}
                  >
                    <CartesianGrid
                      stroke="#16394E"
                      strokeDasharray="3 3"
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      stroke="#8BAAB9"
                      tick={{ fill: "#8BAAB9", fontSize: 11 }}
                      tickFormatter={(v) => `${v}d`}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="requestType"
                      width={136}
                      tick={{ fill: "#D5E6EE", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <Tooltip
                      cursor={{ fill: "rgba(45, 212, 191, 0.08)" }}
                      contentStyle={{
                        backgroundColor: "#061824",
                        border: "1px solid #2DD4BF",
                        borderRadius: "8px",
                        fontSize: "12px",
                        color: "#E6F1F5",
                        padding: "10px 12px",
                      }}
                      labelStyle={{
                        color: "#5EEAD4",
                        fontWeight: 600,
                        marginBottom: "4px",
                      }}
                      itemStyle={{
                        color: "#E6F1F5",
                        fontSize: "12px",
                      }}
                      formatter={(value: number, _name, item) => [
                        `${value.toFixed(1)} days (SLA: ${item.payload.slaDays}d)`,
                        "Avg TAT",
                      ]}
                    />

                    <Bar
                      dataKey="avgTat"
                      radius={[0, 4, 4, 0]}
                      barSize={16}
                      onClick={(d) =>
                        d?.requestType &&
                        toggleRequestTypeFilter(String(d.requestType))
                      }
                      className="cursor-pointer"
                    >
                      {tatByType.map((entry) => (
                        <Cell
                          key={entry.requestType}
                          fill={entry.isSlow ? "#F97316" : "#2DD4BF"}
                          fillOpacity={
                            filters.requestType === "All" ||
                            filters.requestType === entry.requestType
                              ? 1
                              : 0.35
                          }
                        />
                      ))}
                      <LabelList
                        dataKey="avgTat"
                        position="right"
                        formatter={(v: number) => `${v.toFixed(1)}d`}
                        style={{
                          fill: "#C2DAE6",
                          fontSize: 11,
                          fontFamily: "JetBrains Mono",
                        }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="rounded-xl border border-[#1B4258] bg-[#0B2536] p-5">
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <h2 className="text-sm font-semibold text-white">
                  STP % by Channel
                </h2>
                <span className="text-xs text-[#7E9EB0]">
                  Click bar to filter channel
                </span>
              </div>
              <div className="h-[268px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stpByChannel}
                    layout="vertical"
                    margin={{ top: 8, right: 48, left: 8, bottom: 8 }}
                  >
                    <CartesianGrid
                      stroke="#16394E"
                      strokeDasharray="3 3"
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      domain={[0, 60]}
                      stroke="#8BAAB9"
                      tick={{ fill: "#8BAAB9", fontSize: 11 }}
                      tickFormatter={(v) => `${v}%`}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="channel"
                      width={96}
                      tick={{ fill: "#D5E6EE", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <Tooltip
                      cursor={{ fill: "rgba(45, 212, 191, 0.08)" }}
                      contentStyle={{
                        backgroundColor: "#061824",
                        border: "1px solid #2DD4BF",
                        borderRadius: "8px",
                        fontSize: "12px",
                        color: "#E6F1F5",
                        padding: "10px 12px",
                      }}
                      labelStyle={{
                        color: "#5EEAD4",
                        fontWeight: 600,
                        marginBottom: "4px",
                      }}
                      itemStyle={{
                        color: "#E6F1F5",
                        fontSize: "12px",
                      }}
                      formatter={(value: number, _name, item) => [
                        `${value.toFixed(1)}% (${item.payload.total.toLocaleString("en-US")} requests)`,
                        "STP %",
                      ]}
                    />

                    <Bar
                      dataKey="stpPct"
                      radius={[0, 4, 4, 0]}
                      barSize={22}
                      onClick={(d) =>
                        d?.channel && toggleChannelFilter(String(d.channel))
                      }
                      className="cursor-pointer"
                    >
                      {stpByChannel.map((entry) => (
                        <Cell
                          key={entry.channel}
                          fill="#2DD4BF"
                          fillOpacity={
                            filters.channel === "All" ||
                            filters.channel === entry.channel
                              ? 1
                              : 0.35
                          }
                        />
                      ))}
                      <LabelList
                        dataKey="stpPct"
                        position="right"
                        formatter={(v: number) => `${v.toFixed(1)}%`}
                        style={{
                          fill: "#C2DAE6",
                          fontSize: 11,
                          fontFamily: "JetBrains Mono",
                        }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>
          </div>
        </>
      )}

      {/* Bottom Data Quality & Methodology Note */}
      <footer className="flex flex-col justify-between gap-3 rounded-xl border border-[#1B4258] bg-[#0B2536] px-5 py-3.5 sm:flex-row sm:items-center">
        <div className="text-xs leading-relaxed text-[#A8C4D4]">
          <span className="font-semibold text-white">Note: </span>
          {excludedCount} records with data quality issues excluded (duplicates,
          missing or invalid dates, missing reject reasons). STP % = requests
          with no manual touch ÷ all requests. SLA: 3 days for simple requests,
          7 days for Policy Loan, Surrender, and Revival. Synthetic dataset.
        </div>
        <button
          type="button"
          onClick={onOpenDqAudit}
          className="shrink-0 rounded-md border border-[#245773] bg-[#0E3147] px-3 py-1.5 text-xs font-medium text-[#2DD4BF] transition-colors hover:bg-[#14405C] whitespace-nowrap"
        >
          Inspect {excludedCount} Excluded Rows
        </button>
      </footer>
    </div>
  );
};
