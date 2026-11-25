import React, { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import { KpiCard } from "../components/KpiCard";
import {
  computePremiumKpis,
  formatDateDdMmmYy,
  formatMonthShort,
} from "../data/dataEngine";
import { PremiumDetailRow, PremiumFilters } from "../data/types";

interface PremiumCollectionPageProps {
  rows: PremiumDetailRow[];
  filters: PremiumFilters;
  onChangeFilters: (next: PremiumFilters) => void;
}

type TreeDimension = "plan_code" | "premium_mode" | "policy_status";

const DIMENSION_LABELS: Record<TreeDimension, string> = {
  plan_code: "Plan Code",
  premium_mode: "Premium Mode",
  policy_status: "Policy Status",
};

function getHeatBg(pct: number | null): string {
  if (pct === null || pct <= 0) return "transparent";
  const clamped = Math.min(pct / 26, 1);
  // Subtle deep rose heat matching Power BI matrix
  const alpha = (0.08 + clamped * 0.72).toFixed(2);
  return `rgba(225, 59, 86, ${alpha})`;
}

const CollectionGauge: React.FC<{ ratePct: number; targetPct: number }> = ({
  ratePct,
  targetPct,
}) => {
  const clampedRate = Math.max(0, Math.min(100, ratePct));
  const clampedTarget = Math.max(0, Math.min(100, targetPct));

  // Semi-circle geometry (180 degrees from left 180deg to right 0deg)
  const cx = 140;
  const cy = 128;
  const r = 92;
  const strokeWidth = 28;

  const polarToCartesian = (angleDeg: number, radius = r) => {
    const rad = (angleDeg * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy - radius * Math.sin(rad),
    };
  };

  // Angle maps 0% -> 180deg, 100% -> 0deg
  const rateAngle = 180 - (clampedRate / 100) * 180;
  const targetAngle = 180 - (clampedTarget / 100) * 180;

  const startPt = polarToCartesian(180);
  const endTrackPt = polarToCartesian(0);
  const ratePt = polarToCartesian(rateAngle);

  const trackPath = `M ${startPt.x} ${startPt.y} A ${r} ${r} 0 0 1 ${endTrackPt.x} ${endTrackPt.y}`;
  const valuePath =
    clampedRate > 0
      ? `M ${startPt.x} ${startPt.y} A ${r} ${r} 0 0 1 ${ratePt.x} ${ratePt.y}`
      : "";

  const targetInner = polarToCartesian(targetAngle, r - strokeWidth / 2 - 4);
  const targetOuter = polarToCartesian(targetAngle, r + strokeWidth / 2 + 4);
  const targetLabelPt = polarToCartesian(targetAngle, r + strokeWidth / 2 + 22);

  return (
    <div className="flex flex-col items-center justify-center">
      <svg
        viewBox="0 0 280 164"
        className="w-full max-w-[290px]"
        role="img"
        aria-label={`Collection rate ${clampedRate.toFixed(1)}% vs target ${clampedTarget.toFixed(1)}%`}
      >
        {/* Background track */}
        <path
          d={trackPath}
          fill="none"
          stroke="#4F6B7A"
          strokeOpacity="0.45"
          strokeWidth={strokeWidth}
          strokeLinecap="butt"
        />
        {/* Value arc */}
        {valuePath && (
          <path
            d={valuePath}
            fill="none"
            stroke="#2DD4BF"
            strokeWidth={strokeWidth}
            strokeLinecap="butt"
          />
        )}
        {/* Target needle */}
        <line
          x1={targetInner.x}
          y1={targetInner.y}
          x2={targetOuter.x}
          y2={targetOuter.y}
          stroke="#F97316"
          strokeWidth={3}
          strokeLinecap="round"
        />
        <text
          x={targetLabelPt.x}
          y={targetLabelPt.y}
          textAnchor="middle"
          fill="#E6F1F5"
          fontSize="11"
          fontFamily="JetBrains Mono"
        >
          {clampedTarget.toFixed(1)}%
        </text>

        {/* Center KPI value */}
        <text
          x={cx}
          y={cy - 10}
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="30"
          fontWeight="700"
          fontFamily="JetBrains Mono"
        >
          {clampedRate.toFixed(1)}%
        </text>
        <text
          x={cx}
          y={cy + 10}
          textAnchor="middle"
          fill="#8BAAB9"
          fontSize="10"
          fontFamily="DM Sans"
        >
          Illustrative Target: {clampedTarget.toFixed(0)}%
        </text>

        {/* End labels */}
        <text
          x={startPt.x - 10}
          y={cy + 22}
          textAnchor="start"
          fill="#C2DAE6"
          fontSize="11"
          fontFamily="JetBrains Mono"
        >
          0.0%
        </text>
        <text
          x={endTrackPt.x + 10}
          y={cy + 22}
          textAnchor="end"
          fill="#C2DAE6"
          fontSize="11"
          fontFamily="JetBrains Mono"
        >
          100.0%
        </text>
      </svg>
    </div>
  );
};

export const PremiumCollectionPage: React.FC<PremiumCollectionPageProps> = ({
  rows,
  filters,
  onChangeFilters,
}) => {
  const [dim1, setDim1] = useState<TreeDimension>("plan_code");
  const [dim2, setDim2] = useState<TreeDimension>("premium_mode");
  const [selectedNode1, setSelectedNode1] = useState<string | null>(null);

  const kpis = useMemo(() => computePremiumKpis(rows), [rows]);

  // Waterfall Breakdown (₹ Cr)
  const waterfallData = useMemo(() => {
    const p1 = Number(kpis.paidOnTimeCr.toFixed(2));
    const p2 = Number(kpis.paidLateCr.toFixed(2));
    const p3 = Number(kpis.unpaidCr.toFixed(2));
    const total = Number(kpis.premiumDueCr.toFixed(2));
    return [
      {
        name: "Paid on time",
        base: 0,
        value: p1,
        display: p1,
        color: "#2DD4BF",
      },
      { name: "Paid late", base: p1, value: p2, display: p2, color: "#2DD4BF" },
      {
        name: "Unpaid",
        base: Number((p1 + p2).toFixed(2)),
        value: p3,
        display: p3,
        color: "#2DD4BF",
      },
      {
        name: "Total",
        base: 0,
        value: total,
        display: total,
        color: "#38BDF8",
      },
    ];
  }, [kpis]);

  // Decomposition Tree for Unpaid Premium (₹ Cr)
  const treeData = useMemo(() => {
    const unpaidRows = rows.filter((r) => r.payment_status === "Unpaid");
    const totalUnpaidCr =
      unpaidRows.reduce((s, r) => s + r.amount, 0) / 10_000_000;

    const lvl1Map = new Map<string, number>();
    for (const r of unpaidRows) {
      const k = r[dim1];
      lvl1Map.set(k, (lvl1Map.get(k) ?? 0) + r.amount);
    }
    const level1 = Array.from(lvl1Map.entries())
      .map(([key, amt]) => ({ key, amountCr: amt / 10_000_000 }))
      .sort((a, b) => b.amountCr - a.amountCr);

    const activeKey =
      selectedNode1 && level1.some((x) => x.key === selectedNode1)
        ? selectedNode1
        : (level1[0]?.key ?? null);

    const lvl2Map = new Map<string, number>();
    if (activeKey) {
      for (const r of unpaidRows) {
        if (r[dim1] !== activeKey) continue;
        const k = r[dim2];
        lvl2Map.set(k, (lvl2Map.get(k) ?? 0) + r.amount);
      }
    }
    const level2 = Array.from(lvl2Map.entries())
      .map(([key, amt]) => ({ key, amountCr: amt / 10_000_000 }))
      .sort((a, b) => b.amountCr - a.amountCr);

    return { totalUnpaidCr, level1, activeKey, level2 };
  }, [rows, dim1, dim2, selectedNode1]);

  // Heatmap Matrix: Unpaid % by Premium Mode and Due Month
  const heatmap = useMemo(() => {
    const months = Array.from(new Set(rows.map((r) => r.due_month))).sort();
    const modes = Array.from(new Set(rows.map((r) => r.premium_mode))).sort();

    const cellMap = new Map<string, { total: number; unpaid: number }>();
    const monthTotals = new Map<string, { total: number; unpaid: number }>();
    const modeTotals = new Map<string, { total: number; unpaid: number }>();

    for (const r of rows) {
      const ck = `${r.premium_mode}|${r.due_month}`;
      const c = cellMap.get(ck) ?? { total: 0, unpaid: 0 };
      c.total++;
      if (r.payment_status === "Unpaid") c.unpaid++;
      cellMap.set(ck, c);

      const mt = monthTotals.get(r.due_month) ?? { total: 0, unpaid: 0 };
      mt.total++;
      if (r.payment_status === "Unpaid") mt.unpaid++;
      monthTotals.set(r.due_month, mt);

      const modt = modeTotals.get(r.premium_mode) ?? { total: 0, unpaid: 0 };
      modt.total++;
      if (r.payment_status === "Unpaid") modt.unpaid++;
      modeTotals.set(r.premium_mode, modt);
    }

    const matrixRows = modes.map((mode) => {
      const byMonth: Record<string, number | null> = {};
      for (const m of months) {
        const d = cellMap.get(`${mode}|${m}`);
        byMonth[m] =
          d && d.total > 0
            ? Number(((d.unpaid / d.total) * 100).toFixed(1))
            : null;
      }
      const mt = modeTotals.get(mode);
      return {
        mode,
        byMonth,
        totalPct:
          mt && mt.total > 0
            ? Number(((mt.unpaid / mt.total) * 100).toFixed(1))
            : 0,
      };
    });

    const grandByMonth: Record<string, number | null> = {};
    for (const m of months) {
      const d = monthTotals.get(m);
      grandByMonth[m] =
        d && d.total > 0
          ? Number(((d.unpaid / d.total) * 100).toFixed(1))
          : null;
    }

    return { months, matrixRows, grandByMonth };
  }, [rows]);

  // Plan Risk: Premium Billed vs Unpaid % (Bubble Scatter)
  const planRiskData = useMemo(() => {
    const map = new Map<
      string,
      { total: number; unpaid: number; dueAmt: number; unpaidAmt: number }
    >();
    for (const r of rows) {
      const e = map.get(r.plan_code) ?? {
        total: 0,
        unpaid: 0,
        dueAmt: 0,
        unpaidAmt: 0,
      };
      e.total++;
      e.dueAmt += r.amount;
      if (r.payment_status === "Unpaid") {
        e.unpaid++;
        e.unpaidAmt += r.amount;
      }
      map.set(r.plan_code, e);
    }
    return Array.from(map.entries()).map(([planCode, d]) => ({
      planCode,
      premiumDueCr: Number((d.dueAmt / 10_000_000).toFixed(2)),
      unpaidPct: Number(((d.unpaid / d.total) * 100).toFixed(2)),
      unpaidCr: Number((d.unpaidAmt / 10_000_000).toFixed(2)),
      installments: d.total,
    }));
  }, [rows]);

  // Top 10 Unpaid Installments on In-Force Policies
  const top10UnpaidInForce = useMemo(() => {
    return rows
      .filter(
        (r) => r.payment_status === "Unpaid" && r.policy_status === "In Force",
      )
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 10);
  }, [rows]);

  const maxLvl1 = treeData.level1[0]?.amountCr || 1;
  const maxLvl2 = treeData.level2[0]?.amountCr || 1;

  return (
    <div className="space-y-4">
      {/* KPI Strip: 5 cards */}
      <section
        aria-label="Premium collection KPIs"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5"
      >
        <KpiCard
          label="Installments Due"
          value={kpis.installmentsDue.toLocaleString("en-US")}
          accent="teal"
        />
        <KpiCard
          label="Premium Due Amount"
          value={`₹${kpis.premiumDueCr.toFixed(2)} Cr`}
          accent="teal"
        />
        <KpiCard
          label="Paid On Time %"
          value={`${kpis.paidOnTimePct.toFixed(1)}%`}
          accent="teal"
        />
        <KpiCard
          label="Unpaid %"
          value={`${kpis.unpaidPct.toFixed(1)}%`}
          accent="teal"
        />
        <KpiCard
          label="Unpaid Amount"
          value={`₹${kpis.unpaidCr.toFixed(2)} Cr`}
          accent="teal"
        />
      </section>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-[#1B4258] bg-[#0B2536] p-10 text-center">
          <p className="text-sm font-semibold text-white">
            No premium installments match the active filters.
          </p>
          <button
            type="button"
            onClick={() =>
              onChangeFilters({
                dueMonth: "All",
                planCode: "All",
                premiumMode: "All",
                policyStatus: "All",
              })
            }
            className="mt-4 rounded-md bg-[#2DD4BF] px-4 py-2 text-xs font-semibold text-[#051B26] hover:bg-[#5EEAD4]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          {/* Row 2: Gauge + Waterfall + Interactive Decomposition Tree */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            {/* Collection Rate vs Target */}
            <article className="flex min-w-0 flex-col justify-between overflow-hidden rounded-xl border border-[#1B4258] bg-[#0B2536] p-4 xl:col-span-3">
              <h2 className="text-center text-sm font-semibold text-white">
                Collection Rate vs Target
              </h2>
              <div className="my-auto py-3">
                <CollectionGauge
                  ratePct={kpis.collectionRatePct}
                  targetPct={kpis.collectionTargetPct}
                />
              </div>
              <p className="text-center text-[11px] text-[#7E9EB0]">
                1 − Unpaid % · Paid on time + Paid late
              </p>
            </article>

            {/* Premium Collection Breakdown Waterfall */}
            <article className="min-w-0 overflow-hidden rounded-xl border border-[#1B4258] bg-[#0B2536] p-4 xl:col-span-4">
              <h2 className="mb-3 text-center text-sm font-semibold text-white">
                Premium Collection Breakdown (₹ Cr)
              </h2>
              <div className="h-[238px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={waterfallData}
                    margin={{ top: 20, right: 12, left: 0, bottom: 4 }}
                  >
                    <CartesianGrid
                      stroke="#16394E"
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: "#D5E6EE", fontSize: 11 }}
                      axisLine={{ stroke: "#1E465E" }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "#8BAAB9", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      width={34}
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
                      }}
                      itemStyle={{
                        color: "#E6F1F5",
                        fontSize: "12px",
                      }}
                    />
                    <Bar
                      dataKey="base"
                      stackId="wf"
                      fill="transparent"
                      isAnimationActive={false}
                    />
                    <Bar
                      dataKey="value"
                      stackId="wf"
                      radius={[3, 3, 0, 0]}
                      barSize={32}
                    >
                      {waterfallData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                      <LabelList
                        dataKey="display"
                        position="top"
                        formatter={(v: number) => v.toFixed(1)}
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

            {/* Unpaid Premium Decomposition Tree */}
            <article className="min-w-0 overflow-hidden rounded-xl border border-[#1B4258] bg-[#0B2536] p-4 xl:col-span-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-white">
                  Unpaid Premium Decomposition (₹ Cr)
                </h2>
                <div className="flex items-center gap-2 text-[11px]">
                  <select
                    aria-label="Level 1 split"
                    value={dim1}
                    onChange={(e) => {
                      const next = e.target.value as TreeDimension;
                      setDim1(next);
                      setSelectedNode1(null);
                      if (next === dim2) {
                        const alt: TreeDimension =
                          next === "plan_code" ? "premium_mode" : "plan_code";
                        setDim2(alt);
                      }
                    }}
                    className="rounded border border-[#1F4A63] bg-[#071D2B] px-2 py-1 text-[#C2DAE6] focus:border-[#2DD4BF] focus:outline-none"
                  >
                    {(Object.keys(DIMENSION_LABELS) as TreeDimension[]).map(
                      (k) => (
                        <option key={k} value={k}>
                          L1: {DIMENSION_LABELS[k]}
                        </option>
                      ),
                    )}
                  </select>
                  <select
                    aria-label="Level 2 split"
                    value={dim2}
                    onChange={(e) => setDim2(e.target.value as TreeDimension)}
                    className="rounded border border-[#1F4A63] bg-[#071D2B] px-2 py-1 text-[#C2DAE6] focus:border-[#2DD4BF] focus:outline-none"
                  >
                    {(Object.keys(DIMENSION_LABELS) as TreeDimension[])
                      .filter((k) => k !== dim1)
                      .map((k) => (
                        <option key={k} value={k}>
                          L2: {DIMENSION_LABELS[k]}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-12 items-start gap-3 pt-1">
                {/* Root node */}
                <div className="col-span-3 flex flex-col justify-center self-center">
                  <div className="h-2.5 w-full rounded-sm bg-[#2DD4BF]" />
                  <p className="mt-1.5 text-[11px] font-medium text-[#C2DAE6]">
                    Unpaid Amount
                  </p>
                  <p className="font-mono text-sm font-bold text-white tabular-nums">
                    ₹{treeData.totalUnpaidCr.toFixed(2)} Cr
                  </p>
                </div>

                {/* Level 1 */}
                <div className="col-span-5 space-y-2 border-l border-[#1E4760] pl-3">
                  <p className="text-[10px] font-semibold tracking-wider text-[#7E9EB0]">
                    {DIMENSION_LABELS[dim1]}
                  </p>
                  {treeData.level1.map((node) => {
                    const active = node.key === treeData.activeKey;
                    const widthPct = Math.max(
                      6,
                      (node.amountCr / maxLvl1) * 100,
                    );
                    return (
                      <button
                        key={node.key}
                        type="button"
                        onClick={() => setSelectedNode1(node.key)}
                        className={`block w-full rounded px-2 py-1 text-left transition-colors ${
                          active ? "bg-[#123950]" : "hover:bg-[#0F3145]"
                        }`}
                      >
                        <div className="h-2 w-full overflow-hidden rounded-xs bg-[#14374C]">
                          <div
                            className="h-full rounded-xs bg-[#2DD4BF]"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                        <div className="mt-1 flex items-baseline justify-between gap-1 text-[11px]">
                          <span
                            className={`truncate ${
                              active
                                ? "font-semibold text-white"
                                : "text-[#C2DAE6]"
                            }`}
                          >
                            {node.key}
                          </span>
                          <span className="font-mono text-[#9BB7C7] tabular-nums">
                            {node.amountCr.toFixed(2)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Level 2 */}
                <div className="col-span-4 space-y-2 border-l border-[#1E4760] pl-3">
                  <p className="truncate text-[10px] font-semibold tracking-wider text-[#7E9EB0]">
                    {DIMENSION_LABELS[dim2]} ({treeData.activeKey ?? "—"})
                  </p>
                  {treeData.level2.map((node) => {
                    const widthPct = Math.max(
                      8,
                      (node.amountCr / maxLvl2) * 100,
                    );
                    return (
                      <div key={node.key} className="px-1 py-1">
                        <div className="h-2 w-full overflow-hidden rounded-xs bg-[#14374C]">
                          <div
                            className="h-full rounded-xs bg-[#38BDF8]"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                        <div className="mt-1 flex items-baseline justify-between gap-1 text-[11px]">
                          <span className="truncate text-[#C2DAE6]">
                            {node.key}
                          </span>
                          <span className="font-mono text-[#9BB7C7] tabular-nums">
                            {node.amountCr.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </article>
          </div>

          {/* Row 3: Heatmap Matrix + Plan Risk Bubble Chart + Top 10 Unpaid In-Force Table */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            {/* Unpaid % by Premium Mode and Due Month */}
            <article className="min-w-0 overflow-hidden rounded-xl border border-[#1B4258] bg-[#0B2536] p-4 xl:col-span-4">
              <h2 className="mb-3 text-center text-sm font-semibold text-white">
                Unpaid % by Premium Mode &amp; Due Month
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-[11px]">
                  <thead>
                    <tr className="border-b border-[#2DD4BF]/40 text-[#C2DAE6]">
                      <th className="py-2 pr-2 text-left font-semibold whitespace-nowrap">
                        Mode
                      </th>
                      {heatmap.months.map((m) => (
                        <th
                          key={m}
                          className="px-1.5 py-2 text-right font-mono font-semibold whitespace-nowrap"
                        >
                          {formatMonthShort(m)}
                        </th>
                      ))}
                      <th className="py-2 pl-2 text-right font-semibold">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#133346]">
                    {heatmap.matrixRows.map((row) => (
                      <tr key={row.mode}>
                        <td className="py-2 pr-2 font-medium text-[#E6F1F5] whitespace-nowrap">
                          {row.mode}
                        </td>
                        {heatmap.months.map((m) => {
                          const v = row.byMonth[m];
                          return (
                            <td
                              key={m}
                              className="px-1.5 py-2 text-right font-mono text-white tabular-nums"
                              style={{ backgroundColor: getHeatBg(v) }}
                            >
                              {v !== null ? `${v.toFixed(1)}%` : "—"}
                            </td>
                          );
                        })}
                        <td className="py-2 pl-2 text-right font-mono font-semibold text-white tabular-nums">
                          {row.totalPct.toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-[#2DD4BF]/40 bg-[#081F2E] font-bold text-white">
                      <td className="py-2 pr-2">Total</td>
                      {heatmap.months.map((m) => (
                        <td
                          key={m}
                          className="px-1.5 py-2 text-right font-mono tabular-nums"
                        >
                          {heatmap.grandByMonth[m] !== null
                            ? `${heatmap.grandByMonth[m]?.toFixed(1)}%`
                            : "—"}
                        </td>
                      ))}
                      <td className="py-2 pl-2 text-right font-mono text-[#2DD4BF] tabular-nums">
                        {kpis.unpaidPct.toFixed(1)}%
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </article>

            {/* Plan Risk: Premium Billed vs Unpaid % */}
            <article className="min-w-0 overflow-hidden rounded-xl border border-[#1B4258] bg-[#0B2536] p-4 xl:col-span-4">
              <h2 className="mb-2 text-center text-sm font-semibold text-white">
                Plan Risk: Premium Billed vs Unpaid %
              </h2>
              <div className="h-[238px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart
                    margin={{ top: 20, right: 24, bottom: 16, left: 4 }}
                  >
                    <CartesianGrid stroke="#16394E" strokeDasharray="3 3" />
                    <XAxis
                      type="number"
                      dataKey="premiumDueCr"
                      name="Premium Due"
                      unit=" Cr"
                      tick={{ fill: "#A8C4D4", fontSize: 11 }}
                      axisLine={{ stroke: "#1E465E" }}
                      tickLine={false}
                      label={{
                        value: "Premium Due (₹ Cr)",
                        position: "insideBottom",
                        offset: -10,
                        fill: "#8BAAB9",
                        fontSize: 11,
                      }}
                    />
                    <YAxis
                      type="number"
                      dataKey="unpaidPct"
                      name="Unpaid %"
                      domain={["dataMin - 0.8", "dataMax + 0.8"]}
                      tick={{ fill: "#A8C4D4", fontSize: 11 }}
                      tickFormatter={(v) => `${Number(v).toFixed(0)}%`}
                      axisLine={false}
                      tickLine={false}
                      width={38}
                    />
                    <ZAxis
                      type="number"
                      dataKey="unpaidCr"
                      range={[60, 420]}
                      name="Unpaid Cr"
                    />
                    <Tooltip
                      cursor={{ strokeDasharray: "3 3", stroke: "#2DD4BF" }}
                      contentStyle={{
  backgroundColor: "#061824",
  border: "5px solid #F59E0B",
  borderRadius: "8px",
  color: "#FFFFFF",
  padding: "10px 12px",
}} 
                      content={({ active, payload }) => {
                        if (!active || !payload || !payload.length) return null;
                        const d = payload[0].payload;
                        return (
                          <div className="rounded-lg border border-[#22506B] bg-[#061824] px-3 py-2 text-xs text-[#E6F1F5]">
                            <p className="font-mono font-bold text-[#2DD4BF]">
                              {d.planCode}
                            </p>
                            <p className="mt-1 tabular-nums">
                              Premium Due:{" "}
                              <span className="font-mono">
                                ₹{d.premiumDueCr.toFixed(2)} Cr
                              </span>
                            </p>
                            <p className="tabular-nums">
                              Unpaid %:{" "}
                              <span className="font-mono">
                                {d.unpaidPct.toFixed(1)}%
                              </span>
                            </p>
                            <p className="tabular-nums">
                              Unpaid Amt:{" "}
                              <span className="font-mono">
                                ₹{d.unpaidCr.toFixed(2)} Cr
                              </span>
                            </p>
                          </div>
                        );
                      }}
                    />
                    <Scatter
                      data={planRiskData}
                      fill="#2DD4BF"
                      fillOpacity={0.85}
                    >
                      <LabelList
                        dataKey="planCode"
                        position="top"
                        offset={8}
                        style={{
                          fill: "#E6F1F5",
                          fontSize: 10,
                          fontFamily: "JetBrains Mono",
                        }}
                      />
                    </Scatter>
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </article>

            {/* Top 10 Unpaid Installments on In-Force Policies */}
            <article className="min-w-0 overflow-hidden rounded-xl border border-[#1B4258] bg-[#0B2536] p-4 xl:col-span-4">
              <h2 className="mb-3 text-center text-sm font-semibold text-white">
                Top 10 Unpaid Installments on In-Force Policies
              </h2>
              {top10UnpaidInForce.length === 0 ? (
                <p className="py-12 text-center text-xs text-[#8BAAB9]">
                  No unpaid in-force installments under current filter
                  selection.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-[11px]">
                    <thead>
                      <tr className="border-b border-[#2DD4BF]/40 text-[#C2DAE6]">
                        <th className="py-1.5 pr-2 text-left font-semibold">
                          Policy No
                        </th>
                        <th className="py-1.5 pr-2 text-left font-semibold">
                          Plan
                        </th>
                        <th className="py-1.5 pr-2 text-left font-semibold">
                          Mode
                        </th>
                        <th className="py-1.5 pr-2 text-left font-semibold">
                          Due Date
                        </th>
                        <th className="py-1.5 text-right font-semibold">
                          Amount (₹)
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#133346]">
                      {top10UnpaidInForce.map((item) => (
                        <tr
                          key={item.payment_id}
                          className="hover:bg-[#0F3147]"
                        >
                          <td className="py-1.5 pr-2 font-mono text-[#E6F1F5]">
                            {item.policy_no}
                          </td>
                          <td className="py-1.5 pr-2 font-mono text-[#A8C4D4]">
                            {item.plan_code}
                          </td>
                          <td className="py-1.5 pr-2 text-[#C2DAE6] whitespace-nowrap">
                            {item.premium_mode}
                          </td>
                          <td className="py-1.5 pr-2 font-mono text-[#A8C4D4] tabular-nums whitespace-nowrap">
                            {formatDateDdMmmYy(item.due_date)}
                          </td>
                          <td className="py-1.5 text-right font-mono font-medium text-white tabular-nums">
                            {item.amount.toLocaleString("en-US", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </article>
          </div>
        </>
      )}
    </div>
  );
};
