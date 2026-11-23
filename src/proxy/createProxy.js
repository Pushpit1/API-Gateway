const { createProxyMiddleware } = require("http-proxy-middleware");
const bodyForwarder = require("./bodyForwarder");
const LoadBalancer = require("../utils/loadBalancer");
const CircuitBreaker = require("../utils/circuitBreaker");
const registry = require("../registry/serviceRegistry");
const config = require("../config");

function createProxy(service) {
    const balancer = new LoadBalancer(service.name, service.targets);
    const timeout = Number(process.env.PROXY_TIMEOUT) || 5000;
    const breaker = CircuitBreaker.getBreaker(
        service.name,
        Number(process.env.CIRCUIT_FAILURE_THRESHOLD) || 3,
        Number(process.env.CIRCUIT_RECOVERY_TIMEOUT) || 10000
    );

    const defaultTarget = (service.targets && service.targets[0]) || "http://localhost:4001";

    const proxyMiddleware = createProxyMiddleware({
        target: defaultTarget,
        router: (req) => {
            const nextTarget = balancer.next();
            req.__proxyTarget = nextTarget || defaultTarget;
            return req.__proxyTarget;
        },
        changeOrigin: true,
        timeout,
        proxyTimeout: timeout,

        pathRewrite: (path, req) => {
            const prefix = req.baseUrl.endsWith("/auth")
                ? "/auth"
                : req.baseUrl.endsWith("/users")
                ? "/users"
                : req.baseUrl.endsWith("/products")
                ? "/products"
                : "";
            if (!prefix) return path;
            const normalizedPath = path.startsWith("/") ? path : `/${path}`;
            return `${prefix}${normalizedPath === "/" ? "" : normalizedPath}`;
        },

        on: {
            proxyReq: (proxyReq, req) => {
                const reqId = req.id || req.reqid;
                if (reqId) {
                    proxyReq.setHeader("X-Request-Id", reqId);
                }
                bodyForwarder(proxyReq, req);
            },

            proxyRes: (proxyRes, req) => {
                const isServerError = proxyRes.statusCode >= 500;
                if (isServerError) {
                    breaker.failure();
                    registry.recordRequest(service.name, req.__proxyTarget, false);
                } else {
                    breaker.success();
                    registry.recordRequest(service.name, req.__proxyTarget, true);
                }
                const reqId = req.id || req.reqid;
                if (reqId) {
                    proxyRes.headers["x-request-id"] = reqId;
                }
            },

            error: (err, req, res) => {
                breaker.failure();
                registry.recordRequest(service.name, req.__proxyTarget, false);

                if (res.headersSent) {
                    return;
                }

                const isTimeout = [
                    "ETIMEDOUT",
                    "ECONNABORTED",
                    "ESOCKETTIMEDOUT",
                ].includes(err.code);
                const status = isTimeout ? 504 : 502;
                const message = isTimeout
                    ? `Gateway Timeout: ${service.name} service did not respond within ${timeout}ms`
                    : `Bad Gateway: Unable to connect to ${service.name} service upstream`;

                res.status(status).json({
                    success: false,
                    message,
                    code: err.code || (isTimeout ? "GATEWAY_TIMEOUT" : "BAD_GATEWAY"),
                    service: service.name,
                    target: req.__proxyTarget || defaultTarget,
                    requestId: req.id || req.reqid,
                });
            },
        },
    });

    return (req, res, next) => {
        if (!breaker.canRequest()) {
            return res.status(503).json({
                success: false,
                message: `Service Unavailable: Circuit breaker is OPEN for service '${service.name}'`,
                code: "CIRCUIT_OPEN",
                service: service.name,
                requestId: req.id || req.reqid,
            });
        }
        return proxyMiddleware(req, res, next);
    };
}

module.exports = createProxy;
