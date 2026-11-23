import React, { useState, useEffect } from "react";
import { RequestLog } from "../types/api";
import { api } from "../services/api";
import {
  ScrollText,
  Search,
  Filter,
  RefreshCw,
  Clock,
  Fingerprint,
  Radio,
  X,
  ExternalLink,
} from "lucide-react";

export const Logs: React.FC = () => {
  const [logs, setLogs] = useState<RequestLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [method, setMethod] = useState("");
  const [status, setStatus] = useState("");
  const [selectedLog, setSelectedLog] = useState<RequestLog | null>(null);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await api.getLogs({
        search: search || undefined,
        method: method || undefined,
        status: status || undefined,
        limit: 100,
      });
      setLogs(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [method, status]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchLogs();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Request Log Stream</h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time proxy audit log with end-to-end request correlation and latency tracking
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchLogs}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-emerald-400" : ""}`} />
            <span>Refresh Stream</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <form
        onSubmit={handleSearchSubmit}
        className="p-4 rounded-xl bg-[#0f172a] border border-slate-800/80 flex flex-col sm:flex-row items-center gap-3"
      >
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search path, request ID, or service..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className="bg-slate-900 border border-slate-700/80 rounded-lg px-3 py-1.5 text-xs text-slate-300 font-mono focus:outline-none focus:border-emerald-500 w-full sm:w-auto"
          >
            <option value="">All Methods</option>
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="DELETE">DELETE</option>
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="bg-slate-900 border border-slate-700/80 rounded-lg px-3 py-1.5 text-xs text-slate-300 font-mono focus:outline-none focus:border-emerald-500 w-full sm:w-auto"
          >
            <option value="">All Statuses</option>
            <option value="200">2xx Success</option>
            <option value="300">3xx Redirect</option>
            <option value="400">4xx Client Error</option>
            <option value="500">5xx Server Error</option>
          </select>

          <button
            type="submit"
            className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs font-mono transition-colors"
          >
            Filter
          </button>
        </div>
      </form>

      {/* Logs Table */}
      <div className="rounded-xl bg-[#0f172a] border border-slate-800/80 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/60 text-slate-400">
                <th className="py-3 px-4 font-medium">METHOD</th>
                <th className="py-3 px-4 font-medium">PATH</th>
                <th className="py-3 px-4 font-medium">STATUS</th>
                <th className="py-3 px-4 font-medium">LATENCY</th>
                <th className="py-3 px-4 font-medium">SERVICE</th>
                <th className="py-3 px-4 font-medium">REQUEST ID</th>
                <th className="py-3 px-4 font-medium text-right">TIMESTAMP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {loading && logs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500 animate-pulse">
                    Streaming request logs...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    No matching requests found in the current buffer.
                  </td>
                </tr>
              ) : (
                logs.map((log, i) => (
                  <tr
                    key={log.id || i}
                    onClick={() => setSelectedLog(log)}
                    className="hover:bg-slate-800/30 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 px-4">
                      <span
                        className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${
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
                    <td className="py-2.5 px-4 font-semibold text-slate-200">{log.path}</td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`font-semibold ${
                          log.statusCode < 400
                            ? "text-emerald-400"
                            : log.statusCode < 500
                            ? "text-amber-400"
                            : "text-rose-400"
                        }`}
                      >
                        {log.statusCode}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-slate-400">{log.duration}ms</td>
                    <td className="py-2.5 px-4 text-slate-400">
                      <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[11px] border border-slate-700/60">
                        {log.service || "gateway"}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-slate-500 text-[11px]">
                      {log.id ? log.id.substring(0, 12) + "..." : "-"}
                    </td>
                    <td className="py-2.5 px-4 text-right text-slate-500 text-[11px]">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Request Details Drawer / Modal */}
      {selectedLog && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0f172a] border border-slate-800 rounded-xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2 font-mono">
                <span
                  className={`px-2 py-0.5 rounded text-xs font-bold ${
                    selectedLog.method === "GET"
                      ? "bg-sky-500/10 text-sky-400"
                      : "bg-emerald-500/10 text-emerald-400"
                  }`}
                >
                  {selectedLog.method}
                </span>
                <span className="text-sm font-bold text-white">{selectedLog.path}</span>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">HTTP Status:</span>
                <span
                  className={`font-bold ${
                    selectedLog.statusCode < 400 ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {selectedLog.statusCode}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">Response Duration:</span>
                <span className="text-white font-semibold">{selectedLog.duration}ms</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">Target Microservice:</span>
                <span className="text-slate-200">{selectedLog.service}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">Client IP Address:</span>
                <span className="text-slate-200">{selectedLog.ip}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                <span className="text-slate-400">X-Request-Id:</span>
                <span className="text-emerald-400 select-all">{selectedLog.id}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-slate-400">Timestamp:</span>
                <span className="text-slate-300">{new Date(selectedLog.timestamp).toLocaleString()}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-mono text-white transition-colors"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
