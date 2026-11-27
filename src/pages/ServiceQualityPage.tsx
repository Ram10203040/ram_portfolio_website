import React, { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { X } from "lucide-react";
import { KpiCard } from "../components/KpiCard";
import { computeRequestKpis } from "../data/dataEngine";
import { AgeBucket, RequestDetailRow, RequestFilters } from "../data/types";

interface ServiceQualityPageProps {
  rows: RequestDetailRow[];
  filters: RequestFilters;
  onChangeFilters: (next: RequestFilters) => void;
}

const CHANNEL_LINE_COLORS: Record<string, string> = {
  Portal: "#E879F9",
  "Mobile App": "#A855F7",
  "Call Center": "#6366F1",
  Branch: "#38BDF8",
  Distributor: "#F97316",
};

function getBreachBarColor(pct: number): string {
  if (pct >= 54) return "#F43F5E";
  if (pct >= 49) return "#F97316";
  if (pct >= 46) return "#FBBF24";
  if (pct >= 30) return "#3B82F6";
  return "#2DD4BF";
}

function getChannelBreachColor(pct: number): string {
  if (pct >= 50) return "#F43F5E";
  if (pct >= 40) return "#F97316";
  if (pct >= 25) return "#FBBF24";
  if (pct >= 16.1) return "#3B82F6";
  return "#2DD4BF";
}

function getRejectBarColor(idx: number): string {
  if (idx === 0) return "#F43F5E";
  if (idx === 1) return "#F97316";
  if (idx === 2) return "#FBBF24";
  return "#2DD4BF";
}

export const ServiceQualityPage: React.FC<ServiceQualityPageProps> = ({
  rows,
  filters,
  onChangeFilters,
}) => {
  const [selectedBucket, setSelectedBucket] = useState<AgeBucket | null>(null);
  const kpis = useMemo(() => computeRequestKpis(rows), [rows]);

  // SLA Breach % by Request Type
  const breachByType = useMemo(() => {
    const map = new Map<string, { sum: number; count: number }>();
    for (const r of rows) {
      if (r.sla_breach === null) continue;
      const e = map.get(r.request_type) ?? { sum: 0, count: 0 };
      e.sum += r.sla_breach;
      e.count++;
      map.set(r.request_type, e);
    }
    return Array.from(map.entries())
      .map(([requestType, d]) => ({
        requestType,
        breachPct: Number(((d.sum / d.count) * 100).toFixed(1)),
        breaches: d.sum,
      }))
      .sort((a, b) => b.breachPct - a.breachPct);
  }, [rows]);

  // SLA Breach % by Channel
  const breachByChannel = useMemo(() => {
    const map = new Map<string, { sum: number; count: number }>();
    for (const r of rows) {
      if (r.sla_breach === null) continue;
      const e = map.get(r.channel) ?? { sum: 0, count: 0 };
      e.sum += r.sla_breach;
      e.count++;
      map.set(r.channel, e);
    }
    return Array.from(map.entries())
      .map(([channel, d]) => ({
        channel,
        breachPct: Number(((d.sum / d.count) * 100).toFixed(1)),
        breaches: d.sum,
      }))
      .sort((a, b) => b.breachPct - a.breachPct);
  }, [rows]);

  // Rejections by Reject Reason
  const rejectionsByReason = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of rows) {
      if (r.status !== "Rejected" || !r.reject_reason) continue;
      map.set(r.reject_reason, (map.get(r.reject_reason) ?? 0) + 1);
    }
    return Array.from(map.entries())
      .map(([reason, count]) => ({ reason, count }))
      .sort((a, b) => b.count - a.count);
  }, [rows]);

  // Pending Requests by Age Bucket
  const pendingByBucket = useMemo(() => {
    const order: AgeBucket[] = ["0-3 days", "4-7 days", ">7 days"];
    const map = new Map<AgeBucket, number>([
      ["0-3 days", 0],
      ["4-7 days", 0],
      [">7 days", 0],
    ]);
    for (const r of rows) {
      if (r.status === "Pending" && r.age_bucket) {
        map.set(r.age_bucket, (map.get(r.age_bucket) ?? 0) + 1);
      }
    }
    return order.map((bucket) => ({ bucket, count: map.get(bucket) ?? 0 }));
  }, [rows]);

  // Pending requests filtered by selected bucket (for interactive backlog drilldown)
  const backlogDrilldown = useMemo(() => {
    if (!selectedBucket) return [];
    return rows
      .filter((r) => r.status === "Pending" && r.age_bucket === selectedBucket)
      .sort((a, b) => (b.age_days ?? 0) - (a.age_days ?? 0));
  }, [rows, selectedBucket]);

  // STP % by Received Month and Channel (both line chart & pivot table)
  const { monthsList, channelNames, stpTrendRows, stpMatrix } = useMemo(() => {
    const months = Array.from(
      new Set(rows.map((r) => r.received_month)),
    ).sort();
    const channels = Array.from(new Set(rows.map((r) => r.channel))).sort();

    const cellMap = new Map<string, { total: number; stp: number }>();
    const monthTotals = new Map<string, { total: number; stp: number }>();
    const channelTotals = new Map<string, { total: number; stp: number }>();

    for (const r of rows) {
      const ck = `${r.channel}|${r.received_month}`;
      const c = cellMap.get(ck) ?? { total: 0, stp: 0 };
      c.total++;
      if (r.stp_flag === "Y") c.stp++;
      cellMap.set(ck, c);

      const mt = monthTotals.get(r.received_month) ?? { total: 0, stp: 0 };
      mt.total++;
      if (r.stp_flag === "Y") mt.stp++;
      monthTotals.set(r.received_month, mt);

      const ct = channelTotals.get(r.channel) ?? { total: 0, stp: 0 };
      ct.total++;
      if (r.stp_flag === "Y") ct.stp++;
      channelTotals.set(r.channel, ct);
    }

    const trend = months.map((m) => {
      const point: Record<string, string | number> = { month: m };
      for (const ch of channels) {
        const d = cellMap.get(`${ch}|${m}`);
        point[ch] =
          d && d.total > 0 ? Number(((d.stp / d.total) * 100).toFixed(1)) : 0;
      }
      return point;
    });

    const matrix = channels.map((ch) => {
      const byMonth: Record<string, number | null> = {};
      for (const m of months) {
        const d = cellMap.get(`${ch}|${m}`);
        byMonth[m] =
          d && d.total > 0
            ? Number(((d.stp / d.total) * 100).toFixed(1))
            : null;
      }
      const tot = channelTotals.get(ch);
      return {
        channel: ch,
        byMonth,
        totalPct:
          tot && tot.total > 0
            ? Number(((tot.stp / tot.total) * 100).toFixed(1))
            : 0,
      };
    });

    const grandByMonth: Record<string, number | null> = {};
    for (const m of months) {
      const mt = monthTotals.get(m);
      grandByMonth[m] =
        mt && mt.total > 0
          ? Number(((mt.stp / mt.total) * 100).toFixed(1))
          : null;
    }

    return {
      monthsList: months,
      channelNames: channels,
      stpTrendRows: trend,
      stpMatrix: { rows: matrix, grandByMonth },
    };
  }, [rows]);

  return (
    <div className="space-y-4">
      {/* KPI Strip: 4 cards */}
      <section
        aria-label="Service quality indicators"
        className="grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        <KpiCard
          label="SLA Breaches"
          value={kpis.slaBreaches.toLocaleString("en-US")}
          subtext={`${kpis.slaBreachPct.toFixed(1)}% of ${kpis.slaEvaluatedCount.toLocaleString("en-US")} closed`}
          accent="teal"
        />
        <KpiCard
          label="Pending > 7 days"
          value={kpis.pendingOver7Days.toLocaleString("en-US")}
          subtext="Click to inspect overdue queue"
          accent="teal"
          onClick={() => setSelectedBucket(">7 days")}
        />
        <KpiCard
          label="Rejections"
          value={kpis.rejectedRequests.toLocaleString("en-US")}
          subtext={`${kpis.rejectionPct.toFixed(1)}% rejection rate`}
          accent="teal"
        />
        <KpiCard
          label="Top Rejection Share"
          value={`${kpis.topRejectionSharePct.toFixed(1)}%`}
          subtext="Policy not in force ÷ rejections"
          accent="teal"
        />
      </section>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-[#1B4258] bg-[#0B2536] p-10 text-center">
          <p className="text-sm font-semibold text-white">
            No requests match the active filters.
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
          {/* Row 2: 3 Horizontal Bar Charts */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            {/* SLA Breach % by Request Type */}
            <article className="rounded-xl border border-[#1B4258] bg-[#0B2536] p-4">
              <h2 className="mb-3 text-center text-sm font-semibold text-white">
                SLA Breach % by Request Type
              </h2>
              <div className="h-[268px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={breachByType}
                    layout="vertical"
                    margin={{ top: 4, right: 44, left: 4, bottom: 4 }}
                  >
                    <XAxis type="number" hide domain={[0, 82]} />
                    <YAxis
                      type="category"
                      dataKey="requestType"
                      width={126}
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
                    />
                    <Bar
                      dataKey="breachPct"
                      radius={[0, 4, 4, 0]}
                      barSize={15}
                      onClick={(d) =>
                        d?.requestType &&
                        onChangeFilters({
                          ...filters,
                          requestType:
                            filters.requestType === String(d.requestType)
                              ? "All"
                              : String(d.requestType),
                        })
                      }
                      className="cursor-pointer"
                    >
                      {breachByType.map((entry) => (
                        <Cell
                          key={entry.requestType}
                          fill={getBreachBarColor(entry.breachPct)}
                        />
                      ))}
                      <LabelList
                        dataKey="breachPct"
                        position="right"
                        formatter={(v: number) => `${v.toFixed(1)}%`}
                        style={{
                          fill: "#E6F1F5",
                          fontSize: 11,
                          fontFamily: "JetBrains Mono",
                        }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>

            {/* SLA Breach % by Channel */}
            <article className="rounded-xl border border-[#1B4258] bg-[#0B2536] p-4">
              <h2 className="mb-3 text-center text-sm font-semibold text-white">
                SLA Breach % by Channel
              </h2>
              <div className="h-[268px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={breachByChannel}
                    layout="vertical"
                    margin={{ top: 10, right: 48, left: 4, bottom: 10 }}
                  >
                    <XAxis type="number" hide domain={[0, 68]} />
                    <YAxis
                      type="category"
                      dataKey="channel"
                      width={86}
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
                      formatter={(val: number, _name, item) => [
                        `${val.toFixed(1)}% (${item.payload.breaches} breaches)`,
                        "SLA Breach",
                      ]}
                    />
                    <Bar
                      dataKey="breachPct"
                      radius={[0, 4, 4, 0]}
                      barSize={24}
                      onClick={(d) =>
                        d?.channel &&
                        onChangeFilters({
                          ...filters,
                          channel:
                            filters.channel === String(d.channel)
                              ? "All"
                              : String(d.channel),
                        })
                      }
                      className="cursor-pointer"
                    >
                      {breachByChannel.map((entry) => (
                        <Cell
                          key={entry.channel}
                          fill={getChannelBreachColor(entry.breachPct)}
                        />
                      ))}
                      <LabelList
                        dataKey="breachPct"
                        position="right"
                        formatter={(v: number) => `${v.toFixed(1)}%`}
                        style={{
                          fill: "#E6F1F5",
                          fontSize: 11,
                          fontFamily: "JetBrains Mono",
                        }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>

            {/* Rejections by Reject Reason */}
            <article className="rounded-xl border border-[#1B4258] bg-[#0B2536] p-4">
              <h2 className="mb-3 text-center text-sm font-semibold text-white">
                Rejections by Reject Reason
              </h2>
              <div className="h-[268px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={rejectionsByReason}
                    layout="vertical"
                    margin={{ top: 8, right: 38, left: 4, bottom: 8 }}
                  >
                    <XAxis type="number" hide />
                    <YAxis
                      type="category"
                      dataKey="reason"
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
                      formatter={(val: number) => [
                        `${val} (${((val / (kpis.rejectedRequests || 1)) * 100).toFixed(1)}%)`,
                        "Rejections",
                      ]}
                    />

                    <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={20}>
                      {rejectionsByReason.map((entry, idx) => (
                        <Cell
                          key={entry.reason}
                          fill={getRejectBarColor(idx)}
                        />
                      ))}
                      <LabelList
                        dataKey="count"
                        position="right"
                        style={{
                          fill: "#E6F1F5",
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

          {/* Row 3: Pending Requests by Age Bucket + STP Trend by Channel + STP Matrix Table */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            {/* Pending Requests by Age Bucket */}
            <article className="rounded-xl border border-[#1B4258] bg-[#0B2536] p-4">
              <div className="mb-2 flex items-baseline justify-between">
                <h2 className="text-sm font-semibold text-white">
                  Pending Requests by Age Bucket
                </h2>
                <span className="text-[11px] text-[#7E9EB0]">
                  Click bar to drill down
                </span>
              </div>
              <div className="h-[236px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={pendingByBucket}
                    margin={{ top: 24, right: 16, left: 16, bottom: 6 }}
                  >
                    <XAxis
                      dataKey="bucket"
                      tick={{ fill: "#D5E6EE", fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis hide />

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
                      formatter={(val: number) => [val, "Pending Requests"]}
                    />

                    <Bar
                      dataKey="count"
                      radius={[4, 4, 0, 0]}
                      barSize={46}
                      onClick={(d) =>
                        d?.bucket && setSelectedBucket(d.bucket as AgeBucket)
                      }
                      className="cursor-pointer"
                    >
                      {pendingByBucket.map((entry) => (
                        <Cell
                          key={entry.bucket}
                          fill={
                            entry.bucket === ">7 days" ? "#F97316" : "#2DD4BF"
                          }
                        />
                      ))}
                      <LabelList
                        dataKey="count"
                        position="top"
                        style={{
                          fill: "#E6F1F5",
                          fontSize: 12,
                          fontFamily: "JetBrains Mono",
                        }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>

            {/* STP % by Received Month and Channel */}
            <article className="rounded-xl border border-[#1B4258] bg-[#0B2536] p-4">
              <h2 className="mb-2 text-center text-sm font-semibold text-white">
                STP % by Received Month and Channel
              </h2>
              <div className="h-[236px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={stpTrendRows}
                    margin={{ top: 12, right: 16, left: 0, bottom: 4 }}
                  >
                    <CartesianGrid
                      stroke="#16394E"
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: "#A8C4D4", fontSize: 11 }}
                      axisLine={{ stroke: "#1E465E" }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "#A8C4D4", fontSize: 11 }}
                      tickFormatter={(v) => `${v}%`}
                      axisLine={false}
                      tickLine={false}
                      width={38}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#061824",
                        border: "1px solid #22506B",
                        borderRadius: "8px",
                        fontSize: "12px",
                        color: "#E6F1F5",
                      }}
                      formatter={(val: number, name: string) => [
                        `${val.toFixed(1)}%`,
                        name,
                      ]}
                    />
                    <Legend
                      iconType="circle"
                      wrapperStyle={{ fontSize: "11px", color: "#C2DAE6" }}
                    />
                    {channelNames.map((ch) => (
                      <Line
                        key={ch}
                        type="monotone"
                        dataKey={ch}
                        stroke={CHANNEL_LINE_COLORS[ch] ?? "#2DD4BF"}
                        strokeWidth={2}
                        dot={{ r: 3.5 }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </article>

            {/* STP % by Channel & Month Matrix */}
            <article className="rounded-xl border border-[#1B4258] bg-[#0B2536] p-4">
              <h2 className="mb-3 text-center text-sm font-semibold text-white">
                STP % by Channel &amp; Month
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#2DD4BF]/40 text-[#C2DAE6]">
                      <th className="py-2 pr-2 text-left font-semibold">
                        Channel
                      </th>
                      {monthsList.map((m) => (
                        <th
                          key={m}
                          className="px-2 py-2 text-right font-mono font-semibold"
                        >
                          {m}
                        </th>
                      ))}
                      <th className="py-2 pl-2 text-right font-semibold">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#15364A]">
                    {stpMatrix.rows.map((row) => (
                      <tr key={row.channel} className="hover:bg-[#0F3147]">
                        <td className="py-2.5 pr-2 font-medium text-[#E6F1F5] whitespace-nowrap">
                          {row.channel}
                        </td>
                        {monthsList.map((m) => (
                          <td
                            key={m}
                            className="px-2 py-2.5 text-right font-mono text-[#C2DAE6] tabular-nums"
                          >
                            {row.byMonth[m] !== null
                              ? `${row.byMonth[m]?.toFixed(1)}%`
                              : "—"}
                          </td>
                        ))}
                        <td className="py-2.5 pl-2 text-right font-mono font-semibold text-white tabular-nums">
                          {row.totalPct.toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-[#2DD4BF]/40 bg-[#081F2E] font-bold text-white">
                      <td className="py-2.5 pr-2">Total</td>
                      {monthsList.map((m) => (
                        <td
                          key={m}
                          className="px-2 py-2.5 text-right font-mono tabular-nums"
                        >
                          {stpMatrix.grandByMonth[m] !== null
                            ? `${stpMatrix.grandByMonth[m]?.toFixed(1)}%`
                            : "—"}
                        </td>
                      ))}
                      <td className="py-2.5 pl-2 text-right font-mono text-[#2DD4BF] tabular-nums">
                        {kpis.stpPct.toFixed(1)}%
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </article>
          </div>
        </>
      )}

      {/* Interactive Backlog Queue Drill-down Panel */}
      {selectedBucket && (
        <section className="rounded-xl border border-[#2DD4BF]/40 bg-[#081F2E] p-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Pending Queue Action List — Age Bucket: {selectedBucket}
              </h3>
              <p className="text-xs text-[#8BAAB9] tabular-nums">
                {backlogDrilldown.length} pending requests as of 30 Sep 2026
                (sorted oldest first)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedBucket(null)}
              aria-label="Close pending queue"
              className="rounded-md p-1.5 text-[#8BAAB9] hover:bg-[#11354A] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="max-h-[260px] overflow-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#1A3F55] text-[#8BAAB9]">
                  <th className="py-2 pr-3 font-semibold">Request ID</th>
                  <th className="py-2 pr-3 font-semibold">Policy No</th>
                  <th className="py-2 pr-3 font-semibold">Request Type</th>
                  <th className="py-2 pr-3 font-semibold">Channel</th>
                  <th className="py-2 pr-3 font-semibold">City</th>
                  <th className="py-2 pr-3 font-semibold">Received Date</th>
                  <th className="py-2 text-right font-semibold">Age (Days)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#133245]">
                {backlogDrilldown.slice(0, 50).map((r) => (
                  <tr key={r.request_id} className="hover:bg-[#0E2E42]">
                    <td className="py-2 pr-3 font-mono text-white tabular-nums">
                      {r.request_id}
                    </td>
                    <td className="py-2 pr-3 font-mono text-[#C2DAE6]">
                      {r.policy_no}
                    </td>
                    <td className="py-2 pr-3 text-[#D5E6EE]">
                      {r.request_type}
                    </td>
                    <td className="py-2 pr-3 text-[#A8C4D4]">{r.channel}</td>
                    <td className="py-2 pr-3 text-[#A8C4D4]">{r.city}</td>
                    <td className="py-2 pr-3 font-mono text-[#A8C4D4] tabular-nums">
                      {r.received_date}
                    </td>
                    <td
                      className={`py-2 text-right font-mono font-semibold tabular-nums ${
                        (r.age_days ?? 0) > 7
                          ? "text-[#FB923C]"
                          : "text-[#2DD4BF]"
                      }`}
                    >
                      {r.age_days}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
