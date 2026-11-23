const express = require("express");
const router = express.Router();
const http = require("http");
const https = require("https");
const { URL } = require("url");

const registry = require("../registry/serviceRegistry");
const { getMetrics, getRecentLogs } = require("../services/metricsService");
const CircuitBreaker = require("../utils/circuitBreaker");
const apiKeyService = require("../services/apiKeyService");
const config = require("../config");
const servicesConfig = require("../config/services");

// Static route catalog describing all gateway endpoints
const gatewayRoutes = [
    {
        id: "auth-register",
        path: "/api/v1/auth/register",
        method: "POST",
        service: "users",
        target: "user-service:4001",
        auth: "None",
        rateLimit: "100 req/min",
        cache: false,
        description: "Register a new user account",
        status: "ACTIVE",
    },
    {
        id: "auth-login",
        path: "/api/v1/auth/login",
        method: "POST",
        service: "users",
        target: "user-service:4001",
        auth: "None",
        rateLimit: "100 req/min",
        cache: false,
        description: "Authenticate user and issue JWT bearer token",
        status: "ACTIVE",
    },
    {
        id: "users-list",
        path: "/api/v1/users",
        method: "GET",
        service: "users",
        target: "user-service:4001",
        auth: "JWT (Admin)",
        rateLimit: "100 req/min",
        cache: true,
        description: "List all registered users",
        status: "ACTIVE",
    },
    {
        id: "products-list",
        path: "/api/v1/products",
        method: "GET",
        service: "products",
        target: "product-service:5001",
        auth: "JWT (Bearer)",
        rateLimit: "100 req/min",
        cache: true,
        description: "Retrieve product catalog",
        status: "ACTIVE",
    },
    {
        id: "products-get",
        path: "/api/v1/products/:id",
        method: "GET",
        service: "products",
        target: "product-service:5001",
        auth: "JWT (Bearer)",
        rateLimit: "100 req/min",
        cache: true,
        description: "Retrieve specific product details",
        status: "ACTIVE",
    },
    {
        id: "products-create",
        path: "/api/v1/products",
        method: "POST",
        service: "products",
        target: "product-service:5001",
        auth: "JWT (Bearer)",
        rateLimit: "100 req/min",
        cache: false,
        description: "Create a new product item",
        status: "ACTIVE",
    },
    {
        id: "partner-users",
        path: "/api/v1/partner/users",
        method: "GET",
        service: "users",
        target: "user-service:4001",
        auth: "API Key (x-api-key)",
        rateLimit: "100 req/min",
        cache: false,
        description: "Partner integration endpoint for user directory",
        status: "ACTIVE",
    },
    {
        id: "internal-status",
        path: "/api/v1/internal",
        method: "GET",
        service: "gateway",
        target: "direct",
        auth: "API Key (x-api-key)",
        rateLimit: "100 req/min",
        cache: false,
        description: "Internal gateway diagnostic and connectivity probe",
        status: "ACTIVE",
    },
    {
        id: "health-check",
        path: "/api/v1/health",
        method: "GET",
        service: "gateway",
        target: "direct",
        auth: "None",
        rateLimit: "None",
        cache: false,
        description: "System liveness probe",
        status: "ACTIVE",
    },
    {
        id: "metrics-json",
        path: "/api/v1/metrics",
        method: "GET",
        service: "gateway",
        target: "direct",
        auth: "None",
        rateLimit: "None",
        cache: false,
        description: "Gateway operational metrics in JSON",
        status: "ACTIVE",
    },
    {
        id: "metrics-prometheus",
        path: "/api/v1/metrics/prometheus",
        method: "GET",
        service: "gateway",
        target: "direct",
        auth: "None",
        rateLimit: "None",
        cache: false,
        description: "Prometheus scraping endpoint",
        status: "ACTIVE",
    },
    {
        id: "registry-status",
        path: "/api/registry",
        method: "GET",
        service: "gateway",
        target: "direct",
        auth: "None",
        rateLimit: "None",
        cache: false,
        description: "Service registry topology and instance health",
        status: "ACTIVE",
    },
];

// OVERVIEW DASHBOARD
router.get("/overview", (req, res) => {
    const metrics = getMetrics();
    const serviceSummary = registry.getSummary();
    const breakerStatuses = CircuitBreaker.getAllBreakerStatuses();

    // Calculate overall gateway health
    const totalBreakers = Object.keys(breakerStatuses).length;
    const openBreakers = Object.values(breakerStatuses).filter((b) => b.state === "OPEN").length;
    let gatewayStatus = "HEALTHY";
    if (openBreakers > 0 && openBreakers < totalBreakers) gatewayStatus = "DEGRADED";
    if (openBreakers > 0 && openBreakers === totalBreakers) gatewayStatus = "CRITICAL";

    res.json({
        success: true,
        data: {
            status: gatewayStatus,
            uptime: metrics.uptime,
            totalRequests: metrics.totalRequests,
            successfulRequests: metrics.successfulRequests,
            failedRequests: metrics.failedRequests,
            errorRate: metrics.errorRate,
            averageLatency: metrics.averageResponseTime,
            p50Latency: metrics.p50ResponseTime,
            p95Latency: metrics.p95ResponseTime,
            p99Latency: metrics.p99ResponseTime,
            activeServicesCount: serviceSummary.length,
            services: serviceSummary,
            circuitBreakers: breakerStatuses,
            statusCodes: metrics.statusCodes,
            timeSeries: metrics.timeSeries,
            recentLogs: metrics.recentLogs.slice(0, 10),
            slowRequests: metrics.slowRequests.slice(0, 5),
            system: {
                nodeVersion: process.version,
                memoryUsage: process.memoryUsage(),
                environment: process.env.NODE_ENV || "development",
                pid: process.pid,
            },
        },
    });
});

// SERVICE MANAGEMENT
router.get("/services", (req, res) => {
    const summary = registry.getSummary();
    const detailed = registry.getAllServices();
    const breakers = CircuitBreaker.getAllBreakerStatuses();

    const merged = summary.map((svc) => {
        const breaker = breakers[svc.name] || {
            state: "CLOSED",
            failures: 0,
            threshold: 3,
        };
        const instances = detailed[svc.name] || [];
        return {
            ...svc,
            breakerState: breaker.state,
            breakerFailures: breaker.failures,
            instancesDetailed: instances,
            configTargets: servicesConfig[svc.name] ? servicesConfig[svc.name].targets : [],
        };
    });

    res.json({
        success: true,
        data: merged,
    });
});

// Register service instance
router.post("/services/register", (req, res) => {
    const { service, url } = req.body;
    if (!service || !url) {
        return res.status(400).json({ success: false, message: "service and url are required" });
    }
    try {
        const instances = registry.register(service, url);
        res.json({ success: true, message: `Registered instance for '${service}'`, instances });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
});

// Deregister service instance
router.delete("/services/deregister", (req, res) => {
    const { service, url } = req.body;
    if (!service || !url) {
        return res.status(400).json({ success: false, message: "service and url are required" });
    }
    registry.deregister(service, url);
    res.json({ success: true, message: `Deregistered instance from '${service}'` });
});

// Reset circuit breaker
router.post("/services/:name/reset-breaker", (req, res) => {
    const breaker = CircuitBreaker.getBreaker(req.params.name);
    breaker.reset();
    res.json({
        success: true,
        message: `Circuit breaker reset for '${req.params.name}'`,
        breaker: breaker.getStatus(),
    });
});

// ROUTE MANAGEMENT
router.get("/routes", (req, res) => {
    const metrics = getMetrics();
    const enriched = gatewayRoutes.map((route) => {
        const routeMetric = metrics.routes[route.path] || { count: 0, averageTime: 0, errors: 0 };
        return {
            ...route,
            requestCount: routeMetric.count,
            averageLatency: routeMetric.averageTime,
            errorCount: routeMetric.errors,
        };
    });

    res.json({
        success: true,
        data: enriched,
    });
});

// ANALYTICS
router.get("/analytics", (req, res) => {
    const metrics = getMetrics();
    res.json({
        success: true,
        data: {
            totalRequests: metrics.totalRequests,
            errorRate: metrics.errorRate,
            averageResponseTime: metrics.averageResponseTime,
            p50: metrics.p50ResponseTime,
            p95: metrics.p95ResponseTime,
            p99: metrics.p99ResponseTime,
            statusCodes: metrics.statusCodes,
            routes: metrics.routes,
            timeSeries: metrics.timeSeries,
            slowRequests: metrics.slowRequests,
        },
    });
});

// REQUEST LOGS
router.get("/logs", (req, res) => {
    const { limit, method, status, search } = req.query;
    const logs = getRecentLogs(limit || 100, { method, status, search });
    res.json({
        success: true,
        total: logs.length,
        data: logs,
    });
});

// SECURITY: API KEY MANAGEMENT
router.get("/keys", (req, res) => {
    res.json({
        success: true,
        data: apiKeyService.getAll(true),
    });
});

router.post("/keys", (req, res) => {
    const { name } = req.body;
    const newKey = apiKeyService.create(name);
    res.status(201).json({
        success: true,
        message: "API Key created successfully. Store this key securely, it will not be displayed again.",
        data: newKey,
    });
});

router.patch("/keys/:keyPrefix/toggle", (req, res) => {
    const updated = apiKeyService.toggle(req.params.keyPrefix);
    if (!updated) {
        return res.status(404).json({ success: false, message: "API key not found" });
    }
    res.json({
        success: true,
        message: `API Key '${updated.name}' is now ${updated.active ? "ACTIVE" : "REVOKED"}`,
        data: {
            name: updated.name,
            active: updated.active,
        },
    });
});

// API PLAYGROUND: SIGNATURE FEATURE
// Safely dispatches request through current gateway port or external URL
router.post("/playground", async (req, res) => {
    const { method = "GET", path = "/api/v1/health", headers = {}, body } = req.body;

    const startTime = Date.now();
    const isVercel = Boolean(process.env.VERCEL || req.headers["x-vercel-id"]);
    const isHttps = isVercel || req.headers["x-forwarded-proto"] === "https";
    const clientHttp = isHttps ? require("https") : http;

    let targetHost = "127.0.0.1";
    let targetPort = req.socket.localPort || process.env.PORT || 3000;

    if (isVercel && req.headers.host) {
        const hostParts = req.headers.host.split(":");
        targetHost = hostParts[0];
        targetPort = hostParts[1] ? Number(hostParts[1]) : 443;
    }

    let cleanPath = path;
    if (!cleanPath.startsWith("/")) {
        cleanPath = `/${cleanPath}`;
    }

    // Prepare outbound options
    const reqHeaders = {
        "User-Agent": "APIGateway-Playground/1.0",
        Accept: "application/json, text/plain, */*",
        ...headers,
    };

    if (req.headers["x-vercel-protection-bypass"] && !reqHeaders["x-vercel-protection-bypass"]) {
        reqHeaders["x-vercel-protection-bypass"] = req.headers["x-vercel-protection-bypass"];
    }

    let serializedBody = null;
    if (body && ["POST", "PUT", "PATCH", "DELETE"].includes(method.toUpperCase())) {
        serializedBody = typeof body === "string" ? body : JSON.stringify(body);
        if (!reqHeaders["Content-Type"] && !reqHeaders["content-type"]) {
            reqHeaders["Content-Type"] = "application/json";
        }
        reqHeaders["Content-Length"] = Buffer.byteLength(serializedBody);
    }

    const options = {
        hostname: targetHost,
        port: Number(targetPort),
        path: cleanPath,
        method: method.toUpperCase(),
        headers: reqHeaders,
        timeout: 10000,
    };

    const clientReq = clientHttp.request(options, (clientRes) => {
        let responseData = "";

        clientRes.on("data", (chunk) => {
            responseData += chunk;
        });

        clientRes.on("end", () => {
            const duration = Date.now() - startTime;
            let parsedBody = responseData;
            try {
                parsedBody = JSON.parse(responseData);
            } catch (e) {
                // Keep raw string if not JSON
            }

            res.json({
                success: true,
                status: clientRes.statusCode,
                statusText: clientRes.statusMessage,
                duration,
                headers: clientRes.headers,
                body: parsedBody,
                rawBody: typeof parsedBody === "string" ? parsedBody : JSON.stringify(parsedBody, null, 2),
            });
        });
    });

    clientReq.on("timeout", () => {
        clientReq.destroy();
        res.status(504).json({
            success: false,
            status: 504,
            statusText: "Gateway Timeout",
            duration: Date.now() - startTime,
            message: "Playground request timed out after 10000ms",
        });
    });

    clientReq.on("error", (err) => {
        const duration = Date.now() - startTime;
        res.status(502).json({
            success: false,
            status: 502,
            statusText: "Bad Gateway",
            duration,
            message: `Connection error: ${err.message}`,
        });
    });

    if (serializedBody) {
        clientReq.write(serializedBody);
    }
    clientReq.end();
});

// SETTINGS & RUNTIME CONFIG
router.get("/settings", (req, res) => {
    res.json({
        success: true,
        data: {
            environment: process.env.NODE_ENV || "development",
            port: process.env.PORT || 3000,
            proxyTimeoutMs: Number(process.env.PROXY_TIMEOUT) || 5000,
            requestTimeoutMs: Number(process.env.REQUEST_TIMEOUT) || 5000,
            rateLimit: {
                windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60000,
                max: Number(process.env.RATE_LIMIT_MAX) || 100,
            },
            circuitBreaker: {
                failureThreshold: Number(process.env.CIRCUIT_FAILURE_THRESHOLD) || 3,
                recoveryTimeoutMs: Number(process.env.CIRCUIT_RECOVERY_TIMEOUT) || 10000,
            },
            caching: {
                redisHost: process.env.REDIS_HOST || "redis",
                redisPort: process.env.REDIS_PORT || 6379,
                defaultTTLSeconds: 60,
            },
            upstreams: servicesConfig,
            nodeVersion: process.version,
            platform: process.platform,
        },
    });
});

module.exports = router;
