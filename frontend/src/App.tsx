import React, { useState, useEffect, useCallback } from "react";
import { Shell, NavTab } from "./components/layout/Shell";
import { Overview } from "./pages/Overview";
import { Services } from "./pages/Services";
import { Routes } from "./pages/Routes";
import { Analytics } from "./pages/Analytics";
import { Logs } from "./pages/Logs";
import { Playground } from "./pages/Playground";
import { Security } from "./pages/Security";
import { Settings } from "./pages/Settings";
import { api } from "./services/api";
import { GatewayOverview, ServiceItem, GatewayRoute } from "./types/api";

export function App() {
  const [currentTab, setCurrentTab] = useState<NavTab>("overview");
  const [overview, setOverview] = useState<GatewayOverview | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [routes, setRoutes] = useState<GatewayRoute[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Load core data
  const fetchData = useCallback(async () => {
    try {
      const [overviewData, servicesData, routesData] = await Promise.all([
        api.getOverview().catch(() => null),
        api.getServices().catch(() => []),
        api.getRoutes().catch(() => []),
      ]);
      if (overviewData) setOverview(overviewData);
      if (servicesData) setServices(servicesData);
      if (routesData) setRoutes(routesData);
    } catch (e) {
      console.error("Failed to load gateway data", e);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Live auto-refresh polling
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      fetchData();
    }, 5000);
    return () => clearInterval(interval);
  }, [autoRefresh, fetchData]);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    fetchData();
  };

  const handleTestInPlayground = (route: GatewayRoute) => {
    setCurrentTab("playground");
  };

  return (
    <Shell
      currentTab={currentTab}
      onSelectTab={setCurrentTab}
      gatewayStatus={overview?.status || "HEALTHY"}
      isRefreshing={isRefreshing}
      onRefresh={handleManualRefresh}
      autoRefresh={autoRefresh}
      onToggleAutoRefresh={() => setAutoRefresh(!autoRefresh)}
    >
      {currentTab === "overview" && (
        <Overview
          data={overview}
          loading={loading}
          onNavigate={(tab) => setCurrentTab(tab)}
        />
      )}

      {currentTab === "services" && (
        <Services
          services={services}
          loading={loading}
          onRefresh={fetchData}
        />
      )}

      {currentTab === "routes" && (
        <Routes
          routes={routes}
          loading={loading}
          onTestInPlayground={handleTestInPlayground}
        />
      )}

      {currentTab === "analytics" && (
        <Analytics
          overview={overview}
          loading={loading}
        />
      )}

      {currentTab === "logs" && <Logs />}

      {currentTab === "playground" && <Playground />}

      {currentTab === "security" && <Security />}

      {currentTab === "settings" && <Settings />}
    </Shell>
  );
}

export default App;
