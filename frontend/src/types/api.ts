export interface GatewayOverview {
  status: "HEALTHY" | "DEGRADED" | "CRITICAL";
  uptime: number;
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  errorRate: number;
  averageLatency: number;
  p50Latency: number;
  p95Latency: number;
  p99Latency: number;
  activeServicesCount: number;
  services: Array<{
    name: string;
    totalInstances: number;
    healthyInstances: number;
    status: string;
    instances: string[];
  }>;
  circuitBreakers: Record<string, {
    name: string;
    state: "CLOSED" | "OPEN" | "HALF_OPEN";
    failures: number;
    threshold: number;
    recoveryTimeoutMs: number;
    nextAttempt: string | null;
    lastFailureTime: string | null;
  }>;
  statusCodes: Record<string, number>;
  timeSeries: Array<{
    timestamp: string;
    requests: number;
    errors: number;
    avgLatency: number;
  }>;
  recentLogs: RequestLog[];
  slowRequests: Array<{
    method: string;
    path: string;
    duration: number;
    statusCode: number;
    timestamp: string;
    requestId: string;
  }>;
  system: {
    nodeVersion: string;
    memoryUsage: {
      rss: number;
      heapTotal: number;
      heapUsed: number;
    };
    environment: string;
    pid: number;
  };
}

export interface ServiceItem {
  name: string;
  totalInstances: number;
  healthyInstances: number;
  status: string;
  instances: string[];
  breakerState: "CLOSED" | "OPEN" | "HALF_OPEN";
  breakerFailures: number;
  instancesDetailed: Array<{
    url: string;
    healthy: boolean;
    lastHeartbeat: string;
    registeredAt?: string;
    totalRequests: number;
    failedRequests: number;
  }>;
  configTargets: string[];
}

export interface GatewayRoute {
  id: string;
  path: string;
  method: string;
  service: string;
  target: string;
  auth: string;
  rateLimit: string;
  cache: boolean;
  description: string;
  status: string;
  requestCount: number;
  averageLatency: number;
  errorCount: number;
}

export interface RequestLog {
  id: string;
  method: string;
  path: string;
  statusCode: number;
  duration: number;
  ip: string;
  service: string;
  timestamp: string;
}

export interface ApiKeyItem {
  name: string;
  key: string;
  active: boolean;
  createdAt: string;
  lastUsed: string | null;
  rawKeyPrefix?: string;
}

export interface PlaygroundResult {
  success: boolean;
  status: number;
  statusText?: string;
  duration: number;
  headers: Record<string, string>;
  body: any;
  rawBody: string;
  message?: string;
}

export interface GatewaySettings {
  environment: string;
  port: number;
  proxyTimeoutMs: number;
  requestTimeoutMs: number;
  rateLimit: {
    windowMs: number;
    max: number;
  };
  circuitBreaker: {
    failureThreshold: number;
    recoveryTimeoutMs: number;
  };
  caching: {
    redisHost: string;
    redisPort: number;
    defaultTTLSeconds: number;
  };
  upstreams: Record<string, any>;
  nodeVersion: string;
  platform: string;
}
