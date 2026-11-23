import React, { useState } from "react";
import { PlaygroundResult } from "../types/api";
import { api } from "../services/api";
import {
  Terminal,
  Send,
  Copy,
  Check,
  RotateCcw,
  Clock,
  Sparkles,
  Layers,
  Code2,
  List,
  AlertCircle,
  Plus,
  Trash2,
} from "lucide-react";

interface KeyValueItem {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

interface HistoryItem {
  id: string;
  method: string;
  path: string;
  status: number;
  duration: number;
  timestamp: string;
  headers: Record<string, string>;
  body: string;
}

export const Playground: React.FC = () => {
  const [method, setMethod] = useState("GET");
  const [path, setPath] = useState("/api/v1/health");
  const [activeReqTab, setActiveReqTab] = useState<"headers" | "params" | "body">("headers");
  const [headers, setHeaders] = useState<KeyValueItem[]>([
    { id: "1", key: "Accept", value: "application/json", enabled: true },
  ]);
  const [params, setParams] = useState<KeyValueItem[]>([]);
  const [bodyText, setBodyText] = useState('{\n  "email": "pushpit@example.com",\n  "password": "password123"\n}');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PlaygroundResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [activeResTab, setActiveResTab] = useState<"body" | "headers">("body");

  // Presets
  const presets = [
    { label: "Health Check", method: "GET", path: "/api/v1/health", body: "" },
    { label: "Gateway Metrics", method: "GET", path: "/api/v1/metrics", body: "" },
    {
      label: "Internal Probe (API Key)",
      method: "GET",
      path: "/api/v1/internal",
      headers: [{ id: "h1", key: "x-api-key", value: "abc123", enabled: true }],
      body: "",
    },
    { label: "Service Registry", method: "GET", path: "/api/registry", body: "" },
    {
      label: "Register User",
      method: "POST",
      path: "/api/v1/auth/register",
      body: JSON.stringify({ name: "Alex Engineer", email: "alex@example.com", password: "Password123!" }, null, 2),
    },
    {
      label: "User Login",
      method: "POST",
      path: "/api/v1/auth/login",
      body: JSON.stringify({ email: "alex@example.com", password: "Password123!" }, null, 2),
    },
    { label: "List Products", method: "GET", path: "/api/v1/products", body: "" },
  ];

  const handleApplyPreset = (preset: (typeof presets)[0]) => {
    setMethod(preset.method);
    setPath(preset.path);
    if (preset.body) {
      setBodyText(preset.body);
      setActiveReqTab("body");
    }
    if (preset.headers) {
      setHeaders(preset.headers);
      setActiveReqTab("headers");
    }
  };

  const handleFormatJson = () => {
    try {
      const parsed = JSON.parse(bodyText);
      setBodyText(JSON.stringify(parsed, null, 2));
    } catch (e) {
      alert("Invalid JSON syntax in body");
    }
  };

  const handleSend = async () => {
    setLoading(true);
    setCopied(false);

    // Build headers object
    const reqHeaders: Record<string, string> = {};
    headers.forEach((h) => {
      if (h.enabled && h.key.trim()) {
        reqHeaders[h.key.trim()] = h.value;
      }
    });

    // Build query params into path
    const query = new URLSearchParams();
    params.forEach((p) => {
      if (p.enabled && p.key.trim()) {
        query.set(p.key.trim(), p.value);
      }
    });
    const queryString = query.toString();
    const finalPath = queryString ? `${path}${path.includes("?") ? "&" : "?"}${queryString}` : path;

    let parsedBody = undefined;
    if (["POST", "PUT", "PATCH", "DELETE"].includes(method) && bodyText.trim()) {
      try {
        parsedBody = JSON.parse(bodyText);
      } catch (e) {
        parsedBody = bodyText;
      }
    }

    try {
      const res = await api.runPlayground({
        method,
        path: finalPath,
        headers: reqHeaders,
        body: parsedBody,
      });

      setResult(res);

      // Add to history
      const histItem: HistoryItem = {
        id: Math.random().toString(36).substring(7),
        method,
        path: finalPath,
        status: res.status,
        duration: res.duration,
        timestamp: new Date().toLocaleTimeString(),
        headers: reqHeaders,
        body: bodyText,
      };
      setHistory((prev) => [histItem, ...prev.slice(0, 9)]);
    } catch (err: any) {
      setResult({
        success: false,
        status: 502,
        statusText: "Bad Gateway",
        duration: 0,
        headers: {},
        body: { error: err.message || "Failed to dispatch request" },
        rawBody: JSON.stringify({ error: err.message || "Failed to dispatch request" }, null, 2),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.rawBody);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusColor = (status: number) => {
    if (status >= 200 && status < 300) return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
    if (status >= 300 && status < 400) return "text-cyan-400 bg-cyan-500/10 border-cyan-500/20";
    if (status >= 400 && status < 500) return "text-amber-400 bg-amber-500/10 border-amber-500/20";
    return "text-rose-400 bg-rose-500/10 border-rose-500/20";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>API Playground</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
              Direct Gateway Proxy
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Dispatch real test requests directly through the gateway pipeline with header inspection & telemetry
          </p>
        </div>
      </div>

      {/* Preset Buttons */}
      <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-xs">
        <span className="text-slate-500 text-[11px] mr-1 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-emerald-400" /> Presets:
        </span>
        {presets.map((p, i) => (
          <button
            key={i}
            onClick={() => handleApplyPreset(p)}
            className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors text-[11px]"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* URL & Method Bar */}
      <div className="p-3 rounded-xl bg-[#0f172a] border border-slate-800/80 flex flex-col sm:flex-row items-center gap-3">
        <select
          value={method}
          onChange={(e) => setMethod(e.target.value)}
          className="w-full sm:w-32 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono font-bold text-emerald-400 focus:outline-none focus:border-emerald-500"
        >
          <option value="GET">GET</option>
          <option value="POST">POST</option>
          <option value="PUT">PUT</option>
          <option value="PATCH">PATCH</option>
          <option value="DELETE">DELETE</option>
        </select>

        <div className="relative flex-1 w-full">
          <input
            type="text"
            value={path}
            onChange={(e) => setPath(e.target.value)}
            placeholder="/api/v1/..."
            className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white font-mono placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <button
          onClick={handleSend}
          disabled={loading}
          className="w-full sm:w-auto px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs font-mono flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-50"
        >
          <Send className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>{loading ? "Sending..." : "Send Request"}</span>
        </button>
      </div>

      {/* Main Two-Column Playground Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Request Editor Panel */}
        <div className="rounded-xl bg-[#0f172a] border border-slate-800/80 flex flex-col h-[520px]">
          {/* Request Tabs Header */}
          <div className="flex items-center justify-between px-4 border-b border-slate-800 bg-slate-900/40">
            <div className="flex items-center gap-1 font-mono text-xs">
              <button
                onClick={() => setActiveReqTab("headers")}
                className={`py-3 px-3 border-b-2 font-medium transition-colors ${
                  activeReqTab === "headers"
                    ? "border-emerald-400 text-emerald-400 font-semibold"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                Headers ({headers.filter((h) => h.enabled).length})
              </button>
              <button
                onClick={() => setActiveReqTab("params")}
                className={`py-3 px-3 border-b-2 font-medium transition-colors ${
                  activeReqTab === "params"
                    ? "border-emerald-400 text-emerald-400 font-semibold"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                Params ({params.filter((p) => p.enabled).length})
              </button>
              <button
                onClick={() => setActiveReqTab("body")}
                className={`py-3 px-3 border-b-2 font-medium transition-colors ${
                  activeReqTab === "body"
                    ? "border-emerald-400 text-emerald-400 font-semibold"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                Body
              </button>
            </div>

            {activeReqTab === "body" && (
              <button
                onClick={handleFormatJson}
                className="text-[11px] font-mono text-slate-400 hover:text-emerald-400 flex items-center gap-1"
                title="Format JSON"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Format</span>
              </button>
            )}
          </div>

          {/* Request Tab Contents */}
          <div className="flex-1 p-4 overflow-y-auto font-mono text-xs">
            {/* Headers Tab */}
            {activeReqTab === "headers" && (
              <div className="space-y-3">
                <div className="space-y-2">
                  {headers.map((h, i) => (
                    <div key={h.id} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={h.enabled}
                        onChange={(e) => {
                          const updated = [...headers];
                          updated[i].enabled = e.target.checked;
                          setHeaders(updated);
                        }}
                        className="rounded bg-slate-900 border-slate-700 text-emerald-500 focus:ring-0"
                      />
                      <input
                        type="text"
                        placeholder="Key (e.g. x-api-key)"
                        value={h.key}
                        onChange={(e) => {
                          const updated = [...headers];
                          updated[i].key = e.target.value;
                          setHeaders(updated);
                        }}
                        className="flex-1 bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                      />
                      <input
                        type="text"
                        placeholder="Value"
                        value={h.value}
                        onChange={(e) => {
                          const updated = [...headers];
                          updated[i].value = e.target.value;
                          setHeaders(updated);
                        }}
                        className="flex-1 bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                      />
                      <button
                        onClick={() => setHeaders(headers.filter((_, idx) => idx !== i))}
                        className="p-1.5 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-800"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() =>
                    setHeaders([
                      ...headers,
                      { id: Math.random().toString(), key: "", value: "", enabled: true },
                    ])
                  }
                  className="flex items-center gap-1.5 text-slate-400 hover:text-emerald-400 text-xs font-mono py-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Header</span>
                </button>
              </div>
            )}

            {/* Query Params Tab */}
            {activeReqTab === "params" && (
              <div className="space-y-3">
                <div className="space-y-2">
                  {params.map((p, i) => (
                    <div key={p.id} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={p.enabled}
                        onChange={(e) => {
                          const updated = [...params];
                          updated[i].enabled = e.target.checked;
                          setParams(updated);
                        }}
                        className="rounded bg-slate-900 border-slate-700 text-emerald-500 focus:ring-0"
                      />
                      <input
                        type="text"
                        placeholder="Parameter key"
                        value={p.key}
                        onChange={(e) => {
                          const updated = [...params];
                          updated[i].key = e.target.value;
                          setParams(updated);
                        }}
                        className="flex-1 bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                      />
                      <input
                        type="text"
                        placeholder="Value"
                        value={p.value}
                        onChange={(e) => {
                          const updated = [...params];
                          updated[i].value = e.target.value;
                          setParams(updated);
                        }}
                        className="flex-1 bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                      />
                      <button
                        onClick={() => setParams(params.filter((_, idx) => idx !== i))}
                        className="p-1.5 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-800"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() =>
                    setParams([
                      ...params,
                      { id: Math.random().toString(), key: "", value: "", enabled: true },
                    ])
                  }
                  className="flex items-center gap-1.5 text-slate-400 hover:text-emerald-400 text-xs font-mono py-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Query Param</span>
                </button>
              </div>
            )}

            {/* Request Body Tab */}
            {activeReqTab === "body" && (
              <textarea
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                placeholder="Enter JSON request body..."
                className="w-full h-full bg-slate-900/80 border border-slate-800 rounded-lg p-3 text-emerald-300 font-mono text-xs focus:outline-none focus:border-emerald-500 resize-none"
              />
            )}
          </div>
        </div>

        {/* Response Viewer Panel */}
        <div className="rounded-xl bg-[#0f172a] border border-slate-800/80 flex flex-col h-[520px]">
          {/* Response Header Status */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 bg-slate-900/40">
            <div className="flex items-center gap-3 font-mono text-xs">
              <span className="text-slate-400">Response</span>
              {result && (
                <>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-bold border ${getStatusColor(
                      result.status
                    )}`}
                  >
                    {result.status} {result.statusText || ""}
                  </span>
                  <span className="text-slate-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    {result.duration}ms
                  </span>
                </>
              )}
            </div>

            {result && (
              <div className="flex items-center gap-2">
                <div className="flex items-center bg-slate-900 rounded p-0.5 border border-slate-800 text-[11px] font-mono">
                  <button
                    onClick={() => setActiveResTab("body")}
                    className={`px-2 py-0.5 rounded ${
                      activeResTab === "body" ? "bg-slate-800 text-white" : "text-slate-400"
                    }`}
                  >
                    Body
                  </button>
                  <button
                    onClick={() => setActiveResTab("headers")}
                    className={`px-2 py-0.5 rounded ${
                      activeResTab === "headers" ? "bg-slate-800 text-white" : "text-slate-400"
                    }`}
                  >
                    Headers
                  </button>
                </div>

                <button
                  onClick={handleCopy}
                  className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                  title="Copy formatted response"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            )}
          </div>

          {/* Response Body / Headers View */}
          <div className="flex-1 p-4 overflow-y-auto font-mono text-xs">
            {!result ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 space-y-2">
                <Terminal className="w-8 h-8 text-slate-600 stroke-[1.5]" />
                <p>Click "Send Request" to test live endpoint through the gateway.</p>
              </div>
            ) : activeResTab === "body" ? (
              <pre className="text-slate-200 whitespace-pre-wrap leading-relaxed select-all">
                {result.rawBody}
              </pre>
            ) : (
              <div className="space-y-1">
                {Object.entries(result.headers || {}).map(([k, v]) => (
                  <div key={k} className="flex justify-between py-1 border-b border-slate-800/40">
                    <span className="text-slate-400 font-semibold">{k}:</span>
                    <span className="text-slate-200 select-all">{v}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Request History Section */}
      {history.length > 0 && (
        <div className="p-5 rounded-xl bg-[#0f172a] border border-slate-800/80">
          <h2 className="text-sm font-semibold text-white mb-1">Playground Session History</h2>
          <p className="text-xs text-slate-400 mb-3">Click any previous test to reload its configuration</p>

          <div className="flex flex-wrap gap-2 font-mono text-xs">
            {history.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setMethod(item.method);
                  setPath(item.path);
                  setBodyText(item.body);
                }}
                className="flex items-center gap-2 p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 transition-colors"
              >
                <span className="font-bold text-white">{item.method}</span>
                <span className="text-slate-400">{item.path}</span>
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                    item.status < 400 ? "text-emerald-400 bg-emerald-500/10" : "text-rose-400 bg-rose-500/10"
                  }`}
                >
                  {item.status}
                </span>
                <span className="text-slate-500 text-[10px]">{item.duration}ms</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
