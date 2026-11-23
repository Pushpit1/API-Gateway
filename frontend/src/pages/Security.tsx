import React, { useState, useEffect } from "react";
import { ApiKeyItem } from "../types/api";
import { api } from "../services/api";
import {
  ShieldCheck,
  Key,
  Plus,
  Copy,
  Check,
  Lock,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";

export const Security: React.FC = () => {
  const [keys, setKeys] = useState<ApiKeyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const fetchKeys = async () => {
    setLoading(true);
    try {
      const data = await api.getKeys();
      setKeys(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKeys();
  }, []);

  const handleCreateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;

    try {
      const res = await api.createKey(newKeyName.trim());
      setCreatedKey(res.key);
      setNewKeyName("");
      fetchKeys();
    } catch (err: any) {
      alert(err.message || "Failed to create API key");
    }
  };

  const handleToggleKey = async (rawKeyOrPrefix: string) => {
    try {
      const res = await api.toggleKey(rawKeyOrPrefix);
      setActionMessage(res.message);
      fetchKeys();
      setTimeout(() => setActionMessage(null), 3000);
    } catch (err: any) {
      alert(err.message || "Failed to toggle API key");
    }
  };

  const handleCopyNewKey = () => {
    if (!createdKey) return;
    navigator.clipboard.writeText(createdKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">Security & API Access Controls</h1>
          <p className="text-xs text-slate-400 mt-1">
            API key credentials, rate limit enforcement, JWT signature integrity, and header protection
          </p>
        </div>
        <button
          onClick={() => {
            setCreatedKey(null);
            setModalOpen(true);
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-colors shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Generate API Key</span>
        </button>
      </div>

      {actionMessage && (
        <div className="p-3 rounded-lg text-xs font-mono bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
          {actionMessage}
        </div>
      )}

      {/* Security Policies Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Token Verification */}
        <div className="p-4 rounded-xl bg-[#0f172a] border border-slate-800/80">
          <div className="flex items-center gap-2 text-xs font-semibold text-white font-mono">
            <Lock className="w-4 h-4 text-emerald-400" />
            <span>JWT AUTHENTICATION</span>
          </div>
          <p className="text-xs text-slate-400 mt-2">
            HMAC-SHA256 signature verification with role-based claim authorization (Admin/Partner).
          </p>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-emerald-400 font-mono">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Active & Enforced</span>
          </div>
        </div>

        {/* Rate Limiting */}
        <div className="p-4 rounded-xl bg-[#0f172a] border border-slate-800/80">
          <div className="flex items-center gap-2 text-xs font-semibold text-white font-mono">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>ABUSE & RATE LIMITING</span>
          </div>
          <p className="text-xs text-slate-400 mt-2">
            Standard sliding window policy: 100 requests / min with distributed Redis / memory store.
          </p>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-emerald-400 font-mono">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Active (Standard Headers)</span>
          </div>
        </div>

        {/* Transport & Headers */}
        <div className="p-4 rounded-xl bg-[#0f172a] border border-slate-800/80">
          <div className="flex items-center gap-2 text-xs font-semibold text-white font-mono">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <span>HEADER HARDENING</span>
          </div>
          <p className="text-xs text-slate-400 mt-2">
            Helmet HTTP security headers, CORS origin verification, and automated X-Request-Id injection.
          </p>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-emerald-400 font-mono">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Hardened (X-Request-Id)</span>
          </div>
        </div>
      </div>

      {/* API Keys Table */}
      <div className="rounded-xl bg-[#0f172a] border border-slate-800/80 overflow-hidden shadow-sm">
        <div className="p-5 border-b border-slate-800/80 bg-slate-900/40 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white font-mono">Partner API Keys</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Service credentials permitted to access <code className="text-emerald-400">/api/v1/partner/*</code>
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500">
            Keys are masked to protect credentials
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/60 text-slate-400">
                <th className="py-3 px-4 font-medium">CLIENT NAME</th>
                <th className="py-3 px-4 font-medium">MASKED KEY</th>
                <th className="py-3 px-4 font-medium">STATUS</th>
                <th className="py-3 px-4 font-medium">CREATED AT</th>
                <th className="py-3 px-4 font-medium">LAST USED</th>
                <th className="py-3 px-4 font-medium text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {loading && keys.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500 animate-pulse">
                    Loading credentials...
                  </td>
                </tr>
              ) : keys.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    No API keys found.
                  </td>
                </tr>
              ) : (
                keys.map((k, i) => (
                  <tr key={i} className="hover:bg-slate-800/20 transition-colors">
                    <td className="py-3 px-4 font-bold text-white">{k.name}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300 font-mono">
                        {k.key}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                          k.active
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                        }`}
                      >
                        {k.active ? "ACTIVE" : "REVOKED"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-400">
                      {new Date(k.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {k.lastUsed ? new Date(k.lastUsed).toLocaleTimeString() : "Never"}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleToggleKey(k.rawKeyPrefix || k.key)}
                        className={`px-2.5 py-1 rounded text-xs font-mono border transition-colors ${
                          k.active
                            ? "text-rose-400 bg-rose-500/10 border-rose-500/20 hover:bg-rose-500/20"
                            : "text-emerald-400 bg-emerald-500/10 border-emerald-500/20 hover:bg-emerald-500/20"
                        }`}
                      >
                        {k.active ? "Revoke" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Key Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0f172a] border border-slate-800 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div>
              <h3 className="text-base font-bold text-white">Generate Partner API Key</h3>
              <p className="text-xs text-slate-400 mt-1">
                Creates a unique, cryptographically random credential for upstream authentication.
              </p>
            </div>

            {!createdKey ? (
              <form onSubmit={handleCreateKey} className="space-y-4 text-xs font-mono">
                <div>
                  <label className="block text-slate-300 mb-1.5 font-medium">Client / Application Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Analytics Worker Service"
                    value={newKeyName}
                    onChange={(e) => setNewKeyName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                    required
                  />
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
                    className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition-colors"
                  >
                    Generate Key
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4 text-xs font-mono">
                <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300">
                  ⚠️ Copy this secret API key now. It will not be shown again.
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Generated API Secret</label>
                  <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded-lg p-2.5">
                    <code className="flex-1 text-emerald-400 select-all overflow-x-auto text-[11px]">
                      {createdKey}
                    </code>
                    <button
                      onClick={handleCopyNewKey}
                      className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                      title="Copy to clipboard"
                    >
                      {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex justify-end pt-3 border-t border-slate-800">
                  <button
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-lg bg-emerald-500 text-slate-950 font-bold"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
