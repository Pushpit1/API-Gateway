import {
  GatewayOverview,
  ServiceItem,
  GatewayRoute,
  RequestLog,
  ApiKeyItem,
  PlaygroundResult,
  GatewaySettings,
} from "../types/api";

const API_BASE = "/api/v1";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...options.headers,
    },
    ...options,
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok && !json.success) {
    throw new Error(json.message || `HTTP ${res.status}: ${res.statusText}`);
  }

  return json.data !== undefined ? json.data : json;
}

export const api = {
  getOverview: (): Promise<GatewayOverview> => request<GatewayOverview>("/admin/overview"),
  getServices: (): Promise<ServiceItem[]> => request<ServiceItem[]>("/admin/services"),
  registerService: (service: string, url: string) =>
    request<{ success: boolean; message: string }>("/admin/services/register", {
      method: "POST",
      body: JSON.stringify({ service, url }),
    }),
  deregisterService: (service: string, url: string) =>
    request<{ success: boolean; message: string }>("/admin/services/deregister", {
      method: "DELETE",
      body: JSON.stringify({ service, url }),
    }),
  resetCircuitBreaker: (serviceName: string) =>
    request<{ success: boolean; message: string }>(`/admin/services/${serviceName}/reset-breaker`, {
      method: "POST",
    }),
  getRoutes: (): Promise<GatewayRoute[]> => request<GatewayRoute[]>("/admin/routes"),
  getAnalytics: () => request<any>("/admin/analytics"),
  getLogs: (params: { method?: string; status?: string; search?: string; limit?: number } = {}): Promise<RequestLog[]> => {
    const query = new URLSearchParams();
    if (params.method) query.set("method", params.method);
    if (params.status) query.set("status", params.status);
    if (params.search) query.set("search", params.search);
    if (params.limit) query.set("limit", String(params.limit));
    return request<RequestLog[]>(`/admin/logs?${query.toString()}`);
  },
  getKeys: (): Promise<ApiKeyItem[]> => request<ApiKeyItem[]>("/admin/keys"),
  createKey: (name: string): Promise<ApiKeyItem> =>
    request<ApiKeyItem>("/admin/keys", {
      method: "POST",
      body: JSON.stringify({ name }),
    }),
  toggleKey: (keyPrefix: string) =>
    request<{ success: boolean; message: string; data: { name: string; active: boolean } }>(
      `/admin/keys/${keyPrefix}/toggle`,
      { method: "PATCH" }
    ),
  runPlayground: (data: {
    method: string;
    path: string;
    headers?: Record<string, string>;
    body?: any;
  }): Promise<PlaygroundResult> =>
    request<PlaygroundResult>("/admin/playground", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  getSettings: (): Promise<GatewaySettings> => request<GatewaySettings>("/admin/settings"),
};
