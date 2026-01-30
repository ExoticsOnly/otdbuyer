// components/CarAnalyticsSection.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    ResponsiveContainer,
    ComposedChart,
    Line,
    Area,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
} from "recharts";

type Condition = "excellent" | "good" | "fair";

type AnalyticsSeriesPoint = {
    year: number;
    priceTrend?: number;
    depreciation?: number;
    maintenance?: number;
    totalCost?: number;
    depreciationLow?: number;
    depreciationHigh?: number;
};

type AnalyticsResponse = {
    priceOverview: {
        listingPrice: number;
        marketAverage: number;
        p25: number;
        p75: number;
        rating: "Great Deal" | "Fair Price" | "Above Market";
        percentDiff: number;
        dataSource: string;
        marketDaysSupply?: number;
        hasVINHistory?: boolean;
        hasHistoricalTrends?: boolean;
        hasSalesData?: boolean;
    };
    summary: {
        resaleValueAtEnd: number;
        totalMaintenance: number;
        totalFuel: number;
        totalCostToOwn: number;
        costPerMile: number;
    };
    chart: {
        points: AnalyticsSeriesPoint[];
    };
    aiInsights?: {
        keyInsight: string;
        adjustments: {
            marketAverage: string;
            maintenance: string;
            depreciation: string;
        };
        confidence: string;
    };
    meta: {
        annualMiles: number;
        ownershipYears: number;
        condition: Condition;
        zipCode?: string;
        updatedAt: string;
    };
};

function formatMoney(n: number) {
    return `$${Math.round(n).toLocaleString()}`;
}

export default function CarAnalyticsSection(props: {
    listingId: number | string;
    listingPrice: number;
    otdPrice: number;
    zipCode?: string;
    make?: string;
    model?: string;
    year?: number;
    trim?: string;
    mileage?: number;
}) {
    const { listingId, listingPrice, otdPrice, zipCode, make, model, year, trim, mileage } = props;

    const [annualMiles, setAnnualMiles] = useState<number>(12000);
    const [ownershipYears, setOwnershipYears] = useState<number>(5);
    const [condition, setCondition] = useState<Condition>("good");

    const [showPriceTrend, setShowPriceTrend] = useState(true);
    const [showDepreciation, setShowDepreciation] = useState(true);
    const [showMaintenance, setShowMaintenance] = useState(true);
    const [showTotalCost, setShowTotalCost] = useState(true);

    const [loading, setLoading] = useState(true);
    const [payload, setPayload] = useState<AnalyticsResponse | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let ignore = false;

        async function run() {
            setLoading(true);
            setError(null);

            try {
                const qs = new URLSearchParams({
                    annualMiles: String(annualMiles),
                    ownershipYears: String(ownershipYears),
                    condition,
                    ...(zipCode ? { zipCode } : {}),
                });

                const res = await fetch(`/api/listings/${listingId}/analytics-ai?${qs.toString()}`);
                const json = (await res.json()) as AnalyticsResponse;

                if (!ignore) setPayload(json);
            } catch (e: any) {
                if (!ignore) setError(e?.message || "Failed to load analytics");
            } finally {
                if (!ignore) setLoading(false);
            }
        }

        run();
        return () => {
            ignore = true;
        };
    }, [listingId, annualMiles, ownershipYears, condition, zipCode]);

    const points = payload?.chart?.points ?? [];

    const visiblePoints = useMemo(() => {
        const maxYear = Math.max(0, Math.min(10, ownershipYears));
        return points.filter((p) => p.year <= maxYear);
    }, [points, ownershipYears]);

    const xTicks = useMemo(() => {
        return Array.from({ length: ownershipYears + 1 }, (_, i) => i);
    }, [ownershipYears]);

    const yDomain = useMemo(() => {
        const values: number[] = [];
        for (const p of visiblePoints) {
            if (showPriceTrend && typeof p.priceTrend === "number") values.push(p.priceTrend);
            if (showDepreciation && typeof p.depreciation === "number") values.push(p.depreciation);
            if (showMaintenance && typeof p.maintenance === "number") values.push(p.maintenance);
            if (showTotalCost && typeof p.totalCost === "number") values.push(p.totalCost);
        }
        if (values.length === 0) return [0, "auto"] as any;
        const min = Math.min(...values);
        const max = Math.max(...values);
        const pad = Math.max(500, Math.round((max - min) * 0.1));
        return [Math.max(0, min - pad), max + pad];
    }, [visiblePoints, showPriceTrend, showDepreciation, showMaintenance, showTotalCost]);

    const po = payload?.priceOverview;
    const summary = payload?.summary;
    const aiInsights = payload?.aiInsights;

    return (
        <div className="w-full">
            <Card className="border border-[#E8E8E8] dark:border-[#424242] bg-white dark:bg-[#282828] rounded-xl">
                <CardContent className="p-4 sm:p-6 lg:p-8 space-y-6">
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl sm:text-2xl font-semibold text-[#292929] dark:text-white">
                                Car analytics
                            </h3>
                            {/* {po && (
                                <div className="flex items-center gap-2">
                                    <Badge variant={po.dataSource.includes("MarketCheck") ? "default" : "secondary"}>
                                        {po.dataSource}
                                    </Badge>
                                </div>
                            )} */}
                        </div>
                        <p className="text-sm text-[#64748B] dark:text-[#B1B1B1]">
                            {year ? `${year} ` : ""}
                            {make ? `${make} ` : ""}
                            {model ? `${model} ` : ""}
                            {trim ? `· ${trim} ` : ""}
                            {typeof mileage === "number" ? `· ${mileage.toLocaleString()} mi` : ""}
                        </p>
                    </div>

                    {/* Price Overview */}
                    <div className="rounded-xl border border-[#E8E8E8] dark:border-[#424242] p-4 bg-[#F9FAFB] dark:bg-background">
                        {loading ? (
                            <div className="text-sm text-[#64748B] dark:text-[#B1B1B1]">Loading price overview…</div>
                        ) : error ? (
                            <div className="text-sm text-red-600 dark:text-red-400">{error}</div>
                        ) : po ? (
                            <div className="space-y-3">
                                {/* Price comparison */}
                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                    <div className="text-lg font-semibold text-[#111827] dark:text-white">
                                        {formatMoney(po.listingPrice)}{" "}
                                        <span className="text-sm font-medium text-[#64748B] dark:text-[#B1B1B1]">
                                            vs market {formatMoney(po.marketAverage)}
                                        </span>
                                    </div>
                                    <div
                                        className={[
                                            "text-sm font-semibold",
                                            po.rating === "Great Deal"
                                                ? "text-green-700 dark:text-green-400"
                                                : po.rating === "Above Market"
                                                    ? "text-amber-700 dark:text-amber-400"
                                                    : "text-[#008CFF]",
                                        ].join(" ")}
                                    >
                                        {po.rating} · {po.percentDiff > 0 ? "+" : ""}
                                        {po.percentDiff.toFixed(1)}%
                                    </div>
                                </div>

                                {/* Market insights */}
                                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                                    <span className="font-medium">{po.dataSource}</span>
                                    {po.hasVINHistory && <span>· VIN history</span>}
                                    {po.hasHistoricalTrends && <span>· Historical trends</span>}
                                    {po.hasSalesData && <span>· Sales data</span>}
                                    {po.marketDaysSupply && <span>· {po.marketDaysSupply}d supply</span>}
                                </div>

                                {/* Range bar */}
                                <div className="space-y-1">
                                    <div className="flex justify-between text-xs text-[#6B7280] dark:text-[#9CA3AF]">
                                        <span>P25 {formatMoney(po.p25)}</span>
                                        <span>P75 {formatMoney(po.p75)}</span>
                                    </div>
                                    <div className="relative h-2 rounded-full bg-[#E5E7EB] dark:bg-[#3F3F3F] overflow-hidden">
                                        <div className="absolute inset-y-0 left-[15%] right-[15%] bg-[#93C5FD] dark:bg-[#1D4ED8]/40" />
                                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-4 w-1.5 rounded bg-[#008CFF]" />
                                    </div>
                                </div>
                            </div>
                        ) : null}
                    </div>

                    {/* AI Insights */}
                    {aiInsights && aiInsights.keyInsight && (
                        <div className="rounded-xl border border-blue-200 dark:border-blue-900 p-4 bg-blue-50 dark:bg-blue-950/20">
                            <div className="flex items-start gap-2">
                                <span className="text-blue-600 dark:text-blue-400 font-medium text-sm">AI Insight:</span>
                            </div>
                            <p className="text-sm text-[#111827] dark:text-white mt-1">{aiInsights.keyInsight}</p>
                        </div>
                    )}

                    {/* Controls */}
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-[#6B7280] dark:text-[#9CA3AF]">
                                Annual miles
                            </label>
                            <select
                                value={annualMiles}
                                onChange={(e) => setAnnualMiles(Number(e.target.value))}
                                className="h-10 px-3 rounded-lg bg-white dark:bg-[#1F1F1F] border border-[#E5E7EB] dark:border-[#3F3F3F] text-[#111827] dark:text-white"
                            >
                                <option value={5000}>5,000</option>
                                <option value={7500}>7,500</option>
                                <option value={10000}>10,000</option>
                                <option value={12000}>12,000</option>
                                <option value={15000}>15,000</option>
                                <option value={20000}>20,000+</option>
                            </select>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-[#6B7280] dark:text-[#9CA3AF]">
                                Ownership years: {ownershipYears}
                            </label>
                            <input
                                type="range"
                                min={1}
                                max={10}
                                step={1}
                                value={ownershipYears}
                                onChange={(e) => setOwnershipYears(Number(e.target.value))}
                                className="w-full sm:w-64"
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium text-[#6B7280] dark:text-[#9CA3AF]">
                                Condition
                            </label>
                            <div className="flex gap-2">
                                {(["excellent", "good", "fair"] as Condition[]).map((c) => (
                                    <button
                                        key={c}
                                        type="button"
                                        onClick={() => setCondition(c)}
                                        className={[
                                            "h-10 px-3 rounded-lg border text-sm font-medium transition-colors",
                                            condition === c
                                                ? "bg-[#008CFF] text-white border-[#008CFF]"
                                                : "bg-white dark:bg-[#1F1F1F] text-[#111827] dark:text-white border-[#E5E7EB] dark:border-[#3F3F3F]",
                                        ].join(" ")}
                                    >
                                        {c[0].toUpperCase() + c.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Layer toggles */}
                    <div className="flex flex-wrap gap-3 text-sm">
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={showPriceTrend}
                                onChange={(e) => setShowPriceTrend(e.target.checked)}
                            />
                            Price trend
                        </label>
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={showDepreciation}
                                onChange={(e) => setShowDepreciation(e.target.checked)}
                            />
                            Depreciation
                        </label>
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={showMaintenance}
                                onChange={(e) => setShowMaintenance(e.target.checked)}
                            />
                            Maintenance
                        </label>
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={showTotalCost}
                                onChange={(e) => setShowTotalCost(e.target.checked)}
                            />
                            Total cost to own
                        </label>
                    </div>

                    {/* Chart */}
                    <div style={{ height: 340, width: "100%" }}>
                        {loading ? (
                            <div className="h-full flex items-center justify-center text-sm text-[#64748B] dark:text-[#B1B1B1]">
                                Loading chart…
                            </div>
                        ) : error ? (
                            <div className="h-full flex items-center justify-center text-sm text-red-600 dark:text-red-400">
                                {error}
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <ComposedChart data={visiblePoints} margin={{ top: 10, right: 20, bottom: 0, left: 0 }}>
                                    <XAxis
                                        dataKey="year"
                                        type="number"
                                        domain={[0, ownershipYears]}
                                        ticks={xTicks}
                                        tickFormatter={(v: any) => `Yr${v}`}
                                    />
                                    <YAxis domain={yDomain as any} tickFormatter={(v: any) => `$${Math.round(v / 1000)}k`} />
                                    <Tooltip
                                        formatter={(value: any) => formatMoney(Number(value))}
                                        labelFormatter={(label: any) => `Year ${label}`}
                                    />
                                    <Legend />

                                    {showDepreciation && (
                                        <Area
                                            type="monotone"
                                            dataKey="depreciationHigh"
                                            stroke="transparent"
                                            fill="#93C5FD"
                                            fillOpacity={0.15}
                                            isAnimationActive
                                        />
                                    )}

                                    {showPriceTrend && (
                                        <Line
                                            type="monotone"
                                            dataKey="priceTrend"
                                            name="Price trend"
                                            stroke="#7C3AED"
                                            strokeWidth={2}
                                            dot={false}
                                            isAnimationActive
                                        />
                                    )}

                                    {showDepreciation && (
                                        <Line
                                            type="monotone"
                                            dataKey="depreciation"
                                            name="Depreciation"
                                            stroke="#008CFF"
                                            strokeWidth={2}
                                            dot={false}
                                            isAnimationActive
                                        />
                                    )}

                                    {showMaintenance && (
                                        <Line
                                            type="monotone"
                                            dataKey="maintenance"
                                            name="Maintenance"
                                            stroke="#10B981"
                                            strokeWidth={2}
                                            dot={false}
                                            isAnimationActive
                                        />
                                    )}

                                    {showTotalCost && (
                                        <Line
                                            type="monotone"
                                            dataKey="totalCost"
                                            name="Total cost"
                                            stroke="#F59E0B"
                                            strokeWidth={2}
                                            dot={false}
                                            isAnimationActive
                                        />
                                    )}
                                </ComposedChart>
                            </ResponsiveContainer>
                        )}
                    </div>

                    {/* Summary */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div className="p-3 rounded-lg bg-[#F9FAFB] dark:bg-background border border-[#E8E8E8] dark:border-[#424242]">
                            <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">Est. value (end)</div>
                            <div className="text-base font-semibold text-[#111827] dark:text-white">
                                {summary ? formatMoney(summary.resaleValueAtEnd) : "—"}
                            </div>
                        </div>
                        <div className="p-3 rounded-lg bg-[#F9FAFB] dark:bg-background border border-[#E8E8E8] dark:border-[#424242]">
                            <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">Total maintenance</div>
                            <div className="text-base font-semibold text-[#111827] dark:text-white">
                                {summary ? formatMoney(summary.totalMaintenance) : "—"}
                            </div>
                        </div>
                        <div className="p-3 rounded-lg bg-[#F9FAFB] dark:bg-background border border-[#E8E8E8] dark:border-[#424242]">
                            <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">Total cost to own</div>
                            <div className="text-base font-semibold text-[#111827] dark:text-white">
                                {summary ? formatMoney(summary.totalCostToOwn) : "—"}
                            </div>
                        </div>
                        <div className="p-3 rounded-lg bg-[#F9FAFB] dark:bg-background border border-[#E8E8E8] dark:border-[#424242]">
                            <div className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">Cost / mile</div>
                            <div className="text-base font-semibold text-[#111827] dark:text-white">
                                {summary ? `$${summary.costPerMile.toFixed(2)}` : "—"}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
