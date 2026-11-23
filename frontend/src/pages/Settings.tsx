import React, { useState, useEffect } from "react";
import { GatewaySettings } from "../types/api";
import { api } from "../services/api";
import {
  Sliders,
  Cpu,
  Clock,
  Zap,
  Server,
  HardDrive,
  Shield,
  Layers,
  ArrowRight,
} from "lucide-react";

export const Settings: React.FC = () => {
  const [settings, setSettings] = useState<GatewaySettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getSettings()
      .then(setSettings)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading && !settings) {
    return (
      <div className="h-96 rounded-xl bg-slate-800/40 border border-slate-800 animate-pulse" />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight">Runtime Settings & Topology</h1>
        <p className="text-xs text-slate-400 mt-1">
          Gateway execution parameters, upstream circuit thresholds, and architectural topology
        </p>
      </div>

      {/* Grid of Settings */}
      {settings && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 font-mono text-xs">
          {/* Environment & Process */}
          <div className="p-5 rounded-xl bg-[#0f172a] border border-slate-800/80 space-y-3">
            <div className="flex items-center gap-2 text-white font-bold pb-2 border-b border-slate-800">
              <Cpu className="w-4 h-4 text-emerald-400" />
              <span>RUNTIME & ENVIRONMENT</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/40">
              <span className="text-slate-400">Environment:</span>
              <span className="text-emerald-400 font-semibold">{settings.environment}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/40">
              <span className="text-slate-400">Port:</span>
              <span className="text-white">{settings.port}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/40">
              <span className="text-slate-400">Node Engine:</span>
              <span className="text-slate-300">{settings.nodeVersion}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Platform:</span>
              <span className="text-slate-300">{settings.platform}</span>
            </div>
          </div>

          {/* Timeouts */}
          <div className="p-5 rounded-xl bg-[#0f172a] border border-slate-800/80 space-y-3">
            <div className="flex items-center gap-2 text-white font-bold pb-2 border-b border-slate-800">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>TIMEOUT BUDGETS</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/40">
              <span className="text-slate-400">Proxy Upstream Timeout:</span>
              <span className="text-cyan-400 font-semibold">{settings.proxyTimeoutMs}ms</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/40">
              <span className="text-slate-400">Client Request Timeout:</span>
              <span className="text-white">{settings.requestTimeoutMs}ms</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Shutdown Grace Period:</span>
              <span className="text-slate-300">5000ms</span>
            </div>
          </div>

          {/* Circuit Breaker & Rate Limiter */}
          <div className="p-5 rounded-xl bg-[#0f172a] border border-slate-800/80 space-y-3">
            <div className="flex items-center gap-2 text-white font-bold pb-2 border-b border-slate-800">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>RESILIENCE POLICIES</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/40">
              <span className="text-slate-400">Failure Threshold:</span>
              <span className="text-amber-400 font-semibold">
                {settings.circuitBreaker.failureThreshold} errors
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/40">
              <span className="text-slate-400">Recovery Half-Open Window:</span>
              <span className="text-white">{settings.circuitBreaker.recoveryTimeoutMs}ms</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Rate Limit Ceiling:</span>
              <span className="text-slate-300">{settings.rateLimit.max} req / {settings.rateLimit.windowMs / 1000}s</span>
            </div>
          </div>
        </div>
      )}

      {/* Visual Architecture Flow */}
      <div className="p-6 rounded-xl bg-[#0f172a] border border-slate-800/80">
        <h2 className="text-sm font-semibold text-white font-mono mb-1">
          Gateway Architecture Flow
        </h2>
        <p className="text-xs text-slate-400 mb-6 font-mono">
          End-to-end request lifecycle and upstream boundary routing
        </p>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
          {/* Step 1 */}
          <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 flex flex-col justify-between">
            <div>
              <span className="text-[10px] text-emerald-400 font-bold uppercase">Step 1 • Ingress</span>
              <h3 className="text-white font-bold mt-1">Client Inbound</h3>
              <p className="text-slate-400 text-[11px] mt-1.5 font-sans">
                Helmet security headers, CORS origin check, and X-Request-Id injection.
              </p>
            </div>
            <div className="mt-4 pt-2 border-t border-slate-800 text-[10px] text-slate-500">
              Port 3000 / Nginx 8080
            </div>
          </div>

          {/* Step 2 */}
          <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 flex flex-col justify-between">
            <div>
              <span className="text-[10px] text-cyan-400 font-bold uppercase">Step 2 • Perimeter</span>
              <h3 className="text-white font-bold mt-1">Auth & Rate Guard</h3>
              <p className="text-slate-400 text-[11px] mt-1.5 font-sans">
                JWT validation, API Key authentication, and sliding-window rate limit checks.
              </p>
            </div>
            <div className="mt-4 pt-2 border-t border-slate-800 text-[10px] text-slate-500">
              Redis / Memory Store
            </div>
          </div>

          {/* Step 3 */}
          <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 flex flex-col justify-between">
            <div>
              <span className="text-[10px] text-amber-400 font-bold uppercase">Step 3 • Routing</span>
              <h3 className="text-white font-bold mt-1">Load Balancer</h3>
              <p className="text-slate-400 text-[11px] mt-1.5 font-sans">
                Dynamic service discovery, round-robin target selection, and circuit breaker guard.
              </p>
            </div>
            <div className="mt-4 pt-2 border-t border-slate-800 text-[10px] text-slate-500">
              ServiceRegistry + Breaker
            </div>
          </div>

          {/* Step 4 */}
          <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 flex flex-col justify-between">
            <div>
              <span className="text-[10px] text-indigo-400 font-bold uppercase">Step 4 • Egress</span>
              <h3 className="text-white font-bold mt-1">Upstream Microservices</h3>
              <p className="text-slate-400 text-[11px] mt-1.5 font-sans">
                Forwarded to User Service (4001) or Product Service (5001) with metrics recording.
              </p>
            </div>
            <div className="mt-4 pt-2 border-t border-slate-800 text-[10px] text-slate-500">
              Postgres & RabbitMQ
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
