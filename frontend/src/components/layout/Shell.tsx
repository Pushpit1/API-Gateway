import React from "react";
import {
  LayoutDashboard,
  Server,
  GitFork,
  BarChart3,
  ScrollText,
  Terminal,
  ShieldCheck,
  Sliders,
  RefreshCw,
  ExternalLink,
  Activity,
  Menu,
  X,
  Radio,
} from "lucide-react";

export type NavTab =
  | "overview"
  | "services"
  | "routes"
  | "analytics"
  | "logs"
  | "playground"
  | "security"
  | "settings";

interface ShellProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  gatewayStatus?: "HEALTHY" | "DEGRADED" | "CRITICAL";
  isRefreshing?: boolean;
  onRefresh?: () => void;
  autoRefresh?: boolean;
  onToggleAutoRefresh?: () => void;
  children: React.ReactNode;
}

const navItems: Array<{ id: NavTab; label: string; icon: React.ElementType; badge?: string }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "services", label: "Services", icon: Server },
  { id: "routes", label: "Routes", icon: GitFork },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "logs", label: "Request Logs", icon: ScrollText },
  { id: "playground", label: "API Playground", icon: Terminal, badge: "Interactive" },
  { id: "security", label: "Security & Keys", icon: ShieldCheck },
  { id: "settings", label: "Settings", icon: Sliders },
];

export const Shell: React.FC<ShellProps> = ({
  currentTab,
  onSelectTab,
  gatewayStatus = "HEALTHY",
  isRefreshing = false,
  onRefresh,
  autoRefresh = true,
  onToggleAutoRefresh,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const getStatusBadge = () => {
    switch (gatewayStatus) {
      case "HEALTHY":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Operational
          </span>
        );
      case "DEGRADED":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            Degraded
          </span>
        );
      case "CRITICAL":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
            Critical Outage
          </span>
        );
    }
  };

  return (
    <div className="flex h-screen bg-[#090d16] text-slate-200 overflow-hidden font-sans">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#0d131f] border-r border-slate-800/80 z-20">
        {/* Brand */}
        <div className="flex items-center gap-3 px-6 h-16 border-b border-slate-800/80">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-white flex items-center gap-1.5">
              API GATEWAY
              <span className="text-[10px] font-mono font-semibold px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300">
                PROD
              </span>
            </div>
            <div className="text-[11px] text-slate-500 font-mono">Control Plane v1.0</div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-slate-800/90 text-white font-semibold border border-slate-700/60 shadow-sm"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? "text-emerald-400" : "text-slate-400"
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-800/80 bg-[#090d16]/50">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2 font-mono">
            <span>Cluster Status</span>
            {getStatusBadge()}
          </div>
          <div className="text-[11px] text-slate-500 font-mono">
            Port 3000 • Reverse Proxy
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-16 bg-[#0d131f]/90 backdrop-blur border-b border-slate-800/80 flex items-center justify-between px-4 sm:px-6 z-10">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
              <span className="text-slate-600">gateway</span>
              <span className="text-slate-700">/</span>
              <span className="text-slate-200 uppercase font-semibold tracking-wider">
                {currentTab}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            {/* Auto refresh pill */}
            {onToggleAutoRefresh && (
              <button
                onClick={onToggleAutoRefresh}
                className={`hidden sm:flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 rounded-md border transition-colors ${
                  autoRefresh
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                    : "bg-slate-800/60 border-slate-700 text-slate-400"
                }`}
                title="Toggle live metrics polling"
              >
                <Radio className={`w-3 h-3 ${autoRefresh ? "animate-pulse text-emerald-400" : ""}`} />
                <span>{autoRefresh ? "Live: 5s" : "Paused"}</span>
              </button>
            )}

            {/* Manual refresh button */}
            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={isRefreshing}
                className="p-1.5 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800 border border-slate-700/60 transition-colors disabled:opacity-50"
                title="Refresh metrics now"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin text-emerald-400" : ""}`} />
              </button>
            )}

            {/* Swagger docs link */}
            <a
              href="/docs"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700/80 px-3 py-1.5 rounded-lg border border-slate-700/80 transition-colors"
            >
              <span>API Specs</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </a>
          </div>
        </header>

        {/* Mobile menu dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#0d131f] border-b border-slate-800 px-4 py-3 space-y-1 z-30">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium ${
                    isActive ? "bg-slate-800 text-emerald-400" : "text-slate-400"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Main View Port */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
};
