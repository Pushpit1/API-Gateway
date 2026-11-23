import React, { useState } from "react";
import { ServiceItem } from "../types/api";
import { api } from "../services/api";
import {
  Server,
  Plus,
  RefreshCw,
  Trash2,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Layers,
} from "lucide-react";

interface ServicesProps {
  services: ServiceItem[];
  loading: boolean;
  onRefresh: () => void;
}

export const Services: React.FC<ServicesProps> = ({ services, loading, onRefresh }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [serviceName, setServiceName] = useState("users");
  const [customServiceName, setCustomServiceName] = useState("");
  const [targetUrl, setTargetUrl] = useState("http://localhost:4002");
  const [submitting, setSubmitting] = useState(false);
  const [actionMessage, setActionMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalServiceName = serviceName === "custom" ? customServiceName.trim() : serviceName;
    if (!finalServiceName || !targetUrl.trim()) return;

    setSubmitting(true);
    setActionMessage(null);
    try {
      const res = await api.registerService(finalServiceName, targetUrl.trim());
      setActionMessage({ type: "success", text: res.message || "Instance registered successfully!" });
      setModalOpen(false);
      setTargetUrl("");
      onRefresh();
    } catch (err: any) {
      setActionMessage({ type: "error", text: err.message || "Registration failed" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeregister = async (service: string, url: string) => {
    if (!confirm(`Are you sure you want to deregister instance '${url}' from service '${service}'?`)) return;

    try {
      await api.deregisterService(service, url);
      setActionMessage({ type: "success", text: `Instance ${url} deregistered.` });
      onRefresh();
    } catch (err: any) {
      setActionMessage({ type: "error", text: err.message || "Deregistration failed" });
    }
  };

  const handleResetBreaker = async (service: string) => {
    try {
      await api.resetCircuitBreaker(service);
      setActionMessage({ type: "success", text: `Circuit breaker reset for '${service}'.` });
      onRefresh();
    } catch (err: any) {
      setActionMessage({ type: "error", text: err.message || "Reset failed" });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Service Registry & Upstreams</h1>
          <p className="text-xs text-slate-400 mt-1">
            Dynamic service discovery, round-robin load distribution, and circuit breaker states
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Register Instance</span>
          </button>
        </div>
      </div>

      {actionMessage && (
        <div
          className={`p-3 rounded-lg text-xs font-mono flex items-center justify-between border ${
            actionMessage.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
              : "bg-rose-500/10 border-rose-500/20 text-rose-300"
          }`}
        >
          <span>{actionMessage.text}</span>
          <button onClick={() => setActionMessage(null)} className="text-slate-400 hover:text-white">
            ✕
          </button>
        </div>
      )}

      {/* Services Grid */}
      <div className="grid grid-cols-1 gap-6">
        {loading && services.length === 0 ? (
          <div className="h-64 rounded-xl bg-slate-800/40 border border-slate-800 animate-pulse" />
        ) : services.length === 0 ? (
          <div className="p-12 text-center rounded-xl bg-[#0f172a] border border-slate-800 text-slate-400 text-xs font-mono">
            No services currently registered in the gateway topology.
          </div>
        ) : (
          services.map((svc) => {
            const isCircuitOpen = svc.breakerState === "OPEN";
            return (
              <div
                key={svc.name}
                className="rounded-xl bg-[#0f172a] border border-slate-800/80 overflow-hidden shadow-sm"
              >
                {/* Service Card Header */}
                <div className="p-5 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/50">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300">
                      <Server className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                          {svc.name}
                        </h2>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${
                            svc.status === "HEALTHY"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                          }`}
                        >
                          {svc.status}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 font-mono mt-0.5">
                        {svc.totalInstances} instance(s) • Load Balancer: Round-Robin
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Circuit Breaker Badge */}
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-mono font-semibold uppercase border ${
                          isCircuitOpen
                            ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                            : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        }`}
                      >
                        {isCircuitOpen ? (
                          <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                        ) : (
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                        )}
                        Circuit {svc.breakerState}
                      </span>
                      {isCircuitOpen && (
                        <button
                          onClick={() => handleResetBreaker(svc.name)}
                          className="px-2 py-1 rounded text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                          title="Reset Circuit Breaker"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Instance List Table */}
                <div className="p-5">
                  <h3 className="text-xs font-semibold text-slate-300 font-mono mb-3 uppercase tracking-wider flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-slate-400" />
                    Registered Instances
                  </h3>

                  {svc.instancesDetailed.length === 0 ? (
                    <div className="p-4 rounded-lg bg-slate-900/60 border border-slate-800/80 text-xs text-slate-400 font-mono">
                      No live instances detected. Gateway will use fallback config targets.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs font-mono">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400">
                            <th className="pb-2 font-medium">INSTANCE TARGET</th>
                            <th className="pb-2 font-medium">HEALTH</th>
                            <th className="pb-2 font-medium">TOTAL REQS</th>
                            <th className="pb-2 font-medium">ERRORS</th>
                            <th className="pb-2 font-medium">LAST HEARTBEAT</th>
                            <th className="pb-2 font-medium text-right">ACTION</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                          {svc.instancesDetailed.map((inst, i) => (
                            <tr key={i} className="hover:bg-slate-800/20 transition-colors">
                              <td className="py-2.5 font-semibold text-white">{inst.url}</td>
                              <td className="py-2.5">
                                {inst.healthy ? (
                                  <span className="inline-flex items-center gap-1 text-emerald-400">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Active
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-rose-400">
                                    <XCircle className="w-3.5 h-3.5" />
                                    Unreachable
                                  </span>
                                )}
                              </td>
                              <td className="py-2.5 text-slate-300">{inst.totalRequests || 0}</td>
                              <td className="py-2.5 text-rose-400">{inst.failedRequests || 0}</td>
                              <td className="py-2.5 text-slate-400">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-slate-500" />
                                  {new Date(inst.lastHeartbeat).toLocaleTimeString()}
                                </span>
                              </td>
                              <td className="py-2.5 text-right">
                                <button
                                  onClick={() => handleDeregister(svc.name, inst.url)}
                                  className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                                  title="Deregister instance"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Config Targets Info */}
                  {svc.configTargets && svc.configTargets.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-slate-800/60 text-[11px] font-mono text-slate-500">
                      Static Fallback Targets: {svc.configTargets.join(", ")}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Register Instance Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0f172a] border border-slate-800 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div>
              <h3 className="text-base font-bold text-white">Register Upstream Instance</h3>
              <p className="text-xs text-slate-400 mt-1">
                Add an active service endpoint to the gateway load balancer registry.
              </p>
            </div>

            <form onSubmit={handleRegister} className="space-y-4 text-xs font-mono">
              <div>
                <label className="block text-slate-300 mb-1.5 font-medium">Service Group</label>
                <select
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="users">users</option>
                  <option value="products">products</option>
                  <option value="auth">auth</option>
                  <option value="custom">New / Custom Service</option>
                </select>
              </div>

              {serviceName === "custom" && (
                <div>
                  <label className="block text-slate-300 mb-1.5 font-medium">Custom Service Name</label>
                  <input
                    type="text"
                    placeholder="e.g. billing"
                    value={customServiceName}
                    onChange={(e) => setCustomServiceName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-slate-300 mb-1.5 font-medium">Target URL (HTTP/HTTPS)</label>
                <input
                  type="url"
                  placeholder="http://localhost:4002"
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                  required
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  Must be reachable by the gateway process.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3.5 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition-colors disabled:opacity-50"
                >
                  {submitting ? "Registering..." : "Confirm & Register"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
