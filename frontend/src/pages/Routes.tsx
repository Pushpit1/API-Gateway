import React, { useState } from "react";
import { GatewayRoute } from "../types/api";
import {
  GitFork,
  Search,
  Filter,
  Terminal,
  Shield,
  Zap,
  HardDrive,
  CheckCircle2,
} from "lucide-react";

interface RoutesProps {
  routes: GatewayRoute[];
  loading: boolean;
  onTestInPlayground: (route: GatewayRoute) => void;
}

export const Routes: React.FC<RoutesProps> = ({ routes, loading, onTestInPlayground }) => {
  const [search, setSearch] = useState("");
  const [methodFilter, setMethodFilter] = useState("ALL");
  const [authFilter, setAuthFilter] = useState("ALL");

  const filtered = routes.filter((r) => {
    const matchesSearch =
      r.path.toLowerCase().includes(search.toLowerCase()) ||
      r.service.toLowerCase().includes(search.toLowerCase()) ||
      r.description.toLowerCase().includes(search.toLowerCase());

    const matchesMethod = methodFilter === "ALL" || r.method === methodFilter;
    const matchesAuth =
      authFilter === "ALL" ||
      (authFilter === "PUBLIC" && r.auth === "None") ||
      (authFilter === "PROTECTED" && r.auth !== "None");

    return matchesSearch && matchesMethod && matchesAuth;
  });

  const getMethodBadge = (method: string) => {
    switch (method) {
      case "GET":
        return "bg-sky-500/10 text-sky-400 border-sky-500/20";
      case "POST":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "PUT":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case "DELETE":
        return "bg-rose-500/10 text-rose-400 border-rose-500/20";
      default:
        return "bg-slate-800 text-slate-300 border-slate-700";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Route Management</h1>
          <p className="text-xs text-slate-400 mt-1">
            Exposed gateway route contracts, authentication policies, rate limits, and proxy targets
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <span>Total Routes:</span>
          <span className="font-bold text-white px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
            {routes.length}
          </span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 rounded-xl bg-[#0f172a] border border-slate-800/80 flex flex-col sm:flex-row items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search path, service, or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Method Filter */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="bg-slate-900 border border-slate-700/80 rounded-lg px-3 py-1.5 text-xs text-slate-300 font-mono focus:outline-none focus:border-emerald-500 w-full sm:w-auto"
          >
            <option value="ALL">All Methods</option>
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="DELETE">DELETE</option>
          </select>

          {/* Auth Filter */}
          <select
            value={authFilter}
            onChange={(e) => setAuthFilter(e.target.value)}
            className="bg-slate-900 border border-slate-700/80 rounded-lg px-3 py-1.5 text-xs text-slate-300 font-mono focus:outline-none focus:border-emerald-500 w-full sm:w-auto"
          >
            <option value="ALL">All Auth Types</option>
            <option value="PUBLIC">Public Only</option>
            <option value="PROTECTED">Protected (JWT/Key)</option>
          </select>
        </div>
      </div>

      {/* Routes Table */}
      <div className="rounded-xl bg-[#0f172a] border border-slate-800/80 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/60 text-slate-400">
                <th className="py-3 px-4 font-medium">METHOD</th>
                <th className="py-3 px-4 font-medium">ROUTE PATH</th>
                <th className="py-3 px-4 font-medium">TARGET SERVICE</th>
                <th className="py-3 px-4 font-medium">AUTHENTICATION</th>
                <th className="py-3 px-4 font-medium">RATE LIMIT</th>
                <th className="py-3 px-4 font-medium">CACHE</th>
                <th className="py-3 px-4 font-medium">REQUESTS</th>
                <th className="py-3 px-4 font-medium text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {loading && routes.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500 animate-pulse">
                    Loading gateway route catalog...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    No routes match the current filter criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((route) => (
                  <tr key={route.id} className="hover:bg-slate-800/20 transition-colors">
                    {/* Method */}
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold border ${getMethodBadge(
                          route.method
                        )}`}
                      >
                        {route.method}
                      </span>
                    </td>

                    {/* Path & Description */}
                    <td className="py-3 px-4">
                      <div className="font-semibold text-white">{route.path}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5 font-sans">
                        {route.description}
                      </div>
                    </td>

                    {/* Service */}
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-slate-800/80 text-slate-300 border border-slate-700/60 text-[11px]">
                        {route.service}
                      </span>
                    </td>

                    {/* Authentication */}
                    <td className="py-3 px-4">
                      {route.auth === "None" ? (
                        <span className="text-slate-500">Public (None)</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                          <Shield className="w-3 h-3" />
                          {route.auth}
                        </span>
                      )}
                    </td>

                    {/* Rate Limit */}
                    <td className="py-3 px-4">
                      <span className="flex items-center gap-1 text-slate-400">
                        <Zap className="w-3 h-3 text-amber-400" />
                        {route.rateLimit}
                      </span>
                    </td>

                    {/* Cache */}
                    <td className="py-3 px-4">
                      {route.cache ? (
                        <span className="inline-flex items-center gap-1 text-cyan-400">
                          <HardDrive className="w-3 h-3" />
                          Redis (60s)
                        </span>
                      ) : (
                        <span className="text-slate-500">Bypassed</span>
                      )}
                    </td>

                    {/* Runtime Requests */}
                    <td className="py-3 px-4">
                      <div className="text-slate-200 font-bold">{route.requestCount}</div>
                      {route.averageLatency > 0 && (
                        <div className="text-[10px] text-slate-500">{route.averageLatency}ms avg</div>
                      )}
                    </td>

                    {/* Test in Playground */}
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => onTestInPlayground(route)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 transition-colors text-xs"
                        title="Send request via Playground"
                      >
                        <Terminal className="w-3 h-3 text-emerald-400" />
                        <span>Test</span>
                      </button>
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
