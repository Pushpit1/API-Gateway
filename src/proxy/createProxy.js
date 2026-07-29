const { createProxyMiddleware } = require("http-proxy-middleware");

const CircuitBreaker = require("../utils/circuitBreaker");
const LoadBalancer = require("../utils/loadBalancer");

const retryRequest = require("../utils/retryRequest");
const config = require("../config");

const bodyForwarder = require("./bodyForwarder");
const proxyLogger = require("./proxyLogger");
const proxyError = require("./proxyError");
const transformRules = require("../config/transformRules");
const breakers = {};
const balancers = {};

function sanitize(data) {
    if (Array.isArray(data)) {
        return data.map(sanitize);
    }

    if (data && typeof data === "object") {
        const obj = { ...data };

        transformRules.removeFields.forEach((field) => {
            delete obj[field];
        });

        for (const key in obj) {
            obj[key] = sanitize(obj[key]);
        }

        return obj;
    }

    return data;
}
function createProxy(service) {
    if (!breakers[service.route]) {
        breakers[service.route] = new CircuitBreaker(
            config.circuitBreaker.failureThreshold,
            config.circuitBreaker.recoveryTimeout
        );
    }

    const breaker = breakers[service.route];

    if (!balancers[service.route]) {
    balancers[service.route] =
        new LoadBalancer(
            service.name,
            service.targets
        );
}

    const balancer = balancers[service.route];

     
    return createProxyMiddleware({
        router: () => {
            const target = balancer.next();

            console.log(
                `➡️ ${service.route} -> ${target}`
            );

            return target;
        },

        changeOrigin: true,

        selfHandleResponse: true,

        proxyTimeout: config.proxyTimeout,
        timeout: config.requestTimeout,

        pathRewrite: (path) => {
            return service.route + path;
        },

        on: {
            proxyReq: (proxyReq, req) => {
                proxyReq.setHeader("x-request-id", req.requestId);
                proxyReq.setHeader(
                    "x-gateway",
                    "Production API Gateway"
                );
                proxyReq.setHeader(
                    "x-gateway-version",
                    "1.0"
                );
                proxyReq.setHeader(
                    "x-forwarded-by",
                    "Node API Gateway"
                );
                proxyReq.setHeader(
                    "x-request-start",
                    Date.now().toString()
                );
                proxyReq.setHeader(
                    "x-api-version",
                    "v1"
                );
                proxyReq.setHeader(
                    "x-client-type",
                    req.user ? "jwt" : "api-key"
                );
                proxyReq.setHeader(
                    "x-http-method",
                    req.method
                );

                bodyForwarder(proxyReq, req);

                proxyLogger(req, service);
            },

            proxyRes: (proxyRes, req, res) => {
                let body = "";

                proxyRes.on("data", (chunk) => {
                    body += chunk;
                });

                proxyRes.on("end", () => {
                    breaker.success();

                    try {
                        let data = JSON.parse(body);

                        data = sanitize(data);

                        res.status(proxyRes.statusCode).json({
                            success: true,
                            gateway:
                                "Production API Gateway",
                            timestamp: Date.now(),
                            data,
                        });
                    } catch (err) {
                        res.status(proxyRes.statusCode).send(body);
                    }
                });
            },

            error: async (err, req, res) => {
                await proxyError(
                    err,
                    res,
                    breaker,
                    retryRequest,
                    config
                );
            },
        },
    });
}

module.exports = createProxy;