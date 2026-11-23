import React from "react";
import { GatewayOverview } from "../types/api";
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Server,
  Zap,
  ArrowUpRight,
} from "lucide-react";

interface OverviewProps {
  data: GatewayOverview | null;
  loading: boolean;
  onNavigate: (tab: any) => void;
}

export const Overview: React.FC<OverviewProps> = ({ data, loading, onNavigate }) => {
  if (loading && !data) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-800/40 rounded-xl border border-slate-800" />
          ))}
        </div>
        <div className="h-72 bg-slate-800/40 rounded-xl border border-slate-800" />
      </div>
    );
  }

  if (!data) return null;

  // Format uptime
  const formatUptime = (seconds: number) => {
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor((seconds % (3600 * 24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (d > 0) return `${d}d ${h}h`;
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m ${s}s`;
  };

  const successRate =
    data.totalRequests === 0
      ? 100
      : Number(((data.successfulRequests / data.totalRequests) * 100).toFixed(1));

  // Compute status code counts
  const statusCodes = data.statusCodes || {};
  let c2xx = 0;
  let c3xx = 0;
  let c4xx = 0;
  let c5xx = 0;

  for (const [codeStr, count] of Object.entries(statusCodes)) {
    const code = Number(codeStr);
    if (code >= 200 && code < 300) c2xx += count;
    else if (code >= 300 && code < 400) c3xx += count;
    else if (code >= 400 && code < 500) c4xx += count;
    else if (code >= 500) c5xx += count;
  }

  const totalStatusCount = c2xx + c3xx + c4xx + c5xx || 1;

  // Render SVG time-series chart
  const timeSeries = data.timeSeries || [];
  const maxReq = Math.max(...timeSeries.map((t) => t.requests), 5);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">System Overview</h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time proxy telemetry, upstream topology, and traffic health metrics
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate("playground")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold transition-colors shadow-sm"
          >
            <span>Launch API Playground</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* KPI Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Requests */}
        <div className="p-4 rounded-xl bg-[#0f172a] border border-slate-800/80 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-medium">Total Volume</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-white tracking-tight">
              {data.totalRequests.toLocaleString()}
            </span>
            <span className="text-xs font-mono text-slate-400">requests</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 font-mono">
            Uptime: {formatUptime(data.uptime)}
          </div>
        </div>

        {/* Success Rate */}
        <div className="p-4 rounded-xl bg-[#0f172a] border border-slate-800/80 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-medium">Success Rate</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-emerald-400 tracking-tight">
              {successRate}%
            </span>
            <span className="text-xs font-mono text-slate-400">
              ({data.failedRequests} errors)
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 font-mono">
            Error Rate: {data.errorRate}%
          </div>
        </div>

        {/* Latency */}
        <div className="p-4 rounded-xl bg-[#0f172a] border border-slate-800/80 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-medium">Average Latency</span>
            <Clock className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-white tracking-tight">
              {data.averageLatency}
            </span>
            <span className="text-xs font-mono text-slate-400">ms</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400 font-mono flex items-center gap-2">
            <span>P50: {data.p50Latency}ms</span>
            <span>•</span>
            <span className="text-amber-400">P95: {data.p95Latency}ms</span>
          </div>
        </div>

        {/* Active Upstreams */}
        <div className="p-4 rounded-xl bg-[#0f172a] border border-slate-800/80 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-medium">Active Upstreams</span>
            <Server className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-white tracking-tight">
              {data.activeServicesCount}
            </span>
            <span className="text-xs font-mono text-slate-400">services registered</span>
          </div>
          <div className="mt-2 text-[11px] text-emerald-400 font-mono flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Circuit Breakers: Active
          </div>
        </div>
      </div>

      {/* Main Grid: Traffic Chart & Status Codes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Real Traffic Chart (SVG) */}
        <div className="lg:col-span-2 p-5 rounded-xl bg-[#0f172a] border border-slate-800/80">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-white">Traffic Volume Over Time</h2>
              <p className="text-xs text-slate-400 mt-0.5">Real request throughput per minute</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="flex items-center gap-1 text-emerald-400">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                Requests
              </span>
              <span className="flex items-center gap-1 text-rose-400">
                <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" />
                Errors
              </span>
            </div>
          </div>

          {/* SVG Bar / Area Chart */}
          <div className="h-56 w-full flex items-end gap-1.5 pt-4 pb-2 border-b border-slate-800">
            {timeSeries.length === 0 ? (
              <div className="w-full h-full flex items-center justify-center text-xs font-mono text-slate-500">
                Awaiting incoming requests to graph live time-series...
              </div>
            ) : (
              timeSeries.map((bucket, idx) => {
                const heightPercent = Math.max((bucket.requests / maxReq) * 100, 4);
                const hasError = bucket.errors > 0;
                return (
                  <div
                    key={idx}
                    className="flex-1 flex flex-col justify-end items-center h-full group relative"
                  >
                    {/* Tooltip */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-full mb-2 pointer-events-none z-30 p-2 rounded bg-slate-900 border border-slate-700 text-[11px] font-mono shadow-xl whitespace-nowrap">
                      <div className="text-slate-300">
                        {new Date(bucket.timestamp).toLocaleTimeString()}
                      </div>
                      <div className="text-emerald-400 font-semibold">{bucket.requests} requests</div>
                      {hasError && <div className="text-rose-400">{bucket.errors} errors</div>}
                      <div className="text-slate-400">{bucket.avgLatency}ms avg</div>
                    </div>
                    {/* Bar */}
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className={`w-full rounded-t transition-all ${
                        hasError
                          ? "bg-rose-500/80 hover:bg-rose-400"
                          : "bg-emerald-500/70 hover:bg-emerald-400"
                      }`}
                    />
                  </div>
                );
              })
            )}
          </div>
          <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 mt-2">
            <span>Earlier</span>
            <span>Live Window</span>
          </div>
        </div>

        {/* HTTP Status Breakdown */}
        <div className="p-5 rounded-xl bg-[#0f172a] border border-slate-800/80 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">HTTP Status Codes</h2>
            <p className="text-xs text-slate-400 mt-0.5">Distribution across response types</p>

            <div className="mt-5 space-y-3 font-mono text-xs">
              {/* 2xx */}
              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span className="text-emerald-400 font-semibold">2xx Success</span>
                  <span>{c2xx} ({((c2xx / totalStatusCount) * 100).toFixed(0)}%)</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 rounded-full"
                    style={{ width: `${(c2xx / totalStatusCount) * 100}%` }}
                  />
                </div>
              </div>

              {/* 3xx */}
              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span className="text-cyan-400 font-semibold">3xx Redirect</span>
                  <span>{c3xx} ({((c3xx / totalStatusCount) * 100).toFixed(0)}%)</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-cyan-400 rounded-full"
                    style={{ width: `${(c3xx / totalStatusCount) * 100}%` }}
                  />
                </div>
              </div>

              {/* 4xx */}
              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span className="text-amber-400 font-semibold">4xx Client Error</span>
                  <span>{c4xx} ({((c4xx / totalStatusCount) * 100).toFixed(0)}%)</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full"
                    style={{ width: `${(c4xx / totalStatusCount) * 100}%` }}
                  />
                </div>
              </div>

              {/* 5xx */}
              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span className="text-rose-400 font-semibold">5xx Server/Upstream</span>
                  <span>{c5xx} ({((c5xx / totalStatusCount) * 100).toFixed(0)}%)</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-rose-400 rounded-full"
                    style={{ width: `${(c5xx / totalStatusCount) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/80 text-xs font-mono text-slate-500 flex items-center justify-between">
            <span>Total Handled:</span>
            <span className="text-white font-bold">{data.totalRequests}</span>
          </div>
        </div>
      </div>

      {/* Upstream Health Overview */}
      <div className="p-5 rounded-xl bg-[#0f172a] border border-slate-800/80">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-white">Upstream Microservices</h2>
            <p className="text-xs text-slate-400 mt-0.5">Circuit breaker states and instance topologies</p>
          </div>
          <button
            onClick={() => onNavigate("services")}
            className="text-xs text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1 font-mono"
          >
            Manage Services →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {data.services.map((svc) => {
            const breaker = data.circuitBreakers[svc.name] || { state: "CLOSED", failures: 0 };
            return (
              <div
                key={svc.name}
                className="p-3.5 rounded-lg bg-slate-900/90 border border-slate-800 flex items-center justify-between"
              >
                <div>
                  <div className="text-xs font-bold text-white font-mono flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    {svc.name.toUpperCase()} SERVICE
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono mt-1">
                    {svc.totalInstances} instance(s) registered
                  </div>
                </div>
                <div className="text-right">
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase ${
                      breaker.state === "CLOSED"
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                    }`}
                  >
                    Circuit {breaker.state}
                  </span>
                  <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                    {breaker.failures} failures
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Operational Events / Logs preview */}
      <div className="p-5 rounded-xl bg-[#0f172a] border border-slate-800/80">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-white">Recent Gateway Operations</h2>
            <p className="text-xs text-slate-400 mt-0.5">Latest dispatched proxy events with correlation tracking</p>
          </div>
          <button
            onClick={() => onNavigate("logs")}
            className="text-xs text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1 font-mono"
          >
            Full Log Stream →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="pb-2 font-medium">METHOD</th>
                <th className="pb-2 font-medium">ROUTE</th>
                <th className="pb-2 font-medium">STATUS</th>
                <th className="pb-2 font-medium">LATENCY</th>
                <th className="pb-2 font-medium">CORRELATION ID</th>
                <th className="pb-2 font-medium text-right">TIME</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {data.recentLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-500">
                    No requests recorded yet. Fire a test request via the API Playground!
                  </td>
                </tr>
              ) : (
                data.recentLogs.slice(0, 5).map((log, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-2.5">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          log.method === "GET"
                            ? "bg-sky-500/10 text-sky-400"
                            : log.method === "POST"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : log.method === "DELETE"
                            ? "bg-rose-500/10 text-rose-400"
                            : "bg-amber-500/10 text-amber-400"
                        }`}
                      >
                        {log.method}
                      </span>
                    </td>
                    <td className="py-2.5 text-slate-200">{log.path}</td>
                    <td className="py-2.5">
                      <span
                        className={`font-semibold ${
                          log.statusCode < 400 ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {log.statusCode}
                      </span>
                    </td>
                    <td className="py-2.5 text-slate-400">{log.duration}ms</td>
                    <td className="py-2.5 text-slate-500">{log.id ? `${log.id.substring(0, 8)}...` : "-"}</td>
                    <td className="py-2.5 text-right text-slate-500">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
