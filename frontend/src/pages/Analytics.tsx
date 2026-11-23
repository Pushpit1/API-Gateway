import React from "react";
import { GatewayOverview } from "../types/api";
import {
  BarChart3,
  TrendingUp,
  Clock,
  AlertCircle,
  Zap,
  Activity,
} from "lucide-react";

interface AnalyticsProps {
  overview: GatewayOverview | null;
  loading: boolean;
}

export const Analytics: React.FC<AnalyticsProps> = ({ overview, loading }) => {
  if (loading && !overview) {
    return (
      <div className="h-96 rounded-xl bg-slate-800/40 border border-slate-800 animate-pulse" />
    );
  }

  if (!overview) return null;

  const timeSeries = overview.timeSeries || [];
  const maxReq = Math.max(...timeSeries.map((t) => t.requests), 5);
  const maxLat = Math.max(...timeSeries.map((t) => t.avgLatency), 20);

  // Compute status codes
  const statusCodes = overview.statusCodes || {};
  const statusEntries = Object.entries(statusCodes).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight">Telemetry & Performance Analytics</h1>
        <p className="text-xs text-slate-400 mt-1">
          Historical latency percentiles, error distribution, throughput, and route-level profiling
        </p>
      </div>

      {/* Latency Percentiles Card Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Average Latency */}
        <div className="p-4 rounded-xl bg-[#0f172a] border border-slate-800/80">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>AVG LATENCY</span>
            <Clock className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-white">
              {overview.averageLatency}
            </span>
            <span className="text-xs font-mono text-slate-400">ms</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500 font-mono">Overall Mean Response Time</div>
        </div>

        {/* P50 */}
        <div className="p-4 rounded-xl bg-[#0f172a] border border-slate-800/80">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>P50 MEDIAN</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-emerald-400">
              {overview.p50Latency}
            </span>
            <span className="text-xs font-mono text-slate-400">ms</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500 font-mono">50% of requests served faster</div>
        </div>

        {/* P95 */}
        <div className="p-4 rounded-xl bg-[#0f172a] border border-slate-800/80">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>P95 TAIL LATENCY</span>
            <TrendingUp className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-amber-400">
              {overview.p95Latency}
            </span>
            <span className="text-xs font-mono text-slate-400">ms</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500 font-mono">95th percentile benchmark</div>
        </div>

        {/* P99 */}
        <div className="p-4 rounded-xl bg-[#0f172a] border border-slate-800/80">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>P99 WORST-CASE</span>
            <Zap className="w-4 h-4 text-rose-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono text-rose-400">
              {overview.p99Latency}
            </span>
            <span className="text-xs font-mono text-slate-400">ms</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500 font-mono">Top 1% latency spike limit</div>
        </div>
      </div>

      {/* Latency Over Time Chart */}
      <div className="p-5 rounded-xl bg-[#0f172a] border border-slate-800/80">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-white">Average Latency Trend (ms)</h2>
            <p className="text-xs text-slate-400 mt-0.5">Response duration timeline per minute</p>
          </div>
          <span className="text-xs font-mono text-cyan-400">Real Telemetry</span>
        </div>

        {/* SVG Line / Bar Representation */}
        <div className="h-56 w-full flex items-end gap-1.5 pt-4 pb-2 border-b border-slate-800">
          {timeSeries.length === 0 ? (
            <div className="w-full h-full flex items-center justify-center text-xs font-mono text-slate-500">
              No continuous latency data captured yet. Send requests through the gateway to generate curve.
            </div>
          ) : (
            timeSeries.map((bucket, idx) => {
              const heightPercent = Math.max((bucket.avgLatency / maxLat) * 100, 5);
              return (
                <div
                  key={idx}
                  className="flex-1 flex flex-col justify-end items-center h-full group relative"
                >
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-full mb-2 pointer-events-none z-30 p-2 rounded bg-slate-900 border border-slate-700 text-[11px] font-mono shadow-xl whitespace-nowrap">
                    <div className="text-slate-300">
                      {new Date(bucket.timestamp).toLocaleTimeString()}
                    </div>
                    <div className="text-cyan-400 font-semibold">{bucket.avgLatency}ms</div>
                    <div className="text-slate-400">{bucket.requests} requests</div>
                  </div>
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className="w-full rounded-t bg-cyan-500/70 hover:bg-cyan-400 transition-all"
                  />
                </div>
              );
            })
          )}
        </div>
        <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 mt-2">
          <span>Window Start</span>
          <span>Window End (Live)</span>
        </div>
      </div>

      {/* Route Breakdown & Status Code Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Status Codes Distribution */}
        <div className="p-5 rounded-xl bg-[#0f172a] border border-slate-800/80">
          <h2 className="text-sm font-semibold text-white mb-1">Status Code Audit</h2>
          <p className="text-xs text-slate-400 mb-4">Exact count per HTTP response code</p>

          {statusEntries.length === 0 ? (
            <div className="text-xs font-mono text-slate-500 py-6 text-center">
              No status codes recorded yet.
            </div>
          ) : (
            <div className="space-y-2 font-mono text-xs">
              {statusEntries.map(([code, count]) => {
                const c = Number(code);
                const color =
                  c < 300
                    ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                    : c < 400
                    ? "text-cyan-400 bg-cyan-500/10 border-cyan-500/20"
                    : c < 500
                    ? "text-amber-400 bg-amber-500/10 border-amber-500/20"
                    : "text-rose-400 bg-rose-500/10 border-rose-500/20";
                return (
                  <div
                    key={code}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800"
                  >
                    <span className={`px-2 py-0.5 rounded text-[11px] font-bold border ${color}`}>
                      HTTP {code}
                    </span>
                    <span className="font-bold text-white">{count.toLocaleString()}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Slow Requests (>500ms) Watchlist */}
        <div className="lg:col-span-2 p-5 rounded-xl bg-[#0f172a] border border-slate-800/80">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-semibold text-white">Slow Request Watchlist (&gt;500ms)</h2>
              <p className="text-xs text-slate-400 mt-0.5">Automated detection of latency outliers</p>
            </div>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
              {overview.slowRequests.length} recorded
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="pb-2 font-medium">METHOD</th>
                  <th className="pb-2 font-medium">ROUTE</th>
                  <th className="pb-2 font-medium">DURATION</th>
                  <th className="pb-2 font-medium">STATUS</th>
                  <th className="pb-2 font-medium text-right">TIME</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {overview.slowRequests.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500">
                      No slow requests (&gt;500ms) recorded. Gateway latency performance is optimal.
                    </td>
                  </tr>
                ) : (
                  overview.slowRequests.map((req, i) => (
                    <tr key={i} className="hover:bg-slate-800/20 transition-colors">
                      <td className="py-2.5">
                        <span className="font-bold text-amber-400">{req.method}</span>
                      </td>
                      <td className="py-2.5 text-slate-200">{req.path}</td>
                      <td className="py-2.5 text-rose-400 font-bold">{req.duration}ms</td>
                      <td className="py-2.5 text-slate-300">{req.statusCode}</td>
                      <td className="py-2.5 text-right text-slate-500">
                        {new Date(req.timestamp).toLocaleTimeString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
